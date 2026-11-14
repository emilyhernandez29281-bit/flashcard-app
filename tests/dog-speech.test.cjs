const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../script.js`, 'utf8');

test('speech follows every daily emotion and returns to happy after studying', () => {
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
    const messages = new Set();
    for (let day = 0; day <= 8; day++) {
        context.setDogMood(day);
        assert.equal(bubble.hidden, false);
        assert.equal(dog['data-speech-side'], day % 2 ? 'left' : 'right');
        assert.ok(bubble.textContent.length > 0);
        assert.ok(dog['aria-label'].includes(bubble.textContent));
        messages.add(bubble.textContent);
        if (day > 0) assert.equal(context.dogHead.src, `upsetdog${day}.png`);
    }
    assert.equal(messages.size, 9);
    const lastMessage = bubble.textContent;
    context.setDogMood(20);
    assert.equal(bubble.textContent, lastMessage);
    assert.equal(dog['data-speech-side'], 'right');
    context.setDogFrame(1);
    assert.match(bubble.textContent, /Happy/);
    assert.equal(dog['data-speech-side'], 'left');
    assert.equal(context.dogHead.src, vm.runInContext('dogFrames[1].head', context));
});
