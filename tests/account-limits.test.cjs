const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
function setup() {
    const window = { dispatchEvent() {} };
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/account-limits.js`, 'utf8'), {
        window, CustomEvent: class {},
    });
    return window.accountLimits;
}
test('free limits permit last slot and reject the next creation', () => {
    const quota = setup();
    quota.setPlan({ ready: true, isPro: false });
    for (const [kind, cap] of Object.entries(quota.limits)) {
        assert.equal(quota.check(kind, cap - 1).allowed, true);
        assert.equal(quota.check(kind, cap).allowed, false);
        assert.equal(quota.check(kind, cap + 10).allowed, false);
    }
    assert.match(quota.check('sets', 3).message, /per language/);
});
test('Pro removes caps and counters show Unlimited', () => {
    const quota = setup();
    quota.setPlan({ ready: true, isPro: true });
    assert.equal(quota.check('cards', 5000).allowed, true);
    assert.equal(quota.counter('Cards', 'cards', 5000), 'Cards: 5000 / Unlimited');
});
test('unknown plan blocks creation and downgrade reapplies cap', () => {
    const quota = setup();
    assert.equal(quota.check('languages', 0).allowed, false);
    quota.setPlan({ ready: true, isPro: true });
    quota.setPlan({ ready: true, isPro: false });
    assert.equal(quota.check('languages', 4).allowed, false);
    assert.equal(quota.counter('Languages', 'languages', 4), 'Languages: 4 / 3');
});
