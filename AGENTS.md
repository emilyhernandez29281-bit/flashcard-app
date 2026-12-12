# AGENTS.md

## Project purpose

Tomato Tails is a beginner-built language flashcard app. Users organize cards by language and study set, mark cards as learned or still learning, and earn one tomato when they reveal a card's meaning. Their daily tomato goal feeds a pixel-art dog and changes the dog's mood.

Preserve this purpose and the friendly pixel-art personality when making changes.

## Technical boundaries

- Keep the app plain HTML, CSS, and JavaScript.
- Do not add frameworks, build tools, packages, servers, databases, or account systems unless the user explicitly asks for them.
- The app must continue to work by opening the HTML locally in a modern browser.
- Prefer small, readable functions and familiar browser APIs.
- Add comments only when they explain a decision that would otherwise be difficult for a beginner to understand.
- Do not introduce minified or generated source files.

## Main files

- `index.html` is the current main application page.
- `flashcardapp.html` is an earlier entry page; preserve its existing behavior.
- `implementation/style.css` contains the complete application design and responsive layout.
- `implementation/` contains the application's JavaScript and `fonts/`. Keep the dependency order documented in `ARCHITECTURE.md`.
- `images/` contains the user's original pixel-art assets, with formerly loose artwork in `images/artwork/` and app icons in `images/icons/`. Reuse them when practical and do not delete or replace them without checking every reference.
- `girl4code.html` and `aboutme.html` are unrelated early learning pages. They are not part of the active app. Leave them alone unless the user specifically asks to update or remove them.

## Product behavior to preserve

The app must let a user:

1. Create and delete languages.
2. Create and delete study sets within a language.
3. Create and delete flashcards within a set.
4. Give each card a word or phrase, a hidden meaning, and a category.
5. Search and filter cards by text, learning status, and category.
6. Mark a card as `learning` or `learned`.
7. Study learning cards or review every card in a set.
8. Reveal a meaning before rating the card.
9. Earn exactly one tomato per card reveal in a single study round.
10. See daily progress, lifetime tomatoes, and the current daily goal.
11. See the dog become happier as daily progress increases.
12. See a clear success state when the daily goal is reached.
13. Keep data after refreshing or reopening the app.

Do not remove or silently change these behaviors unless the user explicitly requests it.

## Data and persistence

- Application data is stored locally under the `tomatoTailsStateV2` localStorage key.
- The main state contains `languages`, `sets`, `cards`, `stats`, and `selection`.
- Languages, sets, and cards use stable IDs. Cards reference their parent language and set by ID.
- Card status values are `learning` and `learned`.
- Daily progress uses the user's local calendar date, not UTC.
- A new day resets today's reviewed-card count and hungry-dog progress, but must not erase lifetime tomatoes or cards.
- The existing migration code reads the older `cards`, `languages`, `tomatoes`, and `sessionGoal` keys. Keep this migration unless compatibility is intentionally being removed.
- Hidden legacy placeholder cards are converted into real sets and must never appear in study sessions.
- Treat saved data as potentially incomplete. Validate it before using it and avoid crashes caused by missing fields.
- Never clear or overwrite user data as part of ordinary startup or testing.

## Study and reward rules

- A study queue contains unique card IDs and is shuffled at the start of a round.
- Learning mode prefers cards whose status is `learning`.
- If every card is learned, learning mode may fall back to reviewing the whole set with a clear message.
- Revealing a card awards one tomato only once within that round, even if the user presses the reveal shortcut again.
- Starting a new round allows the card to be studied and rewarded again.
- Skipping an unrevealed card does not award a tomato.
- Changing a card's learning status does not itself award a tomato.
- Reaching the daily goal records at most one goal completion for that date.

## Usability and accessibility

- Keep Home, Library, and Study navigation visible and understandable.
- Every form control needs a visible label.
- Every interactive control needs an accessible name and a keyboard-accessible equivalent.
- Do not rely on drag-and-drop, hover, color, or an image alone to communicate an action.
- Destructive actions need a clear confirmation that explains what related data will be deleted.
- Maintain logical heading order, useful image alternative text, visible keyboard focus, and the skip link.
- Status and confirmation messages should use appropriate live regions.
- Escape user-entered text before inserting it into HTML templates.
- Tap targets should remain at least about 44 pixels high.
- Honor `prefers-reduced-motion`.

## Design and responsive layout

- Keep the warm tomato, cream, peach, and green palette and rounded card style.
- Use the dog artwork as the main character without allowing it to overwhelm the study content.
- Prefer normal document flow, CSS Grid, and Flexbox over absolute positioning.
- The app must remain usable at widths down to 320 pixels.
- Avoid horizontal scrolling at common mobile widths.
- Forms should become single-column on small screens.
- Preserve readable contrast and avoid placing text directly over detailed artwork.

## Code style

- Use `const` by default and `let` only for values that are reassigned.
- Use descriptive names such as `selectedSet`, `dailyGoal`, and `renderCardList`.
- Keep DOM lookup, state updates, persistence, and rendering responsibilities easy to distinguish.
- Prefer event delegation for dynamic content rather than attaching many document-level listeners.
- Keep user text out of unescaped `innerHTML`.
- Avoid debug logging in committed code, except useful warnings for real failures such as storage errors.
- Avoid duplicate IDs and inline CSS or JavaScript.
- Keep functions focused; extract a helper when the same rule is used in multiple places.

## Verification checklist

After a meaningful change, perform checks proportional to the change. For changes to core behavior, verify all of the following:

- Run `Get-ChildItem implementation -File -Filter *.js | ForEach-Object { node --check $_.FullName }` and `node --check service-worker.js`.
- Open `index.html` through a small local HTTP server when browser testing is available.
- Confirm the browser console contains no errors or warnings caused by the app.
- Create a language and set.
- Add a valid card and confirm duplicate-card validation.
- Search and filter the card list.
- Change a card between learning and learned.
- Start a study round and reveal a card.
- Confirm one reveal adds exactly one lifetime tomato and one daily tomato.
- Confirm a second reveal attempt for the same card in the same round adds nothing.
- Complete a round and check the completion summary.
- Reach a small temporary daily goal and check the happy-dog state.
- Reload and confirm cards, statuses, totals, and the goal persist.
- Test at approximately 390 pixels wide and confirm there is no horizontal overflow.
- Test deletion cancellation and confirmed cascading deletion.

Use temporary browser data for testing. Do not remove or reset the user's real saved data.

## Change discipline

- Inspect the current files and behavior before editing.
- Preserve unrelated user work and artwork.
- Keep changes focused on the user's request.
- Prefer improving the existing structure over creating parallel versions of the app.
- If a requested feature would require cloud storage, authentication, deployment, paid services, or external actions, explain that boundary and ask before proceeding.
