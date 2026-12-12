const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8');

function adapter() {
    const values = new Map();
    const window = {};
    const localStorage = {getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
    vm.runInNewContext(source, {window, localStorage});
    return new window.FlashcardStorageAdapters.LocalStorageAdapter('practice-defaults', false);
}

test('goal amount, goal type, scoped category filter, and timer duration survive a storage round trip', async () => {
    const storage = adapter();
    await storage.save({languages:[{id:'lang', name:'Spanish'}], sets:[{id:'set', languageId:'lang', name:'Travel'}], cards:[],
        settings:{sessionGoal:30, sessionGoalMode:'master', practiceCardFilter:'travel',
            categories:[], categoriesBySet:{set:['travel']}, practiceTimerDurationMs:25 * 60000}});
    const restored = await storage.load();
    assert.equal(restored.settings.sessionGoal, 30);
    assert.equal(restored.settings.sessionGoalMode, 'master');
    assert.equal(restored.settings.practiceCardFilter, 'travel');
    assert.equal(restored.settings.practiceTimerDurationMs, 25 * 60000);
});

test('missing or invalid saved timer durations fall back to ten minutes', async () => {
    for (const duration of [undefined, 0, -1, 'invalid', 3599999001]) {
        const storage = adapter();
        await storage.save({settings:{practiceTimerDurationMs:duration}});
        assert.equal((await storage.load()).settings.practiceTimerDurationMs, 10 * 60000);
    }
});
