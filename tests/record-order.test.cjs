const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const {move, connect} = require('../implementation/record-order.js');
const records = ['a', 'b', 'c', 'd'].map(id => ({id, name:id.toUpperCase()}));
const ids = items => Array.from(items, item => item.id);

test('records move earlier or later and swap without changing their IDs or data', () => {
    assert.deepEqual(ids(move(records, 'd', 'a')), ['d', 'a', 'b', 'c']);
    assert.deepEqual(ids(move(records, 'a', 'c', 'after')), ['b', 'c', 'a', 'd']);
    assert.deepEqual(ids(move(records, 'a', 'd', 'swap')), ['d', 'b', 'c', 'a']);
    assert.equal(move(records, 'a', 'missing'), records);
    assert.equal(move(records, 'a', 'a'), records);
    assert.deepEqual(ids(records), ['a', 'b', 'c', 'd']);
    assert.equal(move(records, 'a', 'd', 'swap')[3], records[0]);
});

function dragList() {
    let items = [...records];
    const handlers = {}, messages = [], buttons = [];
    const container = {
        scrollTop:0, addEventListener(type, handler) { handlers[type] = handler; },
        querySelectorAll(selector) { return selector === '.item' ? buttons : []; },
        getBoundingClientRect() { return {top:0, bottom:200}; }, contains() { return false; }
    };
    items.forEach(item => {
        const classes = new Set();
        const button = {
            dataset:{recordId:item.id}, classes,
            classList:{add(...names) { names.forEach(name => classes.add(name)); }, remove(...names) { names.forEach(name => classes.delete(name)); }},
            closest() { return this; }, getBoundingClientRect() { return {top:100, height:50}; },
            focus() { this.focused = true; }, scrollIntoView() { this.scrolled = true; }
        };
        buttons.push(button);
    });
    let starts = 0, ends = 0;
    connect({container, selector:'.item', getRecords:()=>items, commit:next=>{items=next;},
        announce:message=>messages.push(message), onDragStart:()=>starts++, onDragEnd:()=>ends++});
    const event = (index, extra = {}) => ({target:buttons[index], clientY:110,
        dataTransfer:{setData() {}}, preventDefault() { this.prevented = true; }, ...extra});
    return {handlers, buttons, container, messages, event, get items() { return items; }, get ends() { return ends; }};
}

test('dragging inserts before/after, scrolls at the edge, announces and restores focus', () => {
    const list = dragList();
    list.handlers.dragstart(list.event(3));
    list.handlers.dragover(list.event(0, {clientY:190}));
    assert.equal(list.container.scrollTop, 18);
    assert.ok(list.buttons[0].classes.has('record-drop-after'));
    list.handlers.drop(list.event(0));
    assert.deepEqual(ids(list.items), ['d', 'a', 'b', 'c']);
    assert.match(list.messages[0], /D moved to position 1 of 4/);
    assert.ok(list.buttons[3].focused);
    assert.equal(list.ends, 1);
});

test('Shift-drop swaps and canceled/external drags do not move anything', () => {
    const list = dragList();
    list.handlers.drop(list.event(2));
    assert.deepEqual(ids(list.items), ['a', 'b', 'c', 'd']);
    list.handlers.dragstart(list.event(0));
    list.handlers.dragend();
    list.handlers.drop(list.event(3));
    assert.deepEqual(ids(list.items), ['a', 'b', 'c', 'd']);
    list.handlers.dragstart(list.event(0));
    list.handlers.drop(list.event(3, {shiftKey:true}));
    assert.deepEqual(ids(list.items), ['d', 'b', 'c', 'a']);
});

test('Alt-arrow reorders without activating the record and stops at boundaries', () => {
    const list = dragList();
    const event = list.event(1, {altKey:true, key:'ArrowUp'});
    list.handlers.keydown(event);
    assert.ok(event.prevented);
    assert.deepEqual(ids(list.items), ['b', 'a', 'c', 'd']);
    list.handlers.keydown(list.event(1, {altKey:true, key:'ArrowUp'}));
    assert.deepEqual(ids(list.items), ['b', 'a', 'c', 'd']);
});

test('set reordering replaces only the current language slots', () => {
    const source = readFileSync(__dirname + '/../implementation/script.js', 'utf8');
    const context = vm.createContext({currentLanguage:'en', languages:[],
        sets:[{id:'a',languageId:'en'}, {id:'x',languageId:'fr'}, {id:'b',languageId:'en'}],
        renderSets() {}, renderlanguagebtns() {}, saveAppData() { context.saved = true; }
    });
    vm.runInContext(source.slice(source.indexOf('function commitRecordOrder('), source.indexOf('[["language", langoptions')), context);
    context.commitRecordOrder('set', [context.sets[2], context.sets[0]]);
    assert.deepEqual(ids(context.sets), ['b', 'x', 'a']);
    assert.equal(context.sets[1].languageId, 'fr');
    assert.ok(context.saved);
});

test('Delete buttons respond to clicks only, and canceling selection preserves records', () => {
    const source = readFileSync(__dirname + '/../implementation/script.js', 'utf8');
    const button = () => ({handlers:{}, classList:{toggle() {}}, setAttribute() {},
        addEventListener(type, handler) { this.handlers[type] = handler; }});
    const deletelangbtn = button(), deleteSetBtn = button();
    const context = vm.createContext({deletelangbtn, deleteSetBtn, deleteSelectionMode:null,
        langscreen:button(), setsScreen:button(), currentLanguage:'en',
        languages:[{id:'en',name:'English'}], sets:[{id:'a',languageId:'en',name:'A'}]
    });
    vm.runInContext(source.slice(source.indexOf('function setDeleteSelectionMode('), source.indexOf('const namePopup =')), context);
    assert.deepEqual(Object.keys(deletelangbtn.handlers), ['click']);
    assert.deepEqual(Object.keys(deleteSetBtn.handlers), ['click']);
    deletelangbtn.handlers.click();
    assert.equal(context.deleteSelectionMode, 'language');
    deletelangbtn.handlers.click();
    assert.equal(context.deleteSelectionMode, null);
    deleteSetBtn.handlers.click();
    assert.equal(context.deleteSelectionMode, 'set');
    deleteSetBtn.handlers.click();
    assert.equal(context.deleteSelectionMode, null);
    assert.equal(context.languages.length, 1);
    assert.equal(context.sets.length, 1);
});

test('saved ID order survives shuffled storage responses, unknown IDs, and new records', async () => {
    const window = {}, values = new Map();
    vm.runInNewContext(readFileSync(__dirname + '/../implementation/storage.js', 'utf8'), {
        window, localStorage:{getItem:key=>values.get(key)??null, setItem:(key,value)=>values.set(key,value)}
    });
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('record-order-test', false);
    await adapter.save({
        languages:[{id:'en',name:'English'}, {id:'fr',name:'French'}, {id:'de',name:'German'}],
        sets:[{id:'a',languageId:'en',name:'A'}, {id:'b',languageId:'en',name:'B'}, {id:'x',languageId:'fr',name:'X'}],
        cards:[{id:'card',setId:'a',languageId:'en',word:'hello',definition:'hi',status:'mastered'}],
        settings:{languageOrder:['missing', 'fr', 'fr', 'en'], setOrder:['b', 'x', 'a']}
    });
    const loaded = await adapter.load();
    assert.deepEqual(ids(loaded.languages), ['fr', 'en', 'de']);
    assert.deepEqual(ids(loaded.sets), ['b', 'x', 'a']);
    assert.deepEqual(Array.from(loaded.settings.languageOrder), ['fr', 'en', 'de']);
    assert.equal(loaded.cards[0].setId, 'a');
    assert.equal(loaded.cards[0].status, 'mastered');
});
