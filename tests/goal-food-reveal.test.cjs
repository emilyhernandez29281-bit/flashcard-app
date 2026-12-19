const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
require('../implementation/snack-challenges.js');

function celebration(reducedMotion = false) {
    const classes = new Set();
    const handlers = {};
    const ghost = {style:{}, removeAttribute(){}, setAttribute(){}, remove(){this.removed = true;}};
    const food = {hidden:true, addEventListener(type, handler) {handlers[type] = handler;},
        setPointerCapture(id) {this.pointerId = id;},
        hasPointerCapture(id) {return this.pointerId === id;},
        releasePointerCapture() {this.pointerId = null;}, cloneNode:() => ghost, classList:{
        add(name) {classes.add(name);},
        remove(...names) {names.forEach(name => classes.delete(name));}
    }};
    const gift = {};
    const rain = {};
    const control = {addEventListener() {}, focus() {}};
    const giftClasses = new Set();
    const openButton = {...control, classList:{
        add(name) {giftClasses.add(name);},
        remove(name) {giftClasses.delete(name);}
    }};
    const popup = {open:false, style:{}, getBoundingClientRect:() => ({width:260, height:400}),
        show() {this.open = true;}, close() {this.open = false;}, addEventListener() {}};
    const announcement = {};
    const feedOptions = {hidden:true};
    const feeding = {rewards:0, saves:0, animations:0};
    let overDog = false;
    const timers = new Map();
    const stageClasses = new Set();
    let timerId = 0;
    const context = vm.createContext({
        SnackChallenges:globalThis.SnackChallenges, snackChallenges:globalThis.SnackChallenges.normalize(),
        goalFoodReward:food, goalFoodAnnouncement:announcement, achievementGif:rain, goalGiftGif:gift, goalGiftPopup:popup,
        openGoalGiftButton:openButton,
        goalGiftFeedOptions:feedOptions, dogEatingAnimation:null,
        dogHead:{getBoundingClientRect:() => ({left:400, right:700, top:100, bottom:350}), classList:{remove(){}, toggle(){}}},
        isOverDogHead:() => overDog,
        rewardDogFullness(activity) {assert.equal(activity, 'snack'); feeding.rewards++;},
        playDogEating() {feeding.animations++;},
        renderDogFullness() {},
        goalPreviewActive:false, achievementPlaying:false,
        goalAchievementPreviewButton:control, closeGoalPreviewButton:{...control},
        goalAchievementParent:{appendChild() {}},
        goalAchievement:{hidden:true, classList:{add:name => stageClasses.add(name), remove:name => stageClasses.delete(name)}},
        saveAppData() {assert.equal(context.goalPreviewActive, false, 'previews must not save user data'); feeding.saves++;},
        document:{documentElement:{clientWidth:1000}, getElementById:() => control, addEventListener() {}, body:{appendChild() {}},
            querySelectorAll:() => [{dataset:{name:'Tomato cereal'},
            querySelector:() => ({getAttribute:() => 'images/reward%20images/tomatocereal.png'})}]},
        window:{innerHeight:800, addEventListener(){}, matchMedia:() => ({matches:reducedMotion})},
        setTimeout(callback, delay) {timers.set(++timerId, {callback, delay}); return timerId;},
        clearTimeout(id) {timers.delete(id);}
    });
    const start = source.indexOf('let goalGiftTimer;');
    vm.runInContext(source.slice(start, source.indexOf('const masteredAnimation =', start)), context);
    function openGift() {
        context.openGoalGift();
        const shake = [...timers.values()].find(timer => timer.delay === 650);
        if (shake) shake.callback();
    }
    return {context, food, gift, rain, popup, announcement, classes, timers, stageClasses, openButton, giftClasses, openGift,
        feedOptions, feeding, handlers, ghost, aimAtDog() {overDog = true;}};
}

test('raining tomatoes play completely before the gift starts on its background', () => {
    const {context, food, gift, rain, popup, timers, stageClasses, openButton, openGift} = celebration();
    context.playGoalCelebration();
    assert.match(rain.src, /rainingtomatoes\.gif\?play=/);
    assert.equal(stageClasses.has('gift-reveal'), false);
    rain.onload();
    assert.equal(rain.hidden, false);
    assert.equal(popup.open, false);
    assert.equal(food.hidden, true);
    const rainTimer = [...timers.values()][0];
    assert.equal(rainTimer.delay, 2000);
    rainTimer.callback();
    assert.equal(popup.open, true);
    assert.equal(rain.hidden, false);
    assert.equal(gift.src, undefined);
    assert.equal(openButton.hidden, false);
    openGift();
    assert.equal(rain.hidden, false);
    assert.match(gift.src, /Gift_reveal\.gif\?play=/);
    assert.equal(stageClasses.has('gift-reveal'), true);
    assert.equal(food.hidden, true);
    gift.onload();
    assert.equal(food.hidden, false);
    assert.equal(rain.hidden, false);
    [...timers.values()].find(timer => timer.delay === 1530).callback();
    assert.equal(rain.hidden, false);
    context.resetGoalFoodReveal();
    assert.equal(rain.hidden, true);
});

test('leaving during the tomato rain cancels the later gift reveal', () => {
    const {context, gift, rain, food, timers, stageClasses} = celebration();
    context.playGoalCelebration();
    rain.onload();
    const pending = [...timers.values()][0].callback;
    context.resetGoalFoodReveal();
    pending();
    assert.equal(gift.hidden, true);
    assert.equal(food.hidden, true);
    assert.equal(stageClasses.has('gift-reveal'), false);
});

test('the preview plays the celebration without completing or saving a goal', () => {
    const {context, rain, popup, stageClasses} = celebration();
    context.dailyGoalReached = false;
    context.previewDailyGoalAchievement();
    assert.equal(context.goalPreviewActive, true);
    assert.equal(context.goalAchievement.hidden, false);
    assert.equal(stageClasses.has('is-preview'), true);
    assert.match(rain.src, /rainingtomatoes/);
    assert.equal(context.dailyGoalReached, false);
    assert.equal(context.achievementPlaying, false);
    context.closeDailyGoalPreview();
    assert.equal(context.goalPreviewActive, false);
    assert.equal(context.goalAchievement.hidden, true);
    assert.equal(popup.open, false);
});

test('daily goal food fades into the gift and both remain visible after opening', () => {
    const {context, food, gift, announcement, classes, timers, openGift} = celebration();
    context.revealGoalFood();
    assert.equal(food.hidden, true);
    openGift();
    assert.match(gift.src, /Gift_reveal\.gif\?play=/);
    gift.onload();
    assert.equal(food.hidden, false);
    assert.equal(gift.hidden, false);
    assert.equal(classes.has('is-opening'), true);
    const timer = [...timers.values()][0];
    assert.equal(timer.delay, 1530);
    timer.callback();
    assert.equal(gift.hidden, false);
    assert.equal(food.hidden, false);
    assert.equal(classes.has('is-revealed'), true);
    assert.equal(announcement.textContent, 'Tomato Cereal!');
});

test('gift can be fed once with the button after revealing, without a snack challenge', () => {
    const {context, openGift, food, feedOptions, feeding} = celebration(true);
    context.revealGoalFood();
    assert.equal(context.feedGoalGift(), false);
    openGift();
    assert.equal(feedOptions.hidden, false);
    assert.equal(context.feedGoalGift(), true);
    assert.equal(food.hidden, true);
    assert.equal(feedOptions.hidden, true);
    assert.equal(context.feedGoalGift(), false);
    assert.deepEqual(feeding, {rewards:1, saves:2, animations:1});
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 0);
    assert.equal(context.snackChallenges.discovered['Tomato cereal'], true);
});

test('closing gifts keeps earned food, repeat gifts accumulate, and feeding preserves the reveal', () => {
    const {context, openGift} = celebration(true);
    context.revealGoalFood();
    openGift();
    context.closeGoalGiftPopup();
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 1);
    context.revealGoalFood();
    openGift();
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 2);
    assert.equal(context.feedGoalGift(), true);
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 1);
    assert.equal(context.snackChallenges.discovered['Tomato cereal'], true);
    assert.equal(context.feedGoalGift(), false);
});

test('only an opened real gift records a permanent reveal and animation callbacks award it once', () => {
    const {context, gift, timers, openGift, feeding} = celebration();
    context.revealGoalFood();
    assert.equal(context.snackChallenges.giftRevealed['Tomato cereal'], false);
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 0);
    openGift();
    gift.onload();
    assert.equal(context.snackChallenges.giftRevealed['Tomato cereal'], true);
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 1);
    [...timers.values()].find(timer => timer.delay === 1530).callback();
    assert.equal(context.snackChallenges.inventory['Tomato cereal'], 1);
    assert.equal(feeding.saves, 1);
});

test('gift drag only feeds on the dog; cancelled and outside drops preserve the gift', () => {
    const {context, openGift, food, feeding, handlers, ghost, aimAtDog} = celebration(true);
    context.revealGoalFood();
    openGift();
    const down = {button:0, pointerId:1, clientX:20, clientY:60};
    const moved = {...down, clientY:20};
    handlers.pointerdown(down);
    handlers.pointermove(moved);
    handlers.pointercancel(moved);
    assert.equal(food.hidden, false);
    assert.equal(ghost.removed, true);
    handlers.pointerdown(down);
    handlers.pointermove(moved);
    handlers.pointerup(moved);
    assert.equal(feeding.rewards, 0);
    handlers.pointerdown(down);
    handlers.pointermove(moved);
    aimAtDog();
    handlers.pointerup(moved);
    assert.deepEqual(feeding, {rewards:1, saves:2, animations:1});
});

test('feeding a preview gift plays the animation without changing saved progress', () => {
    const {context, openGift, feeding} = celebration(true);
    context.previewDailyGoalAchievement();
    openGift();
    assert.equal(context.feedGoalGift(), true);
    assert.deepEqual(feeding, {rewards:0, saves:0, animations:1});
});

test('leaving the celebration prevents an old gift callback revealing food later', () => {
    const {context, food, gift, classes, announcement, openGift} = celebration();
    context.revealGoalFood();
    openGift();
    const oldLoad = gift.onload;
    context.resetGoalFoodReveal();
    oldLoad();
    assert.equal(food.hidden, true);
    assert.equal(gift.hidden, true);
    assert.equal(classes.size, 0);
    assert.equal(announcement.textContent, '');
});

test('reduced motion and a missing gift image still reveal the selected food', () => {
    const reduced = celebration(true);
    reduced.context.revealGoalFood();
    assert.equal(reduced.food.hidden, true);
    reduced.openGift();
    assert.equal(reduced.food.hidden, false);
    assert.equal(reduced.gift.hidden, true);
    assert.equal(reduced.timers.size, 0);
    const failed = celebration();
    failed.context.revealGoalFood();
    failed.openGift();
    failed.gift.onerror();
    assert.equal(failed.food.hidden, false);
    assert.equal(failed.gift.hidden, true);
    assert.equal(failed.timers.size, 0);
});

test('gift waits for a click, shakes once, and cancels safely when closed', () => {
    const {context, gift, food, openButton, giftClasses, timers} = celebration();
    context.revealGoalFood();
    assert.equal(gift.src, undefined);
    assert.equal(timers.size, 0);
    context.openGoalGift();
    assert.equal(openButton.disabled, true);
    assert.equal(giftClasses.has('is-shaking'), true);
    const pending = [...timers.values()][0];
    assert.equal(pending.delay, 650);
    assert.equal(gift.src, undefined);
    context.openGoalGift();
    assert.equal(timers.size, 1);
    context.closeGoalGiftPopup();
    pending.callback();
    assert.equal(gift.src, undefined);
    assert.equal(food.hidden, true);
    assert.equal(giftClasses.size, 0);
    context.revealGoalFood();
    assert.equal(openButton.hidden, false);
    assert.equal(openButton.disabled, false);
});
