const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function element() {
    const classes = new Set();
    const listeners = {};
    return {
        hidden: false,
        classList: {
            add(name) { classes.add(name); },
            remove(name) { classes.delete(name); },
            toggle(name, force) { force ? classes.add(name) : classes.delete(name); },
            contains(name) { return classes.has(name); }
        },
        setAttribute(name, value) { this[name] = value; },
        addEventListener(type, listener) { listeners[type] = listener; },
        click() { listeners.click(); },
        listeners
    };
}

function menuContext(isPro) {
    const context = {
        optionsMenu: element(),
        mainOptionsPage: element(),
        window: { accountLimits: { getPlan: () => ({ ready: true, isPro }) } }
    };
    vm.createContext(context);
    const start = source.indexOf('function hasProStudyModes()');
    const end = source.indexOf('\nwindow.addEventListener("account-plan-changed"', start);
    vm.runInContext(source.slice(start, end), context);
    return context;
}

test('free accounts always see the main options menu', () => {
    const context = menuContext(false);
    context.showOptionsPage(1);
    assert.equal(context.optionsMenu.classList.contains('show-pro-page'), false);
    assert.equal(context.optionsMenu['aria-label'], 'Main options');
});

test('Pro accounts and plan changes retain the main menu without a mode chooser', () => {
    let pro = true;
    const context = menuContext(true);
    context.window.accountLimits.getPlan = () => ({ ready: true, isPro: pro });
    context.showOptionsPage(1);
    assert.equal(context.optionsMenu.classList.contains('show-pro-page'), false);
    assert.equal(context.mainOptionsPage.hidden, false);
    context.showOptionsPage(0);
    assert.equal(context.optionsMenu.classList.contains('show-pro-page'), false);
    assert.equal(context.mainOptionsPage.hidden, false);
    pro = false;
    context.updateProOptionsAccess();
    assert.equal(context.mainOptionsPage.hidden, false);
    assert.equal(context.optionsMenu['aria-label'], 'Main options');
});

test('the mode selection page and its click handlers are removed', () => {
    const html = readFileSync(`${__dirname}/../index.html`, 'utf8');
    assert.equal(html.includes('options-page-arrow'), false);
    assert.doesNotMatch(html, /proStudyModesPage|Select a practice mode|data-study-mode/);
    assert.doesNotMatch(source, /optionsPageIndex|\.pro-study-mode/);
});

for (const isPro of [false, true]) {
    for (const fromQuiz of [false, true]) {
        test(`achievement Back opens the main menu for ${isPro ? 'Pro' : 'Free'} after ${fromQuiz ? 'quiz' : 'regular practice'}`, () => {
            const context = menuContext(isPro);
            Object.assign(context, {
                returnToOptionsBtn: element(), backbtn4: element(), backbtn1: element(),
                scrollcards: element(), options: element(), mainBoard: element(),
                ketchupMeterContainer: element(),
                hideMasteredAnimation() {}, showMainBoardDog() {},
                hideGoalAchievement() { context.achievementHidden = true; },
                resetMeter() { context.meterReset = true; }
            });
            context.options.classList.add('hidden');
            if (fromQuiz) context.scrollcards.classList.add('quiz-mode');
            const backStart = source.indexOf('backbtn4.addEventListener("click",()=>{');
            vm.runInContext(source.slice(backStart, source.indexOf('backbtn3.addEventListener', backStart)), context);
            const achievementStart = source.indexOf('returnToOptionsBtn.addEventListener("click", () => {');
            vm.runInContext(source.slice(achievementStart, source.indexOf('\nfunction getSpacedReviewProgress', achievementStart)), context);
            context.returnToOptionsBtn.click();
            assert.equal(context.achievementHidden, true);
            assert.equal(context.meterReset, true);
            assert.equal(context.options.classList.contains('hidden'), false);
            assert.equal(context.scrollcards.classList.contains('scroll-cards'), true);
            assert.equal(context.mainOptionsPage.hidden, false);
        });
    }
}
