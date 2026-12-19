const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function calendarContext(showMonths = false) {
    const handlers = {};
    const ctx = vm.createContext({
        collectionCalendarMonth: null, collectionCalendarYear: null,
        collectionCalendarShowingMonths: showMonths,
        goalCompletionDates: ['2026-02-14'],
        getLocalDateKey(date) {
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        },
        notesContainer: {
            innerHTML: '',
            addEventListener(type, handler) { handlers[type] = handler; },
            querySelector() { return { focus() {} }; }
        }
    });
    vm.runInContext(source.slice(source.indexOf('let collectionCalendarSearchDate ='), source.indexOf('const expandedSentenceCards =')), ctx);
    ctx.clickArrow = step => handlers.click({ target: { closest: selector => selector === '[data-calendar-step]' ? { dataset: { calendarStep: String(step) } } : null } });
    ctx.jumpYear = year => handlers.change({ target: { value: String(year), matches: selector => selector === '.collection-hotdog-year' } });
    ctx.pickMonth = month => handlers.click({ target: { closest: selector => selector === '[data-calendar-month]' ? { dataset: { calendarMonth: String(month) } } : null } });
    ctx.allMonths = () => handlers.click({ target: { closest: selector => selector === '[data-calendar-months]' ? {} : null } });
    return ctx;
}

test('date search opens the matching month and highlights the day, including earned tomatoes', () => {
    const ctx = calendarContext(true);
    assert.equal(ctx.searchCollectionDate('02/14/26'), true);
    ctx.renderCollectionCalendar();
    assert.equal(ctx.collectionCalendarMonth, 1);
    assert.equal(ctx.collectionCalendarYear, 2026);
    assert.equal(ctx.collectionCalendarShowingMonths, false);
    assert.match(ctx.notesContainer.innerHTML, /earned-tomato" data-date-search-match="true" aria-current="date"/);
    assert.equal(ctx.searchCollectionDate('022928'), true);
    ctx.renderCollectionCalendar();
    assert.match(ctx.notesContainer.innerHTML, /data-date-search-match="true" aria-current="date">29<\/span>/);
    assert.match(ctx.notesContainer.innerHTML, /February 2028/);
    assert.equal(ctx.searchCollectionDate('12/31/2027'), true);
    ctx.renderCollectionCalendar();
    assert.match(ctx.notesContainer.innerHTML, /December 2027/);
});

test('partial and invalid dates do not navigate, and clearing removes the highlight', () => {
    const ctx = calendarContext(true);
    ctx.searchCollectionDate('02/14/26');
    for (const value of ['', '02', '02/14', '02/14/2', '02/29/27', '04/31/26', '13/13/26', '01/00/26', '02/14/25', 'February 29, 2027', 'Unknown 14 2026']) {
        assert.equal(ctx.searchCollectionDate(value), false, value);
        assert.equal(ctx.collectionCalendarMonth, 1);
        assert.equal(ctx.collectionCalendarYear, 2026);
        ctx.renderCollectionCalendar();
        assert.doesNotMatch(ctx.notesContainer.innerHTML, /data-date-search-match/);
    }
});

test('date search accepts month names and both numeric date orders with short and full years', () => {
    const ctx = calendarContext(true);
    for (const value of ['December 15, 2026', 'december 15 26', '15 December 2026', '15/12/26', '15/12/2026', '12/15/26', '12/15/2026']) {
        assert.equal(ctx.searchCollectionDate(value), true, value);
        assert.equal(ctx.collectionCalendarMonth, 11, value);
        assert.equal(ctx.collectionCalendarYear, 2026, value);
        assert.equal(vm.runInContext('collectionCalendarSearchDate', ctx), '2026-12-15', value);
    }
    assert.equal(ctx.searchCollectionDate('03/04/26'), true);
    assert.equal(vm.runInContext('collectionCalendarSearchDate', ctx), '2026-03-04');
    assert.equal(ctx.searchCollectionDate('29/02/28'), true);
    assert.equal(vm.runInContext('collectionCalendarSearchDate', ctx), '2028-02-29');
});

test('calendar defaults to the current month and renders only the sleeping bread calendar', () => {
    const ctx = calendarContext();
    ctx.renderCollectionCalendar();
    const today = new Date();
    assert.equal(ctx.collectionCalendarMonth, today.getMonth());
    assert.equal(ctx.collectionCalendarYear, today.getFullYear());
    assert.match(ctx.notesContainer.innerHTML, /breadsleeping\.png/);
    assert.match(ctx.notesContainer.innerHTML, /data-calendar-step="-1"[^>]*><img src="images\/collectionpage%20images\/calendar%20section\/leftcalendarbutton\.png"/);
    assert.match(ctx.notesContainer.innerHTML, /data-calendar-step="1"[^>]*><img src="images\/collectionpage%20images\/calendar%20section\/rightcalendarbutton\.png"/);
    assert.doesNotMatch(ctx.notesContainer.innerHTML, /realmonthhotdog|collection-month-grid|Back to all months/);
    assert.match(ctx.notesContainer.innerHTML, /<h2 id="selectedCollectionMonth" class="collection-calendar-month-title"/);
    assert.doesNotMatch(ctx.notesContainer.innerHTML, /<select|collection-calendar-year-trigger/);
});

test('Calendar opens a box of twelve months; a hot dog opens its calendar and All months returns', () => {
    const ctx = calendarContext(true);
    ctx.renderCollectionCalendar();
    assert.match(ctx.notesContainer.innerHTML, /hotdogbox\.png/);
    assert.match(ctx.notesContainer.innerHTML, /hotdogboxlabel\.png/);
    assert.equal((ctx.notesContainer.innerHTML.match(/data-calendar-month="\d+"/g) || []).length, 12);
    assert.equal((ctx.notesContainer.innerHTML.match(/realmonthhotdog\.png/g) || []).length, 12);
    for (let month = 0; month < 12; month++) {
        ctx.pickMonth(month);
        assert.equal(ctx.collectionCalendarMonth, month);
        assert.equal(ctx.collectionCalendarShowingMonths, false);
        assert.match(ctx.notesContainer.innerHTML, /breadsleeping\.png/);
        assert.match(ctx.notesContainer.innerHTML, /data-calendar-months/);
        const monthName = vm.runInContext(`collectionMonths[${month}][0]`, ctx);
        assert.ok(ctx.notesContainer.innerHTML.includes(`>${monthName} ${ctx.collectionCalendarYear}</h2>`));
        ctx.allMonths();
        assert.equal(ctx.collectionCalendarShowingMonths, true);
        assert.match(ctx.notesContainer.innerHTML, /hotdogbox\.png/);
    }
    ctx.jumpYear(2028);
    assert.match(ctx.notesContainer.innerHTML, /View February 2028/);
    ctx.pickMonth(1);
    assert.equal((ctx.notesContainer.innerHTML.match(/class="collection-calendar-day(?: earned-tomato)?"/g) || []).length, 29);
});

test('the month picker raises only the current month in the current year', () => {
    const ctx = calendarContext(true);
    const today = new Date();
    ctx.renderCollectionCalendar();
    assert.match(ctx.notesContainer.innerHTML, new RegExp(`data-calendar-month="${today.getMonth()}" aria-current="date"`));
    assert.equal((ctx.notesContainer.innerHTML.match(/aria-current="date"/g) || []).length, 1);
    ctx.jumpYear(today.getFullYear() + 1);
    assert.doesNotMatch(ctx.notesContainer.innerHTML, /aria-current="date"/);
    ctx.jumpYear(today.getFullYear());
    assert.match(ctx.notesContainer.innerHTML, new RegExp(`data-calendar-month="${today.getMonth()}" aria-current="date"`));
});

test('arrows cross year boundaries and restore the previous month', () => {
    const ctx = calendarContext();
    ctx.collectionCalendarMonth = 11;
    ctx.collectionCalendarYear = 2026;
    ctx.clickArrow(1);
    assert.equal(ctx.collectionCalendarMonth, 0);
    assert.equal(ctx.collectionCalendarYear, 2027);
    assert.match(ctx.notesContainer.innerHTML, /January 2027/);
    ctx.clickArrow(-1);
    assert.equal(ctx.collectionCalendarMonth, 11);
    assert.equal(ctx.collectionCalendarYear, 2026);
});

test('picking a month preserves the year, earned tomatoes and leap days', () => {
    const ctx = calendarContext();
    ctx.collectionCalendarYear = 2026;
    ctx.pickMonth(1);
    assert.match(ctx.notesContainer.innerHTML, /February 2026/);
    assert.match(ctx.notesContainer.innerHTML, /February 14: daily goal achieved/);
    assert.match(ctx.notesContainer.innerHTML, />February 2026<\/h2>/);
    const weekdayLabels = [...ctx.notesContainer.innerHTML.matchAll(/<span aria-label="(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)" title="\1">([SMTWF])<\/span>/g)];
    assert.deepEqual(weekdayLabels.map(match => match[1]), ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    assert.equal(weekdayLabels.map(match => match[2]).join(' '), 'S M T W T F S');
    assert.equal((ctx.notesContainer.innerHTML.match(/class="collection-calendar-day(?: earned-tomato)?"/g) || []).length, 28);
    ctx.collectionCalendarYear = 2028;
    ctx.pickMonth(1);
    assert.equal((ctx.notesContainer.innerHTML.match(/class="collection-calendar-day(?: earned-tomato)?"/g) || []).length, 29);
    ctx.pickMonth(12);
    assert.equal(ctx.collectionCalendarMonth, 1);
});

test('box year dropdown preserves the selected year when opening a month', () => {
    const ctx = calendarContext(true);
    ctx.collectionCalendarMonth = 1;
    ctx.jumpYear(2028);
    assert.equal(ctx.collectionCalendarMonth, 1);
    assert.equal(ctx.collectionCalendarYear, 2028);
    assert.match(ctx.notesContainer.innerHTML, /value="2028" selected>2028<\/option>/);
    ctx.pickMonth(1);
    assert.match(ctx.notesContainer.innerHTML, />February 2028<\/h2>/);
    assert.equal((ctx.notesContainer.innerHTML.match(/class="collection-calendar-day(?: earned-tomato)?"/g) || []).length, 29);
    assert.doesNotMatch(ctx.notesContainer.innerHTML, /earned-tomato/);
    ctx.allMonths();
    ctx.jumpYear(2026);
    ctx.pickMonth(1);
    assert.match(ctx.notesContainer.innerHTML, /February 14: daily goal achieved/);
    ctx.jumpYear('invalid');
    assert.equal(ctx.collectionCalendarYear, 2026);
    ctx.jumpYear(2025);
    assert.equal(ctx.collectionCalendarYear, 2026);
    ctx.allMonths();
    const yearMenu = ctx.notesContainer.innerHTML.match(/<select class="collection-calendar-year-select collection-hotdog-year"[^>]*>([\s\S]*?)<\/select>/)[1];
    const years = [...yearMenu.matchAll(/value="(\d+)"/g)].map(match => Number(match[1]));
    assert.equal(years[0], 2026);
    assert.ok(years.every(year => year >= 2026));
    ctx.pickMonth(0);
    ctx.collectionCalendarMonth = 0;
    ctx.clickArrow(-1);
    assert.equal(ctx.collectionCalendarYear, 2026);
    assert.equal(ctx.collectionCalendarMonth, 0);
});
