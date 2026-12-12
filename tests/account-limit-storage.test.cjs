const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

test('Pro data loads beyond the default 1000-row API page', async () => {
    const window = {};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), { window });
    const records = Array.from({ length: 1251 }, (_, id) => ({ id }));
    const ranges = [];
    const query = {
        select() { return this; }, eq() { return this; }, order() { return this; },
        async range(start, end) { ranges.push([start, end]); return { data: records.slice(start, end + 1) }; },
    };
    const adapter = new window.FlashcardStorageAdapters.RelationalSupabaseStorageAdapter({ from: () => query }, { id: 'test' });
    const result = await adapter.loadRows('cards', 'id');
    assert.equal(result.data.length, 1251);
    assert.deepEqual(ranges, [[0,499], [500,999], [1000,1499]]);
});

test('card sentences survive normalization and are mirrored into cloud settings', async () => {
    const values = new Map();
    const localStorage = {
        getItem: key => values.has(key) ? values.get(key) : null,
        setItem: (key, value) => values.set(key, value),
    };
    const window = {};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), { window, localStorage });
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('sentence-test', false);
    const data = {
        languages: [{ id: 'language-a', name: 'Spanish' }],
        sets: [{ id: 'set-a', languageId: 'language-a', name: 'Basics' }],
        cards: [{ id: 'card-a', setId: 'set-a', languageId: 'language-a', word: 'hola', definition: 'hello', sentence: 'Hola, Ana.' }],
        settings: {},
    };
    await adapter.save(data);
    const saved = JSON.parse(values.get('sentence-test'));
    assert.equal(saved.cards[0].sentence, 'Hola, Ana.');
    assert.equal(saved.settings.cardSentences['card-a'], 'Hola, Ana.');
});

function creationContext(save) {
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const start = source.indexOf('async function persistNewRecord(');
    const end = source.indexOf('window.addEventListener("account-plan-changed"', start);
    const app = { inert: false };
    const context = {
        creationSaving: false, activeAuthUserId: 'test-user', signOutButton: { disabled: false },
        languages: [], sets: [], cards: [],
        document: { getElementById: () => app },
        window: { flashcardStorage: { save } },
        showLimitMessage(text) { context.message = text; }, updateAccountUsage() {},
        getAppData() { return { languages: context.languages, sets: context.sets, cards: context.cards }; },
    };
    vm.createContext(context);
    vm.runInContext(source.slice(start, end), context);
    return { context, app };
}

test('rejected creation leaves local cards unchanged and shows the limit error', async () => {
    const { context, app } = creationContext(async () => { throw new Error('Free plan limit reached: 50 cards per set.'); });
    assert.equal(await context.persistNewRecord('cards', { id: 'new' }), false);
    assert.equal(context.cards.length, 0);
    assert.match(context.message, /50 cards/);
    assert.equal(app.inert, false);
    assert.equal(context.signOutButton.disabled, false);
});

test('new content appears only after successful persistence', async () => {
    let done;
    const { context, app } = creationContext(() => new Promise(resolve => { done = resolve; }));
    const saving = context.persistNewRecord('languages', { id: 'new', name: 'Spanish' });
    assert.equal(context.languages.length, 0);
    assert.equal(app.inert, true);
    done();
    assert.equal(await saving, true);
    assert.equal(context.languages.length, 1);
    assert.equal(app.inert, false);
});

test('study checkbox defaults survive saving and reloading, including unchecked values', async () => {
    const values = new Map();
    const localStorage = {getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
    const window = {};
    vm.runInNewContext(readFileSync(__dirname + '/../implementation/storage.js', 'utf8'), {window, localStorage});
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('study-defaults', false);
    for (const enabled of [true, false]) {
        const settings = {practiceShowTimer:enabled, practiceShowPronunciation:enabled, practiceShowCategory:enabled, practiceReverseSides:enabled, practiceTypingEnabled:enabled};
        await adapter.save({languages:[], sets:[], cards:[], settings});
        const loaded = await adapter.load();
        for (const key of Object.keys(settings)) assert.equal(loaded.settings[key], enabled, key);
    }
});

test('machine credit persists separately from the wallet, including legacy storage reloads', async () => {
    const values = new Map();
    const localStorage = {getItem:key => values.get(key) ?? null,setItem:(key,value) => values.set(key,value)};
    const window = {};
    vm.runInNewContext(readFileSync(__dirname + '/../implementation/storage.js','utf8'),{window,localStorage});
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('vending-credit',true);
    await adapter.save({languages:[],sets:[],cards:[],settings:{tomatoes:20,vendingTomatoes:17}});
    let loaded = await adapter.load();
    assert.equal(loaded.settings.tomatoes,20);
    assert.equal(loaded.settings.vendingTomatoes,17);
    values.delete('vending-credit');
    loaded = await new window.FlashcardStorageAdapters.LocalStorageAdapter('vending-credit',true).load();
    assert.equal(loaded.settings.vendingTomatoes,17);
    for (const [value,expected] of [[-10,0],[2.7,2],['invalid',0]]) {
        await adapter.save({languages:[],sets:[],cards:[],settings:{vendingTomatoes:value}});
        assert.equal((await adapter.load()).settings.vendingTomatoes,expected);
    }
});

test('goal amount, mode, and card selection remain defaults after reloading', async () => {
    const values = new Map();
    const localStorage = {getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
    const window = {};
    vm.runInNewContext(readFileSync(__dirname + '/../implementation/storage.js', 'utf8'), {window, localStorage});
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('goal-defaults', false);
    for (const filter of ['all', 'mastered', 'unmastered', 'noun', 'verb', 'adjective', 'adverb', 'other']) {
        await adapter.save({languages:[], sets:[], cards:[], settings:{sessionGoal:23, sessionGoalMode:'master', practiceCardFilter:filter}});
        const loaded = await adapter.load();
        assert.equal(loaded.settings.sessionGoal, 23);
        assert.equal(loaded.settings.sessionGoalMode, 'master');
        assert.equal(loaded.settings.practiceCardFilter, filter);
    }
});
