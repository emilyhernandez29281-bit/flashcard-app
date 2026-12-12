# Sandbox checkout setup

The deployed function is named `create_checkout` (underscore), as used in `implementation/billing.js`. Keep that existing deployed name when updating its code. The local folder name predates deployment.

Sandbox sessions explicitly set `managed_payments[enabled]=false` to use standard Checkout even if Managed Payments is the account default. Choose the production payment/tax setup separately before launch.

1. In Supabase Edge Function Secrets, set `APP_URL` to the full browser URL of the app (including its path). Use the exact hostname you browse with: localhost and 127.0.0.1 are different origins.
2. Keep `STRIPE_SECRET_KEY` and `STRIPE_PRO_PRICE_ID` set to values from the same Stripe sandbox.
3. Choose Edge Functions > Deploy a new function > Via Editor. Name it `create-checkout` and replace the template in `index.ts` with this folder's `index.ts` contents. Deploy it.
4. This function verifies every user's bearer token directly with Supabase Auth. If the gateway's legacy JWT verification rejects your project's signing keys, disable that legacy gateway setting for this function; the in-function authentication remains required.

This is only the first sandbox integration step. It does not grant Pro access, create the Upgrade button, or persist customer/subscription records. Before launch, add verified Stripe webhooks, customer/subscription tracking, duplicate-subscription prevention, a billing portal, and database enforcement of plan limits. A success redirect alone must never grant Pro access. This version deliberately refuses live Stripe keys.

Local mock checks: `node --test supabase/functions/create-checkout/checkout.test.cjs`. These do not contact Supabase or Stripe or verify cloud deployment.
