const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../implementation/goal-lesson.js');
const lesson = globalThis.GoalLesson;
const cards = Array.from({length:12}, (_, index) => ({id:String(index), word:`word ${index}`, definition:`meaning ${index}`}));

test('a goal of ten produces ten exercises distributed across all four modes', () => {
    const plan = lesson.plan(cards, {}, 10, 100, () => .5);
    assert.equal(plan.length, 10);
    assert.deepEqual(plan.map(item => item.mode), ['spaced','typing','reveal','quiz','spaced','typing','reveal','quiz','spaced','typing']);
    assert.equal(new Set(plan.map(item => item.card.id)).size, 10);
});

test('new and due cards precede scheduled cards and hidden and duplicate IDs are excluded', () => {
    const plan = lesson.plan([cards[0], cards[0], {...cards[1], hidden:true}, cards[2], cards[3]], {
        0:{dueAt:500}, 2:{dueAt:50}
    }, 3, 100, () => .5);
    assert.deepEqual(plan.map(item => item.card.id), ['3','2','0']);
    assert.deepEqual(lesson.plan([], {}, 10), []);
    assert.deepEqual(lesson.plan(cards, {}, 0), []);
});

test('small goals use exactly the requested number and small sets start distinct reward rounds', () => {
    assert.equal(lesson.plan(cards, {}, 1).length, 1);
    const plan = lesson.plan(cards.slice(0, 2), {}, 7, 100, () => .5);
    assert.deepEqual(plan.map(item => item.round), [0,0,1,1,2,2,3]);
    for (const round of new Set(plan.map(item => item.round))) {
        const ids = plan.filter(item => item.round === round).map(item => item.card.id);
        assert.equal(new Set(ids).size, ids.length);
    }
});

test('an exercise requires reveal before completion and repeated reveals never award extra tomatoes', () => {
    const session = new lesson.Session(lesson.plan(cards.slice(0, 2), {}, 4, 100, () => .5));
    assert.equal(session.complete({}), false);
    for (let index = 0; index < 4; index++) {
        assert.equal(session.reveal(), true);
        assert.equal(session.reveal(), false);
        assert.equal(session.complete({correct:true}), true);
    }
    assert.equal(session.rewards.size, 4);
    assert.equal(session.results.length, 4);
    assert.equal(session.current, null);
    assert.equal(session.reveal(), false);
    assert.equal(session.complete({}), false);
});

test('postponing an unrevealed exercise preserves lesson length and awards nothing', () => {
    const session = new lesson.Session(lesson.plan(cards, {}, 4, 100, () => .5));
    const original = session.current.card.id;
    assert.equal(session.skip(), true);
    assert.equal(session.exercises.length, 4);
    assert.equal(session.exercises[3].card.id, original);
    assert.equal(session.results.length, 0);
    assert.equal(session.rewards.size, 0);
    session.stop();
    assert.equal(session.reveal(), false);
    assert.equal(session.skip(), false);
    assert.equal(session.complete({}), false);
});

test('spaced ratings preserve the existing review intervals and local storage can round-trip schedules', () => {
    const now = 100;
    assert.deepEqual(lesson.reviewSchedule({}, 'again', now), {intervalDays:0, dueAt:now + 600000});
    assert.equal(lesson.reviewSchedule({intervalDays:3}, 'hard', now).intervalDays, 4);
    assert.equal(lesson.reviewSchedule({intervalDays:3}, 'good', now).intervalDays, 6);
    assert.equal(lesson.reviewSchedule({}, 'easy', now).intervalDays, 4);
    const saved = JSON.parse(JSON.stringify({card:lesson.reviewSchedule({}, 'good', now)}));
    assert.equal(saved.card.dueAt, now + 86400000);
});
