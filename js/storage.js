(function defineStateRepository(namespace) {
    "use strict";

    const { categories, storageKey } = namespace.config;
    const {
        clamp,
        cleanText,
        makeId,
        positiveInteger,
        todayKey
    } = namespace.utils;

    function load() {
        const saved = readJson(storageKey);
        if (saved?.version === 2) return sanitize(saved);
        return migrateLegacyState();
    }

    function save(state) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(state));
            return true;
        } catch (error) {
            console.warn("Tomato Tails could not save progress in this browser.", error);
            return false;
        }
    }

    function migrateLegacyState() {
        const legacyKeys = ["cards", "languages", "tomatoes", "sessionGoal"];
        const hasLegacyData = legacyKeys.some((key) => localStorage.getItem(key) !== null);
        if (!hasLegacyData) return createStarterState();

        const oldCards = readJson("cards");
        const oldLanguages = readJson("languages");
        const languageNames = [];

        if (Array.isArray(oldLanguages)) {
            oldLanguages.forEach((name) => addUniqueName(languageNames, cleanText(name)));
        }
        if (Array.isArray(oldCards)) {
            oldCards.forEach((card) => addUniqueName(languageNames, cleanText(card?.language)));
        }
        if (!languageNames.length) languageNames.push("Spanish");

        const languages = languageNames.map((name) => ({ id: makeId("language"), name }));
        const sets = [];
        const cards = [];

        function getLanguageId(name) {
            const cleanName = cleanText(name);
            return languages.find((language) => language.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase())?.id
                || languages[0].id;
        }

        function getOrCreateSet(languageId, rawName) {
            const name = cleanText(rawName) || "Basics";
            const existing = sets.find((set) =>
                set.languageId === languageId && set.name.toLocaleLowerCase() === name.toLocaleLowerCase()
            );
            if (existing) return existing;

            const set = { id: makeId("set"), languageId, name };
            sets.push(set);
            return set;
        }

        if (Array.isArray(oldCards)) {
            oldCards.forEach((oldCard) => {
                if (!oldCard || typeof oldCard !== "object") return;
                const languageId = getLanguageId(oldCard.language);
                const set = getOrCreateSet(languageId, oldCard.set);
                const word = cleanText(oldCard.word);
                const definition = cleanText(oldCard.definition);
                const isPlaceholder = oldCard.hidden || word === "_placeholder_";
                if (isPlaceholder || !word || !definition) return;

                cards.push({
                    id: makeId("card"),
                    languageId,
                    setId: set.id,
                    word,
                    definition,
                    category: migrateCategory(oldCard.category),
                    status: oldCard.status === "mastered" ? "learned" : "learning"
                });
            });
        }

        languages.forEach((language) => {
            if (!sets.some((set) => set.languageId === language.id)) getOrCreateSet(language.id, "Basics");
        });

        return sanitize({
            version: 2,
            languages,
            sets,
            cards,
            stats: {
                totalTomatoes: positiveInteger(localStorage.getItem("tomatoes"), 0),
                daily: {
                    date: todayKey(),
                    reviewed: 0,
                    goal: clamp(positiveInteger(localStorage.getItem("sessionGoal"), 10), 1, 100)
                },
                streak: 0,
                lastGoalDate: ""
            },
            selection: {
                languageId: languages[0]?.id || null,
                setId: sets[0]?.id || null
            }
        });
    }

    function createStarterState() {
        const languageId = makeId("language");
        const setId = makeId("set");
        const starterCards = [
            { word: "hola", definition: "hello", category: "other" },
            { word: "gracias", definition: "thank you", category: "other" },
            { word: "por favor", definition: "please", category: "other" },
            { word: "perro", definition: "dog", category: "noun" }
        ];

        return {
            version: 2,
            languages: [{ id: languageId, name: "Spanish" }],
            sets: [{ id: setId, languageId, name: "Basics" }],
            cards: starterCards.map((card) => ({
                id: makeId("card"),
                languageId,
                setId,
                ...card,
                status: "learning"
            })),
            stats: {
                totalTomatoes: 0,
                daily: { date: todayKey(), reviewed: 0, goal: 10 },
                streak: 0,
                lastGoalDate: ""
            },
            selection: { languageId, setId }
        };
    }

    function sanitize(rawState) {
        const rawLanguages = Array.isArray(rawState.languages) ? rawState.languages : [];
        const languages = rawLanguages
            .filter((language) => language && cleanText(language.name))
            .map((language) => ({
                id: cleanText(language.id) || makeId("language"),
                name: cleanText(language.name).slice(0, 40)
            }));
        const languageIds = new Set(languages.map((language) => language.id));

        const rawSets = Array.isArray(rawState.sets) ? rawState.sets : [];
        const sets = rawSets
            .filter((set) => set && languageIds.has(set.languageId) && cleanText(set.name))
            .map((set) => ({
                id: cleanText(set.id) || makeId("set"),
                languageId: set.languageId,
                name: cleanText(set.name).slice(0, 50)
            }));
        const setById = new Map(sets.map((set) => [set.id, set]));

        const rawCards = Array.isArray(rawState.cards) ? rawState.cards : [];
        const cards = rawCards
            .filter((card) => {
                const set = card && setById.get(card.setId);
                return set && cleanText(card.word) && cleanText(card.definition);
            })
            .map((card) => {
                const set = setById.get(card.setId);
                return {
                    id: cleanText(card.id) || makeId("card"),
                    languageId: set.languageId,
                    setId: set.id,
                    word: cleanText(card.word).slice(0, 120),
                    definition: cleanText(card.definition).slice(0, 240),
                    category: isValidCategory(card.category) ? card.category : "other",
                    status: card.status === "learned" ? "learned" : "learning"
                };
            });

        const daily = rawState.stats?.daily || {};
        const selection = rawState.selection || {};
        return {
            version: 2,
            languages,
            sets,
            cards,
            stats: {
                totalTomatoes: positiveInteger(rawState.stats?.totalTomatoes, 0),
                daily: {
                    date: /^\d{4}-\d{2}-\d{2}$/.test(daily.date) ? daily.date : todayKey(),
                    reviewed: positiveInteger(daily.reviewed, 0),
                    goal: clamp(positiveInteger(daily.goal, 10), 1, 100)
                },
                streak: positiveInteger(rawState.stats?.streak, 0),
                lastGoalDate: typeof rawState.stats?.lastGoalDate === "string" ? rawState.stats.lastGoalDate : ""
            },
            selection: {
                languageId: languageIds.has(selection.languageId) ? selection.languageId : null,
                setId: setById.has(selection.setId) ? selection.setId : null
            }
        };
    }

    function readJson(key) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? null : JSON.parse(value);
        } catch {
            return null;
        }
    }

    function addUniqueName(list, name) {
        if (!name) return;
        if (!list.some((item) => item.toLocaleLowerCase() === name.toLocaleLowerCase())) list.push(name);
    }

    function migrateCategory(category) {
        const oldToNew = {
            object: "noun",
            action: "verb",
            describe: "adjective",
            feeling: "adverb",
            everyday: "other",
            all: "other",
            adverb: "other",
            phrase: "other"
        };
        return oldToNew[category] || (isValidCategory(category) ? category : "other");
    }

    function isValidCategory(category) {
        return categories.some((item) => item.value === category);
    }

    namespace.stateRepository = Object.freeze({ load, save, sanitize });
})(window.TomatoTails = window.TomatoTails || {});
