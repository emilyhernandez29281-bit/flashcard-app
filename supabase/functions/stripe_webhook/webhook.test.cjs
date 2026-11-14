const { readFileSync } = require('node:fs');
const { createHmac, webcrypto } = require('node:crypto');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/index.ts`, 'utf8');
const userId = '5394c56b-e3d0-4fb5-a4b1-d33674f68f97';

function setup({ databaseStatus = 204, metadata = { supabase_user_id: userId }, status = 'active', cancelAt = null, cancelAtPeriodEnd = false } = {}) {
  let handler;
  const calls = [];
  const env = {
    STRIPE_WEBHOOK_SECRET: 'whsec_test', STRIPE_SECRET_KEY: 'sk_test_example',
    STRIPE_PRO_PRICE_ID: 'price_pro', SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-role',
  };
  vm.runInNewContext(source, {
    Deno: { env: { get: key => env[key] }, serve: fn => handler = fn },
    crypto: webcrypto, TextEncoder, Uint8Array, Response,
    console: { error() {} },
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (url.startsWith('https://api.stripe.com/')) return Response.json({
        id: 'sub_test', customer: 'cus_test', livemode: false, metadata, status,
        cancel_at_period_end: cancelAtPeriodEnd, cancel_at: cancelAt,
        items: { data: [{ price: { id: 'price_pro' }, current_period_end: 1900000000 }] },
      });
      return new Response(null, { status: databaseStatus });
    },
  });
  const request = (eventOverrides = {}, signatureMode = 'valid') => {
    const event = { id: 'evt_test', type: 'customer.subscription.updated',
      created: Math.floor(Date.now() / 1000), livemode: false,
      data: { object: { id: 'sub_test', status: 'incomplete' } }, ...eventOverrides };
    const raw = JSON.stringify(event);
    const timestamp = Math.floor(Date.now() / 1000) - (signatureMode === 'expired' ? 600 : 0);
    const digest = createHmac('sha256', signatureMode === 'invalid' ? 'wrong' : env.STRIPE_WEBHOOK_SECRET)
      .update(`${timestamp}.${raw}`).digest('hex');
    return new Request('https://example.supabase.co/functions/v1/stripe_webhook', {
      method: 'POST', body: raw, headers: { 'Stripe-Signature': `t=${timestamp},v1=${digest}` },
    });
  };
  return { handler, request, calls };
}

test('rejects forged and expired signatures before API/database calls', async () => {
  for (const mode of ['invalid', 'expired']) {
    const s = setup();
    assert.equal((await s.handler(s.request({}, mode))).status, 400);
    assert.equal(s.calls.length, 0);
  }
});

test('saves explicit cancellation date even when period-end flag is false', async () => {
  const s = setup({ cancelAt: 1900000000 });
  assert.equal((await s.handler(s.request())).status, 200);
  const sub = JSON.parse(s.calls[1].options.body).p_subscription;
  assert.equal(sub.cancel_at, 1900000000);
  assert.equal(sub.cancel_at_period_end, false);
  assert.equal(sub.status, 'active');
});
test('rejects live events', async () => {
  const s = setup();
  assert.equal((await s.handler(s.request({ livemode: true }))).status, 400);
  assert.equal(s.calls.length, 0);
});
test('uses current Stripe state and maps app user and period end', async () => {
  const s = setup();
  assert.equal((await s.handler(s.request())).status, 200);
  const { p_subscription: sub, p_event: event } = JSON.parse(s.calls[1].options.body);
  assert.equal(sub.status, 'active');
  assert.equal(sub.user_id, userId);
  assert.equal(sub.is_pro_price, true);
  assert.equal(sub.current_period_end, 1900000000);
  assert.equal(event.id, 'evt_test');
});
test('returns failure for database errors so Stripe can retry', async () => {
  const s = setup({ databaseStatus: 500 });
  assert.equal((await s.handler(s.request())).status, 500);
});
test('ignores subscriptions without app user metadata', async () => {
  const s = setup({ metadata: {} });
  assert.equal((await s.handler(s.request())).status, 200);
  assert.equal(s.calls.length, 1);
});
test('records cancellation and supports invoice subscription reference', async () => {
  const s = setup({ status: 'canceled' });
  assert.equal((await s.handler(s.request({ type: 'invoice.paid', data: {
    object: { parent: { subscription_details: { subscription: 'sub_test' } } },
  } }))).status, 200);
  assert.equal(JSON.parse(s.calls[1].options.body).p_subscription.status, 'canceled');
});
