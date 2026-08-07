# Tomato Tails Flashcards

Tomato Tails is a small language-learning app made with plain HTML, CSS, and JavaScript. You can organize flashcards by language and study set, track which cards are learned, and earn tomatoes to feed a pixel-art dog.

## Open the app

Double-click `flashcardapp.html`. It will open the finished app in `flashcardapp2.html`.

No installation, account, package, or build command is required.

## How to use it

1. Select **Start**, then choose or create a language.
2. Choose or create a set for a topic such as Basics, Travel, Food, or Lesson 1.
3. Select **Create**, **Practice**, or **Collection** for that set.
4. In Collection, use the gold and pink stars to mark cards as mastered or still learning.
5. Search by text or filter the tomato-card grid by mastery and category.
6. Start a practice round and think of the meaning before revealing it.
7. Each revealed card earns one tomato for that study round.
8. Choose **Still learning** or **Mastered** before moving on.
9. Reach the daily goal to make the dog happy and full.

## Saving progress

Cards and progress are saved automatically in the browser's local storage. They should still be there after refreshing or reopening the page.

Because there is no account or server, the data belongs only to that browser on that device. Clearing browser data can remove it.

## Project structure

```text
assets/images/       Images used by the active app
js/
  config.js          Shared categories, storage key, and asset paths
  utils.js           Small reusable, side-effect-free helpers
  domain.js          Flashcard, daily progress, and dog mood rules
  storage.js         Local storage, validation, and legacy migration
  views.js           Accessible HTML templates
  app.js             Event handling, navigation, and feature workflows
styles/main.css      Complete design and responsive layout
tests/               Dependency-free Node tests for core rules
flashcardapp2.html   Main application page
flashcardapp.html    Convenient local entry page
```

The scripts use one `TomatoTails` browser namespace and load in dependency order. This keeps responsibilities separate without ES-module imports, which some browsers block when an HTML file is opened directly from the file system.

See `ARCHITECTURE.md` for guidance on where to add new features.

## Technology

- HTML provides the page structure.
- CSS controls the appearance and mobile layout.
- JavaScript handles interactions and saves data with `localStorage`.

The project intentionally does not use a framework or external package.

## Verify a change

Run the core tests with:

```powershell
node --test tests/*.test.js
```

You can also check every JavaScript file without running the app:

```powershell
Get-ChildItem js -File | ForEach-Object { node --check $_.FullName }
```

## Current limitation

There is no online account, syncing, or automatic backup. Adding those features later would require a server or cloud service and is outside the current simple, local-only design.
