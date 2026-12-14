(function () {
    "use strict";

    function move(records, sourceId, targetId, placement = "before") {
        const source = records.findIndex(record => record.id === sourceId);
        const target = records.findIndex(record => record.id === targetId);
        if (source < 0 || target < 0 || source === target) return records;
        const result = [...records];
        if (placement === "swap") {
            [result[source], result[target]] = [result[target], result[source]];
        } else {
            const [record] = result.splice(source, 1);
            const destination = result.findIndex(item => item.id === targetId);
            result.splice(destination + Number(placement === "after"), 0, record);
        }
        return result;
    }

    function connect({container, selector, getRecords, commit, onDragStart, onDragEnd, announce}) {
        let sourceId = null;
        let marker = null;
        function clearMarker() {
            marker?.classList.remove("record-drop-before", "record-drop-after", "record-drop-swap");
            marker = null;
        }
        function placement(event, target) {
            if (event.shiftKey) return "swap";
            const rect = target.getBoundingClientRect();
            return event.clientY < rect.top + rect.height / 2 ? "before" : "after";
        }
        function apply(source, target, position) {
            const records = getRecords();
            const next = move(records, source, target, position);
            if (next === records || next.every((record, index) => record === records[index])) return;
            commit(next);
            const record = next.find(item => item.id === source);
            announce(`${record.name} moved to position ${next.indexOf(record) + 1} of ${next.length}.`);
            const button = [...container.querySelectorAll(selector)].find(item => item.dataset.recordId === source);
            button?.focus({preventScroll:true});
            button?.scrollIntoView({block:"nearest", inline:"nearest"});
        }
        container.addEventListener("dragstart", event => {
            const button = event.target.closest(selector);
            if (!button) return;
            sourceId = button.dataset.recordId;
            button.classList.add("record-drag-source");
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", sourceId);
            onDragStart(sourceId);
        });
        container.addEventListener("dragover", event => {
            if (!sourceId) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            const rect = container.getBoundingClientRect();
            if (event.clientY < rect.top + 30) container.scrollTop -= 18;
            else if (event.clientY > rect.bottom - 30) container.scrollTop += 18;
            clearMarker();
            const target = event.target.closest(selector);
            if (!target || target.dataset.recordId === sourceId) return;
            marker = target;
            marker.classList.add(`record-drop-${placement(event, target)}`);
        });
        container.addEventListener("dragleave", event => {
            if (!container.contains(event.relatedTarget)) clearMarker();
        });
        container.addEventListener("drop", event => {
            if (!sourceId) return;
            event.preventDefault();
            const target = event.target.closest(selector);
            clearMarker();
            const targetId = target?.dataset.recordId || getRecords().at(-1)?.id;
            apply(sourceId, targetId, target ? placement(event, target) : "after");
            sourceId = null;
            onDragEnd();
        });
        container.addEventListener("dragend", () => {
            clearMarker();
            container.querySelectorAll(".record-drag-source").forEach(button => button.classList.remove("record-drag-source"));
            sourceId = null;
            onDragEnd();
        });
        container.addEventListener("keydown", event => {
            if (!event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
            const button = event.target.closest(selector);
            if (!button) return;
            event.preventDefault();
            const records = getRecords();
            const index = records.findIndex(record => record.id === button.dataset.recordId);
            const target = records[index + (event.key === "ArrowUp" ? -1 : 1)];
            if (target) apply(button.dataset.recordId, target.id, "swap");
        });
    }

    const api = {move, connect};
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    else window.RecordOrder = api;
})();
