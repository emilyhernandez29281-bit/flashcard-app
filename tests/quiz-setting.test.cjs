const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../script.js`, 'utf8');

test('quiz symbol respects Pro access and stays selected within quiz mode', () => {
    let pro = true;
    const ctx = vm.createContext({
        hasProStudyModes:() => pro, practiceReverseSides:false,
        practiceShowPronunciation:true, practiceShowCategory:true, practiceTypingEnabled:false
    });
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function addTypingPractice(')), ctx);
    assert.match(ctx.practiceSettingsMarkup(), /data-practice-setting="quiz" aria-pressed="false"/);
    const quizMarkup = ctx.practiceSettingsMarkup(true);
    assert.match(quizMarkup, /data-practice-reverse aria-pressed="false"/);
    assert.match(quizMarkup, /data-practice-setting="quiz" aria-pressed="true"/);
    assert.match(quizMarkup, /data-practice-setting="pronunciation" aria-pressed="true"/);
    assert.match(quizMarkup, /data-practice-setting="category" aria-pressed="true"/);
    assert.match(quizMarkup, /data-practice-setting="typing" aria-pressed="false"/);
    ctx.practiceTypingEnabled = true;
    assert.match(ctx.practiceSettingsMarkup(true), /data-practice-setting="typing" aria-pressed="false"/);
    assert.match(ctx.practiceSettingsMarkup(), /data-practice-setting="typing" aria-pressed="true"/);
    assert.doesNotMatch(quizMarkup, /type="checkbox"/);
    pro = false;
    assert.doesNotMatch(ctx.practiceSettingsMarkup(), /data-practice-setting="quiz"/);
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
    });
}
