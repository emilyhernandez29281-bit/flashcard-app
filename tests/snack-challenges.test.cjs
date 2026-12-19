const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../implementation/snack-challenges.js');
const snacks = globalThis.SnackChallenges;

test('mystery rewards reveal permanently and show only unused quantities after earning and feeding', () => {
    const vm = require('node:vm');
    const source = require('node:fs').readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const state = snacks.normalize({reviews:5});
    const count = {};
    const image = {};
    const classes = new Map();
    const product = {dataset:{name:'Tomato cereal'},
        setAttribute(name, value) {this[name] = value;},
        classList:{toggle(name, value) {classes.set(name, value);}},
        querySelector:selector => selector === 'img' ? image : count};
    const ctx = vm.createContext({SnackChallenges:snacks, snackChallenges:state, goalCompletionDates:[],
        document:{querySelectorAll:() => [product]}});
    vm.runInContext(source.slice(source.indexOf('function renderVendingSnackProgress()'), source.indexOf('function openSnackDetails(')), ctx);
    ctx.renderVendingSnackProgress();
    assert.equal(count.textContent, '0');
    assert.equal(classes.get('snack-discovered'), false);
    assert.equal(product.dataset.rewardLabel, '');
    assert.equal(image.alt, 'Mystery food silhouette');
    assert.doesNotMatch(product['aria-label'], /cereal/i);
    state.reviews = 100;
    ctx.renderVendingSnackProgress();
    assert.equal(count.textContent, '0', 'old challenge totals no longer award food');
    snacks.earn(state, 'Tomato cereal');
    ctx.renderVendingSnackProgress();
    assert.equal(classes.get('snack-ready'), true);
    assert.equal(classes.get('snack-discovered'), true);
    assert.equal(count.textContent, '1');
    assert.equal(image.alt, 'Tomato cereal');
    assert.equal(product.dataset.rewardLabel, 'Tomato cereal');
    snacks.earn(state, 'Tomato cereal');
    ctx.renderVendingSnackProgress();
    assert.equal(count.textContent, '2');
    snacks.consume(state, 'Tomato cereal');
    snacks.consume(state, 'Tomato cereal');
    ctx.renderVendingSnackProgress();
    assert.equal(count.textContent, '0');
    assert.equal(classes.get('snack-ready'), false);
    assert.equal(classes.get('snack-discovered'), true);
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
    const invalid = snacks.normalize({inventory:{'Tomato cereal':-1, 'Tomato chips':2.5}, discovered:{'Tomato slice':'yes'}});
    assert.equal(invalid.inventory['Tomato cereal'], 0);
    assert.equal(invalid.inventory['Tomato chips'], 0);
    assert.equal(invalid.discovered['Tomato slice'], false);
});

test('gift reveals persist after feeding while cleared challenge reveals stay mysteries after reload', () => {
    const state = snacks.normalize({claimed:{'Tomato chocolate':70}, discovered:{'Tomato chocolate':false}});
    assert.equal(state.discovered['Tomato chocolate'], false);
    assert.equal(snacks.earnGift(state, 'Tomato cereal'), true);
    snacks.consume(state, 'Tomato cereal');
    const restored = snacks.normalize(JSON.parse(JSON.stringify(state)));
    assert.equal(restored.giftRevealed['Tomato cereal'], true);
    assert.equal(restored.discovered['Tomato cereal'], true);
    assert.equal(restored.inventory['Tomato cereal'], 0);
    assert.equal(restored.giftRevealed['Tomato chocolate'], false);
    assert.equal(restored.discovered['Tomato chocolate'], false);
});

test('earned food accumulates without duplicate collection and remains discovered after consumption', () => {
    const state = snacks.normalize({reviews:35, claimed:{'Tomato slice':15}});
    assert.equal(state.discovered['Tomato slice'], false, 'legacy challenge claims cannot reveal mystery food');
    assert.equal(state.inventory['Tomato slice'], 0, 'legacy claims were already fed');
    assert.equal(snacks.collectEarned(state), true);
    assert.equal(state.inventory['Tomato cereal'], 3);
    assert.equal(state.inventory['Tomato slice'], 1);
    assert.equal(snacks.progress(state, 'Tomato cereal').current, 5);
    assert.equal(snacks.collectEarned(state), false);
    assert.equal(state.inventory['Tomato cereal'], 3);
    assert.equal(snacks.earn(state, 'Tomato cereal'), true);
    assert.equal(state.inventory['Tomato cereal'], 4);
    for (let index = 0; index < 4; index++) assert.equal(snacks.consume(state, 'Tomato cereal'), true);
    assert.equal(snacks.consume(state, 'Tomato cereal'), false);
    assert.equal(state.discovered['Tomato cereal'], true);
    assert.equal(snacks.earn(state, 'Unknown food'), false);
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
    snacks.earn(state, 'Tomato chips', 2);
    snacks.earn(state, 'Tomato boba');
    snacks.consume(state, 'Tomato boba');
    await adapter.save({settings:{snackChallenges:state}});
    const restored = await adapter.load();
    assert.equal(restored.settings.snackChallenges.reviews, 12);
    assert.equal(restored.settings.snackChallenges.claimed['Tomato cereal'], 10);
    assert.equal(restored.settings.snackChallenges.days[0], '2026-11-14');
    assert.equal(restored.settings.snackChallenges.discovered['Tomato cereal'], false);
    assert.equal(restored.settings.snackChallenges.inventory['Tomato chips'], 2);
    assert.equal(restored.settings.snackChallenges.discovered['Tomato boba'], true);
    assert.equal(restored.settings.snackChallenges.inventory['Tomato boba'], 0);
});

test('snack popup blocks early claims and plays the eating GIF before restoring the fullness mood', () => {
    const vm = require('node:vm');
    const fs = require('node:fs');
    const source = fs.readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const elements = {};
    const get = id => elements[id] ||= {textContent:'', dataset:{}, handlers:{}, classList:{toggle(){}}, setAttribute(){}, addEventListener(type, fn){this.handlers[type] = fn;}, showModal(){this.open = true;}, close(){this.open = false;}};
    const state = snacks.normalize({reviews:9});
    let saves = 0;
    let reward = 25;
    let image;
    let finish;
    let displayedMood;
    const context = vm.createContext({
        SnackChallenges:snacks, snackChallenges:state, goalCompletionDates:[],
        vendingMachinePanel:{hidden:false}, startButton:{hidden:false},
        DogFullness:{level:() => reward}, dogFullness:{},
        document:{getElementById:get, querySelectorAll:() => [], createElement:() => get('eating')},
        dogphoto:{appendChild(element){image = element; element.remove = () => {image = null;};}},
        window:{matchMedia:() => ({matches:false})},
        setTimeout(callback, delay){if (delay === 3300) finish = callback;},
        clearTimeout(){},
        rewardDogFullness(activity){assert.equal(activity, 'snack'); reward += 20;},
        renderDogFullness(){}, renderDogHungerMood(level){displayedMood = level;},
        saveAppData(){saves++;}
    });
    vm.runInContext(source.slice(source.indexOf('function renderVendingSnackProgress()'), source.indexOf('const vendingMachinePanel =')), context);
    const product = {dataset:{name:'Tomato cereal'}, querySelector:() => ({getAttribute:() => 'images/reward%20images/tomatocereal.png'})};
    context.openSnackDetails(product);
    assert.equal(get('snackDetails').open, true);
    assert.equal(get('snackName').textContent, 'Mystery food');
    assert.equal(get('snackProgressText').textContent, '0 available to feed');
    assert.equal(get('snackClaim').disabled, true);
    assert.equal(get('snackReaction').textContent, '');
    get('snackClaim').handlers.click();
    assert.equal(saves, 0);
    snacks.earn(state, 'Tomato cereal');
    context.openSnackDetails(product);
    assert.equal(get('snackClaim').disabled, false);
    get('snackClaim').handlers.click();
    assert.equal(saves, 1);
    assert.match(get('snackReaction').textContent, /room for more tomatoes/);
    assert.equal(state.inventory['Tomato cereal'], 0);
    assert.equal(get('snackDetails').open, false);
    assert.match(image.src, /dogeating\.gif/);
    image.handlers.load();
    assert.equal(image.hidden, false);
    assert.equal(displayedMood, undefined);
    finish();
    assert.equal(image, null);
    assert.equal(displayedMood, 45);
    get('snackClaim').handlers.click();
    assert.equal(saves, 1);
});
