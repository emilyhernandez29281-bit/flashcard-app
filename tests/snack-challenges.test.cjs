const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../implementation/snack-challenges.js');
const snacks = globalThis.SnackChallenges;

test('reward rings update their fill, centered count and accessible progress after earning and claiming', () => {
    const vm = require('node:vm');
    const source = require('node:fs').readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const state = snacks.normalize({reviews:5});
    const properties = {};
    const bar = {setAttribute(name, value) {this[name] = value;}};
    const count = {};
    const product = {dataset:{name:'Tomato cereal'},
        style:{setProperty(name, value) {properties[name] = value;}},
        classList:{toggle(name, value) {product.ready = value;}},
        querySelector:selector => selector === 'progress' ? bar : count};
    const ctx = vm.createContext({SnackChallenges:snacks, snackChallenges:state, goalCompletionDates:[],
        document:{querySelectorAll:() => [product]}});
    vm.runInContext(source.slice(source.indexOf('function renderVendingSnackProgress()'), source.indexOf('function openSnackDetails(')), ctx);
    ctx.renderVendingSnackProgress();
    assert.equal(properties['--snack-progress'], '50%');
    assert.equal(count.textContent, '5 / 10');
    assert.equal(bar.value, 5);
    state.reviews = 10;
    ctx.renderVendingSnackProgress();
    assert.equal(properties['--snack-progress'], '100%');
    assert.equal(product.ready, true);
    snacks.claim(state, 'Tomato cereal');
    ctx.renderVendingSnackProgress();
    assert.equal(properties['--snack-progress'], '0%');
    assert.equal(count.textContent, '0 / 10');
});

test('tomato slice can be earned and its challenge starts fresh after sharing', () => {
    const state = snacks.normalize();
    for (let i = 0; i < 14; i++) snacks.recordReview(state, '2026-11-20');
    assert.equal(snacks.claim(state, 'Tomato slice'), false);
    snacks.recordReview(state, '2026-11-20');
    assert.equal(snacks.claim(state, 'Tomato slice'), true);
    assert.equal(snacks.progress(state, 'Tomato slice').current, 0);
    assert.equal(snacks.claim(state, 'Tomato slice'), false);
});

test('reviews unlock a treat once, then require fresh work after claiming', () => {
    const state = snacks.normalize();
    assert.equal(snacks.claim(state, 'Tomato cereal'), false);
    for (let i = 0; i < 10; i++) snacks.recordReview(state, '2026-11-14');
    assert.equal(snacks.progress(state, 'Tomato cereal').ready, true);
    assert.equal(snacks.progress(state, 'Tomato chips').current, 10);
    assert.equal(snacks.claim(state, 'Tomato cereal'), true);
    assert.equal(snacks.claim(state, 'Tomato cereal'), false);
    assert.equal(snacks.progress(state, 'Tomato cereal').current, 0);
    snacks.recordReview(state, '2026-11-15');
    const restored = snacks.normalize(JSON.parse(JSON.stringify(state)));
    assert.equal(snacks.progress(restored, 'Tomato cereal').current, 1);
    assert.equal(snacks.progress(restored, 'Tomato chips').current, 11);
});

test('day challenges count distinct dates, tolerate gaps, and persist claim baselines', () => {
    const state = snacks.normalize();
    ['2026-11-01', '2026-11-01', '2026-11-03', '2026-11-14'].forEach(day => snacks.recordReview(state, day));
    assert.equal(snacks.progress(state, 'Tomato juice').ready, true);
    assert.equal(snacks.progress(state, 'Tomato boba').current, 3);
    assert.equal(snacks.claim(state, 'Tomato juice'), true);
    const restored = snacks.normalize(state);
    assert.equal(snacks.progress(restored, 'Tomato juice').current, 0);
    snacks.recordReview(restored, '2026-11-14');
    assert.equal(snacks.progress(restored, 'Tomato juice').current, 0);
    snacks.recordReview(restored, '2026-11-15');
    assert.equal(snacks.progress(restored, 'Tomato juice').current, 1);
});

test('goal rewards require three unique completed days and cannot be claimed twice', () => {
    const state = snacks.normalize();
    const goals = ['2026-11-01', '2026-11-01', '2026-11-02'];
    assert.equal(snacks.claim(state, 'Tomato ice cream', goals), false);
    goals.push('2026-11-03');
    assert.equal(snacks.claim(state, 'Tomato ice cream', goals), true);
    assert.equal(snacks.claim(state, 'Tomato ice cream', goals), false);
    assert.equal(snacks.progress(state, 'Tomato ice cream', goals).current, 0);
});

test('invalid saved challenge data resets safely', () => {
    assert.deepEqual(snacks.normalize(null), snacks.normalize());
    const state = snacks.normalize({reviews:-10, days:['bad', null], claimed:{'Tomato cereal':-2}});
    assert.equal(state.reviews, 0);
    assert.equal(state.days.length, 0);
    assert.equal(snacks.progress(state, 'Tomato cereal').current, 0);
});

test('challenge counters and claimed rewards survive the app storage round trip', async () => {
    const vm = require('node:vm');
    const fs = require('node:fs');
    const values = new Map();
    const context = vm.createContext({window:{}, localStorage:{getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)}});
    vm.runInContext(fs.readFileSync(`${__dirname}/../implementation/snack-challenges.js`, 'utf8'), context);
    vm.runInContext(fs.readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), context);
    const adapter = new context.window.FlashcardStorageAdapters.LocalStorageAdapter('snack-test', false);
    const state = snacks.normalize({reviews:12, days:['2026-11-14'], claimed:{'Tomato cereal':10}});
    await adapter.save({settings:{snackChallenges:state}});
    const restored = await adapter.load();
    assert.equal(restored.settings.snackChallenges.reviews, 12);
    assert.equal(restored.settings.snackChallenges.claimed['Tomato cereal'], 10);
    assert.equal(restored.settings.snackChallenges.days[0], '2026-11-14');
});

test('snack popup explains earning, blocks early claims, and reveals a reward only once', () => {
    const vm = require('node:vm');
    const fs = require('node:fs');
    const source = fs.readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const elements = {};
    const get = id => elements[id] ||= {dataset:{}, handlers:{}, setAttribute(){}, addEventListener(type, fn){this.handlers[type] = fn;}, showModal(){this.open = true;}, close(){this.open = false;}};
    const state = snacks.normalize({reviews:9});
    let saves = 0;
    const context = vm.createContext({
        SnackChallenges:snacks, snackChallenges:state, goalCompletionDates:[],
        vendingMachinePanel:{hidden:false}, dogFrames:[{},{}],
        document:{getElementById:get, querySelectorAll:() => []},
        dogSpeechBubble:{}, dogphoto:{setAttribute(){}},
        setDogFrame(){}, saveAppData(){saves++;}
    });
    vm.runInContext(source.slice(source.indexOf('function renderVendingSnackProgress()'), source.indexOf('const vendingMachinePanel =')), context);
    const product = {dataset:{name:'Tomato cereal'}, querySelector:() => ({getAttribute:() => 'images/reward%20images/tomatocereal.png'})};
    context.openSnackDetails(product);
    assert.equal(get('snackDetails').open, true);
    assert.equal(get('snackName').textContent, 'Tomato cereal');
    assert.match(get('snackChallenge').textContent, /10 cards/);
    assert.equal(get('snackClaim').disabled, true);
    assert.equal(get('snackReaction').textContent, '');
    get('snackClaim').handlers.click();
    assert.equal(saves, 0);
    snacks.recordReview(state, '2026-11-14');
    context.openSnackDetails(product);
    assert.equal(get('snackClaim').disabled, false);
    get('snackClaim').handlers.click();
    assert.equal(saves, 1);
    assert.ok(get('snackReaction').textContent.length > 0);
    assert.equal(get('snackDetailProgress').value, 0);
    get('snackClaim').handlers.click();
    assert.equal(saves, 1);
    get('snackClose').handlers.click();
    assert.equal(get('snackDetails').open, false);
});
