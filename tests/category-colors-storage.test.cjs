const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');

test('category colors persist independently per set and invalid colors are discarded', async () => {
    const values = new Map();
    const window = {};
    const localStorage = {getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), {window, localStorage});
    const storage = new window.FlashcardStorageAdapters.LocalStorageAdapter('colors', false);
    await storage.save({languages:[{id:'lang', name:'Czech'}],
        sets:['one', 'two'].map(id => ({id, name:id, languageId:'lang'})), cards:[],
        settings:{categoriesBySet:{one:['travel'], two:['travel']},
            categoryColorsBySet:{one:{travel:'#7CB8D0', invalid:'url(example.com)', empty:null}, two:{travel:'#ffaa77'}, missing:{travel:'#123456'}}}});
    const colors = JSON.parse(JSON.stringify((await storage.load()).settings.categoryColorsBySet));
    assert.deepEqual(colors, {one:{travel:'#7cb8d0'}, two:{travel:'#ffaa77'}});
    await storage.save({languages:[{id:'lang', name:'Czech'}], sets:[{id:'one', name:'one', languageId:'lang'}], settings:{}});
    assert.deepEqual(JSON.parse(JSON.stringify((await storage.load()).settings.categoryColorsBySet)), {one:{}});
});
