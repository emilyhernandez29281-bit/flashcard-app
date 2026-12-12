const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function setup(filter) {
    const ctx = vm.createContext({
        practiceCardFilter:filter, currentLanguage:'lang', currentSet:'set', categoryAliases:{},
        cards:[
            {id:'v1', category:'verb', status:'new'},
            {id:'v2', category:' Verb ', status:'mastered'},
            {id:'adj', category:'adjective', status:'new'},
            {id:'adv', category:'adverb', status:'mastered'},
            {id:'n', category:'noun', status:'new'},
            {id:'other', status:'new'},
            {id:'hidden', category:'verb', hidden:true},
            {id:'outside', category:'verb', setId:'another'},
            {id:'foreign', category:'verb', languageId:'another'}
        ].map(card => ({languageId:'lang', setId:'set', ...card})),
        scrollcards:{innerHTML:''}
    });
    vm.runInContext(source.slice(source.indexOf('function normalizeCategory('), source.indexOf('if (!Array.isArray(languages))')), ctx);
    vm.runInContext(source.slice(source.indexOf('function cardsInCurrentSet()'), source.indexOf('function recordStudyAnswer()')), ctx);
    return ctx;
}

for (const [filter, expected] of Object.entries({
    all:['v1', 'v2', 'adj', 'adv', 'n', 'other'],
    verb:['v1', 'v2'], adjective:['adj'], adverb:['adv'], noun:['n'], other:['other'],
    mastered:['v2', 'adv'], unmastered:['v1', 'adj', 'n', 'other']
})) {
    test(`${filter} selects only matching visible cards in the current set`, () => {
        const ctx = setup(filter);
        assert.deepEqual(Array.from(ctx.studyCardsInCurrentSet(), card => card.id), expected);
        assert.equal(ctx.cardsInCurrentSet().length, 6);
    });
}

test('an empty category shows a useful message', () => {
    const ctx = setup('adjective');
    ctx.cards = ctx.cards.filter(card => card.category !== 'adjective');
    ctx.showNoStudyCards();
    assert.match(ctx.scrollcards.innerHTML, /No cards match this session filter/);
});

test('multi-category cards match each selected category without appearing twice', () => {
    const ctx=setup('noun');
    ctx.cards=[{id:'multi',languageId:'lang',setId:'set',category:JSON.stringify(['noun','verb','adverb']),status:'new'}];
    for(const filter of ['noun','verb','adverb']) {
        ctx.practiceCardFilter=filter;
        assert.deepEqual(Array.from(ctx.studyCardsInCurrentSet(),card=>card.id),['multi']);
    }
    ctx.practiceCardFilter='adjective';
    assert.equal(ctx.studyCardsInCurrentSet().length,0);
});

test('collection category filtering finds any of a card’s categories', () => {
    const ctx=setup('all');
    ctx.cards=[{id:'multi',languageId:'lang',setId:'set',word:'run',definition:'move',category:JSON.stringify(['noun','verb','other'])}];
    Object.assign(ctx,{collectionView:'table',searchBar:{value:''},notesContainer:{classList:{toggle(){}}},
        renderCardsTable(cards){ctx.visible=Array.from(cards,card=>card.id);}});
    vm.runInContext(source.slice(source.indexOf('function renderCards('),source.indexOf('const collectionMonths')),ctx);
    for(const filter of ['noun','verb','other']) {
        ctx.renderCards(filter);
        assert.deepEqual(ctx.visible,['multi']);
    }
    ctx.renderCards('adjective');
    assert.deepEqual(ctx.visible,[]);
});

test('collection unmastered filter excludes mastered, hidden, and other-set cards and respects search', () => {
    const ctx = setup('all');
    Object.assign(ctx, {collectionView:'table', searchBar:{value:''}, notesContainer:{classList:{toggle(){}}},
        renderCardsTable(cards) {ctx.visible = Array.from(cards, card => card.id);}});
    vm.runInContext(source.slice(source.indexOf('function renderCards('), source.indexOf('const collectionMonths')), ctx);
    ctx.renderCards('unmastered');
    assert.deepEqual(ctx.visible, ['v1', 'adj', 'n', 'other']);
    ctx.searchBar.value = 'run';
    ctx.cards[0].word = 'run';
    ctx.renderCards('unmastered');
    assert.deepEqual(ctx.visible, ['v1']);
    ctx.cards[0].status = 'mastered';
    ctx.renderCards('unmastered');
    assert.deepEqual(ctx.visible, []);
});

test('Reveal keeps the category filter on navigation and reshuffling', () => {
    const ctx = setup('verb');
    const rendered = [];
    Object.assign(ctx, {
        masteryPlaying:false, achievementPlaying:false,
        studyQueue:['v1', 'v2'], historyIndex:0,
        practiceHistory:['v1'], practiceHistoryIndex:0,
        shuffle:cards => cards,
        renderstudyCards:id => rendered.push(id), updateDog() {}, subtractDog() {}
    });
    vm.runInContext(source.slice(source.indexOf('function moveToNextValidCard()'), source.indexOf('function updateMeter()')), ctx);
    ctx.moveToNextValidCard();
    ctx.moveToNextValidCard();
    ctx.moveToPreviousValidCard();
    assert.deepEqual(rendered, ['v2', 'v1', 'v2']);
    assert.deepEqual(Array.from(ctx.studyQueue), ['v1', 'v2']);
});
