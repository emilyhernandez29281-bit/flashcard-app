const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function session(revealed = false) {
    const card = {id:'a', status:'new'};
    const image = {src:'images/artwork/pinkstar.png'};
    const button = {
        dataset:{cardId:'a'}, attributes:{},
        classList:{add(value) { button.activeClass = value; }},
        querySelector:() => image,
        setAttribute(name, value) { this.attributes[name] = value; }
    };
    const saved = [];
    const renders = [];
    const context = vm.createContext({
        spacedRepetitionQueue:[card, {id:'b', status:'new'}],
        spacedMasteryPending:null, masteryPlaying:false, achievementPlaying:false,
        masterFilter:{value:'all'},
        scrollcards:{querySelector:selector => selector === '.spaced-answer' ? {hidden:!revealed} : {focus() {}}},
        saveCards() { saved.push(card.status); }, renderCards() {},
        renderSpacedRepetitionCard(value) { renders.push(value); },
        playMasteredAnimation(finish) { context.masteryPlaying = true; context.finish = finish; },
        hideMasteredAnimation() { context.masteryPlaying = false; context.canceled = true; }
    });
    vm.runInContext(source.slice(source.indexOf('function toggleSpacedMastery('), source.indexOf('function startSpacedRepetitionSession(')), context);
    return {context, card, image, button, saved, renders};
}

test('spaced mastery persists the yellow star immediately and advances after the animation', () => {
    const {context, card, image, button, saved, renders} = session();
    context.toggleSpacedMastery(button);
    assert.equal(card.status, 'mastered');
    assert.equal(image.src, 'images/artwork/goldstar.png');
    assert.equal(button.activeClass, 'active-mastered');
    assert.equal(button.attributes['aria-pressed'], 'true');
    assert.equal(button.attributes['aria-label'], 'Mark as not mastered');
    assert.deepEqual(saved, ['mastered']);
    assert.equal(context.masteryPlaying, true);
    assert.equal(context.spacedRepetitionQueue[0].id, 'a');
    assert.equal(renders.length, 0);
    context.finish();
    assert.deepEqual(Array.from(context.spacedRepetitionQueue, item => item.id), ['b']);
    assert.equal(renders.length, 1);
});

test('unmastering during animation preserves the card and its reveal state, even if completion fires late', () => {
    for (const revealed of [false, true]) {
        const {context, card, button, saved, renders} = session(revealed);
        context.toggleSpacedMastery(button);
        const staleFinish = context.finish;
        context.toggleSpacedMastery(button);
        assert.equal(card.status, 'new');
        assert.deepEqual(saved, ['mastered', 'new']);
        assert.equal(context.canceled, true);
        assert.equal(context.masteryPlaying, false);
        assert.deepEqual(renders, [revealed]);
        assert.deepEqual(Array.from(context.spacedRepetitionQueue, item => item.id), ['a', 'b']);
        staleFinish();
        assert.equal(renders.length, 1);
        assert.equal(context.spacedRepetitionQueue.length, 2);
        context.toggleSpacedMastery(button);
        staleFinish();
        assert.equal(context.spacedRepetitionQueue.length, 2);
        context.finish();
        assert.equal(context.spacedRepetitionQueue[0].id, 'b');
    }
});

test('mastering the final spaced card empties the queue after the animation', () => {
    const {context, button, renders} = session();
    context.spacedRepetitionQueue.length = 1;
    context.toggleSpacedMastery(button);
    assert.equal(context.spacedRepetitionQueue.length, 1);
    context.finish();
    assert.equal(context.spacedRepetitionQueue.length, 0);
    assert.equal(renders.length, 1);
});
