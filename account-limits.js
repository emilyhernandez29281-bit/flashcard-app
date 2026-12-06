(function () {
    "use strict";
    const limits = Object.freeze({ languages: 3, sets: 3, cards: 50 });
    let plan = { ready: false, isPro: false, userId: null };
    window.accountLimits = {
        limits,
        getPlan: () => ({ ...plan }),
        setPlan(next) {
            plan = { ...next };
            window.dispatchEvent(new CustomEvent("account-plan-changed"));
        },
        check(kind, count) {
            if (!plan.ready) return { allowed: false, message: "Check your subscription using Refresh status before creating more content." };
            if (plan.isPro || count < limits[kind]) return { allowed: true, message: "" };
            const descriptions = { languages: "3 languages", sets: "3 sets per language", cards: "50 flashcards per set" };
            return { allowed: false, message: `Your Free plan includes ${descriptions[kind]}. Upgrade to Pro for unlimited ${kind}. Existing content stays available.` };
        },
        counter(label, kind, count) {
            return `${label}: ${count} / ${!plan.ready ? "checking..." : plan.isPro ? "Unlimited" : limits[kind]}`;
        },
    };
})();
