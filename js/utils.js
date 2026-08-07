(function defineUtilities(namespace) {
    "use strict";

    function makeId(prefix) {
        const randomPart = globalThis.crypto?.randomUUID
            ? globalThis.crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        return `${prefix}-${randomPart}`;
    }

    function cleanText(value) {
        return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
    }

    function shuffle(values) {
        const copy = [...values];
        for (let index = copy.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
        }
        return copy;
    }

    function todayKey() {
        return formatDateKey(new Date());
    }

    function dateKeyWithOffset(offset) {
        const date = new Date();
        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() + offset);
        return formatDateKey(date);
    }

    function formatDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function positiveInteger(value, fallback) {
        const number = Number.parseInt(value, 10);
        return Number.isFinite(number) && number >= 0 ? number : fallback;
    }

    function clamp(value, minimum, maximum) {
        return Math.min(Math.max(value, minimum), maximum);
    }

    function pluralize(count, singular) {
        return count === 1 ? singular : `${singular}s`;
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>'"]/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "'": "&#39;",
            "\"": "&quot;"
        })[character]);
    }

    namespace.utils = Object.freeze({
        makeId,
        cleanText,
        shuffle,
        todayKey,
        dateKeyWithOffset,
        positiveInteger,
        clamp,
        pluralize,
        escapeHtml
    });
})(window.TomatoTails = window.TomatoTails || {});
