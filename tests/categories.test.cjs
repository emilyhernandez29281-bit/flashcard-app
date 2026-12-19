const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const api = require('../implementation/categories.js');

test('category casing survives creation and storage reload with defaults and colors', async () => {
    const names = ['lowercase', 'UPPERCASE', 'mIxEd Case'];
    let categories = [];
    for (const name of names) categories = api.add(categories, name, true).categories;
    assert.deepEqual(api.normalize(categories), names);
    assert.ok(api.add(categories, 'MIXED CASE', true).error);
    const values = new Map(), window = {};
    vm.runInNewContext(readFileSync(__dirname + '/../implementation/storage.js', 'utf8'), {
        window, localStorage:{getItem:key=>values.get(key)??null, setItem:(key,value)=>values.set(key,value)}
    });
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('category-case-test', false);
    await adapter.save({
        languages:[{id:'en',name:'English'}], sets:[{id:'set',languageId:'en',name:'Basics'}],
        cards:[{id:'card',languageId:'en',setId:'set',word:'hello',category:JSON.stringify(names)}],
        settings:{categoriesBySet:{set:names}, defaultCategoriesBySet:{set:['mIxEd Case']}, categoryColorsBySet:{set:{'mIxEd Case':'#AABBCC'}}}
    });
    const loaded = await adapter.load();
    assert.deepEqual(Array.from(loaded.settings.categoriesBySet.set), names);
    assert.deepEqual(Array.from(loaded.settings.defaultCategoriesBySet.set), ['mIxEd Case']);
    assert.equal(loaded.settings.categoryColorsBySet.set['mIxEd Case'], '#aabbcc');
    assert.deepEqual(JSON.parse(loaded.cards[0].category), names);
});

test('Free can fill the fifth slot but cannot create a sixth category', () => {
    const four = api.normalize().slice(0, 4);
    const result = api.add(four, 'Travel', false);
    assert.equal(result.categories[4], 'Travel');
    assert.match(api.add(result.categories, 'Food', false).error, /five categories/);
    assert.equal(api.slots(result.categories, false).length, 5);
    assert.ok(api.slots(result.categories, false).every(slot => slot.options === null));
});

test('Pro pages categories in groups of five and reserves a final position for Add', () => {
    const values=[...api.normalize(),'travel','food'];
    assert.deepEqual(api.page(values,true,0).values,api.normalize());
    assert.deepEqual(api.page(values,true,1).values,['travel','food']);
    assert.equal(api.page(values,true,0).add,false);
    assert.equal(api.page(values,true,1).add,true);
    assert.equal(api.page(api.normalize(),true,1).add,true);
    assert.deepEqual(api.page(api.normalize(),true,1).values,[]);
    assert.equal(api.page(api.normalize(),false,0).count,1);
});

test('Add appears immediately after the final category, including full-page boundaries', () => {
    for(const length of [0,1,4,5,6,9,10,11]) {
        const values=Array.from({length},(_,index)=>'category'+index);
        const last=api.page(values,true,999);
        assert.equal(last.index,Math.floor(length/5));
        assert.equal(last.add,true);
        assert.equal(last.values.length,length%5);
        for(let index=0;index<last.index;index++) {
            assert.equal(api.page(values,true,index).values.length,5);
            assert.equal(api.page(values,true,index).add,false);
        }
    }
});

test('empty lists stay empty and invalid or duplicate category names are rejected', () => {
    assert.deepEqual(api.normalize([]), []);
    assert.deepEqual(api.normalize([' Travel ', 'travel', '', null, 'all']), ['Travel']);
    for (const name of ['', '  ', 'Noun', 'all', 'mastered', 'unmastered', 'a'.repeat(31)]) {
        assert.ok(api.add(api.normalize(), name, true).error);
    }
});

test('category reordering moves row entries and swaps dropdown entries without changing membership', () => {
    const original=['noun','verb','adjective','adverb','other','travel'];
    assert.deepEqual(api.rearrange(original,'verb','other'),['noun','adjective','adverb','other','verb','travel']);
    assert.deepEqual(api.rearrange(original,'travel','verb',true),['noun','travel','adjective','adverb','other','verb']);
    assert.deepEqual(api.rearrange(original,'missing','verb'),original);
    assert.deepEqual(api.rearrange(original,'verb','verb'),original);
    assert.deepEqual(original,['noun','verb','adjective','adverb','other','travel']);
});

class Element {
    constructor(tagName = 'div') {
        this.tagName = tagName.toUpperCase(); this.children = []; this.dataset = {};
        this.value = ''; this.handlers = {}; this.attributes = {};
        this.style = { setProperty(name, value) { this[name] = value; } }; this.hidden = false; this.open = false;
        const classes = new Set();
        this.classList = { toggle() {}, add(...names) { names.forEach(name=>classes.add(name)); }, remove(...names) { names.forEach(name=>classes.delete(name)); }, contains(name) { return classes.has(name); } };
    }
    replaceChildren() { this.children.forEach(child=>{child.parentElement=null;}); this.children = []; }
    appendChild(child) { child.parentElement=this; this.children.push(child); }
    append(...children) { children.forEach(child=>this.appendChild(child)); }
    remove() { if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(child=>child!==this);this.parentElement=null; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(type, handler) { this.handlers[type] = handler; }
    querySelectorAll(selector) {
        if (selector === '.create-category-option') return this.children.flatMap(child => child.children).filter(child => child.className?.includes('create-category-option'));
        return selector.startsWith('.category-btn')
            ? this.children.filter(child => child.className === 'category-btn' && !child.disabled)
            : this.children;
    }
    querySelector(selector) { return selector === 'h2' ? this.children.find(child => child.tagName === 'H2') : this.children.find(child => child.attributes['aria-checked'] === 'true'); }
    contains(child) { return child === this || this.children.includes(child); }
    focus() {}
    select() {}
    showModal() { this.open = true; }
    close(value) { this.returnValue = value; this.open = false; this.handlers.close?.(); }
    getBoundingClientRect() {
        const index=Math.max(0,this.parentElement?.children.filter(child=>child.className==='category-btn'&&!child.dataset.categoryDragParked).indexOf(this)??0);
        return {left:50+index*70,right:110+index*70,top:120,bottom:150,width:60,height:30};
    }
}

function controller(pro = false) {
    const elements = {};
    const element = id => elements[id] ||= new Element();
    const ctx = vm.createContext({
        rewardDogFullness() {}, saveAppData() {}, restoreSetGoal() {},
        document: { createElement: tag => new Element(tag), getElementById: element, addEventListener() {} },
        window: { flashcardCategories: api, addEventListener() {}, innerWidth: 1000, innerHeight: 700 }, hasProStudyModes: () => pro,
        currentSet:undefined, categories: api.normalize(), cards: [{ word: 'go', category: 'verb' }], showCategoryField:true,
        cardCategory: new Element('input'), categoryButtonsContainer: new Element(),
        redBoard: new Element(), cardForm: new Element(),
        categoryButtons: [], masterFilter: new Element('select'), goalPopupFilter: new Element('select'),
        deleteTarget: { type: null, id: null }, deletePopup: element('deletePopup'),
        cancelDeleteBtn: element('cancelDeleteBtn'), confirmDeleteBtn: element('confirmDeleteBtn'),
        clearDeleteHighlight() {}, positionAppPopups() {}, requestAnimationFrame: callback => callback(),
        normalizeCategory: name => name ?? 'other',
        chooseCategory(button) { ctx.cardCategory.value = button.dataset.category; },
        saveCards() { ctx.saved = true; }, renderCards() {}, setTimeout(callback) { callback(); }
    });
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    vm.runInContext(source.slice(source.indexOf('function categoryList('), source.indexOf('if (!Array.isArray(languages))')), ctx);
    vm.runInContext(source.slice(source.indexOf('function chooseCategory('), source.indexOf('let categoryContextTarget = null;')), ctx);
    element('deletePopup').children.push(new Element('h2'));
    element('deletePopup').classList.add('popup-hidden');
    vm.runInContext(source.slice(source.indexOf('function showDeletePopup()'), source.indexOf('window.addEventListener("resize", positionAppPopups)')), ctx);
    vm.runInContext(source.slice(source.indexOf('let categoryContextTarget = null;'), source.indexOf('function applyCardFieldSettings()')), ctx);
    vm.runInContext(source.slice(source.indexOf('const namePopup ='), source.indexOf('addlangbtn.addEventListener("click",async ()=>{')), ctx);
    vm.runInContext(source.slice(source.indexOf('cancelDeleteBtn.addEventListener("click"'), source.indexOf('notesContainer.addEventListener("click", (e) => {')), ctx);
    return { ctx, element };
}

function dragCategory(source, target) {
    const event={preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    source.handlers.dragstart(event);
    target.handlers.dragover(event);
    target.handlers.drop(event);
}

test('a new set shows only Add and switching sets restores each independent category list', () => {
    const {ctx} = controller();
    ctx.categoriesBySet = {'existing':['travel', 'food']};
    ctx.currentSet = null;
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    vm.runInContext(source.slice(source.indexOf('function activateSetCategories('), source.indexOf('const categoryAliases =')), ctx);
    ctx.activateSetCategories('new');
    assert.equal(ctx.categoryButtons.length, 0);
    assert.equal(ctx.categoryButtonsContainer.children.length, 1);
    assert.ok(ctx.categoryButtonsContainer.children[0].className.includes('category-add-btn'));
    assert.equal(ctx.cardCategory.value, '');
    ctx.categories = ['science'];
    ctx.activateSetCategories('existing');
    assert.deepEqual(Array.from(ctx.categories), ['travel', 'food']);
    ctx.categories = ['travel', 'food', 'places'];
    ctx.activateSetCategories('new');
    assert.deepEqual(Array.from(ctx.categories), ['science']);
    ctx.activateSetCategories('existing');
    assert.deepEqual(Array.from(ctx.categories), ['travel', 'food', 'places']);
});

test('reopening a set keeps a valid study filter default', () => {
    const {ctx} = controller();
    ctx.categoriesBySet = {existing:['travel']};
    ctx.currentSet = null;
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    vm.runInContext(source.slice(source.indexOf('function activateSetCategories('), source.indexOf('const categoryAliases =')), ctx);
    for (const filter of ['unmastered', 'mastered', 'all', 'travel']) {
        ctx.practiceCardFilter = filter;
        ctx.activateSetCategories('existing');
        assert.equal(ctx.practiceCardFilter, filter);
    }
    ctx.practiceCardFilter = 'unavailable-category';
    ctx.activateSetCategories('existing');
    assert.equal(ctx.practiceCardFilter, 'all');
});

test('renaming and deleting a category only changes cards in the active set', async () => {
    const {ctx} = controller();
    ctx.currentSet = 'one';
    ctx.categories = ['verb'];
    ctx.cards = [{setId:'one', category:'verb'}, {setId:'two', category:'verb'}];
    ctx.requestRecordName = async () => 'action';
    await ctx.editCategory('verb');
    assert.equal(ctx.cards[0].category, 'action');
    assert.equal(ctx.cards[1].category, 'verb');
    ctx.deleteCategory('action');
    assert.equal(ctx.cards[0].category, '');
    assert.equal(ctx.cards[1].category, 'verb');
});

test('legacy categories migrate once; new sets stay empty and scoped lists survive reloading', async () => {
    const values = new Map();
    const window = {};
    const localStorage = {getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), {window, localStorage});
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('scoped-categories', false);
    await adapter.save({languages:[{id:'lang', name:'English'}], sets:[{id:'old', languageId:'lang', name:'Old'}], settings:{categories:['travel', 'food']}});
    const data = await adapter.load();
    assert.deepEqual(Array.from(data.settings.categoriesBySet.old), ['travel', 'food']);
    data.sets.push({id:'new', languageId:'lang', name:'New'});
    await adapter.save(data);
    const withNewSet = await adapter.load();
    assert.equal(withNewSet.settings.categoriesBySet.new.length, 0);
    withNewSet.settings.categoriesBySet.new = ['science'];
    await adapter.save(withNewSet);
    const reloaded = await adapter.load();
    assert.deepEqual(Array.from(reloaded.settings.categoriesBySet.old), ['travel', 'food']);
    assert.deepEqual(Array.from(reloaded.settings.categoriesBySet.new), ['science']);
    reloaded.sets = reloaded.sets.filter(set => set.id !== 'old');
    await adapter.save(reloaded);
    assert.equal(Object.hasOwn((await adapter.load()).settings.categoriesBySet, 'old'), false);
});

function delayedDragPaging(ctx) {
    const pending=new Map();let id=0;
    ctx.setTimeout=(callback,delay)=>{if(!delay){callback();return 0;}pending.set(++id,callback);return id;};
    ctx.clearTimeout=timer=>pending.delete(timer);
    return {pending,run(){const callbacks=[...pending.values()];pending.clear();callbacks.forEach(callback=>callback());}};
}

test('holding a category over Next keeps its source mounted and allows dropping on the next page', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),'travel','food'];ctx.renderCategoryControls();
    ctx.cardCategory.value=ctx.categoryValue(['noun','travel']);
    const timing=delayedDragPaging(ctx);
    const source=ctx.categoryButtons[0];
    const event={preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    source.handlers.dragstart(event);
    const next=ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next'));
    next.handlers.dragover(event);next.handlers.dragover(event);
    assert.equal(timing.pending.size,1);
    assert.equal(ctx.categoryButtons[0].dataset.category,'noun');
    timing.run();
    assert.equal(source.parentElement,ctx.categoryButtonsContainer);
    assert.equal(source.dataset.categoryDragParked,'true');
    assert.deepEqual(Array.from(ctx.categoryButtons,button=>button.dataset.category),['travel','food']);
    ctx.categoryButtons[1].handlers.drop(event);
    assert.deepEqual(Array.from(ctx.categories),['verb','adjective','adverb','other','travel','food','noun']);
    assert.equal(source.parentElement,null);
    assert.equal(ctx.saved,true);
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['noun','travel']);
});

test('holding a later category over Previous allows inserting it into the first five', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),'travel','food'];ctx.renderCategoryControls();
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next')).handlers.click();
    const timing=delayedDragPaging(ctx);
    const source=ctx.categoryButtons[0];
    const event={preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    source.handlers.dragstart(event);
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-previous')).handlers.dragenter(event);
    timing.run();
    assert.equal(source.parentElement,ctx.categoryButtonsContainer);
    assert.deepEqual(Array.from(ctx.categoryButtons,button=>button.dataset.category),api.normalize());
    const pointer={...event,clientX:150,clientY:135};
    ctx.categoryButtonsContainer.handlers.dragover(pointer);
    assert.equal(ctx.categoryButtons[4].style.opacity,'0');
    ctx.categoryButtonsContainer.handlers.drop(pointer);
    assert.deepEqual(Array.from(ctx.categories.slice(0,5)),['noun','travel','verb','adjective','adverb']);
    assert.equal(ctx.categories[5],'other');
    assert.equal(ctx.saved,true);
});

test('leaving an arrow cancels delayed paging and cancelling after a page turn leaves order unchanged', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),'travel'];ctx.renderCategoryControls();
    const original=Array.from(ctx.categories),timing=delayedDragPaging(ctx);
    const source=ctx.categoryButtons[0];
    const event={preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    source.handlers.dragstart(event);
    const next=ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next'));
    next.handlers.dragover(event);
    next.handlers.dragleave({relatedTarget:null});
    assert.equal(timing.pending.size,0);
    next.handlers.dragover(event);timing.run();
    source.handlers.dragend();
    assert.deepEqual(Array.from(ctx.categories),original);
    assert.equal(ctx.saved,undefined);
    assert.equal(source.parentElement,null);
    assert.equal(timing.pending.size,0);
});

test('dragging onto the empty Add page can move a category to the end', () => {
    const {ctx}=controller(true),timing=delayedDragPaging(ctx);
    const source=ctx.categoryButtons[0];
    const event={preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    source.handlers.dragstart(event);
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next')).handlers.dragover(event);
    timing.run();
    assert.equal(ctx.categoryButtons.length,0);
    let allowed=false;
    ctx.categoryButtonsContainer.handlers.dragover({...event,preventDefault(){allowed=true;}});
    assert.ok(allowed);
    ctx.categoryButtonsContainer.handlers.drop(event);
    assert.deepEqual(Array.from(ctx.categories),['verb','adjective','adverb','other','noun']);
    assert.equal(ctx.saved,true);
    let blocked=false;
    ctx.categoryButtons[0].handlers.click({preventDefault(){},stopPropagation(){},stopImmediatePropagation(){blocked=true;}});
    assert.equal(blocked,false);
});

test('users can select every available category without replacing existing selections', () => {
    const {ctx,element}=controller();
    const row=ctx.categoryButtonsContainer.children;
    row.slice(0,3).forEach(button=>ctx.chooseCategory(button));
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['noun','verb','adjective']);
    assert.ok(row.slice(0,3).every(button=>button.attributes['aria-pressed']==='true'));
    assert.equal(ctx.chooseCategory(row[3]),true);
    assert.equal(ctx.chooseCategory(row[4]),true);
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['noun','verb','adjective','adverb','other']);
    assert.ok(row.slice(0,5).every(button=>button.attributes['aria-pressed']==='true'));
    ctx.chooseCategory(row[1]);
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['noun','adjective','adverb','other']);
    assert.equal(element('categorySelectionMessage').hidden,true);
});

test('more than three selections persist across category pages', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),'travel','food'];ctx.renderCategoryControls();
    ctx.chooseCategory(ctx.categoryButtons[0]);
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next')).handlers.click();
    assert.deepEqual(Array.from(ctx.categoryButtons,button=>button.dataset.category),['travel','food']);
    ctx.chooseCategory(ctx.categoryButtons[0]);ctx.chooseCategory(ctx.categoryButtons[1]);
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['noun','travel','food']);
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-previous')).handlers.click();
    assert.equal(ctx.categoryButtons[0].attributes['aria-pressed'],'true');
    assert.equal(ctx.chooseCategory(ctx.categoryButtons[1]),true);
    ctx.chooseCategory(ctx.categoryButtons[0]);
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['travel','food','verb']);
});

test('collection category toggles retain more than three selections and still support removal and clearing', () => {
    const {ctx} = controller(true);
    const names = [...api.normalize(), 'travel', 'food'];
    let value = '';
    for (const name of names) {
        const result = ctx.toggleCategoryValue(value, name);
        assert.equal(result.error, undefined);
        value = result.value;
    }
    assert.deepEqual(Array.from(ctx.categoryList(value)), names);
    value = ctx.toggleCategoryValue(value, 'travel').value;
    assert.deepEqual(Array.from(ctx.categoryList(value)), names.filter(name => name !== 'travel'));
    assert.equal(ctx.toggleCategoryValue(value, '').value, '');
});

test('renaming or deleting one category preserves the other categories on each card', async () => {
    const {ctx,element}=controller();
    ctx.cards[0].category=ctx.categoryValue(['noun','verb','adverb']);
    ctx.cardCategory.value=ctx.cards[0].category;
    const editing=ctx.editCategory('verb');
    element('namePopupInput').value='actions';
    element('namePopupForm').handlers.submit({preventDefault(){}});
    await editing;
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cards[0].category)),['noun','actions','adverb']);
    ctx.deleteCategory('noun');
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cards[0].category)),['actions','adverb']);
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cardCategory.value)),['actions','adverb']);
});

test('multi-category cards survive storage reload alongside legacy single-category cards', async () => {
    const {ctx}=controller();
    const values=new Map(),window={};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`,'utf8'),{window,localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)}});
    const adapter=new window.FlashcardStorageAdapters.LocalStorageAdapter('multi-category-test',false);
    await adapter.save({languages:[{id:'en',name:'English'}],sets:[{id:'set',languageId:'en',name:'Basics'}],cards:[
        {id:'a',languageId:'en',setId:'set',word:'run',category:ctx.categoryValue(['noun','verb','other','travel','food'])},
        {id:'b',languageId:'en',setId:'set',word:'house',category:'noun'},
        {id:'c',languageId:'en',setId:'set',word:'walk',category:['noun','verb','other','travel','food']}
    ]});
    const loaded=await adapter.load();
    assert.deepEqual(Array.from(ctx.categoryList(loaded.cards[0].category)),['noun','verb','other','travel','food']);
    assert.deepEqual(Array.from(ctx.categoryList(loaded.cards[2].category)),['noun','verb','other','travel','food']);
    assert.equal(loaded.cards[1].category,'noun');
    assert.equal(ctx.categoryLabel(loaded.cards[0].category),'noun · verb · other · travel · food');
});

test('submitting a flashcard saves all selected categories and clears the selection afterward', async () => {
    const {ctx}=controller();
    ctx.categoryButtonsContainer.children.slice(0,5).forEach(button=>ctx.chooseCategory(button));
    Object.assign(ctx,{
        currentLanguage:'en',currentSet:'set',cards:[],showCategoryField:true,showPronunciationField:true,showSentenceField:true,
        cardTextInput:new Element('input'),cardPronunciationInput:new Element('input'),cardSentenceInput:new Element('input'),
        errorMessage:new Element(),successMessage:new Element(),recentlyCreatedCardIds:new Set(),
        crypto:{randomUUID:()=> 'new-card'},canCreateRecord:()=>true,updateCreateCardSubmitState(){},
        async persistNewRecord(kind,card){ctx.newCard=card;ctx.cards.push(card);return true;}
    });
    ctx.cardTextInput.value='run=move quickly';
    ctx.cardPronunciationInput.value='ruhn';ctx.cardSentenceInput.value='I run every day.';
    const source=readFileSync(`${__dirname}/../implementation/script.js`,'utf8');
    vm.runInContext(source.slice(source.indexOf('function parseWordAndDefinition('),source.indexOf('function updateCreateCardSubmitState(')),ctx);
    vm.runInContext(source.slice(source.indexOf('cardForm.addEventListener("submit",async (e)=>{'),source.indexOf('function renderlanguagebtns(')),ctx);
    await ctx.cardForm.handlers.submit({preventDefault(){}});
    assert.deepEqual(Array.from(ctx.categoryList(ctx.newCard.category)),['noun','verb','adjective','adverb','other']);
    assert.equal(ctx.newCard.word,'run');
    assert.equal(ctx.cardCategory.value,'');
    assert.ok(ctx.categoryButtons.every(button=>button.attributes['aria-pressed']==='false'));
});

test('right-click Default toggles automatic selection without changing existing cards', () => {
    const {ctx, element} = controller();
    ctx.currentSet = 'one';
    const noun = ctx.categoryButtons[0];
    const open = () => ctx.categoryButtonsContainer.handlers.contextmenu({target:{closest:() => noun}, preventDefault() {}, clientX:50, clientY:50});
    open();
    assert.equal(element('defaultCategoryMenuButton').attributes['aria-checked'], 'false');
    element('defaultCategoryMenuButton').handlers.click();
    assert.equal(element('categoryContextMenu').hidden, false);
    assert.equal(element('defaultCategoryMenuButton').attributes['aria-checked'], 'true');
    assert.deepEqual(Array.from(ctx.getDefaultCategories()), ['noun']);
    assert.equal(noun.attributes['aria-pressed'], 'true');
    assert.equal(ctx.cardCategory.value, 'noun');
    ctx.chooseCategory(noun);
    assert.equal(ctx.cardCategory.value, 'noun');
    assert.equal(ctx.cards[0].category, 'verb');
    assert.equal(element('defaultCategoryMenuButton').attributes['aria-checked'], 'true');
    element('defaultCategoryMenuButton').handlers.click();
    assert.equal(element('categoryContextMenu').hidden, false);
    assert.equal(element('defaultCategoryMenuButton').attributes['aria-checked'], 'false');
    assert.equal(ctx.cardCategory.value, '');
    assert.deepEqual(Array.from(ctx.getDefaultCategories()), []);
    assert.equal(noun.attributes['aria-pressed'], 'false');
});

test('defaults stay selected for successive new cards and only apply while categories are visible', async () => {
    const {ctx} = controller();
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    Object.assign(ctx, {currentLanguage:'en', currentSet:'one', cards:[], showCategoryField:true,
        showPronunciationField:false, showSentenceField:false,
        cardTextInput:new Element('input'), cardPronunciationInput:new Element('input'), cardSentenceInput:new Element('input'),
        errorMessage:new Element(), successMessage:new Element(), recentlyCreatedCardIds:new Set(),
        crypto:{randomUUID:() => `card-${ctx.cards.length}`}, canCreateRecord:() => true, updateCreateCardSubmitState() {},
        async persistNewRecord(kind, card) {ctx.cards.push(card); return true;}
    });
    ctx.toggleDefaultCategory('noun');
    ctx.chooseCategory(ctx.categoryButtons[1]);
    vm.runInContext(source.slice(source.indexOf('function parseWordAndDefinition('), source.indexOf('function updateCreateCardSubmitState(')), ctx);
    vm.runInContext(source.slice(source.indexOf('cardForm.addEventListener("submit",async (e)=>{'), source.indexOf('function renderlanguagebtns(')), ctx);
    ctx.cardTextInput.value = 'cat=animal';
    await ctx.cardForm.handlers.submit({preventDefault() {}});
    assert.deepEqual(Array.from(ctx.categoryList(ctx.cards[0].category)), ['noun', 'verb']);
    assert.equal(ctx.cardCategory.value, 'noun');
    assert.equal(ctx.categoryButtons[0].attributes['aria-pressed'], 'true');
    assert.equal(ctx.categoryButtons[1].attributes['aria-pressed'], 'false');
    ctx.cardTextInput.value = 'dog=another animal';
    await ctx.cardForm.handlers.submit({preventDefault() {}});
    assert.equal(ctx.cards[1].category, 'noun');
    ctx.showCategoryField = false;
    ctx.cardCategory.value = '';
    ctx.updateCategorySelection();
    assert.equal(ctx.cardCategory.value, '');
    ctx.cardTextInput.value = 'walk=move';
    await ctx.cardForm.handlers.submit({preventDefault() {}});
    assert.equal(ctx.cards[2].category, '');
    ctx.showCategoryField = true;
    ctx.updateCategorySelection();
    assert.equal(ctx.cardCategory.value, 'noun');
});

test('default categories remain separate per set and follow category renames and deletions', async () => {
    const {ctx, element} = controller();
    const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');
    ctx.currentSet = null;
    ctx.categoriesBySet = {one:['noun', 'verb'], two:['verb', 'other']};
    ctx.defaultCategoriesBySet = {one:['noun'], two:['verb']};
    vm.runInContext(source.slice(source.indexOf('function activateSetCategories('), source.indexOf('const categoryAliases =')), ctx);
    ctx.activateSetCategories('one');
    assert.equal(ctx.cardCategory.value, 'noun');
    ctx.activateSetCategories('two');
    assert.equal(ctx.cardCategory.value, 'verb');
    ctx.activateSetCategories('one');
    const editing = ctx.editCategory('noun');
    element('namePopupInput').value = 'subject';
    element('namePopupForm').handlers.submit({preventDefault() {}});
    await editing;
    assert.deepEqual(Array.from(ctx.getDefaultCategories()), ['subject']);
    assert.equal(ctx.cardCategory.value, 'subject');
    ctx.deleteCategory('subject');
    assert.deepEqual(Array.from(ctx.getDefaultCategories()), []);
    assert.equal(ctx.cardCategory.value, '');
    ctx.activateSetCategories('two');
    assert.equal(ctx.cardCategory.value, 'verb');
});

test('dragging within the category row saves the new order and preserves the current category', () => {
    const {ctx}=controller();
    ctx.cardCategory.value='verb';
    const row=ctx.categoryButtonsContainer.children;
    assert.equal(row[1].draggable,true);
    dragCategory(row[1],row[4]);
    assert.deepEqual(Array.from(ctx.categories),['noun','adjective','adverb','other','verb']);
    assert.deepEqual(ctx.categoryButtonsContainer.children.map(button=>button.dataset.category),Array.from(ctx.categories));
    assert.equal(ctx.cardCategory.value,'verb');
    assert.equal(ctx.cards[0].category,'verb');
    assert.equal(ctx.saved,true);
});

test('row drag previews slide neighbors at their original sizes and accept a drop between buttons', () => {
    const {ctx}=controller();
    const row=ctx.categoryButtonsContainer.children.slice(0,5);
    row.forEach((button,index)=>{
        button.style.width='60px';button.style.height='28px';
        button.getBoundingClientRect=()=>({left:100+index*70,top:200,bottom:228,width:60,height:28});
    });
    const event={clientX:377,clientY:214,preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    row[1].handlers.dragstart(event);
    ctx.categoryButtonsContainer.handlers.dragover(event);
    assert.equal(row[2].style.transform,'translateX(-70px)');
    assert.equal(row[3].style.transform,'translateX(-70px)');
    assert.equal(row[4].style.transform,'translateX(-70px)');
    assert.equal(row[1].style.transform,'translateX(210px)');
    assert.ok(row.every(button=>button.style.width==='60px'&&button.style.height==='28px'));
    assert.ok(row.every(button=>!button.classList.contains('category-drop-target')));
    assert.equal(ctx.saved,undefined);
    ctx.categoryButtonsContainer.handlers.dragover(event);
    assert.equal(row[4].style.transform,'translateX(-70px)');
    ctx.categoryButtonsContainer.handlers.drop(event);
    assert.deepEqual(Array.from(ctx.categories),['noun','adjective','adverb','other','verb']);
    assert.equal(ctx.saved,true);
});

test('cancelled row dragging restores the layout without saving an order', () => {
    const {ctx}=controller();
    const row=ctx.categoryButtonsContainer.children.slice(0,5);
    row.forEach((button,index)=>{button.getBoundingClientRect=()=>({left:index*70,top:100,bottom:128,width:60,height:28});});
    const event={clientX:30,clientY:114,preventDefault(){},stopPropagation(){},dataTransfer:{setData(){}}};
    row[4].handlers.dragstart(event);
    ctx.categoryButtonsContainer.handlers.dragover(event);
    assert.equal(row[0].style.transform,'translateX(70px)');
    row[4].handlers.dragend();
    assert.ok(row.every(button=>button.style.transform===''));
    assert.ok(row.every(button=>!button.classList.contains('category-drag-source')));
    assert.deepEqual(Array.from(ctx.categories),api.normalize());
    assert.equal(ctx.saved,undefined);
});

test('dragging captures an opaque copy at the original size before hiding the row source', () => {
    const {ctx}=controller();
    const source=ctx.categoryButtonsContainer.children[1];
    source.getBoundingClientRect=()=>({left:100,top:200,width:60,height:28,bottom:228});
    const images=[],frames=[];
    ctx.document.body={appendChild(image){images.push(image);}};
    ctx.getComputedStyle=()=>({font:'12px sans-serif',color:'#84373a',background:'#f3b09d',border:'2px dashed red',borderRadius:'5px',padding:'2px'});
    ctx.requestAnimationFrame=callback=>frames.push(callback);
    source.cloneNode=()=>{
        const image=new Element('button');
        image.textContent='verb';
        image.remove=()=>{image.removed=true;};
        return image;
    };
    let captured;
    source.handlers.dragstart({clientX:125,clientY:214,stopPropagation(){},dataTransfer:{
        setData(){},setDragImage(image,x,y){
            assert.equal(source.classList.contains('category-drag-source'),false);
            assert.equal(image.removed,undefined);
            captured={image,x,y};
        }
    }});
    assert.equal(images.length,1);
    assert.equal(captured.image.textContent,'verb');
    assert.equal(captured.image.style.opacity,'1');
    assert.equal(captured.image.style.width,'60px');
    assert.equal(captured.image.style.height,'28px');
    assert.equal(captured.x,25);
    assert.equal(captured.y,14);
    assert.equal(source.classList.contains('category-drag-source'),true);
    frames.forEach(callback=>callback());
    assert.equal(captured.image.removed,true);
    source.handlers.dragend();
    assert.equal(ctx.saved,undefined);
});

test('categories on later pages can be reordered without moving the first five', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),'travel','food'];ctx.renderCategoryControls();
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next')).handlers.click();
    dragCategory(ctx.categoryButtons[1],ctx.categoryButtons[0]);
    assert.deepEqual(Array.from(ctx.categories),[...api.normalize(),'food','travel']);
    assert.deepEqual(Array.from(ctx.categoryButtons,button=>button.dataset.category),['food','travel']);
    assert.equal(ctx.saved,true);
});

test('Pro with exactly five categories has a next page containing only Add and a back arrow', () => {
    const {ctx}=controller(true);
    assert.equal(ctx.categoryButtons.length,5);
    assert.ok(ctx.categoryButtonsContainer.children.every(button=>!button.attributes['aria-haspopup']));
    const next=ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next'));
    assert.ok(next);next.handlers.click();
    assert.equal(ctx.categoryButtons.length,0);
    assert.equal(ctx.categoryButtonsContainer.children[0].textContent,'+');
    assert.ok(ctx.categoryButtonsContainer.children.some(button=>button.className.includes('category-page-previous')));
});

test('a selection on a later page does not replace or shift any first-page label', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),'travel'];ctx.cardCategory.value='travel';ctx.renderCategoryControls();
    assert.deepEqual(Array.from(ctx.categoryButtons,button=>button.dataset.category),api.normalize());
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next')).handlers.click();
    assert.equal(ctx.categoryButtons[0].dataset.category,'travel');
    assert.equal(ctx.categoryButtons[0].attributes['aria-pressed'],'true');
});

test('creation page deletes a category without deleting cards, then permits a replacement', async () => {
    const { ctx, element } = controller();
    ctx.requestCategoryDeletion('verb');
    assert.equal(element('deletePopup').classList.contains('popup-hidden'), false);
    assert.equal(element('deletePopup').querySelector('h2').textContent, 'are you sure you want to delete this category?');
    assert.equal(ctx.cards[0].category, 'verb');
    element('confirmDeleteBtn').handlers.click();
    assert.equal(ctx.cards.length, 1);
    assert.equal(ctx.cards[0].category, '');
    assert.equal(ctx.saved, true);
    const creatingCategory = ctx.createCategoryFromPlus();
    element('namePopupInput').value = 'Travel';
    element('namePopupForm').handlers.submit({ preventDefault() {} });
    await creatingCategory;
    assert.deepEqual(Array.from(ctx.categories), ['noun', 'adjective', 'adverb', 'other', 'Travel']);
    assert.equal(ctx.categoryButtonsContainer.children.length, 5);
});

test('Add follows the last category and creating a new category leaves it visible on its page', async () => {
    const {ctx,element}=controller(true);
    ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next')).handlers.click();
    const creating=ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-add-btn')).handlers.click();
    element('namePopupInput').value='Travel';element('namePopupForm').handlers.submit({preventDefault(){}});
    await creating;
    assert.deepEqual(Array.from(ctx.categoryButtons,button=>button.dataset.category),['Travel']);
    assert.equal(ctx.categoryButtonsContainer.children[1].textContent,'+');
    assert.ok(ctx.masterFilter.children.some(option=>option.value==='Travel'));
});

test('category colors and full labels remain stable across pages', () => {
    const {ctx}=controller(true);
    ctx.categories=[...api.normalize(),...Array.from({length:12},(_,index)=>'custom'+index)];ctx.renderCategoryControls();
    for(let page=0;page<4;page++) {
        for (const button of ctx.categoryButtons) {
            assert.equal(button.style['--category-bg'], ctx.getCategoryColor(button.dataset.category));
            assert.equal(button.children[0].textContent, button.dataset.category);
            assert.equal(button.children.length, 1);
        }
        for (const option of ctx.masterFilter.children) {
            assert.equal(option.style.backgroundColor, ['all', 'mastered', 'unmastered'].includes(option.value) ? '#FCE4EC' : ctx.getCategoryColor(option.value));
            assert.equal(option.style.color, '#84373A');
        }
        const next=ctx.categoryButtonsContainer.children.find(button=>button.className.includes('category-page-next'));
        if(next)next.handlers.click();
    }
});

test('confirmed deletions preserve remaining controls and allow deleting the final category', async () => {
    const { ctx, element } = controller();
    while (ctx.categories.length) {
        ctx.requestCategoryDeletion(ctx.categories[0]);
        element('confirmDeleteBtn').handlers.click();
        assert.equal(ctx.categoryButtonsContainer.children.length, ctx.categories.length + 1);
        assert.equal(ctx.categoryButtonsContainer.children.at(-1).textContent, '+');
    }
    const creatingCategory = ctx.createCategoryFromPlus();
    element('namePopupInput').value = 'Travel';
    element('namePopupForm').handlers.submit({ preventDefault() {} });
    await creatingCategory;
    assert.equal(ctx.categoryButtonsContainer.children[0].children[0].textContent, 'Travel');
});

test('plus follows Other, opens category creation, validates names, and disappears at five', async () => {
    const { ctx, element } = controller();
    assert.equal(ctx.categoryButtonsContainer.children.some(child => child.textContent === '+'), false);
    ctx.requestCategoryDeletion('verb');
    element('confirmDeleteBtn').handlers.click();
    assert.equal(ctx.categoryButtonsContainer.children[3].dataset.category, 'other');
    const plus = ctx.categoryButtonsContainer.children[4];
    assert.equal(plus.textContent, '+');
    assert.equal(plus.attributes['aria-label'], 'Add category');
    const creating = plus.handlers.click();
    assert.equal(element('namePopup').open, true);
    assert.equal(element('namePopupTitle').textContent, 'Enter category:');
    element('namePopupInput').value = 'Noun';
    element('namePopupForm').handlers.submit({ preventDefault() {} });
    assert.equal(element('namePopup').open, true);
    assert.match(element('namePopupError').textContent, /already exists/);
    element('namePopupInput').value = 'Travel';
    element('namePopupForm').handlers.submit({ preventDefault() {} });
    await creating;
    assert.equal(element('namePopup').open, false);
    assert.equal(ctx.categories.length, 5);
    assert.equal(ctx.categoryButtonsContainer.children[4].dataset.category, 'Travel');
    assert.equal(ctx.categoryButtonsContainer.children.some(child => child.textContent === '+'), false);
});

test('canceling category creation from plus preserves the remaining categories', async () => {
    const { ctx, element } = controller();
    ctx.deleteCategory('verb');
    const creating = ctx.categoryButtonsContainer.children.at(-1).handlers.click();
    element('namePopupCancel').handlers.click();
    await creating;
    assert.equal(ctx.categories.length, 4);
    assert.equal(ctx.categoryButtonsContainer.children.at(-1).textContent, '+');
});

test('right click offers Edit and Delete, and Cancel preserves the category and its flashcards', () => {
    const { ctx, element } = controller();
    const button = ctx.categoryButtonsContainer.children[1];
    let prevented = false;
    ctx.categoryButtonsContainer.handlers.contextmenu({
        target: { closest: () => button }, clientX: 100, clientY: 150,
        preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
    assert.equal(element('categoryContextMenu').hidden, false);
    element('deleteCategoryMenuButton').handlers.click();
    assert.equal(element('categoryContextMenu').hidden, true);
    assert.equal(element('deletePopup').classList.contains('popup-hidden'), false);
    assert.equal(element('deletePopup').querySelector('h2').textContent, 'are you sure you want to delete this category?');
    assert.equal(ctx.categories.length, 5);
    element('cancelDeleteBtn').handlers.click();
    assert.equal(element('deletePopup').classList.contains('popup-hidden'), true);
    assert.equal(ctx.categories.length, 5);
    assert.equal(ctx.cards[0].category, 'verb');
    assert.equal(ctx.saved, undefined);
    // A stale confirmation after Cancel must not delete anything.
    element('confirmDeleteBtn').handlers.click();
    assert.equal(ctx.categories.length, 5);
});

test('right-click Edit renames a category and keeps its cards and selected filters attached', async () => {
    const {ctx,element}=controller();
    ctx.cardCategory.value='verb';
    ctx.masterFilter.value='verb';
    ctx.goalPopupFilter.value='verb';
    ctx.practiceCardFilter='verb';
    const button=ctx.categoryButtonsContainer.children[1];
    ctx.categoryButtonsContainer.handlers.contextmenu({target:{closest:()=>button},preventDefault(){}});
    const editing=element('editCategoryMenuButton').handlers.click();
    assert.equal(element('categoryContextMenu').hidden,true);
    assert.equal(element('namePopupTitle').textContent,'Edit category:');
    assert.equal(element('namePopupInput').value,'verb');
    element('namePopupInput').value='actions';
    element('namePopupForm').handlers.submit({preventDefault(){}});
    await editing;
    assert.deepEqual(Array.from(ctx.categories),['noun','actions','adjective','adverb','other']);
    assert.equal(ctx.cards[0].category,'actions');
    assert.equal(ctx.cardCategory.value,'actions');
    assert.equal(ctx.masterFilter.value,'actions');
    assert.equal(ctx.goalPopupFilter.value,'actions');
    assert.equal(ctx.practiceCardFilter,'actions');
    assert.equal(ctx.saved,true);
    assert.equal(ctx.categoryButtonsContainer.children[1].dataset.category,'actions');
});

test('category Edit rejects empty, duplicate, reserved and overly long names; Cancel changes nothing', async () => {
    const {ctx,element}=controller();
    const editing=ctx.editCategory('verb');
    for(const name of ['', 'NOUN', 'all', 'mastered', 'unmastered', 'x'.repeat(31)]) {
        element('namePopupInput').value=name;
        element('namePopupForm').handlers.submit({preventDefault(){}});
        assert.equal(element('namePopup').open,true,name);
        assert.ok(element('namePopupError').textContent);
    }
    element('namePopupCancel').handlers.click();
    await editing;
    assert.ok(ctx.categories.includes('verb'));
    assert.equal(ctx.cards[0].category,'verb');
    assert.equal(ctx.saved,undefined);
});

test('creating a category saves its chosen color and applies it to the category row and filters', async () => {
    const {ctx, element} = controller();
    ctx.currentSet = 'one';
    ctx.categories = [];
    const creating = ctx.createCategoryFromPlus();
    assert.equal(element('categoryColorField').hidden, false);
    element('namePopupInput').value = 'travel';
    element('categoryColorPicker').value = '#7cb8d0';
    element('namePopupForm').handlers.submit({preventDefault() {}});
    await creating;
    assert.equal(ctx.getCategoryColor('travel'), '#7cb8d0');
    assert.equal(ctx.categoryButtons[0].style['--category-bg'], '#7cb8d0');
    assert.equal(ctx.masterFilter.children.find(option => option.value === 'travel').style.backgroundColor, '#7cb8d0');
    assert.equal(ctx.saved, true);
    ctx.currentSet = 'two';
    assert.equal(ctx.getCategoryColor('travel'), '#D6DCC0');
    ctx.currentSet = 'one';
    assert.equal(ctx.getCategoryColor('travel'), '#7cb8d0');
    const language = ctx.requestRecordName('language', () => false);
    assert.equal(element('categoryColorField').hidden, true);
    element('namePopupCancel').handlers.click();
    await language;
});

test('category labels use textbox pink on backgrounds where the original text is hard to see', () => {
    const {ctx} = controller();
    ctx.currentSet = 'one';
    ctx.categories = ['locative', 'instrumental', 'vocative', 'another'];
    ctx.categoryColorsBySet = {one:{locative:'#699583', instrumental:'#b9574f', vocative:'#ecd68d', another:'#e3816c'}};
    ctx.renderCategoryControls();
    assert.deepEqual(Array.from(ctx.categoryButtons, button => button.style.color), ['#FCE4EC', '#FCE4EC', '#E07A7A', '#FCE4EC']);
    ctx.chooseCategory(ctx.categoryButtons[0]);
    assert.equal(ctx.categoryButtons[0].style.color, '#FCE4EC');
    assert.equal(ctx.categoryButtons[0].style['--category-bg'], '#699583');
});

test('preset squares select one category color with mouse or keyboard and preserve custom colors', async () => {
    const {ctx, element} = controller();
    ctx.currentSet = 'one';
    ctx.categories = [];
    const creating = ctx.createCategoryFromPlus();
    const swatches = element('categoryColorPresets').children;
    assert.equal(swatches.length, 18);
    assert.equal(swatches.filter(button => button.attributes['aria-checked'] === 'true').length, 1);
    swatches[7].handlers.click();
    assert.equal(element('categoryColorPicker').value, swatches[7].dataset.color);
    assert.equal(swatches[7].attributes['aria-checked'], 'true');
    assert.equal(swatches[7].tabIndex, 0);
    assert.equal(swatches[0].attributes['aria-checked'], 'false');
    const key = (key, target) => element('categoryColorPresets').handlers.keydown({key, target, preventDefault() {}, stopPropagation() {}});
    key('ArrowDown', swatches[7]);
    assert.equal(element('categoryColorPicker').value, swatches[13].dataset.color);
    key('End', swatches[13]);
    assert.equal(swatches[17].attributes['aria-checked'], 'true');
    key('Home', swatches[17]);
    assert.equal(swatches[0].attributes['aria-checked'], 'true');
    element('categoryColorPicker').value = '#123456';
    ctx.updateCategoryColorSelection();
    assert.equal(swatches.filter(button => button.attributes['aria-checked'] === 'true').length, 0);
    assert.equal(ctx.saved, undefined);
    element('namePopupInput').value = 'travel';
    swatches[7].handlers.click();
    element('namePopupForm').handlers.submit({preventDefault() {}});
    await creating;
    assert.equal(ctx.getCategoryColor('travel'), swatches[7].dataset.color);
    const editing = ctx.editCategory('travel');
    assert.equal(swatches[7].attributes['aria-checked'], 'true');
    swatches[2].handlers.click();
    element('namePopupCancel').handlers.click();
    await editing;
    assert.equal(ctx.getCategoryColor('travel'), swatches[7].dataset.color);
});

test('Edit preselects the exact existing color, including colors outside the preset palette', async () => {
    const {ctx, element} = controller();
    ctx.currentSet = 'one';
    ctx.categories = ['noun', 'verb', 'travel'];
    ctx.categoryColorsBySet = {one:{travel:'#123456'}};
    for (const name of ctx.categories) {
        const expected = ctx.getCategoryColor(name).toLowerCase();
        const editing = ctx.editCategory(name);
        const swatches = element('categoryColorPresets').children;
        assert.equal(swatches.length, 18);
        const checked = swatches.filter(button => button.attributes['aria-checked'] === 'true');
        assert.equal(checked.length, 1);
        assert.equal(checked[0].dataset.color, expected);
        assert.equal(checked[0].style['--swatch-color'], expected);
        assert.equal(checked[0].tabIndex, 0);
        checked[0].handlers.click();
        assert.equal(element('categoryColorPicker').value, expected);
        if (name === 'verb') assert.equal(swatches[17].dataset.color, '#e8d1ba');
        element('namePopupCancel').handlers.click();
        await editing;
        assert.equal(ctx.saved, undefined);
    }
});

test('a category color can change without renaming and Cancel preserves the saved color', async () => {
    const {ctx, element} = controller();
    ctx.currentSet = 'one';
    ctx.categories = ['travel'];
    ctx.categoryColorsBySet = {one:{travel:'#112233'}};
    ctx.cards = [{setId:'one', category:'travel'}];
    let editing = ctx.editCategory('travel');
    assert.equal(element('categoryColorPicker').value, '#112233');
    element('categoryColorPicker').value = '#abcdef';
    element('namePopupCancel').handlers.click();
    await editing;
    assert.equal(ctx.getCategoryColor('travel'), '#112233');
    assert.equal(ctx.saved, undefined);
    editing = ctx.editCategory('travel');
    element('categoryColorPicker').value = '#abcdef';
    element('namePopupForm').handlers.submit({preventDefault() {}});
    await editing;
    assert.equal(ctx.getCategoryColor('travel'), '#abcdef');
    assert.equal(ctx.cards[0].category, 'travel');
    assert.equal(ctx.saved, true);
});

test('renaming carries the color with the category and deleting clears only that set color', async () => {
    const {ctx, element} = controller();
    ctx.currentSet = 'one';
    ctx.categories = ['verb'];
    ctx.cards = [{setId:'one', category:'verb'}, {setId:'two', category:'verb'}];
    ctx.categoryColorsBySet = {one:{verb:'#7cb8d0'}, two:{verb:'#ffaaff'}};
    const editing = ctx.editCategory('verb');
    element('namePopupInput').value = 'action';
    element('namePopupForm').handlers.submit({preventDefault() {}});
    await editing;
    assert.equal(ctx.getCategoryColor('action'), '#7cb8d0');
    assert.equal(ctx.categoryColorsBySet.one.verb, undefined);
    assert.equal(ctx.cards[0].category, 'action');
    assert.equal(ctx.cards[1].category, 'verb');
    ctx.deleteCategory('action');
    assert.equal(ctx.categoryColorsBySet.one.action, undefined);
    assert.equal(ctx.categoryColorsBySet.two.verb, '#ffaaff');
});

test('categories and cleared assignments survive storage save and reload', async () => {
    const values = new Map();
    const window = {};
    const localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`, 'utf8'), { window, localStorage });
    const adapter = new window.FlashcardStorageAdapters.LocalStorageAdapter('categories-test', false);
    await adapter.save({
        languages: [{ id: 'lang', name: 'Spanish' }], sets: [{ id: 'set', languageId: 'lang', name: 'Words' }],
        cards: [{ id: 'card', languageId: 'lang', setId: 'set', word: 'hola', definition: 'hello', category: '' }],
        settings: { categories: ['travel'], practiceCardFilter: 'travel' }
    });
    const restored = await adapter.load();
    assert.deepEqual(Array.from(restored.settings.categories), ['travel']);
    assert.equal(restored.settings.practiceCardFilter, 'travel');
    assert.equal(restored.cards[0].category, '');
    await adapter.save({ ...restored, settings: { categories: [] } });
    assert.deepEqual(Array.from((await adapter.load()).settings.categories), []);
});

test('a promoted dropdown category retains its saved row position after reload', async () => {
    const values=new Map();
    const window={};
    const localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
    vm.runInNewContext(readFileSync(`${__dirname}/../implementation/storage.js`,'utf8'),{window,localStorage});
    const adapter=new window.FlashcardStorageAdapters.LocalStorageAdapter('category-order-test',false);
    const order=api.rearrange([...api.normalize(),'travel'],'travel','verb',true);
    await adapter.save({settings:{categories:order}});
    const restored=await adapter.load();
    assert.deepEqual(Array.from(restored.settings.categories),order);
    assert.deepEqual(api.slots(Array.from(restored.settings.categories),true).map(slot=>slot.value),['noun','travel','adjective','adverb','other']);
});

test('each selected category renders with its own saved color and spelling', () => {
    const {ctx} = controller(true);
    ctx.currentSet = 'one';
    ctx.categories = ['nom', 'informal', 'singular'];
    ctx.categoryColorsBySet = {one:{nom:'#aabbcc', informal:'#ddccaa', singular:'#aaccbb'}};
    const container = new Element('button');
    ctx.renderCategoryBadges(container, JSON.stringify(ctx.categories));
    assert.deepEqual(container.children.map(badge => badge.textContent), ctx.categories);
    assert.deepEqual(container.children.map(badge => badge.style.backgroundColor), ['#aabbcc', '#ddccaa', '#aaccbb']);
    assert.ok(container.children.every(badge => badge.className === 'category-badge'));
    ctx.renderCategoryBadges(container, 'informal');
    assert.equal(container.children.length, 1);
    assert.equal(container.children[0].textContent, 'informal');
    assert.equal(container.children[0].style.backgroundColor, '#ddccaa');
    ctx.renderCategoryBadges(container, '');
    assert.equal(container.children.length, 0);
});
