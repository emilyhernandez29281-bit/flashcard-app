// Sandbox only. Deploy as stripe_webhook, with legacy JWT verification OFF.
// Stripe authenticates with a signed raw body, not a Supabase user token.
// Secrets: STRIPE_SECRET_KEY, STRIPE_PRO_PRICE_ID, STRIPE_WEBHOOK_SECRET.
// Supabase supplies SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
const acceptedEvents = new Set([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "invoice.payment_failed",
]);

async function verifySignature(raw, header, secret) {
  const parts = header.split(",").map(part => part.trim().split("="));
  const timestamp = parts.find(([name]) => name === "t")?.[1];
  if (!timestamp || !/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [name, signature] of parts) {
    if (name !== "v1" || !/^[a-f\d]{64}$/i.test(signature)) continue;
    const bytes = Uint8Array.from(signature.match(/.{2}/g), value => parseInt(value, 16));
    if (await crypto.subtle.verify("HMAC", key, bytes, encoder.encode(`${timestamp}.${raw}`))) return true;
  }
  return false;
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return Response.json({ error: "Use POST." }, { status: 405 });
  const signingSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") || "";
  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") || "";
  const proPrice = Deno.env.get("STRIPE_PRO_PRICE_ID") || "";
  const databaseUrl = Deno.env.get("SUPABASE_URL");
  const databaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!signingSecret.startsWith("whsec_") || !stripeKey.startsWith("sk_test_") ||
      !proPrice.startsWith("price_") || !databaseUrl || !databaseKey) {
    return Response.json({ error: "Sandbox webhook settings are incomplete." }, { status: 503 });
  }

  const raw = await request.text();
  if (!await verifySignature(raw, request.headers.get("Stripe-Signature") || "", signingSecret)) {
    return Response.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  let event;
  try { event = JSON.parse(raw); } catch {
    return Response.json({ error: "Invalid event." }, { status: 400 });
  }
  if (event.livemode !== false) return Response.json({ error: "Sandbox events only." }, { status: 400 });
  if (!acceptedEvents.has(event.type)) return Response.json({ received: true, ignored: true });
  if (!event.id || !Number.isInteger(event.created) || !event.data?.object) {
    return Response.json({ error: "Incomplete event." }, { status: 400 });
  }

  try {
    const object = event.data.object;
    let subscriptionId = event.type.startsWith("customer.subscription.") ? object.id
      : object.subscription || object.parent?.subscription_details?.subscription;
    if (subscriptionId && typeof subscriptionId === "object") subscriptionId = subscriptionId.id;
    if (!subscriptionId) return Response.json({ received: true, ignored: true });

    // Fetch current Stripe state rather than relying on a delayed event snapshot.
    const stripeResponse = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
      headers: { Authorization: `Bearer ${stripeKey}` },
    });
    if (!stripeResponse.ok) throw new Error("stripe_lookup_failed");
    const subscription = await stripeResponse.json();
    if (subscription.livemode !== false) throw new Error("unexpected_live_subscription");
    const userId = subscription.metadata?.supabase_user_id;
    // Other products in the same Stripe account may not belong to this app.
    if (!userId) return Response.json({ received: true, ignored: true });
    if (!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(userId)) throw new Error("invalid_user_metadata");
    const items = subscription.items?.data || [];
    if (subscription.items?.has_more) throw new Error("unexpected_subscription_items");
    const proItem = items.find(item => item.price?.id === proPrice);
    const item = proItem || items[0];
    if (!item?.price?.id) throw new Error("missing_subscription_price");

    const databaseResponse = await fetch(`${databaseUrl}/rest/v1/rpc/apply_billing_webhook`, {
      method: "POST",
      headers: {
        apikey: databaseKey,
        Authorization: `Bearer ${databaseKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_event: { id: event.id, type: event.type, created: event.created, livemode: false },
        p_subscription: {
          id: subscription.id,
          user_id: userId,
          customer_id: typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id,
          price_id: item.price.id,
          status: subscription.status,
          current_period_end: item.current_period_end ?? subscription.current_period_end ?? null,
          cancel_at_period_end: subscription.cancel_at_period_end === true,
          cancel_at: Number.isFinite(subscription.cancel_at) ? subscription.cancel_at : null,
          is_pro_price: Boolean(proItem),
          livemode: false,
        },
      }),
    });
    if (!databaseResponse.ok) throw new Error("database_write_failed");
    return Response.json({ received: true });
  } catch (error) {
    // No keys, email addresses, or raw event bodies in logs.
    console.error("Webhook processing failed", event.id, error.message);
    // Non-2xx makes Stripe retry. Never acknowledge a failed database write.
    return Response.json({ error: "Subscription sync failed; retry delivery." }, { status: 500 });
  }
});
