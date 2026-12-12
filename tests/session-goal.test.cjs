const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function practiceContext(pro = true) {
    const elements = {};
    const element = id => elements[id] ||= {handlers:{}, addEventListener(type, handler) {this.handlers[type] = handler;}};
    const modes = ['scrollcards', 'quiz', 'spaced-repetition'].map(mode => Object.assign(element(mode), {dataset:{studyMode:mode}}));
    const ctx = vm.createContext({
        document:{querySelectorAll:() => modes}, currentLanguage:'lang', dailyGoalReached:true, practiceShowTimer:true,
        startpractice:element('startpractice'), hasProStudyModes:() => pro,
        showOptionsPage(page) {ctx.page = page;}, resetMeter() {ctx.reset = true;}, saveSession() {ctx.saved = true;},
        updateMeter() {},
        startPracticeSession() {ctx.started = 'scrollcards';}, startQuizSession() {ctx.started = 'quiz';},
        startSpacedRepetitionSession() {ctx.started = 'spaced-repetition';},
        practiceTimer:{prepare() {ctx.prepared = true;}, start() {ctx.timerStarted = true;}}
    });
    const start = source.indexOf('function beginPracticeMode(');
    vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", event => {', start)), ctx);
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
test('Practice starts Reveal directly for both Free and Pro, even after using Typing', () => {
    const free = practiceContext(false);
    free.element('startpractice').handlers.click();
    assert.equal(free.ctx.started, 'scrollcards');
    const pro = practiceContext();
    pro.ctx.practiceTypingEnabled = true;
    pro.element('startpractice').handlers.click();
    assert.equal(pro.ctx.page, undefined);
    assert.equal(pro.ctx.started, 'scrollcards');
    assert.equal(pro.ctx.practiceTypingEnabled, false);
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
