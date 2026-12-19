# Tomato Tails file organization

Tomato Tails uses plain HTML, CSS, and JavaScript. No build step or package installation is needed. Open `index.html` to use the current app.

## Folder layout

- `index.html`: current application page. Its URL stays at the project root so existing bookmarks, saved browser data, and installed app links keep working.
- `implementation/`: the application's JavaScript files and `style.css`.
- `implementation/fonts/`: the original custom font.
- `images/artwork/`: removed artwork. References with byte-for-byte identical copies now use the categorized folders. Some deleted artwork has no remaining duplicate and is still missing.
- `images/icons/`: browser and installed-app icons, previously in `icons/`.
- `images/website-only/`: images reserved for the website version. Files here are used only when explicitly referenced by a website page.
- `images/phone-only/`: phone-specific artwork with filenames starting with `phone`. These images are not currently referenced by the website.
- Other folders in `images/`: the categorized artwork used directly by the app. Image paths containing spaces use `%20` in URLs.
- Duplicate images loose in the project root, `icons/`, and directly inside `images/` have been removed after confirming identical copies in the image subfolders. Legacy root JavaScript and CSS now reference those retained copies. `cutedog.PNG` and `ketchup.PNG` remain at the root for the unrelated early learning pages.
- `tests/`: existing Node.js regression tests, updated to read files from `implementation/`.
- `supabase/` and root SQL files: existing backend setup, unchanged by the folder organization.

`flashcardapp.html`, `settings.html`, and `ad-preview.html` keep their existing locations and behavior. The unrelated `aboutme.html` and `girl4code.html` pages are untouched.

## Script loading order

`index.html` loads scripts in this order; keep the order when editing the page:

1. `implementation/record-order.js`
2. `implementation/snack-challenges.js`
3. `implementation/dog-fullness.js`
4. `implementation/set-goals.js`
5. The existing external Supabase browser library
6. `implementation/supabase-client.js`
7. `implementation/account-limits.js`
8. `implementation/billing.js`
9. `implementation/storage.js`
10. `implementation/categories.js`
11. `implementation/practice-timer.js`
12. `implementation/spaced-navigation.js`
13. `implementation/goal-lesson.js` (plans mixed lessons and tracks rewards; `script.js` switches between the existing practice renderers)
14. `implementation/collection-filter.js` (builds the Collection checkbox dropdown before the main script restores selections)
15. `implementation/text-card-import.js` (validates text-file cards and removes duplicates before import)
16. `implementation/script.js`
17. `implementation/goal-filter.js`
18. `implementation/ad-placement-preview.js`

The domain helpers and storage adapters load before `script.js`, which connects them to the page. `landing-intro.js` remains available in `implementation/` but is not loaded by the current application page.

## Resource paths and saved data

Image paths in HTML and JavaScript resolve relative to the HTML page, such as `images/optionspage/tomato.PNG`. CSS image paths resolve relative to the stylesheet, such as `../images/optionspage/tomato.PNG`.

`manifest.json` and `service-worker.js` stay at the project root to preserve the installed app's start URL and the service worker's scope. The service worker's cache list uses the organized paths and a new cache version so an existing installation can refresh its files.

Storage keys, authentication behavior, card logic, rewards, and saved-data formats are unchanged. Moving the implementation files does not move the page to a new browser origin or path.

## Verification

Check JavaScript syntax with PowerShell:

```powershell
Get-ChildItem implementation -File -Filter *.js | ForEach-Object { node --check $_.FullName }
node --check service-worker.js
```

Run the existing local regression suite:

```powershell
node --test tests/*.test.cjs
```

For browser testing, serve the project root with a temporary local HTTP server. Use a separate test profile or origin to avoid touching real saved data.

After artwork removal, the service worker caches only remaining files. Its cache version was increased so installed copies refresh the updated image references. Missing artwork without a duplicate is excluded from precaching to avoid blocking service worker installation.

Language and set positions are saved as `settings.languageOrder` and `settings.setOrder` arrays of stable IDs. Storage restores these positions for local, folder, and cloud loads, ignoring missing IDs and appending new records. Reordering a set only changes its position within its current language. Dragging above or below a card moves it; Shift-drop swaps positions. Alt + Up/Down moves a focused item without dragging. Delete buttons use click-to-select confirmation only; dropping a language or set onto Delete does nothing.
