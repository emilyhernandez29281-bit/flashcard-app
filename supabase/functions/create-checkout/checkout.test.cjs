const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const code = readFileSync(`${__dirname}/index.ts`, 'utf8');

function setup(overrides = {}, validUser = true) {
  const env = {
    APP_URL: 'http://localhost:5501/index.html',
    STRIPE_SECRET_KEY: 'sk_test_example',
    STRIPE_PRO_PRICE_ID: 'price_configured',
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_ANON_KEY: 'example', ...overrides,
  };
  let handler;
  const calls = [];
  vm.runInNewContext(code, {
    Deno: { env: { get: name => env[name] }, serve: fn => { handler = fn; } },
    URL, URLSearchParams, Response,
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (url.endsWith('/auth/v1/user')) {
        return Response.json(validUser ? { id: 'verified-user', email: 'test@example.com' } : {},
          { status: validUser ? 200 : 401 });
      }
      return Response.json({ url: 'https://checkout.stripe.com/test', livemode: false });
    },
  });
  const request = (headers = {}, method = 'POST') => new Request('https://example.supabase.co/functions/v1/create-checkout', {
    method, headers: { Origin: 'http://localhost:5501', ...headers },
    ...(method === 'POST' ? { body: JSON.stringify({ user_id: 'forged', price: 'price_forged', return_url: 'https://evil.example' }) } : {}),
  });
  return { handler, request, calls };
}

test('rejects anonymous requests without calling Stripe', async () => {
  const s = setup();
  assert.equal((await s.handler(s.request())).status, 401);
  assert.equal(s.calls.length, 0);
});
test('rejects invalid access tokens', async () => {
  const s = setup({}, false);
  assert.equal((await s.handler(s.request({ Authorization: 'Bearer invalid' }))).status, 401);
  assert.equal(s.calls.length, 1);
});
test('rejects other origins and allows browser preflight', async () => {
  const s = setup();
  assert.equal((await s.handler(s.request({ Origin: 'https://evil.example' }))).status, 403);
  const response = await s.handler(s.request({}, 'OPTIONS'));
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5501');
  assert.equal(s.calls.length, 0);
});
test('refuses live keys and missing return URL', async () => {
  for (const settings of [{ STRIPE_SECRET_KEY: 'sk_live_example' }, { APP_URL: '' }]) {
    const s = setup(settings);
    assert.equal((await s.handler(s.request({ Authorization: 'Bearer token' }))).status, 503);
    assert.equal(s.calls.length, 0);
  }
});
test('uses verified identity and configured price and return URL', async () => {
  const s = setup();
  const response = await s.handler(s.request({ Authorization: 'Bearer valid' }));
  assert.equal(response.status, 200);
  const params = s.calls[1].options.body;
  assert.equal(params.get('client_reference_id'), 'verified-user');
  assert.equal(params.get('subscription_data[metadata][supabase_user_id]'), 'verified-user');
  assert.equal(params.get('line_items[0][price]'), 'price_configured');
  assert.equal(params.get('managed_payments[enabled]'), 'false');
  assert.equal(params.get('success_url'), 'http://localhost:5501/index.html?checkout=success');
  assert.equal((await response.json()).url, 'https://checkout.stripe.com/test');
});
