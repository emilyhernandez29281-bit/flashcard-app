const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const helper = readFileSync(`${__dirname}/../implementation/text-card-import.js`, 'utf8');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function setup({limit = Infinity, failAfter = Infinity} = {}) {
    const elements = new Map();
    const get = id => {
        if (!elements.has(id)) elements.set(id, {
            hidden:true, open:false, disabled:false, value:'', files:[], items:[], textContent:'',
            classList:{remove() {}}, focus() {},
            addEventListener(type, handler) {this[type] = handler;},
            replaceChildren() {this.items = [];}, appendChild(item) {this.items.push(item);},
            showModal() {this.open = true;}, close() {this.open = false;}
        });
        return elements.get(id);
    };
    let nextId = 0;
    const ctx = vm.createContext({
        document:{getElementById:get, body:{appendChild() {}}, createElement:() => ({textContent:''})},
        currentSet:'set', currentLanguage:'lang', activeAuthUserId:'owner', sets:[{id:'set', name:'Test set'}],
        cards:[], recentlyCreatedCardIds:new Set(), crypto:{randomUUID:() => `card-${++nextId}`},
        categoryList:value => value ? [value] : [], closeCardSettings() {}, cardSettingsButton:{focus() {}},
        canCreateRecord:() => ctx.cards.length < limit,
        async persistNewRecord(kind, card) {
            if (ctx.cards.length >= failAfter) return false;
            ctx.cards.push(card);
            return true;
        },
        rewardDogFullness() {}, renderCards() {}, async saveAppData() {},
        successMessage:{classList:{remove() {}}}, masterFilter:{value:'all'}
    });
    vm.runInContext(helper, ctx);
    vm.runInContext(source.slice(source.indexOf('function sameFlashcardContent('), source.indexOf('function updateCreateCardSubmitState(')), ctx);
    vm.runInContext(source.slice(source.indexOf('const cardImportDialog ='), source.indexOf('function parseWordAndDefinition(')), ctx);
    return {ctx, get, async choose(text, name = 'cards.txt') {
        get('cardUploadButton').click();
        get('cardImportFile').files = [{name, size:text.length, text:async () => text}];
        await get('cardImportFile').change();
    }};
}

test('text preview handles BOM, blank lines, CRLF, invalid lines, and equals in definitions', () => {
    const {ctx} = setup();
    const result = ctx.TextCardImport.preview('\uFEFFhello=bonjour\r\n\r\ninvalid\r\n=empty\r\nmath=a=b', [], ctx.sameFlashcardContent);
    assert.deepEqual(Array.from(result.pending, card => card.word), ['hello', 'math']);
    assert.equal(result.pending[1].definition, 'a=b');
    assert.deepEqual(Array.from(result.invalidLines), [3, 4]);
});

test('preview skips matching saved cards and duplicates within the file using app duplicate rules', () => {
    const {ctx} = setup();
    const result = ctx.TextCardImport.preview('hello=bonjour\nHELLO=bonjour\nhello=salut', [{word:'hello', definition:'bonjour'}], ctx.sameFlashcardContent);
    assert.equal(result.duplicates, 2);
    assert.equal(result.pending.length, 1);
    assert.equal(result.pending[0].definition, 'salut');
});

test('choosing a file previews safely and saves nothing until Import is clicked', async () => {
    const {ctx, get, choose} = setup();
    await choose('<script>alert(1)</script>=literal text\nhello=bonjour');
    assert.equal(ctx.cards.length, 0);
    assert.equal(get('cardImportPreview').items[0].textContent, '<script>alert(1)</script> = literal text');
    await get('cardImportConfirm').click();
    assert.equal(ctx.cards.length, 2);
    assert.equal(ctx.cards[0].setId, 'set');
    assert.equal(ctx.cards[0].languageId, 'lang');
    assert.equal(ctx.cards[0].status, 'new');
    assert.equal(ctx.recentlyCreatedCardIds.size, 2);
    assert.equal(get('cardImportConfirm').disabled, true);
});

test('account limits stop imports without discarding already saved cards', async () => {
    const {ctx, get, choose} = setup({limit:1});
    await choose('one=un\ntwo=deux');
    await get('cardImportConfirm').click();
    assert.equal(ctx.cards.length, 1);
    assert.match(get('cardImportStatus').textContent, /1 cards have not been added/);
    assert.equal(get('cardImportCancel').disabled, false);
});

test('failed saves retain remaining cards, and retry does not duplicate saved cards', async () => {
    const {ctx, get, choose} = setup({failAfter:1});
    await choose('one=un\ntwo=deux');
    await get('cardImportConfirm').click();
    assert.equal(ctx.cards.length, 1);
    ctx.persistNewRecord = async (kind, card) => {ctx.cards.push(card); return true;};
    await get('cardImportConfirm').click();
    assert.deepEqual(Array.from(ctx.cards, card => card.word), ['one', 'two']);
});

test('invalid file types, large line counts, and changed destinations cannot create cards', async () => {
    const {ctx, get, choose} = setup();
    await choose('one=un', 'cards.csv');
    assert.equal(get('cardImportConfirm').disabled, true);
    await choose('one=un\n'.repeat(1001));
    assert.equal(get('cardImportConfirm').disabled, true);
    await choose('one=un');
    ctx.currentSet = 'different';
    await get('cardImportConfirm').click();
    assert.equal(ctx.cards.length, 0);
});
