const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

for (const reviewing of [false, true]) {
    test(`Spaced Repetition offers Typing, Quiz and Reveal and restores its ${reviewing ? 'review card' : 'summary'} when deselected`, () => {
        let mode = 'spaced';
        let handler;
        let pro = true;
        const panel = {hidden:true};
        const current = {card:{id:'a'}, revealed:false, typedAnswer:''};
        const navigation = {current};
        const queue = [current.card];
        const schedule = {a:{dueAt:12345}};
        const ctx = vm.createContext({practiceSessionMode:'spaced-repetition', practiceSpacedOverride:null,
            hasProStudyModes:() => pro, practiceTypingEnabled:false, practiceReverseSides:false,
            practiceShowPronunciation:false, practiceShowCategory:false,
            spacedReviewNavigation:reviewing ? navigation : null,
            spacedRepetitionQueue:queue, spacedRepetitionSessionTotal:1, spacedRepetitionSchedule:schedule,
            spacedMasteryPending:null, sessionProgress:5, sessionGoal:30, saveCards() {},
            scrollcards:{addEventListener(type, callback) {handler = callback;}, querySelector(selector) {
                if (selector === '.practice-settings-panel') return panel;
                if (selector === '.spaced-panel') return reviewing && mode === 'spaced' ? {} : null;
                if (selector === '.spaced-answer') return reviewing && mode === 'spaced' ? {hidden:false} : null;
                if (selector === '.practice-typing-input') return null;
                return {setAttribute() {}, focus() {}};
            }},
            startQuizSession(options) {assert.equal(options.preserveSessionMode, true); mode = 'quiz';},
            startPracticeSession(options) {assert.equal(options.preserveProgress, true); mode = 'reveal';},
            startSpacedRepetitionSession() {assert.fail('must resume, not start a fresh spaced session');},
            openStudyArea(meter, nextMode) {assert.equal(nextMode, 'spaced-repetition-mode'); mode = 'spaced';},
            renderSpacedRepetitionCard() {assert.equal(reviewing, true); assert.equal(ctx.spacedReviewNavigation, navigation);},
            renderSpacedProgress() {assert.equal(reviewing, false);},
            practiceTimer:{settingsMarkup:() => '', start() {assert.fail('clock must not restart');}, stop() {assert.fail('clock must not stop');}}
        });
        vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function addTypingPractice(')), ctx);
        const start = source.indexOf('scrollcards.addEventListener("click", (event) => {\n    const setting =');
        vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
        const click = practiceSetting => handler({target:{closest:() => ({dataset:{practiceSetting}})}});
        const markup = () => ctx.practiceSettingsMarkup(mode === 'quiz', mode === 'spaced');
        for (const alternative of ['typing', 'quiz', 'reveal']) {
            for (const offered of ['typing', 'quiz', 'reveal']) assert.match(markup(), new RegExp(`data-practice-setting="${offered}"`));
            assert.doesNotMatch(markup(), /data-practice-setting="spaced-repetition"/);
            click(alternative);
            assert.equal(ctx.practiceSpacedOverride, alternative);
            assert.match(markup(), new RegExp(`data-practice-setting="${alternative}" aria-pressed="true"`));
            assert.doesNotMatch(markup(), /data-practice-setting="spaced-repetition"/);
            click(alternative);
            assert.equal(mode, 'spaced');
            assert.equal(ctx.practiceSpacedOverride, null);
            assert.equal(ctx.practiceTypingEnabled, false);
            assert.equal(ctx.spacedRepetitionQueue, queue);
            assert.equal(ctx.spacedRepetitionSchedule, schedule);
            assert.equal(ctx.sessionProgress, 5);
            assert.equal(panel.hidden, false);
        }
        if (reviewing) assert.equal(current.revealed, true);
        click('quiz');
        click('reveal');
        assert.equal(ctx.practiceSpacedOverride, 'reveal');
        click('spaced-repetition');
        assert.equal(ctx.practiceSpacedOverride, 'reveal');
        click('reveal');
        assert.equal(mode, 'spaced');
        pro = false;
        click('quiz');
        assert.equal(mode, 'spaced');
    });
}

test('spaced repetition symbol reflects the current mode and respects Pro access', () => {
    const ctx = vm.createContext({hasProStudyModes:() => true, practiceReverseSides:false,
        practiceShowPronunciation:false, practiceShowCategory:false, practiceTypingEnabled:false});
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function addTypingPractice(')), ctx);
    assert.match(ctx.practiceSettingsMarkup(), /data-practice-setting="spaced-repetition" aria-pressed="false"/);
    assert.match(ctx.practiceSettingsMarkup(false, true), /data-practice-setting="spaced-repetition" aria-pressed="true"/);
    assert.match(ctx.practiceSettingsMarkup(true), /data-practice-setting="spaced-repetition" aria-pressed="false"/);
    ctx.hasProStudyModes = () => false;
    assert.doesNotMatch(ctx.practiceSettingsMarkup(), /data-practice-setting="spaced-repetition"/);
});

for (const origin of ['reveal', 'quiz', 'typing']) {
    test(`spaced symbol switches from ${origin} to review summary and back without resetting progress`, () => {
        let mode = origin;
        let handler;
        let pro = true;
        const panel = {hidden:true};
        const focused = [];
        const ctx = vm.createContext({hasProStudyModes:() => pro,
            practiceTypingEnabled:origin === 'typing', sessionProgress:7, sessionGoal:30,
            spacedRepetitionSchedule:{saved:{dueAt:12345}},
            spacedRepetitionQueue:[{id:'unfinished'}], spacedRepetitionSessionTotal:1,
            spacedMasteryPending:{cardId:'unfinished'},
            saveCards() {},
            practiceTimer:{start() {assert.fail('clock must not restart');}, stop() {assert.fail('clock must not stop');}},
            resetMeter() {assert.fail('goal progress must not reset');},
            scrollcards:{addEventListener(type, callback) {handler = callback;},
                classList:{contains:name => name === 'spaced-repetition-mode' && mode === 'spaced'},
                querySelector:selector => selector === '.practice-settings-panel' ? panel
                    : {setAttribute() {}, focus() {focused.push(selector);}}},
            startSpacedRepetitionSession() {mode = 'spaced';},
            startPracticeSession() {mode = 'reveal';}
        });
        const start = source.indexOf('scrollcards.addEventListener("click", (event) => {\n    const setting =');
        vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
        const click = () => handler({target:{closest:() => ({dataset:{practiceSetting:'spaced-repetition'}})}});
        click();
        assert.equal(mode, 'spaced');
        assert.equal(panel.hidden, false);
        assert.equal(ctx.practiceTypingEnabled, false);
        assert.equal(ctx.spacedRepetitionQueue.length, 0);
        assert.equal(ctx.spacedMasteryPending, null);
        click();
        assert.equal(mode, 'reveal');
        assert.equal(ctx.sessionProgress, 7);
        assert.equal(ctx.sessionGoal, 30);
        assert.equal(ctx.spacedRepetitionSchedule.saved.dueAt, 12345);
        assert.equal(focused.length, 2);
        pro = false;
        click();
        assert.equal(mode, 'reveal');
    });
}
