const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

class Element {
    constructor(tag = 'div') {
        this.tagName = tag;
        this.children = [];
        this.style = {setProperty() {}};
        this.dataset = {};
        this.attributes = {};
        this.handlers = {};
        this.selectors = new Map();
        this.classes = new Set();
        this.classList = {
            contains: name => this.classes.has(name),
            add: name => this.classes.add(name),
            remove: name => this.classes.delete(name),
            toggle: (name, active) => active ? this.classes.add(name) : this.classes.delete(name)
        };
    }
    get options() {return this.children;}
    get selectedOptions() {return this.options.filter(option => option.selected);}
    get value() {return this.tagName === 'select' ? this.selectedOptions[0]?.value || '' : this.rawValue || '';}
    set value(value) {
        if (this.tagName === 'select') this.options.forEach(option => {option.selected = option.value === value;});
        else this.rawValue = value;
    }
    set innerHTML(value) {this.children = [];}
    append(...children) {this.children.push(...children);}
    appendChild(child) {this.append(child);}
    replaceChildren(...children) {this.children = children;}
    before(child) {this.previous = child;}
    setAttribute(name, value) {this.attributes[name] = value;}
    addEventListener(type, handler) {(this.handlers[type] ||= []).push(handler);}
    dispatchEvent(event) {(this.handlers[event.type] || []).forEach(handler => handler(event));}
    querySelectorAll(selector) {
        return this.children.flatMap(child => [child, ...child.querySelectorAll(selector)])
            .filter(child => selector === 'input' ? child.tagName === 'input' : false);
    }
    querySelector(selector) {
        if (selector === 'input') return this.querySelectorAll(selector)[0];
        if (!this.selectors.has(selector)) this.selectors.set(selector, new Element());
        return this.selectors.get(selector);
    }
    matches(selector) {return selector === 'input[type=checkbox]' && this.tagName === 'input';}
    contains(target) {return target === this || this.children.some(child => child.contains(target));}
    focus() {this.focused = true;}
}

function setup() {
    const select = new Element('select');
    for (const name of ['all', 'mastered', 'unmastered', 'noun', 'verb', 'travel']) {
        const option = new Element('option');
        option.value = name;
        option.textContent = name;
        select.append(option);
    }
    select.value = 'all';
    const ctx = vm.createContext({
        document:{getElementById: () => select, createElement: tag => new Element(tag), addEventListener() {}},
        Event:class {constructor(type) {this.type = type;}}, MutationObserver:class {observe() {}},
        masterFilter:select, goalPopupFilter:new Element('select'), categories:['noun', 'verb', 'travel'],
        getCategoryColor:() => '#ffffff', currentLanguage:'lang', currentSet:'set',
        notesContainer:new Element(), searchBar:{value:''}, highlightedCollectionCardIds:new Set(),
        categoryList:value => Array.isArray(value) ? value : value ? [value] : [],
        fitCollectionCard() {}, renderCategoryBadges() {}, renderCollectionSentence() {},
        collectionEmptyMessage:() => 'No matching cards',
        cards:[
            {id:'both', category:['noun', 'verb'], status:'new'},
            {id:'mastered-both', category:['noun', 'verb', 'travel'], status:'mastered'},
            {id:'noun', category:'noun', status:'new'},
            {id:'verb', category:'verb', status:'new'},
            {id:'hidden', category:['noun', 'verb'], hidden:true},
            {id:'other-set', category:['noun', 'verb'], setId:'other'},
            {id:'other-language', category:['noun', 'verb'], languageId:'other'}
        ].map(card => ({word:card.id, definition:'meaning', languageId:'lang', setId:'set', ...card}))
    });
    vm.runInContext(readFileSync(`${__dirname}/../implementation/collection-filter.js`, 'utf8'), ctx);
    vm.runInContext(source.slice(source.indexOf('function renderCards('), source.indexOf('let collectionCalendarSearchDate')), ctx);
    vm.runInContext(source.slice(source.indexOf('function renderCategoryFilters()'), source.indexOf('async function createCategoryFromPlus()')), ctx);
    ctx.renderCardsTable = cards => {ctx.visible = Array.from(cards, card => card.id);};
    return ctx;
}

function visible(ctx, view) {
    ctx.collectionView = view;
    ctx.renderCards(ctx.masterFilter.value);
    return view === 'table' ? ctx.visible : ctx.notesContainer.children.map(card => card.dataset.id);
}

for (const view of ['grid', 'table']) {
    test(`${view} search ignores accents in words, definitions, and pronunciation`, () => {
        const ctx = setup();
        ctx.cards = [
            {id:'word', word:'Élève', definition:'student'},
            {id:'definition', word:'drink', definition:'café'},
            {id:'pronunciation', word:'hello', pronunciation:'nǐ hǎo'},
            {id:'unaccented', word:'resume'},
            {id:'decomposed', word:'man\u0303ana'}
        ].map(card => ({languageId:'lang', setId:'set', ...card}));
        for (const [query, expected] of [['eleve', 'word'], ['CAFE', 'definition'], ['ni hao', 'pronunciation'], ['résumé', 'unaccented'], ['manana', 'decomposed']]) {
            ctx.searchBar.value = query;
            assert.deepEqual(visible(ctx, view), [expected], query);
        }
        ctx.searchBar.value = 'missing';
        assert.deepEqual(visible(ctx, view), []);
    });

    test(`${view} requires every selected category and mastery status, combined with search and location`, () => {
        const ctx = setup();
        ctx.collectionMasterFilter.setValues(['noun', 'verb']);
        assert.deepEqual(visible(ctx, view), ['both', 'mastered-both']);
        ctx.collectionMasterFilter.setValues(['noun', 'verb', 'unmastered']);
        assert.deepEqual(visible(ctx, view), ['both']);
        ctx.searchBar.value = 'missing';
        assert.deepEqual(visible(ctx, view), []);
        ctx.searchBar.value = '';
        ctx.collectionMasterFilter.setValues(['noun', 'verb', 'travel', 'mastered']);
        assert.deepEqual(visible(ctx, view), ['mastered-both']);
        ctx.collectionMasterFilter.setValues(['mastered', 'unmastered']);
        assert.deepEqual(visible(ctx, view), []);
        ctx.collectionMasterFilter.setValues([]);
        assert.deepEqual(visible(ctx, view), ['both', 'mastered-both', 'noun', 'verb']);
    });
}

test('checkboxes toggle independently, show checked state, stay open, and All clears selections', () => {
    const ctx = setup();
    const control = ctx.masterFilter.previous;
    const button = control.children[1];
    const panel = control.children[2];
    const options = panel.children[1];
    button.dispatchEvent({type:'click'});
    function toggle(value, checked) {
        const checkbox = options.querySelectorAll('input').find(input => input.value === value);
        checkbox.checked = checked;
        options.dispatchEvent({type:'change', target:checkbox});
        return checkbox;
    }
    assert.equal(toggle('noun', true).checked, true);
    assert.equal(toggle('verb', true).checked, true);
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), ['noun', 'verb']);
    assert.equal(button.children[0].textContent, '2 selected');
    assert.equal(panel.hidden, false);
    toggle('noun', false);
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), ['verb']);
    toggle('all', true);
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), []);
    assert.equal(options.querySelectorAll('input').find(input => input.value === 'all').checked, true);
    control.dispatchEvent({type:'keydown', key:'Escape', preventDefault() {}, stopPropagation() {}});
    assert.equal(panel.hidden, true);
    assert.equal(button.focused, true);
});

test('category refresh preserves available selections and drops removed categories', () => {
    const ctx = setup();
    ctx.collectionMasterFilter.setValues(['noun', 'verb', 'mastered']);
    ctx.renderCategoryFilters();
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), ['mastered', 'noun', 'verb']);
    ctx.categories = ['noun', 'travel'];
    ctx.renderCategoryFilters();
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), ['mastered', 'noun']);
    ctx.collectionMasterFilter.setValues(['missing', null]);
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), []);
});

test('clicking option text or the scrollbar does not close the list before selection', () => {
    const ctx = setup();
    const control = ctx.masterFilter.previous;
    const button = control.children[1];
    const panel = control.children[2];
    const options = panel.children[1];
    button.dispatchEvent({type:'click'});
    // Clicking a label first blurs the trigger with no related focus target.
    control.dispatchEvent({type:'focusout', relatedTarget:null});
    assert.equal(panel.hidden, false);
    const noun = options.querySelectorAll('input').find(input => input.value === 'noun');
    noun.checked = true;
    options.dispatchEvent({type:'change', target:noun});
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), ['noun']);
    assert.equal(panel.hidden, false);
    control.dispatchEvent({type:'focusout', relatedTarget:noun});
    assert.equal(panel.hidden, false);
    // Tabbing to another page control still closes the dropdown.
    control.dispatchEvent({type:'focusout', relatedTarget:new Element('button')});
    assert.equal(panel.hidden, true);
});

test('multiple selections survive storage normalization and legacy single selections migrate', async () => {
    const values = new Map();
    const window = {};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), {
        window, localStorage:{getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)}
    });
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('multi-filter-test', false);
    await adapter.save({settings:{masterFilterValue:'noun', masterFilterValues:['noun', 'verb', 'noun', null]}});
    const loaded = await adapter.load();
    assert.deepEqual(Array.from(loaded.settings.masterFilterValues), ['noun', 'verb']);
    const ctx = setup();
    ctx.collectionMasterFilter.setValues(loaded.settings.masterFilterValues);
    assert.deepEqual(Array.from(ctx.collectionMasterFilter.values()), ['noun', 'verb']);
    await adapter.save({settings:{masterFilterValue:'mastered'}});
    assert.deepEqual(Array.from((await adapter.load()).settings.masterFilterValues), ['mastered']);
    await adapter.save({settings:{masterFilterValues:[]}});
    assert.deepEqual(Array.from((await adapter.load()).settings.masterFilterValues), []);
});
