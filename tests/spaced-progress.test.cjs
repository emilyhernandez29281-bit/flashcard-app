const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
const context = vm.createContext({});
vm.runInContext(source.slice(source.indexOf('function getSpacedReviewProgress('), source.indexOf('function renderSpacedProgress(')), context);
const progress = (...args) => JSON.parse(JSON.stringify(context.getSpacedReviewProgress(...args)));

test('counts new, due and scheduled cards only within the supplied set', () => {
    assert.deepEqual(progress([{id:'new'}, {id:'due'}, {id:'later'}], {
        due:{dueAt:1000}, later:{dueAt:2000}, otherSet:{dueAt:500}
    }, 1000), {total:3, reviewed:2, newCards:1, due:1, scheduled:1, nextDue:2000});
});

test('an Again review is reviewed and scheduled until its short delay expires', () => {
    const cards = [{id:'again'}];
    const schedule = {again:{intervalDays:0, dueAt:1600}};
    assert.equal(progress(cards, schedule, 1000).scheduled, 1);
    assert.equal(progress(cards, schedule, 1600).due, 1);
    assert.equal(progress(cards, schedule, 1600).reviewed, 1);
});

test('handles empty sets and invalid schedules without invalid progress values', () => {
    assert.deepEqual(progress([], {}, 1000), {total:0, reviewed:0, newCards:0, due:0, scheduled:0, nextDue:null});
    assert.equal(progress([{id:'bad'}], {bad:{dueAt:'invalid'}}, 1000).newCards, 1);
});

test('New starts a new-card-only session even with no reviews due, then disables when rated', () => {
    let now = 1000;
    let panel;
    let rendered = 0;
    const pool = [{id:'new'}, {id:'future'}];
    const session = vm.createContext({
        Date:class extends Date { static now() { return now; } },
        studyCardsInCurrentSet:() => pool,
        spacedRepetitionSchedule:{future:{dueAt:5000}},
        renderSpacedRepetitionCard() { rendered += 1; },
        scrollcards:{appendChild(value) { panel = value; }},
        document:{createElement:() => ({
            setAttribute() {}, appendChild() {},
            querySelectorAll() {
                this.buttons = [true, false].map(isNew => ({
                    hasAttribute:() => isNew,
                    addEventListener(type, handler) { this.click = handler; }
                }));
                return this.buttons;
            }
        })}
    });
    vm.runInContext(source.slice(source.indexOf('function beginSpacedReview('), source.indexOf('function restartFilteredPractice(')), session);
    vm.runInContext(source.slice(source.indexOf('function getSpacedReviewProgress('), source.indexOf('function collectionEmptyMessage(')), session);
    session.renderSpacedProgress();
    assert.match(panel.innerHTML, /data-spaced-new[^>]*aria-label="Study new cards \(1 new\)" >/);
    panel.buttons[0].click();
    assert.deepEqual(Array.from(session.spacedRepetitionQueue, card => card.id), ['new']);
    assert.equal(session.spacedRepetitionSessionTotal, 1);
    assert.equal(rendered, 1);
    session.spacedRepetitionSchedule.new = {dueAt:3000};
    session.renderSpacedProgress();
    assert.match(panel.innerHTML, /data-spaced-new[^>]*disabled/);
    assert.equal(session.spacedRepetitionSchedule.future.dueAt, 5000);
    now = 6000;
    panel.buttons[1].click();
    assert.deepEqual(Array.from(session.spacedRepetitionQueue, card => card.id), ['new', 'future']);
});

test('session progress fills as due cards are rated and starts empty for a new session', () => {
    const session = vm.createContext({
        spacedRepetitionSessionTotal:3,
        spacedRepetitionQueue:[{id:'a'}, {id:'b'}, {id:'c'}],
        document:{createElement:tag => ({
            tag, attributes:{}, style:{}, children:[],
            setAttribute(name, value) { this.attributes[name] = value; },
            append(...children) { this.children.push(...children); },
            appendChild(child) { this.children.push(child); }
        })}
    });
    vm.runInContext(source.slice(source.indexOf('function createSpacedSessionProgress('), source.indexOf('function startSpacedRepetitionSession(')), session);
    let bar = session.createSpacedSessionProgress();
    assert.equal(bar.className, 'quiz-progress spaced-progress');
    assert.equal(bar.children[0].textContent, '3 due');
    assert.equal(bar.children[1].attributes['aria-valuemax'], '3');
    assert.equal(bar.children[1].attributes['aria-valuenow'], '0');
    assert.equal(bar.children[1].children[0].style.width, '0%');
    assert.equal(bar.children[2].src, 'images/optionspage/tomato.PNG');
    session.spacedRepetitionQueue.shift();
    bar = session.createSpacedSessionProgress();
    assert.equal(bar.children[1].attributes['aria-valuenow'], '1');
    assert.equal(bar.children[0].textContent, '2 due');
    assert.equal(bar.children[1].attributes['aria-valuetext'], '2 cards due');
    session.spacedRepetitionQueue.length = 0;
    bar = session.createSpacedSessionProgress();
    assert.equal(bar.children[1].children[0].style.width, '100%');
    assert.equal(bar.children[0].textContent, '0 due');
    session.spacedRepetitionSessionTotal = 1;
    session.spacedRepetitionQueue = [{id:'new'}];
    bar = session.createSpacedSessionProgress();
    assert.equal(bar.children[1].attributes['aria-valuemax'], '1');
    assert.equal(bar.children[1].attributes['aria-valuenow'], '0');
    session.spacedRepetitionSessionTotal = 0;
    session.spacedRepetitionQueue = [];
    bar = session.createSpacedSessionProgress();
    assert.equal(bar.children[1].attributes['aria-valuemax'], '1');
    assert.equal(bar.children[1].attributes['aria-valuenow'], '0');
});
