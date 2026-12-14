const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function element(tag) {
    return {
        tag, children:[], dataset:{}, attributes:{}, style:{}, hidden:false,
        classList:{add() {}, toggle() {}},
        addEventListener() {},
        append(...children) { this.children.push(...children); },
        appendChild(child) { this.children.push(child); },
        replaceChildren() { this.children = []; },
        querySelector(selector) {
            return this.children.find(child => child.className?.split(' ').includes(selector.slice(1))) || null;
        },
        setAttribute(name, value) { this.attributes[name] = value; }
    };
}

test('spaced cards use the shared settings and apply reverse, pronunciation and category', () => {
    const scrollcards = element('section');
    scrollcards.insertAdjacentHTML = (_, markup) => { scrollcards.settings = markup; };
    const context = vm.createContext({
        document:{createElement:element}, scrollcards,
        spacedRepetitionQueue:[{id:'a', word:'cat', definition:'gato', pronunciation:'gah-toh', category:'noun'}],
        spacedRepetitionSessionTotal:1,
        practiceReverseSides:true, practiceShowPronunciation:true, practiceShowCategory:true,
        practiceTypingEnabled:false, hasProStudyModes:() => true,
        getCategoryColor:() => '#7cb8d0',
        getCategoryTextColor:() => '#84373a',
        updateQuizSpeech() {},
        requestAnimationFrame() {}, fitSpacedRepetitionCard() {},
        normalizeCategory:value => value, renderSpacedProgress() {}
    });
    vm.runInContext(source.slice(source.indexOf('function practiceSettingsMarkup('), source.indexOf('function renderstudyCards(')), context);
    vm.runInContext(source.slice(source.indexOf('function categoryList('), source.indexOf('if (!Array.isArray(languages))')), context);
    vm.runInContext(source.slice(source.indexOf('function renderSpacedRepetitionCard('), source.indexOf('function startSpacedRepetitionSession(')), context);
    context.renderSpacedRepetitionCard();
    const panel = scrollcards.children[0];
    assert.equal(panel.children.find(child => child.tag === 'h2').textContent, 'gato');
    const answer = panel.children.find(child => child.className === 'spaced-answer');
    assert.equal(answer.textContent, 'cat');
    assert.equal(answer.hidden, true);
    const reveal = panel.children.find(child => child.className === 'spaced-reveal-btn');
    assert.equal(reveal.attributes['aria-label'], 'Reveal word');
    const details = panel.children.find(child => child.className === 'practice-card-details');
    assert.equal(details.children[0].textContent, 'gah-toh');
    assert.equal(details.children[1].children[0].textContent, 'noun');
    assert.equal(details.children[1].children[0].style.backgroundColor, '#7cb8d0');
    assert.match(scrollcards.settings, /settingsbutton\.png/);
    assert.match(scrollcards.settings, /data-practice-reverse aria-pressed="true"/);
    assert.match(scrollcards.settings, /data-practice-setting="pronunciation" aria-pressed="true"/);
    assert.match(scrollcards.settings, /data-practice-setting="category" aria-pressed="true"/);
    const mastery = scrollcards.children.find(child => child.dataset.spacedMaster === '');
    assert.equal(mastery.dataset.cardId, 'a');
    assert.equal(mastery.attributes['aria-pressed'], 'false');
    assert.equal(mastery.children[0].src, 'images/shared/pinkstar.png');
});

test('changing spaced settings preserves whether the answer was revealed and keeps settings open', () => {
    for (const hidden of [true, false]) {
        let revealed;
        const panel = {hidden:true};
        const button = element('button');
        const context = vm.createContext({
            scrollcards:{querySelector:selector => selector === '.quiz-panel' ? null : selector === '.spaced-answer' ? {hidden}
                : selector === '.practice-settings-panel' ? panel : button},
            renderSpacedRepetitionCard(value) { revealed = value; },
            renderstudyCards() { assert.fail('must refresh the spaced card'); }
        });
        vm.runInContext(source.slice(source.indexOf('function refreshStudyCardSettings('), source.indexOf('scrollcards.addEventListener("click", (e) => {\n    const settingsBtn')), context);
        context.refreshStudyCardSettings();
        assert.equal(revealed, !hidden);
        assert.equal(panel.hidden, false);
        assert.equal(button.attributes['aria-expanded'], 'true');
    }
});

test('changing settings in regular practice still refreshes its current card', () => {
    let cardId;
    const context = vm.createContext({
        scrollcards:{querySelector:() => null},
        renderstudyCards(id) { cardId = id; },
        renderSpacedRepetitionCard() { assert.fail('must refresh the regular practice card'); }
    });
    vm.runInContext(source.slice(source.indexOf('function refreshStudyCardSettings('), source.indexOf('scrollcards.addEventListener("click", (e) => {\n    const settingsBtn')), context);
    context.refreshStudyCardSettings('regular-card');
    assert.equal(cardId, 'regular-card');
});

test('spaced text shrinks to fit, fits the revealed answer, and grows when space increases', () => {
    function textBox(cssSize, fittingSize, hidden = false) {
        return {
            cssSize, fittingSize, hidden, style:{fontSize:''},
            classList:{contains:() => false}, clientWidth:200, clientHeight:48,
            getBoundingClientRect:() => ({top:100, height:48}),
            get scrollWidth() { return parseFloat(this.style.fontSize) > this.fittingSize ? 240 : 180; },
            get scrollHeight() { return parseFloat(this.style.fontSize) > this.fittingSize ? 60 : 40; }
        };
    }
    const word = textBox(24, 13);
    const answer = textBox(19, 7, true);
    const context = vm.createContext({
        scrollcards:{querySelector:() => ({querySelector:selector => selector === 'h2' ? word : selector === '.spaced-answer' ? answer : null})},
        leafOnRedBoard:{getBoundingClientRect:() => ({width:100, height:30, bottom:90})},
        getComputedStyle:element => ({fontSize:`${element.cssSize}px`})
    });
    vm.runInContext(source.slice(source.indexOf('function fitPracticeText('), source.indexOf('function fitCollectionText(')), context);
    context.fitSpacedRepetitionCard();
    assert.equal(word.style.fontSize, '13px');
    assert.equal(answer.style.fontSize, '');
    answer.hidden = false;
    context.fitSpacedRepetitionCard();
    assert.equal(answer.style.fontSize, '7px');
    assert.ok(answer.scrollWidth <= answer.clientWidth);
    assert.ok(answer.scrollHeight <= answer.clientHeight);
    word.fittingSize = 30;
    answer.fittingSize = 30;
    context.fitSpacedRepetitionCard();
    assert.equal(word.style.fontSize, '24px');
    assert.equal(answer.style.fontSize, '19px');
    word.cssSize = 18;
    context.fitSpacedRepetitionCard();
    assert.equal(word.style.fontSize, '18px');
});

test('spaced words shrink below the leaf without moving the category or answer boundary', () => {
    let leafBottom = 120;
    const word = {
        style:{}, hidden:false, clientWidth:200,
        classList:{contains:() => false},
        get clientHeight() { return parseFloat(this.style.height) || 38; },
        get scrollHeight() { return Math.max(this.clientHeight, Math.ceil(parseFloat(this.style.fontSize) * 2.1)); },
        get scrollWidth() { return 180; },
        getBoundingClientRect() {
            const offset = parseFloat((this.style.transform || '').replace('translateY(', '')) || 0;
            return {top:100 + offset * 2, height:this.clientHeight * 2};
        }
    };
    const context = vm.createContext({
        scrollcards:{querySelector:() => ({querySelector:selector => selector === 'h2' ? word : {hidden:true}})},
        leafOnRedBoard:{getBoundingClientRect:() => ({width:200, height:60, bottom:leafBottom})},
        getComputedStyle:() => ({fontSize:'20px'})
    });
    vm.runInContext(source.slice(source.indexOf('function fitPracticeText('), source.indexOf('function fitCollectionText(')), context);
    context.fitSpacedRepetitionCard();
    const rect = word.getBoundingClientRect();
    assert.equal(rect.top, leafBottom + 8);
    assert.equal(rect.top + rect.height, 176);
    assert.equal(word.style.fontSize, '11px');
    assert.ok(word.scrollHeight <= word.clientHeight);
    leafBottom = 80;
    context.fitSpacedRepetitionCard();
    assert.equal(word.style.height, '');
    assert.equal(word.style.transform, '');
    assert.equal(word.style.fontSize, '18px');
});

for (const preference of ['clock-visible', 'pronunciation', 'category']) {
    test(preference + ' symbol toggle saves both checked and unchecked defaults', () => {
        let handler;
        let saved;
        const ctx = vm.createContext({
            scrollcards:{addEventListener(type, callback) {handler = callback;}},
            practiceShowTimer:true, practiceShowPronunciation:false, practiceShowCategory:false,
            practiceTimer:{setVisible(value) {ctx.visible = value;}, start() {ctx.clockStarted = true;}},
            saveCards() {saved = {timer:ctx.practiceShowTimer, pronunciation:ctx.practiceShowPronunciation, category:ctx.practiceShowCategory};},
            refreshStudyCardSettings() {}
        });
        const start = source.indexOf('scrollcards.addEventListener("click", (event) => {');
        vm.runInContext(source.slice(start, source.indexOf('scrollcards.addEventListener("click", (e) => {', start)), ctx);
        for (const checked of [true, false]) {
            const setting = {dataset:{practiceSetting:preference}, pressed:String(!checked), closest:() => null, getAttribute() {return this.pressed;}, setAttribute(name, value) {this.pressed = value;}};
            handler({target:{closest:() => setting}});
            const key = preference === 'clock-visible' ? 'timer' : preference;
            assert.equal(saved[key], checked);
        }
    });
}
