const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('quiz settings replace the Quiz symbol with Reveal and respect Pro access', () => {
    let pro = true;
    const ctx = vm.createContext({
        hasProStudyModes:() => pro, practiceReverseSides:false,
        practiceShowPronunciation:true, practiceShowCategory:true, practiceTypingEnabled:false
    });
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function addTypingPractice(')), ctx);
    assert.match(ctx.practiceSettingsMarkup(), /data-practice-setting="quiz" aria-pressed="false"/);
    const quizMarkup = ctx.practiceSettingsMarkup(true);
    assert.match(quizMarkup, /data-practice-reverse aria-pressed="false"/);
    assert.doesNotMatch(quizMarkup, /data-practice-setting="quiz"/);
    assert.match(quizMarkup, /aria-label="Reveal" data-practice-setting="reveal" aria-pressed="false"/);
    assert.match(quizMarkup, /data-practice-setting="pronunciation" aria-pressed="true"/);
    assert.match(quizMarkup, /data-practice-setting="category" aria-pressed="true"/);
    assert.match(quizMarkup, /data-practice-setting="typing" aria-pressed="false"/);
    ctx.practiceTypingEnabled = true;
    assert.match(ctx.practiceSettingsMarkup(true), /data-practice-setting="typing" aria-pressed="false"/);
    assert.match(ctx.practiceSettingsMarkup(), /data-practice-setting="typing" aria-pressed="true"/);
    assert.doesNotMatch(quizMarkup, /type="checkbox"/);
    pro = false;
    assert.doesNotMatch(ctx.practiceSettingsMarkup(), /data-practice-setting="quiz"/);
    assert.doesNotMatch(ctx.practiceSettingsMarkup(true), /data-practice-setting="reveal"/);
});

test('refreshing quiz details keeps the current question, result, and settings open', () => {
    const state = {index:2, score:1, results:[{correct:true}]};
    const panel = {hidden:true};
    let renders = 0;
    let expanded;
    const ctx = vm.createContext({
        quizState:state,
        scrollcards:{querySelector:selector => selector === '.spaced-answer' ? null
            : selector === '.quiz-panel' ? {}
            : selector === '.practice-settings-panel' ? panel
            : {setAttribute(name, value) {expanded = value;}}},
        renderQuizQuestion() {renders++;},
        renderstudyCards() {assert.fail('must stay in quiz');},
        renderSpacedRepetitionCard() {assert.fail('must stay in quiz');}
    });
    const start = source.indexOf('function refreshStudyCardSettings(');
    const end = source.indexOf('scrollcards.addEventListener("click", (e) => {\n    const settingsBtn', start);
    vm.runInContext(source.slice(start, end), ctx);
    ctx.refreshStudyCardSettings();
    assert.equal(renders, 1);
    assert.equal(state.index, 2);
    assert.equal(state.score, 1);
    assert.deepEqual(state.results, [{correct:true}]);
    assert.equal(panel.hidden, false);
    assert.equal(expanded, 'true');
});

test('a Quiz session offers alternative modes as toggles and resumes the original quiz when deselected', () => {
    let mode = 'quiz-mode';
    let handler;
    const savedQuiz = {index:2, score:1, results:[{correct:true}], queue:[{id:'a'}, {id:'b'}, {id:'c'}]};
    const panel = {hidden:true};
    const ctx = vm.createContext({practiceSessionMode:'quiz', practiceQuizOverride:null,
        hasProStudyModes:() => true, practiceTypingEnabled:false, quizState:savedQuiz,
        practiceReverseSides:false, practiceShowPronunciation:false, practiceShowCategory:false,
        sessionProgress:4, sessionGoal:30, spacedMasteryPending:null,
        spacedRepetitionQueue:[], spacedRepetitionSessionTotal:0, saveCards() {},
        scrollcards:{addEventListener(type, callback) {handler = callback;},
            querySelector:selector => selector === '.practice-settings-panel' ? panel : {setAttribute() {}, focus() {}}},
        startPracticeSession() {mode = 'reveal';},
        startSpacedRepetitionSession() {mode = 'spaced';},
        startQuizSession() {assert.fail('must resume the existing quiz');},
        openStudyArea(meter, nextMode) {mode = nextMode;},
        renderQuizQuestion() {assert.equal(ctx.quizState, savedQuiz);}
    });
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function addTypingPractice(')), ctx);
    const start = source.indexOf('scrollcards.addEventListener("click", (event) => {\n    const setting =');
    vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
    const click = practiceSetting => handler({target:{closest:() => ({dataset:{practiceSetting}})}});
    const markup = () => ctx.practiceSettingsMarkup(mode === 'quiz-mode', mode === 'spaced');
    for (const alternative of ['reveal', 'typing', 'spaced-repetition']) {
        click(alternative);
        assert.equal(ctx.practiceQuizOverride, alternative);
        assert.doesNotMatch(markup(), /data-practice-setting="quiz"/);
        assert.match(markup(), new RegExp(`data-practice-setting="${alternative}" aria-pressed="true"`));
        assert.equal(panel.hidden, false);
        click(alternative);
        assert.equal(mode, 'quiz-mode');
        assert.equal(ctx.practiceQuizOverride, null);
        assert.equal(ctx.practiceTypingEnabled, false);
        assert.doesNotMatch(markup(), /data-practice-setting="quiz"/);
        assert.equal(ctx.quizState.index, 2);
        assert.equal(ctx.quizState.score, 1);
        assert.deepEqual(ctx.quizState.results, [{correct:true}]);
        assert.equal(ctx.sessionProgress, 4);
    }
    click('reveal');
    click('typing');
    assert.equal(ctx.practiceQuizOverride, 'typing');
    assert.equal(ctx.practiceTypingEnabled, true);
    click('quiz');
    assert.equal(mode, 'reveal');
    assert.equal(ctx.practiceQuizOverride, 'typing');
    click('typing');
    assert.equal(mode, 'quiz-mode');
});

for (const origin of ['scrollcards', 'spaced-repetition']) {
    test(`quiz symbol enters quiz and returns to ${origin}`, () => {
        let mode = origin;
        let handler;
        let pro = true;
        const panel = {hidden:true};
        let focusCount = 0;
        const ctx = vm.createContext({
            hasProStudyModes:() => pro,
            practiceTypingEnabled:false,
            saveCards() {},
            refreshStudyCardSettings() {},
            scrollcards:{
                addEventListener(type, callback) {handler = callback;},
                classList:{contains:name => mode === name || (mode === "spaced-repetition" && name === "spaced-repetition-mode")},
                querySelector:selector => selector === '.practice-settings-panel' ? panel
                    : selector === '.settings-btn' ? {setAttribute() {}}
                    : {focus() {focusCount++;}}
            },
            startQuizSession() {mode = 'quiz-mode';},
            startPracticeSession() {mode = 'scrollcards';},
            startSpacedRepetitionSession() {mode = 'spaced-repetition';}
        });
        const start = source.indexOf('scrollcards.addEventListener("click", (event) => {\n    const setting =');
        vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
        const click = (practiceSetting = 'quiz') => handler({target:{closest:() => ({dataset:{practiceSetting}, closest:() => ({dataset:{cardId:'card-1'}})})}});
        click();
        assert.equal(mode, 'quiz-mode');
        assert.equal(panel.hidden, false);
        click();
        assert.equal(mode, origin);
        assert.equal(focusCount, 2);
        click('typing');
        assert.equal(ctx.practiceTypingEnabled, true);
        assert.equal(mode, origin);
        click();
        assert.equal(mode, 'quiz-mode');
        assert.equal(ctx.practiceTypingEnabled, false);
        click('typing');
        assert.equal(mode, origin);
        assert.equal(ctx.practiceTypingEnabled, true);
        click('typing');
        assert.equal(mode, origin);
        assert.equal(ctx.practiceTypingEnabled, false);
        pro = false;
        click();
        assert.equal(mode, origin);
        click('typing');
        assert.equal(ctx.practiceTypingEnabled, false);
        pro = true;
        click();
        assert.equal(mode, 'quiz-mode');
        click('reveal');
        assert.equal(mode, 'scrollcards');
        assert.equal(ctx.practiceTypingEnabled, false);
        assert.equal(ctx.practiceQuizReturnMode, 'scrollcards');
        assert.equal(panel.hidden, false);
    });
}
