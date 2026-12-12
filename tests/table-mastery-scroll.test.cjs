const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function context(filter) {
    let wrap = { scrollTop: 640, scrollLeft: 120 };
    const notesContainer = {
        scrollTop: 80, scrollLeft: 20,
        classList: { toggle() {} },
        querySelector() { return wrap; },
        set innerHTML(value) {
            wrap = null;
            this.scrollTop = this.scrollLeft = 0;
        }
    };
    const ctx = vm.createContext({
        currentLanguage: 'lang', currentSet: 'set', collectionView: 'table',
        searchBar: { value: '' }, masterFilter: { value: filter }, notesContainer,
        cards: [{ id: 'a', word: 'one', definition: 'uno', languageId: 'lang', setId: 'set', status: 'mastered' }],
        renderCardsTable(cards) {
            ctx.visibleIds = Array.from(cards, card => card.id);
            wrap = { scrollTop: 0, scrollLeft: 0 };
        },
        saveCards() { ctx.savedStatus = ctx.cards[0].status; },
        starButton: { addEventListener(type, handler) { ctx.click = handler; } }
    });
    vm.runInContext(source.slice(source.indexOf('function renderCards('), source.indexOf('const collectionMonths')), ctx);
    const start = source.indexOf('        starButton.addEventListener("click", () => {');
    vm.runInContext(`const card = cards[0];\n${source.slice(start, source.indexOf('\n        const editableFields', start))}`, ctx);
    return ctx;
}

for (const filter of ['all', 'mastered']) {
    test(`unmastering preserves both scroll containers with the ${filter} filter`, () => {
        const ctx = context(filter);
        ctx.click();
        assert.equal(ctx.savedStatus, 'new');
        assert.deepEqual(ctx.visibleIds, filter === 'mastered' ? [] : ['a']);
        assert.equal(ctx.notesContainer.querySelector().scrollTop, 640);
        assert.equal(ctx.notesContainer.querySelector().scrollLeft, 120);
        assert.equal(ctx.notesContainer.scrollTop, 80);
        assert.equal(ctx.notesContainer.scrollLeft, 20);
        ctx.click();
        assert.equal(ctx.savedStatus, 'mastered');
        assert.equal(ctx.notesContainer.querySelector().scrollTop, 640);
    });
}

test('ordinary table renders start at the top', () => {
    const ctx = context('all');
    ctx.renderCards('all');
    assert.equal(ctx.notesContainer.querySelector().scrollTop, 0);
    assert.equal(ctx.notesContainer.querySelector().scrollLeft, 0);
});
