const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

test('tomatoes switch views when the full vine fits and disable on smaller screens', () => {
    const button = collectionView => ({
        dataset:{ collectionView },
        classList:{ add() {}, remove() {} },
        addEventListener(event, callback) { this[event] = callback; }
    });
    const tomatoes = ['calendar', 'table', 'grid'].map(button);
    const media = { matches:true, addEventListener(event, callback) { this.changed = callback; } };
    const renderedFilters = [];
    let collectionOpen = true;
    const context = vm.createContext({
        gridViewBtn:button(), tableViewBtn:button(), calendarViewBtn:button(),
        collectionView:'grid', collectionCalendarMonth:null, collectionCalendarYear:null,
        masterFilter:{ value:'mastered' }, renderCards:filter => renderedFilters.push(filter),
        window:{ matchMedia:query => {
            assert.equal(query, '(min-width: 1000px) and (min-height: 564px)');
            return media;
        } },
        document:{ querySelectorAll:() => tomatoes, body:{ classList:{ contains:() => collectionOpen } } }
    });
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    vm.runInContext(source.slice(source.indexOf('gridViewBtn.addEventListener("click"'), source.indexOf('let historyIndex=')), context);
    for (const tomato of tomatoes) {
        assert.equal(tomato.disabled, false);
        tomato.click();
        assert.equal(context.collectionView, tomato.dataset.collectionView);
    }
    assert.deepEqual(renderedFilters, ['mastered', 'mastered', 'mastered']);
    assert.equal(context.collectionCalendarMonth, new Date().getMonth());
    assert.equal(context.collectionCalendarYear, new Date().getFullYear());
    media.matches = false;
    media.changed();
    assert.ok(tomatoes.every(tomato => tomato.disabled));
    tomatoes[0].click();
    assert.equal(context.collectionView, 'grid');
    media.matches = true;
    media.changed();
    collectionOpen = false;
    tomatoes[0].click();
    assert.equal(context.collectionView, 'grid');
    assert.equal(renderedFilters.length, 3);
});
