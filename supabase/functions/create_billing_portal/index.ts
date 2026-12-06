// Sandbox customer portal. Deploy as create_billing_portal.
// Disable legacy JWT verification: this handler verifies the user with Supabase Auth.
// Reuses APP_URL and STRIPE_SECRET_KEY; Supabase supplies its URL and anon key.
Deno.serve(async (request) => {
  let appUrl;
  try {
    appUrl = new URL(Deno.env.get("APP_URL") || "");
    if (!["http:", "https:"].includes(appUrl.protocol) || appUrl.username || appUrl.password) throw new Error();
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
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!stripeKey.startsWith("sk_test_") || !supabaseUrl || !supabaseKey) {
    return reply(503, { error: "Sandbox billing settings are missing or invalid." });
  }
  try {
    const authHeaders = { Authorization: authorization, apikey: supabaseKey };
    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: authHeaders });
    if (!authResponse.ok) return reply(401, { error: "Please sign in again." });
    const user = await authResponse.json();
    if (!user.id) return reply(401, { error: "Please sign in again." });

    // Never accept a customer ID, email, or return URL from the browser.
    // RLS and the verified user filter restrict access to this user's billing rows.
    const query = new URLSearchParams({
      select: "stripe_customer_id,status",
      user_id: `eq.${user.id}`,
      livemode: "eq.false",
      order: "updated_at.desc",
      limit: "1",
    });
    async function findSubscription(ongoing) {
      const params = new URLSearchParams(query);
      if (ongoing) params.set("status", "not.in.(canceled,incomplete_expired)");
      const response = await fetch(`${supabaseUrl}/rest/v1/billing_subscriptions?${params}`, { headers: authHeaders });
      if (!response.ok) throw new Error("Subscription lookup failed");
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error("Invalid subscription response");
      return rows[0];
    }
    // Prefer an ongoing subscription; retain portal access after cancellation.
    const subscription = await findSubscription(true) || await findSubscription(false);
    if (!subscription) return reply(404, { error: "No billing account found yet. Refresh status after your first checkout." });
    if (!/^cus_[a-z\d]+$/i.test(subscription.stripe_customer_id || "")) throw new Error("Invalid billing customer");

    const returnUrl = new URL(appUrl);
    returnUrl.searchParams.set("billing", "returned");
    const response = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${stripeKey}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ customer: subscription.stripe_customer_id, return_url: returnUrl.href }),
    });
    const session = await response.json();
    if (!response.ok || !session.url) {
      return reply(502, { error: "Could not open billing management. Save your Stripe sandbox Customer portal settings, then try again. Stripe Workbench Logs has the exact error." });
    }
    const portalUrl = new URL(session.url);
    if (portalUrl.protocol !== "https:" || portalUrl.hostname !== "billing.stripe.com" || portalUrl.username || portalUrl.password) {
      throw new Error("Unexpected portal URL");
    }
    return reply(200, { url: portalUrl.href });
  } catch {
    return reply(502, { error: "Billing management is temporarily unavailable. Please try again." });
  }
});
