const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/practice-timer.js`, 'utf8');

function setup(storage = new Map(), enableForTest = true) {
    const elements = {};
    const get = id => elements[id] ||= {
        value:id === 'practiceClockMode' ? 'timer' : id === 'practiceTimerTime' ? '0:10' : '0',
        checked:true, hidden:true, handlers:{}, textContent:'', style:{},
        classList:{toggle() {}, add() {}, remove() {}},
        setAttribute(name, value) { this[name] = value; },
        addEventListener(name, handler) { this.handlers[name] = handler; },
        focus() {}, select() {}
    };
    let now = 0;
    let callback;
    const ctx = vm.createContext({
        document:{getElementById:get, addEventListener() {}},
        Date:{now:() => now},
        setInterval(handler) {callback = handler; return 1;},
        clearInterval() {callback = null;},
        localStorage:{getItem:key => storage.get(key) ?? null, setItem:(key, value) => storage.set(key, value)}
    });
    vm.runInContext(source, ctx);
    return {timer:ctx.practiceTimer, get, storage, ctx, advance(ms) {now += ms; callback?.();}};
}

test('default timer waits for Resume, pauses, resumes, and can be ended after expiry', () => {
    const {timer, get, advance} = setup();
    timer.start();
    assert.equal(get('practiceTimerRemaining').value, '10:00');
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
    assert.match(get('practiceTimerPause').innerHTML, /M4 2v12l10-6z/);
    advance(600000);
    assert.equal(get('practiceTimerRemaining').value, '10:00');
    assert.equal(get('practiceTimerAnnouncement').textContent, '');
    get('practiceTimerPause').handlers.click();
    assert.equal(get('practiceTimerPause')['aria-label'], 'Pause timer');
    advance(1000);
    get('practiceTimerPause').handlers.click();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '9:59');
    get('practiceTimerPause').handlers.click();
    advance(599000);
    assert.equal(get('practiceTimerAnnouncement').textContent, "Time's up!");
    get('backbutton4').handlers.click();
    assert.equal(get('practiceTimerStatus').hidden, false);
    get('practiceTimerClose').handlers.click();
    assert.equal(get('practiceTimerStatus').hidden, true);
});
test('Study Settings can hide a running clock and restore it', () => {
    const {timer, get, advance} = setup();
    timer.start();
    get('practiceTimerPause').handlers.click();
    timer.setVisible(false);
    advance(30000);
    assert.equal(get('practiceTimerStatus').hidden, true);
    assert.equal(get('practiceTimerRemaining').value, '9:30');
    assert.match(timer.settingsMarkup(), /aria-pressed="false"/);
    assert.doesNotMatch(timer.settingsMarkup(), /type="checkbox"/);
    timer.setVisible(true);
    assert.equal(get('practiceTimerStatus').hidden, false);
});

test('countdown ring tracks remaining time, holds while paused, and resets with a new duration', () => {
    const {timer, get, advance} = setup();
    timer.start({durationMs:10000});
    const ring = get('practiceTimerRing');
    assert.equal(Number(ring['stroke-dashoffset']), 0);
    get('practiceTimerPause').handlers.click();
    advance(2500);
    assert.equal(Number(ring['stroke-dashoffset']), 25);
    get('practiceTimerPause').handlers.click();
    advance(10000);
    assert.equal(Number(ring['stroke-dashoffset']), 25);
    get('practiceTimerPause').handlers.click();
    advance(7500);
    assert.equal(Number(ring['stroke-dashoffset']), 100);
    const input = get('practiceTimerRemaining');
    input.handlers.focus();
    input.value = '1:00';
    input.handlers.blur();
    assert.equal(Number(ring['stroke-dashoffset']), 0);
});

test('study settings can switch to a stopwatch that continues across practice sessions', () => {
    const {timer, get, advance, ctx} = setup();
    timer.start();
    get('practiceTimerPause').handlers.click();
    advance(3000);
    const toggle = {setAttribute(name, value) {this[name] = value;}};
    ctx.document.querySelectorAll = selector => selector.includes('clock-mode') ? [toggle] : [];
    timer.switchMode();
    assert.match(timer.settingsMarkup(), /data-practice-setting="clock-mode" aria-label="Stopwatch mode" aria-pressed="true"/);
    assert.equal(toggle['aria-pressed'], 'true');
    assert.match(toggle.title, /Switch to timer/);
    const input = get('practiceTimerRemaining');
    assert.equal(input.value, '0:00');
    assert.equal(input.readOnly, true);
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume stopwatch');
    assert.equal(get('practiceTimerClose')['aria-label'], 'End and close stopwatch');
    advance(1000);
    assert.equal(input.value, '0:00');
    get('practiceTimerPause').handlers.click();
    advance(65000);
    assert.equal(input.value, '1:05');
    get('backbutton4').handlers.click();
    advance(1000);
    assert.equal(input.value, '1:06');
    timer.prepare();
    timer.start();
    advance(1000);
    assert.equal(input.value, '1:07');
    get('practiceTimerPause').handlers.click();
    advance(10000);
    assert.equal(input.value, '1:07');
    get('practiceTimerClose').handlers.click();
    assert.equal(get('practiceTimerStatus').hidden, true);
    timer.prepare();
    timer.start();
    assert.equal(toggle['aria-pressed'], 'true');
    assert.equal(input.value, '0:00');
    timer.switchMode();
    assert.equal(toggle['aria-pressed'], 'false');
    assert.match(toggle.title, /Switch to stopwatch/);
    assert.equal(input.value, '10:00');
    assert.equal(input.readOnly, false);
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
});
test('leaving and entering another practice session preserves the running countdown', () => {
    const {timer, get, advance} = setup();
    timer.start();
    get('practiceTimerPause').handlers.click();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '9:00');
    get('backbutton4').handlers.click();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '8:00');
    assert.equal(get('practiceTimerStatus').hidden, false);
    timer.prepare();
    timer.start();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '7:00');
    assert.equal(get('practiceTimerPause')['aria-label'], 'Pause timer');
});
test('clock initializes using only the remaining study controls', () => {
    const ids = new Set(['practiceTimerStatus', 'practiceTimerRemaining', 'practiceTimerPause', 'practiceTimerClose', 'practiceTimerAnnouncement', 'practiceTimerRing', 'backbutton4', 'dogHead']);
    const element = {addEventListener() {}};
    const ctx = vm.createContext({document:{getElementById(id) {assert.ok(ids.has(id), id); return element;}, addEventListener() {}}});
    vm.runInContext(source, ctx);
});

for (const outside of [false, true]) {
    test(`Leaf closes the clock and stops the countdown ${outside ? 'outside' : 'inside'} practice and allows a fresh timer`, () => {
        const {timer, get, advance} = setup();
        timer.start();
        get('practiceTimerPause').handlers.click();
        advance(1000);
        if (outside) get('backbutton4').handlers.click();
        get('practiceTimerClose').handlers.click();
        assert.match(timer.settingsMarkup(), /aria-pressed="false"/);
        advance(60000);
        assert.equal(get('practiceTimerStatus').hidden, true);
        assert.equal(get('practiceTimerRemaining').value, '9:59');
        timer.prepare();
        timer.start();
        assert.equal(get('practiceTimerStatus').hidden, false);
        assert.equal(get('practiceTimerRemaining').value, '10:00');
        assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
    });
}

test('closing the leaf deselects existing settings and selecting the clock restores it', () => {
    const {timer, get, advance, ctx} = setup();
    const setting = {setAttribute(name, value) {this[name] = value;}};
    ctx.document.querySelectorAll = selector => selector.includes('clock-visible') ? [setting] : [];
    let saved = false;
    timer.onClose = () => {saved = true;};
    timer.start();
    get('practiceTimerPause').handlers.click();
    advance(1000);
    get('practiceTimerClose').handlers.click();
    assert.equal(saved, true);
    assert.equal(setting['aria-pressed'], 'false');
    assert.equal(get('practiceTimerStatus').hidden, true);
    timer.setVisible(true);
    timer.start();
    assert.equal(setting['aria-pressed'], 'true');
    assert.equal(get('practiceTimerStatus').hidden, false);
    assert.equal(get('practiceTimerRemaining').value, '10:00');
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
});

test('a deselected clock stays hidden after Back, including when it expires', () => {
    const {timer, get, advance} = setup();
    timer.prepare({visible:false});
    timer.start({durationMs:3000});
    get('practiceTimerPause').handlers.click();
    advance(1000);
    assert.equal(get('practiceTimerStatus').hidden, true);
    get('backbutton4').handlers.click();
    assert.equal(get('practiceTimerStatus').hidden, true);
    assert.match(timer.settingsMarkup(), /aria-pressed="false"/);
    advance(2000);
    assert.equal(get('practiceTimerRemaining').value, '0:00');
    assert.equal(get('practiceTimerAnnouncement').textContent, "Time's up!");
    assert.equal(get('practiceTimerStatus').hidden, true);
    timer.prepare();
    timer.start();
    assert.equal(get('practiceTimerRemaining').value, '10:00');
});

test('a paused clock stays paused across sessions and can resume outside practice', () => {
    const {timer, get, advance} = setup();
    timer.start();
    get('practiceTimerPause').handlers.click();
    advance(1000);
    get('practiceTimerPause').handlers.click();
    get('backbutton4').handlers.click();
    timer.prepare();
    timer.start();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '9:59');
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
    get('backbutton4').handlers.click();
    get('practiceTimerPause').handlers.click();
    advance(1000);
    assert.equal(get('practiceTimerRemaining').value, '9:58');
});

test('clock controls remain positioned when the practice dog is hidden', () => {
    const {timer, get, ctx, advance} = setup();
    ctx.innerWidth = 900;
    ctx.innerHeight = 700;
    get('dogHead').getBoundingClientRect = () => ({width:0});
    timer.start();
    get('backbutton4').handlers.click();
    advance(1000);
    assert.equal(get('practiceTimerStatus').style.width, '120px');
    assert.equal(get('practiceTimerStatus').style.left, '764px');
    assert.equal(get('practiceTimerStatus').style.top, '16px');
});
test('tomato clock follows the dog head and stays inside the viewport', () => {
    const {timer, get, ctx} = setup();
    ctx.innerWidth = 900;
    ctx.innerHeight = 700;
    get('dogHead').getBoundingClientRect = () => ({left:200, right:530, top:80, width:330, height:185.625});
    timer.start();
    assert.equal(get('practiceTimerStatus').style.left, '131px');
    assert.equal(get('practiceTimerStatus').style.top, '104px');
    assert.equal(get('practiceTimerStatus').style.width, '120px');
    ctx.innerWidth = 550;
    get('dogHead').handlers.load();
    assert.equal(get('practiceTimerStatus').style.left, '131px');
    get('dogHead').getBoundingClientRect = () => ({left:200, right:365, top:80, width:165, height:92.8125});
    get('dogHead').handlers.load();
    assert.equal(get('practiceTimerStatus').style.left, '166px');
    assert.equal(get('practiceTimerStatus').style.top, '92px');
    ctx.innerWidth = 900;
    get('dogHead').getBoundingClientRect = () => ({left:20, right:350, top:80, width:330, height:330});
    get('dogHead').handlers.load();
    assert.equal(get('practiceTimerStatus').style.left, '358px');
    timer.stop();
    assert.equal(get('practiceTimerStatus').hidden, true);
});

for (const mode of ['timer', 'stopwatch']) {
    test(`${mode} can be dragged and keeps its position through ticks, hiding, and resizing`, () => {
        const {timer, get, ctx, advance} = setup();
        ctx.innerWidth = 900;
        ctx.innerHeight = 700;
        get('dogHead').getBoundingClientRect = () => ({left:200, right:530, top:80, width:330, height:185.625});
        timer.start({mode});
        advance(60000);
        assert.equal(get('practiceTimerRemaining').value, mode === 'timer' ? '10:00' : '0:00');
        get('practiceTimerPause').handlers.click();
        const status = get('practiceTimerStatus');
        let captured;
        status.setPointerCapture = id => {captured = id;};
        status.hasPointerCapture = id => captured === id;
        status.releasePointerCapture = () => {captured = undefined;};
        status.getBoundingClientRect = () => ({left:parseFloat(status.style.left), top:parseFloat(status.style.top)});
        const pointer = {pointerId:1, button:0, clientX:143, clientY:116,
            target:{closest:() => null}, preventDefault() {}};
        status.handlers.pointerdown(pointer);
        assert.equal(captured, 1);
        status.handlers.pointermove({...pointer, clientX:250, clientY:216});
        assert.equal(status.style.left, '238px');
        assert.equal(status.style.top, '204px');
        status.handlers.pointerup(pointer);
        assert.equal(captured, undefined);
        advance(1000);
        assert.equal(status.style.left, '238px');
        assert.equal(status.style.top, '204px');
        timer.setVisible(false);
        timer.setVisible(true);
        assert.equal(status.style.left, '238px');
        assert.equal(get('practiceTimerRemaining').value, mode === 'timer' ? '9:59' : '0:01');
        ctx.innerWidth = 300;
        ctx.innerHeight = 300;
        get('dogHead').handlers.load();
        assert.equal(status.style.left, '172px');
        assert.equal(status.style.top, '172px');
        status.handlers.keydown({target:status, key:'ArrowLeft', preventDefault() {}});
        assert.equal(status.style.left, '162px');
        status.handlers.keydown({target:status, key:'ArrowUp', shiftKey:true, preventDefault() {}});
        assert.equal(status.style.top, '171px');
        status.handlers.pointerdown({...pointer, target:{closest:() => get('practiceTimerPause')}});
        assert.equal(captured, undefined);
        status.handlers.pointerdown(pointer);
        status.handlers.pointermove({...pointer, clientX:-1000, clientY:-1000});
        assert.equal(status.style.left, '8px');
        assert.equal(status.style.top, '8px');
        status.handlers.pointercancel(pointer);
        assert.equal(captured, undefined);
    });
}



test('typing a duration keeps the timer paused until Resume and rejects invalid input', () => {
    const {timer, get, advance} = setup();
    timer.start();
    const input = get('practiceTimerRemaining');
    input.handlers.focus();
    input.value = '5:30';
    input.handlers.blur();
    advance(60000);
    assert.equal(input.value, '5:30');
    get('practiceTimerPause').handlers.click();
    advance(1000);
    assert.equal(input.value, '5:29');
    input.handlers.focus();
    input.value = '0:99';
    input.handlers.blur();
    get('practiceTimerPause').handlers.click();
    advance(60000);
    assert.equal(input['aria-invalid'], 'true');
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
    input.value = '2';
    input.handlers.blur();
    assert.equal(input.value, '2:00');
    assert.equal(input['aria-invalid'], 'false');
});
test('an expired timer can be edited and restarted', () => {
    const {timer, get, advance} = setup();
    timer.start({durationMs:1000});
    get('practiceTimerPause').handlers.click();
    advance(1000);
    const input = get('practiceTimerRemaining');
    input.handlers.focus();
    input.value = '1:30';
    input.handlers.blur();
    assert.equal(get('practiceTimerPause').hidden, false);
    get('practiceTimerPause').handlers.click();
    advance(1000);
    assert.equal(input.value, '1:29');
});

test('edited duration becomes the default after closing and reopening, not the remaining time', () => {
    const {timer, get, advance} = setup();
    let savedDuration;
    timer.onDurationChange = () => {savedDuration = timer.getDefaultDuration();};
    timer.start();
    const input = get('practiceTimerRemaining');
    input.handlers.focus();
    input.value = '25:00';
    input.handlers.blur();
    assert.equal(savedDuration, 25 * 60000);
    get('practiceTimerPause').handlers.click();
    advance(60000);
    assert.equal(input.value, '24:00');
    assert.equal(timer.getDefaultDuration(), 25 * 60000);
    get('practiceTimerClose').handlers.click();
    timer.prepare();
    timer.start();
    assert.equal(input.value, '25:00');
    timer.switchMode();
    timer.switchMode();
    assert.equal(input.value, '25:00');
    const reopened = setup();
    reopened.timer.setDefaultDuration(savedDuration);
    reopened.timer.start();
    assert.equal(reopened.get('practiceTimerRemaining').value, '25:00');
});

test('invalid edits and saved durations do not replace a valid timer default', () => {
    const {timer, get} = setup();
    timer.setDefaultDuration(5 * 60000);
    timer.start();
    const input = get('practiceTimerRemaining');
    input.value = '0:99';
    input.handlers.blur();
    assert.equal(timer.getDefaultDuration(), 5 * 60000);
    for (const value of [undefined, null, 0, -1, Infinity, 3599999001]) {
        timer.setDefaultDuration(value);
        assert.equal(timer.getDefaultDuration(), 10 * 60000);
    }
});

test('new sessions restore the saved timer checkbox without starting the countdown', () => {
    const {timer, get, advance} = setup();
    timer.prepare({visible:false});
    timer.start();
    advance(60000);
    assert.equal(get('practiceTimerStatus').hidden, true);
    assert.doesNotMatch(timer.settingsMarkup(), /checked/);
    assert.equal(get('practiceTimerRemaining').value, '10:00');
    timer.prepare({visible:true});
    timer.start();
    assert.equal(get('practiceTimerStatus').hidden, false);
    assert.match(timer.settingsMarkup(), /aria-pressed="true"/);
});
