// Sandbox checkout only. Pro access must later be granted by verified webhooks.
// Required secrets: STRIPE_SECRET_KEY, STRIPE_PRO_PRICE_ID, APP_URL.
// SUPABASE_URL and SUPABASE_ANON_KEY are supplied by Supabase.
Deno.serve(async (request) => {
  let appUrl;
  try {
    appUrl = new URL(Deno.env.get("APP_URL") || "");
    if (!['http:', 'https:'].includes(appUrl.protocol) || appUrl.username || appUrl.password) {
      throw new Error("Invalid APP_URL");
    }
  } catch {
    return Response.json({ error: "Set APP_URL in Edge Function Secrets first." }, { status: 503 });
  }

  const headers = {
    "Access-Control-Allow-Origin": appUrl.origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  const reply = (status, body) => Response.json(body, { status, headers });
  const origin = request.headers.get("Origin");
  if (origin && origin !== appUrl.origin) return reply(403, { error: "Origin not allowed." });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return reply(405, { error: "Use POST." });

  const authorization = request.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+$/i.test(authorization)) return reply(401, { error: "Sign in first." });

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") || "";
  const priceId = Deno.env.get("STRIPE_PRO_PRICE_ID") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!stripeKey.startsWith("sk_test_") || !priceId.startsWith("price_") || !supabaseUrl || !supabaseKey) {
    return reply(503, { error: "Sandbox checkout settings are missing or invalid." });
  }

  try {
    // Verify the access token with Supabase Auth. Never trust a user ID from the browser.
    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: supabaseKey },
    });
    if (!authResponse.ok) return reply(401, { error: "Please sign in again." });
    const user = await authResponse.json();
    if (!user.id) return reply(401, { error: "Please sign in again." });

    const successUrl = new URL(appUrl);
    successUrl.searchParams.set("checkout", "success");
    const cancelUrl = new URL(appUrl);
    cancelUrl.searchParams.set("checkout", "cancelled");
    const body = new URLSearchParams({
      mode: "subscription",
      // Use standard Checkout for this sandbox test, regardless of account defaults.
      "managed_payments[enabled]": "false",
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": "1",
      client_reference_id: user.id,
      "metadata[supabase_user_id]": user.id,
      "subscription_data[metadata][supabase_user_id]": user.id,
      success_url: successUrl.href,
      cancel_url: cancelUrl.href,
    });
    if (user.email) body.set("customer_email", user.email);

    const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    const session = await stripeResponse.json();
    if (!stripeResponse.ok || !session.url || session.livemode !== false) {
      return reply(502, { error: "Unable to create sandbox checkout. Open Stripe Workbench Logs for the checkout request's exact error." });
    }
    return reply(200, { url: session.url });
  } catch {
    return reply(502, { error: "Checkout is temporarily unavailable. Please try again." });
  }
});
