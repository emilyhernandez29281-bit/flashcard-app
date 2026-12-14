(function () {
    "use strict";
    const defaults = ["noun", "verb", "adjective", "adverb", "other"];
    const reserved = new Set(["all", "mastered", "unmastered"]);
    function normalize(values) {
        const seen = new Set();
        return (Array.isArray(values) ? values : defaults)
            .filter(value => typeof value === "string")
            .map(value => value.trim())
            .filter(value => {
                const key = value.toLowerCase();
                if (!value || value.length > 30 || reserved.has(key) || seen.has(key)) return false;
                seen.add(key);
                return true;
            });
    }
    function add(values, name, isPro) {
        const category = String(name || "").trim();
        if (!category || category.length > 30) return { error: "Enter a category name with 1–30 characters." };
        if (reserved.has(category.toLowerCase())) return { error: "Please choose a different category name." };
        if (values.some(value => value.toLowerCase() === category.toLowerCase())) return { error: "That category already exists." };
        if (!isPro && values.length >= 5) return { error: "Free includes five categories. Delete one to add another, or upgrade to Pro for more." };
        return { categories: [...values, category] };
    }
    function page(values, isPro, requested = 0) {
        const available = isPro ? values : values.slice(0, 5);
        const canAdd = isPro || available.length < 5;
        const count = Math.max(1, Math.ceil((available.length + Number(canAdd)) / 5));
        const index = Math.max(0, Math.min(count - 1, Math.floor(Number(requested) || 0)));
        return {index, count, values:available.slice(index * 5, index * 5 + 5),
            add:canAdd && index === Math.floor(available.length / 5)};
    }
    function slots(values, isPro, requested = 0) { return page(values, isPro, requested).values.map(value => ({value, options:null})); }
    function rearrange(values, source, target, swap = false) {
        const reordered = [...values];
        const from = reordered.indexOf(source);
        const to = reordered.indexOf(target);
        if (from < 0 || to < 0 || from === to) return reordered;
        if (swap) [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
        else reordered.splice(to, 0, reordered.splice(from, 1)[0]);
        return reordered;
    }
    const api = { normalize, add, slots, rearrange, page };
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    else window.flashcardCategories = api;
})();
