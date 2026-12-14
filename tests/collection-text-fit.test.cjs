const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function fixture(wordText, definitionText, width = 108, height = 62) {
    const area = {clientWidth:width, clientHeight:height};
    const text = value => ({style:{}, parentElement:area,
        get clientWidth() {return area.clientWidth;},
        get naturalHeight() {
            const size = parseFloat(this.style.fontSize) || 10;
            const columns = Math.max(1, Math.floor(area.clientWidth / (size * 0.65)));
            return Math.ceil(value.length / columns) * size * 1.2 + 2;
        },
        get clientHeight() {return Math.round(Math.min(this.naturalHeight, parseFloat(this.style.maxHeight) || 30));},
        get scrollHeight() {return Math.round(this.naturalHeight);},
        get scrollWidth() {return Math.max(area.clientWidth, Math.ceil((parseFloat(this.style.fontSize) || 10) * 0.65));}
    });
    const word = text(wordText);
    const definition = text(definitionText);
    const card = {querySelector:selector => ({'.note-card-word':word, '.note-card-definition':definition}[selector] || null)};
    const ctx = vm.createContext({getComputedStyle:() => ({rowGap:'2px'})});
    vm.runInContext(source.slice(source.indexOf('function fitCollectionText('),
        source.indexOf('// Re-measure after the web font swaps in')), ctx);
    return {area, word, definition, fit:() => ctx.fitCollectionCard(card)};
}

for (const [word, definition] of [
    ['a', 'and'],
    ['pneumonoultramicroscopicsilicovolcanoconiosis', 'a lung disease'],
    ['word', 'A longer definition with several lines of explanation that must stay inside the tomato.'],
    ['A very long multiword phrase that needs to wrap safely', 'A second long explanation that also needs several lines to fit.']
]) {
    test(`word stays larger and both texts fit on desktop and compact tomatoes: ${word}`, () => {
        for (const [width, height] of [[108,62], [87,49]]) {
            const f = fixture(word, definition, width, height);
            f.fit();
            assert.ok(parseFloat(f.word.style.fontSize) > parseFloat(f.definition.style.fontSize));
            for (const text of [f.word, f.definition]) {
                assert.ok(text.scrollHeight <= text.clientHeight);
                assert.ok(text.scrollWidth <= text.clientWidth);
            }
            assert.ok(f.word.naturalHeight + f.definition.naturalHeight + 2 <= height + 1);
        }
    });
}

test('text can grow again when the available tomato space increases', () => {
    const f = fixture('A fairly long phrase', 'A definition', 87, 49);
    f.fit();
    const compactSize = parseFloat(f.word.style.fontSize);
    f.area.clientWidth = 108;
    f.area.clientHeight = 62;
    f.fit();
    assert.ok(parseFloat(f.word.style.fontSize) > compactSize);
    assert.ok(parseFloat(f.word.style.fontSize) > parseFloat(f.definition.style.fontSize));
});

test('category badges fit their bounded area on regular and compact cards', () => {
    for (const cardWidth of [170, 130]) {
        const badges = {
            style:{}, clientWidth:cardWidth * .58, clientHeight:cardWidth * .17,
            get scrollWidth() { return this.clientWidth; },
            get scrollHeight() {
                const size = parseFloat(this.style.fontSize) || 10;
                let rows = 1, rowWidth = 0;
                for (const label of ['singular', 'inanimate', 'acc']) {
                    const width = (label.length * .65 + .9) * size;
                    if (rowWidth && rowWidth + width > this.clientWidth) { rows++; rowWidth = 0; }
                    rowWidth += width + size * .2;
                }
                return rows * size * 1.4 + (rows - 1) * size * .2;
            }
        };
        const card = {querySelector:selector => selector === '.filter-select.category-badges' ? badges : null};
        const ctx = vm.createContext({});
        vm.runInContext(source.slice(source.indexOf('function fitCollectionText('),
            source.indexOf('// Re-measure after the web font swaps in')), ctx);
        ctx.fitCollectionCard(card);
        assert.ok(badges.scrollHeight <= badges.clientHeight);
        assert.ok(parseFloat(badges.style.fontSize) > 4);
    }
});
