(function defineDomain(namespace) {
    "use strict";

    const { dogImages } = namespace.config;
    const { dateKeyWithOffset, pluralize, todayKey } = namespace.utils;

    function getSelectedLanguage(state) {
        return state.languages.find((language) => language.id === state.selection.languageId) || null;
    }

    function getSelectedSet(state) {
        return state.sets.find((set) => set.id === state.selection.setId) || null;
    }

    function getCardsForSet(state, setId) {
        return state.cards.filter((card) => card.setId === setId);
    }

    function ensureValidSelection(state) {
        const language = getSelectedLanguage(state);
        if (!language) {
            state.selection.languageId = null;
            state.selection.setId = null;
            return;
        }

        const selectedSet = getSelectedSet(state);
        if (!selectedSet || selectedSet.languageId !== language.id) state.selection.setId = null;
    }

    function getDogState(state) {
        const daily = state.stats.daily;
        const ratio = Math.min(daily.reviewed / daily.goal, 1);
        const percent = Math.round(ratio * 100);
        const imageIndex = daily.reviewed === 0 ? 0 : Math.min(6, Math.ceil(ratio * 6));
        const remaining = Math.max(daily.goal - daily.reviewed, 0);

        if (daily.reviewed === 0) {
            return {
                image: dogImages[0],
                percent,
                title: "Your pup is hungry",
                message: `Reveal ${daily.goal} ${pluralize(daily.goal, "card")} today to fill the tomato bowl.`,
                alt: "A hungry pixel-art dog waiting to study"
            };
        }

        if (remaining === 0) {
            return {
                image: dogImages[6],
                percent,
                title: "Happy and full!",
                message: "You reached today's goal. Extra practice still earns more tomatoes.",
                alt: "A happy pixel-art dog holding a tomato"
            };
        }

        return {
            image: dogImages[imageIndex],
            percent,
            title: ratio >= 0.65 ? "Almost full!" : "Getting happier",
            message: `${remaining} more ${pluralize(remaining, "tomato")} to reach today's goal.`,
            alt: "A pixel-art dog getting happier as study progress grows"
        };
    }

    function refreshDailyProgress(state) {
        const today = todayKey();
        if (state.stats.daily.date === today) return false;

        const yesterday = dateKeyWithOffset(-1);
        state.stats.daily.date = today;
        state.stats.daily.reviewed = 0;
        if (state.stats.lastGoalDate !== yesterday) state.stats.streak = 0;
        return true;
    }

    function recordGoalCompletionIfNeeded(state) {
        const today = todayKey();
        const daily = state.stats.daily;
        if (daily.reviewed < daily.goal || state.stats.lastGoalDate === today) return false;

        const yesterday = dateKeyWithOffset(-1);
        state.stats.streak = state.stats.lastGoalDate === yesterday ? state.stats.streak + 1 : 1;
        state.stats.lastGoalDate = today;
        return true;
    }

    namespace.domain = Object.freeze({
        getSelectedLanguage,
        getSelectedSet,
        getCardsForSet,
        ensureValidSelection,
        getDogState,
        refreshDailyProgress,
        recordGoalCompletionIfNeeded
    });
})(window.TomatoTails = window.TomatoTails || {});
