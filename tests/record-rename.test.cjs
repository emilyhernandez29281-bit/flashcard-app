const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function setup(answer, save = async () => {}) {
    const app = {inert:false};
    const context = vm.createContext({
        creationSaving:false,activeAuthUserId:'user',namePopup:{open:false},
        languages:[{id:'en',name:'English'},{id:'es',name:'Spanish'}],
        sets:[{id:'a',languageId:'en',name:'Basics'},{id:'b',languageId:'en',name:'Travel'},{id:'c',languageId:'es',name:'Food'}],
        cards:[{id:'card',languageId:'en',setId:'a',word:'hello'}],
        document:{getElementById:()=>app},signOutButton:{disabled:false},
        setDeleteSelectionMode(){},updateAccountUsage(){},
        showLimitMessage(message){context.message=message;},
        requestRecordName(kind, exists, validate, initialName){
            context.dialog={kind,exists,initialName};return Promise.resolve(answer);
        },
        getAppData(){return {languages:context.languages,sets:context.sets,cards:context.cards};},
        window:{flashcardStorage:{async save(data){context.saved=data;await save(data);}}},
        renderlanguagebtns(){context.rendered='language';},renderSets(){context.rendered='set';}
    });
    const start=source.indexOf('async function renameRecord(');
    vm.runInContext(source.slice(start,source.indexOf('document.getElementById("namePopupForm")',start)),context);
    return context;
}

test('language rename prefills its name and preserves IDs, sets and cards',async()=>{
    const ctx=setup('French');
    await ctx.renameRecord('language','en');
    assert.equal(ctx.dialog.initialName,'English');
    assert.equal(ctx.dialog.exists('SPANISH'),true);
    assert.equal(ctx.dialog.exists('english'),false);
    assert.equal(ctx.languages[0].name,'French');
    assert.equal(ctx.languages[0].id,'en');
    assert.equal(ctx.saved.languages[0].name,'French');
    assert.equal(ctx.cards[0].languageId,'en');
    assert.equal(ctx.sets[0].languageId,'en');
    assert.equal(ctx.rendered,'language');
});

test('set names must be unique within their language and can match another language',async()=>{
    const ctx=setup('Food');
    await ctx.renameRecord('set','a');
    assert.equal(ctx.dialog.initialName,'Basics');
    assert.equal(ctx.dialog.exists('TRAVEL'),true);
    assert.equal(ctx.dialog.exists('Food'),false);
    assert.equal(ctx.sets[0].name,'Food');
    assert.equal(ctx.sets[0].id,'a');
    assert.equal(ctx.cards[0].setId,'a');
    assert.equal(ctx.rendered,'set');
});

test('cancelling, unchanged names and duplicates do not save or change records',async()=>{
    for(const name of [null,'English','SPANISH']) {
        const ctx=setup(name);
        await ctx.renameRecord('language','en');
        assert.equal(ctx.languages[0].name,'English');
        assert.equal(ctx.saved,undefined);
    }
});

test('failed persistence retains the old name and restores interaction',async()=>{
    const ctx=setup('French',async()=>{throw new Error('Offline');});
    await ctx.renameRecord('language','en');
    assert.equal(ctx.languages[0].name,'English');
    assert.equal(ctx.message,'Offline');
    assert.equal(ctx.creationSaving,false);
    assert.equal(ctx.signOutButton.disabled,false);
});

test('rename is displayed only after successful saving',async()=>{
    let finish;
    let signalStarted;
    const started=new Promise(resolve=>{signalStarted=resolve;});
    const ctx=setup('French',()=>new Promise(resolve=>{finish=resolve;signalStarted();}));
    const saving=ctx.renameRecord('language','en');
    await started;
    assert.equal(ctx.languages[0].name,'English');
    assert.equal(ctx.creationSaving,true);
    finish();
    await saving;
    assert.equal(ctx.languages[0].name,'French');
    assert.equal(ctx.creationSaving,false);
});

test('language and set right-click handlers open the correct rename dialog',()=>{
    for(const [renderName,endMarker,kind,record] of [
        ['renderlanguagebtns','let wasDragging =', 'language',{id:'en',name:'English'}],
        ['renderSets','addSetBtn.addEventListener', 'set',{id:'a',name:'Basics',languageId:'en'}]
    ]) {
        const buttons=[];
        const container={appendChild(button){buttons.push(button);}};
        const ctx=vm.createContext({
            languages:[record],sets:[record],currentLanguage:'en',updateAccountUsage(){},updateSetUsageBars(){},updateSetDailyGoalBars(){},
            langoptions:container,setsContainer:container,
            document:{createElement(){return {dataset:{},classList:{add(){}},handlers:{},addEventListener(type,fn){this.handlers[type]=fn;}};}},
            renameRecord(type,id){ctx.request={type,id};}
        });
        const start=source.indexOf(`function ${renderName}(`);
        vm.runInContext(source.slice(start,source.indexOf(endMarker,start)),ctx);
        ctx[renderName]();
        let prevented=false;
        buttons[0].handlers.contextmenu({preventDefault(){prevented=true;}});
        assert.ok(prevented);
        assert.equal(ctx.request.type,kind);
        assert.equal(ctx.request.id,record.id);
    }
});
