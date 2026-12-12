const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
require('../implementation/set-goals.js');
const goals = globalThis.SetGoals;
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
const date = '2026-11-20';
const languages = [{id:'en'}, {id:'cs'}, {id:'fr'}];
const sets = [{id:'a',languageId:'en'}, {id:'b',languageId:'en'}, {id:'c',languageId:'en'},
    {id:'d',languageId:'cs'}, {id:'empty',languageId:'cs'}, {id:'e',languageId:'fr'}];
const cards = sets.filter(set => set.id !== 'empty').map(set => ({id:`card-${set.id}`, setId:set.id, languageId:set.languageId, status:'new'}));
function complete(state, id) {
    goals.configure(state, id, 1, 'study', date);
    goals.record(state, id, 'study', null, 1, 'study', date);
}
const next = (state, language, set, day = date) => goals.nextSet(state, languages, sets, cards, language, set, 1, 'study', day);

test('forward goes through unfinished sets, then moves through the other languages', () => {
    const state = goals.normalize();
    for (const [language, id, expected] of [['en','a','b'], ['en','b','c'], ['en','c','d'], ['cs','d','e'], ['fr','e',null]]) {
        complete(state, id);
        assert.equal(next(state, language, id)?.id || null, expected);
    }
});

test('completed and empty sets are skipped and earlier unfinished sets come before another language', () => {
    const state = goals.normalize();
    complete(state, 'b');
    complete(state, 'c');
    assert.equal(next(state, 'en', 'b').id, 'a');
    complete(state, 'a');
    assert.equal(next(state, 'en', 'c').id, 'd');
    complete(state, 'd');
    assert.equal(next(state, 'cs', 'd').id, 'e');
});

test('mastery goals skip sets with no remaining cards to master, including hidden cards', () => {
    const state = goals.normalize();
    complete(state, 'a');
    goals.configure(state, 'b', 2, 'master', date);
    goals.configure(state, 'c', 2, 'master', date);
    const unavailable = cards.map(card => ({...card, status:card.setId === 'b' ? 'mastered' : 'new', hidden:card.setId === 'c'}));
    assert.equal(goals.nextSet(state, languages, sets, unavailable, 'en', 'a', 2, 'study', date).id, 'd');
});

test('new days make set goals eligible again, including the only set in a language', () => {
    const state = goals.normalize();
    sets.forEach(set => complete(state, set.id));
    assert.equal(next(state, 'en', 'a'), null);
    assert.equal(next(state, 'en', 'a', '2026-11-21').id, 'b');
    assert.equal(goals.nextSet(state, [languages[0]], [sets[0]], [cards[0]], 'en', 'a', 1, 'study', '2026-11-21').id, 'a');
});

function routeContext(mode = 'reveal') {
    const state = goals.normalize();
    complete(state, 'a');
    goals.configure(state, 'b', 2, 'study', date);
    goals.record(state, 'b', 'study', null, 2, 'study', date);
    const ctx = vm.createContext({languages, sets, cards, setGoals:state,
        currentLanguage:'en', currentSet:'a', sessionGoal:1, sessionGoalMode:'study', sessionProgress:1,
        dailyGoalReached:true, practiceTypingEnabled:mode === 'typing',
        SetGoals:{nextSet:(...args) => goals.nextSet(...args, date), progress:(...args) => goals.progress(...args, date)},
        scrollcards:{innerHTML:'', querySelector:() => ({addEventListener(type, callback) {ctx.chooseSet = callback;}}),
            classList:{contains:name => mode === 'quiz' ? name === 'quiz-mode' : mode === 'spaced' && name === 'spaced-repetition-mode'}},
        backbtn4:{click() {ctx.returnedToOptions = true;}}, backbtn1:{click() {ctx.returnedToSets = true;}},
        hideGoalAchievement() {ctx.celebrationHidden = true;}, hideMasteredAnimation() {},
        hasProStudyModes:() => true,
        activateSetCategories(id) {
            ctx.currentSet = id;
            const daily = goals.progress(state, id, 1, 'study', date);
            ctx.sessionGoal = daily.target;
            ctx.sessionGoalMode = daily.mode;
        },
        updateAccountUsage() {ctx.usageLanguage = ctx.currentLanguage;},
        resetMeter() {ctx.sessionProgress = 0;},
        startPracticeSession() {ctx.started = 'reveal';}, startQuizSession(options) {assert.equal(options.preserveSessionMode, true);ctx.started = 'quiz';},
        startSpacedRepetitionSession() {ctx.started = 'spaced';},
        updateMeter() {ctx.sessionProgress = goals.progress(state, ctx.currentSet, ctx.sessionGoal, ctx.sessionGoalMode, date).count;},
        saveSession() {ctx.saved = true;}, openStudyArea() {}, practiceTimer:{stop() {ctx.stopped = true;}}
    });
    const start = source.indexOf('function advanceDailyPractice()');
    vm.runInContext(source.slice(start, source.indexOf('keepPracticingBtn.addEventListener', start)), ctx);
    return ctx;
}

for (const mode of ['reveal', 'typing', 'quiz', 'spaced']) {
    test(`continuing ${mode} switches the actual set and resumes its saved daily progress`, () => {
        const ctx = routeContext(mode);
        ctx.advanceDailyPractice();
        assert.equal(ctx.currentSet, 'b');
        assert.equal(ctx.currentLanguage, 'en');
        assert.equal(ctx.sessionGoal, 2);
        assert.equal(ctx.sessionProgress, 1);
        assert.equal(ctx.dailyGoalReached, false);
        assert.equal(ctx.celebrationHidden, true);
        assert.equal(ctx.started, mode === 'typing' ? 'reveal' : mode);
        if (mode === 'typing') assert.equal(ctx.practiceTypingEnabled, true);
        assert.equal(ctx.saved, true);
    });
}

test('when all languages are done, continuing shows completion and stops the clock', () => {
    const ctx = routeContext();
    sets.forEach(set => complete(ctx.setGoals, set.id));
    ctx.advanceDailyPractice();
    assert.match(ctx.scrollcards.innerHTML, /All daily set goals achieved across your languages/);
    assert.equal(ctx.currentSet, 'a');
    assert.equal(ctx.stopped, true);
    assert.equal(ctx.started, undefined);
    assert.match(ctx.scrollcards.innerHTML, /Choose a set to practice/);
    ctx.chooseSet();
    assert.equal(ctx.returnedToOptions, true);
    assert.equal(ctx.returnedToSets, true);
});

test('crossing languages updates the current language, selected set, and account usage together', () => {
    const ctx = routeContext();
    complete(ctx.setGoals, 'b');
    complete(ctx.setGoals, 'c');
    ctx.advanceDailyPractice();
    assert.equal(ctx.currentLanguage, 'cs');
    assert.equal(ctx.currentSet, 'd');
    assert.equal(ctx.usageLanguage, 'cs');
    assert.equal(ctx.sessionProgress, 0);
});

test('the practice meter celebrates saved daily progress at the set target, including progress from earlier sessions', () => {
    const elements = {};
    const get = id => elements[id] ||= {style:{}, setAttribute(name, value) {this[name] = value;}};
    const state = goals.normalize();
    goals.configure(state, 'b', 3, 'study', date);
    goals.record(state, 'b', 'study', null, 3, 'study', date);
    goals.record(state, 'b', 'study', null, 3, 'study', date);
    const ctx = vm.createContext({document:{getElementById:get}, tomatoText:get('tomatoText'),
        SetGoals:{progress:(...args) => goals.progress(...args, date)}, setGoals:state,
        currentSet:'b', sessionGoal:3, sessionGoalMode:'study', sessionProgress:0,
        meterComplete() {ctx.completed = true;}});
    vm.runInContext(source.slice(source.indexOf('function updateMeter() {'), source.indexOf('function resetMeter() {')), ctx);
    ctx.updateMeter();
    assert.equal(get('tomatoText').textContent, '2 / 3');
    assert.equal(ctx.completed, undefined);
    goals.record(state, 'b', 'study', null, 3, 'study', date);
    ctx.updateMeter();
    assert.equal(get('tomatoText').textContent, '3 / 3');
    assert.equal(ctx.completed, true);
});

test('a completed set supports individual extra practice without repeating its celebration or losing completion', () => {
    const state = goals.normalize();
    complete(state, 'a');
    const elements = {};
    const get = id => elements[id] ||= {style:{}, setAttribute() {}};
    const classList = {add() {}, remove() {}, toggle() {}};
    const ctx = vm.createContext({currentLanguage:'en', currentSet:'a', sessionGoal:1, sessionGoalMode:'study',
        sessionProgress:0, achievementPlaying:false, dailyGoalReached:false,
        SetGoals:{progress:(...args) => goals.progress(...args, date)}, setGoals:state,
        options:{classList}, mainBoard:{classList}, dogphoto:{classList}, scrollcards:{classList},
        backbtn4:{classList}, ketchupMeterContainer:{classList},
        hideMasteredAnimation() {}, hideGoalAchievement() {}, setDogFrame() {}, renderDogHungerMood() {},
        DogFullness:{level:() => 50}, dogFullness:{}, studyCardsInCurrentSet:() => [],
        practiceCardFilter:'unmastered', document:{getElementById:get}, tomatoText:get('tomatoText'),
        recordDailyGoalCompletion() {assert.fail('extra practice must not repeat the daily goal celebration');}});
    vm.runInContext(source.slice(source.indexOf('function openStudyArea('), source.indexOf('function cardsInCurrentSet()')), ctx);
    vm.runInContext(source.slice(source.indexOf('function updateMeter() {'), source.indexOf('function resetMeter() {')), ctx);
    vm.runInContext(source.slice(source.indexOf('function meterComplete()'), source.indexOf('function getLocalDateKey(')), ctx);
    ctx.openStudyArea(true);
    assert.equal(ctx.dailyGoalReached, true);
    assert.equal(ctx.practiceCardFilter, 'all');
    ctx.updateMeter();
    goals.record(state, 'a', 'study', null, 1, 'study', date);
    ctx.updateMeter();
    assert.equal(ctx.achievementPlaying, false);
    assert.equal(goals.progress(state, 'a', 1, 'study', date).achieved, true);
    assert.equal(state.a.target, 1);
});
