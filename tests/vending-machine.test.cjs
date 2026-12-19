const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

test('Rewards provides all snacks for scrolling without machine artwork, prices, or deposit controls', () => {
    const html = readFileSync(`${__dirname}/../index.html`, 'utf8');
    const collect = html.slice(html.indexOf('<section id="vendingMachinePanel"'), html.indexOf('<section id="subscriptionPanel"'));
    assert.match(collect, /aria-label="Rewards"/);
    assert.doesNotMatch(collect, /<h2|snackCollectTitle/);
    assert.doesNotMatch(collect, /Vendingmachinebackground|vending-machine-art|vending-price|vendingTomatoCount|vendingMachineCredit/);
    const products = [...collect.matchAll(/<div class="vending-product[^>]+>/g)];
    assert.equal(products.length, 8);
    assert.equal(products.filter(([tag]) => !/\shidden/.test(tag)).length, 8);
});

test('Collect opens and closes when all legacy payment controls are absent', () => {
    const panel = {hidden:true};
    const button = {addEventListener() {}, focus() {}, setAttribute(name, value) {this[name] = value;}};
    const ctx = vm.createContext({dogHead:button,
        mainBoard:{closest:() => ({classList:{toggle() {}}}), classList:{contains:() => false}},
        document:{body:{classList:{contains:() => false}}, addEventListener() {},
            getElementById:id => ({vendingMachinePanel:panel, closeVendingMachine:button, subscriptionPanel:{hidden:true}}[id])}});
    vm.runInContext(source.slice(source.indexOf('const vendingMachinePanel ='), source.indexOf('function saveAppData(){')), ctx);
    ctx.setVendingMachineOpen(true);
    assert.equal(panel.hidden, false);
    assert.equal(button['aria-label'], 'Close Rewards');
    ctx.setVendingMachineOpen(false);
    assert.equal(panel.hidden, true);
    assert.equal(button['aria-label'], 'Open Rewards');
});

function browsing() {
    let dropTarget;
    const dogHead = {classList:{toggle(){}, remove(){}}};
    const ghost = {style:{}, setAttribute(){}, remove(){}};
    const html = readFileSync(`${__dirname}/../index.html`, 'utf8');
    const products = [...html.matchAll(/class="vending-product[^\"]*" data-name="([^\"]+)" data-cost="(\d+)"/g)]
        .map(([,name,cost]) => [name,cost])
        .map(([name,cost]) => ({dataset:{name,cost:String(cost)},handlers:{},classList:{contains:() => true},
            setPointerCapture(){}, hasPointerCapture:() => false, querySelector:() => ({cloneNode:() => ghost}),
            setAttribute(name,value) { this[name] = value; },addEventListener(type,handler) { this.handlers[type] = handler; }}));
    const prices = Array.from({length:3}, () => ({handlers:{},setAttribute(name,value) { this[name] = value; },addEventListener(type,handler) { this.handlers[type] = handler; }}));
    const elements = {};
    const get = id => elements[id] ||= {
        handlers:{}, addEventListener(type,handler) { this.handlers[type] = handler; },
        setPointerCapture(id) { this.captured = id; },
        hasPointerCapture(id) { return this.captured === id; },
        releasePointerCapture() { this.captured = null; }
    };
    get('vendingProducts').querySelectorAll = () => products;
    const context = vm.createContext({
        tomatoes:50, details:[], openSnackDetails(product) { context.details.push(product.dataset.name); }, purchases:[], buyVendingProduct(product) { context.purchases.push(product.dataset.name); },
        dogHead, dogEatingAnimation:null, fed:[], feedDogSnack(name){context.fed.push(name);},
        document:{getElementById:get, elementFromPoint:() => dropTarget, body:{appendChild(){}}},
        vendingMachinePanel:{hidden:false,querySelectorAll:() => prices}
    });
    const start = source.indexOf('let snackDrag =');
    vm.runInContext(source.slice(start,source.indexOf('function buyVendingProduct(',start)), context);
    return {context,get,products,prices,costs:() => prices.map(price => price.textContent), aimAtDog(){dropTarget = dogHead;}};
}

test('a dragged reward feeds the dog only when dropped on its head', () => {
    const {context, products, aimAtDog} = browsing();
    const {handlers} = products[0];
    const down = {button:0, pointerId:1, clientX:20, clientY:60};
    const moved = {...down, clientY:20};
    handlers.pointerdown(down);
    handlers.pointermove(moved);
    handlers.pointerup(moved);
    assert.deepEqual(context.fed, []);
    handlers.pointerdown(down);
    aimAtDog();
    handlers.pointermove(moved);
    handlers.pointerup(moved);
    handlers.click({detail:1});
    assert.deepEqual(context.fed, ['Tomato cereal']);
    assert.deepEqual(context.details, []);
});

test('all rewards are available to native vertical scrolling and keyboard activation', () => {
    const {get,products,context} = browsing();
    assert.equal(products.length,8);
    assert.ok(products.every(product => !product.hidden && product.tabIndex === 0));
    assert.equal(get('vendingProducts').handlers.wheel,undefined);
    assert.equal(get('vendingProducts').handlers.keydown,undefined);
    products[6].handlers.keydown({key:'Enter',preventDefault() {},stopPropagation() {}});
    assert.deepEqual(context.details,['Tomato slice']);
});

test('scroll drags do not open reward details, while taps still do', () => {
    const {get,products,context} = browsing();
    const viewport = get('vendingProducts');
    const down = {pointerId:1,clientX:100,clientY:100};
    viewport.handlers.pointerdown(down);
    viewport.handlers.pointermove({...down,clientY:40});
    viewport.handlers.pointerup();
    products[0].handlers.click({detail:1});
    assert.deepEqual(context.details,[]);
    viewport.handlers.pointerdown(down);
    viewport.handlers.pointerup();
    products[0].handlers.click({detail:1});
    assert.deepEqual(context.details,['Tomato cereal']);
    viewport.handlers.pointerdown(down);
    viewport.handlers.pointercancel();
    products[0].handlers.click({detail:1});
    assert.equal(context.details.length,1);
});

function money(wallet = 50, credit = 0) {
    const elements = {};
    const saves = [];
    const get = id => elements[id] ||= {
        hidden:false,style:{},handlers:{},
        addEventListener(type,handler) { this.handlers[type] = handler; },
        setAttribute(name,value) { this[name] = value; }
    };
    const context = vm.createContext({
        tomatoes:wallet,vendingTomatoes:credit,
        window:{matchMedia:() => ({matches:true})},
        mainBoard:{closest:() => ({})},document:{getElementById:get},
        saveAppData() { saves.push({wallet:context.tomatoes,credit:context.vendingTomatoes}); }
    });
    vm.runInContext(source.slice(source.indexOf('const vendingMachinePanel ='), source.indexOf('function setVendingMachineOpen(')),context);
    return {context,get,saves};
}

test('editing the lower credit box transfers only the difference and validates the balance', () => {
    const {context,get,saves} = money(5000,200);
    const input = get('vendingMachineCredit');
    for (const invalid of ['', '-1', '1.5', '1e3', 'tomatoes', '5201', '9007199254740992']) {
        input.value = invalid;
        input.handlers.change();
        assert.equal(context.tomatoes,5000);
        assert.equal(context.vendingTomatoes,200);
        assert.equal(input.value,'200');
    }
    assert.equal(saves.length,0);
    input.value='1500';
    input.handlers.change();
    assert.equal(context.tomatoes,3700);
    assert.equal(context.vendingTomatoes,1500);
    input.value='1000';
    input.handlers.change();
    assert.equal(context.tomatoes,4200);
    assert.equal(context.vendingTomatoes,1000);
    input.value='0';
    input.handlers.change();
    assert.equal(context.tomatoes,5200);
    assert.equal(context.vendingTomatoes,0);
    assert.equal(saves.length,3);
    input.value='100';
    input.handlers.keydown({key:'Escape',preventDefault(){},stopPropagation(){},target:{blur(){}}});
    assert.equal(input.value,'0');
    assert.equal(saves.length,3);
    input.value='5200';
    input.handlers.keydown({key:'Enter',preventDefault(){},stopPropagation(){},target:{blur(){}}});
    assert.equal(context.tomatoes,0);
    assert.equal(context.vendingTomatoes,5200);
});

test('typed deposits animate down; reducing credit and clearing animate back to the top', () => {
    const {context,get} = money(5000,0);
    context.window.matchMedia = () => ({matches:false});
    const ghosts = [];
    const animations = [];
    context.document.body = {appendChild(ghost){ghosts.push(ghost);}};
    get('vendingTomato').getBoundingClientRect = () => ({left:10,right:30,top:10,bottom:30,width:20,height:20});
    get('vendingMachineCredit').getBoundingClientRect = () => ({left:10,right:30,top:100,bottom:120,width:20,height:20});
    get('vendingTomato').cloneNode = () => ({
        style:{},classList:{remove(){}},setAttribute(){},
        remove(){this.removed=true;},
        animate(frames,options){const animation={frames,options};animations.push(animation);return animation;}
    });
    const input = get('vendingMachineCredit');
    input.value='1500';
    input.handlers.change();
    assert.equal(ghosts.length,8);
    assert.equal(context.vendingTomatoes,1500);
    assert.equal(ghosts[0].style.left,'20px');
    assert.equal(ghosts[0].style.top,'20px');
    assert.match(animations[0].frames.at(-1).transform,/90px/);
    assert.equal(animations[0].options.delay,0);
    assert.equal(animations[7].options.delay,595);
    animations.forEach(animation=>animation.onfinish());
    assert.ok(ghosts.every(ghost=>ghost.removed));
    input.handlers.change();
    input.value='1000';
    input.handlers.change();
    assert.equal(ghosts.length,16);
    assert.equal(ghosts[8].style.top,'110px');
    assert.match(animations[8].frames.at(-1).transform,/-90px/);
    assert.equal(context.tomatoes,4000);
    input.value='6000';
    input.handlers.change();
    assert.equal(ghosts.length,16);
    get('vendingClearDeposit').handlers.click();
    assert.equal(ghosts.length,24);
    assert.equal(ghosts[16].style.top,'110px');
    assert.match(animations[16].frames.at(-1).transform,/-90px/);
    assert.equal(context.tomatoes,5000);
    assert.equal(context.vendingTomatoes,0);
    animations.slice(8).forEach(animation=>animation.onfinish());
    assert.ok(ghosts.every(ghost=>ghost.removed));
});

test('deposits transfer wallet tomatoes into credit, then purchases deduct only their price from credit', () => {
    const {context,get,saves} = money();
    for (let i=0;i<25;i++) context.spendVendingTomato();
    assert.equal(context.tomatoes,25);
    assert.equal(context.vendingTomatoes,25);
    assert.equal(get('vendingMachineCredit').value,'25');
    const chips = {dataset:{name:'Tomato chips',cost:'20'}};
    context.buyVendingProduct(chips);
    assert.equal(context.tomatoes,25);
    assert.equal(context.vendingTomatoes,5);
    assert.equal(get('vendingMachineCredit').value,'5');
    assert.match(get('vendingPurchaseStatus').textContent,/Bought Tomato chips/);
    assert.deepEqual(saves.at(-1),{wallet:25,credit:5});
    const savedCount = saves.length;
    context.buyVendingProduct(chips);
    assert.equal(context.vendingTomatoes,5);
    assert.equal(saves.length,savedCount);
    assert.match(get('vendingPurchaseStatus').textContent,/Add 15 more/);
});

test('purchases allow exact credit and reject hidden items, closed machines and invalid prices', () => {
    const {context,get,saves} = money(0,10);
    const slice = {dataset:{name:'Tomato slices',cost:'10'}};
    context.buyVendingProduct({...slice,hidden:true});
    get('vendingMachinePanel').hidden = true;
    context.buyVendingProduct(slice);
    get('vendingMachinePanel').hidden = false;
    for (const cost of ['-1','0','1.5','invalid']) context.buyVendingProduct({dataset:{name:'invalid',cost}});
    assert.equal(context.vendingTomatoes,10);
    assert.equal(saves.length,0);
    context.buyVendingProduct(slice);
    assert.equal(context.vendingTomatoes,0);
    assert.equal(context.tomatoes,0);
    assert.equal(get('vendingMachineCredit').value,'0');
    assert.equal(saves.length,1);
});

test('X returns all unspent tomatoes, clears the entry, and saves both balances once', () => {
    const {context,get,saves} = money(30,25);
    context.buyVendingProduct({dataset:{name:'Tomato chips',cost:'20'}});
    const clear = get('vendingClearDeposit');
    assert.equal(clear.disabled,false);
    get('vendingMachinePanel').hidden = true;
    clear.handlers.click();
    assert.equal(context.vendingTomatoes,5);
    get('vendingMachinePanel').hidden = false;
    clear.handlers.click();
    assert.equal(context.tomatoes,35);
    assert.equal(context.vendingTomatoes,0);
    assert.equal(get('vendingMachineCredit').value,'0');
    assert.equal(clear.disabled,true);
    assert.match(get('vendingPurchaseStatus').textContent,/Returned 5 tomatoes/);
    assert.deepEqual(saves.at(-1),{wallet:35,credit:0});
    const savedCount = saves.length;
    clear.handlers.click();
    assert.equal(context.tomatoes,35);
    assert.equal(context.vendingTomatoes,0);
    assert.equal(saves.length,savedCount);
});

test('dog head toggles vending machine, keyboard closes it, and locked screens cannot open it', () => {
    const classes = new Set();
    const sceneClasses = new Set();
    const events = {};
    const panel = {hidden:true};
    const count = {style:{}, setAttribute(name, value) { this[name] = value; }};
    const tomato = {addEventListener() {}, setAttribute() {}};
    const box = {addEventListener() {}};
    const close = {addEventListener(type, fn) { this[type] = fn; }, focus() {}};
    const head = {addEventListener(type, fn) { this[type] = fn; }, setAttribute(name, value) { this[name] = value; }, focus() {}};
    const context = vm.createContext({
        tomatoes:12, vendingTomatoes:0,
        dogHead:head,
        mainBoard:{classList:{contains:() => false}, closest:() => ({classList:{toggle(name, on) { on ? sceneClasses.add(name) : sceneClasses.delete(name); }}})},
        document:{
            body:{classList:{contains:name => classes.has(name)}},
            getElementById:id => ({vendingMachinePanel:panel, closeVendingMachine:close, vendingTomatoCount:count, vendingMachineCredit:{setAttribute() {}}, vendingTomato:tomato, vendingTomatoBox:box, subscriptionPanel:{hidden:true}}[id]),
            addEventListener(type, fn) { events[type] = fn; }
        }
    });
    vm.runInContext(source.slice(source.indexOf('const vendingMachinePanel ='), source.indexOf('function saveAppData(){')), context);
    head.click();
    assert.equal(panel.hidden, false);
    assert.equal(count.textContent, '12');
    assert.equal(head['aria-expanded'], 'true');
    assert.ok(sceneClasses.has('vending-open'));
    events.keydown({key:'Escape'});
    assert.equal(panel.hidden, true);
    context.tomatoes = 15;
    head.keydown({key:'Enter', preventDefault() {}});
    assert.equal(panel.hidden, false);
    assert.equal(count.textContent, '15');
    close.click();
    assert.equal(panel.hidden, true);
    assert.equal(sceneClasses.size, 0);
    for (const name of ['auth-locked', 'alt-bg']) {
        classes.add(name);
        head.click();
        assert.equal(panel.hidden, true);
        classes.delete(name);
    }
});

test('only drops inside the box deposit one tomato; cancelled and empty drags do not spend', () => {
    const elements = {};
    let saves = 0;
    let ghosts = 0;
    function element(id) {
        return elements[id] ||= {
            hidden:false, style:{}, handlers:{}, classList:{add() {}, remove() {}, toggle() {}},
            addEventListener(type, fn) { this.handlers[type] = fn; },
            setAttribute(name, value) { this[name] = value; },
            getBoundingClientRect() { return {left:100, right:140, top:200, bottom:240, width:40}; },
            setPointerCapture() {}, hasPointerCapture() { return false; },
            cloneNode() { ghosts++; return {
                style:{}, classList:{remove() {}}, setAttribute() {}, remove() { ghosts--; },
                animate() { return {set onfinish(fn) { fn(); }}; }
            }; }
        };
    }
    const context = vm.createContext({
        tomatoes:2, vendingTomatoes:0, saveAppData() { saves++; },
        window:{matchMedia:() => ({matches:false})},
        mainBoard:{closest:() => ({})},
        document:{getElementById:element, body:{appendChild() {}}}
    });
    vm.runInContext(source.slice(source.indexOf('const vendingMachinePanel ='), source.indexOf('function setVendingMachineOpen(')), context);
    const tomato = element('vendingTomato');
    const box = element('vendingTomatoBox');
    const pointer = {button:0, pointerId:1, clientX:120, clientY:220, preventDefault() {}};
    const start = () => tomato.handlers.pointerdown(pointer);
    start();
    tomato.handlers.pointerup({...pointer, clientX:20});
    assert.equal(context.tomatoes, 2);
    assert.equal(saves, 0);
    start();
    tomato.handlers.pointercancel(pointer);
    assert.equal(context.tomatoes, 2);
    assert.equal(ghosts, 0);
    start();
    tomato.handlers.pointermove(pointer);
    tomato.handlers.pointerup({...pointer, pointerId:2});
    assert.equal(context.tomatoes, 2);
    tomato.handlers.pointerup(pointer);
    tomato.handlers.pointerup(pointer);
    assert.equal(context.tomatoes, 1);
    assert.equal(context.vendingTomatoes, 1);
    assert.equal(element('vendingMachineCredit').value, '1');
    assert.equal(element('vendingTomatoCount').textContent, '1');
    assert.equal(saves, 1);
    box.handlers.click();
    assert.equal(context.tomatoes, 0);
    assert.equal(context.vendingTomatoes, 2);
    assert.equal(box.disabled, true);
    start();
    tomato.handlers.pointerup(pointer);
    box.handlers.click();
    assert.equal(context.tomatoes, 0);
    assert.equal(saves, 2);
    assert.equal(ghosts, 0);
});
