-- Run AFTER supabase-schema.sql and supabase-billing.sql.
-- Sandbox Pro subscriptions currently qualify. Review this before live launch.
-- Existing records are counted, never removed or capped retroactively.
begin;
lock table public.languages, public.card_sets, public.cards in share row exclusive mode;

create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;

-- Internal counters use row locks during increments, preventing simultaneous
-- requests from both claiming the last free slot. Clients cannot change them.
create table if not exists app_private.account_usage (
    user_id uuid not null references auth.users(id) on delete cascade,
    kind text not null check (kind in ('languages', 'sets', 'cards')),
    scope_id uuid not null,
    quantity bigint not null check (quantity >= 0),
    primary key (user_id, kind, scope_id)
);
revoke all on app_private.account_usage from public, anon, authenticated;
alter table app_private.account_usage enable row level security;

-- Refresh counters while writes are locked. This also makes rerunning safe.
delete from app_private.account_usage;
insert into app_private.account_usage
select user_id, 'languages', user_id, count(*) from public.languages group by user_id
union all
select user_id, 'sets', language_id, count(*) from public.card_sets group by user_id, language_id
union all
select user_id, 'cards', set_id, count(*) from public.cards group by user_id, set_id;

create or replace function app_private.has_pro(p_user_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
        select 1 from public.billing_subscriptions
        where user_id = p_user_id and is_pro_price and not livemode
          and status in ('active', 'trialing')
          and current_period_end > now()
          and (cancel_at is null or cancel_at > now())
    );
$$;
revoke all on function app_private.has_pro(uuid) from public, anon, authenticated;

create or replace function app_private.adjust_usage(p_user uuid, p_kind text, p_scope uuid, p_delta integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
    used bigint;
    cap integer := case when p_kind = 'cards' then 150 else 3 end;
begin
    if p_delta < 0 then
        update app_private.account_usage set quantity = greatest(0, quantity + p_delta)
        where user_id = p_user and kind = p_kind and scope_id = p_scope;
        return;
    end if;
    insert into app_private.account_usage(user_id, kind, scope_id, quantity)
    values (p_user, p_kind, p_scope, p_delta)
    on conflict (user_id, kind, scope_id) do update
        set quantity = app_private.account_usage.quantity + excluded.quantity
    returning quantity into used;
    if used > cap and not app_private.has_pro(p_user) then
        raise exception using errcode = 'P0001', message = case p_kind
            when 'languages' then 'Free plan limit reached: 3 languages. Upgrade to Pro for unlimited languages.'
            when 'sets' then 'Free plan limit reached: 3 sets per language. Upgrade to Pro for unlimited sets.'
            else 'Free plan limit reached: 150 cards per set. Upgrade to Pro for unlimited cards.' end;
    end if;
end;
$$;
revoke all on function app_private.adjust_usage(uuid, text, uuid, integer) from public, anon, authenticated;

create or replace function app_private.track_account_usage()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
    kind text := case tg_table_name when 'card_sets' then 'sets' else tg_table_name end;
    scope uuid;
begin
    if tg_op = 'UPDATE' then
        if new.id <> old.id or new.user_id <> old.user_id then
            raise exception 'Record IDs and owners cannot be changed';
        end if;
        if tg_table_name = 'cards' then
            if new.set_id <> old.set_id then
                perform app_private.adjust_usage(old.user_id, kind, old.set_id, -1);
                perform app_private.adjust_usage(new.user_id, kind, new.set_id, 1);
            end if;
        elsif tg_table_name = 'card_sets' then
            if new.language_id <> old.language_id then
                perform app_private.adjust_usage(old.user_id, kind, old.language_id, -1);
                perform app_private.adjust_usage(new.user_id, kind, new.language_id, 1);
            end if;
        end if;
        -- Editing existing records is allowed even after a downgrade.
        return new;
    elsif tg_op = 'DELETE' then
        if tg_table_name = 'cards' then scope := old.set_id;
        elsif tg_table_name = 'card_sets' then scope := old.language_id;
        else scope := old.user_id; end if;
        perform app_private.adjust_usage(old.user_id, kind, scope, -1);
        return old;
    else
        if tg_table_name = 'cards' then scope := new.set_id;
        elsif tg_table_name = 'card_sets' then scope := new.language_id;
        else scope := new.user_id; end if;
        perform app_private.adjust_usage(new.user_id, kind, scope, 1);
        return new;
    end if;
end;
$$;
revoke all on function app_private.track_account_usage() from public, anon, authenticated;

-- AFTER triggers count actual inserts, so upsert edits don't consume a slot.
drop trigger if exists enforce_language_limit on public.languages;
create trigger enforce_language_limit after insert or update or delete on public.languages
for each row execute function app_private.track_account_usage();
drop trigger if exists enforce_set_limit on public.card_sets;
create trigger enforce_set_limit after insert or update or delete on public.card_sets
for each row execute function app_private.track_account_usage();
drop trigger if exists enforce_card_limit on public.cards;
create trigger enforce_card_limit after insert or update or delete on public.cards
for each row execute function app_private.track_account_usage();
commit;
