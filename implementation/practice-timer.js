(() => {
    const status = document.getElementById("practiceTimerStatus");
    const remaining = document.getElementById("practiceTimerRemaining");
    const pause = document.getElementById("practiceTimerPause");
    const closeButton = document.getElementById("practiceTimerClose");
    const announcement = document.getElementById("practiceTimerAnnouncement");
    const ring = document.getElementById("practiceTimerRing");
    // A viewport overlay avoids the mobile scene's transform scaling it twice.
    document.body?.appendChild(status);
    let interval = null;
    let deadline = 0;
    let remainingMs = 0;
    let paused = false;
    let runningMode = "timer";
    let active = false;
    let clockHidden = false;
    let totalMs = 0;
    let customPosition = null;
    let drag = null;
    let displayedTime = "";
    let defaultDurationMs = 10 * 60000;

    function setDefaultDuration(value) {
        const duration = Number(value);
        defaultDurationMs = Number.isSafeInteger(duration) && duration > 0 && duration <= 3599999000
            ? duration : 10 * 60000;
    }

    function position() {
        if (!active || clockHidden) return;
        const head = document.getElementById("dogHead");
        const rect = head?.getBoundingClientRect?.();
        const viewportWidth = globalThis.innerWidth || 1024;
        const viewportHeight = globalThis.innerHeight || 768;
        const scale = rect?.width ? rect.width / 330 : 1;
        const size = Math.min(120 * scale, viewportWidth - 16, viewportHeight - 16);
        // The head artwork has open space before the left ear.
        let left = rect?.width ? Math.round(rect.left + rect.width * 0.18 - size - 8 * scale)
            : parseFloat(status.style.left) || viewportWidth - size - 16;
        if (left < 8 && rect?.width) left = rect.right + 8 * scale;
        status.style.width = `${size}px`;
        const top = rect?.width ? Math.round(rect.top + rect.height * 0.45 - size / 2)
            : parseFloat(status.style.top) || 16;
        const x = Math.max(8, Math.min(customPosition?.left ?? left, viewportWidth - size - 8));
        const y = Math.max(8, Math.min(customPosition?.top ?? top, viewportHeight - size - 8));
        status.style.left = `${x}px`;
        status.style.top = `${y}px`;
        if (customPosition) customPosition = {left:x, top:y};
    }

    function endDrag(event) {
        if (!drag || (event && event.pointerId !== drag.id)) return;
        const pointerId = drag.id;
        drag = null;
        status.classList.remove("is-dragging");
        if (status.hasPointerCapture(pointerId)) status.releasePointerCapture(pointerId);
    }

    status.addEventListener("pointerdown", event => {
        status.setAttribute("data-pointer-focus", "true");
        if (!active || status.hidden || event.isPrimary === false || event.button !== 0 || event.target.closest("button, input, select")) return;
        const rect = status.getBoundingClientRect();
        drag = {id:event.pointerId, x:event.clientX, y:event.clientY, left:rect.left, top:rect.top};
        status.setPointerCapture(event.pointerId);
        status.classList.add("is-dragging");
        status.focus({preventScroll:true});
        event.preventDefault();
    });
    status.addEventListener("pointermove", event => {
        if (!drag || event.pointerId !== drag.id) return;
        customPosition = {left:drag.left + event.clientX - drag.x, top:drag.top + event.clientY - drag.y};
        position();
    });
    status.addEventListener("pointerup", endDrag);
    status.addEventListener("pointercancel", endDrag);
    status.addEventListener("lostpointercapture", endDrag);
    status.addEventListener("dragstart", event => event.preventDefault());
    status.addEventListener("keydown", event => {
        status.setAttribute("data-pointer-focus", "false");
        if (event.target !== status || !active || status.hidden) return;
        const direction = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[event.key];
        if (!direction) return;
        event.preventDefault();
        const rect = status.getBoundingClientRect();
        const step = event.shiftKey ? 1 : 10;
        customPosition = {left:rect.left + direction[0] * step, top:rect.top + direction[1] * step};
        position();
    });

    function setVisible(visible) {
        if (!visible) endDrag();
        clockHidden = !visible;
        status.hidden = !active || clockHidden;
        document.querySelectorAll?.('[data-practice-setting="clock-visible"]').forEach(button => {
            button.setAttribute("aria-pressed", String(visible));
        });
        position();
    }

    function settingsMarkup() {
        const label = runningMode === "stopwatch" ? "Show stopwatch" : "Show timer";
        const modeSetting = `<button type="button" class="practice-symbol-toggle" data-practice-setting="clock-mode" aria-label="Stopwatch mode" aria-pressed="${runningMode === "stopwatch"}" title="Switch to ${runningMode === "stopwatch" ? "timer" : "stopwatch"} (resets the clock)"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 6h12m-3-3 3 3-3 3M16 14H4m3-3-3 3 3 3"/></svg></button>`;
        return `<button type="button" class="practice-symbol-toggle" title="${label}" data-practice-setting="clock-visible" aria-label="${label}" aria-pressed="${!clockHidden}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true" focusable="false"><path d="M9 2h6M12 2v3M18 6l2-2"/><circle cx="12" cy="14" r="8"/><path d="M12 9v5l3 2"/></svg></button>` + modeSetting;
    }

    function standaloneSettingsMarkup() {
        const setting = settingsMarkup();
        return setting ? `<button type="button" class="settings-btn" aria-label="Open practice settings" aria-expanded="false" aria-controls="practiceSettingsPanel"><img src="images/artwork/settingsbutton.png" alt=""></button><div id="practiceSettingsPanel" class="practice-settings-panel" hidden>${setting}</div>` : "";
    }

    function display() {
        const total = runningMode === "stopwatch" ? Math.floor(remainingMs / 1000) : Math.ceil(remainingMs / 1000);
        const minutes = String(Math.floor(total / 60) % 60);
        const minuteSeconds = `${total >= 3600 ? minutes.padStart(2, "0") : minutes}:${String(total % 60).padStart(2, "0")}`;
        remaining.value = total >= 3600 ? `${String(Math.floor(total / 3600)).padStart(2, "0")}:${minuteSeconds}` : minuteSeconds;
        displayedTime = remaining.value;
        remaining.style.fontSize = total >= 3600 ? "9cqw" : "";
        const fraction = runningMode === "stopwatch" ? (remainingMs % 60000) / 60000 : remainingMs / totalMs;
        ring.setAttribute("stroke-dashoffset", String(100 * (1 - Math.max(0, Math.min(1, fraction || 0)))));
    }

    function tick() {
        position();
        if (paused) return;
        // Use timestamps so both clock modes catch up after delayed background ticks.
        remainingMs = Math.max(0, runningMode === "stopwatch" ? Date.now() - deadline : deadline - Date.now());
        display();
        if (runningMode === "timer" && remainingMs === 0) {
            clearInterval(interval);
            interval = null;
            pause.hidden = true;
            announcement.textContent = "Time's up!";
            status.classList.add("timer-finished");
        }
    }

    function stop() {
        endDrag();
        clearInterval(interval);
        interval = null;
        active = false;
        status.hidden = true;
    }

    function start({mode = runningMode, durationMs = defaultDurationMs} = {}) {
        // A clock belongs to the user, so entering another session keeps it intact.
        if (active && interval !== null) return;
        stop();
        if (mode === "off") return;
        runningMode = mode === "stopwatch" ? "stopwatch" : "timer";
        document.querySelectorAll?.('[data-practice-setting="clock-mode"]').forEach(button => {
            button.setAttribute("aria-pressed", String(runningMode === "stopwatch"));
            button.title = `Switch to ${runningMode === "stopwatch" ? "timer" : "stopwatch"} (resets the clock)`;
        });
        remaining.title = runningMode === "stopwatch" ? "Elapsed time" : "Enter as h:mm:ss (for example, 1:30:00), then press play";
        closeButton.setAttribute("aria-label", `End and close ${runningMode}`);
        closeButton.title = `End and close ${runningMode}`;
        remainingMs = runningMode === "stopwatch" ? 0 : durationMs;
        totalMs = remainingMs;
        deadline = Date.now() + remainingMs;
        remaining.setAttribute("aria-label", runningMode === "stopwatch" ? "Elapsed time" : "Time remaining");
        remaining.readOnly = runningMode === "stopwatch";
        paused = true;
        pause.hidden = false;
        updatePauseButton();
        announcement.textContent = "";
        remaining.setAttribute("aria-invalid", "false");
        status.classList.remove("timer-finished");
        active = true;
        status.hidden = clockHidden;
        position();
        display();
        interval = setInterval(tick, 250);
    }

    function updatePauseButton() {
        const label = `${paused ? "Resume" : "Pause"} ${runningMode === "stopwatch" ? "stopwatch" : "timer"}`;
        pause.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="${paused ? "M4 2v12l10-6z" : "M3 2h4v12H3zM9 2h4v12H9z"}"/></svg>`;
        pause.setAttribute("aria-label", label);
        pause.title = label;
    }

    pause.addEventListener("click", () => {
        if (!paused) {
            tick();
            if (runningMode === "timer" && remainingMs === 0) return;
            paused = true;
        } else {
            if (!commitTime()) return;
            deadline = Date.now() + (runningMode === "stopwatch" ? -remainingMs : remainingMs);
            paused = false;
        }
        updatePauseButton();
    });

    function commitTime() {
        if (!active || runningMode !== "timer" || remaining.value === displayedTime) return true;
        const value = remaining.value.trim();
        const parts = value.split(":").map(Number);
        const valid = /^\d{1,3}(?::[0-5]\d){0,2}$/.test(value);
        const seconds = parts.length === 1 ? parts[0] * 60
            : parts.length === 2 ? parts[0] * 60 + parts[1]
            : parts[0] * 3600 + parts[1] * 60 + parts[2];
        if (!valid || seconds <= 0) {
            announcement.textContent = "Enter as h:mm:ss (for example, 1:30:00 for 1 hour and 30 minutes).";
            remaining.setAttribute("aria-invalid", "true");
            return false;
        }
        remainingMs = seconds * 1000;
        totalMs = remainingMs;
        paused = true;
        pause.hidden = false;
        updatePauseButton();
        announcement.textContent = "";
        remaining.setAttribute("aria-invalid", "false");
        status.classList.remove("timer-finished");
        if (interval === null) interval = setInterval(tick, 250);
        display();
        defaultDurationMs = remainingMs;
        globalThis.practiceTimer.onDurationChange?.();
        return true;
    }

    remaining.addEventListener("focus", () => {
        if (!active || runningMode !== "timer") return;
        if (!paused) tick();
        paused = true;
        updatePauseButton();
        remaining.select();
    });
    remaining.addEventListener("blur", commitTime);
    remaining.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (commitTime()) remaining.blur();
        } else if (event.key === "Escape") {
            event.preventDefault();
            announcement.textContent = "";
            remaining.setAttribute("aria-invalid", "false");
            display();
            remaining.blur();
        }
    });

    function switchMode() {
        const mode = runningMode === "stopwatch" ? "timer" : "stopwatch";
        stop();
        start({mode});
    }
    closeButton.addEventListener("click", () => {
        stop();
        setVisible(false);
        globalThis.practiceTimer.onClose?.();
    });
    document.getElementById("backbutton4").addEventListener("click", () => {
        // Leaving practice preserves the user's clock visibility setting.
        position();
    });
    document.addEventListener("visibilitychange", () => { if (interval !== null) tick(); });
    globalThis.addEventListener?.("resize", position);
    document.getElementById("dogHead").addEventListener("load", position);
    globalThis.practiceTimer = {start, stop, setVisible, switchMode, settingsMarkup, standaloneSettingsMarkup,
        setDefaultDuration, getDefaultDuration:() => defaultDurationMs,
        prepare({visible = true} = {}) {
            if (!active || interval === null) stop();
            setVisible(visible);
        }};
})();
