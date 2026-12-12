const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function context() {
    const cards = [
        {id:'a', word:'one', definition:'uno', languageId:'lang', setId:'set', status:'new'},
        {id:'b', word:'two', definition:'dos', languageId:'lang', setId:'set', status:'mastered'},
        {id:'c', word:'three', definition:'tres', languageId:'lang', setId:'set', status:'new'},
        {id:'hidden', languageId:'lang', setId:'set', hidden:true},
        {id:'other', languageId:'lang', setId:'other'}
    ];
    const ctx = vm.createContext({
        cards, currentLanguage:'lang', currentSet:'set',
        scrollcards:{innerHTML:'', addEventListener(_, handler) { this.click = handler; }, querySelector:() => ({focus() {}})},
        quizState:null, spacedRepetitionQueue:[], spacedRepetitionSchedule:{}, masteryPlaying:false,
        playMasteredAnimation(callback) { ctx.masteryPlaying = true; ctx.finishAnimation = callback; },
        hideMasteredAnimation() { ctx.masteryPlaying = false; },
        shuffle:items => items, openStudyArea() {},
        renderQuizQuestion() { ctx.renders = (ctx.renders || 0) + 1; },
        renderSpacedRepetitionCard() {},
        showNoCardsCreated() { ctx.empty = true; },
        saveCards() { ctx.saved = cards.map(card => ({...card})); },
        renderCards() { ctx.collectionUpdated = true; }, masterFilter:{value:'all'}
    });
    vm.runInContext(source.slice(source.indexOf('function cardsInCurrentSet()'), source.indexOf('function recordStudyAnswer()')), ctx);
    vm.runInContext(source.slice(source.indexOf('function startQuizSession('), source.indexOf('let spacedRepetitionQueue')), ctx);
    vm.runInContext(source.slice(source.indexOf('function beginSpacedReview('), source.indexOf('function beginPracticeMode(')), ctx);
    const start = source.indexOf('scrollcards.addEventListener("click", event => {');
    vm.runInContext(source.slice(start, source.indexOf('\nfunction chooseCategory(', start)), ctx);
    return ctx;
}

function clickMastery(ctx) {
    const image = {src:'images/artwork/pinkstar.png'};
    const button = {
        querySelector:() => image,
        classList:{add(name) { button.activeClass = name; }},
        setAttribute(name, value) { button[name] = value; }
    };
    ctx.scrollcards.click({target:{closest:selector => selector === '[data-quiz-master]' ? button : null}});
    assert.equal(image.src, 'images/artwork/goldstar.png');
    assert.equal(button.activeClass, 'active-mastered');
    assert.equal(button['aria-pressed'], 'true');
    assert.notEqual(button.disabled, true);
    return button;
}

test('quiz and spaced review exclude mastered words, then include unmastered words', () => {
    const ctx = context();
    ctx.startQuizSession();
    assert.deepEqual(Array.from(ctx.quizState.queue, card => card.id), ['a', 'c']);
    ctx.beginSpacedReview();
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['a', 'c']);
    ctx.cards[1].status = 'new';
    ctx.startQuizSession();
    assert.deepEqual(Array.from(ctx.quizState.queue, card => card.id), ['a', 'b', 'c']);
    ctx.beginSpacedReview();
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['a', 'b', 'c']);
});

test('Quiz and spaced review include mastered cards when selected, and All includes both statuses', () => {
    const ctx = context();
    ctx.practiceCardFilter = 'mastered';
    ctx.startQuizSession();
    assert.deepEqual(Array.from(ctx.quizState.queue, card => card.id), ['b']);
    ctx.beginSpacedReview();
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['b']);
    ctx.practiceCardFilter = 'all';
    ctx.startQuizSession();
    assert.deepEqual(Array.from(ctx.quizState.queue, card => card.id), ['a', 'b', 'c']);
    ctx.beginSpacedReview();
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['a', 'b', 'c']);
});

test('quiz mastery persists shared status, removes the question and clears cached distractors', () => {
    const ctx = context();
    ctx.startQuizSession();
    ctx.beginSpacedReview();
    ctx.quizState.choices = [['uno', 'tres'], ['uno', 'tres']];
    const rendersBefore = ctx.renders;
    clickMastery(ctx);
    assert.equal(ctx.renders, rendersBefore);
    ctx.finishAnimation();
    assert.equal(ctx.renders, rendersBefore + 1);
    assert.equal(ctx.cards[0].status, 'mastered');
    assert.equal(ctx.saved[0].status, 'mastered');
    assert.deepEqual(Array.from(ctx.quizState.queue, card => card.id), ['c']);
    assert.equal(ctx.quizState.index, 0);
    assert.equal(ctx.quizState.choices.length, 0);
    assert.equal(ctx.collectionUpdated, true);
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['c']);
    assert.equal(ctx.quizState.score, 0);
});

test('mastering an answered final word keeps the score valid and completes the queue', () => {
    const ctx = context();
    ctx.cards[2].status = 'mastered';
    ctx.startQuizSession();
    ctx.quizState.results = [{correct:true}];
    ctx.quizState.score = 1;
    clickMastery(ctx);
    ctx.finishAnimation();
    ctx.masteryPlaying = false;
    assert.equal(ctx.quizState.queue.length, 0);
    assert.equal(ctx.quizState.results.length, 0);
    assert.equal(ctx.quizState.score, 0);
    ctx.startQuizSession();
    assert.match(ctx.scrollcards.innerHTML, /All words mastered/);
    assert.equal(ctx.empty, undefined);
});

test('quiz mastery can be undone during animation without losing answers or advancing', () => {
    const ctx = context();
    ctx.startQuizSession();
    ctx.quizState.results = [{correct:true, selectedDefinition:'uno'}];
    ctx.quizState.score = 1;
    ctx.quizState.choices = [['uno', 'tres']];
    const button = clickMastery(ctx);
    const staleFinish = ctx.finishAnimation;
    assert.equal(ctx.quizState.queue[0].id, 'a');
    ctx.scrollcards.click({target:{closest:selector => {
        if (selector === '[data-quiz-master]') return button;
        if (selector === '.quiz-panel') return {};
        return null;
    }}});
    assert.equal(ctx.masteryPlaying, false);
    assert.equal(ctx.cards[0].status, 'new');
    assert.equal(ctx.saved[0].status, 'new');
    assert.equal(ctx.quizState.queue[0].id, 'a');
    assert.equal(ctx.quizState.index, 0);
    assert.equal(ctx.quizState.score, 1);
    assert.equal(ctx.quizState.results[0].selectedDefinition, 'uno');
    assert.equal(ctx.quizState.choices[0][0], 'uno');
    const renders = ctx.renders;
    staleFinish();
    assert.equal(ctx.renders, renders);
    clickMastery(ctx);
    staleFinish();
    assert.equal(ctx.quizState.queue[0].id, 'a');
    ctx.finishAnimation();
    assert.equal(ctx.quizState.queue[0].id, 'c');
    assert.equal(ctx.quizState.score, 0);
});
