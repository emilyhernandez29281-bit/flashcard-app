"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

global.window = globalThis;
require("../js/config.js");
require("../js/utils.js");
require("../js/domain.js");

const domain = globalThis.TomatoTails.domain;
const { todayKey } = globalThis.TomatoTails.utils;

function makeState() {
    return {
        languages: [{ id: "language-1", name: "Spanish" }],
        sets: [{ id: "set-1", languageId: "language-1", name: "Basics" }],
        cards: [{
            id: "card-1",
            languageId: "language-1",
            setId: "set-1",
            word: "hola",
            definition: "hello",
            category: "phrase",
            status: "learning"
        }],
        stats: {
            totalTomatoes: 0,
            daily: { date: todayKey(), reviewed: 0, goal: 2 },
            streak: 0,
            lastGoalDate: ""
        },
        selection: { languageId: "language-1", setId: "set-1" }
    };
}

test("selection helpers return matching entities and cards", () => {
    const state = makeState();

    assert.equal(domain.getSelectedLanguage(state)?.name, "Spanish");
    assert.equal(domain.getSelectedSet(state)?.name, "Basics");
    assert.deepEqual(domain.getCardsForSet(state, "set-1").map((card) => card.id), ["card-1"]);
});

test("invalid selections are cleared without removing saved content", () => {
    const state = makeState();
    state.selection.languageId = "missing";

    domain.ensureValidSelection(state);

    assert.equal(state.selection.languageId, null);
    assert.equal(state.selection.setId, null);
    assert.equal(state.cards.length, 1);
});

test("a daily goal is recorded at most once per date", () => {
    const state = makeState();
    state.stats.daily.reviewed = 2;

    assert.equal(domain.recordGoalCompletionIfNeeded(state), true);
    assert.equal(state.stats.streak, 1);
    assert.equal(domain.recordGoalCompletionIfNeeded(state), false);
    assert.equal(state.stats.streak, 1);
});

test("the dog reaches its happy state at the daily goal", () => {
    const state = makeState();
    state.stats.daily.reviewed = state.stats.daily.goal;

    const dog = domain.getDogState(state);

    assert.equal(dog.percent, 100);
    assert.equal(dog.title, "Happy and full!");
});
