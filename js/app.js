(function startApplication(namespace) {
    "use strict";

    document.addEventListener("DOMContentLoaded", initialize);

    function initialize() {
        const { categories } = namespace.config;
        const {
            ensureValidSelection,
            getCardsForSet,
            getSelectedLanguage,
            getSelectedSet,
            recordGoalCompletionIfNeeded,
            refreshDailyProgress
        } = namespace.domain;
        const repository = namespace.stateRepository;
        const { cleanText, makeId, shuffle } = namespace.utils;
        const views = namespace.views;

        const elements = {
            appMain: document.getElementById("appMain"),
            dogBackdrop: document.getElementById("dogBackdrop"),
            totalTomatoes: document.getElementById("totalTomatoes"),
            todayTomatoes: document.getElementById("todayTomatoes"),
            brandHome: document.getElementById("brandHome"),
            navButtons: [...document.querySelectorAll("[data-nav]")],
            confirmDialog: document.getElementById("confirmDialog"),
            confirmTitle: document.getElementById("confirmTitle"),
            confirmMessage: document.getElementById("confirmMessage"),
            confirmDelete: document.getElementById("confirmDelete"),
            cancelDelete: document.getElementById("cancelDelete"),
            toast: document.getElementById("toast")
        };

        const ui = {
            screen: "home",
            search: "",
            statusFilter: "all",
            categoryFilter: "all",
            study: null,
            deleteTarget: null,
            deleteReturnFocus: null
        };
        let state = repository.load();
        let toastTimer;

        const formHandlers = {
            goal: (formData) => updateDailyGoal(formData.get("goal")),
            "add-language": (formData) => addLanguage(formData.get("name")),
            "add-set": (formData) => addSet(formData.get("name")),
            "add-card": (formData) => addCard({
                word: formData.get("word"),
                definition: formData.get("definition"),
                category: formData.get("category")
            })
        };

        const actionHandlers = {
            "start-flow": () => navigate("languages"),
            "open-language": ({ id }) => selectLanguage(id),
            "back-languages": () => navigate("languages"),
            "back-sets": () => navigate("sets"),
            "back-set-actions": () => navigate("actions"),
            "open-set": ({ id }) => {
                selectSet(id);
                navigate("actions");
            },
            "open-create-card": () => navigate("create"),
            "study-set": ({ id, mode }) => startStudy(id, mode || "learning"),
            "start-selected-study": ({ mode }) => withSelectedSet((set) => startStudy(set.id, mode || "learning")),
            "toggle-status": ({ id }) => toggleCardStatus(id),
            "delete-language": ({ id, control }) => openDeleteDialog("language", id, control),
            "delete-set": ({ id, control }) => openDeleteDialog("set", id, control),
            "delete-card": ({ id, control }) => openDeleteDialog("card", id, control),
            "reveal-card": revealCurrentStudyCard,
            "rate-card": ({ status }) => rateCurrentStudyCard(status),
            "skip-card": moveToNextStudyCard,
            "review-all": () => withSelectedSet((set) => startStudy(set.id, "all")),
            "study-learning": () => withSelectedSet((set) => startStudy(set.id, "learning")),
            "open-selected-cards": () => navigate("cards")
        };

        refreshDailyProgress(state);
        ensureValidSelection(state);
        saveState();
        addEventListeners();
        render();

        function addEventListeners() {
            elements.brandHome.addEventListener("click", () => navigate("home"));
            elements.navButtons.forEach((button) => button.addEventListener("click", handleNavigation));
            elements.appMain.addEventListener("submit", handleFormSubmit);
            elements.appMain.addEventListener("click", handleMainClick);
            elements.appMain.addEventListener("input", handleMainInput);
            elements.appMain.addEventListener("change", handleMainChange);
            elements.cancelDelete.addEventListener("click", closeDeleteDialog);
            elements.confirmDelete.addEventListener("click", confirmDeletion);
            elements.confirmDialog.addEventListener("cancel", handleDialogCancel);
            elements.confirmDialog.addEventListener("click", handleDialogBackdropClick);
            document.addEventListener("keydown", handleKeyboardShortcut);
        }

        function handleNavigation(event) {
            const destination = event.currentTarget.dataset.nav;
            if (destination === "home") navigate("home");
            if (destination === "library") openLibrary();
            if (destination === "study") withSelectedSet((set) => startStudy(set.id, "learning"));
        }

        function handleFormSubmit(event) {
            const handler = formHandlers[event.target.dataset.form];
            if (!handler) return;

            event.preventDefault();
            handler(new FormData(event.target));
        }

        function handleMainClick(event) {
            const control = event.target.closest("[data-action]");
            if (!control) return;

            const handler = actionHandlers[control.dataset.action];
            if (handler) handler({ ...control.dataset, control });
        }

        function handleMainInput(event) {
            if (event.target.id !== "cardSearch") return;
            ui.search = event.target.value;
            renderCardList();
        }

        function handleMainChange(event) {
            if (event.target.id === "statusFilter") {
                ui.statusFilter = event.target.value;
                renderCardList();
            } else if (event.target.id === "categoryFilter") {
                ui.categoryFilter = event.target.value;
                renderCardList();
            } else if (event.target.matches("[data-card-category]")) {
                updateCardCategory(event.target.dataset.cardCategory, event.target.value);
            }
        }

        function handleDialogCancel() {
            ui.deleteTarget = null;
            restoreDeleteFocus();
        }

        function handleDialogBackdropClick(event) {
            if (event.target === elements.confirmDialog) closeDeleteDialog();
        }

        function handleKeyboardShortcut(event) {
            const interactiveTags = ["INPUT", "SELECT", "TEXTAREA", "BUTTON"];
            if (interactiveTags.includes(event.target.tagName) || ui.screen !== "study" || ui.study?.completed) return;

            if (event.code === "Space" && !currentStudyCardIsRevealed()) {
                event.preventDefault();
                revealCurrentStudyCard();
            }
        }

        function render() {
            if (refreshDailyProgress(state)) saveState();
            ensureValidSelection(state);
            updateHeader();

            const markup = getCurrentScreenMarkup();
            if (markup !== null) {
                elements.appMain.innerHTML = markup;
                return;
            }

            ui.screen = getSelectedSet(state) ? "actions" : (getSelectedLanguage(state) ? "sets" : "languages");
            elements.appMain.innerHTML = getCurrentScreenMarkup() || views.renderHomePage(state);
            updateHeader();
        }

        function getCurrentScreenMarkup() {
            if (ui.screen === "languages") return views.renderLanguagesPage(state);
            if (ui.screen === "sets") return views.renderSetsPage(state);
            if (ui.screen === "actions") return views.renderSetActionsPage(state);
            if (ui.screen === "create") return views.renderCreateCardPage(state);
            if (ui.screen === "cards") return views.renderCardsPage(state, ui);
            if (ui.screen === "study") return getStudyMarkup();
            return views.renderHomePage(state);
        }

        function getStudyMarkup() {
            const session = ui.study;
            if (!session || !getSelectedSet(state) || !getSelectedLanguage(state)) return null;

            session.cardIds = session.cardIds.filter((id) => state.cards.some((card) => card.id === id));
            if (!session.cardIds.length || session.index >= session.cardIds.length) session.completed = true;
            if (session.completed) return views.renderStudyComplete(state, session);

            const markup = views.renderStudyPage(state, session);
            if (markup) return markup;

            moveToNextStudyCard();
            return "";
        }

        function renderCardList() {
            const container = document.getElementById("cardList");
            if (container) container.innerHTML = views.renderCardList(state, ui);
        }

        function updateHeader() {
            elements.totalTomatoes.textContent = state.stats.totalTomatoes;
            elements.todayTomatoes.textContent = state.stats.daily.reviewed;

            const dog = namespace.domain.getDogState(state);
            elements.dogBackdrop.src = dog.image;
            elements.dogBackdrop.alt = dog.alt;

            const selectedSet = getSelectedSet(state);
            const studyAvailable = selectedSet && getCardsForSet(state, selectedSet.id).length > 0;
            const activeSection = ui.screen === "study"
                ? "study"
                : (["languages", "sets", "actions", "create", "cards"].includes(ui.screen) ? "library" : "home");

            elements.navButtons.forEach((button) => {
                button.toggleAttribute("aria-current", button.dataset.nav === activeSection);
                if (button.hasAttribute("aria-current")) button.setAttribute("aria-current", "page");

                if (button.dataset.nav === "study") {
                    button.disabled = !studyAvailable;
                    button.title = studyAvailable ? "Study the selected set" : "Choose a set with cards first";
                }
            });

            const titles = {
                home: "Home",
                languages: "Choose a language",
                sets: "Language sets",
                actions: "Choose an activity",
                create: "Create a flashcard",
                cards: "Flashcard library",
                study: "Study session"
            };
            document.title = `${titles[ui.screen] || "Tomato Tails"} · Tomato Tails`;
        }

        function navigate(screen, focusMain = true) {
            ui.screen = screen;
            if (screen !== "study") ui.study = null;
            render();
            if (focusMain) focusMainContent();
        }

        function openLibrary(focusMain = true) {
            navigate("languages", focusMain);
        }

        function withSelectedSet(callback) {
            const selectedSet = getSelectedSet(state);
            if (selectedSet) callback(selectedSet);
        }

        function selectLanguage(languageId) {
            const language = state.languages.find((item) => item.id === languageId);
            if (!language) return;

            state.selection.languageId = language.id;
            state.selection.setId = null;
            saveState();
            navigate("sets");
        }

        function selectSet(setId) {
            const selectedSet = state.sets.find((item) => item.id === setId);
            if (!selectedSet) return;

            state.selection.languageId = selectedSet.languageId;
            state.selection.setId = selectedSet.id;
            resetCardFilters();
            saveState();
        }

        function resetCardFilters() {
            ui.search = "";
            ui.statusFilter = "all";
            ui.categoryFilter = "all";
        }

        function addLanguage(rawName) {
            const name = cleanText(rawName);
            if (!name) return;

            const exists = state.languages.some((language) => language.name.toLocaleLowerCase() === name.toLocaleLowerCase());
            if (exists) {
                showToast("That language already exists.");
                return;
            }

            const language = { id: makeId("language"), name };
            state.languages.push(language);
            state.selection.languageId = language.id;
            state.selection.setId = null;
            saveState();
            showToast(`${name} was added.`);
            navigate("sets");
        }

        function addSet(rawName) {
            const language = getSelectedLanguage(state);
            const name = cleanText(rawName);
            if (!language || !name) return;

            const exists = state.sets.some((set) =>
                set.languageId === language.id && set.name.toLocaleLowerCase() === name.toLocaleLowerCase()
            );
            if (exists) {
                showToast("That set already exists in this language.");
                return;
            }

            const selectedSet = { id: makeId("set"), languageId: language.id, name };
            state.sets.push(selectedSet);
            state.selection.setId = selectedSet.id;
            saveState();
            showToast(`${name} was added.`);
            navigate("actions");
        }

        function addCard({ word: rawWord, definition: rawDefinition, category }) {
            const selectedSet = getSelectedSet(state);
            const language = getSelectedLanguage(state);
            const word = cleanText(rawWord);
            const definition = cleanText(rawDefinition);
            const message = document.getElementById("cardFormMessage");
            if (!selectedSet || !language || !word || !definition) return;

            const duplicate = getCardsForSet(state, selectedSet.id).some((card) =>
                card.word.toLocaleLowerCase() === word.toLocaleLowerCase()
            );
            if (duplicate) {
                if (message) message.textContent = "That word or phrase is already in this set.";
                document.getElementById("cardWord")?.focus();
                return;
            }

            state.cards.unshift({
                id: makeId("card"),
                languageId: language.id,
                setId: selectedSet.id,
                word,
                definition,
                category: isValidCategory(category) ? category : "other",
                status: "learning"
            });
            saveState();
            render();
            showToast(`“${word}” was added.`);
            document.getElementById("cardWord")?.focus();
        }

        function updateCardCategory(cardId, category) {
            const card = state.cards.find((item) => item.id === cardId);
            if (!card || !isValidCategory(category)) return;

            card.category = category;
            saveState();
            if (ui.categoryFilter !== "all" && ui.categoryFilter !== category) renderCardList();
        }

        function toggleCardStatus(cardId) {
            const card = state.cards.find((item) => item.id === cardId);
            if (!card) return;

            card.status = card.status === "learned" ? "learning" : "learned";
            saveState();
            render();
            showToast(card.status === "learned" ? "Card marked as mastered." : "Card moved back to learning.");
        }

        function updateDailyGoal(rawGoal) {
            const goal = Number.parseInt(rawGoal, 10);
            if (!Number.isFinite(goal) || goal < 1 || goal > 100) {
                showToast("Choose a daily goal from 1 to 100 cards.");
                return;
            }

            state.stats.daily.goal = goal;
            const completedNow = recordGoalCompletionIfNeeded(state);
            saveState();
            render();
            showToast(completedNow ? "Daily goal reached—your pup is happy!" : "Daily goal updated.");
        }

        function startStudy(setId, mode) {
            const selectedSet = state.sets.find((item) => item.id === setId);
            if (!selectedSet) return;

            selectSet(selectedSet.id);
            const allCards = getCardsForSet(state, selectedSet.id);
            let pool = mode === "all" ? allCards : allCards.filter((card) => card.status === "learning");
            let actualMode = mode;

            if (!pool.length && allCards.length && mode !== "all") {
                pool = allCards;
                actualMode = "all";
                showToast("Every card is learned, so this round will review them all.");
            }
            if (!pool.length) {
                navigate("create");
                showToast("Add at least one card before starting a study session.");
                return;
            }

            ui.study = {
                setId: selectedSet.id,
                mode: actualMode,
                cardIds: shuffle(pool.map((card) => card.id)),
                index: 0,
                revealedIds: new Set(),
                rewardedIds: new Set(),
                earned: 0,
                completed: false
            };
            ui.screen = "study";
            render();
            focusMainContent();
        }

        function revealCurrentStudyCard() {
            const session = ui.study;
            const card = getCurrentStudyCard();
            if (!session || !card) return;

            session.revealedIds.add(card.id);
            let completedNow = false;
            if (!session.rewardedIds.has(card.id)) {
                session.rewardedIds.add(card.id);
                session.earned += 1;
                state.stats.totalTomatoes += 1;
                state.stats.daily.reviewed += 1;
                completedNow = recordGoalCompletionIfNeeded(state);
                saveState();
            }

            render();
            showToast(completedNow ? "Daily goal reached! Your pup is happy and full." : "+1 tomato for revealing the meaning.");
        }

        function rateCurrentStudyCard(status) {
            const card = getCurrentStudyCard();
            if (!card || !["learning", "learned"].includes(status)) return;

            card.status = status;
            saveState();
            moveToNextStudyCard();
        }

        function moveToNextStudyCard() {
            const session = ui.study;
            if (!session) return;

            if (session.index >= session.cardIds.length - 1) session.completed = true;
            else session.index += 1;
            render();
            focusMainContent();
        }

        function currentStudyCardIsRevealed() {
            const card = getCurrentStudyCard();
            return Boolean(card && ui.study?.revealedIds.has(card.id));
        }

        function getCurrentStudyCard() {
            if (!ui.study) return null;
            const cardId = ui.study.cardIds[ui.study.index];
            return state.cards.find((card) => card.id === cardId) || null;
        }

        function openDeleteDialog(type, id, returnFocusControl) {
            const details = getDeleteDetails(type, id);
            if (!details) return;

            elements.confirmTitle.textContent = details.title;
            elements.confirmMessage.textContent = details.message;
            ui.deleteTarget = { type, id };
            ui.deleteReturnFocus = returnFocusControl;
            elements.confirmDialog.showModal();
            elements.cancelDelete.focus();
        }

        function getDeleteDetails(type, id) {
            if (type === "language") {
                const language = state.languages.find((item) => item.id === id);
                if (!language) return null;
                const relatedCards = state.cards.filter((card) => card.languageId === id).length;
                return {
                    title: `Delete ${language.name}?`,
                    message: `This will also delete its sets and ${relatedCards} ${namespace.utils.pluralize(relatedCards, "card")}. This cannot be undone.`
                };
            }
            if (type === "set") {
                const selectedSet = state.sets.find((item) => item.id === id);
                if (!selectedSet) return null;
                const relatedCards = getCardsForSet(state, id).length;
                return {
                    title: `Delete ${selectedSet.name}?`,
                    message: `This will also delete ${relatedCards} ${namespace.utils.pluralize(relatedCards, "card")} in the set. This cannot be undone.`
                };
            }

            const card = state.cards.find((item) => item.id === id);
            return card ? {
                title: `Delete ${card.word}?`,
                message: "The flashcard will be removed from this set. This cannot be undone."
            } : null;
        }

        function closeDeleteDialog() {
            ui.deleteTarget = null;
            if (elements.confirmDialog.open) elements.confirmDialog.close();
            restoreDeleteFocus();
        }

        function restoreDeleteFocus() {
            const returnFocusControl = ui.deleteReturnFocus;
            ui.deleteReturnFocus = null;
            if (returnFocusControl?.isConnected) returnFocusControl.focus();
        }

        function confirmDeletion() {
            const target = ui.deleteTarget;
            if (!target) return;

            if (target.type === "card") deleteCard(target.id);
            else if (target.type === "set") deleteSet(target.id);
            else if (target.type === "language") deleteLanguage(target.id);

            ui.study = null;
            ui.deleteTarget = null;
            ui.deleteReturnFocus = null;
            elements.confirmDialog.close();
            saveState();
            render();
            showToast("Deleted.");
        }

        function deleteCard(cardId) {
            state.cards = state.cards.filter((card) => card.id !== cardId);
        }

        function deleteSet(setId) {
            state.cards = state.cards.filter((card) => card.setId !== setId);
            state.sets = state.sets.filter((set) => set.id !== setId);
            if (state.selection.setId === setId) state.selection.setId = null;
            ui.screen = "sets";
        }

        function deleteLanguage(languageId) {
            const setIds = new Set(state.sets.filter((set) => set.languageId === languageId).map((set) => set.id));
            state.cards = state.cards.filter((card) => !setIds.has(card.setId));
            state.sets = state.sets.filter((set) => set.languageId !== languageId);
            state.languages = state.languages.filter((language) => language.id !== languageId);
            if (state.selection.languageId === languageId) {
                state.selection.languageId = null;
                state.selection.setId = null;
            }
            ui.screen = "languages";
        }

        function isValidCategory(category) {
            return categories.some((item) => item.value === category);
        }

        function saveState() {
            repository.save(state);
        }

        function showToast(message) {
            clearTimeout(toastTimer);
            elements.toast.textContent = message;
            elements.toast.classList.add("is-visible");
            toastTimer = setTimeout(() => elements.toast.classList.remove("is-visible"), 2800);
        }

        function focusMainContent() {
            elements.appMain.focus({ preventScroll: true });
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        }
    }
})(window.TomatoTails = window.TomatoTails || {});
