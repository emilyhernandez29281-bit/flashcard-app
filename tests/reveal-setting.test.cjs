const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('Reveal stays the base session while alternative modes are selected and deselected', () => {
    let mode = 'reveal';
    let handler;
    let pro = true;
    const history = ['a', 'b'];
    const queue = ['a', 'b'];
    const panel = {hidden:true};
    const ctx = vm.createContext({practiceSessionMode:'scrollcards', practiceRevealOverride:null,
        hasProStudyModes:() => pro, practiceTypingEnabled:false,
        practiceReverseSides:false, practiceShowPronunciation:false, practiceShowCategory:false,
        practiceHistory:history, practiceHistoryIndex:1, studyQueue:queue, historyIndex:1,
        sessionProgress:5, sessionGoal:30, spacedRepetitionQueue:[], spacedRepetitionSessionTotal:0,
        spacedMasteryPending:null, saveCards() {},
        studyCardsInCurrentSet:() => [{id:'a'}, {id:'b'}],
        scrollcards:{addEventListener(type, callback) {handler = callback;},
            querySelector:selector => selector === '.practice-settings-panel' ? panel : {setAttribute() {}, focus() {}}},
        startQuizSession(options) {
            assert.equal(options.preserveSessionMode, true);
            mode = 'quiz';
        },
        startSpacedRepetitionSession() {mode = 'spaced';},
        startPracticeSession() {assert.fail('must resume Reveal without restarting');},
        openStudyArea() {mode = 'reveal';},
        renderstudyCards(id) {assert.equal(id, 'b');},
        practiceTimer:{settingsMarkup:() => '', start() {assert.fail('clock must not restart');}, stop() {assert.fail('clock must not stop');}}
    });
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function addTypingPractice(')), ctx);
    const start = source.indexOf('scrollcards.addEventListener("click", (event) => {\n    const setting =');
    vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
    const click = practiceSetting => handler({target:{closest:() => ({dataset:{practiceSetting}})}});
    const markup = () => ctx.practiceSettingsMarkup(mode === 'quiz', mode === 'spaced');
    for (const alternative of ['quiz', 'typing', 'spaced-repetition']) {
        assert.match(markup(), /data-practice-setting="reveal" aria-pressed="true"/);
        click(alternative);
        assert.equal(ctx.practiceRevealOverride, alternative);
        assert.match(markup(), /data-practice-setting="reveal" aria-pressed="false"/);
        assert.match(markup(), new RegExp(`data-practice-setting="${alternative}" aria-pressed="true"`));
        click(alternative);
        assert.equal(mode, 'reveal');
        assert.equal(ctx.practiceRevealOverride, null);
        assert.equal(ctx.practiceTypingEnabled, false);
        assert.equal(ctx.practiceHistory, history);
        assert.equal(ctx.studyQueue, queue);
        assert.equal(ctx.practiceHistoryIndex, 1);
        assert.equal(ctx.sessionProgress, 5);
        assert.equal(panel.hidden, false);
    }
    click('quiz');
    click('typing');
    assert.equal(ctx.practiceRevealOverride, 'typing');
    click('reveal');
    assert.equal(ctx.practiceRevealOverride, null);
    assert.equal(mode, 'reveal');
    pro = false;
    assert.doesNotMatch(markup(), /data-practice-setting="(?:reveal|quiz|typing|spaced-repetition)"/);
    click('quiz');
    assert.equal(mode, 'reveal');
});
