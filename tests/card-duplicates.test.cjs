const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function element() {
    const classes = new Set();
    return {value:'', classList:{add:name => classes.add(name), remove:name => classes.delete(name), contains:name => classes.has(name)},
        focus() {}, select() {}, setCustomValidity() {}, reportValidity() {}, addEventListener(type, handler) {this[type] = handler;}};
}

function setup(existing = {}) {
    const original = {id:'existing', word:'hrad', definition:'castle', pronunciation:'hrat', sentence:'Vidím hrad.',
        category:JSON.stringify(['noun', 'accusative']), languageId:'czech', setId:'locations', ...existing};
    const ctx = vm.createContext({cards:[original], currentLanguage:'czech', currentSet:'locations', categoryAliases:{},
        showCategoryField:true, showPronunciationField:true, showSentenceField:true,
        cardForm:element(), cardTextInput:element(), cardPronunciationInput:element(), cardSentenceInput:element(), cardCategory:element(),
        errorMessage:element(), successMessage:element(), masterFilter:{value:'all'}, recentlyCreatedCardIds:new Set(),
        canCreateRecord:() => true, crypto:{randomUUID:() => 'new-card'},
        rewardDogFullness() {}, saveAppData() {},
        async persistNewRecord(kind, card) {ctx.cards.push(card); return true;},
        updateCategorySelection() {}, updateCreateCardSubmitState() {}, renderCards() {}, setTimeout() {}
    });
    vm.runInContext(source.slice(source.indexOf('function normalizeCategory('), source.indexOf('if (!Array.isArray(languages))')), ctx);
    vm.runInContext(source.slice(source.indexOf('function parseWordAndDefinition('), source.indexOf('function updateCreateCardSubmitState(')), ctx);
    vm.runInContext(source.slice(source.indexOf('cardForm.addEventListener("submit",async (e)=>{'), source.indexOf('function renderlanguagebtns(')), ctx);
    return {ctx, async submit(changes = {}) {
        const details = {...original, ...changes};
        ctx.cardTextInput.value = `${details.word}=${details.definition}`;
        ctx.cardPronunciationInput.value = details.pronunciation ?? '';
        ctx.cardSentenceInput.value = details.sentence ?? '';
        ctx.cardCategory.value = ctx.categoryValue(details.category);
        await ctx.cardForm.submit({preventDefault() {}});
    }};
}

test('collection shortcut tracks all successful creations and excludes duplicates or failed saves', async () => {
    const {ctx, submit} = setup();
    let nextId = 0;
    ctx.crypto.randomUUID = () => `created-${++nextId}`;
    await submit({word:'one'});
    await submit({word:'one'});
    await submit({word:'two'});
    ctx.persistNewRecord = async () => false;
    await submit({word:'not saved'});
    assert.deepEqual(Array.from(ctx.recentlyCreatedCardIds), ['created-1', 'created-2']);
});

for (const [field, value] of Object.entries({pronunciation:'hra:t', sentence:'To je velký hrad.', category:['noun', 'locative'], definition:'fortress'})) {
    test(`the same word can be created with a different ${field}`, async () => {
        const {ctx, submit} = setup();
        await submit({[field]:value});
        assert.equal(ctx.cards.length, 2);
        assert.equal(ctx.cards[1].word, 'hrad');
        assert.equal(ctx.errorMessage.classList.contains('error-message-hidden'), true);
    });
}

test('identical details are blocked even if the category order or word capitalization differs', async () => {
    const {ctx, submit} = setup();
    await submit({word:' HRAD ', pronunciation:' hrat ', category:['accusative', 'noun', 'noun']});
    assert.equal(ctx.cards.length, 1);
    assert.equal(ctx.errorMessage.classList.contains('error-message-hidden'), false);
    assert.equal(ctx.cardTextInput.value, ' HRAD =castle');
});

test('category comparisons include all selected categories, including those after the third', async () => {
    const categories = ['noun', 'accusative', 'travel', 'place', 'building'];
    const {ctx, submit} = setup({category:JSON.stringify(categories)});
    await submit({category:[...categories].reverse()});
    assert.equal(ctx.cards.length, 1);
    await submit({category:[...categories.slice(0, 4), 'landmark']});
    assert.equal(ctx.cards.length, 2);
});

test('hidden cards and cards in another set or language do not block creation', async () => {
    for (const existing of [{hidden:true}, {setId:'another-set'}, {languageId:'another-language'}]) {
        const {ctx, submit} = setup(existing);
        await submit();
        assert.equal(ctx.cards.length, 2);
    }
});

test('blank legacy fields and hidden optional inputs are compared using their saved values', async () => {
    const {ctx, submit} = setup({pronunciation:undefined, sentence:undefined, category:''});
    ctx.showPronunciationField = ctx.showSentenceField = ctx.showCategoryField = false;
    await submit({pronunciation:'not saved', sentence:'not saved', category:['noun']});
    assert.equal(ctx.cards.length, 1);
});
