const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../practice-timer.js`, 'utf8');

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

test('default timer waits for Resume, pauses, resumes, and stops on Back', () => {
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
test('entering another practice session resets the timer and waits for Resume again', () => {
    const {timer, get, advance} = setup();
    timer.start();
    get('practiceTimerPause').handlers.click();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '9:00');
    timer.prepare();
    timer.start();
    advance(60000);
    assert.equal(get('practiceTimerRemaining').value, '10:00');
    assert.equal(get('practiceTimerPause')['aria-label'], 'Resume timer');
});
test('clock initializes using only the remaining study controls', () => {
    const ids = new Set(['practiceTimerStatus', 'practiceTimerRemaining', 'practiceTimerPause', 'practiceTimerAnnouncement', 'practiceTimerRing', 'backbutton4', 'dogHead']);
    const element = {addEventListener() {}};
    const ctx = vm.createContext({document:{getElementById(id) {assert.ok(ids.has(id), id); return element;}, addEventListener() {}}});
    vm.runInContext(source, ctx);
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
