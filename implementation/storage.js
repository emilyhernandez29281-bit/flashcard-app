(function () {
    "use strict";

    // Change defaultMode to "folder" when folder storage should be primary.
    // Browsers cannot accept an absolute Windows path here. The picker starts in
    // Downloads and remembers the folder the user authorizes the first time.
    const STORAGE_CONFIG = Object.freeze({
        defaultMode: "local",
        dataDirectoryName: "flashcard-data",
        folderPickerId: "flashcard-app-project-folder",
        folderPickerStartIn: "downloads"
    });

    const APP_DATA_KEY = "flashcardAppData";
    const CLOUD_MIGRATION_OWNER_KEY = "flashcardCloudMigrationOwner";
    const DATABASE_NAME = "flashcardStorage";
    const HANDLE_STORE = "handles";
    const DIRECTORY_HANDLE_KEY = "flashcardDirectory";

    function createEmptyData() {
        return {
            languages: [],
            sets: [],
            cards: [],
            settings: {
                sessionGoal: 10,
                lastStudiedAt: 0,
                tomatoes: 0,
                vendingTomatoes: 0,
                masterFilterValue: "all",
                goalCompletionDates: [],
                categoriesBySet: {},
                categoryColorsBySet: {},
                defaultCategoriesBySet: {},
                showPronunciationField: true,
                showSentenceField: true,
                showCategoryField: true,
                showTablePronunciationColumn: true,
                showTablePropertyColumn: true,
                showTableSentenceRows: true,
                cardSentences: {},
                practiceReverseSides: false,
                practiceShowPronunciation: false,
                practiceShowCategory: false,
                practiceTypingEnabled: false,
                practiceShowTimer: true,
                practiceTimerDurationMs: 10 * 60000,
                practiceCardFilter: "all",
                spacedRepetitionSchedule: {}
            }
        };
    }

    function createRecordId() {
        if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, character => {
            const random = Math.floor(Math.random() * 16);
            const value = character === "x" ? random : (random & 0x3) | 0x8;
            return value.toString(16);
        });
    }

    function normalizeData(data) {
        const defaults = createEmptyData();
        const source = data && typeof data === "object" ? data : {};
        const settings = source.settings && typeof source.settings === "object"
            ? source.settings
            : {};

        const languages = [];
        const languagesById = new Map();
        const languagesByName = new Map();
        const sets = [];
        const setsById = new Map();
        const setsByLanguageAndName = new Map();

        function ensureLanguage(value, preferredId) {
            const rawName = typeof value === "string" ? value : value?.name;
            const name = String(rawName || "").trim();
            if (!name) return null;

            const suppliedId = preferredId || (typeof value === "object" ? value?.id : null);
            if (suppliedId && languagesById.has(suppliedId)) return languagesById.get(suppliedId);

            const nameKey = name.toLocaleLowerCase();
            if (languagesByName.has(nameKey)) return languagesByName.get(nameKey);

            const language = { id: suppliedId || createRecordId(), name };
            languages.push(language);
            languagesById.set(language.id, language);
            languagesByName.set(nameKey, language);
            return language;
        }

        function resolveLanguage(card) {
            if (card?.languageId && languagesById.has(card.languageId)) {
                return languagesById.get(card.languageId);
            }
            if (card?.language && typeof card.language === "string") {
                return ensureLanguage(card.language, card.languageId);
            }
            return null;
        }

        function ensureSet(value, language, preferredId) {
            if (!language) return null;
            const rawName = typeof value === "string" ? value : value?.name;
            const name = String(rawName || "Default Set").trim() || "Default Set";
            const suppliedId = preferredId || (typeof value === "object" ? value?.id : null);

            if (suppliedId && setsById.has(suppliedId)) return setsById.get(suppliedId);

            const setKey = `${language.id}:${name.toLocaleLowerCase()}`;
            if (setsByLanguageAndName.has(setKey)) return setsByLanguageAndName.get(setKey);

            const set = { id: suppliedId || createRecordId(), languageId: language.id, name };
            sets.push(set);
            setsById.set(set.id, set);
            setsByLanguageAndName.set(setKey, set);
            return set;
        }

        (Array.isArray(source.languages) ? source.languages : []).forEach(language => {
            ensureLanguage(language);
        });

        (Array.isArray(source.sets) ? source.sets : []).forEach(set => {
            const language = set?.languageId
                ? languagesById.get(set.languageId)
                : ensureLanguage(set?.language);
            ensureSet(set, language, set?.id);
        });

        const cards = (Array.isArray(source.cards) ? source.cards : []).flatMap(card => {
            if (!card || typeof card !== "object") return [];

            let set = card.setId ? setsById.get(card.setId) : null;
            let language = set ? languagesById.get(set.languageId) : resolveLanguage(card);

            if (!language && card.languageId) {
                language = languagesById.get(card.languageId);
            }
            if (!language) language = ensureLanguage("Uncategorized", card.languageId);

            if (!set) {
                set = ensureSet(card.set || "Default Set", language, card.setId);
            }

            const isLegacyPlaceholder = card.word === "_placeholder_" &&
                card.definition === "__placeholder__";
            if (isLegacyPlaceholder) return [];

            const cardId = card.id || createRecordId();
            const normalizedCard = {
                ...card,
                id: cardId,
                languageId: language.id,
                setId: set.id,
                word: String(card.word || ""),
                definition: String(card.definition || ""),
                pronunciation: String(card.pronunciation || ""),
                sentence: String(card.sentence || settings.cardSentences?.[cardId] || ""),
                category: Array.isArray(card.category) ? JSON.stringify(card.category) : String(card.category ?? "other"),
                status: card.status === "mastered" ? "mastered" : "new",
                hidden: card.hidden === true
            };
            delete normalizedCard.language;
            delete normalizedCard.set;
            return [normalizedCard];
        });

        function restoreOrder(records, order) {
            const ids = [...new Set((Array.isArray(order) ? order : []).filter(id => typeof id === "string"))];
            const positions = new Map(ids.map((id, index) => [id, index]));
            records.sort((a, b) => (positions.get(a.id) ?? ids.length) - (positions.get(b.id) ?? ids.length));
        }
        restoreOrder(languages, settings.languageOrder);
        restoreOrder(sets, settings.setOrder);

        return {
            languages,
            sets,
            cards,
            settings: {
                languageOrder: languages.map(language => language.id),
                setOrder: sets.map(set => set.id),
                // Migrate the former shared list once for existing sets. Later sets start empty.
                categoriesBySet: Object.fromEntries(sets.map(set => {
                    const scoped = settings.categoriesBySet;
                    const values = scoped && typeof scoped === "object"
                        ? (Object.hasOwn(scoped, set.id) ? scoped[set.id] : [])
                        : (Array.isArray(settings.categories) ? settings.categories : ["noun", "verb", "adjective", "adverb", "other"]);
                    return [set.id, [...new Set((Array.isArray(values) ? values : [])
                        .filter(value => typeof value === "string")
                        .map(value => value.trim())
                        .filter(value => value && value.length <= 30 && !["all", "mastered", "unmastered"].includes(value.toLowerCase())))]];
                })),
                sessionGoal: Number(settings.sessionGoal) || defaults.settings.sessionGoal,
                setGoals: globalThis.SetGoals?.normalize(settings.setGoals) || {},
                defaultCategoriesBySet: Object.fromEntries(sets.map(set => {
                    const scoped = settings.categoriesBySet;
                    const available = scoped && typeof scoped === "object" ? scoped[set.id]
                        : settings.categories || ["noun", "verb", "adjective", "adverb", "other"];
                    const valid = new Set((Array.isArray(available) ? available : []).filter(name => typeof name === "string").map(name => name.trim()));
                    const selected = settings.defaultCategoriesBySet?.[set.id];
                    return [set.id, [...new Set((Array.isArray(selected) ? selected : [])
                        .filter(name => typeof name === "string").map(name => name.trim())
                        .filter(name => valid.has(name) && name && name.length <= 30 && !["all", "mastered", "unmastered"].includes(name.toLowerCase())))]];
                })),
                categoryColorsBySet: Object.fromEntries(sets.map(set => [set.id,
                    Object.fromEntries(Object.entries(settings.categoryColorsBySet?.[set.id] || {})
                        .filter(([name, color]) => name.trim() && name.trim().length <= 30 && typeof color === "string" && /^#[\da-f]{6}$/i.test(color))
                        .map(([name, color]) => [name.trim(), color.toLowerCase()]))
                ])),
                categories: Array.isArray(settings.categories)
                    ? [...new Set(settings.categories.filter(value => typeof value === "string")
                        .map(value => value.trim())
                        .filter(value => value && value.length <= 30 && !["all", "mastered", "unmastered"].includes(value.toLowerCase())))]
                    : ["noun", "verb", "adjective", "adverb", "other"],
                sessionGoalMode: settings.sessionGoalMode === "master" ? "master" : "study",
                lastStudiedAt: Math.max(0, Number(settings.lastStudiedAt) || 0),
                dogFullness: globalThis.DogFullness?.normalize(settings.dogFullness, Number(settings.lastStudiedAt) || 0),
                tomatoes: Number(settings.tomatoes) || 0,
                vendingTomatoes: Number.isFinite(Number(settings.vendingTomatoes)) ? Math.max(0, Math.floor(Number(settings.vendingTomatoes))) : 0,
                snackChallenges: globalThis.SnackChallenges?.normalize(settings.snackChallenges) || {reviews:0, days:[], claimed:{}},
                masterFilterValue: settings.masterFilterValue || "all",
                masterFilterValues: Array.isArray(settings.masterFilterValues)
                    ? [...new Set(settings.masterFilterValues.filter(value => typeof value === "string" && value !== "all"))]
                    : [settings.masterFilterValue || "all"],
                goalCompletionDates: Array.isArray(settings.goalCompletionDates)
                    ? [...new Set(settings.goalCompletionDates.filter(date => typeof date === "string"))]
                    : [],
                showPronunciationField: settings.showPronunciationField !== false,
                showSentenceField: settings.showSentenceField !== false,
                showCategoryField: settings.showCategoryField !== false,
                showTablePronunciationColumn: settings.showTablePronunciationColumn !== false,
                showTablePropertyColumn: settings.showTablePropertyColumn !== false,
                showTableSentenceRows: settings.showTableSentenceRows !== false,
                cardSentences: Object.fromEntries(cards
                    .filter(card => card.sentence)
                    .map(card => [card.id, card.sentence])),
                practiceReverseSides: settings.practiceReverseSides === true,
                practiceShowPronunciation: settings.practiceShowPronunciation === true,
                practiceShowCategory: settings.practiceShowCategory === true,
                practiceTypingEnabled: settings.practiceTypingEnabled === true,
                practiceShowTimer: settings.practiceShowTimer !== false,
                practiceTimerDurationMs: Number.isSafeInteger(Number(settings.practiceTimerDurationMs)) && Number(settings.practiceTimerDurationMs) > 0 && Number(settings.practiceTimerDurationMs) <= 3599999000
                    ? Number(settings.practiceTimerDurationMs) : defaults.settings.practiceTimerDurationMs,
                practiceCardFilter: ["all", "mastered", "unmastered", ...(Array.isArray(settings.categories) ? settings.categories : ["noun", "verb", "adjective", "adverb", "other"]),
                    ...sets.flatMap(set => Array.isArray(settings.categoriesBySet?.[set.id]) ? settings.categoriesBySet[set.id] : [])
                ].includes(settings.practiceCardFilter) ? settings.practiceCardFilter : "all",
                spacedRepetitionSchedule: settings.spacedRepetitionSchedule && typeof settings.spacedRepetitionSchedule === "object"
                    ? settings.spacedRepetitionSchedule
                    : {}
            }
        };
    }

    function parseJson(value, fallback) {
        if (!value) return fallback;
        try {
            return JSON.parse(value);
        } catch (error) {
            console.warn("Invalid saved JSON was ignored.", error);
            return fallback;
        }
    }

    class LocalStorageAdapter {
        constructor(dataKey = APP_DATA_KEY, importLegacyKeys = true) {
            this.dataKey = dataKey;
            this.importLegacyKeys = importLegacyKeys;
        }

        hasData() {
            return localStorage.getItem(this.dataKey) !== null;
        }

        async load() {
            const bundledData = localStorage.getItem(this.dataKey);

            if (bundledData) {
                return normalizeData(parseJson(bundledData, createEmptyData()));
            }

            if (!this.importLegacyKeys) return createEmptyData();

            // Import data created by the original version of the app.
            return normalizeData({
                languages: parseJson(localStorage.getItem("languages"), []),
                cards: parseJson(localStorage.getItem("cards"), []),
                settings: {
                    sessionGoal: localStorage.getItem("sessionGoal"),
                    tomatoes: localStorage.getItem("tomatoes"),
                    vendingTomatoes: localStorage.getItem("vendingTomatoes"),
                    masterFilterValue: localStorage.getItem("masterFilterValue"),
                    goalCompletionDates: parseJson(localStorage.getItem("goalCompletionDates"), []),
                    showPronunciationField: localStorage.getItem("showPronunciationField") !== "false",
                    showSentenceField: localStorage.getItem("showSentenceField") !== "false",
                    showCategoryField: localStorage.getItem("showCategoryField") !== "false",
                    showTablePronunciationColumn: localStorage.getItem("showTablePronunciationColumn") !== "false",
                    showTablePropertyColumn: localStorage.getItem("showTablePropertyColumn") !== "false",
                    showTableSentenceRows: localStorage.getItem("showTableSentenceRows") !== "false",
                    practiceReverseSides: localStorage.getItem("practiceReverseSides") === "true",
                    practiceShowPronunciation: localStorage.getItem("practiceShowPronunciation") === "true",
                    practiceShowCategory: localStorage.getItem("practiceShowCategory") === "true",
                    practiceTypingEnabled: localStorage.getItem("practiceTypingEnabled") === "true",
                    practiceShowTimer: localStorage.getItem("practiceShowTimer") !== "false",
                    practiceTimerDurationMs: localStorage.getItem("practiceTimerDurationMs"),
                    categoryColorsBySet: parseJson(localStorage.getItem("categoryColorsBySet"), {}),
                    defaultCategoriesBySet: parseJson(localStorage.getItem("defaultCategoriesBySet"), {}),
                    practiceCardFilter: localStorage.getItem("practiceCardFilter") || "all",
                    sessionGoalMode: localStorage.getItem("sessionGoalMode") || "study",
                    spacedRepetitionSchedule: parseJson(localStorage.getItem("spacedRepetitionSchedule"), {})
                }
            });
        }

        async save(data) {
            const normalized = normalizeData(data);
            localStorage.setItem(this.dataKey, JSON.stringify(normalized));

            // Keep the old keys updated while the app is being migrated.
            if (!this.importLegacyKeys) return;
            localStorage.setItem("languages", JSON.stringify(normalized.languages));
            localStorage.setItem("cards", JSON.stringify(normalized.cards));
            localStorage.setItem("sessionGoal", String(normalized.settings.sessionGoal));
            localStorage.setItem("tomatoes", String(normalized.settings.tomatoes));
            localStorage.setItem("vendingTomatoes", String(normalized.settings.vendingTomatoes));
            localStorage.setItem("masterFilterValue", normalized.settings.masterFilterValue);
            localStorage.setItem("goalCompletionDates", JSON.stringify(normalized.settings.goalCompletionDates));
            localStorage.setItem("showPronunciationField", String(normalized.settings.showPronunciationField));
            localStorage.setItem("showSentenceField", String(normalized.settings.showSentenceField));
            localStorage.setItem("showCategoryField", String(normalized.settings.showCategoryField));
            localStorage.setItem("showTablePronunciationColumn", String(normalized.settings.showTablePronunciationColumn));
            localStorage.setItem("showTablePropertyColumn", String(normalized.settings.showTablePropertyColumn));
            localStorage.setItem("showTableSentenceRows", String(normalized.settings.showTableSentenceRows));
            localStorage.setItem("practiceReverseSides", String(normalized.settings.practiceReverseSides));
            localStorage.setItem("practiceShowPronunciation", String(normalized.settings.practiceShowPronunciation));
            localStorage.setItem("practiceShowCategory", String(normalized.settings.practiceShowCategory));
            localStorage.setItem("practiceTypingEnabled", String(normalized.settings.practiceTypingEnabled));
            localStorage.setItem("practiceShowTimer", String(normalized.settings.practiceShowTimer));
            localStorage.setItem("practiceTimerDurationMs", String(normalized.settings.practiceTimerDurationMs));
            localStorage.setItem("categoryColorsBySet", JSON.stringify(normalized.settings.categoryColorsBySet));
            localStorage.setItem("defaultCategoriesBySet", JSON.stringify(normalized.settings.defaultCategoriesBySet));
            localStorage.setItem("practiceCardFilter", normalized.settings.practiceCardFilter);
            localStorage.setItem("sessionGoalMode", normalized.settings.sessionGoalMode);
            localStorage.setItem("spacedRepetitionSchedule", JSON.stringify(normalized.settings.spacedRepetitionSchedule));
        }
    }

    class FolderStorageAdapter {
        constructor(directoryHandle) {
            this.directoryHandle = directoryHandle;
        }

        async getDataDirectory(create = false) {
            return this.directoryHandle.getDirectoryHandle(STORAGE_CONFIG.dataDirectoryName, { create });
        }

        async readJson(directory, fileName, fallback) {
            try {
                const fileHandle = await directory.getFileHandle(fileName);
                const file = await fileHandle.getFile();
                return JSON.parse(await file.text());
            } catch (error) {
                if (error.name === "NotFoundError") return fallback;
                throw error;
            }
        }

        async writeJson(directory, fileName, value) {
            const fileHandle = await directory.getFileHandle(fileName, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(JSON.stringify(value, null, 2));
            await writable.close();
        }

        async hasData() {
            try {
                const directory = await this.getDataDirectory(false);
                await directory.getFileHandle("cards.json");
                return true;
            } catch (error) {
                if (error.name === "NotFoundError") return false;
                throw error;
            }
        }

        async load() {
            const directory = await this.getDataDirectory(false);
            const [languages, sets, cards, settings] = await Promise.all([
                this.readJson(directory, "languages.json", []),
                this.readJson(directory, "sets.json", []),
                this.readJson(directory, "cards.json", []),
                this.readJson(directory, "settings.json", {})
            ]);

            return normalizeData({ languages, sets, cards, settings });
        }

        async save(data) {
            const normalized = normalizeData(data);
            const directory = await this.getDataDirectory(true);

            await Promise.all([
                this.writeJson(directory, "languages.json", normalized.languages),
                this.writeJson(directory, "sets.json", normalized.sets),
                this.writeJson(directory, "cards.json", normalized.cards),
                this.writeJson(directory, "settings.json", normalized.settings)
            ]);
        }
    }

    class SupabaseStorageAdapter {
        constructor(client, user) {
            this.client = client;
            this.user = user;
        }

        async load() {
            const { data: row, error } = await this.client
                .from("flashcard_data")
                .select("data")
                .eq("user_id", this.user.id)
                .maybeSingle();

            if (error) throw error;
            return row ? normalizeData(row.data) : null;
        }

        async save(data) {
            const { error } = await this.client
                .from("flashcard_data")
                .upsert({
                    user_id: this.user.id,
                    data: normalizeData(data),
                    updated_at: new Date().toISOString()
                }, { onConflict: "user_id" });

            if (error) throw error;
        }
    }

    class RelationalSupabaseStorageAdapter {
        constructor(client, user) {
            this.client = client;
            this.user = user;
            this.lastSnapshot = createEmptyData();
            this.settingsExist = false;
        }

        async loadRows(table, columns) {
            const rows = [];
            const pageSize = 500;
            for (let start = 0; ; start += pageSize) {
                const result = await this.client.from(table).select(columns)
                    .eq("user_id", this.user.id).order("created_at").order("id")
                    .range(start, start + pageSize - 1);
                if (result.error) return result;
                rows.push(...(result.data || []));
                if ((result.data || []).length < pageSize) return { data: rows, error: null };
            }
        }

        async load() {
            const [languageResult, setResult, cardResult, settingsResult] = await Promise.all([
                this.loadRows("languages", "id,name"),
                this.loadRows("card_sets", "id,language_id,name"),
                this.loadRows("cards", "id,set_id,word,definition,pronunciation,category,status,hidden"),
                this.client.from("user_settings").select("data").eq("user_id", this.user.id).maybeSingle()
            ]);

            [languageResult, setResult, cardResult, settingsResult].forEach(result => {
                if (result.error) throw result.error;
            });

            const hasCloudData = Boolean(
                settingsResult.data ||
                languageResult.data?.length ||
                setResult.data?.length ||
                cardResult.data?.length
            );
            if (!hasCloudData) return null;
            this.settingsExist = Boolean(settingsResult.data);

            const sets = (setResult.data || []).map(set => ({
                id: set.id,
                languageId: set.language_id,
                name: set.name
            }));
            const languageIdBySetId = new Map(sets.map(set => [set.id, set.languageId]));
            const loaded = normalizeData({
                languages: (languageResult.data || []).map(language => ({
                    id: language.id,
                    name: language.name
                })),
                sets,
                cards: (cardResult.data || []).map(card => ({
                    id: card.id,
                    setId: card.set_id,
                    languageId: languageIdBySetId.get(card.set_id),
                    word: card.word,
                    definition: card.definition,
                    pronunciation: card.pronunciation,
                    category: card.category,
                    status: card.status,
                    hidden: card.hidden
                })),
                settings: settingsResult.data?.data || {}
            });
            this.lastSnapshot = loaded;
            return loaded;
        }

        async runMutation(query) {
            const { error } = await query;
            if (error) throw error;
        }

        changedRecords(previous, next) {
            const previousById = new Map(previous.map(record => [record.id, record]));
            return next.filter(record =>
                JSON.stringify(previousById.get(record.id)) !== JSON.stringify(record)
            );
        }

        removedIds(previous, next) {
            const nextIds = new Set(next.map(record => record.id));
            return previous.filter(record => !nextIds.has(record.id)).map(record => record.id);
        }

        async save(data) {
            const next = normalizeData(data);
            const previous = this.lastSnapshot || createEmptyData();
            const now = new Date().toISOString();
            const changedLanguages = this.changedRecords(previous.languages, next.languages);
            const changedSets = this.changedRecords(previous.sets, next.sets);
            const changedCards = this.changedRecords(previous.cards, next.cards);

            if (changedLanguages.length) {
                await this.runMutation(this.client.from("languages").upsert(
                    changedLanguages.map(language => ({
                        id: language.id,
                        user_id: this.user.id,
                        name: language.name,
                        updated_at: now
                    })),
                    { onConflict: "id" }
                ));
            }

            if (changedSets.length) {
                await this.runMutation(this.client.from("card_sets").upsert(
                    changedSets.map(set => ({
                        id: set.id,
                        user_id: this.user.id,
                        language_id: set.languageId,
                        name: set.name,
                        updated_at: now
                    })),
                    { onConflict: "id" }
                ));
            }

            if (changedCards.length) {
                await this.runMutation(this.client.from("cards").upsert(
                    changedCards.map(card => ({
                        id: card.id,
                        user_id: this.user.id,
                        set_id: card.setId,
                        word: card.word,
                        definition: card.definition,
                        pronunciation: card.pronunciation,
                        category: card.category,
                        status: card.status,
                        hidden: card.hidden,
                        updated_at: now
                    })),
                    { onConflict: "id" }
                ));
            }

            const removedCardIds = this.removedIds(previous.cards, next.cards);
            const removedSetIds = this.removedIds(previous.sets, next.sets);
            const removedLanguageIds = this.removedIds(previous.languages, next.languages);

            if (removedCardIds.length) {
                await this.runMutation(this.client.from("cards").delete()
                    .eq("user_id", this.user.id).in("id", removedCardIds));
            }
            if (removedSetIds.length) {
                await this.runMutation(this.client.from("card_sets").delete()
                    .eq("user_id", this.user.id).in("id", removedSetIds));
            }
            if (removedLanguageIds.length) {
                await this.runMutation(this.client.from("languages").delete()
                    .eq("user_id", this.user.id).in("id", removedLanguageIds));
            }

            if (!this.settingsExist || JSON.stringify(previous.settings) !== JSON.stringify(next.settings)) {
                await this.runMutation(this.client.from("user_settings").upsert({
                    user_id: this.user.id,
                    data: next.settings,
                    updated_at: now
                }, { onConflict: "user_id" }));
                this.settingsExist = true;
            }

            this.lastSnapshot = next;
        }
    }

    function isMissingRelationalSchemaError(error) {
        const message = String(error?.message || "").toLowerCase();
        return error?.code === "42P01" || error?.code === "PGRST205" ||
            message.includes("could not find the table") ||
            message.includes("schema cache");
    }

    function openHandleDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DATABASE_NAME, 1);
            request.onupgradeneeded = () => {
                request.result.createObjectStore(HANDLE_STORE);
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async function saveDirectoryHandle(handle) {
        const database = await openHandleDatabase();
        await new Promise((resolve, reject) => {
            const transaction = database.transaction(HANDLE_STORE, "readwrite");
            transaction.objectStore(HANDLE_STORE).put(handle, DIRECTORY_HANDLE_KEY);
            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(transaction.error);
        });
        database.close();
    }

    async function loadDirectoryHandle() {
        const database = await openHandleDatabase();
        const handle = await new Promise((resolve, reject) => {
            const transaction = database.transaction(HANDLE_STORE, "readonly");
            const request = transaction.objectStore(HANDLE_STORE).get(DIRECTORY_HANDLE_KEY);
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error);
        });
        database.close();
        return handle;
    }

    class StorageManager {
        constructor() {
            this.guestAdapter = new LocalStorageAdapter();
            this.localAdapter = this.guestAdapter;
            this.activeAdapter = this.localAdapter;
            this.mode = "local";
            this.preferredMode = STORAGE_CONFIG.defaultMode;
            this.saveQueue = Promise.resolve();
        }

        async initialize() {
            const localData = await this.localAdapter.load();

            if (this.preferredMode !== "folder") {
                return localData;
            }

            try {
                const handle = await loadDirectoryHandle();
                if (!handle || await handle.queryPermission({ mode: "readwrite" }) !== "granted") {
                    return localData;
                }

                const folderAdapter = new FolderStorageAdapter(handle);
                if (await folderAdapter.hasData()) {
                    this.activeAdapter = folderAdapter;
                    this.mode = "folder";
                    const folderData = await folderAdapter.load();
                    await this.localAdapter.save(folderData);
                    return folderData;
                }
            } catch (error) {
                console.warn("Folder storage could not be restored.", error);
            }

            return localData;
        }

        async useFolder(currentData) {
            if (!("showDirectoryPicker" in window)) {
                throw new Error("Folder storage requires Chrome, Edge, or another browser that supports the File System Access API.");
            }

            const handle = await window.showDirectoryPicker({
                id: STORAGE_CONFIG.folderPickerId,
                mode: "readwrite",
                startIn: STORAGE_CONFIG.folderPickerStartIn
            });
            const folderAdapter = new FolderStorageAdapter(handle);
            let dataToUse = normalizeData(currentData);

            if (await folderAdapter.hasData()) {
                const choice = window.prompt(
                    "This folder already contains flashcard data. Type LOAD to use it, REPLACE to overwrite it with the current app data, or CANCEL to stop.",
                    "CANCEL"
                );
                const action = (choice || "CANCEL").trim().toUpperCase();

                if (action === "LOAD") {
                    dataToUse = await folderAdapter.load();
                } else if (action !== "REPLACE") {
                    throw new DOMException("Folder selection cancelled.", "AbortError");
                }
            }

            await saveDirectoryHandle(handle);
            return this.useAdapter("folder", folderAdapter, dataToUse);
        }

        async useLocal(currentData) {
            return this.useAdapter("local", this.localAdapter, currentData);
        }

        async useSupabase(user, currentData) {
            if (!user?.id || !window.supabaseClient) {
                throw new Error("A signed-in Supabase user is required for cloud storage.");
            }

            let cloudAdapter = new RelationalSupabaseStorageAdapter(window.supabaseClient, user);
            const userCache = new LocalStorageAdapter(`${APP_DATA_KEY}:${user.id}`, false);
            let cloudData;

            try {
                cloudData = await cloudAdapter.load();
                if (!cloudData) {
                    const legacyAdapter = new SupabaseStorageAdapter(window.supabaseClient, user);
                    cloudData = await legacyAdapter.load();
                }
            } catch (error) {
                if (!isMissingRelationalSchemaError(error)) throw error;
                console.info("Relational cloud tables are not installed yet; using flashcard_data.");
                cloudAdapter = new SupabaseStorageAdapter(window.supabaseClient, user);
                cloudData = await cloudAdapter.load();
            }

            let dataToUse = cloudData;
            let claimedLegacyData = false;

            if (!dataToUse && userCache.hasData()) {
                dataToUse = await userCache.load();
            }

            if (!dataToUse) {
                const migrationOwner = localStorage.getItem(CLOUD_MIGRATION_OWNER_KEY);
                if (!migrationOwner) {
                    dataToUse = normalizeData(currentData);
                    claimedLegacyData = true;
                } else {
                    dataToUse = createEmptyData();
                }
            }

            this.localAdapter = userCache;
            const connectedData = await this.useAdapter("supabase", cloudAdapter, dataToUse);
            if (claimedLegacyData) {
                localStorage.setItem(CLOUD_MIGRATION_OWNER_KEY, user.id);
            }
            return connectedData;
        }

        async useSignedOut() {
            await this.saveQueue.catch(() => {});
            this.localAdapter = this.guestAdapter;
            this.activeAdapter = this.guestAdapter;
            this.mode = "local";
            this.preferredMode = STORAGE_CONFIG.defaultMode;
            return createEmptyData();
        }

        // Database adapters can be activated through this same method.
        async useAdapter(mode, adapter, currentData) {
            if (!adapter || typeof adapter.load !== "function" || typeof adapter.save !== "function") {
                throw new TypeError("A storage adapter must provide load() and save(data) methods.");
            }

            const normalized = normalizeData(currentData);
            await adapter.save(normalized);
            if (adapter !== this.localAdapter) await this.localAdapter.save(normalized);

            this.activeAdapter = adapter;
            this.mode = mode;
            this.preferredMode = mode;
            return normalized;
        }

        needsFolderConnection() {
            return this.preferredMode === "folder" && this.mode !== "folder";
        }

        save(data) {
            const snapshot = normalizeData(data);
            const targetAdapter = this.activeAdapter;
            this.saveQueue = this.saveQueue.catch(() => {}).then(async () => {
                await targetAdapter.save(snapshot);
                if (targetAdapter !== this.localAdapter) {
                    await this.localAdapter.save(snapshot);
                }
            });
            return this.saveQueue;
        }
    }

    window.FlashcardStorageAdapters = {
        LocalStorageAdapter,
        FolderStorageAdapter,
        SupabaseStorageAdapter,
        RelationalSupabaseStorageAdapter,
        StorageManager
    };
    window.flashcardStorageConfig = STORAGE_CONFIG;
    window.flashcardStorage = new StorageManager();
})();
