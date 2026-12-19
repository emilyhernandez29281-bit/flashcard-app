const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function element() {
    const classes = new Set();
    const selectors = new Map();
    return {
        value:'', hidden:false, dataset:{}, children:[], style:{setProperty() {}},
        classList:{add:name => classes.add(name), remove:name => classes.delete(name),
            contains:name => classes.has(name), toggle(name, active) {active ? classes.add(name) : classes.delete(name);}},
        addEventListener(type, handler) {this[type] = handler;},
        setAttribute(name, value) {this[name] = value;},
        appendChild(child) {this.children.push(child);},
        querySelector(selector) {
            if (!selectors.has(selector)) selectors.set(selector, element());
            return selectors.get(selector);
        },
        querySelectorAll() {return this.children;},
        focus() {this.focused = true;},
        set innerHTML(value) {this.children = [];}
    };
}

function setup() {
    const ctx = vm.createContext({recentlyCreatedCardIds:new Set(['new-one', 'new-two']),
        highlightedCollectionCardIds:new Set(), currentLanguage:'lang', currentSet:'set',
        cards:['old-one', 'new-one', 'old-two', 'new-two'].map(id => ({id, word:id, definition:'meaning',
            languageId:'lang', setId:'set', status:'new'})),
        categories:[], categoryList:() => [], getCategoryColor:() => '#fff', renderCategoryBadges() {}, fitCollectionCard() {}, renderCollectionSentence() {},
        document:{body:element(), createElement:element}, showMainBoardDog() {}});
    for (const name of ['options', 'mainBoard', 'backbtn3', 'notesContainer', 'backbtn1', 'masterFilter',
        'searchBar', 'collectionViewToggle', 'deletePopup', 'leafOnRedBoard', 'gridViewBtn', 'tableViewBtn',
        'calendarViewBtn', 'dogphoto', 'collection', 'viewCreatedCards', 'userInputscreen', 'backbtn2']) ctx[name] = element();
    ctx.notesContainer.querySelectorAll = () => ctx.notesContainer.children;
    vm.runInContext(source.slice(source.indexOf('function renderCards('), source.indexOf('const collectionMonths')), ctx);
    vm.runInContext(source.slice(source.indexOf('backbtn3.addEventListener("click"'),
        source.indexOf('gridViewBtn.addEventListener("click"')), ctx);
    return ctx;
}

test('creation shortcut opens an unfiltered grid at the top with every newly created card highlighted first', () => {
    const ctx = setup();
    ctx.searchBar.value = 'unrelated search';
    ctx.masterFilter.value = 'mastered';
    ctx.notesContainer.scrollTop = 500;
    ctx.notesContainer.scrollLeft = 100;
    ctx.viewCreatedCards.click();
    assert.equal(ctx.collectionView, 'grid');
    assert.equal(ctx.searchBar.value, '');
    assert.equal(ctx.masterFilter.value, 'all');
    assert.equal(ctx.notesContainer.scrollTop, 0);
    assert.equal(ctx.notesContainer.scrollLeft, 0);
    assert.ok(ctx.userInputscreen.classList.contains('hidden2'));
    assert.deepEqual(ctx.notesContainer.children.map(card => card.dataset.id), ['new-one', 'new-two', 'old-one', 'old-two']);
    assert.deepEqual(ctx.notesContainer.children.map(card => card.classList.contains('newly-created-card')), [true, true, false, false]);
    assert.match(ctx.notesContainer.children[0].querySelector('.note-card-flip')['aria-label'], /Newly created card/);
    assert.deepEqual(Array.from(ctx.cards, card => card.id), ['old-one', 'new-one', 'old-two', 'new-two']);
});

test('highlight survives grid rerenders, then clears on leaving Collection', () => {
    const ctx = setup();
    ctx.viewCreatedCards.click();
    ctx.renderCards('all');
    assert.ok(ctx.notesContainer.children[0].classList.contains('newly-created-card'));
    ctx.backbtn3.click();
    assert.equal(ctx.highlightedCollectionCardIds.size, 0);
    assert.ok(ctx.notesContainer.children.every(card => !card.classList.contains('newly-created-card')));
    ctx.collection.click();
    assert.ok(ctx.notesContainer.children.every(card => !card.classList.contains('newly-created-card')));
    assert.deepEqual(ctx.notesContainer.children.map(card => card.dataset.id), ['old-one', 'new-one', 'old-two', 'new-two']);
});
