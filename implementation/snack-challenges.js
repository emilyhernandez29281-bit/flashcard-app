(function (root) {
    "use strict";
    const definitions = [
        {name:"Tomato slice", metric:"reviews", target:15, challenge:"Review 15 cards.", benefit:"A juicy little treat for your study buddy. Watch for a happy surprise when you share it."},
        {name:"Tomato cereal", metric:"reviews", target:10, challenge:"Review 10 cards.", benefit:"A little pick-me-up for your study buddy. You might discover a brighter side of their personality."},
        {name:"Tomato chips", metric:"reviews", target:25, challenge:"Review 25 cards.", benefit:"A crunchy burst of playfulness. Your dog has a few ways to show their delight."},
        {name:"Tomato juice", metric:"days", target:3, challenge:"Study on 3 different days. They do not have to be consecutive.", benefit:"A refreshing pause for your companion. Expect a small, cheerful surprise."},
        {name:"Tomato sandwich", metric:"reviews", target:50, challenge:"Review 50 cards.", benefit:"A satisfying treat to lift your dog's spirits. Their thank-you is best discovered together."},
        {name:"Tomato ice cream", metric:"goals", target:3, challenge:"Reach your daily study goal on 3 different days.", benefit:"A little moment of comfort for your dog. How they celebrate is part of the surprise."},
        {name:"Tomato boba", metric:"days", target:7, challenge:"Study on 7 different days. They do not have to be consecutive.", benefit:"A special treat for some extra joy. Your companion may have an unexpected thank-you."}
    ];
    const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
    function normalize(value = {}) {
        value = value && typeof value === "object" ? value : {};
        const days = Array.isArray(value.days) ? [...new Set(value.days.filter(day => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)))].sort() : [];
        const claimed = {};
        definitions.forEach(item => { claimed[item.name] = count(value.claimed?.[item.name]); });
        return {reviews:count(value.reviews), days, claimed};
    }
    function recordReview(state, date) {
        state.reviews += 1;
        if (!state.days.includes(date)) state.days.push(date);
    }
    function progress(state, name, goalDates = []) {
        const item = definitions.find(item => item.name === name);
        if (!item) return null;
        const total = item.metric === "reviews" ? state.reviews : item.metric === "days" ? state.days.length : new Set(goalDates).size;
        const current = Math.min(item.target, Math.max(0, total - (state.claimed[name] || 0)));
        return {...item, current, total, ready:current >= item.target};
    }
    function claim(state, name, goalDates) {
        const item = progress(state, name, goalDates);
        if (!item?.ready) return false;
        // Start the next round from now; an old completion cannot be claimed twice.
        state.claimed[name] = item.total;
        return true;
    }
    root.SnackChallenges = {definitions, normalize, recordReview, progress, claim};
})(globalThis);
