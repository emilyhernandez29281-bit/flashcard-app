const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('practice poses retain their friendly speech without the removed days-away moods', () => {
    const bubble = {};
    const dog = { style:{ setProperty() {} }, setAttribute(name, value) { this[name] = value; } };
    const context = vm.createContext({
        document:{ getElementById:() => bubble },
        dogphoto:dog, dogHead:{}, dogLegs:{}, currentDogIndex:0,
        scrollcards:{classList:{contains:() => false}}
    });
    vm.runInContext(source.slice(source.indexOf('const dogFrames = ['),
        source.indexOf('const MILLISECONDS_PER_DAY')), context);
    vm.runInContext(source.slice(source.indexOf('function setDogFrame(index)'),
        source.indexOf('function updateDogMoodPreviewLabel()')), context);
    for (let index = 0; index < 7; index++) {
        context.setDogFrame(index);
        assert.equal(bubble.hidden, false);
        assert.equal(dog['data-speech-side'], index % 2 ? 'left' : 'right');
        assert.ok(bubble.textContent.length > 0);
        assert.ok(dog['aria-label'].includes(bubble.textContent));
        assert.equal(context.dogHead.src, vm.runInContext(`dogFrames[${index}].head`, context));
        assert.doesNotMatch(bubble.textContent, /miss|hungry|lonely|days away/i);
    }
    assert.equal(context.setDogMood, undefined);
    context.setDogFrame(1);
    assert.match(bubble.textContent, /Happy/);
    assert.equal(dog['data-speech-side'], 'left');
    assert.equal(context.dogHead.src, vm.runInContext('dogFrames[1].head', context));
});
