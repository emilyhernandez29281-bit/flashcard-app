"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

global.window = globalThis;
global.localStorage = createMemoryStorage();
require("../js/config.js");
require("../js/utils.js");
require("../js/storage.js");

const repository = globalThis.TomatoTails.stateRepository;

test("saved state is sanitized before the app uses it", () => {
    const sanitized = repository.sanitize({
        version: 2,
        languages: [{ id: "language-1", name: "  Spanish  " }],
        sets: [{ id: "set-1", languageId: "language-1", name: " Basics " }],
        cards: [
            {
                id: "card-1",
                languageId: "wrong-language",
                setId: "set-1",
                word: " hola ",
                definition: " hello ",
                category: "unknown",
                status: "unknown"
            },
            { id: "orphan", setId: "missing", word: "x", definition: "y" }
        ],
        stats: { totalTomatoes: -3, daily: { date: "invalid", reviewed: -1, goal: 500 } },
        selection: { languageId: "language-1", setId: "set-1" }
    });

    assert.equal(sanitized.languages[0].name, "Spanish");
    assert.equal(sanitized.sets[0].name, "Basics");
    assert.equal(sanitized.cards.length, 1);
    assert.equal(sanitized.cards[0].languageId, "language-1");
    assert.equal(sanitized.cards[0].category, "other");
    assert.equal(sanitized.cards[0].status, "learning");
    assert.equal(sanitized.stats.totalTomatoes, 0);
    assert.equal(sanitized.stats.daily.goal, 100);
});

test("legacy placeholder cards become sets but never study cards", () => {
    localStorage.clear();
    localStorage.setItem("languages", JSON.stringify(["Spanish"]));
    localStorage.setItem("cards", JSON.stringify([
        { language: "Spanish", set: "Travel", word: "_placeholder_", definition: "", hidden: true },
        { language: "Spanish", set: "Travel", word: "hola", definition: "hello", status: "mastered" }
    ]));

    const migrated = repository.load();

    assert.equal(migrated.sets.some((set) => set.name === "Travel"), true);
    assert.deepEqual(migrated.cards.map((card) => card.word), ["hola"]);
    assert.equal(migrated.cards[0].status, "learned");
});

function createMemoryStorage() {
    const values = new Map();
    return {
        getItem(key) {
            return values.has(key) ? values.get(key) : null;
        },
        setItem(key, value) {
            values.set(key, String(value));
        },
        removeItem(key) {
            values.delete(key);
        },
        clear() {
            values.clear();
        }
    };
}
