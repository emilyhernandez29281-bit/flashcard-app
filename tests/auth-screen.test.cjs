const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = readFileSync(`${__dirname}/../implementation/script.js`, 'utf8');

function element() {
    const classes = new Set();
    return { value: '', classList: {
        add: (...names) => names.forEach(name => classes.add(name)),
        remove: (...names) => names.forEach(name => classes.delete(name)),
        contains: name => classes.has(name)
    }, setAttribute(name, value) { this[name] = value; } };
}

function context() {
    const ctx = { URL, Date, Math, passwordRecovery: false, lastStudiedAt: 0,
        goalCompletionDates: [], MILLISECONDS_PER_DAY: 86400000,
        dogFullness:{updatedAt:0}, renderDogFullness() {},
        upsetDogHeads: Array(8), document: { body: element(), getElementById: () => element() },
        updateDogMoodPreviewLabel() {}, setDogFrame(index) { ctx.frame = index; },
        setDogMood(day) { ctx.mood = day; },
        window: { location: { pathname: '/index.html', origin: 'https://example.com' },
            supabaseClient: { auth: { async resetPasswordForEmail(email, options) {
                ctx.resetRequest = { email, options }; return { error: null };
            } } } }
    };
    for (const name of ['signInButton', 'signUpButton', 'forgotPasswordButton', 'authEmail',
        'authPassword', 'authScreen', 'signOutButton', 'authMessage', 'authLoading', 'mainBoard', 'options',
        'userInputscreen', 'langscreen', 'setsScreen', 'scrollcards', 'ketchupMeterContainer',
        'masterFilter', 'startButton', 'dogphoto']) ctx[name] = element();
    ctx.authEmail.reportValidity = () => true;
    ctx.forgotPasswordButton.addEventListener = (_, handler) => { ctx.forgot = handler; };
    vm.createContext(ctx);
    vm.runInContext(source.slice(source.indexOf('function showMainBoardDog(){'),
        source.indexOf('\nshowMainBoardDog();')), ctx);
    vm.runInContext(source.slice(source.indexOf('function setAuthBusy('),
        source.indexOf('async function connectAuthenticatedUser(')), ctx);
    return ctx;
}

test('Start page always uses the default dog frame regardless of time away', () => {
    const ctx = context();
    ctx.lastStudiedAt = Date.now() - 4 * 86400000;
    ctx.showSignedOutApp();
    assert.equal(ctx.frame, 0);
    assert.equal(ctx.mood, undefined);
    assert.equal(ctx.authScreen.hidden, false);
    ctx.showSignedInApp({ id: 'user-1' });
    assert.equal(ctx.frame, 0);
    assert.equal(ctx.mood, undefined);
    assert.equal(ctx.authScreen.hidden, true);
    ctx.lastStudiedAt = Date.now() - 100 * 86400000;
    ctx.showSignedInApp({id:'user-1'});
    assert.equal(ctx.frame, 0);
    assert.equal(ctx.mood, undefined);
    ctx.showSignedOutApp();
    assert.equal(ctx.frame, 0);
    assert.equal(ctx.document.body.classList.contains('auth-locked'), true);
});

test('password reset requires only a valid email and preserves the app path', async () => {
    const ctx = context();
    ctx.authEmail.value = ' learner@example.com ';
    await ctx.forgot();
    assert.equal(ctx.resetRequest.email, 'learner@example.com');
    assert.equal(ctx.resetRequest.options.redirectTo, 'https://example.com/index.html?reset-password=1');
    assert.equal(ctx.forgotPasswordButton.disabled, false);
    ctx.resetRequest = null;
    ctx.authEmail.reportValidity = () => false;
    await ctx.forgot();
    assert.equal(ctx.resetRequest, null);
});

test('same-account session confirmation preserves the collection screen and hidden dog', async () => {
    const ctx = context();
    ctx.showSignedInApp({ id: 'user-1' });
    ctx.window.flashcardStorage = { mode: 'supabase' };
    ctx.document.body.classList.add('alt-bg');
    ctx.dogphoto.classList.add('hidden-dog');
    ctx.mainBoard.classList.add('hide-board');
    ctx.startButton.hidden = true;
    ctx.mood = 'unchanged';
    vm.runInContext(source.slice(source.indexOf('async function connectAuthenticatedUser('),
        source.indexOf('async function handleSignedOut(')), ctx);
    await ctx.connectAuthenticatedUser({ id: 'user-1' });
    assert.equal(ctx.document.body.classList.contains('alt-bg'), true);
    assert.equal(ctx.dogphoto.classList.contains('hidden-dog'), true);
    assert.equal(ctx.mainBoard.classList.contains('hide-board'), true);
    assert.equal(ctx.startButton.hidden, true);
    assert.equal(ctx.mood, 'unchanged');
});

test('recovery session shows password form before entering the app', () => {
    const ctx = context();
    ctx.passwordRecovery = true;
    ctx.showSignedInApp({ id: 'user-1', email: 'learner@example.com' });
    assert.equal(ctx.authScreen.hidden, false);
    assert.equal(ctx.authPassword.autocomplete, 'new-password');
    assert.equal(ctx.signInButton.textContent, 'Save password');
    assert.equal(ctx.mood, undefined);
});

test('sign-in animation clears on success or failure and stays off for password reset emails', async () => {
    const ctx = context();
    ctx.setAuthBusy(true);
    ctx.setSignInLoading(true);
    assert.equal(ctx.authLoading.hidden, false);
    assert.equal(ctx.authScreen.classList.contains('is-signing-in'), true);
    assert.equal(ctx.signInButton.disabled, true);
    ctx.showSignedInApp({ id: 'user-1' });
    assert.equal(ctx.authLoading.hidden, true);
    assert.equal(ctx.authScreen.classList.contains('is-signing-in'), false);
    ctx.setSignInLoading(true);
    ctx.showSignedOutApp('Sign in failed.');
    assert.equal(ctx.authLoading.hidden, true);
    assert.equal(ctx.authMessage.textContent, 'Sign in failed.');
    assert.equal(ctx.signInButton.disabled, false);
    await ctx.forgot();
    assert.equal(ctx.authLoading.hidden, true);
});
