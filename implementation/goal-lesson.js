(function (root) {
    "use strict";
    const modes = ["spaced", "typing", "reveal", "quiz"];
    const modeNames = {spaced:"Spaced repetition", typing:"Typing", reveal:"Reveal", quiz:"Quiz"};
    const shuffled = (values, random) => values.map(value => ({value, order:random()}))
        .sort((a, b) => a.order - b.order).map(item => item.value);

    function plan(cards, schedule, target, now = Date.now(), random = Math.random) {
        const unique = [...new Map(cards.filter(card => card?.id && !card.hidden).map(card => [card.id, card])).values()];
        if (!unique.length || !Number.isSafeInteger(target) || target < 1) return [];
        const exercises = [];
        let round = 0;
        while (exercises.length < target) {
            // Shuffle ties while keeping due and new cards ahead of future reviews.
            const queue = shuffled(unique, random).sort((a, b) => {
                const dueA = Number(schedule[a.id]?.dueAt) || 0;
                const dueB = Number(schedule[b.id]?.dueAt) || 0;
                return Number(dueA > now) - Number(dueB > now) || dueA - dueB;
            });
            for (const card of queue) {
                const mode = modes[exercises.length % modes.length];
                exercises.push({card, mode, round});
                if (exercises.length === target) break;
            }
            round++;
        }
        return exercises;
    }

    function reviewSchedule(previous, rating, now = Date.now()) {
        const interval = Math.max(0, Number(previous?.intervalDays) || 0);
        const intervalDays = rating === "again" ? 0 : rating === "hard" ? Math.max(1, Math.round(interval * 1.2))
            : rating === "good" ? Math.max(1, Math.round(interval * 2) || 1) : Math.max(4, Math.round(interval * 3) || 4);
        return {intervalDays, dueAt:now + (rating === "again" ? 10 * 60 * 1000 : intervalDays * 86400000)};
    }

    class Session {
        constructor(exercises) {
            this.exercises = exercises;
            this.index = 0;
            this.active = true;
            this.rewards = new Set();
            this.results = [];
        }
        get current() { return this.exercises[this.index] || null; }
        reveal() {
            const exercise = this.current;
            if (!this.active || !exercise || exercise.revealed) return false;
            exercise.revealed = true;
            const key = `${exercise.round}:${exercise.card.id}`;
            if (this.rewards.has(key)) return false;
            this.rewards.add(key);
            return true;
        }
        complete(result) {
            if (!this.active || !this.current?.revealed) return false;
            this.results.push({cardId:this.current.card.id, mode:this.current.mode, ...result});
            this.index++;
            return true;
        }
        skip() {
            if (!this.active || !this.current || this.current.revealed) return false;
            const [exercise] = this.exercises.splice(this.index, 1);
            const nextRound = this.exercises.findIndex((item, index) => index >= this.index && item.round > exercise.round);
            this.exercises.splice(nextRound < 0 ? this.exercises.length : nextRound, 0, exercise);
            return true;
        }
        stop() { this.active = false; }
    }

    root.GoalLesson = {plan, reviewSchedule, Session};
})(globalThis);
