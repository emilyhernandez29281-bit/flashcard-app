(function defineViews(namespace) {
    "use strict";

    const { categories } = namespace.config;
    const {
        getCardsForSet,
        getDogState,
        getSelectedLanguage,
        getSelectedSet
    } = namespace.domain;
    const { escapeHtml, pluralize } = namespace.utils;

    function renderHomePage(state) {
        const dog = getDogState(state);
        const daily = state.stats.daily;

        return `
            <section class="welcome-screen" aria-labelledby="homeTitle">
                <p class="eyebrow">Welcome to</p>
                <h1 class="display-title" id="homeTitle">Tomato Tails</h1>
                <p class="welcome-copy">Grow your vocabulary one tomato at a time.</p>
                <button class="button button-primary start-button" type="button" data-action="start-flow">Start</button>

                <div class="daily-card" aria-label="Daily tomato progress">
                    <div>
                        <strong>${escapeHtml(dog.title)}</strong>
                        <span>${daily.reviewed} of ${daily.goal} tomatoes today</span>
                    </div>
                    <progress value="${Math.min(daily.reviewed, daily.goal)}" max="${daily.goal}" aria-label="${dog.percent}% of daily goal"></progress>
                    <form class="goal-form" data-form="goal">
                        <label for="dailyGoal">Daily goal</label>
                        <input id="dailyGoal" name="goal" type="number" min="1" max="100" inputmode="numeric" value="${daily.goal}" required>
                        <button class="mini-button" type="submit">Save</button>
                    </form>
                </div>
            </section>
        `;
    }

    function renderLanguagesPage(state) {
        const languageButtons = state.languages.map((language) => {
            const sets = state.sets.filter((set) => set.languageId === language.id);
            const cards = state.cards.filter((card) => card.languageId === language.id);

            return `
                <article class="choice-card">
                    <button class="choice-main" type="button" data-action="open-language" data-id="${language.id}">
                        <span class="choice-icon" aria-hidden="true">Aa</span>
                        <span>
                            <strong>${escapeHtml(language.name)}</strong>
                            <small>${sets.length} ${pluralize(sets.length, "set")} / ${cards.length} ${pluralize(cards.length, "card")}</small>
                        </span>
                        <span class="choice-arrow" aria-hidden="true">&gt;</span>
                    </button>
                    <button class="delete-text" type="button" data-action="delete-language" data-id="${language.id}" aria-label="Delete ${escapeHtml(language.name)} and all of its sets and cards">Delete</button>
                </article>
            `;
        }).join("");

        return screenPage({
            eyebrow: "Step 1",
            title: "Select your language",
            intro: "Choose the language you want to work on.",
            content: `
                <div class="choice-grid">
                    ${languageButtons || emptyStateMarkup("No languages yet", "Add your first language below.")}
                </div>
                <form class="inline-add" data-form="add-language">
                    <label for="languageName">Add a language</label>
                    <div class="input-row">
                        <input id="languageName" name="name" type="text" maxlength="40" placeholder="e.g. Korean" required>
                        <button class="button button-secondary" type="submit">Add</button>
                    </div>
                </form>
            `
        });
    }

    function renderSetsPage(state) {
        const language = getSelectedLanguage(state);
        if (!language) return null;

        const sets = state.sets.filter((set) => set.languageId === language.id);
        const setButtons = sets.map((set) => {
            const cards = getCardsForSet(state, set.id);
            const mastered = cards.filter((card) => card.status === "learned").length;

            return `
                <article class="choice-card">
                    <button class="choice-main" type="button" data-action="open-set" data-id="${set.id}">
                        <span class="choice-icon set-icon" aria-hidden="true">T</span>
                        <span>
                            <strong>${escapeHtml(set.name)}</strong>
                            <small>${cards.length} ${pluralize(cards.length, "card")} / ${mastered} mastered</small>
                        </span>
                        <span class="choice-arrow" aria-hidden="true">&gt;</span>
                    </button>
                    <button class="delete-text" type="button" data-action="delete-set" data-id="${set.id}" aria-label="Delete ${escapeHtml(set.name)} and all of its cards">Delete</button>
                </article>
            `;
        }).join("");

        return screenPage({
            backAction: "back-languages",
            backLabel: "Languages",
            eyebrow: escapeHtml(language.name),
            title: "Choose a set",
            intro: "Pick the group of flashcards you want to use.",
            content: `
                <div class="choice-grid">
                    ${setButtons || emptyStateMarkup("No sets yet", "Create a set for this language below.")}
                </div>
                <form class="inline-add" data-form="add-set">
                    <label for="setName">Add a study set</label>
                    <div class="input-row">
                        <input id="setName" name="name" type="text" maxlength="50" placeholder="e.g. Food and cooking" required>
                        <button class="button button-secondary" type="submit">Add</button>
                    </div>
                </form>
            `
        });
    }

    function renderSetActionsPage(state) {
        const language = getSelectedLanguage(state);
        const set = getSelectedSet(state);
        if (!language || !set) return null;

        const cards = getCardsForSet(state, set.id);
        const learning = cards.filter((card) => card.status === "learning").length;
        const mastered = cards.length - learning;

        return screenPage({
            backAction: "back-sets",
            backLabel: `${language.name} sets`,
            eyebrow: escapeHtml(language.name),
            title: escapeHtml(set.name),
            intro: `${cards.length} ${pluralize(cards.length, "card")} / ${learning} to master / ${mastered} mastered`,
            content: `
                <div class="action-grid">
                    <button class="action-card create-action" type="button" data-action="open-create-card">
                        <span class="action-symbol" aria-hidden="true">+</span>
                        <strong>Create</strong>
                        <small>Add a new flashcard</small>
                    </button>
                    <button class="action-card study-action" type="button" data-action="start-selected-study" ${cards.length ? "" : "disabled"}>
                        <span class="action-symbol" aria-hidden="true">?</span>
                        <strong>Practice</strong>
                        <small>${cards.length ? "Study cards to master" : "Add a card first"}</small>
                    </button>
                    <button class="action-card collection-action" type="button" data-action="open-selected-cards">
                        <span class="action-symbol" aria-hidden="true">#</span>
                        <strong>Collection</strong>
                        <small>See every tomato card</small>
                    </button>
                </div>
            `
        });
    }

    function renderCreateCardPage(state) {
        const language = getSelectedLanguage(state);
        const set = getSelectedSet(state);
        if (!language || !set) return null;

        return screenPage({
            backAction: "back-set-actions",
            backLabel: set.name,
            eyebrow: `${escapeHtml(language.name)} / ${escapeHtml(set.name)}`,
            title: "Create a flashcard",
            intro: "Add the word, its hidden meaning, and a category.",
            content: `
                <form class="create-card-form" data-form="add-card">
                    <div class="field">
                        <label for="cardWord">Word or phrase</label>
                        <input id="cardWord" name="word" type="text" maxlength="120" placeholder="Hola" autocomplete="off" required>
                    </div>
                    <div class="field">
                        <label for="cardDefinition">Hidden meaning</label>
                        <input id="cardDefinition" name="definition" type="text" maxlength="240" placeholder="Hello" autocomplete="off" required>
                    </div>
                    <div class="field">
                        <label for="cardCategory">Category</label>
                        <select id="cardCategory" name="category">${categoryOptions("other")}</select>
                    </div>
                    <button class="button button-primary" type="submit">Add flashcard</button>
                    <p class="form-message" id="cardFormMessage" role="alert"></p>
                </form>
            `
        });
    }

    function renderCardsPage(state, ui) {
        const language = getSelectedLanguage(state);
        const set = getSelectedSet(state);
        if (!language || !set) return null;

        const cards = getCardsForSet(state, set.id);
        const mastered = cards.filter((card) => card.status === "learned").length;

        return screenPage({
            backAction: "back-set-actions",
            backLabel: set.name,
            eyebrow: `${escapeHtml(language.name)} / Collection`,
            title: escapeHtml(set.name),
            intro: `${mastered} of ${cards.length} mastered. Select a star to change a card's status.`,
            content: `
                <div class="collection-controls">
                    <div class="field search-field">
                        <label for="cardSearch">Search cards</label>
                        <input id="cardSearch" type="search" value="${escapeHtml(ui.search)}" placeholder="Search word or meaning">
                    </div>
                    <div class="field">
                        <label for="statusFilter">Mastery</label>
                        <select id="statusFilter">
                            <option value="all" ${ui.statusFilter === "all" ? "selected" : ""}>All cards</option>
                            <option value="learning" ${ui.statusFilter === "learning" ? "selected" : ""}>Still to master</option>
                            <option value="learned" ${ui.statusFilter === "learned" ? "selected" : ""}>Mastered</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="categoryFilter">Category</label>
                        <select id="categoryFilter">
                            <option value="all">All categories</option>
                            ${categoryOptions(ui.categoryFilter)}
                        </select>
                    </div>
                </div>
                <div class="tomato-grid" id="cardList">${renderCardList(state, ui)}</div>
            `
        });
    }

    function renderCardList(state, ui) {
        const set = getSelectedSet(state);
        if (!set) return "";

        const search = ui.search.trim().toLocaleLowerCase();
        const allCards = getCardsForSet(state, set.id);
        const filteredCards = allCards.filter((card) => {
            const matchesSearch = !search
                || card.word.toLocaleLowerCase().includes(search)
                || card.definition.toLocaleLowerCase().includes(search);
            const matchesStatus = ui.statusFilter === "all" || card.status === ui.statusFilter;
            const matchesCategory = ui.categoryFilter === "all" || card.category === ui.categoryFilter;
            return matchesSearch && matchesStatus && matchesCategory;
        });

        if (!filteredCards.length) {
            return emptyStateMarkup(
                allCards.length ? "No matching tomatoes" : "This set has no cards yet",
                allCards.length ? "Try a different search or filter." : "Go back and choose Create to add one."
            );
        }

        return filteredCards.map((card) => {
            const isMastered = card.status === "learned";
            const safeWord = escapeHtml(card.word);

            return `
                <article class="tomato-card">
                    <button class="leaf-delete" type="button" data-action="delete-card" data-id="${card.id}" aria-label="Delete ${safeWord} from this set">
                        <img src="deleteleaf.png" width="82" height="49" alt="">
                    </button>
                    <button class="star-toggle" type="button" data-action="toggle-status" data-id="${card.id}" aria-pressed="${isMastered}" aria-label="Mark ${safeWord} as ${isMastered ? "unmastered" : "mastered"}">
                        <img src="${isMastered ? "goldstar.png" : "pinkstar.png"}" width="45" height="45" alt="">
                    </button>
                    <div class="tomato-copy">
                        <h2>${safeWord}</h2>
                        <p>${escapeHtml(card.definition)}</p>
                    </div>
                    <label class="visually-hidden" for="category-${card.id}">Category for ${safeWord}</label>
                    <select class="category-select" id="category-${card.id}" data-card-category="${card.id}">
                        ${categoryOptions(card.category)}
                    </select>
                    <span class="mastery-label ${isMastered ? "is-mastered" : ""}">${isMastered ? "Mastered" : "Still learning"}</span>
                </article>
            `;
        }).join("");
    }

    function renderStudyPage(state, session) {
        const card = state.cards.find((item) => item.id === session.cardIds[session.index]);
        const set = getSelectedSet(state);
        if (!card || !set) return null;

        const isRevealed = session.revealedIds.has(card.id);
        const cardNumber = session.index + 1;
        const sessionPercent = Math.round((session.index / session.cardIds.length) * 100);

        return screenPage({
            backAction: "back-set-actions",
            backLabel: `Leave ${set.name}`,
            eyebrow: `Practice / Card ${cardNumber} of ${session.cardIds.length}`,
            title: "",
            intro: "",
            content: `
                <section class="study-card" aria-labelledby="studyWord">
                    <span class="category-badge">${escapeHtml(categoryLabel(card.category))}</span>
                    <h1 id="studyWord">${escapeHtml(card.word)}</h1>
                    ${isRevealed ? `
                        <div class="revealed-meaning">
                            <small>Meaning</small>
                            <strong>${escapeHtml(card.definition)}</strong>
                        </div>
                        <p class="tomato-earned">One tomato earned for this reveal.</p>
                        <div class="study-actions" aria-label="How well did you know this card?">
                            <button class="button button-secondary" type="button" data-action="rate-card" data-status="learning">Still learning</button>
                            <button class="button button-primary" type="button" data-action="rate-card" data-status="learned">Mastered</button>
                            <button class="text-button" type="button" data-action="skip-card">Next without changing</button>
                        </div>
                    ` : `
                        <p>Think of the meaning, then reveal it to earn a tomato.</p>
                        <button class="button button-primary reveal-button" type="button" data-action="reveal-card">Reveal meaning +1 tomato</button>
                        <button class="text-button" type="button" data-action="skip-card">Skip without earning</button>
                    `}
                </section>
                <div class="session-progress" aria-label="Session progress"><span style="--progress: ${sessionPercent}%"></span></div>
            `
        });
    }

    function renderStudyComplete(state, session) {
        const set = getSelectedSet(state);
        if (!set) return null;

        const dog = getDogState(state);
        const cards = getCardsForSet(state, set.id);
        const mastered = cards.filter((card) => card.status === "learned").length;
        const learning = cards.length - mastered;
        const goalReached = state.stats.daily.reviewed >= state.stats.daily.goal;

        return screenPage({
            eyebrow: "Round complete",
            title: goalReached ? "Your pup is happy and full!" : "Your pup is getting happier!",
            intro: escapeHtml(dog.message),
            content: `
                <div class="completion-stats">
                    <div><strong>${session.earned}</strong><span>Tomatoes earned</span></div>
                    <div><strong>${mastered}</strong><span>Mastered</span></div>
                    <div><strong>${learning}</strong><span>Still learning</span></div>
                </div>
                <div class="study-actions">
                    <button class="button button-primary" type="button" data-action="study-learning">Practice again</button>
                    <button class="button button-secondary" type="button" data-action="review-all">Review every card</button>
                    <button class="text-button" type="button" data-action="back-set-actions">Back to ${escapeHtml(set.name)}</button>
                </div>
            `
        });
    }

    function screenPage({ backAction = "", backLabel = "", eyebrow = "", title = "", intro = "", content = "" }) {
        return `
            <section class="screen-page">
                ${backAction ? `<button class="back-link" type="button" data-action="${backAction}"><span aria-hidden="true">&lt;</span> ${escapeHtml(backLabel)}</button>` : ""}
                <div class="screen-heading">
                    ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}
                    ${title ? `<h1>${title}</h1>` : ""}
                    ${intro ? `<p class="screen-intro">${intro}</p>` : ""}
                </div>
                ${content}
            </section>
        `;
    }

    function categoryLabel(category) {
        return categories.find((item) => item.value === category)?.label || "Other";
    }

    function categoryOptions(selected) {
        return categories.map((category) =>
            `<option value="${category.value}" ${selected === category.value ? "selected" : ""}>${category.label}</option>`
        ).join("");
    }

    function emptyStateMarkup(title, message) {
        return `
            <div class="empty-state">
                <img src="assets/images/tomato.PNG" width="46" height="46" alt="">
                <div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p></div>
            </div>
        `;
    }

    namespace.views = Object.freeze({
        renderHomePage,
        renderLanguagesPage,
        renderSetsPage,
        renderSetActionsPage,
        renderCreateCardPage,
        renderCardsPage,
        renderCardList,
        renderStudyPage,
        renderStudyComplete
    });
})(window.TomatoTails = window.TomatoTails || {});
