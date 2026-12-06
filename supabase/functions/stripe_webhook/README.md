# Sandbox subscription sync

1. Run `supabase-billing.sql` in the Supabase SQL Editor.
2. Deploy this folder's `index.ts` through the Edge Functions editor with the name `stripe_webhook`. Disable legacy JWT verification: this handler verifies Stripe's signature itself.
3. In the same Stripe sandbox as the price/key, add a webhook destination for **your account** using snapshot events and this URL:
   `https://efudnnpyxmoajfiepczf.supabase.co/functions/v1/stripe_webhook`
4. Select `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, and `invoice.payment_failed`.
5. Copy the destination's signing secret directly into Supabase Edge Function Secrets as `STRIPE_WEBHOOK_SECRET`. It starts with `whsec_`. Do not put it in source code or chat.
6. For the existing test subscription, edit its metadata in Stripe to add `billing_sync_test=1`, preserving `supabase_user_id`. This generates a subscription update without creating a second subscription or charging again.
7. Verify that the destination reports a successful delivery and Supabase Table Editor > `billing_subscriptions` contains the subscription with the correct user and status.

Until step 5 is complete, deliveries return 503. Retry failed deliveries after configuring the secret. Stripe's generic generated test events may not contain this app's user metadata and will be ignored; use the real sandbox subscription from the app's checkout.

This stage only records verified subscription status. Frontend status display, paid feature enforcement, billing management, prevention of duplicate subscriptions, and production activation remain separate work. No Pro permissions should be granted from the checkout success URL. Local mock tests do not validate cloud SQL execution or real Stripe delivery.
