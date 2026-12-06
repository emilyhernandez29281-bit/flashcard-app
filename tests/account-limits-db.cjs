// Temporary test dependency: npm install --prefix .tmp/account-limit-tests --no-save --package-lock=false --ignore-scripts @electric-sql/pglite
const { PGlite } = require('../.tmp/account-limit-tests/node_modules/@electric-sql/pglite');
const { readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = name => readFileSync(path.join(__dirname, '..', name), 'utf8');

(async () => {
    const db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
        create schema auth; create table auth.users(id uuid primary key);
        create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
        grant usage on schema auth to authenticated;
        grant execute on function auth.uid() to authenticated;`);
    await db.exec(read('supabase-schema.sql').replace('create extension if not exists pgcrypto;', ''));
    await db.exec(read('supabase-billing.sql'));
    const user = randomUUID(), other = randomUUID();
    await db.query('insert into auth.users values ($1), ($2)', [user, other]);
    // Seed grandfathered data before the migration.
    await db.query("insert into languages(user_id,name) select $1, 'existing-' || n from generate_series(1,4) n", [other]);
    await db.exec(read('supabase-account-limits.sql'));
    await db.exec(read('supabase-account-limits.sql')); // Rerun doesn't double-count.
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
    await db.exec('set role authenticated');
    const language = async name => (await db.query('insert into languages(name) values ($1) returning id', [name])).rows[0].id;
    const set = async (lang, name) => (await db.query('insert into card_sets(language_id,name) values ($1,$2) returning id', [lang, name])).rows[0].id;
    const l1 = await language('one'), l2 = await language('two');
    const l3 = await language('three');
    await assert.rejects(language('four'), /3 languages/);
    await db.query("insert into languages(id,user_id,name) values ($1,$2,'renamed') on conflict(id) do update set name=excluded.name", [l1, user]);
    const s1 = await set(l1, 'one'), s2 = await set(l1, 'two');
    const s3 = await set(l1, 'three');
    for (const lang of [l2, l3]) {
        for (let n = 1; n <= 3; n++) await set(lang, `other-${n}`);
        await assert.rejects(set(lang, 'four'), /3 sets per language/);
    }
    assert.equal((await db.query('select count(*)::int as n from card_sets')).rows[0].n, 9);
    await assert.rejects(set(l1, 'four'), /3 sets per language/);
    await assert.rejects(db.query('update card_sets set language_id=$1 where language_id=$2', [l1,l2]), /3 sets per language/);
    // Rebuild existing counters using the new per-language scope.
    await db.exec('reset role');
    await db.exec(read('supabase-account-limits.sql'));
    await db.exec('set role authenticated');
    await assert.rejects(set(l2, 'after-rebuild'), /3 sets per language/);
    await db.query("insert into cards(set_id,word,definition) select $1, 'word-' || n, 'definition' from generate_series(1,50) n", [s1]);
    await assert.rejects(db.query("insert into cards(set_id,word,definition) values ($1,'extra','d')", [s1]), /50 cards/);
    const card = (await db.query('select id from cards limit 1')).rows[0].id;
    await db.query("update cards set definition='edited', hidden=true where id=$1", [card]);
    await assert.rejects(db.query("insert into cards(set_id,word,definition) values ($1,'extra','d')", [s1]), /50 cards/);
    await db.query('delete from cards where id=$1', [card]);
    await db.query("insert into cards(set_id,word,definition) values ($1,'replacement','d')", [s1]);
    await db.query("insert into cards(set_id,word,definition) values ($1,'move-me','d')", [s2]);
    await assert.rejects(db.query('update cards set set_id=$1 where set_id=$2', [s1,s2]), /50 cards/);
    assert.equal((await db.query('select count(*)::int as n from cards where set_id=$1', [s2])).rows[0].n, 1);
    await assert.rejects(db.exec('select * from app_private.account_usage'), /permission denied/);
    await assert.rejects(db.query("insert into billing_subscriptions(stripe_subscription_id,user_id,stripe_customer_id,stripe_price_id,status,stripe_event_created) values ('forged',$1,'cus','price','active',1)", [user]), /permission denied/);
    await db.exec('reset role');
    await db.query("insert into billing_subscriptions(stripe_subscription_id,user_id,stripe_customer_id,stripe_price_id,status,current_period_end,is_pro_price,stripe_event_created) values ('sub_test',$1,'cus_test','price_test','active',now()+interval '1 month',true,1)", [user]);
    await db.exec('set role authenticated');
    await language('pro-four');
    await set(l1, 'pro-four');
    await db.query("insert into cards(set_id,word,definition) values ($1,'pro-extra','d')", [s1]);
    await db.exec('reset role');
    await db.exec("update billing_subscriptions set status='canceled'");
    await db.exec('set role authenticated');
    await assert.rejects(language('post-cancel'), /3 languages/);
    await assert.rejects(set(l1,'post-cancel'), /3 sets per language/);
    await assert.rejects(db.query("insert into cards(set_id,word,definition) values ($1,'post-cancel','d')", [s1]), /50 cards/);
    await db.exec("update cards set definition='editable after downgrade'");
    await db.query('delete from card_sets where id=$1', [s3]);
    await assert.rejects(set(l1,'still-three'), /3 sets per language/);
    await db.query('delete from card_sets where id=$1', [s2]);
    await set(l1,'slot-available');
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [other]);
    await db.exec('set role authenticated');
    assert.equal((await db.exec('select count(*)::int as n from languages'))[0].rows[0].n, 4);
    await assert.rejects(language('existing-five'), /3 languages/);
    await db.exec("update languages set name=name || '-edited'");
    await db.close();
    console.log('PASS: database caps, upsert edits, hidden cards, deletion slots, moves, Pro/downgrade, RLS, protected billing/counters, existing over-limit content, migration rerun.');
})().catch(error => { console.error(error); process.exitCode = 1; });
