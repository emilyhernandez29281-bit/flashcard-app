# Enable account limits

The local app displays language usage, sets in the selected language, and cards in the selected set. Pro displays Unlimited. Free limits are 3 languages, 3 sets per language, and 50 cards per set: up to 9 sets and 450 cards per account (150 cards per language). Hidden/mastered cards still count; deleting a card frees its slot.

## Apply the database protection

1. In Supabase, open SQL Editor and create a new query.
2. Paste the entire contents of `supabase-account-limits.sql` and click Run.
3. This requires the relational flashcard schema and billing schema already installed. Rerun the entire file if you applied the old account-wide set limit: it rebuilds counters per language. It preserves existing content, including sets already above 50 cards; those sets allow edits and deletion but no new cards on Free until below 50.
4. Refresh the local app with Ctrl+Shift+R. No Edge Function redeployment is needed.

The SQL is needed even though the interface already checks limits. It protects against direct API writes and uses transactional internal counters so requests cannot share the last available slot. Existing records can be read, studied, edited, and deleted after a downgrade; additional creation remains limited. Moving a card into a full set is also blocked.

## Verify

- With the current sandbox Pro account, counters should display Unlimited.
- Use a separate free test account to create three languages and three sets in each language (nine total). A fourth language or a fourth set in any one language should be blocked with an upgrade message.
- Each free set has its own 50-card limit; creating a card in another non-full set remains allowed.
- Delete an item and confirm its slot becomes available.
- Do not cancel your existing test subscription just to test the free interface; a separate free account keeps those tests independent.

The database currently recognizes **sandbox** Pro subscriptions with an active/trialing status and a future current_period_end. Production payments, customer portal, study-mode restrictions, statistics, and advertising are separate setup work. A checkout redirect or browser flag cannot grant database permissions.

## Local checks

`node --test tests/account-limits.test.cjs tests/account-limit-storage.test.cjs tests/billing.test.cjs`

`node tests/account-limits-db.cjs` runs against an isolated in-memory PostgreSQL engine (PGlite), with Supabase auth roles emulated. It does not modify the hosted project. Install its temporary dependency with `npm.cmd install --prefix .tmp/account-limit-tests --no-save --package-lock=false --ignore-scripts @electric-sql/pglite` if needed.
