const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

test('note visibility hides and restores fields without clearing their draft text', () => {
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const field = value => ({value, hidden:false, checked:false, classList:{toggle() {}}});
    const ctx = vm.createContext({
        showPronunciationField:false, showSentenceField:false, showCategoryField:true,
        showPronunciationSetting:field(''), showSentenceSetting:field(''), showCategorySetting:field(''),
        cardForm:{classList:{toggle() {}}}, cardPronunciationInput:field('bon-zhoor'),
        cardSentenceInput:field('Bonjour, mon ami.'), categoryButtonsContainer:field(''),
        cardCategory:field(''), categoryButtons:[], updateCategorySelection() {}
    });
    vm.runInContext(source.slice(source.indexOf('function applyCardFieldSettings('), source.indexOf('function closeCardSettings(')), ctx);
    ctx.applyCardFieldSettings();
    assert.equal(ctx.cardPronunciationInput.hidden, true);
    assert.equal(ctx.cardSentenceInput.hidden, true);
    ctx.showPronunciationField = ctx.showSentenceField = true;
    ctx.applyCardFieldSettings();
    assert.equal(ctx.cardPronunciationInput.hidden, false);
    assert.equal(ctx.cardSentenceInput.hidden, false);
    assert.equal(ctx.cardPronunciationInput.value, 'bon-zhoor');
    assert.equal(ctx.cardSentenceInput.value, 'Bonjour, mon ami.');
});

test('reopening card creation preserves every combination of visible fields', () => {
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const handler = source.slice(source.indexOf('createcard.addEventListener("click"'), source.indexOf('backbtn0.addEventListener("click"'));
    for (let combination = 0; combination < 8; combination++) {
        let open;
        const expected = [1, 2, 4].map(bit => Boolean(combination & bit));
        const element = () => ({ classList: { add() {}, remove() {} } });
        const applied = [];
        const context = vm.createContext({
            createcard: { addEventListener(event, callback) { open = callback; } },
            recentlyCreatedCardIds:new Set(), successMessage:element(),
            showPronunciationField: expected[0],
            showSentenceField: expected[1],
            showCategoryField: expected[2],
            applyCardFieldSettings() {
                applied.push([context.showPronunciationField, context.showSentenceField, context.showCategoryField]);
            },
            closeCardSettings() {},
            options: element(), userInputscreen: element(), backbtn2: element(), backbtn1: element()
        });
        vm.runInContext(handler, context);
        open();
        open();
        assert.deepEqual(applied, [expected, expected]);
    }
});

test('Enter moves from each card field into categories without selecting a category', () => {
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    const handlers = source.slice(source.indexOf('cardTextInput.addEventListener("keydown"'), source.indexOf('cardTextInput.addEventListener("input"'));
    for (const field of ['cardTextInput', 'cardPronunciationInput', 'cardSentenceInput']) {
        for (const initialCategory of ['', 'verb']) {
            let focused;
            let submitted = 0;
            let selections = 0;
            const input = () => ({addEventListener(type, handler) {this[type] = handler;}});
            const context = vm.createContext({
                cardTextInput:input(), cardPronunciationInput:input(), cardSentenceInput:input(),
                showPronunciationField:false, showSentenceField:false, showCategoryField:true,
                cardCategory:{value:initialCategory},
                categoryButtons:['noun', 'verb'].map(category => ({dataset:{category}, focus(){focused = category;}})),
                categoryList:value => value ? [value] : [],
                chooseCategory(){selections++;},
                cardForm:{requestSubmit(){submitted++;}}
            });
            vm.runInContext(handlers, context);
            let prevented = false;
            context[field].keydown({key:'Enter', preventDefault(){prevented = true;}});
            assert.equal(prevented, true);
            assert.equal(focused, initialCategory || 'noun');
            assert.equal(context.cardCategory.value, initialCategory);
            assert.equal(selections, 0);
            assert.equal(submitted, 0);
        }
    }
});
