const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
const start = source.indexOf('scrollcards.addEventListener("click", event => {');
const end = source.indexOf('\nfunction chooseCategory(', start);

for (const scale of [1, 1.8]) {
    for (const showCategory of [false, true]) {
        for (const showPronunciation of [false, true]) {
            if (!showCategory && !showPronunciation) continue;
            test(`quiz header centers a details row below the large word without moving bones (scale ${scale}, category ${showCategory}, pronunciation ${showPronunciation})`, () => {
                const pronunciation = showPronunciation ? {style:{}} : null;
                const category = showCategory ? {style:{}} : null;
                const details = {style:{}, querySelector:selector => selector === '.quiz-card-pronunciation' ? pronunciation : category};
                const choices = {style:{}, getBoundingClientRect:() => ({top:160 * scale})};
                const slot = {
                    offsetHeight:42,
                    getBoundingClientRect:() => ({top:90 * scale, height:42 * scale}),
                    querySelector:() => details,
                    parentElement:{querySelector:() => choices}
                };
                const word = {
                    parentElement:slot, style:{}, clientWidth:200,
                    classList:{contains:() => false},
                    get clientHeight() {return parseFloat(this.style.height) || 42;},
                    get scrollHeight() {return Math.ceil(parseFloat(this.style.fontSize) * 1.05);},
                    get scrollWidth() {return parseFloat(this.style.fontSize) * 8;}
                };
                const ctx = vm.createContext({
                    scrollcards:{querySelector:() => word},
                    getComputedStyle:() => ({fontSize:'24px'})
                });
                vm.runInContext(source.slice(source.indexOf('function fitPracticeText('), source.indexOf('function fitCollectionText(')), ctx);
                ctx.fitQuizWord();
                const wordTop = 90 + parseFloat(word.style.transform.slice(11));
                const wordBottom = wordTop + word.clientHeight;
                assert.equal(word.style.fontSize, '24px');
                const detailsTop = 90 + parseFloat(details.style.top);
                assert.ok(detailsTop >= wordBottom - 1.01);
                assert.ok(Math.abs(detailsTop - 144) < 0.001);
                assert.ok(Math.abs(wordTop - 117) < 0.001);
                assert.ok(detailsTop + 14 <= 158.001);
                if (pronunciation) {
                    assert.equal(pronunciation.style.fontSize, '10px');
                }
                assert.deepEqual(choices.style, {});
                assert.ok(word.scrollHeight <= word.clientHeight);
                assert.ok(word.scrollWidth <= word.clientWidth);
            });
        }
    }
}

test('quiz words fit below the leaf and grow again when clearance is available', () => {
    let leafBottom = 100;
    const word = {
        style:{}, hidden:false, clientWidth:200,
        classList:{contains:() => false},
        get clientHeight() { return parseFloat(this.style.height) || 42; },
        get scrollHeight() { return Math.max(this.clientHeight, Math.ceil(parseFloat(this.style.fontSize) * 2.1)); },
        get scrollWidth() { return 180; },
        getBoundingClientRect() {
            const offset = parseFloat((this.style.transform || '').replace('translateY(', '')) || 0;
            return {top:90 + offset, height:this.clientHeight};
        }
    };
    const context = vm.createContext({
        scrollcards:{querySelector:selector => {
            assert.equal(selector, '.quiz-panel:not(.quiz-results-panel) .quiz-question-slot > h2');
            return word;
        }},
        leafOnRedBoard:{getBoundingClientRect:() => ({width:100, height:40, bottom:leafBottom})},
        getComputedStyle:() => ({fontSize:'20px'})
    });
    vm.runInContext(source.slice(source.indexOf('function fitPracticeText('), source.indexOf('function fitCollectionText(')), context);
    context.fitQuizWord();
    const rect = word.getBoundingClientRect();
    assert.equal(rect.top, leafBottom + 4);
    assert.equal(rect.top + rect.height, 132);
    assert.equal(word.style.fontSize, '13px');
    assert.ok(word.scrollHeight <= word.clientHeight);
    leafBottom = 80;
    context.fitQuizWord();
    assert.equal(word.style.fontSize, '20px');
    assert.equal(word.style.height, '');
    assert.equal(word.style.transform, '');
});

test('Quiz Back and Next preserve answers and do not award a second point', () => {
    const state = { queue:[{word:'one', definition:'uno'}, {word:'two', definition:'dos'}], index:0, score:0, results:[] };
    const correct = { dataset:{correct:'true'}, textContent:'uno', disabled:false, classList:{add() {}} };
    const wrong = { dataset:{correct:'false'}, textContent:'dos', disabled:false, classList:{add() {}} };
    const next = {hidden:true, focus() {}};
    let awards = 0;
    const scrollcards = {
        addEventListener(type, handler) { this.click = handler; },
        querySelectorAll:() => [correct, wrong],
        querySelector:() => next
    };
    const context = vm.createContext({
        scrollcards, quizState:state, practiceReverseSides:false, masteryPlaying:false,
        recordStudyAnswer() { awards++; },
        renderQuizQuestion() {}, updateDog() {}, subtractDog() {}
    });
    vm.runInContext(source.slice(start, end), context);
    const click = (selector, target) => scrollcards.click({target:{closest:query => query === selector ? target : null}});

    click('[data-quiz-answer]', correct);
    assert.equal(state.score, 1);
    assert.equal(awards, 1);
    click('[data-quiz-next]', next);
    assert.equal(state.index, 1);
    click('[data-quiz-back]', {});
    assert.equal(state.index, 0);
    click('[data-quiz-answer]', correct);
    assert.equal(state.score, 1);
    assert.equal(awards, 1);
    click('[data-quiz-next]', next);
    assert.equal(state.index, 1);
    click('[data-quiz-next]', next);
    assert.equal(state.index, 1);
});

test('reversed quiz answers save the definition prompt and correct word', () => {
    const state = {queue:[{word:'one', definition:'uno'}], index:0, score:0, results:[]};
    let handler;
    const answer = {dataset:{correct:'true'}, textContent:'one'};
    const context = vm.createContext({
        quizState:state, practiceReverseSides:true, masteryPlaying:false,
        scrollcards:{
            addEventListener(type, callback) {handler = callback;},
            querySelector:() => ({focus() {}})
        },
        recordStudyAnswer() {}, renderQuizQuestion() {}
    });
    vm.runInContext(source.slice(start, end), context);
    handler({target:{closest:selector => selector === '[data-quiz-answer]' ? answer : null}});
    assert.equal(state.score, 1);
    assert.equal(state.results[0].word, 'uno');
    assert.equal(state.results[0].correctDefinition, 'one');
    assert.equal(state.results[0].selectedDefinition, 'one');
    assert.equal(state.results[0].reversed, true);
});

test('quiz arrows stay visible and reflect whether navigation is available', () => {
    let focusedChoice = null;
    const state = {
        queue:[{word:'one', definition:'uno'}, {word:'two', definition:'dos'}],
        index:0, score:0, results:[], choices:[['uno', 'dos'], ['uno', 'dos']]
    };
    const makeElement = () => ({
        children:[], dataset:{}, style:{}, classList:{add() {}},
        get firstElementChild() { return this.children[0]; },
        focus() { focusedChoice = this; },
        append(...children) { this.children.push(...children); },
        appendChild(child) { this.children.push(child); },
        replaceChildren() { this.children = []; },
        setAttribute() {}
    });
    const scrollcards = {
        children:[], appendChild(child) { this.children.push(child); },
        classList:{contains:name => name === 'quiz-mode'}
    };
    const bubble = {};
    const context = vm.createContext({
        quizState:state, practiceReverseSides:false, scrollcards,
        getCategoryColor:() => '#7cb8d0',
        getCategoryTextColor:() => '#84373a',
        practiceShowPronunciation:true, practiceShowCategory:true, normalizeCategory:value => value,
        dogSpeechBubble:bubble,
        dogphoto:{setAttribute() {}},
        document:{createElement:makeElement},
        studyCardsInCurrentSet:() => state.queue,
        shuffle:items => items
    });
    vm.runInContext(source.slice(source.indexOf('function updateQuizSpeech()'), source.indexOf('function updateDogMoodPreviewLabel()')), context);
    vm.runInContext(source.slice(source.indexOf('function categoryList('), source.indexOf('if (!Array.isArray(languages))')), context);
    vm.runInContext(source.slice(source.indexOf('function renderQuizQuestion()'), source.indexOf('function startQuizSession(')), context);
    const arrows = () => scrollcards.children.at(-1).children.slice(-3, -1);
    const progress = () => scrollcards.children.at(-1).children.at(-1);
    state.queue[0].pronunciation = '/w?n/';
    state.queue[0].category = 'noun';
    context.renderQuizQuestion();
    context.practiceReverseSides = true;
    context.renderQuizQuestion();
    let currentPanel = scrollcards.children.at(-1);
    assert.equal(currentPanel.children[1].children[0].textContent, 'uno');
    assert.deepEqual(currentPanel.children[2].children.map(button => button.textContent), ['one', 'two']);
    assert.deepEqual(currentPanel.children[2].children.map(button => button.dataset.correct), ['true', 'false']);
    assert.equal(currentPanel.children[1].children[1].children[0].children[0].textContent, 'noun');
    context.practiceReverseSides = false;
    context.renderQuizQuestion();
    currentPanel = scrollcards.children.at(-1);
    assert.equal(currentPanel.children[1].children[0].textContent, 'one');
    assert.deepEqual(currentPanel.children[2].children.map(button => button.textContent), ['uno', 'dos']);
    const detailRow = scrollcards.children.at(-1).children[1].children[1];
    assert.equal(detailRow.className, 'quiz-card-details');
    assert.equal(detailRow.children[0].textContent, '/w?n/');
    assert.equal(detailRow.children[1].children[0].textContent, 'noun');
    context.practiceShowPronunciation = false;
    context.renderQuizQuestion();
    assert.equal(scrollcards.children.at(-1).children[1].children[1].children[0].children[0].textContent, 'noun');
    context.practiceShowCategory = false;
    context.renderQuizQuestion();
    assert.equal(scrollcards.children.at(-1).children[1].children.length, 1);
    context.practiceShowPronunciation = true;
    context.practiceShowCategory = true;
    assert.equal(bubble.hidden, true);
    assert.equal(focusedChoice, scrollcards.children.at(-1).children[2].children[0]);
    assert.equal(focusedChoice.dataset.quizAnswer, '');
    const mastery = scrollcards.children.at(-1).children[0];
    assert.equal(mastery.className, 'quiz-master-btn');
    assert.equal(mastery.children[0].src, 'images/shared/pinkstar.png');
    assert.deepEqual(arrows().map(button => button.disabled), [true, true]);
    assert.equal(progress().children[0].textContent, '1 / 2');
    assert.equal(progress().children[2].src, 'images/optionspage/tomato.PNG');
    assert.equal(progress().children[2].style.left, 'clamp(12px, 0%, calc(100% - 12px))');
    state.index = 1;
    context.renderQuizQuestion();
    assert.deepEqual(arrows().map(button => button.disabled), [false, true]);
    state.results[1] = {selectedDefinition:'dos', correct:true};
    context.renderQuizQuestion();
    assert.equal(bubble.hidden, false);
    assert.equal(bubble.textContent, 'Correct!');
    assert.deepEqual(arrows().map(button => button.disabled), [false, false]);
    assert.equal(progress().children[0].textContent, '2 / 2');
    assert.equal(progress().children[1].children[0].style.width, '50%');
    assert.equal(progress().children[2].style.left, 'clamp(12px, 50%, calc(100% - 12px))');
    state.results[0] = {selectedDefinition:'uno', correct:true};
    context.renderQuizQuestion();
    assert.equal(progress().children[2].style.left, 'clamp(12px, 100%, calc(100% - 12px))');
    state.index = 0;
    state.results[0] = {selectedDefinition:'dos', correct:false};
    context.renderQuizQuestion();
    assert.equal(bubble.hidden, false);
    assert.equal(bubble.textContent, 'Not quite...');
    state.index = state.queue.length;
    context.renderQuizQuestion();
    assert.equal(bubble.hidden, true);
});
