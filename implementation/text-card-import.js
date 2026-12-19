(() => {
    function preview(text, existingCards, sameContent) {
        const pending = [];
        const invalidLines = [];
        let duplicates = 0;
        const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
        lines.forEach((line, index) => {
            if (!line.trim()) return;
            const separator = line.indexOf("=");
            const word = line.slice(0, separator).trim();
            const definition = line.slice(separator + 1).trim();
            if (separator < 1 || !word || !definition) {
                invalidLines.push(index + 1);
                return;
            }
            const card = {word, definition, pronunciation:"", sentence:"", category:""};
            if ([...existingCards, ...pending].some(existing => sameContent(existing, card))) duplicates++;
            else pending.push(card);
        });
        return {pending, invalidLines, duplicates};
    }
    globalThis.TextCardImport = {preview};
})();
