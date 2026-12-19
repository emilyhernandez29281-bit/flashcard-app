const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
require('../implementation/dog-fullness.js');
const fullness = globalThis.DogFullness;

test('a snack can leave the dog hungry enough to need more practice or fill a nearly full dog', () => {
    const now = Date.now();
    const hungry = fullness.normalize({level:20, updatedAt:now}, 0, now);
    assert.equal(fullness.reward(hungry, 'snack', now, () => 0), 30);
    const nearlyFull = fullness.normalize({level:80, updatedAt:now}, 0, now);
    assert.equal(fullness.reward(nearlyFull, 'snack', now, () => 0.99), 100);
});
const DAY = 86400000;
const HOUR = DAY / 24;
const now = 10 * DAY;
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('the same practice restores less fullness on a bigger-appetite day', () => {
    function study(appetiteRoll) {
        const state = fullness.normalize({level:0, updatedAt:now}, 0, now);
        let rolls = 0;
        const random = () => rolls++ === 0 ? appetiteRoll : 0.5;
        for (let i = 0; i < 5; i++) fullness.reward(state, 'review', now + DAY, random);
        return state;
    }
    const harder = study(0);
    const easier = study(0.999);
    assert.equal(harder.appetiteMultiplier, 0.65);
    assert.equal(easier.appetiteMultiplier, 1.25);
    assert.equal(harder.level, 6.5);
    assert.equal(easier.level, 12.5);
});

test('daily appetite survives reload, stays fixed for the day, and changes only on a new day', () => {
    let state = fullness.normalize({level:0, updatedAt:now}, 0, now);
    fullness.reward(state, 'create', now + DAY, () => 0);
    const day = state.appetiteDate;
    state = fullness.normalize(JSON.parse(JSON.stringify(state)), 0, now + DAY);
    fullness.reward(state, 'create', now + DAY, () => assert.fail('same-day appetite must not reroll'));
    assert.equal(state.appetiteDate, day);
    assert.equal(state.appetiteMultiplier, 0.65);
    assert.equal(state.level, 5.2);
    fullness.reward(state, 'create', now + 2 * DAY, () => 0.999);
    assert.notEqual(state.appetiteDate, day);
    assert.equal(state.appetiteMultiplier, 1.25);
    assert.equal(state.level, 5);
});

test('surprise feasts still fill all hearts on a bigger-appetite day', () => {
    const state = fullness.normalize({level:0, updatedAt:now, appetiteMultiplier:0.65, workSinceGoal:1}, 0, now);
    fullness.reward(state, 'goal', now, () => 0.99);
    assert.equal(state.level, 100);
});

test('a full dog can display any of the eight happy expressions', () => {
    const names = ['images/dogparts/happy%20dog%20heads/happydog1.png', 'images/dogparts/happy%20dog%20heads/happydog2.png', 'images/dogparts/happy%20dog%20heads/happydog3.png', 'images/dogparts/happy%20dog%20heads/happydog4.png',
        'images/dogparts/happy%20dog%20heads/happydog5.png', 'images/dogparts/happy%20dog%20heads/stunneddog6.png', 'images/dogparts/happy%20dog%20heads/hearteyesdog7.png', 'images/dogparts/happy%20dog%20heads/happykissydog8.png'];
    names.forEach((name, index) => {
        const mood = fullness.mood(100, index);
        assert.equal(mood.src, name);
        assert.equal(mood.stage, index + 9);
        assert.ok(readFileSync(`${__dirname}/../${decodeURI(name)}`).length > 0);
    });
    assert.equal(fullness.mood(100, 7).src, names[7]);
    assert.equal(fullness.mood(200, 7).src, names[7]);
});

test('reaching full selects a happy expression that persists until hunger drops', () => {
    const state = fullness.normalize({level:70, updatedAt:now, happyMood:0, workSinceGoal:1}, 0, now);
    const rolls = [0.99, 0.9];
    fullness.reward(state, 'goal', now, () => rolls.shift());
    assert.equal(state.level, 100);
    assert.equal(state.happyMood, 7);
    const restored = fullness.normalize(JSON.parse(JSON.stringify(state)), 0, now);
    assert.equal(fullness.mood(fullness.level(restored, now + 1), restored.happyMood).src, 'images/dogparts/happy%20dog%20heads/happykissydog8.png');
    assert.equal(fullness.mood(fullness.level(restored, now + 59999), restored.happyMood).src, 'images/dogparts/happy%20dog%20heads/happykissydog8.png');
    assert.equal(fullness.mood(fullness.level(restored, now + 60000), restored.happyMood).src, 'images/dogparts/happy%20dog%20heads/happykissydog8.png');
    assert.equal(fullness.mood(fullness.level(restored, now + 13 * 60000), restored.happyMood).src, 'images/dogparts/upsetdog1.png');
    restored.workSinceGoal = 1;
    fullness.reward(restored, 'goal', now + 60000, () => 0);
    assert.equal(restored.happyMood, 0);
    assert.equal(fullness.mood(restored.level, restored.happyMood).src, 'images/dogparts/happy%20dog%20heads/happydog1.png');
});

test('visibly missing hearts use the progressively worsening upset sequence', () => {
    const names = ['images/dogparts/upsetdog1.png', 'images/dogparts/upsetdog2.png', 'images/dogparts/upsetdog4.png', 'images/dogparts/upsetdog5.png',
        'images/dogparts/upsetdog6.png', 'images/dogparts/upsetdog7.png', 'images/dogparts/dizzydog%20(1).png', 'images/dogparts/upsetdog8.png'];
    for (let index = 0; index < 8; index++) {
        const mood = fullness.mood(98 - index * 12.5);
        assert.equal(mood.src, names[index]);
        assert.ok(readFileSync(`${__dirname}/../${decodeURI(mood.src)}`).length > 0);
        assert.equal(mood.stage, 8 - index);
    }
    assert.equal(fullness.mood(99.999, 7).src, 'images/dogparts/happy%20dog%20heads/happykissydog8.png');
    assert.equal(fullness.mood(50, 7).src, 'images/dogparts/upsetdog6.png');
    assert.equal(fullness.mood(0).src, 'images/dogparts/upsetdog8.png');
    assert.equal(fullness.mood(-20).src, 'images/dogparts/upsetdog8.png');
    const stages = Array.from({length:1001}, (_, i) => fullness.mood(i / 10).stage);
    for (let i = 1; i < stages.length; i++) assert.ok(stages[i] >= stages[i - 1]);
});

test('studying advances the expression and elapsed hunger takes it back through the stages', () => {
    const state = fullness.normalize({level:80, updatedAt:now}, 0, now);
    assert.equal(fullness.mood(fullness.level(state, now)).src, 'images/dogparts/upsetdog2.png');
    for (let i = 0; i < 5; i++) fullness.reward(state, 'review', now, () => 0.999);
    assert.equal(fullness.mood(fullness.level(state, now)).src, 'images/dogparts/upsetdog1.png');
    assert.equal(fullness.mood(fullness.level(state, now + 4 * HOUR)).src, 'images/dogparts/upsetdog4.png');
    assert.equal(fullness.mood(fullness.level(state, now + 20 * HOUR)).src, 'images/dogparts/upsetdog8.png');
});

test('menu emotion updates the head and its alignment without replacing practice or sign-in poses', () => {
    let locked = false;
    let menuHidden = false;
    const properties = {};
    const dog = {style:{setProperty:(name, value) => {properties[name] = value;}},
        setAttribute(name, value) {this[name] = value;}};
    const ctx = vm.createContext({DogFullness:fullness, dogFullness:{happyMood:7},
        document:{body:{classList:{contains:() => locked}}},
        options:{classList:{contains:() => menuHidden}},
        goalAchievement:{hidden:true},
        dogphoto:dog, dogHead:{}, dogLegs:{}, dogSpeechBubble:{hidden:true}, dogFrames:[{legs:'images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg1.png'}]});
    vm.runInContext(source.slice(source.indexOf('function renderDogHungerMood('), source.indexOf('function renderDogFullness()')), ctx);
    ctx.renderDogHungerMood(98);
    assert.equal(ctx.dogHead.src, 'images/dogparts/upsetdog1.png');
    assert.equal(properties['--head-top'], '-8.54px');
    ctx.renderDogHungerMood(100);
    assert.equal(ctx.dogHead.src, 'images/dogparts/happy%20dog%20heads/happykissydog8.png');
    assert.equal(dog['data-hunger-mood'], '16');
    assert.match(dog['aria-label'], /sending you kisses/);
    assert.equal(ctx.dogSpeechBubble.hidden, false);
    assert.equal(parseFloat(properties['--head-top']) + 720 * 330 / 3000, -5);
    ctx.renderDogHungerMood(0);
    assert.equal(ctx.dogHead.src, 'images/dogparts/upsetdog8.png');
    assert.equal(properties['--head-width'], '324.1px');
    assert.equal(properties['--head-left'], '91.45px');
    assert.equal(properties['--head-top'], '-9.95px');
    menuHidden = true;
    ctx.dogHead.src = 'quiz-pose';
    ctx.renderDogHungerMood(50);
    assert.equal(ctx.dogHead.src, 'quiz-pose');
    ctx.goalAchievement.hidden = false;
    ctx.renderDogHungerMood(100);
    assert.equal(ctx.dogHead.src, 'images/dogparts/happy%20dog%20heads/happykissydog8.png');
    ctx.renderDogHungerMood(50);
    assert.equal(ctx.dogHead.src, 'images/dogparts/upsetdog6.png');
    menuHidden = false;
    locked = true;
    ctx.dogHead.src = 'closed-eyes';
    ctx.renderDogHungerMood(50);
    assert.equal(ctx.dogHead.src, 'closed-eyes');
});

test('achievement shows current hunger and feeding refreshes it after eating with either motion setting', () => {
    for (const reducedMotion of [false, true]) {
        const state = fullness.normalize({level:80, updatedAt:Date.now()}, 0);
        const timers = new Map();
        const image = {addEventListener(type, handler) {this[type] = handler;}, remove() {this.removed = true;}};
        const meter = {setAttribute() {}, querySelectorAll:() => []};
        const ctx = vm.createContext({
            SnackChallenges:{consume:() => true}, snackChallenges:{}, goalGiftFoodName:'Tomato cereal',
            document:{body:{classList:{contains:() => false}},
                getElementById:() => meter, createElement:() => image},
            window:{matchMedia:() => ({matches:reducedMotion})},
            options:{classList:{contains:() => true}}, goalAchievement:{hidden:false},
            DogFullness:{...fullness, reward:(state, activity, now) => fullness.reward(state, activity, now, () => 0.99)},
            dogFullness:state, dogMoodPreviewLevel:null, dogFullnessRewardTimer:null,
            dogphoto:{style:{setProperty() {}}, setAttribute() {}, appendChild() {}},
            dogHead:{}, dogLegs:{}, dogFrames:[{legs:'practice-legs'}], dogSpeechBubble:{},
            startButton:{hidden:true}, vendingMachinePanel:{hidden:true},
            goalGiftPopup:{open:true}, goalGiftFeedOptions:{hidden:false}, goalFoodReward:{hidden:false},
            goalFoodAnnouncement:{}, goalPreviewActive:false, cancelGoalFoodDrag() {}, positionGoalGiftPopup() {},
            saves:0, saveAppData() {ctx.saves++;},
            setTimeout(callback, delay) {timers.set(delay, callback); return delay;},
            clearTimeout(id) {timers.delete(id);}
        });
        vm.runInContext(source.slice(source.indexOf('function renderDogHungerMood('),
            source.indexOf('// Recompute from the saved timestamp')), ctx);
        vm.runInContext(source.slice(source.indexOf('let dogEatingAnimation ='), source.indexOf('function feedDogSnack(')), ctx);
        vm.runInContext(source.slice(source.indexOf('function feedGoalGift()'), source.indexOf('function cancelGoalFoodDrag()')), ctx);
        ctx.renderDogFullness();
        assert.equal(ctx.dogHead.src, fullness.mood(80).src);
        assert.equal(ctx.feedGoalGift(), true);
        assert.equal(state.level, 100);
        assert.equal(ctx.saves, 1);
        if (!reducedMotion) {
            image.load();
            timers.get(3300)();
            assert.equal(image.removed, true);
        }
        assert.equal(ctx.dogHead.src, fullness.mood(100, state.happyMood).src);
        assert.equal(ctx.feedGoalGift(), false);
        assert.equal(ctx.saves, 1);
    }
});

test('new dogs start full; legacy inactivity and time outside the app drain hearts', () => {
    assert.equal(fullness.level(fullness.normalize(null, 0, now), now), 100);
    const state = fullness.normalize(null, now, now);
    assert.equal(fullness.level(state, now + 2 * HOUR), 90);
    assert.equal(fullness.level(state, now + 4 * HOUR), 80);
    assert.equal(fullness.level(state, now + 20 * HOUR), 0);
    assert.equal(fullness.level(state, now + 20 * DAY), 0);
    assert.equal(fullness.level(state, now - 3 * DAY), 100);
});

test('opening each practice mode starts with the same real hunger head and alignment as the options menu', () => {
    for (const level of [0, 40, 99, 100]) {
        for (const mode of ['', 'quiz-mode', 'spaced-repetition-mode']) {
            const classes = new Set();
            const properties = {};
            const classList = {contains:name => classes.has(name), add:name => classes.add(name), remove() {}, toggle() {}};
            const ctx = vm.createContext({DogFullness:{mood:fullness.mood, level:() => level}, dogFullness:{happyMood:7},
                currentLanguage:'en', currentSet:null, document:{body:{classList:{contains:() => false}}},
                options:{classList}, goalAchievement:{hidden:true}, mainBoard:{classList}, scrollcards:{classList}, backbtn4:{classList}, ketchupMeterContainer:{classList},
                dogHead:{}, dogLegs:{}, dogFrames:[{legs:'images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg1.png'}], dogSpeechBubble:{},
                dogphoto:{classList, style:{setProperty(name, value) {properties[name] = value;}}, setAttribute() {}},
                hideMasteredAnimation() {}, hideGoalAchievement() {}, setDogFrame() {ctx.dogHead.src = 'images/dogparts/practice%20dog%20heads%20and%20legs/Doghead1.png';}});
            vm.runInContext(source.slice(source.indexOf('function renderDogHungerMood('), source.indexOf('function renderDogFullness()')), ctx);
            vm.runInContext(source.slice(source.indexOf('function openStudyArea('), source.indexOf('function cardsInCurrentSet()')), ctx);
            ctx.renderDogHungerMood(level);
            const menuHead = ctx.dogHead.src;
            const menuTop = properties['--head-top'];
            ctx.openStudyArea(true, mode);
            assert.equal(ctx.dogHead.src, menuHead);
            assert.equal(properties['--head-top'], menuTop);
        }
    }
});

test('short study bursts give a small surprise and preserve fractional hunger', () => {
    const state = fullness.normalize({level:80, updatedAt:now - 2 * HOUR}, 0, now);
    for (let i = 0; i < 4; i++) assert.equal(fullness.reward(state, 'review', now, () => 0), 70);
    assert.equal(fullness.reward(state, 'review', now, () => 0), 75);
    assert.equal(fullness.reward(state, 'create', now), 79);
    assert.equal(fullness.level(state, now + HOUR), 74);
});

test('goal rewards vary from half a heart to a surprise feast, and cap at full', () => {
    for (const [roll, after] of [[0,10], [0.55,20], [0.85,40], [0.97,100], [0.999,100]]) {
        const state = fullness.normalize({level:0, updatedAt:now, workSinceGoal:1}, 0, now);
        assert.equal(fullness.reward(state, 'goal', now, () => roll), after);
    }
    const state = fullness.normalize({level:95, updatedAt:now, workSinceGoal:1}, 0, now);
    assert.equal(fullness.reward(state, 'goal', now, () => 0), 100);
});

test('later goals on the same day can reward again while calendar dates stay unique', () => {
    let rewards = 0;
    let saves = 0;
    const ctx = vm.createContext({goalCompletionDates:[], getLocalDateKey:() => '2026-11-17',
        rewardDogFullness(activity) {assert.equal(activity, 'goal'); rewards++;},
        saveAppData() {saves++;}});
    vm.runInContext(source.slice(source.indexOf('function recordDailyGoalCompletion()'),
        source.indexOf('\n}', source.indexOf('function recordDailyGoalCompletion()')) + 2), ctx);
    ctx.recordDailyGoalCompletion();
    ctx.recordDailyGoalCompletion();
    assert.equal(rewards, 2);
    assert.equal(saves, 2);
    assert.equal(ctx.goalCompletionDates.length, 1);
    ctx.getLocalDateKey = () => '2026-11-18';
    ctx.recordDailyGoalCompletion();
    assert.equal(rewards, 3);
});

test('reopening a completed goal without fresh work cannot reroll its reward', () => {
    const state = fullness.normalize({level:10, updatedAt:now}, 0, now);
    let rolls = 0;
    const random = () => {rolls++; return 0;};
    fullness.reward(state, 'review', now, random);
    assert.equal(fullness.reward(state, 'goal', now, random), 20);
    assert.equal(fullness.reward(state, 'goal', now, random), 20);
    assert.equal(rolls, 1);
    fullness.reward(state, 'master', now, random);
    assert.equal(fullness.reward(state, 'goal', now, random), 30);
    assert.equal(rolls, 2);
});

test('short-session progress persists through reload and resets after thirty minutes away', () => {
    let state = fullness.normalize({level:10, updatedAt:now}, 0, now);
    for (let i = 0; i < 4; i++) fullness.reward(state, 'review', now);
    state = fullness.normalize(JSON.parse(JSON.stringify(state)), 0, now);
    assert.equal(fullness.reward(state, 'review', now, () => 0.999), 25);
    assert.equal(state.workSinceGoal, 5);
    for (let i = 0; i < 4; i++) fullness.reward(state, 'review', now);
    fullness.reward(state, 'review', now + HOUR / 2, () => 0.999);
    assert.equal(state.reviewsInBurst, 1);
    assert.equal(state.level, 22.5);
});

test('fullness survives storage normalization and reload with its original timestamp', async () => {
    const values = new Map();
    const ctx = vm.createContext({window:{}, localStorage:{
        getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)}});
    vm.runInContext(readFileSync(`${__dirname}/../implementation/dog-fullness.js`, 'utf8'), ctx);
    vm.runInContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), ctx);
    const adapter = new ctx.window.FlashcardStorageAdapters.LocalStorageAdapter('fullness-test', false);
    const appetiteDate = fullness.normalize(null, 0, now).appetiteDate;
    await adapter.save({settings:{dogFullness:{level:47, updatedAt:now, happyMood:6, appetiteDate, appetiteMultiplier:0.8}}});
    const restored = (await adapter.load()).settings.dogFullness;
    assert.equal(restored.level, 47);
    assert.equal(restored.updatedAt, now);
    assert.equal(restored.happyMood, 6);
    assert.equal(restored.appetiteDate, appetiteDate);
    assert.equal(restored.appetiteMultiplier, 0.8);
    assert.equal(fullness.level(restored, now + 2 * HOUR), 37);
});

test('hearts display half-heart steps and an accessible numeric value', () => {
    const hearts = Array.from({length:24}, () => ({style:{}}));
    const meter = {setAttribute(name, value) {this[name] = value;}, querySelectorAll:() => hearts};
    const ctx = vm.createContext({document:{getElementById:() => meter},
        DogFullness:{...fullness, level:() => 52.5}, dogFullness:{}, dogMoodPreviewLevel:null, renderDogHungerMood() {}});
    vm.runInContext(source.slice(source.indexOf('function renderDogFullness()'),
        source.indexOf('function rewardDogFullness(')), ctx);
    ctx.renderDogFullness();
    assert.deepEqual(hearts.map(heart => heart.style.width), [...Array(12).fill('100%'), '50%', ...Array(11).fill('0%')]);
    assert.equal(meter['aria-valuenow'], '52');
    assert.equal(meter['aria-valuetext'], '12.5 of 24 hearts full');
});

test('a tiny hunger drop keeps all hearts filled and the happy face until half a heart is visible', () => {
    const hearts = Array.from({length:24}, () => ({style:{}}));
    const meter = {setAttribute() {}, querySelectorAll:() => hearts};
    let level = 100;
    const ctx = vm.createContext({document:{getElementById:() => meter},
        DogFullness:{...fullness, level:() => level}, dogFullness:{}, dogMoodPreviewLevel:null,
        renderDogHungerMood(value) {ctx.face = fullness.mood(value, 7).src;}});
    vm.runInContext(source.slice(source.indexOf('function renderDogFullness()'),
        source.indexOf('function rewardDogFullness(')), ctx);
    for (level of [100, 99.99, 99.5, 99]) {
        ctx.renderDogFullness();
        assert.ok(hearts.every(heart => heart.style.width === '100%'));
        assert.match(ctx.face, /happy%20dog%20heads/);
    }
    level = 98.9;
    ctx.renderDogFullness();
    assert.ok(Math.abs(parseFloat(hearts[23].style.width) - 50) < 0.001);
    assert.match(ctx.face, /upsetdog1/);
});

test('preview slider changes the displayed hearts and mood without saving or changing real hunger', () => {
    const hearts = Array.from({length:5}, () => ({style:{}}));
    const meter = {setAttribute(name, value) {this[name] = value;}, querySelectorAll:() => hearts};
    const button = {setAttribute(name, value) {this[name] = value;}};
    const panel = {hidden:true};
    const slider = {value:'100'};
    const output = {};
    const state = fullness.normalize({level:35, updatedAt:now, happyMood:7}, 0, now);
    const saved = JSON.stringify(state);
    const ctx = vm.createContext({
        document:{getElementById:id => id === 'dogFullness' ? meter : {}},
        DogFullness:{...fullness, level:() => 35}, dogFullness:state, dogMoodPreviewLevel:null,
        dogMoodPreviewButton:button, dogMoodPreviewPanel:panel, dogMoodPreviewSlider:slider,
        dogMoodPreviewOutput:output, saveAppData() {assert.fail('preview must never save');},
        renderDogHungerMood(level) {ctx.displayedMood = fullness.mood(level, state.happyMood).src;}
    });
    vm.runInContext(source.slice(source.indexOf('function renderDogFullness()'), source.indexOf('function rewardDogFullness(')), ctx);
    vm.runInContext(source.slice(source.indexOf('function updateDogMoodPreviewLabel()'), source.indexOf('function showMainBoardDog()')), ctx);
    for (const [level, name] of [[100,'images/dogparts/happy%20dog%20heads/happykissydog8.png'], [99,'images/dogparts/happy%20dog%20heads/happykissydog8.png'], [50,'images/dogparts/upsetdog6.png'], [0,'images/dogparts/upsetdog8.png']]) {
        ctx.previewDogMood(level);
        assert.equal(panel.hidden, false);
        assert.equal(meter['aria-valuenow'], String(Math.round(fullness.displayLevel(level))));
        assert.equal(ctx.displayedMood, name);
        assert.equal(slider.value, String(level));
        assert.match(output.textContent, /% full/);
        assert.equal(JSON.stringify(state), saved);
    }
    ctx.closeDogMoodPreview();
    assert.equal(panel.hidden, true);
    assert.equal(button['aria-expanded'], 'false');
    assert.equal(meter['aria-valuenow'], '35');
    assert.equal(ctx.displayedMood, fullness.mood(35).src);
    assert.equal(JSON.stringify(state), saved);
});
