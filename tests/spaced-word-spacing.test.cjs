const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('wrapped spaced review words leave a gap above Reveal at different board scales', () => {
    for (const scale of [1, 0.75, 1.5]) {
        let imageTop = 35;
        const word = {
            style:{}, hidden:false, clientWidth:200,
            classList:{contains:() => false},
            get clientHeight() { return this.style.height ? parseFloat(this.style.height) : 48; },
            get scrollHeight() { return Math.ceil(parseFloat(this.style.fontSize) * 2.1); },
            get scrollWidth() { return 180; },
            getBoundingClientRect() { return {top:20 * scale, height:this.clientHeight * scale}; }
        };
        const reveal = {
            hidden:false,
            querySelector:() => ({getBoundingClientRect:() => ({top:imageTop * scale, height:100 * scale})})
        };
        const panel = {querySelector:selector => ({h2:word, '.spaced-reveal-btn':reveal}[selector] || null)};
        const context = vm.createContext({
            scrollcards:{querySelector:() => panel},
            leafOnRedBoard:{getBoundingClientRect:() => ({width:0, height:0})},
            getComputedStyle:() => ({fontSize:'20px'})
        });
        vm.runInContext(source.slice(source.indexOf('function fitPracticeText('), source.indexOf('function fitCollectionText(')), context);
        context.fitSpacedRepetitionCard();
        const boneTop = (imageTop + 100 * 798 / 3000) * scale;
        assert.ok(boneTop - (20 + word.clientHeight) * scale >= 8 * scale);
        assert.ok(word.scrollHeight <= word.clientHeight);
        assert.ok(parseFloat(word.style.fontSize) < 20);
        // Refitting restores room when the button moves lower or is hidden.
        imageTop = 80;
        context.fitSpacedRepetitionCard();
        assert.equal(word.style.fontSize, '20px');
        reveal.hidden = true;
        context.fitSpacedRepetitionCard();
        assert.equal(word.style.height, '');
        assert.equal(word.style.fontSize, '20px');
    }
});
