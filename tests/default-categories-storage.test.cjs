const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');

test('default categories persist per set, with duplicates and unavailable categories removed', async () => {
    const values = new Map();
    const window = {};
    const localStorage = {getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), {window, localStorage});
    const storage = new window.FlashcardStorageAdapters.LocalStorageAdapter('defaults', false);
    await storage.save({languages:[{id:'lang', name:'Czech'}],
        sets:['one', 'two'].map(id => ({id, name:id, languageId:'lang'})), cards:[],
        settings:{categoriesBySet:{one:['noun', 'verb'], two:['travel']},
            defaultCategoriesBySet:{one:['Noun', 'noun', 'verb', 'missing', null], two:['travel'], removed:['noun']}}});
    const restored = await storage.load();
    assert.deepEqual(JSON.parse(JSON.stringify(restored.settings.defaultCategoriesBySet)), {one:['noun', 'verb'], two:['travel']});
    await storage.save({...restored, settings:{...restored.settings, defaultCategoriesBySet:{one:[], two:['travel']}}});
    assert.deepEqual(JSON.parse(JSON.stringify((await storage.load()).settings.defaultCategoriesBySet)), {one:[], two:['travel']});
});
