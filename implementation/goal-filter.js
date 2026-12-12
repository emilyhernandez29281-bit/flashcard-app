(() => {
    const select = document.getElementById("goalPopupFilter");
    const dialog = document.getElementById("goalPopup");
    if (!select || !dialog) return;

    // Use the native selector, like the adjacent study/master control.
    // Its menu handles focus, keyboard input, and modal stacking for us.
    const statuses = ["all", "mastered", "unmastered"];
    const colorFor = value => statuses.includes(value) ? "#FCE4EC" : getCategoryColor(value);
    function refresh() {
        select.style.backgroundColor = colorFor(select.value);
        for (const option of select.options) {
            option.style.backgroundColor = colorFor(option.value);
        }
    }
    select.addEventListener("change", refresh);
    new MutationObserver(refresh).observe(select, {childList:true, subtree:true});
    new MutationObserver(refresh).observe(dialog, {attributes:true, attributeFilter:["open"]});
    refresh();
})();