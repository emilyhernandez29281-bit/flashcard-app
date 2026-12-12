const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
const handler = source.slice(source.indexOf('backbtn4.addEventListener("click",()=>{'), source.indexOf('backbtn3.addEventListener("click",()=>{'));

function screen(mode, reviewing) {
    const calls = [];
    const classes = name => ({
        contains: value => value === mode,
        add: value => calls.push(`${name}:add:${value}`),
        remove: value => calls.push(`${name}:remove:${value}`)
    });
    const context = vm.createContext({
        backbtn4: { classList: classes('back'), addEventListener(type, callback) { this.click = callback; } },
        scrollcards: { classList: classes('cards'), querySelector: () => reviewing ? {} : null },
        options: { classList: classes('options') },
        mainBoard: { classList: classes('board') },
        backbtn1: { classList: classes('options-back') },
        ketchupMeterContainer: { classList: classes('meter') },
        spacedMasteryPending: {cardId:'a'},
        spacedRepetitionQueue: [{id:'a'}], spacedRepetitionSessionTotal: 1,
        hideMasteredAnimation() { calls.push('hide-mastery'); },
        hideGoalAchievement() {},
        renderSpacedProgress() { calls.push('summary'); },
        showMainBoardDog() {},
        showOptionsPage() { calls.push('main-options'); }
    });
    vm.runInContext(handler, context);
    context.backbtn4.click();
    return {context, calls};
}

test('back from a spaced card returns to the summary and clears the active review', () => {
    const {context, calls} = screen('spaced-repetition-mode', true);
    assert.deepEqual(calls, ['hide-mastery', 'summary']);
    assert.equal(context.spacedMasteryPending, null);
    assert.equal(context.spacedRepetitionQueue.length, 0);
    assert.equal(context.spacedRepetitionSessionTotal, 0);
});

test('back from the spaced summary still returns to options', () => {
    const {calls} = screen('spaced-repetition-mode', false);
    assert.ok(calls.includes('options:remove:hidden'));
    assert.ok(calls.includes('cards:add:scroll-cards'));
    assert.ok(!calls.includes('summary'));
});

test('quiz back returns directly to the main options menu', () => {
    const {calls} = screen('quiz-mode', true);
    assert.ok(calls.includes('main-options'));
    assert.ok(!calls.includes('summary'));
});
