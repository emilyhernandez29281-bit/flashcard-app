const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
const navigationSource = readFileSync(`${__dirname}/../implementation/spaced-navigation.js`, 'utf8');

function element(tag) {
    return {tag, children:[], dataset:{}, style:{}, attributes:{}, handlers:{}, hidden:false,
        classList:{add() {}, toggle() {}},
        set innerHTML(value) {this.markup = value; this.children = [];},
        get innerHTML() {return this.markup;},
        append(...children) {this.children.push(...children);},
        appendChild(child) {this.children.push(child);},
        setAttribute(name, value) {this.attributes[name] = value;},
        addEventListener(type, callback) {this.handlers[type] = callback;},
        querySelector(selector) {
            const all = this.children.flatMap(child => [child, ...descendants(child)]);
            return all.find(child => selector.startsWith('.')
                ? child.className?.split(' ').includes(selector.slice(1)) : child.tag === selector) || null;
        }
    };
}
function descendants(item) {return item.children.flatMap(child => [child, ...descendants(child)]);}
function setup() {
    const cards = ['a', 'b', 'c'].map(id => ({id, word:id, definition:`answer ${id}`, status:'new'}));
    const container = element('section');
    container.insertAdjacentHTML = () => {};
    let answers = 0;
    const ctx = vm.createContext({document:{createElement:element}, scrollcards:container,
        spacedRepetitionQueue:cards.slice(), spacedRepetitionSessionTotal:3,
        spacedRepetitionSchedule:{}, MILLISECONDS_PER_DAY:86400000,
        practiceReverseSides:false, practiceShowPronunciation:false, practiceShowCategory:false,
        masteryPlaying:false, achievementPlaying:false,
        createSpacedSessionProgress() {return element('progress');},
        addTypingPractice(panel) {const input = element('input'); input.className = 'practice-typing-input'; panel.appendChild(input);},
        practiceSettingsMarkup:() => '', requestAnimationFrame() {}, fitSpacedRepetitionCard() {},
        updateQuizSpeech() {}, renderSpacedProgress() {ctx.summary = true;},
        recordStudyAnswer() {answers++;}
    });
    vm.runInContext(navigationSource, ctx);
    ctx.spacedReviewNavigation = new ctx.SpacedReviewNavigation(cards);
    vm.runInContext(source.slice(source.indexOf('function renderSpacedRepetitionCard('), source.indexOf('function createSpacedSessionProgress(')), ctx);
    const ratingStart = source.indexOf('    const ratingButton = event.target.closest("[data-spaced-rating]");');
    vm.runInContext('function rate(event) {\n' + source.slice(ratingStart, source.indexOf('\n});', ratingStart)) + '\n}', ctx);
    const panel = () => container.querySelector('.spaced-panel');
    const button = direction => panel().querySelector(direction === -1 ? '.spaced-back-btn' : '.spaced-next-btn');
    const move = direction => {const target = button(direction); if (!target.disabled) target.handlers.click();};
    const rate = rating => {
        const target = panel().querySelector('.spaced-ratings').children.find(child => child.dataset.spacedRating === rating);
        ctx.rate({target:{closest:() => target}});
    };
    ctx.renderSpacedRepetitionCard();
    return {ctx, cards, panel, button, move, rate, answers:() => answers};
}

test('spoon and fork browse the full review order without scheduling or awarding progress', () => {
    const {ctx, panel, button, move, answers} = setup();
    assert.equal(button(-1).disabled, true);
    assert.equal(button(-1).hidden, false);
    assert.equal(button(1).hidden, false);
    assert.match(button(-1).innerHTML, /spoon.png/);
    assert.match(button(1).innerHTML, /fork.png/);
    button(-1).handlers.click();
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'a');
    assert.equal(answers(), 0);
    panel().querySelector('.spaced-answer').hidden = false;
    panel().querySelector('.practice-typing-input').value = 'draft answer';
    move(1);
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'b');
    move(-1);
    assert.equal(panel().querySelector('h2').textContent, 'a');
    assert.equal(panel().querySelector('.spaced-answer').hidden, false);
    assert.equal(panel().querySelector('.practice-typing-input').value, 'draft answer');
    move(1); move(1);
    assert.equal(button(1).disabled, true);
    assert.equal(button(1).hidden, false);
    assert.equal(ctx.spacedRepetitionQueue.length, 3);
    assert.equal(Object.keys(ctx.spacedRepetitionSchedule).length, 0);
    assert.equal(answers(), 0);
});

test('rating a browsed card schedules that card, and past reviews cannot be rated twice', () => {
    const {ctx, panel, move, rate, answers} = setup();
    move(1);
    rate('good');
    assert.ok(ctx.spacedRepetitionSchedule.b.dueAt > Date.now());
    assert.equal(ctx.spacedRepetitionSchedule.a, undefined);
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['a', 'c']);
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'c');
    assert.equal(answers(), 1);
    move(-1);
    assert.equal(panel().querySelector('h2').textContent, 'b');
    assert.equal(panel().querySelector('.spaced-answer').hidden, false);
    assert.ok(panel().querySelector('.spaced-ratings').children.every(button => button.disabled));
    rate('easy');
    assert.equal(answers(), 1);
    move(1); rate('hard');
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'a');
    rate('again');
    assert.equal(ctx.spacedRepetitionQueue.length, 0);
    assert.equal(answers(), 3);
    assert.equal(ctx.summary, true);
});

test('review navigation is blocked while a mastery or goal animation is playing', () => {
    const {ctx, move} = setup();
    ctx.masteryPlaying = true;
    move(1);
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'a');
    ctx.masteryPlaying = false;
    ctx.achievementPlaying = true;
    move(1);
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'a');
});

test('mastering a browsed card removes that card and advances without dropping skipped cards', () => {
    const {ctx, cards, move} = setup();
    move(1);
    ctx.saveCards = () => {};
    ctx.renderCards = () => {};
    ctx.masterFilter = {value:'all'};
    ctx.playMasteredAnimation = finish => {ctx.finishMastery = finish;};
    vm.runInContext(source.slice(source.indexOf('function toggleSpacedMastery('), source.indexOf('function startSpacedRepetitionSession(')), ctx);
    const button = {dataset:{cardId:'b'}, classList:{add() {}}, setAttribute() {}, querySelector:() => ({})};
    ctx.toggleSpacedMastery(button);
    assert.equal(cards[1].status, 'mastered');
    ctx.finishMastery();
    assert.deepEqual(Array.from(ctx.spacedRepetitionQueue, card => card.id), ['a', 'c']);
    assert.equal(ctx.spacedReviewNavigation.current.card.id, 'c');
    move(-1);
    assert.equal(ctx.spacedReviewNavigation.current.reviewed, true);
    assert.equal(ctx.spacedReviewNavigation.current.rating, 'mastered');
});
