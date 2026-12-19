(function (root) {
    "use strict";
    const HOUR = 60 * 60 * 1000;
    // Align the visible art despite the different transparent margins in each PNG.
    const happyMoods = [
        {src:"images/dogparts/happy%20dog%20heads/happydog1.png", top:-93, feeling:"ready for a little study time"},
        {src:"images/dogparts/happy%20dog%20heads/happydog2.png", top:-71, feeling:"perking up"},
        {src:"images/dogparts/happy%20dog%20heads/happydog3.png", top:-73.2, feeling:"cheerful"},
        {src:"images/dogparts/happy%20dog%20heads/happydog4.png", top:-97.4, feeling:"happy"},
        {src:"images/dogparts/happy%20dog%20heads/happydog5.png", top:-88.6, feeling:"delighted"},
        {src:"images/dogparts/happy%20dog%20heads/stunneddog6.png", top:-75.4, feeling:"wonderfully surprised"},
        {src:"images/dogparts/happy%20dog%20heads/hearteyesdog7.png", top:-82, feeling:"full of love"},
        {src:"images/dogparts/happy%20dog%20heads/happykissydog8.png", top:-84.2, feeling:"so happy, sending you kisses"}
    ];
    const upsetMoods = [
        {src:"images/dogparts/upsetdog1.png", width:323.80, left:91.88, top:-8.54, feeling:"a little hungry"},
        {src:"images/dogparts/upsetdog2.png", width:322.91, left:92.31, top:-9.82, feeling:"hungry and missing you"},
        {src:"images/dogparts/upsetdog4.png", width:324.33, left:91.35, top:-11.08, feeling:"sad and hungry"},
        {src:"images/dogparts/upsetdog5.png", width:326.83, left:89.70, top:-7.60, feeling:"very hungry"},
        {src:"images/dogparts/upsetdog6.png", width:322.91, left:92.31, top:-10.79, feeling:"very upset and hungry"},
        {src:"images/dogparts/upsetdog7.png", width:325.92, left:91.77, top:-10.05, feeling:"really missing study time with you"},
        {src:"images/dogparts/dizzydog%20(1).png", width:330, left:90, top:-53.4, feeling:"dizzy and very hungry"},
        {src:"images/dogparts/upsetdog8.png", width:324.10, left:91.45, top:-9.95, feeling:"ready for a meal with an empty tummy"}
    ];
    function displayLevel(value, heartCount = 24) {
        const level = Math.max(0, Math.min(100, Number(value) || 0));
        // Show half-heart steps so a tiny loss cannot look full while the dog looks hungry.
        const steps = heartCount * 2;
        return Math.round(level / 100 * steps) / steps * 100;
    }
    function mood(value, happyMood = 0) {
        const level = displayLevel(value);
        if (level === 100) {
            const index = Number.isInteger(happyMood) ? Math.max(0, Math.min(7, happyMood)) : 0;
            return {width:330, left:90, ...happyMoods[index], stage:index + 9};
        }
        const index = Math.min(7, Math.floor((100 - level) / 100 * 8));
        return {...upsetMoods[index], stage:8 - index};
    }
    const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
    function appetiteDay(now) {
        const date = new Date(now);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    }
    function normalize(value, lastActivityAt = 0, now = Date.now()) {
        const saved = value && typeof value === "object" ? value : {};
        return {
            level: Number.isFinite(saved.level) ? Math.max(0, Math.min(100, saved.level)) : 100,
            happyMood: Number.isInteger(saved.happyMood) && saved.happyMood >= 0 && saved.happyMood < 8
                ? saved.happyMood : Math.floor(Math.random() * 8),
            updatedAt: Number.isFinite(saved.updatedAt) && saved.updatedAt > 0
                ? Math.min(saved.updatedAt, now) : Math.min(lastActivityAt || now, now),
            reviewsInBurst: count(saved.reviewsInBurst) % 5,
            lastReviewAt: Number.isFinite(saved.lastReviewAt) && saved.lastReviewAt > 0
                ? Math.min(saved.lastReviewAt, now) : 0,
            workSinceGoal: count(saved.workSinceGoal),
            appetiteDate: typeof saved.appetiteDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.appetiteDate)
                ? saved.appetiteDate : appetiteDay(now),
            appetiteMultiplier: Number.isFinite(saved.appetiteMultiplier)
                ? Math.max(0.65, Math.min(1.25, saved.appetiteMultiplier)) : 1
        };
    }
    function level(state, now = Date.now()) {
        // Half a heart every two hours; a full tummy lasts twenty hours.
        // Minute-sized ticks keep a newly full dog happy instead of losing 100% milliseconds later.
        const elapsedMinutes = Math.floor(Math.max(0, now - state.updatedAt) / 60000);
        return Math.max(0, state.level - elapsedMinutes / 60 * 5);
    }
    function reward(state, activity, now = Date.now(), random = Math.random) {
        const today = appetiteDay(now);
        if (state.appetiteDate !== today) {
            state.appetiteDate = today;
            // Bigger-appetite days restore less per reward; easier days restore more.
            // Persist the day's choice so reopening the app never rerolls it.
            state.appetiteMultiplier = Math.round((0.65 + random() * 0.6) * 100) / 100;
        }
        const before = level(state, now);
        let gain = 0;
        if (activity === "review") {
            // A fresh short session after thirty minutes away starts a new burst.
            if (now - state.lastReviewAt >= HOUR / 2) state.reviewsInBurst = 0;
            state.lastReviewAt = now;
            state.workSinceGoal++;
            state.reviewsInBurst++;
            if (state.reviewsInBurst >= 5) {
                state.reviewsInBurst = 0;
                gain = 5 + Math.floor(random() * 11);
            }
        } else if (activity === "master") {
            state.workSinceGoal++;
        } else if (activity === "create") {
            gain = 4;
        } else if (activity === "snack") {
            gain = 10 + Math.floor(random() * 26);
        } else if (activity === "goal" && state.workSinceGoal > 0) {
            // Later sessions can earn again, but reopening a completed goal cannot.
            state.workSinceGoal = 0;
            const surprise = random();
            gain = surprise < 0.55 ? 10 : surprise < 0.85 ? 20 : surprise < 0.97 ? 40 : 100;
        }
        // A surprise feast always fills the tummy, even on a bigger-appetite day.
        if (gain !== 100) gain = Math.round(gain * state.appetiteMultiplier * 100) / 100;
        state.level = Math.min(100, before + gain);
        if (before < 100 && state.level === 100) state.happyMood = Math.floor(random() * 8);
        state.updatedAt = now;
        return state.level;
    }
    root.DogFullness = { normalize, level, reward, mood, displayLevel };
})(globalThis);
