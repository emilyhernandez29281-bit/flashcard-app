const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function element() {
    return {
        children:[], attributes:{}, dataset:{}, listeners:{}, value:'',
        classList:{add() {}},
        setAttribute(key, value) { this.attributes[key] = value; },
        append(...children) { this.children.push(...children); },
        addEventListener(type, callback) { this.listeners[type] = callback; },
        focus() { this.focused = true; this.listeners.focus?.(); },
        click() { if (!this.disabled) this.listeners.click?.(); },
        querySelector(selector) {
            const children = this.children.flatMap(child => [child, ...child.children]);
            return children.find(child => child.className?.split(' ').includes(selector.slice(1)));
        }
    };
}

function setup(pro = true, reverse = false) {
    const container = element();
    const bubble = {};
    const dog = element();
    const timers = [];
    const advances = [];
    container.isConnected = true;
    const context = vm.createContext({
        practiceTypingEnabled:true, practiceReverseSides:reverse,
        practiceShowPronunciation:false, practiceShowCategory:false,
        hasProStudyModes:() => pro,
        document:{createElement:element},
        dogSpeechBubble:bubble, dogphoto:dog,
        scrollcards:{classList:{contains:() => false}, querySelector:() => container},
        setTimeout(callback, delay) { timers.push({callback, delay}); },
        moveToNextValidCard() { advances.push('next'); }
    });
    vm.runInContext(source.slice(source.indexOf('function updateQuizSpeech()'), source.indexOf('function updateDogMoodPreviewLabel()')), context);
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function renderstudyCards(')), context);
    const reveal = element();
    reveal.click = () => { if (!reveal.disabled) context.revealTypedAnswer(container); };
    container.querySelector = selector => selector.includes('.reveal-btn') ? reveal
        : container.children.flatMap(child => [child, ...child.children]).find(child => `.${child.className}` === selector);
    context.addTypingPractice(container, {word:'cat', definition:'gato'});
    return {context, container, reveal, input:container.children[0]?.children[0], assessment:container.children[0]?.children[2], bubble, dog, timers, advances};
}

test('typing is Pro-only in both the settings and card content', () => {
    const free = setup(false);
    assert.doesNotMatch(free.context.practiceSettingsMarkup(), /data-practice-setting="typing"/);
    assert.equal(free.container.children.length, 0);
    const pro = setup();
    assert.match(pro.context.practiceSettingsMarkup(), /data-practice-setting="typing" aria-pressed="true"/);
    assert.equal(pro.input.attributes['aria-label'], 'Type the definition');
    assert.equal(pro.input.dataset.expectedAnswer, 'gato');
    pro.context.practiceTypingEnabled = false;
    const another = element();
    pro.context.addTypingPractice(another, {word:'cat', definition:'gato'});
    assert.equal(another.children.length, 0);
});

test('reverse asks for the word instead of the definition', () => {
    const {input} = setup(true, true);
    assert.equal(input.attributes['aria-label'], 'Type the word');
    assert.equal(input.dataset.expectedAnswer, 'cat');
});

test('blank answers cannot reveal; Enter reveals a nonblank answer and self-assessment choices', () => {
    const {context, container, reveal, input, assessment} = setup();
    assert.equal(reveal.disabled, true);
    assert.equal(assessment.hidden, true);
    input.value = '   ';
    input.listeners.input();
    assert.equal(reveal.disabled, true);
    assert.equal(context.revealTypedAnswer(container), false);
    assert.equal(input.focused, true);
    input.value = ' GATO  ';
    input.listeners.input();
    assert.equal(reveal.disabled, false);
    let prevented = false;
    input.listeners.keydown({key:'Enter', preventDefault() { prevented = true; }});
    assert.equal(prevented, true);
    assert.equal(input.readOnly, true);
    assert.equal(assessment.hidden, false);
    assert.equal(container.dataset.typingResult, undefined);
});

test('the user chooses right or wrong and gets the matching quiz speech bubble', () => {
    for (const correct of [true, false]) {
    const {context, container, input, assessment, bubble, dog} = setup();
    const [right, wrong] = assessment.children;
    right.listeners.click();
    assert.equal(container.dataset.typingResult, undefined);
    input.value = 'perro';
    assert.equal(context.revealTypedAnswer(container), true);
    const selected = correct ? right : wrong;
    selected.listeners.click();
    assert.equal(container.dataset.typingResult, correct ? 'correct' : 'incorrect');
    assert.equal(bubble.textContent, correct ? 'Correct!' : 'Not quite...');
    assert.equal(bubble.hidden, false);
    assert.equal(dog.attributes['data-quiz-feedback'], correct ? 'correct' : 'incorrect');
    assert.equal(selected.attributes['aria-pressed'], 'true');
    delete container.dataset.typingResult;
    context.updateQuizSpeech();
    assert.equal(bubble.hidden, true);
    assert.equal(bubble.textContent, '');
    }
});

test('self-assessment briefly shows feedback then advances once', () => {
    const {context, container, input, assessment, timers, advances} = setup();
    input.value = 'gato';
    context.revealTypedAnswer(container);
    const [right, wrong] = assessment.children;
    right.listeners.click();
    right.listeners.click();
    wrong.listeners.click();
    assert.equal(timers.length, 1);
    assert.equal(timers[0].delay, 600);
    assert.equal(right.disabled, true);
    assert.equal(wrong.disabled, true);
    assert.equal(advances.length, 0);
    timers[0].callback();
    assert.deepEqual(advances, ['next']);
});

test('submitting highlights green; Enter confirms it or Right Arrow selects red first', () => {
    for (const selectRed of [false, true]) {
        const {input, assessment, timers, bubble} = setup();
        const [green, red] = assessment.children;
        const key = value => ({key:value, preventDefault() {}, stopPropagation() {}});
        input.value = 'gato';
        input.listeners.input();
        input.listeners.keydown(key('Enter'));
        assert.equal(green.focused, true);
        assert.equal(green.dataset.selected, 'true');
        assert.equal(green.attributes['aria-pressed'], 'false');
        assert.equal(timers.length, 0);
        if (selectRed) {
            green.listeners.keydown(key('ArrowRight'));
            assert.equal(red.focused, true);
            assert.equal(red.dataset.selected, 'true');
            assert.equal(green.dataset.selected, 'false');
            red.listeners.keydown(key('ArrowLeft'));
            assert.equal(green.dataset.selected, 'true');
            green.listeners.keydown(key('ArrowRight'));
        }
        const selected = selectRed ? red : green;
        selected.listeners.keydown({...key('Enter'),repeat:true});
        assert.equal(timers.length, 0);
        selected.listeners.keydown(key('Enter'));
        assert.equal(timers.length, 1);
        assert.equal(bubble.textContent, selectRed ? 'Not quite...' : 'Correct!');
    }
});

test('answer comparison highlights the suggested result without confirming, and allows an override', () => {
    for (const [typed, expected, matches] of [
        [' GATO ', 'gato', true],
        ['buenos   días', 'Buenos días', true],
        ['cafe\u0301', 'café', true],
        ['perro', 'gato', false],
        ['cafe', 'café', false]
    ]) {
        const {context, container, input, assessment, timers, bubble} = setup();
        input.value = typed;
        input.dataset.expectedAnswer = expected;
        context.revealTypedAnswer(container);
        const [green, red] = assessment.children;
        const suggested = matches ? green : red;
        assert.equal(suggested.dataset.selected, 'true');
        assert.equal(suggested.focused, true);
        assert.equal(container.dataset.typingResult, undefined);
        assert.equal(timers.length, 0);
        suggested.listeners.keydown({key:matches ? 'ArrowRight' : 'ArrowLeft', preventDefault() {}, stopPropagation() {}});
        const override = matches ? red : green;
        assert.equal(override.dataset.selected, 'true');
        override.listeners.keydown({key:'Enter', preventDefault() {}, stopPropagation() {}});
        assert.equal(bubble.textContent, matches ? 'Not quite...' : 'Correct!');
        assert.equal(timers.length, 1);
    }
});

test('a pending answer cannot advance after leaving or replacing its card', () => {
    for (const change of ['detach', 'replace', 'leave']) {
        const {context, container, input, assessment, timers, advances} = setup();
        input.value = 'gato';
        context.revealTypedAnswer(container);
        assessment.children[0].listeners.click();
        if (change === 'detach') container.isConnected = false;
        if (change === 'replace') context.scrollcards.querySelector = () => ({});
        if (change === 'leave') context.scrollcards.classList.contains = name => name === 'scroll-cards';
        timers[0].callback();
        assert.deepEqual(advances, []);
    }
});

test('spaced typing advances through Good or Again so the existing scheduler saves the review', () => {
    for (const correct of [true, false]) {
        const {context, container, input, assessment, timers, advances} = setup();
        const ratings = [];
        context.scrollcards.classList.contains = name => name === 'spaced-repetition-mode';
        const query = container.querySelector;
        container.querySelector = selector => selector.startsWith('[data-spaced-rating=')
            ? {click() { ratings.push(selector); }} : query(selector);
        input.value = 'gato';
        context.revealTypedAnswer(container);
        assessment.children[correct ? 0 : 1].listeners.click();
        assert.deepEqual(ratings, []);
        timers[0].callback();
        assert.deepEqual(ratings, [`[data-spaced-rating="${correct ? 'good' : 'again'}"]`]);
        assert.deepEqual(advances, []);
    }
});

test('typing symbol toggle saves its preference and rejects free-account changes', () => {
    for (const pro of [true, false]) {
        let handler;
        let saved = 0;
        let refreshed = 0;
        const ctx = vm.createContext({
            practiceTypingEnabled:false, hasProStudyModes:() => pro,
            scrollcards:{
                addEventListener(type, callback) { handler = callback; },
                classList:{contains:() => false},
                querySelector:() => null
            },
            saveCards() { saved++; }, refreshStudyCardSettings() { refreshed++; }
        });
        const start = source.indexOf('scrollcards.addEventListener("click", (event) => {');
        vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
        for (const checked of [true, false]) {
            const setting = {pressed:String(!checked), dataset:{practiceSetting:'typing'}, closest:() => null, getAttribute() {return this.pressed;}, setAttribute(name, value) {this.pressed = value;}};
            handler({target:{closest:() => setting}});
            assert.equal(ctx.practiceTypingEnabled, pro && checked);
        }
        assert.equal(saved, pro ? 2 : 0);
        assert.equal(refreshed, pro ? 2 : 0);
    }
});

test('a lone category has equal gaps to the prompt and typing box at the board scale', () => {
    let promptBottom = 50;
    const details = {
        style:{}, offsetHeight:10,
        querySelector:() => ({offsetHeight:6, getBoundingClientRect:() => ({top:84, height:12})}),
        getBoundingClientRect:() => ({top:78, height:20})
    };
    const panel = {
        classList:{contains:() => true},
        querySelector:selector => selector.includes('data-detail-count="1"') ? details
            : selector === '.practice-typing-row' ? {getBoundingClientRect:() => ({top:110})}
            : {offsetHeight:32, getBoundingClientRect:() => ({bottom:promptBottom, height:64})}
    };
    const ctx = vm.createContext({getStudyPromptInkBottom:() => promptBottom});
    vm.runInContext(source.slice(source.indexOf('function centerTypingCategory('), source.indexOf('function fitCurrentPracticeCard(')), ctx);
    ctx.centerTypingCategory(panel);
    assert.equal(details.style.transform, 'translateY(-5px)');
    assert.equal(84 - 5 * 2 - promptBottom, 110 - (84 + 12 - 5 * 2));
    ctx.centerTypingCategory(panel);
    assert.equal(details.style.transform, 'translateY(-5px)');
    promptBottom = 70;
    ctx.centerTypingCategory(panel);
    assert.equal(details.style.transform, 'translateY(0px)');
});

test('prompt ink measurement excludes empty font descent and respects descenders and scaling', () => {
    let inkDescent = 0;
    const ctx = vm.createContext({
        getComputedStyle:() => ({fontStyle:'normal',fontWeight:'700',fontSize:'24px',fontFamily:'Pixelify Sans'}),
        document:{
            createRange:() => ({selectNodeContents() {}, getClientRects:() => [{top:30,bottom:90}]}),
            createElement:() => ({getContext:() => ({measureText:() => ({fontBoundingBoxAscent:20,actualBoundingBoxDescent:inkDescent})})})
        }
    });
    vm.runInContext(source.slice(source.indexOf('function getStudyPromptInkBottom('), source.indexOf('function centerTypingCategory(')),ctx);
    const word = {textContent:'cat', offsetHeight:32,getBoundingClientRect:() => ({height:64,bottom:100})};
    assert.equal(ctx.getStudyPromptInkBottom(word),70);
    inkDescent = 4;
    assert.equal(ctx.getStudyPromptInkBottom(word),78);
});

test('pronunciation and revealed answers stay midway between their visible neighbours after wrapping and resizing', () => {
    const word = {offsetHeight:32,getBoundingClientRect:() => ({height:64})};
    const pronunciation = {style:{}};
    const answer = {style:{}};
    let progressTop = 240;
    let pronunciationInk = {top:82,bottom:92};
    let answerInk = {top:151,bottom:171};
    const progress = {getBoundingClientRect:() => ({top:progressTop,height:12})};
    const elements = {
        h2:word,
        '.practice-typing-row':{getBoundingClientRect:() => ({bottom:140})},
        '.practice-card-pronunciation':pronunciation,
        '.practice-card-category':{getBoundingClientRect:() => ({top:110})},
        '#hiddef:not(.hidden-definition), .spaced-answer:not([hidden])':answer
    };
    const panel = {classList:{contains:() => true},querySelector:selector => elements[selector]};
    const ctx = vm.createContext({
        document:{getElementById:() => progress},
        getComputedStyle:element => ({fontSize:element === answer ? '15px' : '10px'}),
        fitPracticeText() {},getStudyPromptInkBottom:() => 50,
        getStudyTextInkBounds:element => element === pronunciation ? pronunciationInk : answerInk
    });
    vm.runInContext(source.slice(source.indexOf('function centerTypingText('),source.indexOf('function fitCurrentPracticeCard(')),ctx);
    ctx.centerTypingText(panel);
    assert.equal(pronunciation.style.transform,'translateY(-3.5px)');
    assert.equal(answer.style.transform,'translateY(14.5px)');
    assert.equal((82 - 3.5 * 2) - 50,110 - (92 - 3.5 * 2));
    assert.equal((151 + 14.5 * 2) - 140,240 - (171 + 14.5 * 2));
    ctx.centerTypingText(panel);
    assert.equal(answer.style.transform,'translateY(14.5px)');
    progressTop = 280;
    pronunciationInk = {top:76,bottom:102};
    answerInk = {top:145,bottom:185};
    ctx.centerTypingText(panel);
    assert.equal(pronunciation.style.transform,'translateY(-4.5px)');
    assert.equal(answer.style.transform,'translateY(22.5px)');
});

test('pronunciation alone is centered between prompt ink and typing box at different scales', () => {
    for (const scale of [1, 2]) {
        for (const promptBottom of [45, 62]) {
            const pronunciation = {style:{}};
            const rowTop = 110;
            const ink = {top:75 * scale, bottom:85 * scale};
            const elements = {
                h2:{offsetHeight:32, getBoundingClientRect:() => ({height:32 * scale})},
                '.practice-typing-row':{getBoundingClientRect:() => ({top:rowTop * scale})},
                '.practice-card-pronunciation':pronunciation
            };
            const panel = {classList:{contains:() => true}, querySelector:selector => elements[selector]};
            const ctx = vm.createContext({
                getComputedStyle:() => ({fontSize:'10px'}), fitPracticeText() {},
                getStudyPromptInkBottom:() => promptBottom * scale,
                getStudyTextInkBounds:() => ink
            });
            vm.runInContext(source.slice(source.indexOf('function centerTypingText('), source.indexOf('function fitCurrentPracticeCard(')), ctx);
            for (let repeat = 0; repeat < 2; repeat++) {
                ctx.centerTypingText(panel);
                const offset = parseFloat(pronunciation.style.transform.slice(11)) * scale;
                assert.equal(ink.top + offset - promptBottom * scale, rowTop * scale - ink.bottom - offset);
            }
        }
    }
});

test('multi-line text measurements use the first and last visible lines', () => {
    const ctx = vm.createContext({
        getComputedStyle:() => ({fontStyle:'normal',fontWeight:'400',fontSize:'15px',fontFamily:'Pixelify Sans'}),
        document:{
            createRange:() => ({selectNodeContents() {},getClientRects:() => [{top:30,bottom:70},{top:70,bottom:110}]}),
            createElement:() => ({getContext:() => ({measureText:() => ({fontBoundingBoxAscent:20,actualBoundingBoxAscent:14,actualBoundingBoxDescent:4})})})
        }
    });
    vm.runInContext(source.slice(source.indexOf('function getStudyTextInkBounds('),source.indexOf('function centerTypingCategory(')),ctx);
    const bounds = ctx.getStudyTextInkBounds({textContent:'two lines'},2);
    assert.equal(bounds.top,42);
    assert.equal(bounds.bottom,118);
});
