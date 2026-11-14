const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const code = readFileSync(`${__dirname}/index.ts`, 'utf8');
function setup(options = {}) {
  let handler;
  const calls = [];
  const env = { APP_URL: 'http://127.0.0.1:5501/', STRIPE_SECRET_KEY: 'sk_test_example',
    SUPABASE_URL: 'https://example.supabase.co', SUPABASE_ANON_KEY: 'test-anon', ...options.env };
  vm.runInNewContext(code, {
    URL, URLSearchParams, Response,
    Deno: { env: { get: key => env[key] }, serve: callback => handler = callback },
    fetch: async (url, config) => {
      calls.push({ url, config });
      if (url.endsWith('/auth/v1/user')) return Response.json({ id: 'verified-user' }, { status: options.authStatus || 200 });
      if (url.includes('/rest/v1/')) {
        const archived = options.archived && new URL(url).searchParams.has('status');
        return Response.json(options.noRows || archived ? [] : [{ stripe_customer_id: 'cus_verified', status: options.archived ? 'canceled' : 'active' }]);
      }
      return Response.json({ url: 'https://billing.stripe.com/p/session/test' }, { status: options.stripeStatus || 200 });
    },
  });
  const request = (authorization = 'Bearer test-token', origin = 'http://127.0.0.1:5501') => new Request('https://example.supabase.co/functions/v1/create_billing_portal', {
    method: 'POST', headers: { Authorization: authorization, Origin: origin },
    body: JSON.stringify({ customer: 'cus_someoneelse', user_id: 'someoneelse', return_url: 'https://evil.example/' }),
  });
  return { handler, calls, request };
}
test('requires valid user authentication before reading billing records', async () => {
  const missing = setup();
  assert.equal((await missing.handler(missing.request(''))).status, 401);
  assert.equal(missing.calls.length, 0);
  const invalid = setup({ authStatus: 401 });
  assert.equal((await invalid.handler(invalid.request())).status, 401);
  assert.equal(invalid.calls.length, 1);
});
test('rejects foreign origins and live keys', async () => {
  const s = setup();
  assert.equal((await s.handler(s.request('Bearer token', 'https://evil.example'))).status, 403);
  const live = setup({ env: { STRIPE_SECRET_KEY: 'sk_live_example' } });
  assert.equal((await live.handler(live.request())).status, 503);
  assert.equal(live.calls.length, 0);
});
test('uses verified identity, RLS token and stored customer; ignores browser IDs', async () => {
  const s = setup();
  assert.equal((await s.handler(s.request())).status, 200);
  const query = new URL(s.calls[1].url).searchParams;
  assert.equal(query.get('user_id'), 'eq.verified-user');
  assert.equal(query.get('livemode'), 'eq.false');
  assert.equal(s.calls[1].config.headers.Authorization, 'Bearer test-token');
  assert.equal(s.calls[2].config.body.get('customer'), 'cus_verified');
  assert.equal(s.calls[2].config.body.get('return_url'), 'http://127.0.0.1:5501/?billing=returned');
});
test('no subscription never creates a portal session', async () => {
  const s = setup({ noRows: true });
  assert.equal((await s.handler(s.request())).status, 404);
  assert.equal(s.calls.some(call => call.url.startsWith('https://api.stripe.com')), false);
});
test('supports canceled subscriptions', async () => {
  const s = setup({ archived: true });
  assert.equal((await s.handler(s.request())).status, 200);
  assert.equal(s.calls.length, 4);
});
test('Stripe configuration failures return a readable setup error', async () => {
  const s = setup({ stripeStatus: 400 });
  const response = await s.handler(s.request());
  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /Customer portal settings/);
});
