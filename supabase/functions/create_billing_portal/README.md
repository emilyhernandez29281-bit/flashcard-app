# Manage subscription setup (sandbox)

The app's Manage subscription button opens a themed subscription summary inside the app. Its Billing settings button invokes `create_billing_portal` for secure payment-method and cancellation actions. Manage subscription appears for accounts with a synced sandbox billing record, including canceled subscriptions. New free accounts without billing history do not see it.

1. In Supabase > Edge Functions, deploy a new function via the editor named **create_billing_portal**, using this folder's full `index.ts` contents.
2. Turn **Verify JWT with legacy secret** off and save. The handler checks the user's bearer token directly through Supabase Auth and reads billing records under that user's row-level permissions.
3. It reuses the existing **APP_URL** and sandbox **STRIPE_SECRET_KEY**. No new SQL or secrets are needed.
4. In the Stripe **Tomato sandbox**, open Settings > Billing > Customer portal (or search for Customer portal in the dashboard). Save the default portal configuration with payment method updates, invoice history, and subscription cancellation enabled. Choose cancellation at the end of the billing period. Leave plan switching and quantity changes off for this single-plan app.
5. Refresh the local app with Ctrl+Shift+R. Sign in with the test subscriber and click **Manage subscription**. The in-app summary should appear. Click **Billing settings** to open Stripe's hosted billing portal.
6. Return using the portal's return link. The app reloads subscription status. After a cancellation, click **Refresh status** if the webhook hasn't arrived yet. A period-end cancellation keeps Pro until the period ends; existing content remains preserved afterward.

This function accepts sandbox Stripe keys only. It derives the customer from stored subscription records, never from browser-supplied IDs, and creates a fresh short-lived portal URL per click. Existing Stripe subscription webhooks synchronize portal changes; no additional event types are needed.

Local checks: `node --test tests/billing.test.cjs supabase/functions/create_billing_portal/portal.test.cjs`.
These use mocked service responses. Live sandbox verification requires the deployment and Stripe configuration above.
