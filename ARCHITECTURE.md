# Tomato Tails architecture

Tomato Tails stays intentionally small: it is plain HTML, CSS, and JavaScript with no build step. The code is divided by responsibility so a change normally has one clear home.

## Dependency direction

The scripts are loaded in this order:

1. `config.js` defines stable application settings.
2. `utils.js` provides general-purpose pure helpers.
3. `domain.js` contains rules that operate on application state.
4. `storage.js` loads, migrates, validates, and saves state.
5. `views.js` converts state into escaped HTML templates.
6. `app.js` connects browser events to domain, storage, and views.

Earlier layers do not depend on later layers. All public functions live under the single `window.TomatoTails` namespace so the app can be opened with a `file://` URL.

## Where new functionality belongs

- Add a shared category or asset path in `config.js`.
- Add a reusable calculation or state rule in `domain.js`.
- Add data compatibility and validation in `storage.js`.
- Add or change page markup in `views.js`.
- Add event wiring and workflows in `app.js`.
- Add visual rules in `styles/main.css`.
- Add tests for state rules in `tests/`.

Keep stored data backward compatible. If the state shape changes, introduce an explicit new version and migration rather than silently overwriting `tomatoTailsStateV2`.

## State ownership

`app.js` owns the current application state and temporary UI state. Persistent state is passed explicitly to domain, storage, and view functions. Study-session sets are temporary and are never serialized. User-entered strings are escaped by view helpers before they enter an HTML template.

## Adding a screen

1. Create a render function in `views.js`.
2. Add the screen to `getCurrentScreenMarkup` and the document-title map in `app.js`.
3. Add an event-delegated action in `actionHandlers` if the screen has controls.
4. Add responsive styles and a focused test for any new state rule.
