const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/billing.js`, 'utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));

function setup(rows = [], options = {}) {
    const ids = [
        'upgradeButton', 'planBadge', 'billingMessage', 'planStatus',
        'subscriptionPanel', 'closeSubscriptionPanel', 'subscriptionPortalButton', 'subscriptionUpgradeButton',
        'subscriptionComparison', 'subscriptionPanelDetails', 'subscriptionPanelTitle',
        'comparisonLanguages', 'comparisonSets', 'comparisonCards',
        'subscriptionPanelPlan', 'subscriptionPanelSummary', 'subscriptionPanelStatus',
        'subscriptionPanelDateLabel', 'subscriptionPanelDate', 'subscriptionPanelMessage',
    ];
    const elements = Object.fromEntries(ids.map(id => [id, {
        textContent: id === 'upgradeButton' ? 'Try Pro checkout (test)' : '',
        disabled: false, hidden: id === 'subscriptionPanel',
        classList: { toggle() {} }, focus() { this.focused = true; },
        addEventListener(event, handler) { this[event] = handler; },
    }]));
    let session = options.signedOut ? null : { user: { id: 'user-a' }, access_token: 'test-token' };
    let authCallback;
    const calls = [];
    const client = {
        auth: {
            getSession: async () => ({ data: { session } }),
            onAuthStateChange: callback => { authCallback = callback; },
        },
        from(name) {
            calls.push(['from', name]);
            const query = {
                select() { return this; },
                eq(key, value) { calls.push(['eq', key, value]); return this; },
                then(resolve, reject) {
                    return (options.pending || Promise.resolve({ data: rows, error: options.error })).then(resolve, reject);
                },
            };
            return query;
        },
        functions: { invoke: async name => {
            calls.push(['invoke', name]);
            if (options.invokeError) return { error: options.invokeError };
            return { data: { url: options.checkoutUrl || (name === 'create_billing_portal' ? 'https://billing.stripe.com/p/session/test' : 'https://checkout.stripe.com/test') } };
        } },
    };
    vm.runInNewContext(source, {
        document: { getElementById: id => elements[id] }, URL,
        setTimeout: () => {}, // Auth tests control subsequent refresh explicitly.
        window: {
            supabaseClient: client, addEventListener() {}, history: { replaceState() {} },
            location: { href: options.href || 'http://127.0.0.1:5501/', assign: url => calls.push(['redirect', url]) },
        },
    });
    return { elements, calls, signOut() { session = null; authCallback('SIGNED_OUT', null); } };
}

test('verified active Pro displays status and hides checkout', async () => {
    const s = setup([{ status: 'active', is_pro_price: true, livemode: false, current_period_end: '2099-01-01T00:00:00Z' }]);
    await settle();
    assert.equal(s.elements.planStatus.textContent, 'Pro — test subscription');
    assert.equal(s.elements.upgradeButton.hidden, true);
    assert.ok(s.calls.some(call => call[0] === 'eq' && call[1] === 'user_id' && call[2] === 'user-a'));
});

test('subscriber opens the in-app subscription view before Stripe billing management', async () => {
    const s = setup([{ status: 'active', is_pro_price: true, livemode: false, current_period_end: '2099-01-01T00:00:00Z' }]);
    await settle();
    assert.equal(s.elements.planBadge.disabled, false);
    await s.elements.planBadge.click();
    assert.equal(s.elements.subscriptionPanel.hidden, false);
    assert.equal(s.elements.subscriptionPanelPlan.textContent, 'Pro');
    assert.equal(s.elements.subscriptionPanelStatus.textContent, 'Active');
    assert.equal(s.elements.subscriptionComparison.hidden, true);
    assert.equal(s.elements.subscriptionPanelDetails.hidden, false);
    assert.equal(s.calls.some(call => call[0] === 'invoke'), false);
    assert.equal(s.elements.closeSubscriptionPanel.focused, true);
    s.elements.closeSubscriptionPanel.click();
    assert.equal(s.elements.subscriptionPanel.hidden, true);
    assert.equal(s.elements.planBadge.focused, true);
    s.elements.planBadge.click();
    await s.elements.subscriptionPortalButton.click();
    assert.ok(s.calls.some(call => call[0] === 'invoke' && call[1] === 'create_billing_portal'));
    assert.ok(s.calls.some(call => call[0] === 'redirect' && call[1] === 'https://billing.stripe.com/p/session/test'));
});
test('plan badge opens upgrades without billing history and retains billing management after cancellation', async () => {
    const canceled = setup([{ status: 'canceled', is_pro_price: true, livemode: false }]);
    const free = setup([]);
    await settle();
    assert.equal(canceled.elements.planBadge.disabled, false);
    assert.equal(free.elements.planBadge.disabled, false);
    free.elements.planBadge.click();
    assert.equal(free.elements.subscriptionPanel.hidden, false);
    assert.equal(free.elements.subscriptionPanelPlan.textContent, 'Free');
    assert.equal(free.elements.subscriptionUpgradeButton.hidden, false);
    assert.equal(free.elements.subscriptionPortalButton.hidden, true);
    assert.equal(free.elements.subscriptionComparison.hidden, false);
    assert.equal(free.elements.subscriptionPanelDetails.hidden, true);
    assert.equal(free.elements.subscriptionPanelTitle.textContent, 'Go Pro');
    assert.equal(free.elements.comparisonLanguages.textContent, '3');
    assert.equal(free.elements.comparisonSets.textContent, '3');
    assert.equal(free.elements.comparisonCards.textContent, '50');
    assert.match(free.elements.subscriptionPanelSummary.textContent, /unlimited languages, sets, and flashcards/);
    assert.equal(free.calls.some(call => call[0] === 'invoke'), false);
    await free.elements.subscriptionUpgradeButton.click();
    assert.ok(free.calls.some(call => call[0] === 'invoke' && call[1] === 'create_checkout'));
    assert.ok(free.calls.some(call => call[0] === 'redirect' && call[1] === 'https://checkout.stripe.com/test'));
    canceled.elements.planBadge.click();
    assert.equal(canceled.elements.subscriptionPortalButton.hidden, false);
});
test('portal rejects unexpected links and displays backend errors', async () => {
    const rows = [{ status: 'active', is_pro_price: true, livemode: false, current_period_end: '2099-01-01T00:00:00Z' }];
    const badUrl = setup(rows, { checkoutUrl: 'https://evil.example/' });
    const failed = setup(rows, { invokeError: { context: { json: async () => ({ error: 'Configure Customer portal first.' }) } } });
    await settle();
    await badUrl.elements.planBadge.click();
    await badUrl.elements.subscriptionPortalButton.click();
    await failed.elements.planBadge.click();
    await failed.elements.subscriptionPortalButton.click();
    assert.equal(badUrl.calls.some(call => call[0] === 'redirect'), false);
    assert.equal(failed.elements.billingMessage.textContent, 'Configure Customer portal first.');
    assert.equal(failed.elements.subscriptionPanelMessage.textContent, 'Configure Customer portal first.');
    assert.equal(failed.elements.planBadge.disabled, false);
});
test('scheduled cancellation remains Pro and displays cancellation notice', async () => {
    const s = setup([{ status: 'active', is_pro_price: true, livemode: false, cancel_at_period_end: true, current_period_end: '2030-01-01T00:00:00Z' }]);
    await settle();
    assert.match(s.elements.planStatus.textContent, /^Pro — test subscription · Ends /);
    assert.match(s.elements.billingMessage.textContent, /Cancellation is scheduled/);
});

test('explicit cancel_at shows the actual end date without period-end flag', async () => {
    const end = '2030-06-15T12:00:00Z';
    const s = setup([{ status: 'active', is_pro_price: true, livemode: false, cancel_at_period_end: false,
        current_period_end: '2030-07-01T12:00:00Z', cancel_at: end }]);
    await settle();
    const formatted = new Date(end).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    assert.equal(s.elements.planStatus.textContent, `Pro — test subscription · Ends ${formatted}`);
    assert.match(s.elements.billingMessage.textContent, /Cancellation is scheduled/);
});

test('an elapsed explicit cancellation date no longer displays Pro', async () => {
    const s = setup([{ status: 'active', is_pro_price: true, livemode: false,
        current_period_end: '2099-01-01T00:00:00Z', cancel_at: '2020-01-01T00:00:00Z' }]);
    await settle();
    assert.notEqual(s.elements.planStatus.textContent, 'Pro — test subscription');
});
test('canceled or unrelated subscriptions do not display Pro', async () => {
    const s = setup([{ status: 'canceled', is_pro_price: true, livemode: false }, { status: 'active', is_pro_price: false, livemode: false }]);
    await settle();
    assert.equal(s.elements.planStatus.textContent, 'Free plan');
    assert.equal(s.elements.upgradeButton.disabled, false);
    await s.elements.upgradeButton.click();
    assert.ok(s.calls.some(call => call[0] === 'invoke' && call[1] === 'create_checkout'));
});
test('checkout success query cannot grant Pro without subscription records', async () => {
    const s = setup([], { href: 'http://127.0.0.1:5501/?checkout=success' });
    await settle();
    assert.equal(s.elements.planStatus.textContent, 'Free plan');
    assert.match(s.elements.billingMessage.textContent, /Waiting for payment confirmation/);
    assert.equal(s.elements.upgradeButton.disabled, true);
    assert.equal(s.elements.planBadge.disabled, true);
    assert.equal(s.elements.subscriptionUpgradeButton.disabled, true);
});
test('database failure is not mislabeled Free and disables checkout', async () => {
    const s = setup([], { error: { message: 'Network error' } });
    await settle();
    assert.equal(s.elements.planStatus.textContent, 'Subscription status unavailable');
    assert.equal(s.elements.upgradeButton.disabled, true);
});
test('signed out users never query subscription rows', async () => {
    const s = setup([], { signedOut: true });
    await settle();
    assert.equal(s.calls.length, 0);
    assert.equal(s.elements.upgradeButton.hidden, true);
});
test('late database response cannot restore Pro after sign out', async () => {
    let resolve;
    const pending = new Promise(done => { resolve = done; });
    const s = setup([], { pending });
    await settle();
    s.signOut();
    resolve({ data: [{ status: 'active', is_pro_price: true, livemode: false }] });
    await settle();
    assert.equal(s.elements.planStatus.textContent, 'Sign in to view your plan');
    assert.equal(s.elements.upgradeButton.disabled, true);
});
