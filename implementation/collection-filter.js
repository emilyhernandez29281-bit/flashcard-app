(() => {
    const select = document.getElementById("masterFilter");
    if (!select) return;

    const control = document.createElement("div");
    control.id = "masterFilterControl";
    select.before(control);
    control.append(select);
    select.multiple = true;
    select.hidden = true;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "collection-filter-toggle";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "collectionFilterOptions");
    const summaryLabel = document.createElement("span");
    summaryLabel.className = "collection-filter-summary";
    button.append(summaryLabel);
    control.append(button);

    const panel = document.createElement("div");
    panel.id = "collectionFilterOptions";
    panel.hidden = true;
    const hint = document.createElement("p");
    hint.className = "collection-filter-hint";
    hint.textContent = "Cards must match every selection.";
    panel.append(hint);
    const options = document.createElement("div");
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", "Filter cards by categories and mastery");
    panel.append(options);
    control.append(panel);

    function values() {
        return Array.from(select.selectedOptions, option => option.value).filter(value => value !== "all");
    }

    function setValues(selected) {
        const valid = Array.isArray(selected) ? selected : [selected];
        const chosen = Array.from(select.options).filter(option => option.value !== "all" && valid.includes(option.value));
        for (const option of select.options) {
            option.selected = chosen.length ? chosen.includes(option) : option.value === "all";
        }
        sync();
    }

    function close() {
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");
    }

    let optionSignature = "";
    function sync() {
        const selected = values();
        const summary = selected.length ? selected.join(" + ") : "all";
        summaryLabel.textContent = selected.length > 1 ? `${selected.length} selected` : summary;
        button.title = summary;
        button.setAttribute("aria-label", `Filter cards: ${summary}`);
        const signature = JSON.stringify(Array.from(select.options, option => [option.value, option.style.backgroundColor]));
        if (signature !== optionSignature) {
            optionSignature = signature;
            options.replaceChildren();
            for (const option of select.options) {
                const label = document.createElement("label");
                label.className = "collection-filter-option";
                label.style.backgroundColor = option.style.backgroundColor;
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.value = option.value;
                const name = document.createElement("span");
                name.textContent = option.textContent;
                if (option.value === "all") label.title = "Clear filters";
                label.append(checkbox, name);
                options.append(label);
            }
        }
        for (const checkbox of options.querySelectorAll("input")) {
            checkbox.checked = checkbox.value === "all" ? selected.length === 0 : selected.includes(checkbox.value);
        }
        if (select.classList.contains("hidden-Filter")) close();
    }

    button.addEventListener("click", () => {
        sync();
        panel.hidden = !panel.hidden;
        button.setAttribute("aria-expanded", String(!panel.hidden));
    });
    button.addEventListener("keydown", event => {
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        panel.hidden = false;
        button.setAttribute("aria-expanded", "true");
        options.querySelector("input")?.focus();
    });
    options.addEventListener("change", event => {
        const checkbox = event.target;
        if (!checkbox.matches("input[type=checkbox]")) return;
        const selected = values().filter(value => value !== checkbox.value);
        if (checkbox.checked && checkbox.value !== "all") selected.push(checkbox.value);
        setValues(checkbox.value === "all" ? [] : selected);
        select.dispatchEvent(new Event("change", {bubbles:true}));
    });
    control.addEventListener("keydown", event => {
        if (event.key !== "Escape" || panel.hidden) return;
        event.preventDefault();
        event.stopPropagation();
        close();
        button.focus();
    });
    control.addEventListener("focusout", event => {
        // Labels and the scrollbar can briefly move focus to the page before a click finishes.
        if (event.relatedTarget && !control.contains(event.relatedTarget)) close();
    });
    document.addEventListener("click", event => {
        if (!control.contains(event.target)) close();
    });
    select.addEventListener("change", sync);
    new MutationObserver(sync).observe(select, {childList:true, attributes:true, attributeFilter:["class"]});
    globalThis.collectionMasterFilter = {values, setValues, sync};
    sync();
})();
