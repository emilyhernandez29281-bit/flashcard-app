const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
const poolSource = source.slice(source.indexOf('function cardsInCurrentSet()'), source.indexOf('function showNoStudyCards()'));

test('Spoon retraces the displayed order across a reshuffle, and fork moves forward through it', () => {
    const rendered = [];
    const context = vm.createContext({
        masteryPlaying:false, achievementPlaying:false,
        studyQueue:['a', 'b', 'c'], historyIndex:0,
        practiceHistory:['a'], practiceHistoryIndex:0,
        cards:['a', 'b', 'c'].map(id => ({id, languageId:'lang', setId:'set', status:'new'})),
        currentLanguage:'lang', currentSet:'set',
        shuffle:() => ['c', 'a', 'b'],
        renderstudyCards:id => rendered.push(id),
        updateDog() {}, subtractDog() {}
    });
    vm.runInContext(poolSource, context);
    vm.runInContext(source.slice(source.indexOf('function moveToNextValidCard()'), source.indexOf('function updateMeter()')), context);
    context.moveToNextValidCard();
    context.moveToNextValidCard();
    context.moveToNextValidCard();
    assert.deepEqual(rendered, ['b', 'c', 'a']);
    context.moveToPreviousValidCard();
    context.moveToPreviousValidCard();
    context.moveToPreviousValidCard();
    assert.deepEqual(rendered, ['b', 'c', 'a', 'c', 'b', 'a']);
    context.moveToNextValidCard();
    context.moveToNextValidCard();
    assert.deepEqual(rendered.slice(-2), ['b', 'c']);
    context.masteryPlaying = true;
    context.moveToNextValidCard();
    assert.equal(rendered.length, 8);
});

test('reveal navigation skips mastered words in both directions through history', () => {
    const rendered = [];
    const context = vm.createContext({
        masteryPlaying:false, achievementPlaying:false,
        studyQueue:['a', 'b', 'c'], historyIndex:2,
        practiceHistory:['a', 'b', 'c'], practiceHistoryIndex:2,
        cards:[{id:'a', status:'new'}, {id:'b', status:'mastered'}, {id:'c', status:'new'}],
        renderstudyCards:id => rendered.push(id),
        updateDog() {}, subtractDog() {}
    });
    vm.runInContext(poolSource, context);
    vm.runInContext(source.slice(source.indexOf('function moveToNextValidCard()'), source.indexOf('function updateMeter()')), context);
    context.moveToPreviousValidCard();
    context.moveToNextValidCard();
    assert.deepEqual(rendered, ['a', 'c']);
});

test('revealing an already revealed card does not count progress again', () => {
    let count = 0;
    let hidden = true;
    const definition = {style:{}, classList:{remove(){ hidden = false; }}, getBoundingClientRect:() => ({left:0, top:0, width:10, height:10})};
    const button = {style:{}, getBoundingClientRect:definition.getBoundingClientRect};
    const context = vm.createContext({
        scrollcards:{addEventListener(type, handler){ this.handler = handler; }},
        masteryPlaying:false, achievementPlaying:false,
        revealTypedAnswer:() => true,
        countCurrentPracticeReveal:true, rewardDogFullness() {}, recordSetGoalActivity() {},
        sessionProgress:0, sessionGoalMode:'study', tomatoes:0,
        fitCurrentPracticeCard(){}, saveSession(){ count++; }, updateMeter(){}
    });
    const start = source.indexOf('scrollcards.addEventListener("click",(e)=>{\n    const revealBtn');
    const end = source.indexOf('scrollcards.addEventListener("click", (e) => {', start);
    vm.runInContext(source.slice(start, end), context);
    const event = {target:{closest:selector => selector === '.reveal-btn' ? button : {classList:{contains:() => false}, querySelector:() => hidden ? definition : null}}};
    context.scrollcards.handler(event);
    context.scrollcards.handler(event);
    assert.equal(context.sessionProgress, 1);
    assert.equal(count, 1);
});
