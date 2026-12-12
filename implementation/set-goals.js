(function (root) {
    "use strict";
    const target = value => Number.isSafeInteger(value) && value > 0 ? value : 10;
    function normalize(value) {
        return Object.fromEntries(Object.entries(value && typeof value === "object" ? value : {}).flatMap(([id, entry]) => {
            if (!entry || typeof entry !== "object") return [];
            return [[id, {target:target(entry.target), mode:entry.mode === "master" ? "master" : "study",
                date:typeof entry.date === "string" ? entry.date : "",
                achieved:entry.achieved === true || (entry.mode === "master"
                    ? new Set(Array.isArray(entry.mastered) ? entry.mastered : []).size
                    : Number(entry.reviews) || 0) >= target(entry.target),
                reviews:Number.isSafeInteger(entry.reviews) && entry.reviews > 0 ? entry.reviews : 0,
                mastered:[...new Set((Array.isArray(entry.mastered) ? entry.mastered : []).filter(id => typeof id === "string"))]}]];
        }));
    }
    function today() {
        const date = new Date();
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    }
    function ensure(state, id, goal = 10, mode = "study", date = today()) {
        if (!Object.hasOwn(state, id)) state[id] = {target:target(goal), mode, date, reviews:0, mastered:[], achieved:false};
        const entry = state[id];
        if (entry.date !== date) Object.assign(entry, {date, reviews:0, mastered:[], achieved:false});
        return entry;
    }
    function progress(state, id, goal = 10, mode = "study", date = today()) {
        const entry = Object.hasOwn(state, id) ? state[id] : {target:target(goal), mode};
        const count = entry.date === date ? (entry.mode === "master" ? entry.mastered.length : entry.reviews) : 0;
        const achieved = entry.date === date && (entry.achieved === true || count >= entry.target);
        return {target:entry.target, mode:entry.mode, count, percent:Math.min(100, count / entry.target * 100), achieved};
    }
    function configure(state, id, goal, mode, date = today()) {
        Object.assign(ensure(state, id, goal, mode, date), {target:target(goal), mode:mode === "master" ? "master" : "study"});
        if (progress(state, id, goal, mode, date).achieved) state[id].achieved = true;
    }
    function record(state, id, activity, cardId, goal, mode, date = today()) {
        const entry = ensure(state, id, goal, mode, date);
        if (activity === "study") entry.reviews++;
        if (activity === "master" && !entry.mastered.includes(cardId)) entry.mastered.push(cardId);
        if (activity === "unmaster") entry.mastered = entry.mastered.filter(id => id !== cardId);
        if (progress(state, id, goal, mode, date).achieved) entry.achieved = true;
    }
    function nextSet(state, languages, sets, cards, languageId, setId, goal = 10, mode = "study", date = today()) {
        const currentIndex = languages.findIndex(language => language.id === languageId);
        const remainingLanguages = currentIndex < 0 ? languages : [
            ...languages.slice(currentIndex + 1), ...languages.slice(0, currentIndex)
        ];
        const languageOrder = [languageId, ...remainingLanguages.map(language => language.id)];
        for (const id of languageOrder) {
            let candidates = sets.filter(set => set.languageId === id);
            if (id === languageId) {
                const index = candidates.findIndex(set => set.id === setId);
                if (index >= 0) candidates = [...candidates.slice(index + 1), ...candidates.slice(0, index + 1)];
            }
            for (const set of candidates) {
                const daily = progress(state, set.id, goal, mode, date);
                if (daily.achieved) continue;
                if (cards.some(card => card.setId === set.id && card.languageId === id && !card.hidden &&
                    (daily.mode !== "master" || card.status !== "mastered"))) return set;
            }
        }
        return null;
    }
    root.SetGoals = {normalize, today, progress, configure, record, nextSet};
})(globalThis);
