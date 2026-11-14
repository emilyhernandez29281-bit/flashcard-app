(() => {
    const select = document.getElementById("goalPopupFilter");
    const dialog = document.getElementById("goalPopup");
    if (!select || !dialog) return;

    const wrapper = document.createElement("span");
    wrapper.className = "goal-filter-dropdown";
    select.before(wrapper);
    wrapper.appendChild(select);
    select.hidden = true;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "goal-filter-trigger filter-select";
    trigger.setAttribute("aria-label", "Cards to practice");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-controls", "goalFilterOptions");
    const list = document.createElement("span");
    list.id = "goalFilterOptions";
    list.className = "goal-filter-options";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Cards to practice");
    wrapper.append(trigger, list);
    const statuses = ["all", "mastered", "unmastered"];
    const applyCategoryColor = (element, value) => {
        element.dataset.category = statuses.includes(value) ? "status" : value;
        element.style.setProperty("--category-bg", statuses.includes(value) ? "#FCE4EC" : getCategoryColor(value));
    };
    const close = () => {
        list.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
    };
    function refresh() {
        trigger.textContent = select.selectedOptions[0]?.textContent || select.value;
        applyCategoryColor(trigger, select.value);
        list.replaceChildren();
        [...select.options].forEach(option => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "table-property-option";
            applyCategoryColor(item, option.value);
            item.textContent = option.textContent;
            item.setAttribute("role", "option");
            item.setAttribute("aria-selected", String(option.value === select.value));
            item.tabIndex = option.value === select.value ? 0 : -1;
            item.addEventListener("click", () => {
                select.value = option.value;
                select.dispatchEvent(new Event("change", {bubbles:true}));
                refresh();
                close();
                trigger.focus({preventScroll:true});
            });
            list.appendChild(item);
        });
    }
    function open(last = false) {
        refresh();
        list.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        const target = last ? list.lastElementChild : list.querySelector('[aria-selected="true"]') || list.firstElementChild;
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"nearest"});
    }
    trigger.addEventListener("click", () => list.hidden ? open() : close());
    trigger.addEventListener("keydown", event => {
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        event.stopPropagation();
        open(event.key === "ArrowUp");
    });
    wrapper.addEventListener("keydown", event => {
        if (list.hidden) return;
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close();
            trigger.focus({preventScroll:true});
        } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const options = [...list.children];
            const current = options.indexOf(document.activeElement);
            const index = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1
                : Math.max(0, Math.min(options.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)));
            options[index]?.focus({preventScroll:true});
            options[index]?.scrollIntoView({block:"nearest"});
        }
    });
    document.addEventListener("click", event => { if (!wrapper.contains(event.target)) close(); });
    wrapper.addEventListener("focusout", event => { if (!wrapper.contains(event.relatedTarget)) close(); });
    dialog.addEventListener("close", close);
    select.addEventListener("change", refresh);
    new MutationObserver(refresh).observe(select, {childList:true, subtree:true});
    new MutationObserver(() => { refresh(); close(); }).observe(dialog, {attributes:true, attributeFilter:["open"]});
    refresh();
    close();
})();
