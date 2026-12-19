const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
require('../implementation/goal-lesson.js');
require('../implementation/spaced-navigation.js');

function practiceContext(pro = true) {
    const elements = {};
    const element = id => elements[id] ||= {handlers:{}, addEventListener(type, handler) {this.handlers[type] = handler;}};
    const modes = ['scrollcards', 'quiz', 'spaced-repetition'].map(mode => Object.assign(element(mode), {dataset:{studyMode:mode}}));
    const ctx = vm.createContext({
        document:{querySelectorAll:() => modes}, currentLanguage:'lang', currentSet:'set', dailyGoalReached:true, practiceShowTimer:true,
        sessionGoal:10, sessionGoalMode:'study', setGoals:{}, spacedRepetitionSchedule:{},
        practiceReverseSides:false, practiceShowPronunciation:false, practiceShowCategory:false,
        SetGoals:{progress:() => ({target:10, count:3, mode:'study', achieved:false})},
        GoalLesson:globalThis.GoalLesson, SpacedReviewNavigation:globalThis.SpacedReviewNavigation,
        achievementPlaying:false,
        renderSpacedRepetitionCard() {ctx.rendered = 'spaced';},
        renderQuizQuestion() {ctx.rendered = 'quiz';},
        renderstudyCards() {ctx.rendered = ctx.practiceTypingEnabled ? 'typing' : 'reveal';},
        openStudyArea() {}, scrollcards:{querySelector:() => null, insertAdjacentHTML() {}}, renderCategoryBadges() {},
        tomatoes:0, lastStudiedAt:0, sessionProgress:0, reviewCount:0,
        rewardDogFullness() {}, recordSetGoalActivity() {ctx.reviewCount++;},
        showNoStudyCards() {ctx.done = true;}, practiceSettingsMarkup:() => '',
        studyCardsInCurrentSet:() => [{id:'a', word:'one', definition:'uno'}, {id:'b', word:'two', definition:'dos'}],
        startpractice:element('startpractice'), hasProStudyModes:() => pro,
        showOptionsPage(page) {ctx.page = page;}, resetMeter() {ctx.reset = true;}, saveSession() {ctx.saved = true;},
        updateMeter() {},
        startPracticeSession() {ctx.started = 'scrollcards';}, startQuizSession() {ctx.started = 'quiz';},
        startSpacedRepetitionSession() {ctx.started = 'spaced-repetition';},
        practiceTimer:{prepare() {ctx.prepared = true;}, start() {ctx.timerStarted = true;}, stop() {ctx.timerStarted = false;}}
    });
    const start = source.indexOf('function beginPracticeMode(');
    vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", event => {', start)), ctx);
    vm.runInContext(source.slice(source.indexOf('function recordStudyAnswer()'), source.indexOf('function showNoCardsCreated()')), ctx);
    return {ctx, element};
}

for (const mode of ['scrollcards', 'quiz', 'spaced-repetition']) {
    test(mode + ' starts directly and initializes the session', () => {
        const {ctx, element} = practiceContext();
        ctx.beginPracticeMode(mode);
        assert.equal(ctx.started, mode);
        assert.equal(ctx.practiceCardFilter, 'all');
        assert.equal(ctx.dailyGoalReached, false);
        assert.equal(ctx.reset, true);
        assert.equal(ctx.saved, true);
        assert.equal(ctx.prepared, true);
        assert.equal(ctx.timerStarted, true);
    });
}
test('Practice starts Reveal for Free and a goal-sized mixed lesson for Pro, even after Typing', () => {
    const free = practiceContext(false);
    free.element('startpractice').handlers.click();
    assert.equal(free.ctx.started, 'scrollcards');
    const pro = practiceContext();
    pro.ctx.practiceTypingEnabled = true;
    pro.element('startpractice').handlers.click();
    assert.equal(pro.ctx.page, undefined);
    assert.equal(pro.ctx.goalLessonSession.exercises.length, 7);
    assert.deepEqual([...new Set(pro.ctx.goalLessonSession.exercises.map(item => item.mode))], ['spaced','typing','reveal','quiz']);
    assert.equal(pro.ctx.rendered, 'spaced');
    assert.equal(pro.ctx.goalLessonSession.active, true);
    assert.equal(pro.ctx.practiceTypingEnabled, false);
});

test('a goal lesson switches through the existing renderers and counts each exercise and reveal once', () => {
    const {ctx} = practiceContext();
    ctx.startGoalLesson();
    const session = ctx.goalLessonSession;
    const rendered = [];
    while (session.current) {
        rendered.push(ctx.rendered);
        const exercise = session.current;
        ctx.revealGoalLessonCard();
        ctx.revealGoalLessonCard();
        ctx.recordStudyAnswer();
        ctx.recordStudyAnswer();
        ctx.renderGoalLessonExercise();
        assert.equal(session.current, exercise, 'a settings refresh keeps the same exercise');
        ctx.revealGoalLessonCard();
        ctx.advanceGoalLesson();
    }
    assert.deepEqual(rendered, ['spaced','typing','reveal','quiz','spaced','typing','reveal']);
    assert.equal(ctx.tomatoes, 7);
    assert.equal(ctx.reviewCount, 7);
    assert.equal(session.results.length, 7);
    assert.equal(session.active, false);
    assert.equal(ctx.done, true);
    assert.equal(ctx.timerStarted, false);
});

test('changing a lesson exercise to another existing mode preserves reveal credit', () => {
    const {ctx} = practiceContext();
    ctx.startGoalLesson();
    ctx.recordStudyAnswer();
    const exercise = ctx.goalLessonSession.current;
    for (const [mode, expected] of [['quiz','quiz'], ['typing','typing'], ['reveal','reveal'], ['spaced','spaced']]) {
        exercise.mode = mode;
        ctx.renderGoalLessonExercise();
        ctx.recordStudyAnswer();
        assert.equal(ctx.rendered, expected);
    }
    assert.equal(ctx.tomatoes, 1);
    assert.equal(ctx.reviewCount, 1);
    assert.equal(ctx.goalLessonSession.index, 0);
});
test('paid modes stay gated and a language is required', () => {
    const {ctx, element} = practiceContext(false);
    ctx.beginPracticeMode('quiz');
    assert.equal(ctx.started, undefined);
    ctx.currentLanguage = null;
    ctx.beginPracticeMode('scrollcards');
    assert.equal(ctx.started, undefined);
});
test('study setup dialog and its script are removed from the app', () => {
    const html = readFileSync(__dirname + '/../index.html', 'utf8');
    assert.doesNotMatch(html, /practiceGoalScreen|practiceGoalForm|goal-layout.js/);
});

test('hot dog goal dialog saves mode and amount, validates whole numbers, and cancels without changes', () => {
    const elements = {};
    const element = id => elements[id] ||= {
        value:'', open:false, handlers:{}, textContent:'',
        addEventListener(type, handler) { this.handlers[type] = handler; },
        showModal() { this.open = true; }, close() { this.open = false; }, focus() {}, select() {}
    };
    const ctx = vm.createContext({
        document:{getElementById:element}, tomatoText:element('tomatoText'),
        sessionGoal:10, sessionGoalMode:'study', dailyGoalReached:true, saveSetGoalSettings() {},
        categories:['noun', 'verb', 'adjective', 'adverb', 'other', 'travel'],
        positionAppPopups() {}, resetMeter() {ctx.resets = (ctx.resets || 0) + 1;},
        saveSession() {ctx.saved = true;}, updateMeter() {ctx.updated = true;},
        restartFilteredPractice() {ctx.restarted = true;}
    });
    vm.runInContext(source.slice(source.indexOf('const goalPopup ='), source.indexOf('function updateDog()')), ctx);
    element('tomatoText').handlers.click();
    assert.equal(element('goalPopup').open, true);
    assert.equal(element('goalPopupInput').value, 10);
    element('goalPopupInput').value = '3.5';
    element('goalPopupForm').handlers.submit({preventDefault() {}});
    assert.equal(ctx.sessionGoal, 10);
    assert.ok(element('goalPopupError').textContent);
    element('goalPopupInput').value = '5';
    element('goalPopupMode').value = 'master';
    element('goalPopupForm').handlers.submit({preventDefault() {}});
    assert.equal(ctx.sessionGoal, 5);
    assert.equal(ctx.sessionGoalMode, 'master');
    assert.equal(ctx.resets, 1);
    assert.equal(ctx.saved, true);
    assert.equal(element('goalPopup').open, false);
    element('tomatoText').handlers.click();
    element('goalPopupInput').value = '20';
    element('goalPopupCancel').handlers.click();
    assert.equal(ctx.sessionGoal, 5);
    element('tomatoText').handlers.click();
    assert.equal(element('goalPopupFilter').value, 'all');
    element('goalPopupFilter').value = 'unmastered';
    element('goalPopupForm').handlers.submit({preventDefault() {}});
    assert.equal(ctx.practiceCardFilter, 'unmastered');
    assert.equal(ctx.restarted, true);
    assert.equal(ctx.resets, 2);
    element('tomatoText').handlers.click();
    assert.equal(element('goalPopupFilter').value, 'unmastered');
    element('goalPopupFilter').value = 'mastered';
    element('goalPopupCancel').handlers.click();
    assert.equal(ctx.practiceCardFilter, 'unmastered');
    element('tomatoText').handlers.click();
    element('goalPopupFilter').value = 'travel';
    element('goalPopupForm').handlers.submit({preventDefault() {}});
    assert.equal(ctx.practiceCardFilter, 'travel');
});

test('mastery progress bar displays mastered cards against the typed target', () => {
    const elements = {};
    const get = id => elements[id] ||= {style:{}, textContent:'',
        setAttribute(name, value) {this[name] = value;}};
    const ctx = vm.createContext({
        document:{getElementById:get}, tomatoText:get('tomatoText'),
        sessionGoalMode:'master', sessionGoal:17, sessionProgress:12, currentSet:null,
        sessionMasteredCards:new Set(['a', 'b', 'c']),
        meterComplete() {ctx.completed = true;}
    });
    vm.runInContext(source.slice(source.indexOf('function updateMeter() {'), source.indexOf('function resetMeter() {')), ctx);
    ctx.updateMeter();
    assert.equal(get('tomatoText').textContent, '3 / 17');
    assert.equal(get('tomatoMeter')['aria-valuemax'], '17');
    assert.equal(get('tomatoMeter')['aria-valuenow'], '3');
    assert.equal(get('tomatoMeter')['aria-label'], 'Cards mastered');
    assert.ok(Math.abs(parseFloat(get('tomatoFill').style.width) - 3 / 17 * 100) < 0.001);
    assert.equal(ctx.completed, undefined);
});

test('mastery goal counts new mastered cards once and removes undone mastery', () => {
    let pending;
    const ctx = vm.createContext({
        cards:[{id:'old',status:'mastered'},{id:'new',status:'new'}],
        previousMasteredCards:new Set(['old']),sessionMasteredCards:new Set(),
        sessionGoalMode:'master',masteryPlaying:true,masteryGoalUpdateTimer:null,
        setTimeout(callback) {pending = callback;return 1;},clearTimeout() {},
        saveAppData() {},recordSetGoalActivity() {},rewardDogFullness() {},updateMeter() {ctx.updated = true;}
    });
    vm.runInContext(source.slice(source.indexOf('function saveCards(){'),source.indexOf('function renderVendingSnackProgress()')),ctx);
    ctx.saveCards();
    assert.equal(ctx.sessionMasteredCards.size,0);
    ctx.cards[1].status = 'mastered';ctx.saveCards();ctx.saveCards();
    assert.equal(ctx.sessionMasteredCards.size,1);
    pending();assert.equal(ctx.updated,undefined);
    ctx.masteryPlaying = false;pending();assert.equal(ctx.updated,true);
    ctx.cards[1].status = 'new';ctx.saveCards();
    assert.equal(ctx.sessionMasteredCards.size,0);
});

for (const mode of ['scrollcards', 'quiz', 'spaced-repetition']) {
    test(mode + ' keeps the selected default filter when returning to practice', () => {
        const {ctx, element} = practiceContext();
        ctx.practiceCardFilter = 'unmastered';
        ctx.sessionGoal = 23;
        ctx.sessionGoalMode = 'master';
        ctx.beginPracticeMode(mode);
        assert.equal(ctx.practiceCardFilter, 'unmastered');
        assert.equal(ctx.sessionGoal, 23);
        assert.equal(ctx.sessionGoalMode, 'master');
    });
}
