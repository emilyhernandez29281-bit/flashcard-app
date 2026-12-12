const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
require('../implementation/set-goals.js');
const goals = globalThis.SetGoals;
const date = '2026-11-17';
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('editing one set never changes another saved or unconfigured set goal', () => {
    const ctx = vm.createContext({SetGoals:goals, setGoals:{}, currentSet:'a', sessionGoal:10, sessionGoalMode:'study'});
    vm.runInContext(source.slice(source.indexOf('function saveSetGoalSettings()'), source.indexOf('function recordSetGoalActivity(')), ctx);
    ctx.restoreSetGoal();
    ctx.sessionGoal = 40;
    ctx.sessionGoalMode = 'master';
    ctx.saveSetGoalSettings();
    ctx.currentSet = 'b';
    ctx.restoreSetGoal();
    assert.equal(ctx.sessionGoal, 10);
    assert.equal(ctx.sessionGoalMode, 'study');
    ctx.sessionGoal = 7;
    ctx.saveSetGoalSettings();
    ctx.currentSet = 'c';
    ctx.restoreSetGoal();
    assert.equal(ctx.sessionGoal, 10);
    assert.equal(ctx.sessionGoalMode, 'study');
    ctx.setGoals = goals.normalize(JSON.parse(JSON.stringify(ctx.setGoals)));
    ctx.currentSet = 'a';
    ctx.restoreSetGoal();
    assert.equal(ctx.sessionGoal, 40);
    assert.equal(ctx.sessionGoalMode, 'master');
    ctx.currentSet = 'b';
    ctx.restoreSetGoal();
    assert.equal(ctx.sessionGoal, 7);
    assert.equal(ctx.sessionGoalMode, 'study');
});

test('each set retains its goal and accumulated progress independently across sessions', () => {
    const state = goals.normalize();
    goals.configure(state, 'one', 3, 'study', date);
    goals.configure(state, 'two', 7, 'master', date);
    for (let i = 0; i < 5; i++) goals.record(state, 'one', 'study', null, 10, 'study', date);
    const restored = goals.normalize(JSON.parse(JSON.stringify(state)));
    assert.deepEqual(goals.progress(restored, 'one', 10, 'study', date), {target:3, mode:'study', count:5, percent:100, achieved:true});
    assert.equal(goals.progress(restored, 'two', 10, 'study', date).count, 0);
    assert.equal(goals.progress(restored, 'two', 10, 'study', date).target, 7);
});

test('a new local day resets counts while keeping the configured goal', () => {
    const state = goals.normalize();
    goals.record(state, 'one', 'study', null, 4, 'study', date);
    const tomorrow = '2026-11-18';
    assert.equal(goals.progress(state, 'one', 10, 'study', tomorrow).count, 0);
    goals.record(state, 'one', 'study', null, 10, 'study', tomorrow);
    assert.equal(state.one.reviews, 1);
    assert.equal(state.one.target, 4);
});

test('mastery counts each newly mastered card once and supports undoing mastery', () => {
    const state = goals.normalize();
    goals.configure(state, 'one', 2, 'master', date);
    for (const id of ['a', 'a', 'b']) goals.record(state, 'one', 'master', id, 2, 'master', date);
    assert.equal(goals.progress(state, 'one', 2, 'master', date).percent, 100);
    goals.record(state, 'one', 'unmaster', 'a', 2, 'master', date);
    assert.equal(goals.progress(state, 'one', 2, 'master', date).count, 1);
    goals.configure(state, 'one', 5, 'master', date);
    assert.equal(goals.progress(state, 'one', 2, 'master', date).percent, 20);
});

test('daily bars show accessible counts and clear overnight without losing their goals', () => {
    const element = () => ({children:[], attributes:{}, style:{},
        append(...items) {this.children.push(...items);}, appendChild(item) {this.children.push(item);},
        setAttribute(key, value) {this.attributes[key] = value;}});
    const button = Object.assign(element(), {dataset:{recordId:'one'}, querySelector() {
        return this.children[0] && {remove:() => this.children.shift()};
    }});
    const state = goals.normalize();
    goals.record(state, 'one', 'study', null, 4, 'study', date);
    let day = date;
    const ctx = vm.createContext({setsContainer:{querySelectorAll:() => [button]},
        document:{createElement:element}, setGoals:state, sessionGoal:10, sessionGoalMode:'study',
        SetGoals:{progress:(...args) => goals.progress(...args, day)}});
    const start = source.indexOf('function updateSetDailyGoalBars()');
    vm.runInContext(source.slice(start, source.indexOf('setInterval(updateSetDailyGoalBars', start)), ctx);
    ctx.updateSetDailyGoalBars();
    let [label, bar] = button.children[0].children;
    assert.equal(label.textContent, '1 / 4');
    assert.equal(bar.attributes['role'], 'progressbar');
    assert.equal(bar.attributes['aria-valuenow'], '1');
    assert.equal(bar.children[0].style.width, '25%');
    for (let i = 0; i < 3; i++) goals.record(state, 'one', 'study', null, 4, 'study', date);
    ctx.updateSetDailyGoalBars();
    const achievement = button.children[0].children;
    assert.equal(achievement.length, 1);
    assert.equal(achievement[0].className, 'set-daily-goal-achieved');
    assert.equal(achievement[0].textContent, '✓ Goal achieved');
    day = '2026-11-18';
    ctx.updateSetDailyGoalBars();
    [label, bar] = button.children[0].children;
    assert.equal(button.children.length, 1);
    assert.equal(label.textContent, '0 / 4');
    assert.equal(bar.children[0].style.width, '0%');
});

test('an untouched set bar keeps its own default when the active practice goal changes', () => {
    const element = () => ({children:[], style:{}, append(...items) {this.children.push(...items);},
        appendChild(item) {this.children.push(item);}, setAttribute() {}});
    const button = Object.assign(element(), {dataset:{recordId:'untouched'}, querySelector() {
        return this.children[0] && {remove:() => this.children.shift()};
    }});
    const ctx = vm.createContext({SetGoals:goals, setGoals:{}, sessionGoal:40, sessionGoalMode:'master',
        document:{createElement:element}, setsContainer:{querySelectorAll:() => [button]}});
    const start = source.indexOf('function updateSetDailyGoalBars()');
    vm.runInContext(source.slice(start, source.indexOf('setInterval(updateSetDailyGoalBars', start)), ctx);
    ctx.updateSetDailyGoalBars();
    assert.equal(button.children[0].children[0].textContent, '0 / 10');
    ctx.sessionGoal = 80;
    ctx.updateSetDailyGoalBars();
    assert.equal(button.children[0].children[0].textContent, '0 / 10');
});

test('goal achievement persists for the day and resets on each subsequent local day', () => {
    let state = goals.normalize();
    goals.configure(state, 'one', 1, 'master', date);
    goals.record(state, 'one', 'master', 'a', 1, 'master', date);
    state = goals.normalize(JSON.parse(JSON.stringify(state)));
    goals.record(state, 'one', 'unmaster', 'a', 1, 'master', date);
    goals.configure(state, 'one', 5, 'master', date);
    assert.equal(goals.progress(state, 'one', 5, 'master', date).achieved, true);
    assert.equal(goals.progress(state, 'two', 5, 'master', date).achieved, false);
    for (const day of ['2026-11-18', '2026-11-19']) {
        assert.equal(goals.progress(state, 'one', 5, 'master', day).count, 0);
        assert.equal(goals.progress(state, 'one', 5, 'master', day).achieved, false);
        for (const id of ['a', 'b', 'c', 'd', 'e']) goals.record(state, 'one', 'master', id, 5, 'master', day);
        assert.equal(goals.progress(state, 'one', 5, 'master', day).achieved, true);
    }
});

test('per-set daily progress survives app storage normalization', async () => {
    const values = new Map();
    const ctx = vm.createContext({window:{}, localStorage:{getItem:key => values.get(key) ?? null,
        setItem:(key, value) => values.set(key, value)}});
    for (const name of ['set-goals.js', 'storage.js']) vm.runInContext(readFileSync(`${__dirname}/../implementation/${name}`, 'utf8'), ctx);
    const adapter = new ctx.window.FlashcardStorageAdapters.LocalStorageAdapter('set-goal-test', false);
    const state = goals.normalize();
    goals.record(state, 'one', 'study', null, 12, 'study', date);
    await adapter.save({settings:{setGoals:state}});
    const restored = (await adapter.load()).settings.setGoals;
    assert.equal(restored.one.target, 12);
    assert.equal(restored.one.reviews, 1);
    assert.equal(restored.one.date, date);
});

test('study answers feed the current set daily progress and save it', () => {
    const calls = [];
    const ctx = vm.createContext({sessionGoalMode:'study', sessionProgress:0, tomatoes:0,
        rewardDogFullness() {}, recordSetGoalActivity(activity) {calls.push(activity);},
        getLocalDateKey:() => date, saveSession() {calls.push('save');}, updateMeter() {calls.push('meter');}});
    const start = source.indexOf('function recordStudyAnswer()');
    vm.runInContext(source.slice(start, source.indexOf('function showNoCardsCreated()', start)), ctx);
    ctx.recordStudyAnswer();
    assert.deepEqual(calls, ['study', 'save', 'meter']);
});
