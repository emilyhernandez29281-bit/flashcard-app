document.addEventListener("DOMContentLoaded", async function (){
const startButton = document.getElementById("startButton");

const flashcontent = document.getElementById("flashcard-content");
const options = document.getElementById("options");
const createcard = document.getElementById("createcard");
const userInputscreen = document.getElementById("userInputscreen");
const cardForm = document.getElementById("cardForm");
const collection = document.getElementById("collection");
const cardTextInput= document.getElementById("cardText");
const notesContainer = document.getElementById("notesContainer");
const dogphoto = document.getElementById("dogphoto");
const dogHead = document.getElementById("dogHead");
const dogLegs = document.getElementById("dogLegs");
const dogMoodPreviewButton = document.getElementById("dogMoodPreviewButton");
const dogMoodPreviewPanel = document.getElementById("dogMoodPreviewPanel");
const dogMoodPreviewSlider = document.getElementById("dogMoodPreviewSlider");
const dogMoodPreviewOutput = document.getElementById("dogMoodPreviewOutput");
const backbtn0=document.getElementById("backbutton0");
const backbtn1=document.getElementById("backbutton1");
const backbtn2 = document.getElementById("backbutton2");
const backbtn3= document.getElementById("backbutton3");
const backbtn4= document.getElementById("backbutton4");
const backbtn5 = document.getElementById("backbutton5");
const startpractice = document.getElementById("startpractice");
const optionsMenu = document.getElementById("seperateoptions");
const mainOptionsPage = document.getElementById("mainOptionsPage");
const scrollcards =document.getElementById("scrollcards");
const masterFilter=document.getElementById("masterFilter");
const langscreen= document.getElementById("langscreen");
const langoptions=document.getElementById("langoptions");
const addlangbtn= document.getElementById("addlangbtn");
const deletelangbtn= document.getElementById("deletelangbtn");
const cardCategory = document.getElementById("cardCategory");
let categoryButtons = document.querySelectorAll(".category-btn");
const categoryButtonsContainer = document.querySelector(".category-buttons");
const cardPronunciationInput = document.getElementById("cardPronunciation");
const cardSentenceInput = document.getElementById("cardSentence");
const cardSettingsButton = document.getElementById("cardSettingsButton");
const createCardSubmitButton = document.getElementById("createCardSubmitButton");
const cardSettingsPanel = document.getElementById("cardSettingsPanel");
const cardNotesButton = document.getElementById("cardNotesButton");
const cardNotesPanel = document.getElementById("cardNotesPanel");
const showPronunciationSetting = document.getElementById("showPronunciationSetting");
const showSentenceSetting = document.getElementById("showSentenceSetting");
const showCategorySetting = document.getElementById("showCategorySetting");
const authScreen = document.getElementById("authScreen");
const authForm = document.getElementById("authForm");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const forgotPasswordButton = document.getElementById("forgotPasswordButton");
let passwordRecovery = new URLSearchParams(window.location.search).has("reset-password")
    || new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
const authMessage = document.getElementById("authMessage");
const authLoading = document.getElementById("authLoading");
const signInButton = document.getElementById("signInButton");
const signUpButton = document.getElementById("signUpButton");
const signOutButton = document.getElementById("signOutButton");
// Adjust these values to fine-tune each frame on the main board.
// left: move right (+) or left (-); top: move down (+) or up (-).
const dogFrames = [
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead1.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg1.png",  headWidth: 330, headLeft: 90, headTop: -5,  legsWidth: 240, legsLeft: 135, legsTop: 417 },
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead2.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg2.png",  headWidth: 330, headLeft: 90, headTop: 0,  legsWidth: 240, legsLeft: 135, legsTop: 417 },
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead3.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg3.png",  headWidth: 330, headLeft: 90, headTop: -10,  legsWidth: 240, legsLeft: 135, legsTop: 416 },
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead4.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Doglegs4.png", headWidth: 330, headLeft: 90, headTop: -19, legsWidth: 240, legsLeft: 135, legsTop: 416 },
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead5.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg5.png",  headWidth: 330, headLeft: 95, headTop: -10,  legsWidth: 240, legsLeft: 135, legsTop: 416 },
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead6.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg6.png",  headWidth: 330, headLeft: 90, headTop: -15,  legsWidth: 240, legsLeft: 135, legsTop: 416 },
    { head: "images/dogparts/practice%20dog%20heads%20and%20legs/Doghead7.png", legs: "images/dogparts/practice%20dog%20heads%20and%20legs/Doglegs7.png", headWidth: 360, headLeft: 90, headTop: -84, legsWidth: 260, legsLeft: 130, legsTop: 405 }
];
const dogSpeechBubble = document.getElementById("dogSpeechBubble");
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const errorMessage = document.getElementById("errorMessage");
const deletedContainer = document.getElementById("deletedContainer");
const searchBar = document.getElementById("searchBar");
const successMessage = document.getElementById("successMessage");
const viewCreatedCards = document.getElementById("viewCreatedCards");
const ketchupMeterContainer = document.getElementById("ketchupMeterContainer");
const setsScreen = document.getElementById("setsScreen");
const setsContainer = document.getElementById("setsContainer");
const addSetBtn = document.getElementById("addSetBtn");
const deleteSetBtn = document.getElementById("deleteSetBtn");
const deletePopup = document.getElementById("deletePopup");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const mainBoard=document.getElementById("mainBoard");
const redBoard=document.getElementById("redBoard");
// Measure against the artwork so the drawers follow the scaled phone scene.
function positionPracticeSettings() {
    const panel = scrollcards.querySelector(".practice-settings-panel:not([hidden])");
    if (!panel) return;
    const parent = panel.offsetParent;
    if (!parent) return;
    const board = redBoard.getBoundingClientRect();
    const origin = parent.getBoundingClientRect();
    const scale = origin.width / parent.offsetWidth;
    if (!scale || !board.width) return;
    panel.style.left = `${(board.left - origin.left) / scale}px`;
    panel.style.top = `${(board.top - origin.top) / scale + 12}px`;
    panel.style.width = `${board.width / scale}px`;
    panel.style.setProperty("--practice-board-height", `${board.height / scale}px`);
}
// Settings can stay open when a mode replaces the current card's markup.
new MutationObserver(positionPracticeSettings).observe(scrollcards, {
    childList:true, subtree:true, attributes:true, attributeFilter:["hidden"]
});
window.addEventListener("resize", positionPracticeSettings);
redBoard.addEventListener("load", positionPracticeSettings);
scrollcards.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const panel = scrollcards.querySelector(".practice-settings-panel:not([hidden])");
    if (!panel) return;
    event.preventDefault();
    panel.hidden = true;
    const button = scrollcards.querySelector(".settings-btn");
    button?.setAttribute("aria-expanded", "false");
    button?.focus({preventScroll:true});
});

// Keep both popups anchored to the illustrated panel, including when the
// collection screen temporarily hides the board.
document.body.appendChild(deletePopup);
let popupPanelCenter = { x:0.5056, y:0.55 };
function positionAppPopups() {
    const scene = document.getElementById("start").getBoundingClientRect();
    const panel = redBoard.getBoundingClientRect();
    if (!scene.width || !scene.height) return;
    if (panel.width && panel.height) {
        popupPanelCenter = {
            x:(panel.left + panel.width / 2 - scene.left) / scene.width,
            y:(panel.top + panel.height / 2 - scene.top) / scene.height
        };
    }
    for (const popup of [deletePopup, document.getElementById("namePopup"), document.getElementById("goalPopup")]) {
        popup.style.left = `${scene.left + scene.width * popupPanelCenter.x}px`;
        popup.style.top = `${scene.top + scene.height * popupPanelCenter.y}px`;
    }
}
function showDeletePopup() {
    deletePopup.classList.toggle("category-delete-popup", deleteTarget.type === "category");
    const popupTitle = deletePopup.querySelector("h2");
    if (popupTitle) {
        const targetLabel = deleteTarget.type === "language"
            ? "this language"
            : deleteTarget.type === "set"
                ? "this set"
                : deleteTarget.type === "category"
                    ? "this category"
                : deleteTarget.type === "cards"
                    ? "these cards"
                    : "this card";
        popupTitle.textContent = `are you sure you want to delete ${targetLabel}?`;
        popupTitle.style.fontSize = "10px";
        requestAnimationFrame(() => {
            let fontSize = 10;
            while ((popupTitle.scrollHeight > popupTitle.clientHeight || popupTitle.scrollWidth > popupTitle.clientWidth)
                && fontSize > 7) {
                fontSize -= 0.5;
                popupTitle.style.fontSize = `${fontSize}px`;
            }
        });
    }
    positionAppPopups();
    deletePopup.classList.remove("popup-hidden");
}
window.addEventListener("resize", positionAppPopups);
window.addEventListener("scroll", positionAppPopups, { passive:true });
window.visualViewport?.addEventListener("resize", positionAppPopups);
redBoard.addEventListener("load", positionAppPopups);
new ResizeObserver(positionAppPopups).observe(document.getElementById("start"));

// Safari can preserve form-control focus and a stale visual viewport when a
// background tab is restored. Release that focus before suspension, then
// remeasure the collection after the tab becomes visible again.
function releaseCollectionToolbarFocus() {
    if (!document.body.classList.contains("alt-bg")) return;
    const activeElement = document.activeElement;
    if (activeElement?.matches("input, select, textarea")) activeElement.blur();
}

function refreshRestoredCollectionLayout() {
    if (!document.body.classList.contains("alt-bg")) return;
    requestAnimationFrame(() => {
        positionAppPopups();
        notesContainer.querySelectorAll(".note-card-details").forEach(fitCollectionCard);
    });
}

window.addEventListener("pagehide", releaseCollectionToolbarFocus);
window.addEventListener("pageshow", refreshRestoredCollectionLayout);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) releaseCollectionToolbarFocus();
    else refreshRestoredCollectionLayout();
});
const leafOnRedBoard = document.getElementById("leafOnRedBoard");
const collectionViewToggle = document.getElementById("collectionViewToggle");
const gridViewBtn = document.getElementById("gridViewBtn");
const tableViewBtn = document.getElementById("tableViewBtn");
const calendarViewBtn = document.getElementById("calendarViewBtn");
const goalAchievement = document.getElementById("goalAchievement");
const achievementGif = document.getElementById("achievementGif");
const goalGiftGif = document.getElementById("goalGiftGif");
const goalGiftPopup = document.getElementById("goalGiftPopup");
document.body.appendChild(goalGiftPopup);
const openGoalGiftButton = document.getElementById("openGoalGift");
const closeGoalPreviewButton = document.getElementById("closeGoalPreview");
const goalAchievementParent = goalAchievement.parentElement;
let goalPreviewActive = false;
const goalFoodReward = document.getElementById("goalFoodReward");
const goalFoodAnnouncement = document.getElementById("goalFoodAnnouncement");
const goalGiftFeedOptions = document.getElementById("goalGiftFeedOptions");
let goalGiftTimer;
let goalGiftToken = 0;
let goalFoodDrag = null;
let goalGiftFoodName = "";
let goalGiftAwarded = false;

function positionGoalGiftPopup() {
    if (!goalGiftPopup.open) return;
    const head = dogHead.getBoundingClientRect();
    const popup = goalGiftPopup.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const centerX = (viewportWidth - popup.width) / 2;
    const centerY = (viewportHeight - popup.height) / 2;
    const positions = [
        {x:centerX, y:centerY},
        {x:head.left - popup.width - 12, y:centerY},
        {x:head.right + 12, y:centerY},
        {x:centerX, y:head.bottom + 12},
        {x:centerX, y:head.top - popup.height - 12}
    ];
    // Choose the least overlap with the dog while keeping the popup on screen.
    let bestPosition;
    let smallestOverlap = Infinity;
    for (const position of positions) {
        const x = Math.max(16, Math.min(position.x, viewportWidth - popup.width - 16));
        const y = Math.max(16, Math.min(position.y, viewportHeight - popup.height - 16));
        const overlap = Math.max(0, Math.min(x + popup.width, head.right) - Math.max(x, head.left))
            * Math.max(0, Math.min(y + popup.height, head.bottom) - Math.max(y, head.top));
        if (overlap < smallestOverlap) {
            bestPosition = {x, y};
            smallestOverlap = overlap;
        }
        if (overlap === 0) break;
    }
    goalGiftPopup.style.left = `${bestPosition.x}px`;
    goalGiftPopup.style.top = `${bestPosition.y}px`;
}
window.addEventListener("resize", positionGoalGiftPopup);

function playGoalCelebration() {
    resetGoalFoodReveal();
    renderDogFullness();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        revealGoalFood();
        return;
    }
    const token = goalGiftToken;
    const showGift = () => {
        if (token === goalGiftToken) revealGoalFood();
    };
    achievementGif.onload = () => {
        if (token !== goalGiftToken) return;
        clearTimeout(goalGiftTimer);
        achievementGif.hidden = false;
        // The raining-tomatoes celebration has twenty 100 ms frames.
        goalGiftTimer = setTimeout(showGift, 2000);
    };
    achievementGif.onerror = showGift;
    goalGiftTimer = setTimeout(showGift, 10000);
    achievementGif.src = `images/website-only/reacheddailygoalpage/rainingtomatoes.gif?play=${Date.now()}`;
}

function revealGoalFood() {
    const tomatoRainHidden = achievementGif.hidden;
    resetGoalFoodReveal();
    achievementGif.hidden = tomatoRainHidden;
    goalAchievement.classList.add("gift-reveal");
    const products = [...document.querySelectorAll("#vendingProducts .vending-product")];
    const product = products[Math.floor(Math.random() * products.length)];
    if (!product) return;
    const name = product.dataset.name;
    goalGiftFoodName = name;
    goalFoodReward.src = product.querySelector("img").getAttribute("src");
    goalFoodReward.alt = name;
    openGoalGiftButton.hidden = false;
    // A nonmodal dialog keeps the dog's head available as a drop target.
    goalGiftPopup.show();
    positionGoalGiftPopup();
    openGoalGiftButton.focus();
}

function openGoalGift() {
    if (!goalGiftPopup.open || openGoalGiftButton.hidden || openGoalGiftButton.disabled) return;
    openGoalGiftButton.disabled = true;
    const token = goalGiftToken;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        playGoalGiftReveal(token);
        return;
    }
    openGoalGiftButton.classList.add("is-shaking");
    goalGiftTimer = setTimeout(() => {
        if (token === goalGiftToken) playGoalGiftReveal(token);
    }, 650);
}

function playGoalGiftReveal(token) {
    clearTimeout(goalGiftTimer);
    openGoalGiftButton.classList.remove("is-shaking");
    const hideClosedGift = () => {
        openGoalGiftButton.hidden = true;
        document.getElementById("closeGoalGift").focus();
    };

    const finish = () => {
        if (token !== goalGiftToken) return;
        recordGoalGiftReward();
        clearTimeout(goalGiftTimer);
        // This GIF plays once and holds its open-box frame after the last frame.
        goalGiftGif.onload = null;
        goalGiftGif.onerror = null;
        hideClosedGift();
        goalFoodReward.hidden = false;
        goalFoodReward.classList.add("is-revealed");
        goalFoodAnnouncement.textContent = `${goalFoodReward.alt.replace(/\b\w/g, letter => letter.toUpperCase())}!`;
        goalGiftFeedOptions.hidden = false;
        positionGoalGiftPopup();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
    }
    goalGiftGif.onload = () => {
        if (token !== goalGiftToken) return;
        recordGoalGiftReward();
        clearTimeout(goalGiftTimer);
        hideClosedGift();
        goalGiftGif.hidden = false;
        goalFoodReward.hidden = false;
        // Nine 170 ms frames open the box. Start the food fade as the lid lifts.
        goalFoodReward.classList.add("is-opening");
        goalGiftTimer = setTimeout(finish, 1530);
    };
    goalGiftGif.onerror = finish;
    goalGiftTimer = setTimeout(finish, 10000);
    goalGiftGif.src = `images/shared/Gift_reveal.gif?play=${Date.now()}`;
}

function recordGoalGiftReward() {
    if (goalPreviewActive || goalGiftAwarded || !goalGiftFoodName) return;
    goalGiftAwarded = true;
    SnackChallenges.earnGift(snackChallenges, goalGiftFoodName);
    saveAppData();
}

function resetGoalFoodReveal() {
    cancelGoalFoodDrag();
    goalGiftFoodName = "";
    goalGiftAwarded = false;
    goalGiftFeedOptions.hidden = true;
    goalGiftToken++;
    clearTimeout(goalGiftTimer);
    goalAchievement.classList.remove("gift-reveal");
    achievementGif.onload = null;
    achievementGif.onerror = null;
    achievementGif.hidden = true;
    goalGiftGif.onload = null;
    goalGiftGif.onerror = null;
    goalGiftGif.hidden = true;
    openGoalGiftButton.hidden = true;
    openGoalGiftButton.disabled = false;
    openGoalGiftButton.classList.remove("is-shaking");
    if (goalGiftPopup.open) goalGiftPopup.close();
    goalFoodReward.hidden = true;
    goalFoodReward.classList.remove("is-opening", "is-revealed");
    goalFoodAnnouncement.textContent = "";
}

function closeGoalGiftPopup() {
    resetGoalFoodReveal();
    achievementGif.hidden = goalAchievement.hidden;
}

document.getElementById("closeGoalGift").addEventListener("click", closeGoalGiftPopup);
openGoalGiftButton.addEventListener("click", openGoalGift);
document.getElementById("feedGoalGift").addEventListener("click", feedGoalGift);

function feedGoalGift() {
    if (!goalGiftPopup.open || goalGiftFeedOptions.hidden || dogEatingAnimation) return false;
    if (!goalPreviewActive && !SnackChallenges.consume(snackChallenges, goalGiftFoodName)) return false;
    cancelGoalFoodDrag();
    goalGiftFeedOptions.hidden = true;
    goalFoodReward.hidden = true;
    if (!goalPreviewActive) {
        rewardDogFullness("snack");
        saveAppData();
    }
    playDogEating();
    goalFoodAnnouncement.textContent = "Yum! Your dog enjoyed the gift!";
    positionGoalGiftPopup();
    return true;
}

function cancelGoalFoodDrag() {
    if (!goalFoodDrag) return;
    const {id, ghost} = goalFoodDrag;
    goalFoodDrag = null;
    ghost?.remove();
    dogHead.classList.remove("snack-drop-target");
    if (goalFoodReward.hasPointerCapture(id)) goalFoodReward.releasePointerCapture(id);
}

goalFoodReward.addEventListener("dragstart", event => event.preventDefault());
goalFoodReward.addEventListener("pointerdown", event => {
    if (event.button !== 0 || goalGiftFeedOptions.hidden || dogEatingAnimation || goalFoodDrag) return;
    goalFoodDrag = {id:event.pointerId, x:event.clientX, y:event.clientY, ghost:null};
    goalFoodReward.setPointerCapture(event.pointerId);
});
goalFoodReward.addEventListener("pointermove", event => {
    if (!goalFoodDrag || goalFoodDrag.id !== event.pointerId) return;
    if (!goalFoodDrag.ghost) {
        if (Math.hypot(event.clientX - goalFoodDrag.x, event.clientY - goalFoodDrag.y) < 8) return;
        const ghost = goalFoodReward.cloneNode(false);
        ghost.removeAttribute("id");
        ghost.className = "snack-drag-ghost";
        ghost.alt = "";
        ghost.setAttribute("aria-hidden", "true");
        document.body.appendChild(ghost);
        goalFoodDrag.ghost = ghost;
    }
    goalFoodDrag.ghost.style.left = `${event.clientX}px`;
    goalFoodDrag.ghost.style.top = `${event.clientY}px`;
    dogHead.classList.toggle("snack-drop-target", isOverDogHead(event));
});
goalFoodReward.addEventListener("pointerup", event => {
    if (!goalFoodDrag || goalFoodDrag.id !== event.pointerId) return;
    const droppedOnDog = goalFoodDrag.ghost && isOverDogHead(event);
    cancelGoalFoodDrag();
    if (droppedOnDog) feedGoalGift();
});
goalFoodReward.addEventListener("pointercancel", cancelGoalFoodDrag);
goalFoodReward.addEventListener("lostpointercapture", cancelGoalFoodDrag);
goalGiftPopup.addEventListener("cancel", event => {
    event.preventDefault();
    closeGoalGiftPopup();
});

function previewDailyGoalAchievement() {
    if (achievementPlaying || goalPreviewActive) return;
    goalPreviewActive = true;
    document.body.appendChild(goalAchievement);
    goalAchievement.classList.add("is-preview");
    closeGoalPreviewButton.hidden = false;
    goalAchievement.hidden = false;
    closeGoalPreviewButton.focus();
    playGoalCelebration();
}

function closeDailyGoalPreview() {
    if (!goalPreviewActive) return;
    resetGoalFoodReveal();
    goalPreviewActive = false;
    goalAchievement.hidden = true;
    closeGoalPreviewButton.hidden = true;
    goalAchievement.classList.remove("is-preview");
    goalAchievementParent.appendChild(goalAchievement);
}

closeGoalPreviewButton.addEventListener("click", closeDailyGoalPreview);
document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (goalGiftPopup.open) closeGoalGiftPopup();
    else if (goalPreviewActive) closeDailyGoalPreview();
});
const masteredAnimation = document.getElementById("masteredAnimation");
const masteredGif = document.getElementById("masteredGif");
// Keep the celebration above the practice card's separate stacking context.
document.body.appendChild(masteredAnimation);
let masteryPlaying = false;
let masteryTimer;
let masteryAnimationToken = 0;
let masteryCardId = null;
let masteryQueueIndex = -1;

function positionMasteredAnimation() {
    if (!masteryPlaying) return;
    const rect = redBoard.getBoundingClientRect();
    Object.assign(masteredAnimation.style, {
        top: `${rect.top + 8}px`, left: `${rect.left}px`,
        width: `${rect.width}px`, height: `${rect.height}px`
    });
}
window.addEventListener("resize", positionMasteredAnimation);

function hideMasteredAnimation({ preserveMasteryContext = false } = {}) {
    masteryAnimationToken += 1;
    clearTimeout(masteryTimer);
    masteredGif.onload = null;
    masteredGif.onerror = null;
    masteredAnimation.hidden = true;
    scrollcards.classList.remove("mastery-playing");
    scrollcards.inert = false;
    mainBoard.classList.remove("mastery-playing");
    masteryPlaying = false;
    if (!preserveMasteryContext) {
        masteryCardId = null;
        masteryQueueIndex = -1;
    }
}

function playMasteredAnimation(onComplete) {
    hideMasteredAnimation({ preserveMasteryContext:true });
    const animationToken = masteryAnimationToken;
    masteryPlaying = true;
    scrollcards.classList.add("mastery-playing");
    mainBoard.classList.add("mastery-playing");
    positionMasteredAnimation();
    masteredAnimation.hidden = false;
    const finish = () => {
        if (animationToken !== masteryAnimationToken) return;
        hideMasteredAnimation();
        onComplete();
    };
    // Play one full loop (36 frames, 3.96 seconds) after the GIF loads.
    masteredGif.onload = () => {
        clearTimeout(masteryTimer);
        masteryTimer = window.setTimeout(finish, 3960);
    };
    masteredGif.onerror = finish;
    masteryTimer = window.setTimeout(finish, 10000);
    masteredGif.src = `images/practicemodeimages/masteredgiff.gif?play=${Date.now()}`;
}
const returnToOptionsBtn = document.getElementById("returnToOptionsBtn");
const keepPracticingBtn = document.getElementById("keepPracticingBtn");

let currentDogIndex=0;
let dogMoodPreviewLevel = null;
let currentLanguage=null;
let currentSet = null;
let creationSaving = false;
let collectionView = "grid";
const recentlyCreatedCardIds = new Set();
let highlightedCollectionCardIds = new Set();
let collectionCalendarMonth = null;
let collectionCalendarYear = null;
let collectionCalendarShowingMonths = true;
let achievementPlaying = false;
let dailyGoalReached = false;

let loadedData = await window.flashcardStorage.initialize();
let initialAuthenticatedUser = null;
let initialAuthError = null;

try {
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error) throw error;
    initialAuthenticatedUser = data.session?.user || null;
    if (initialAuthenticatedUser) {
        if (!passwordRecovery) {
            setAuthBusy(true);
            setSignInLoading(true);
        }
        loadedData = await window.flashcardStorage.useSupabase(
            initialAuthenticatedUser,
            loadedData
        );
    }
} catch (error) {
    initialAuthError = error;
    console.error("Supabase could not restore the account.", error);
}

let sessionGoal = loadedData.settings.sessionGoal;   // user sets this
let sessionGoalMode = loadedData.settings.sessionGoalMode === "master" ? "master" : "study";
let setGoals = SetGoals.normalize(loadedData.settings.setGoals);
let sessionMasteredCards = new Set();
let previousMasteredCards = new Set(loadedData.cards.filter(card => card.status === "mastered").map(card => card.id));
let masteryGoalUpdateTimer = null;
let lastStudiedAt = Number(loadedData.settings.lastStudiedAt) || 0;
let dogFullness = DogFullness.normalize(loadedData.settings.dogFullness, lastStudiedAt);
let dogFullnessRewardTimer;
let sessionProgress = 0; // reveals reached at the start or through Next
let countCurrentPracticeReveal = true;
let tomatoes = loadedData.settings.tomatoes;
let vendingTomatoes = loadedData.settings.vendingTomatoes || 0;
let snackChallenges = SnackChallenges.normalize(loadedData.settings.snackChallenges);
let showPronunciationField = loadedData.settings.showPronunciationField !== false;
let showSentenceField = loadedData.settings.showSentenceField !== false;
let showCategoryField = loadedData.settings.showCategoryField !== false;
let showTablePronunciationColumn = loadedData.settings.showTablePronunciationColumn !== false;
let showTablePropertyColumn = loadedData.settings.showTablePropertyColumn !== false;
let showTableSentenceRows = loadedData.settings.showTableSentenceRows !== false;
let practiceReverseSides = loadedData.settings.practiceReverseSides === true;
let practiceShowPronunciation = loadedData.settings.practiceShowPronunciation === true;
let practiceShowCategory = loadedData.settings.practiceShowCategory === true;
let practiceTypingEnabled = loadedData.settings.practiceTypingEnabled === true;
let practiceShowTimer = loadedData.settings.practiceShowTimer !== false;
if (globalThis.practiceTimer) globalThis.practiceTimer.onClose = () => {
    practiceShowTimer = false;
    saveAppData();
};
globalThis.practiceTimer?.setDefaultDuration?.(loadedData.settings.practiceTimerDurationMs);
if (globalThis.practiceTimer) globalThis.practiceTimer.onDurationChange = () => saveAppData();
globalThis.practiceCardFilter = loadedData.settings.practiceCardFilter || "all";
let spacedRepetitionSchedule = loadedData.settings.spacedRepetitionSchedule && typeof loadedData.settings.spacedRepetitionSchedule === "object"
    ? loadedData.settings.spacedRepetitionSchedule
    : {};
let goalCompletionDates = Array.isArray(loadedData.settings.goalCompletionDates)
    ? loadedData.settings.goalCompletionDates
    : [];

function saveSession() {
    saveAppData();
}

function saveSetGoalSettings() {
    if (currentSet) SetGoals.configure(setGoals, currentSet, sessionGoal, sessionGoalMode);
}

function restoreSetGoal() {
    const goal = SetGoals.progress(setGoals, currentSet, 10, "study");
    sessionGoal = goal.target;
    sessionGoalMode = goal.mode;
    saveSetGoalSettings();
}

function recordSetGoalActivity(activity, card = null) {
    const setId = card?.setId || currentSet;
    if (setId) {
        const goal = SetGoals.progress(setGoals, setId, 10, "study");
        SetGoals.record(setGoals, setId, activity, card?.id, goal.target, goal.mode);
    }
}

function updateSetDailyGoalBars() {
    setsContainer.querySelectorAll(".set-btn").forEach(button => {
        button.querySelector(".set-daily-goal")?.remove();
        const goal = SetGoals.progress(setGoals, button.dataset.recordId, 10, "study");
        const progress = document.createElement("span");
        progress.className = "set-daily-goal";
        if (goal.achieved) {
            const achievement = document.createElement("span");
            achievement.className = "set-daily-goal-achieved";
            achievement.textContent = "✓ Goal achieved";
            progress.appendChild(achievement);
            button.appendChild(progress);
            return;
        }
        const label = document.createElement("span");
        label.className = "set-daily-goal-label";
        label.textContent = `${goal.count} / ${goal.target}`;
        const bar = document.createElement("span");
        bar.className = "set-daily-goal-track";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-label", `Daily goal: cards ${goal.mode === "master" ? "mastered" : "studied"}`);
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", String(goal.target));
        bar.setAttribute("aria-valuenow", String(Math.min(goal.count, goal.target)));
        bar.setAttribute("aria-valuetext", `${goal.count} of ${goal.target}`);
        const fill = document.createElement("span");
        fill.style.width = `${goal.percent}%`;
        bar.appendChild(fill);
        progress.append(label, bar);
        button.appendChild(progress);
    });
}

setInterval(updateSetDailyGoalBars, 60000);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateSetDailyGoalBars();
});

function renderDogHungerMood(level, enteringPractice = false) {
    // Study feedback keeps its own poses; achievements share the dog's current hunger mood.
    if (document.body.classList.contains("auth-locked")
        || (!enteringPractice && options.classList.contains("hidden") && goalAchievement.hidden)) return;
    const mood = DogFullness.mood(level, dogFullness.happyMood);
    dogHead.src = mood.src;
    dogLegs.src = dogFrames[0].legs;
    dogphoto.style.setProperty("--head-width", `${mood.width}px`);
    dogphoto.style.setProperty("--head-left", `${mood.left}px`);
    dogphoto.style.setProperty("--head-top", `${mood.top}px`);
    dogphoto.style.setProperty("--head-width-mobile", `${mood.width / 5}%`);
    dogphoto.style.setProperty("--head-left-mobile", `${mood.left / 5}%`);
    dogphoto.style.setProperty("--head-top-mobile", `${mood.top / 5}%`);
    dogphoto.style.setProperty("--legs-width", "240px");
    dogphoto.style.setProperty("--legs-left", "135px");
    dogphoto.style.setProperty("--legs-top", "417px");
    dogphoto.setAttribute("data-hunger-mood", String(mood.stage));
    dogphoto.setAttribute("aria-label", `Your study dog feels ${mood.feeling}. ${Math.round(level)}% full.`);
    dogSpeechBubble.hidden = false;
}

function renderDogFullness() {
    const meter = document.getElementById("dogFullness");
    const level = DogFullness.displayLevel(dogMoodPreviewLevel ?? DogFullness.level(dogFullness));
    meter.setAttribute("aria-valuenow", String(Math.round(level)));
    const hearts = meter.querySelectorAll(".dog-heart-fill");
    meter.setAttribute("aria-valuetext", `${(level / 100 * hearts.length).toFixed(1)} of ${hearts.length} hearts full`);
    hearts.forEach((heart, index) => {
        heart.style.width = `${Math.max(0, Math.min(100, (level / 100 * hearts.length - index) * 100))}%`;
    });
    renderDogHungerMood(level);
}

function rewardDogFullness(activity) {
    const now = Date.now();
    const before = DogFullness.level(dogFullness, now);
    const after = DogFullness.reward(dogFullness, activity, now);
    renderDogFullness();
    if (after > before) {
        const message = document.getElementById("dogFullnessReward");
        message.textContent = after === 100 ? "Full tummy!" : `+${Number((after - before).toFixed(1))}% fullness!`;
        clearTimeout(dogFullnessRewardTimer);
        dogFullnessRewardTimer = setTimeout(() => { message.textContent = ""; }, 8000);
    }
}

// Recompute from the saved timestamp, including time spent outside the app.
setInterval(renderDogFullness, 60000);
new MutationObserver(() => {
    const hidden = options.classList.contains("hidden");
    dogMoodPreviewButton.hidden = hidden;
    if (hidden) closeDogMoodPreview();
    else renderDogFullness();
}).observe(options, {attributes:true, attributeFilter:["class"]});
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) renderDogFullness();
});

const tomatoText = document.getElementById("tomatoText");

const goalPopup = document.getElementById("goalPopup");
const goalPopupInput = document.getElementById("goalPopupInput");
const goalPopupMode = document.getElementById("goalPopupMode");
const goalPopupError = document.getElementById("goalPopupError");
const goalPopupFilter = document.getElementById("goalPopupFilter");
tomatoText.addEventListener("click", () => {
    if (goalPopup.open) return;
    goalPopupInput.value = sessionGoal;
    goalPopupMode.value = sessionGoalMode;
    goalPopupFilter.value = globalThis.practiceCardFilter || "all";
    goalPopupError.textContent = "";
    goalPopup.showModal();
    positionAppPopups();
    goalPopupInput.focus();
    goalPopupInput.select();
});
document.getElementById("goalPopupForm").addEventListener("submit", event => {
    event.preventDefault();
    const goal = Number(goalPopupInput.value);
    if (!Number.isSafeInteger(goal) || goal < 1) {
        goalPopupError.textContent = "Please enter a whole number of at least 1.";
        goalPopupInput.focus();
        return;
    }
    const filter = goalPopupFilter.value;
    if (!["all", "mastered", "unmastered", ...categories].includes(filter)) return;
    const filterChanged = filter !== (globalThis.practiceCardFilter || "all");
    if (sessionGoalMode !== goalPopupMode.value || filterChanged) resetMeter();
    globalThis.practiceCardFilter = filter;
    sessionGoal = goal;
    sessionGoalMode = goalPopupMode.value;
    saveSetGoalSettings();
    dailyGoalReached = false;
    saveSession();
    goalPopup.close();
    if (filterChanged || globalThis.goalLessonSession?.active) restartFilteredPractice();
    updateMeter();
});
goalPopupInput.addEventListener("input", () => { goalPopupError.textContent = ""; });
document.getElementById("goalPopupCancel").addEventListener("click", () => goalPopup.close());

function updateDog(){
     dogphoto.classList.add("dog-fade");
    setTimeout(()=>{

    currentDogIndex =(currentDogIndex+1)%dogFrames.length;
     setDogFrame(currentDogIndex);
     dogphoto.classList.remove("dog-fade");
    },50);
    
}
function subtractDog(){
     dogphoto.classList.add("dog-fade");
    setTimeout(()=>{

    currentDogIndex =(currentDogIndex-1+dogFrames.length)%dogFrames.length;
     setDogFrame(currentDogIndex);
     dogphoto.classList.remove("dog-fade");
    },50);
    
}

function setDogFrame(index){
    const frame = dogFrames[index];
    dogphoto.setAttribute("data-dog-frame", String(index + 1));
    dogphoto.setAttribute("data-speech-side", index % 2 ? "left" : "right");
    dogSpeechBubble.hidden = false;
    dogSpeechBubble.textContent = "Happy you're here! Let's grow together.";
    dogHead.src = frame.head;
    dogLegs.src = frame.legs;
    dogphoto.setAttribute("aria-label", `Your happy study dog says: ${dogSpeechBubble.textContent}`);

    dogphoto.style.setProperty("--head-width", `${frame.headWidth}px`);
    dogphoto.style.setProperty("--head-left", `${frame.headLeft}px`);
    dogphoto.style.setProperty("--head-top", `${frame.headTop}px`);
    dogphoto.style.setProperty("--head-width-mobile", "66%");
    dogphoto.style.setProperty("--head-left-mobile", "18%");
    dogphoto.style.setProperty("--head-top-mobile", "-1%");
    dogphoto.style.setProperty("--legs-width", `${frame.legsWidth}px`);
    dogphoto.style.setProperty("--legs-left", `${frame.legsLeft}px`);
    dogphoto.style.setProperty("--legs-top", `${frame.legsTop}px`);
    updateQuizSpeech();
}

function updateQuizSpeech() {
    if (scrollcards.classList.contains("scroll-cards")) return;
    const typingCard = scrollcards.querySelector?.(".typing-practice");
    let result;
    if (typingCard) {
        const selected = typingCard.dataset.typingResult;
        result = selected ? {correct:selected === "correct"} : null;
    } else if (scrollcards.classList.contains("quiz-mode")) {
        result = quizState?.queue[quizState.index] && quizState.results[quizState.index];
    } else return;
    dogSpeechBubble.hidden = !result;
    dogphoto.setAttribute("data-quiz-feedback", result ? (result.correct ? "correct" : "incorrect") : "");
    dogSpeechBubble.textContent = result ? (result.correct ? "Correct!" : "Not quite...") : "";
    dogphoto.setAttribute("aria-label", result ? `Your study dog says: ${dogSpeechBubble.textContent}` : "Your study dog");
}

function updateDogMoodPreviewLabel() {
    const active = dogMoodPreviewLevel !== null;
    dogMoodPreviewButton.textContent = active ? "Close mood preview" : "Preview hunger moods";
    dogMoodPreviewButton.setAttribute("aria-expanded", String(active));
    dogMoodPreviewOutput.textContent = active
        ? `${Math.round(dogMoodPreviewLevel)}% full · ${DogFullness.mood(dogMoodPreviewLevel, dogFullness.happyMood).src.split("/").pop().replace(".png", "")}`
        : "";
}

function previewDogMood(level) {
    dogMoodPreviewLevel = Math.max(0, Math.min(100, Number(level) || 0));
    dogMoodPreviewSlider.value = String(dogMoodPreviewLevel);
    dogMoodPreviewPanel.hidden = false;
    document.getElementById("dogFullnessReward").textContent = "";
    renderDogFullness();
    updateDogMoodPreviewLabel();
}

function closeDogMoodPreview() {
    dogMoodPreviewLevel = null;
    dogMoodPreviewPanel.hidden = true;
    renderDogFullness();
    updateDogMoodPreviewLabel();
}

function showMainBoardDog(){
    if (document.body.classList.contains("auth-locked")) {
        renderDogFullness();
        setDogFrame(0);
        dogphoto.setAttribute("aria-label", "Your study dog with closed eyes");
        dogphoto.classList.remove("hidden-dog", "dog-fade");
        return;
    }
    currentDogIndex = 0;
    setDogFrame(0);
    renderDogFullness();
    dogphoto.classList.remove("hidden-dog");
}
showMainBoardDog();
updateDogMoodPreviewLabel();

dogMoodPreviewButton.addEventListener("click", () => {
    if (dogMoodPreviewLevel === null) previewDogMood(100);
    else closeDogMoodPreview();
});
dogMoodPreviewSlider.addEventListener("input", () => previewDogMood(dogMoodPreviewSlider.value));
document.getElementById("dogMoodPreviewClose").addEventListener("click", closeDogMoodPreview);
let cards=loadedData.cards;
let languages=loadedData.languages;
let sets=loadedData.sets;
let categoriesBySet = loadedData.settings.categoriesBySet || {};
globalThis.categoryColorsBySet = loadedData.settings.categoryColorsBySet || {};
globalThis.defaultCategoriesBySet = loadedData.settings.defaultCategoriesBySet || {};
let categories = [];

function activateSetCategories(setId) {
    if (currentSet) categoriesBySet[currentSet] = [...categories];
    currentSet = setId;
    restoreSetGoal();
    categories = window.flashcardCategories.normalize(categoriesBySet[setId] || []);
    categoryPage = 0;
    cardCategory.value = "";
    masterFilter.value = "all";
    const savedFilter = globalThis.practiceCardFilter || "all";
    globalThis.practiceCardFilter = ["all", "mastered", "unmastered", ...categories].includes(savedFilter) ? savedFilter : "all";
    renderCategoryControls();
}

const categoryAliases = {
    object: "noun",
    action: "verb",
    describe: "adjective",
    feeling: "adverb",
    everyday: "other"
};

function normalizeCategory(category) {
    const value = String(category ?? "other").trim();
    const available = typeof categories !== "undefined" ? categories : ["noun", "verb", "adjective", "adverb", "other"];
    return available.find(name => name.toLowerCase() === value.toLowerCase()) || categoryAliases[value.toLowerCase()] || value;
}

function categoryList(value) {
    let values = value;
    if (typeof value === "string" && value.startsWith("[")) {
        try { values = JSON.parse(value); } catch { values = value; }
    }
    return [...new Set((Array.isArray(values) ? values : [values])
        .filter(value => typeof value === "string" && value.trim())
        .map(normalizeCategory))];
}

function categoryValue(value) {
    const values = categoryList(value);
    // Keep legacy single-category cards compatible with the existing text column.
    return values.length > 1 ? JSON.stringify(values) : values[0] || "";
}

function categoryLabel(value) { return categoryList(value).join(" · "); }

function renderCategoryBadges(container, value) {
    container.replaceChildren();
    container.classList.add("category-badges");
    container.title = categoryLabel(value);
    categoryList(value).forEach(name => {
        const badge = document.createElement("span");
        badge.className = "category-badge";
        badge.textContent = name;
        badge.dataset.category = name;
        const color = getCategoryColor(name);
        badge.style.backgroundColor = color;
        badge.style.color = getCategoryTextColor(color);
        container.appendChild(badge);
    });
}

function toggleCategoryValue(value, name) {
    if (!name) return {value:""};
    const selected = categoryList(value);
    const index = selected.indexOf(name);
    if (index >= 0) selected.splice(index, 1);
    else selected.push(name);
    return {value:categoryValue(selected)};
}

function prioritizeSelectedCategories(menu, value) {
    const options = new Map([...menu.querySelectorAll("button")]
        .map(option => [option.dataset.category, option]));
    const orderedCategories = [...new Set([...categoryList(value), ...categories, ""])];
    orderedCategories.forEach(name => {
        const option = options.get(name);
        if (option) menu.appendChild(option);
    });
}

if (!Array.isArray(languages)) {
    languages = [];
}
if (!Array.isArray(sets)) sets = [];

cards = cards.map(card => {
  return {
    ...card,
    id: card.id || crypto.randomUUID(),
    status: card.status || "new",
    category: categoryValue(card.category ?? "other"),
    pronunciation: card.pronunciation || "",
    sentence: card.sentence || ""
  };
});

renderCategoryFilters();
const savedMasterFilter = normalizeCategory(loadedData.settings?.masterFilterValue || "all");
masterFilter.value = ["all", ...categories, "mastered", "unmastered"].includes(savedMasterFilter)
    ? savedMasterFilter
    : "all";
globalThis.collectionMasterFilter?.setValues(loadedData.settings?.masterFilterValues || [masterFilter.value]);
saveCards(); // save cards with consistent IDs

masterFilter.classList.add("hidden-Filter");
ketchupMeterContainer.classList.add("hidden-meter");

function getAppData(){
    if (currentSet) categoriesBySet[currentSet] = [...categories];
    return {
        languages,
        sets,
        cards,
        settings: {
            languageOrder: languages.map(language => language.id),
            setOrder: sets.map(set => set.id),
            sessionGoal,
            sessionGoalMode,
            setGoals,
            lastStudiedAt,
            dogFullness,
            tomatoes,
            vendingTomatoes,
            snackChallenges,
            masterFilterValue: masterFilter.value,
            masterFilterValues: globalThis.collectionMasterFilter?.values() || [masterFilter.value],
            goalCompletionDates,
            showPronunciationField,
            showSentenceField,
            showCategoryField,
            categories,
            categoriesBySet,
            categoryColorsBySet:globalThis.categoryColorsBySet || {},
            defaultCategoriesBySet:globalThis.defaultCategoriesBySet || {},
            showTablePronunciationColumn,
            showTablePropertyColumn,
            showTableSentenceRows,
            practiceReverseSides,
            practiceShowPronunciation,
            practiceShowCategory,
            practiceTypingEnabled,
            practiceShowTimer,
            practiceTimerDurationMs:globalThis.practiceTimer?.getDefaultDuration?.() || 10 * 60000,
            practiceCardFilter:globalThis.practiceCardFilter || "all",
            spacedRepetitionSchedule
        }
    };
}

function applyAppData(data){
    currentSet = null;
    categoriesBySet = data.settings?.categoriesBySet || {};
    globalThis.categoryColorsBySet = data.settings?.categoryColorsBySet || {};
    globalThis.defaultCategoriesBySet = data.settings?.defaultCategoriesBySet || {};
    categories = [];
    categoryPage = 0;
    cardCategory.value = "";
    languages = Array.isArray(data.languages) ? data.languages : [];
    sets = Array.isArray(data.sets) ? data.sets : [];
    cards = Array.isArray(data.cards)
        ? data.cards.map(card => ({ ...card, category: categoryValue(card.category ?? "other") }))
        : [];
    sessionGoal = Number(data.settings?.sessionGoal) || 10;
    sessionGoalMode = data.settings?.sessionGoalMode === "master" ? "master" : "study";
    setGoals = SetGoals.normalize(data.settings?.setGoals);
    sessionMasteredCards.clear();
    previousMasteredCards = new Set(cards.filter(card => card.status === "mastered").map(card => card.id));
    lastStudiedAt = Number(data.settings?.lastStudiedAt) || 0;
    dogFullness = DogFullness.normalize(data.settings?.dogFullness, lastStudiedAt);
    renderDogFullness();
    tomatoes = Number(data.settings?.tomatoes) || 0;
    vendingTomatoes = Number(data.settings?.vendingTomatoes) || 0;
    snackChallenges = SnackChallenges.normalize(data.settings?.snackChallenges);
    goalCompletionDates = Array.isArray(data.settings?.goalCompletionDates)
        ? data.settings.goalCompletionDates
        : [];
    showPronunciationField = data.settings?.showPronunciationField !== false;
    showSentenceField = data.settings?.showSentenceField !== false;
    showCategoryField = data.settings?.showCategoryField !== false;
    showTablePronunciationColumn = data.settings?.showTablePronunciationColumn !== false;
    showTablePropertyColumn = data.settings?.showTablePropertyColumn !== false;
    showTableSentenceRows = data.settings?.showTableSentenceRows !== false;
    practiceReverseSides = data.settings?.practiceReverseSides === true;
    practiceShowPronunciation = data.settings?.practiceShowPronunciation === true;
    practiceShowCategory = data.settings?.practiceShowCategory === true;
    practiceTypingEnabled = data.settings?.practiceTypingEnabled === true;
    practiceShowTimer = data.settings?.practiceShowTimer !== false;
    globalThis.practiceTimer?.setDefaultDuration?.(data.settings?.practiceTimerDurationMs);
    globalThis.practiceCardFilter = data.settings?.practiceCardFilter || "all";
    globalThis.practiceTimer?.setVisible(practiceShowTimer);
    spacedRepetitionSchedule = data.settings?.spacedRepetitionSchedule && typeof data.settings.spacedRepetitionSchedule === "object"
        ? data.settings.spacedRepetitionSchedule
        : {};
    renderCategoryControls();
    applyCardFieldSettings();
    const savedMasterFilter = normalizeCategory(data.settings?.masterFilterValue || "all");
    masterFilter.value = ["all", ...categories, "mastered", "unmastered"].includes(savedMasterFilter)
        ? savedMasterFilter
        : "all";
    globalThis.collectionMasterFilter?.setValues(data.settings?.masterFilterValues || [masterFilter.value]);
    currentLanguage = null;
    currentSet = null;
    renderlanguagebtns();
    renderSets();
    renderCards(masterFilter.value);
    updateMeter();
}

function showLimitMessage(text) {
    const element = document.getElementById("limitMessage");
    element.textContent = text;
    element.hidden = !text;
}

function updateAccountUsage() {
    const quota = window.accountLimits;
    const plan = quota.getPlan();
    const planBadge = document.getElementById("planBadge");
    planBadge.hidden = !plan.ready;
    planBadge.textContent = plan.isPro ? "Pro" : "Go Pro";
    planBadge.title = plan.isPro ? "View subscription" : "View Pro upgrade options";
    planBadge.classList.toggle("is-pro", Boolean(plan.isPro));
    document.getElementById("accountUsage").hidden = Boolean(plan.ready && plan.isPro);
    document.getElementById("languageUsage").textContent = quota.counter("Languages", "languages", languages.length);
    const selectedLanguage = languages.find(language => language.id === currentLanguage);
    document.getElementById("setUsage").textContent = selectedLanguage
        ? quota.counter(`Sets in ${selectedLanguage.name}`, "sets", sets.filter(set => set.languageId === currentLanguage).length)
        : "Sets: select a language (3 sets per language on Free)";
    const selectedSet = sets.find(set => set.id === currentSet);
    const cardUsage = document.getElementById("cardUsage");
    cardUsage.hidden = !selectedSet;
    if (selectedSet) cardUsage.textContent = quota.counter(`Cards in ${selectedSet.name}`, "cards", cards.filter(card => card.setId === currentSet).length);
    updateSetUsageBars();
}

function hasProStudyModes() {
    const plan = window.accountLimits?.getPlan?.();
    return Boolean(plan?.ready && plan?.isPro);
}

function showOptionsPage() {
    mainOptionsPage.hidden = false;
    optionsMenu.setAttribute("aria-label", "Main options");
}

function updateProOptionsAccess() {
    showOptionsPage();
}

updateProOptionsAccess();

function canCreateRecord(kind) {
    if (creationSaving) return false;
    const count = kind === "languages" ? languages.length : kind === "sets" ? sets.filter(set => set.languageId === currentLanguage).length
        : cards.filter(card => card.setId === currentSet).length;
    const result = window.accountLimits.check(kind, count);
    showLimitMessage(result.message);
    if (!result.allowed) document.getElementById("upgradeButton").focus();
    return result.allowed;
}

async function persistNewRecord(kind, record) {
    creationSaving = true;
    const owner = activeAuthUserId;
    const app = document.getElementById("start");
    const wasInert = app.inert;
    app.inert = true;
    signOutButton.disabled = true;
    showLimitMessage("Saving...");
    try {
        const snapshot = getAppData();
        snapshot[kind] = kind === "cards" ? [record, ...snapshot[kind]] : [...snapshot[kind], record];
        // Only display the new record and clear form fields after the server accepts it.
        await window.flashcardStorage.save(snapshot);
        if (owner !== activeAuthUserId) return false;
        if (kind === "languages") languages.push(record);
        else if (kind === "sets") sets.push(record);
        else cards.unshift(record);
        showLimitMessage("");
        return true;
    } catch (error) {
        if (owner === activeAuthUserId) showLimitMessage(error.message || "Couldn't save. Your input has been kept; please try again.");
        return false;
    } finally {
        creationSaving = false;
        app.inert = wasInert;
        signOutButton.disabled = false;
        updateAccountUsage();
    }
}

window.addEventListener("account-plan-changed", () => {
    updateAccountUsage();
    showLimitMessage("");
    updateProOptionsAccess();
    renderCategoryControls();
});

let activeAuthUserId = initialAuthenticatedUser?.id || null;
let cloudConnectionPromise = null;

function setAuthBusy(isBusy) {
    if (!isBusy) setSignInLoading(false);
    if (isBusy) authMessage.classList.remove("signed-out-message");
    forgotPasswordButton.disabled = isBusy;
    signInButton.disabled = isBusy;
    signUpButton.disabled = isBusy;
    authEmail.disabled = isBusy;
    authPassword.disabled = isBusy;
}

function setSignInLoading(isLoading) {
    authLoading.hidden = !isLoading;
    if (isLoading) {
        authScreen.classList.add("is-signing-in");
        authMessage.textContent = "";
    } else {
        authScreen.classList.remove("is-signing-in");
    }
}

function showSignedInApp(user) {
    if (passwordRecovery) {
        showPasswordRecovery(user);
        return;
    }
    activeAuthUserId = user.id;
    document.body.classList.remove("auth-locked");
    authScreen.hidden = true;
    signOutButton.hidden = false;
    signOutButton.title = user.email ? `Signed in as ${user.email}` : "Signed in";
    authMessage.textContent = "";
    setAuthBusy(false);
    showMainBoardDog();
    updateDogMoodPreviewLabel();
}

function showSignedOutApp(message = "") {
    activeAuthUserId = null;
    document.body.classList.add("auth-locked");
    authScreen.hidden = false;
    signOutButton.hidden = true;
    authMessage.textContent = message;
    authMessage.classList.remove("signed-out-message");
    if (message === "Signed out.") authMessage.classList.add("signed-out-message");
    authPassword.value = "";
    document.body.classList.remove("alt-bg");
    mainBoard.classList.remove("hide-board");
    options.classList.add("hidden");
    userInputscreen.classList.add("hidden2");
    langscreen.classList.add("mainscreenlang");
    setsScreen.classList.add("hiddensetsScreen");
    scrollcards.classList.add("scroll-cards");
    ketchupMeterContainer.classList.add("hidden-meter");
    masterFilter.classList.add("hidden-Filter");
    startButton.hidden = false;
    showMainBoardDog();
    setAuthBusy(false);
}

function showPasswordRecovery(user) {
    showSignedOutApp("Enter your new password to finish resetting your account.");
    document.getElementById("authTitle").textContent = "Reset your password";
    authEmail.value = user?.email || authEmail.value;
    authEmail.readOnly = true;
    authPassword.autocomplete = "new-password";
    authPassword.placeholder = "new password";
    signInButton.textContent = "Save password";
    signUpButton.hidden = true;
    forgotPasswordButton.hidden = true;
}

forgotPasswordButton.addEventListener("click", async () => {
    if (!authEmail.reportValidity()) return;
    setAuthBusy(true);
    authMessage.textContent = "Sending a reset link...";
    try {
        const redirect = new URL(window.location.pathname, window.location.origin);
        redirect.searchParams.set("reset-password", "1");
        const { error } = await window.supabaseClient.auth.resetPasswordForEmail(authEmail.value.trim(), {
            redirectTo: redirect.href
        });
        if (error) throw error;
        authMessage.textContent = "Check your email for a password reset link.";
    } catch (error) {
        authMessage.textContent = error.message || "The reset link could not be sent. Please try again.";
    } finally {
        setAuthBusy(false);
    }
});

async function connectAuthenticatedUser(user) {
    if (!user) return;
    if (activeAuthUserId === user.id && window.flashcardStorage.mode === "supabase") {
        // Refocusing a tab can confirm the same session again. Keep the current
        // screen and hidden dog instead of replaying the sign-in display.
        return;
    }
    if (cloudConnectionPromise) return cloudConnectionPromise;

    cloudConnectionPromise = (async () => {
        setAuthBusy(true);
        if (!passwordRecovery) setSignInLoading(true);
        const cloudData = await window.flashcardStorage.useSupabase(user, getAppData());
        applyAppData(cloudData);
        showSignedInApp(user);
    })();

    try {
        await cloudConnectionPromise;
    } finally {
        cloudConnectionPromise = null;
    }
}

async function handleSignedOut(message = "Signed out.") {
    const emptyData = await window.flashcardStorage.useSignedOut();
    applyAppData(emptyData);
    showSignedOutApp(message);
}

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (passwordRecovery) {
        setAuthBusy(true);
        try {
            const { data, error } = await window.supabaseClient.auth.updateUser({ password: authPassword.value });
            if (error) throw error;
            passwordRecovery = false;
            window.history.replaceState({}, "", window.location.pathname);
            document.getElementById("authTitle").textContent = "Welcome back";
            authEmail.readOnly = false;
            authPassword.autocomplete = "current-password";
            authPassword.placeholder = "password";
            authPassword.value = "";
            signInButton.textContent = "Sign in";
            signUpButton.hidden = false;
            forgotPasswordButton.hidden = false;
            await connectAuthenticatedUser(data.user);
        } catch (error) {
            authMessage.textContent = error.message || "Your password could not be updated.";
        } finally {
            setAuthBusy(false);
        }
        return;
    }
    setAuthBusy(true);
    setSignInLoading(true);

    try {
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email: authEmail.value.trim(),
            password: authPassword.value
        });
        if (error) throw error;
        await connectAuthenticatedUser(data.user);
    } catch (error) {
        console.error("Sign in failed.", error);
        showSignedOutApp(error.message || "Sign in failed. Please try again.");
    }
});

signUpButton.addEventListener("click", async () => {
    if (!authForm.reportValidity()) return;
    setAuthBusy(true);
    authMessage.textContent = "Creating your account...";

    try {
        const { data, error } = await window.supabaseClient.auth.signUp({
            email: authEmail.value.trim(),
            password: authPassword.value,
            options: { emailRedirectTo: window.location.origin }
        });
        if (error) throw error;

        if (data.session && data.user) {
            await connectAuthenticatedUser(data.user);
        } else {
            showSignedOutApp("Check your email, then use the confirmation link to finish signing up.");
        }
    } catch (error) {
        console.error("Account creation failed.", error);
        showSignedOutApp(error.message || "The account could not be created.");
    }
});

signOutButton.addEventListener("click", async () => {
    signOutButton.disabled = true;
    try {
        await window.flashcardStorage.saveQueue.catch(() => {});
        const { error } = await window.supabaseClient.auth.signOut({ scope: "local" });
        if (error) throw error;
        await handleSignedOut();
    } catch (error) {
        console.error("Sign out failed.", error);
        alert(error.message || "Sign out failed. Please try again.");
    } finally {
        signOutButton.disabled = false;
    }
});

window.supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
        passwordRecovery = true;
        showPasswordRecovery(session?.user);
    } else if (event === "SIGNED_IN" && session?.user) {
        window.setTimeout(() => {
            connectAuthenticatedUser(session.user).catch(error => {
                console.error("Cloud storage connection failed.", error);
                showSignedOutApp(error.message || "Your cloud data could not be loaded.");
            });
        }, 0);
    } else if (event === "SIGNED_OUT" && activeAuthUserId) {
        window.setTimeout(() => {
            handleSignedOut().catch(error => console.error("Sign-out cleanup failed.", error));
        }, 0);
    }
});

if (initialAuthenticatedUser && !initialAuthError) {
    showSignedInApp(initialAuthenticatedUser);
} else {
    const expiredRecovery = passwordRecovery && !initialAuthenticatedUser;
    if (expiredRecovery) {
        passwordRecovery = false;
        window.history.replaceState({}, "", window.location.pathname);
    }
    showSignedOutApp(initialAuthError
        ? "Supabase could not be reached. Check your connection and refresh."
        : expiredRecovery ? "This reset link has expired. Use Forgot password to request another." : "");
}

startButton.addEventListener("click", async ()=> {
if (window.flashcardStorage.needsFolderConnection()) {
    try {
        const folderData = await window.flashcardStorage.useFolder(getAppData());
        applyAppData(folderData);
    } catch (error) {
        if (error.name !== "AbortError") {
            console.error(error);
            alert(error.message || "The flashcard folder could not be opened.");
        }
    }
}
startButton.hidden = true;
dogMoodPreviewButton.hidden = true;
langscreen.classList.remove("mainscreenlang");
renderlanguagebtns();
backbtn1.classList.remove("back-button1");
ketchupMeterContainer.classList.add("hidden-meter");
})

createcard.addEventListener("click",()=> {
recentlyCreatedCardIds.clear();
successMessage.classList.add("success-message-hidden");
applyCardFieldSettings();
closeCardSettings();
options.classList.add("hidden");
userInputscreen.classList.remove("hidden2");
backbtn2.classList.remove("back-button2");
backbtn1.classList.add("back-button1");

})

backbtn0.addEventListener("click",()=>{
    setDeleteSelectionMode(null);
    langscreen.classList.add("mainscreenlang");
    startButton.hidden=false;
    showMainBoardDog();
    updateDogMoodPreviewLabel();
    setsScreen.classList.add("hiddensetsScreen");
})

//from setscreen back to langscreen
backbtn5.addEventListener("click",()=>{
    setDeleteSelectionMode(null);
    langscreen.classList.remove("mainscreenlang");
    setsScreen.classList.add("hiddensetsScreen");
})


backbtn1.addEventListener("click",()=>{
    options.classList.add("hidden");
    setsScreen.classList.remove("hiddensetsScreen");
    renderSets();
    backbtn1.classList.add("back-button1")

})

backbtn2.addEventListener("click",()=>{
    options.classList.remove("hidden");
    userInputscreen.classList.add("hidden2");
    backbtn2.classList.add("back-button2");
    backbtn1.classList.remove("back-button1")
})

backbtn4.addEventListener("click",()=>{
    globalThis.goalLessonSession?.stop();
    hideMasteredAnimation();
    hideGoalAchievement();
    if (scrollcards.classList.contains("spaced-repetition-mode") && scrollcards.querySelector(".spaced-panel")) {
        spacedMasteryPending = null;
        spacedRepetitionQueue = [];
        spacedRepetitionSessionTotal = 0;
        renderSpacedProgress();
        return;
    }
    options.classList.remove("hidden");
    showOptionsPage();
    mainBoard.classList.remove("hide-board");
    backbtn4.classList.add("back-button4");
    backbtn1.classList.remove("back-button1");
    scrollcards.classList.add("scroll-cards");
    showMainBoardDog();
    ketchupMeterContainer.classList.add("hidden-meter");

})

backbtn3.addEventListener("click",()=>{
    highlightedCollectionCardIds.clear();
    notesContainer.querySelectorAll(".newly-created-card").forEach(card => card.classList.remove("newly-created-card"));
    options.classList.remove("hidden");
    mainBoard.classList.remove("hide-board");
    backbtn3.classList.add("back-button3");
    notesContainer.classList.add("card-grid-hidden"); 
    document.body.classList.remove("alt-bg");
    backbtn1.classList.remove("back-button1");
    showMainBoardDog();
    masterFilter.classList.add("hidden-Filter");
    searchBar.style.display="none";
    collectionViewToggle.hidden = true;
    deletePopup.classList.add("popup-hidden");
    leafOnRedBoard.classList.remove("hidden");
})

function openCollection(createdCardIds = []) {
    highlightedCollectionCardIds = new Set(createdCardIds);
    collectionView = "grid";
    masterFilter.value = "all";
    searchBar.value = "";
    gridViewBtn.classList.add("active-view");
    tableViewBtn.classList.remove("active-view");
    calendarViewBtn.classList.remove("active-view");
    options.classList.add("hidden");
    notesContainer.classList.remove("card-grid-hidden"); 
    dogphoto.classList.add("hidden-dog");
    document.body.classList.add("alt-bg");
    backbtn3.classList.remove("back-button3");
    masterFilter.classList.remove("hidden-Filter");
    renderCards("all");
    searchBar.style.display="block";
    collectionViewToggle.hidden = false;
    mainBoard.classList.add("hide-board");
    leafOnRedBoard.classList.add("hidden");
    notesContainer.scrollTop = 0;
    notesContainer.scrollLeft = 0;

}

collection.addEventListener("click", () => openCollection());
viewCreatedCards?.addEventListener("click", () => {
    if (!recentlyCreatedCardIds.size) return;
    userInputscreen.classList.add("hidden2");
    backbtn2.classList.add("back-button2");
    openCollection(recentlyCreatedCardIds);
    notesContainer.querySelector(".newly-created-card .note-card-flip")?.focus({ preventScroll:true });
});
gridViewBtn.addEventListener("click", () => {
    collectionView = "grid";
    gridViewBtn.classList.add("active-view");
    tableViewBtn.classList.remove("active-view");
    calendarViewBtn.classList.remove("active-view");
    renderCards(masterFilter.value);
});

tableViewBtn.addEventListener("click", () => {
    collectionView = "table";
    tableViewBtn.classList.add("active-view");
    gridViewBtn.classList.remove("active-view");
    calendarViewBtn.classList.remove("active-view");
    renderCards(masterFilter.value);
});

calendarViewBtn.addEventListener("click", () => {
    collectionView = "calendar";
    collectionCalendarShowingMonths = true;
    collectionCalendarMonth = new Date().getMonth();
    collectionCalendarYear = new Date().getFullYear();
    calendarViewBtn.classList.add("active-view");
    gridViewBtn.classList.remove("active-view");
    tableViewBtn.classList.remove("active-view");
    renderCards(masterFilter.value);
});

function initializeCollectionTomatoViews() {
    // The leftmost tomato extends 50px beyond the centered 900px scene;
    // the lowest tomato extends slightly below its 554px background.
    const vineFits = window.matchMedia("(min-width: 1000px) and (min-height: 564px)");
    const viewButtons = { grid:gridViewBtn, table:tableViewBtn, calendar:calendarViewBtn };
    const tomatoes = document.querySelectorAll(".collection-tomato-vine button[data-collection-view]");
    const updateAvailability = () => {
        tomatoes.forEach(tomato => { tomato.disabled = !vineFits.matches; });
    };
    tomatoes.forEach(tomato => {
        tomato.addEventListener("click", () => {
            if (vineFits.matches && document.body.classList.contains("alt-bg")) {
                viewButtons[tomato.dataset.collectionView].click();
            }
        });
    });
    vineFits.addEventListener("change", updateAvailability);
    updateAvailability();
}
initializeCollectionTomatoViews();

let historyIndex=-1;
let studyQueue=[];
let practiceHistory=[];
let practiceHistoryIndex=-1;

function shuffle(array) {
    return array
        .map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);
}

function openStudyArea(showMeter = false, modeClass = "") {
    if (!currentLanguage) return;
    hideMasteredAnimation();
    dailyGoalReached = currentSet ? SetGoals.progress(setGoals, currentSet, 10, "study").achieved : false;
    if (dailyGoalReached && !studyCardsInCurrentSet().length) globalThis.practiceCardFilter = "all";
    hideGoalAchievement();
    options.classList.add("hidden");
    mainBoard.classList.remove("hide-board");
    dogphoto.classList.remove("hidden-dog");
    scrollcards.classList.remove("scroll-cards", "quiz-mode", "spaced-repetition-mode");
    if (modeClass) scrollcards.classList.add(modeClass);
    backbtn4.classList.remove("back-button4");
    ketchupMeterContainer.classList.toggle("hidden-meter", !showMeter);
    currentDogIndex=0;
    setDogFrame(0);
    renderDogHungerMood(DogFullness.level(dogFullness), true);
}

function cardsInCurrentSet() {
    return cards.filter(card =>
        card.languageId === currentLanguage &&
        card.setId === currentSet &&
        !card.hidden
    );
}

function matchesPracticeFilter(card) {
    if (!card || card.hidden) return false;
    const filter = globalThis.practiceCardFilter || "unmastered";
    if (filter === "all") return true;
    if (filter === "mastered") return card.status === "mastered";
    if (filter === "unmastered") return card.status !== "mastered";
    return categoryList(card.category ?? "other").includes(filter);
}

function studyCardsInCurrentSet() {
    return cardsInCurrentSet().filter(matchesPracticeFilter);
}

function showNoStudyCards() {
    if (!cardsInCurrentSet().length) showNoCardsCreated();
    else if (studyCardsInCurrentSet().length) scrollcards.innerHTML = '<p class="no-study-cards">Session complete!</p>';
    else if ((globalThis.practiceCardFilter || "unmastered") === "unmastered") scrollcards.innerHTML = '<p class="no-study-cards">All words mastered! Unmaster a word in your collection to study it again.</p>';
    else scrollcards.innerHTML = '<p class="no-study-cards">No cards match this session filter. Go back to choose another category.</p>';
}

function recordStudyAnswer() {
    const lesson = globalThis.goalLessonSession;
    if (lesson?.active) {
        const exercise = lesson.current;
        if (!exercise || exercise.counted) return;
        revealGoalLessonCard();
        exercise.counted = true;
        recordSetGoalActivity("study", exercise.card);
        saveSession();
        updateMeter();
        return;
    }
    if (sessionGoalMode === "study") sessionProgress += 1;
    tomatoes += 1;
    lastStudiedAt = Date.now();
    rewardDogFullness("review");
    recordSetGoalActivity("study");
    saveSession();
    updateMeter();
}

function showNoCardsCreated() {
    scrollcards.innerHTML = '<p class="no-study-cards no-created-cards">No cards created yet.</p>';
}

function startPracticeSession({preserveProgress = false} = {}){
    if (!currentLanguage) return;
    openStudyArea(true);

studyQueue = shuffle(
    studyCardsInCurrentSet()
        .map(c => c.id)
);

if (studyQueue.length === 0) {
    showNoStudyCards();
    if (!preserveProgress) resetMeter();
    return;
}

historyIndex = 0;
practiceHistory = [studyQueue[historyIndex]];
practiceHistoryIndex = 0;
countCurrentPracticeReveal = true;
if (!preserveProgress) resetMeter();
renderstudyCards(studyQueue[historyIndex]);
}

let quizState = null;
let quizMasteryPending = null;

function fitQuizAnswerText() {
    const context = document.createElement("canvas").getContext("2d");
    for (const button of scrollcards.querySelectorAll("[data-quiz-answer]")) {
        button.style.removeProperty("font-size");
        const style = getComputedStyle(button);
        const availableWidth = button.clientWidth
            - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        if (availableWidth <= 0) continue;
        const normalSize = parseFloat(style.fontSize);
        const measure = size => {
            context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
            return context.measureText(button.textContent).width;
        };
        if (measure(normalSize) <= availableWidth) continue;
        let lower = 0;
        let upper = normalSize;
        for (let step = 0; step < 12; step++) {
            const size = (lower + upper) / 2;
            if (measure(size) <= availableWidth) lower = size;
            else upper = size;
        }
        button.style.fontSize = `${lower}px`;
    }
}

let quizAnswerFitFrame = null;
function scheduleQuizAnswerFit() {
    if (quizAnswerFitFrame !== null) cancelAnimationFrame(quizAnswerFitFrame);
    quizAnswerFitFrame = requestAnimationFrame(() => {
        quizAnswerFitFrame = null;
        fitQuizAnswerText();
        fitQuizWord();
    });
}
new ResizeObserver(scheduleQuizAnswerFit).observe(scrollcards);
new MutationObserver(scheduleQuizAnswerFit).observe(scrollcards, {
    childList:true, subtree:true, characterData:true
});
document.fonts?.ready.then(scheduleQuizAnswerFit);

function renderQuizQuestion() {
    updateQuizSpeech();
    const card = quizState?.queue[quizState.index];
    if (!card) {
        scrollcards.innerHTML = "";
        const panel = document.createElement("div");
        panel.className = "study-mode-panel quiz-panel quiz-results-panel";
        const title = document.createElement("h2");
        title.className = "quiz-complete-title";
        title.textContent = "Quiz complete!";
        const score = document.createElement("p");
        score.className = "quiz-summary-score";
        score.textContent = `${quizState?.score || 0} / ${quizState?.queue.length || 0} correct`;
        const summary = document.createElement("div");
        summary.className = "quiz-summary";
        summary.setAttribute("aria-label", "Quiz answer summary");
        const table = document.createElement("table");
        const tableHead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        ["Prompt", "Your answer", "Correct answer"].forEach(label => {
            const heading = document.createElement("th");
            heading.scope = "col";
            heading.textContent = label;
            headerRow.appendChild(heading);
        });
        tableHead.appendChild(headerRow);
        const tableBody = document.createElement("tbody");
        (quizState?.results || []).forEach(result => {
            const row = document.createElement("tr");
            row.className = result.correct ? "quiz-summary-correct" : "quiz-summary-wrong";
            [result.word, result.selectedDefinition, result.correctDefinition].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            tableBody.appendChild(row);
        });
        table.append(tableHead, tableBody);
        summary.appendChild(table);
        const restart = document.createElement("button");
        restart.type = "button";
        restart.dataset.quizRestart = "";
        restart.textContent = "Try again";
        panel.append(title, score, summary, restart);
        scrollcards.appendChild(panel);
        scrollcards.insertAdjacentHTML?.("beforeend", practiceSettingsMarkup(true));
        return;
    }

    const previousAnswer = quizState.results[quizState.index];
    const reversed = previousAnswer ? previousAnswer.reversed === true : practiceReverseSides;
    const prompt = reversed ? card.definition : card.word;
    const correctAnswer = reversed ? card.word : card.definition;
    quizState.choiceDirections ||= [];
    if (!previousAnswer && quizState.choiceDirections[quizState.index] !== reversed) {
        delete quizState.choices[quizState.index];
    }
    quizState.choiceDirections[quizState.index] = reversed;
    const answerPool = [...new Set(studyCardsInCurrentSet().map(item => reversed ? item.word : item.definition).filter(Boolean))];
    const alternatives = shuffle(answerPool.filter(answer => answer !== correctAnswer)).slice(0, 3);
    const answers = quizState.choices[quizState.index] ||
        (quizState.choices[quizState.index] = shuffle([correctAnswer, ...alternatives]));
    scrollcards.innerHTML = "";
    const panel = document.createElement("div");
    panel.className = "study-mode-panel quiz-panel";
    const mastery = document.createElement("button");
    mastery.type = "button";
    mastery.className = "quiz-master-btn";
    mastery.dataset.quizMaster = "";
    mastery.setAttribute("aria-label", `Mark ${card.word} as mastered`);
    mastery.setAttribute("aria-pressed", "false");
    mastery.title = "Mark as mastered";
    const masteryStar = document.createElement("img");
    masteryStar.src = "images/shared/pinkstar.png";
    masteryStar.alt = "";
    mastery.appendChild(masteryStar);
    panel.appendChild(mastery);
    const progress = document.createElement("span");
    progress.className = "study-mode-progress";
    progress.textContent = `${quizState.index + 1} / ${quizState.queue.length}`;
    const question = document.createElement("h2");
    question.textContent = prompt;
    const questionSlot = document.createElement("div");
    questionSlot.className = "quiz-question-slot";
    questionSlot.appendChild(question);
    const details = document.createElement("div");
    details.className = "quiz-card-details";
    if (!reversed && practiceShowPronunciation && String(card.pronunciation || "").trim()) {
        const pronunciation = document.createElement("span");
        pronunciation.className = "quiz-card-pronunciation";
        pronunciation.textContent = card.pronunciation;
        pronunciation.title = card.pronunciation;
        details.appendChild(pronunciation);
    }
    if (practiceShowCategory && String(card.category || "").trim()) {
        const category = document.createElement("span");
        category.className = "practice-card-category";
        renderCategoryBadges(category, card.category);
        details.appendChild(category);
    }
    if (details.children.length) {
        questionSlot.classList.add("has-quiz-details");
        questionSlot.appendChild(details);
    }
    const choices = document.createElement("div");
    choices.className = "quiz-choices";
    answers.forEach(answer => {
        const choice = document.createElement("button");
        choice.type = "button";
        choice.dataset.quizAnswer = "";
        choice.dataset.correct = String(answer === correctAnswer);
        choice.textContent = answer;
        if (previousAnswer) {
            choice.disabled = true;
            if (answer === correctAnswer) choice.classList.add("correct-answer");
            if (answer === previousAnswer.selectedDefinition && !previousAnswer.correct) choice.classList.add("wrong-answer");
        }
        choices.appendChild(choice);
    });
    const answerSpacing = document.createElement("p");
    answerSpacing.className = "quiz-answer-spacing";
    answerSpacing.setAttribute("aria-hidden", "true");
    const back = document.createElement("button");
    back.type = "button";
    back.className = "quiz-nav-btn quiz-back-btn";
    back.dataset.quizBack = "";
    back.setAttribute("aria-label", "Previous question");
    back.innerHTML = '<img src="images/website-only/spoon.png" alt="">';
    back.disabled = quizState.index === 0 || !!globalThis.goalLessonSession?.active;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "quiz-nav-btn quiz-next-btn";
    next.dataset.quizNext = "";
    next.setAttribute("aria-label", quizState.index + 1 === quizState.queue.length ? "View results" : "Next question");
    next.innerHTML = '<img src="images/website-only/fork.png" alt="">';
    next.disabled = !previousAnswer;
    const answeredCount = quizState.results.filter(Boolean).length;
    const progressBar = document.createElement("div");
    progressBar.className = "quiz-progress";
    const progressTrack = document.createElement("span");
    progressTrack.className = "quiz-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", "Quiz questions answered");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", String(quizState.queue.length));
    progressTrack.setAttribute("aria-valuenow", String(answeredCount));
    const progressFill = document.createElement("span");
    progressFill.className = "quiz-progress-fill";
    progressFill.style.width = `${answeredCount / quizState.queue.length * 100}%`;
    const labelEdge = `calc(${answeredCount / quizState.queue.length * 100}% + ${2.5 - answeredCount / quizState.queue.length * 5}px)`;
    progress.style.backgroundImage = `linear-gradient(to right, #F7E4AA ${labelEdge}, #DB6B5C ${labelEdge})`;
    progressTrack.appendChild(progressFill);
    const progressTomato = document.createElement("img");
    progressTomato.className = "quiz-progress-tomato";
    progressTomato.src = "images/optionspage/tomato.PNG";
    progressTomato.alt = "";
    progressTomato.style.left = `clamp(12px, ${answeredCount / quizState.queue.length * 100}%, calc(100% - 12px))`;
    progressBar.append(progress, progressTrack, progressTomato);
    panel.append(questionSlot, choices, answerSpacing, back, next, progressBar);
    scrollcards.appendChild(panel);
    if (!previousAnswer) choices.firstElementChild?.focus({ preventScroll:true });
    scrollcards.insertAdjacentHTML?.("beforeend", practiceSettingsMarkup(true));
}

function startQuizSession({preserveSessionMode = false} = {}) {
    if (!currentLanguage) return;
    if (!preserveSessionMode) {
        globalThis.practiceSessionMode = "quiz";
        globalThis.practiceQuizOverride = null;
    }
    quizMasteryPending = null;
    openStudyArea(false, "quiz-mode");
    const quizCards = shuffle(studyCardsInCurrentSet());
    quizState = { queue:quizCards, index:0, score:0, results:[], choices:[] };
    if (!quizCards.length) {
        showNoStudyCards();
        scrollcards.insertAdjacentHTML?.("beforeend", practiceSettingsMarkup(true));
        return;
    }
    renderQuizQuestion();
}

let spacedRepetitionQueue = [];
let spacedRepetitionSessionTotal = 0;
let spacedMasteryPending = null;

function renderSpacedRepetitionCard(revealed = false) {
    const navigation = globalThis.spacedReviewNavigation;
    const review = navigation?.current;
    const card = review?.card || spacedRepetitionQueue[0];
    if (review) {
        review.revealed ||= revealed || review.reviewed;
        revealed = review.revealed;
    }
    scrollcards.innerHTML = "";
    if (!card) {
        renderSpacedProgress();
        return;
    }

    const panel = document.createElement("div");
    panel.className = "study-mode-panel spaced-panel";
    const progress = createSpacedSessionProgress();
    const word = document.createElement("h2");
    word.textContent = practiceReverseSides ? card.definition : card.word;
    const definition = document.createElement("p");
    definition.className = "spaced-answer";
    definition.textContent = practiceReverseSides ? card.word : card.definition;
    definition.hidden = !revealed;
    const reveal = document.createElement("button");
    reveal.type = "button";
    reveal.dataset.spacedReveal = "";
    reveal.className = "spaced-reveal-btn";
    reveal.setAttribute("aria-label", practiceReverseSides ? "Reveal word" : "Reveal definition");
    reveal.hidden = revealed;
    const revealImage = document.createElement("img");
    revealImage.src = "images/practicemodeimages/revealbone.png";
    revealImage.alt = "";
    revealImage.addEventListener("load", fitSpacedRepetitionCard);
    const revealBone = document.createElement("span");
    revealBone.className = "reveal-bone";
    const revealLabel = document.createElement("span");
    revealLabel.className = "reveal-bone-label";
    revealLabel.textContent = "Reveal";
    revealLabel.setAttribute("aria-hidden", "true");
    revealBone.append(revealImage, revealLabel);
    reveal.appendChild(revealBone);
    const ratings = document.createElement("div");
    ratings.className = "spaced-ratings";
    ratings.hidden = !revealed;
    [["again", "Again"], ["hard", "Hard"], ["good", "Good"], ["easy", "Easy"]].forEach(([rating, label]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.spacedRating = rating;
        button.textContent = label;
        button.disabled = !!review?.reviewed;
        button.setAttribute("aria-pressed", String(review?.rating === rating));
        if (review?.reviewed) button.title = "This card has already been reviewed.";
        ratings.appendChild(button);
    });
    panel.append(progress, word, definition, reveal, ratings);
    const details = document.createElement("div");
    details.className = "practice-card-details";
    if (practiceShowPronunciation && String(card.pronunciation || "").trim()) {
        const pronunciation = document.createElement("span");
        pronunciation.className = "practice-card-pronunciation";
        pronunciation.textContent = card.pronunciation;
        details.appendChild(pronunciation);
    }
    if (practiceShowCategory && String(card.category || "").trim()) {
        const category = document.createElement("span");
        category.className = "practice-card-category";
        renderCategoryBadges(category, card.category);
        details.appendChild(category);
    }
    if (details.children.length) {
        details.dataset.detailCount = details.children.length;
        panel.classList.add("has-practice-details");
        panel.classList.toggle("has-two-practice-details", details.children.length === 2);
        panel.appendChild(details);
    }
    if (!review?.reviewed) {
        addTypingPractice(panel, card, revealed);
        const typingInput = panel.querySelector(".practice-typing-input");
        if (typingInput && review) typingInput.value = review.typedAnswer;
    }
    for (const [direction, label, asset] of [[-1, "Previous card", "images/website-only/spoon.png"], [1, "Next card", "images/website-only/fork.png"]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `quiz-nav-btn spaced-nav-btn ${direction === -1 ? "spaced-back-btn" : "spaced-next-btn"}`;
        button.dataset.spacedNav = String(direction);
        button.setAttribute("aria-label", label);
        button.disabled = !navigation?.canMove(direction);
        button.innerHTML = `<img src="${asset}" alt="">`;
        button.addEventListener("click", () => {
            if (masteryPlaying || achievementPlaying || !navigation?.canMove(direction)) return;
            const input = panel.querySelector(".practice-typing-input");
            if (input) review.typedAnswer = input.value;
            review.revealed = !definition.hidden;
            if (navigation.move(direction)) renderSpacedRepetitionCard();
        });
        panel.appendChild(button);
    }
    scrollcards.appendChild(panel);
    scrollcards.insertAdjacentHTML("beforeend", practiceSettingsMarkup(false, true));
    const mastery = document.createElement("button");
    mastery.type = "button";
    mastery.className = `mastered-btn spaced-master-btn${card.status === "mastered" ? " active-mastered" : ""}`;
    mastery.dataset.spacedMaster = "";
    mastery.dataset.cardId = card.id;
    mastery.disabled = !!review?.reviewed;
    mastery.setAttribute("aria-label", card.status === "mastered" ? "Mark as not mastered" : "Mark as mastered");
    mastery.setAttribute("aria-pressed", String(card.status === "mastered"));
    const masteryStar = document.createElement("img");
    masteryStar.src = card.status === "mastered" ? "images/shared/goldstar.png" : "images/shared/pinkstar.png";
    masteryStar.className = "master-scrollcardstar-img";
    masteryStar.alt = "";
    mastery.appendChild(masteryStar);
    scrollcards.appendChild(mastery);
    requestAnimationFrame(fitSpacedRepetitionCard);
    document.fonts?.ready.then(fitSpacedRepetitionCard);
    updateQuizSpeech();
}

function createSpacedSessionProgress() {
    const progress = document.createElement("div");
    const lesson = globalThis.goalLessonSession?.active ? globalThis.goalLessonSession : null;
    const total = lesson ? lesson.exercises.length : spacedRepetitionSessionTotal;
    const reviewed = lesson ? lesson.results.length : Math.max(0, Math.min(total, total - spacedRepetitionQueue.length));
    const percent = total ? reviewed / total * 100 : 0;
    progress.className = "quiz-progress spaced-progress";
    const label = document.createElement("span");
    label.className = "study-mode-progress";
    label.textContent = lesson ? `${lesson.index + 1} / ${total}` : `${spacedRepetitionQueue.length} due`;
    const labelEdge = `calc(${percent}% + ${2.5 - percent / 100 * 5}px)`;
    label.style.backgroundImage = `linear-gradient(to right, #F7E4AA ${labelEdge}, #DB6B5C ${labelEdge})`;
    const track = document.createElement("span");
    track.className = "quiz-progress-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", "Spaced repetition session progress");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(Math.max(1, total)));
    track.setAttribute("aria-valuenow", String(reviewed));
    track.setAttribute("aria-valuetext", `${spacedRepetitionQueue.length} cards due`);
    const fill = document.createElement("span");
    fill.className = "quiz-progress-fill";
    fill.style.width = `${percent}%`;
    track.appendChild(fill);
    const tomato = document.createElement("img");
    tomato.className = "quiz-progress-tomato";
    tomato.src = "images/optionspage/tomato.PNG";
    tomato.alt = "";
    tomato.style.left = `clamp(12px, ${percent}%, calc(100% - 12px))`;
    progress.append(label, track, tomato);
    return progress;
}

function toggleSpacedMastery(button) {
    const review = globalThis.spacedReviewNavigation?.current;
    const card = review?.card || spacedRepetitionQueue[0];
    if (review?.reviewed) return;
    if (!card || card.id !== button.dataset.cardId || achievementPlaying) return;

    if (card.status === "mastered") {
        if (spacedMasteryPending?.cardId !== card.id) return;
        const pending = spacedMasteryPending;
        spacedMasteryPending = null;
        hideMasteredAnimation();
        card.status = pending.previousStatus;
        saveCards();
        renderCards(masterFilter.value);
        renderSpacedRepetitionCard(pending.revealed);
        scrollcards.querySelector("[data-spaced-master]")?.focus();
        return;
    }
    if (masteryPlaying) return;

    const pending = {
        cardId:card.id,
        previousStatus:card.status,
        revealed:!scrollcards.querySelector(".spaced-answer").hidden
    };
    spacedMasteryPending = pending;
    card.status = "mastered";
    button.querySelector("img").src = "images/shared/goldstar.png";
    button.classList.add("active-mastered");
    button.setAttribute("aria-label", "Mark as not mastered");
    button.setAttribute("aria-pressed", "true");
    saveCards();
    renderCards(masterFilter.value);
    playMasteredAnimation(() => {
        if (spacedMasteryPending !== pending) return;
        spacedMasteryPending = null;
        const index = spacedRepetitionQueue.findIndex(item => item.id === card.id);
        if (index < 0 || card.status !== "mastered") return;
        spacedRepetitionQueue.splice(index, 1);
        globalThis.spacedReviewNavigation?.complete("mastered");
        if (globalThis.goalLessonSession?.active) { advanceGoalLesson({mastered:true}); return; }
        renderSpacedRepetitionCard();
    });
}

function startSpacedRepetitionSession() {
    if (!currentLanguage) return;
    globalThis.spacedReviewNavigation = null;
    openStudyArea(false, "spaced-repetition-mode");
    renderSpacedProgress();
}

function beginSpacedReview(newOnly = false) {
    spacedMasteryPending = null;
    const now = Date.now();
    spacedRepetitionQueue = studyCardsInCurrentSet()
        .filter(card => {
            const dueAt = Number(spacedRepetitionSchedule[card.id]?.dueAt);
            const isNew = !Number.isFinite(dueAt) || dueAt <= 0;
            return newOnly ? isNew : isNew || dueAt <= now;
        })
        .sort((a, b) => (Number(spacedRepetitionSchedule[a.id]?.dueAt) || 0) - (Number(spacedRepetitionSchedule[b.id]?.dueAt) || 0));
    spacedRepetitionSessionTotal = spacedRepetitionQueue.length;
    globalThis.spacedReviewNavigation = globalThis.SpacedReviewNavigation
        ? new globalThis.SpacedReviewNavigation(spacedRepetitionQueue) : null;
    renderSpacedRepetitionCard();
}

function restartFilteredPractice() {
    if (globalThis.goalLessonSession?.active) { startGoalLesson(); return; }
    if (scrollcards.classList.contains("quiz-mode")) startQuizSession({preserveSessionMode:["scrollcards", "spaced-repetition"].includes(globalThis.practiceSessionMode)});
    else if (scrollcards.classList.contains("spaced-repetition-mode")) startSpacedRepetitionSession();
    else startPracticeSession();
}

function beginPracticeMode(mode) {
    if (!currentLanguage) return;
    if (!["scrollcards", "quiz", "spaced-repetition"].includes(mode)) return;
    if (mode !== "scrollcards" && !hasProStudyModes()) {
        showOptionsPage();
        return;
    }
    globalThis.goalLessonSession?.stop();
    globalThis.practiceSessionMode = mode;
    globalThis.practiceQuizOverride = null;
    globalThis.practiceRevealOverride = null;
    globalThis.practiceSpacedOverride = null;
    globalThis.practiceSpacedReviewActive = false;
    practiceTypingEnabled = false;
    globalThis.practiceTimer?.prepare({visible:practiceShowTimer});
    globalThis.practiceCardFilter ||= "all";
    dailyGoalReached = false;
    resetMeter();
    saveSession();
    if (mode === "scrollcards") startPracticeSession();
    else if (mode === "quiz") startQuizSession();
    else startSpacedRepetitionSession();
    updateMeter();
    globalThis.practiceTimer?.start();
}

function startGoalLesson() {
    if (!currentLanguage || !currentSet) return;
    if (!hasProStudyModes()) { beginPracticeMode("scrollcards"); return; }
    globalThis.goalLessonSession?.stop();
    const goal = SetGoals.progress(setGoals, currentSet, sessionGoal, sessionGoalMode);
    let availableCards = studyCardsInCurrentSet();
    if (!availableCards.length && (globalThis.practiceCardFilter || "all") === "unmastered") {
        availableCards = cardsInCurrentSet();
        if (availableCards.length) {
            globalThis.practiceCardFilter = "all";
            showLimitMessage("All cards are mastered, so this lesson reviews the whole set.");
        }
    }
    if (!availableCards.length) {
        openStudyArea(true);
        showNoStudyCards();
        return;
    }
    const target = Math.min(200, Math.max(1, goal.achieved ? goal.target : goal.target - goal.count));
    globalThis.goalLessonSession = new GoalLesson.Session(GoalLesson.plan(availableCards, spacedRepetitionSchedule, target));
    globalThis.practiceTimer?.prepare({visible:practiceShowTimer});
    renderGoalLessonExercise();
    updateMeter();
    globalThis.practiceTimer?.start();
}

function renderGoalLessonExercise() {
    const lesson = globalThis.goalLessonSession;
    if (!lesson?.active || achievementPlaying) return;
    const exercise = lesson.current;
    if (!exercise) {
        lesson.stop();
        openStudyArea(false);
        showNoStudyCards();
        scrollcards.insertAdjacentHTML("beforeend", practiceSettingsMarkup());
        globalThis.practiceTimer?.stop();
        return;
    }
    globalThis.practiceSessionMode = "scrollcards";
    globalThis.practiceQuizOverride = null;
    globalThis.practiceSpacedOverride = null;
    globalThis.practiceRevealOverride = exercise.mode === "spaced" ? "spaced-repetition"
        : exercise.mode === "reveal" ? null : exercise.mode;
    practiceTypingEnabled = exercise.mode === "typing";
    quizMasteryPending = null;
    spacedMasteryPending = null;
    if (exercise.mode === "spaced") {
        openStudyArea(false, "spaced-repetition-mode");
        spacedRepetitionQueue = [exercise.card];
        spacedRepetitionSessionTotal = 1;
        globalThis.spacedReviewNavigation = new SpacedReviewNavigation(spacedRepetitionQueue);
        globalThis.spacedReviewNavigation.current.revealed = !!exercise.revealed;
        renderSpacedRepetitionCard();
    } else if (exercise.mode === "quiz") {
        openStudyArea(false, "quiz-mode");
        quizState = {
            queue:lesson.exercises.map(item => item.card), index:lesson.index, score:0,
            results:lesson.exercises.map((item, index) => index < lesson.index ? {} : undefined), choices:[]
        };
        renderQuizQuestion();
    } else {
        openStudyArea(true);
        studyQueue = [exercise.card.id];
        historyIndex = 0;
        practiceHistory = [exercise.card.id];
        practiceHistoryIndex = 0;
        countCurrentPracticeReveal = !exercise.counted;
        renderstudyCards(exercise.card.id);
        scrollcards.querySelector(".practice-typing-input")?.focus({preventScroll:true});
    }
    updateMeter();
}

function revealGoalLessonCard() {
    const lesson = globalThis.goalLessonSession;
    if (!lesson?.active || !lesson.reveal()) return;
    tomatoes += 1;
    lastStudiedAt = Date.now();
    rewardDogFullness("review");
    saveSession();
}

function advanceGoalLesson(result = {}) {
    const lesson = globalThis.goalLessonSession;
    if (!lesson?.active || !lesson.current) return;
    if (!lesson.current.revealed) lesson.skip();
    else {
        if (!lesson.current.counted) recordStudyAnswer();
        lesson.complete(result);
    }
    if (!achievementPlaying) renderGoalLessonExercise();
}

startpractice.addEventListener("click", startGoalLesson);

scrollcards.addEventListener("click", event => {
    const spacedMaster = event.target.closest("[data-spaced-master]");
    if (spacedMaster) {
        toggleSpacedMastery(spacedMaster);
        return;
    }
    if (masteryPlaying && event.target.closest(".spaced-panel")) return;
    const quizMaster = event.target.closest("[data-quiz-master]");
    if (quizMaster) {
        const card = quizState?.queue[quizState.index];
        if (!card) return;
        if (quizMasteryPending?.card === card) {
            const pending = quizMasteryPending;
            quizMasteryPending = null;
            hideMasteredAnimation();
            card.status = pending.previousStatus;
            saveCards();
            renderCards(masterFilter.value);
            renderQuizQuestion();
            scrollcards.querySelector("[data-quiz-master]")?.focus();
            return;
        }
        if (masteryPlaying) return;
        const pending = {card, previousStatus:card.status, state:quizState};
        quizMasteryPending = pending;
        card.status = "mastered";
        quizMaster.querySelector("img").src = "images/shared/goldstar.png";
        quizMaster.classList.add("active-mastered");
        quizMaster.setAttribute("aria-label", `Mark ${card.word} as not mastered`);
        quizMaster.setAttribute("aria-pressed", "true");
        saveCards();
        renderCards(masterFilter.value);
        playMasteredAnimation(() => {
            if (quizMasteryPending !== pending || quizState !== pending.state || card.status !== "mastered") return;
            quizMasteryPending = null;
            if (quizState.results[quizState.index]?.correct) quizState.score -= 1;
            quizState.queue.splice(quizState.index, 1);
            quizState.results.splice(quizState.index, 1);
            // Rebuild choices so this word is also removed from distractor answers.
            quizState.choices = [];
            spacedRepetitionQueue = spacedRepetitionQueue.filter(item => item.id !== card.id);
            if (globalThis.goalLessonSession?.active) { advanceGoalLesson({mastered:true}); return; }
            renderQuizQuestion();
        });
        return;
    }
    if (masteryPlaying && event.target.closest(".quiz-panel")) return;
    const quizAnswer = event.target.closest("[data-quiz-answer]");
    if (quizAnswer && quizState && !quizState.results[quizState.index]) {
        const correct = quizAnswer.dataset.correct === "true";
        if (correct) quizState.score += 1;
        quizState.results[quizState.index] = {
            word: practiceReverseSides ? quizState.queue[quizState.index].definition : quizState.queue[quizState.index].word,
            selectedDefinition: quizAnswer.textContent,
            correctDefinition: practiceReverseSides ? quizState.queue[quizState.index].word : quizState.queue[quizState.index].definition,
            reversed: practiceReverseSides,
            correct
        };
        recordStudyAnswer();
        renderQuizQuestion();
        const nextButton = scrollcards.querySelector("[data-quiz-next]");
        nextButton.focus();
        return;
    }

    if (event.target.closest("[data-quiz-next]")) {
        if (!quizState?.results[quizState.index]) return;
        if (globalThis.goalLessonSession?.active) {
            advanceGoalLesson({correct:quizState.results[quizState.index].correct});
            return;
        }
        quizState.index += 1;
        renderQuizQuestion();
        updateDog();
        return;
    }

    if (event.target.closest("[data-quiz-back]")) {
        if (globalThis.goalLessonSession?.active) return;
        if (!quizState || quizState.index === 0) return;
        quizState.index -= 1;
        renderQuizQuestion();
        subtractDog();
        return;
    }

    if (event.target.closest("[data-quiz-restart]")) {
        startQuizSession();
        return;
    }

    if (event.target.closest("[data-spaced-reveal]")) {
        if (!revealTypedAnswer(scrollcards.querySelector(".spaced-panel"))) return;
        scrollcards.querySelector(".spaced-answer").hidden = false;
        event.target.closest("[data-spaced-reveal]").hidden = true;
        scrollcards.querySelector(".spaced-ratings").hidden = false;
        if (globalThis.spacedReviewNavigation?.current) globalThis.spacedReviewNavigation.current.revealed = true;
        if (globalThis.goalLessonSession?.active) revealGoalLessonCard();
        fitSpacedRepetitionCard();
        return;
    }

    const ratingButton = event.target.closest("[data-spaced-rating]");
    if (ratingButton && spacedRepetitionQueue.length) {
        if (masteryPlaying || achievementPlaying || ratingButton.disabled) return;
        const review = globalThis.spacedReviewNavigation?.current;
        if (review?.reviewed) return;
        if (globalThis.goalLessonSession?.active && !review?.revealed) return;
        const card = review?.card || spacedRepetitionQueue[0];
        const index = spacedRepetitionQueue.findIndex(item => item.id === card.id);
        if (index < 0) return;
        spacedRepetitionQueue.splice(index, 1);
        const previousInterval = Math.max(0, Number(spacedRepetitionSchedule[card.id]?.intervalDays) || 0);
        const rating = ratingButton.dataset.spacedRating;
        const intervalDays = rating === "again" ? 0 : rating === "hard" ? Math.max(1, Math.round(previousInterval * 1.2))
            : rating === "good" ? Math.max(1, Math.round(previousInterval * 2) || 1)
            : Math.max(4, Math.round(previousInterval * 3) || 4);
        const delay = rating === "again" ? 10 * 60 * 1000 : intervalDays * MILLISECONDS_PER_DAY;
        spacedRepetitionSchedule[card.id] = { intervalDays, dueAt:Date.now() + delay };
        globalThis.spacedReviewNavigation?.complete(rating);
        recordStudyAnswer();
        if (globalThis.goalLessonSession?.active) {
            advanceGoalLesson({rating});
            return;
        }
        renderSpacedRepetitionCard();
    }
});

function chooseCategory(button) {
    const selected = categoryList(cardCategory.value);
    const name = button.dataset.category;
    const index = selected.indexOf(name);
    if (index >= 0) selected.splice(index, 1);
    else selected.push(name);
    cardCategory.value = categoryValue(selected);
    updateCategorySelection();
    return true;
}

function updateCategorySelection(message = "") {
    if (showCategoryField) cardCategory.value = categoryValue([...categoryList(cardCategory.value), ...getDefaultCategories()]);
    const selected = categoryList(cardCategory.value);
    categoryButtons.forEach(button => {
        const active = selected.includes(button.dataset.category);
        button.classList.toggle("selected-category", active);
        button.setAttribute("aria-pressed", String(active));
    });
    const notice = document.getElementById("categorySelectionMessage");
    if (notice) { notice.textContent = message; notice.hidden = !message; }
}

function getDefaultCategories() {
    const saved = globalThis.defaultCategoriesBySet?.[currentSet];
    if (!Array.isArray(saved)) return [];
    const available = hasProStudyModes() ? categories : categories.slice(0, 5);
    return categoryList(saved).filter(name => available.includes(name));
}

function toggleDefaultCategory(name) {
    if (!currentSet || !categories.includes(name)) return;
    const defaults = categoryList(globalThis.defaultCategoriesBySet?.[currentSet] || []);
    const enabled = !defaults.includes(name);
    globalThis.defaultCategoriesBySet ||= {};
    globalThis.defaultCategoriesBySet[currentSet] = enabled ? [...defaults, name] : defaults.filter(category => category !== name);
    cardCategory.value = categoryValue(categoryList(cardCategory.value).filter(category => enabled || category !== name));
    document.getElementById("defaultCategoryMenuButton").setAttribute("aria-checked", String(enabled));
    updateCategorySelection();
    saveCards();
    if (!categoryContextMenu.hidden) document.getElementById("defaultCategoryMenuButton").focus();
    else categoryButtons.find(button => button.dataset.category === name)?.focus();
}

let categoryContextTarget = null;
const categoryContextMenu = document.getElementById("categoryContextMenu");

function hideCategoryContextMenu() {
    categoryContextMenu.hidden = true;
    categoryContextTarget = null;
}

function requestCategoryDeletion(name) {
    if (!categories.includes(name)) return;
    hideCategoryContextMenu();
    clearDeleteHighlight();
    deleteTarget.type = "category";
    deleteTarget.id = name;
    showDeletePopup();
}

function deleteCategory(name) {
    if (!categories.includes(name)) return;
    categories = categories.filter(category => category !== name);
    const colors = globalThis.categoryColorsBySet?.[currentSet];
    if (colors) delete colors[name];
    const defaults = globalThis.defaultCategoriesBySet?.[currentSet];
    if (Array.isArray(defaults)) globalThis.defaultCategoriesBySet[currentSet] = defaults.filter(category => category !== name);
    cards.forEach(card => {
        if (card.setId === currentSet) card.category = categoryValue(categoryList(card.category).filter(category => category !== name));
    });
    cardCategory.value = categoryValue(categoryList(cardCategory.value).filter(category => category !== name));
    if (masterFilter.multiple) {
        for (const option of masterFilter.options) {
            if (option.value === name) option.selected = false;
        }
    } else if (masterFilter.value === name) masterFilter.value = "all";
    if (globalThis.practiceCardFilter === name) globalThis.practiceCardFilter = "all";
    renderCategoryControls();
    saveCards();
    renderCards(masterFilter.value);
}

async function editCategory(name) {
    if (!categories.includes(name)) return;
    const originalCategories = categories;
    hideCategoryContextMenu();
    const validate = value => window.flashcardCategories.add(
        categories.filter(category => category !== name), value.trim(), true
    ).error || "";
    const originalColor = getCategoryColor(name);
    const entered = await requestRecordName("category", () => false, validate, name, originalColor);
    if (!entered || categories !== originalCategories || validate(entered)) return;
    const renamed = entered.trim();
    const defaults = globalThis.defaultCategoriesBySet?.[currentSet];
    if (Array.isArray(defaults)) globalThis.defaultCategoriesBySet[currentSet] = defaults.map(category => category === name ? renamed : category);
    const chosenColor = document.getElementById("categoryColorPicker")?.value;
    setCategoryColor(renamed, /^#[\da-f]{6}$/i.test(chosenColor || "") ? chosenColor : originalColor);
    if (renamed !== name && globalThis.categoryColorsBySet?.[currentSet]) delete globalThis.categoryColorsBySet[currentSet][name];
    categories = categories.map(category => category === name ? renamed : category);
    cards.forEach(card => {
        if (card.setId === currentSet) card.category = categoryValue(categoryList(card.category).map(category => category === name ? renamed : category));
    });
    cardCategory.value = categoryValue(categoryList(cardCategory.value).map(category => category === name ? renamed : category));
    if (masterFilter.multiple) {
        for (const option of masterFilter.options) {
            if (option.value === name) option.value = renamed;
        }
    } else if (masterFilter.value === name) masterFilter.value = renamed;
    if (goalPopupFilter.value === name) goalPopupFilter.value = renamed;
    if (globalThis.practiceCardFilter === name) globalThis.practiceCardFilter = renamed;
    renderCategoryControls();
    saveCards();
    renderCards(masterFilter.value);
    [...categoryButtons].find(button => button.dataset.category === renamed)?.focus();
}

categoryButtonsContainer.addEventListener("contextmenu", event => {
    const target = event.target.closest(".category-btn");
    if (!target || target.disabled || !categories.includes(target.dataset.category)) return;
    event.preventDefault();
    categoryContextTarget = target.dataset.category;
    document.getElementById("defaultCategoryMenuButton").setAttribute("aria-checked", String(getDefaultCategories().includes(categoryContextTarget)));
    categoryContextMenu.hidden = false;
    const rect = target.getBoundingClientRect();
    const x = event.clientX || rect.left;
    const y = event.clientY || rect.bottom;
    categoryContextMenu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - categoryContextMenu.offsetWidth - 8))}px`;
    categoryContextMenu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - categoryContextMenu.offsetHeight - 8))}px`;
    document.getElementById("editCategoryMenuButton").focus();
});
document.getElementById("editCategoryMenuButton").addEventListener("click", () => editCategory(categoryContextTarget));
document.getElementById("defaultCategoryMenuButton").addEventListener("click", () => toggleDefaultCategory(categoryContextTarget));
document.getElementById("deleteCategoryMenuButton").addEventListener("click", () => requestCategoryDeletion(categoryContextTarget));
document.addEventListener("pointerdown", event => {
    if (!categoryContextMenu.contains(event.target)) hideCategoryContextMenu();
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !categoryContextMenu.hidden) {
        hideCategoryContextMenu();
        categoryButtons[0]?.focus();
    }
});
document.addEventListener("scroll", hideCategoryContextMenu, true);
window.addEventListener("resize", hideCategoryContextMenu);

let categoryDrag = null;
let suppressCategoryDragClick = false;
let categoryPage = 0;

function clearCategoryDrag() {
    resetCategoryRowPreview();
    const drag = categoryDrag;
    cancelCategoryPageHover();
    categoryDrag = null;
    drag?.image?.remove();
    if (drag?.parked) drag.sourceControl.remove();
    categoryButtonsContainer.classList.remove("is-reordering");
    categoryButtonsContainer.classList.remove("is-row-reordering");
    categoryButtonsContainer.querySelectorAll(".category-drop-target, .category-drag-source").forEach(element => {
        element.classList.remove("category-drop-target", "category-drag-source");
    });
}

function resetCategoryRowPreview() {
    if (!categoryDrag?.row) return;
    categoryDrag.row.forEach(slot => {
        slot.control.style.transform = slot.transform;
        slot.control.style.opacity = slot.opacity;
    });
    categoryDrag.previewIndex = null;
}

function previewCategoryRow(index) {
    if (!categoryDrag || categoryDrag.inDropdown) return;
    const {row, from} = categoryDrag;
    if (index < 0 || index >= row.length) return;
    categoryDrag.previewIndex = index;
    row.forEach((slot, original) => {
        let destination = original;
        if (from < 0) {
            const sourceBeforePage = categories.indexOf(categoryDrag.name) < categoryPage * 5;
            if (sourceBeforePage && original <= index) destination--;
            if (!sourceBeforePage && original >= index) destination++;
        } else if (original === from) destination = index;
        else if (from < index && original > from && original <= index) destination--;
        else if (from > index && original >= index && original < from) destination++;
        const position = row[destination];
        slot.control.style.opacity = destination < 0 || destination >= 5 ? "0" : slot.opacity;
        const spacing = row.length > 1 ? row[1].left - row[0].left : slot.width + 6;
        const left = position ? position.left : row[0].left + destination * spacing;
        slot.control.style.transform = `translateX(${left - slot.left}px)`;
    });
}

function categoryRowIndexAt(event) {
    const row = categoryDrag?.row;
    if (!row?.length || !Number.isFinite(event.clientX)) return -1;
    const first = row[0];
    const last = row[row.length - 1];
    if (Number.isFinite(event.clientY) && (event.clientY < first.top - 6 || event.clientY > first.bottom + 6)) return -1;
    const bounds = categoryButtonsContainer.getBoundingClientRect();
    const right = Math.max(last.left + last.width, Number.isFinite(bounds.right) ? bounds.right : last.left + last.width);
    if (event.clientX < first.left - 8 || event.clientX > right + 8) return -1;
    return row.reduce((nearest, slot, index) =>
        Math.abs(event.clientX - slot.left - slot.width / 2) < Math.abs(event.clientX - row[nearest].left - row[nearest].width / 2) ? index : nearest, 0);
}

categoryButtonsContainer.addEventListener("dragover", event => {
    if (!categoryDrag || categoryDrag.inDropdown) return;
    if (event.target?.closest?.(".category-page-arrow")) return;
    if (!categoryDrag.row.length) {
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        return;
    }
    const index = categoryRowIndexAt(event);
    if (index < 0) { resetCategoryRowPreview(); return; }
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    previewCategoryRow(index);
}, true);

categoryButtonsContainer.addEventListener("drop", event => {
    if (!categoryDrag || categoryDrag.inDropdown) return;
    if (event.target?.closest?.(".category-page-arrow")) return;
    if (!categoryDrag.row.length) {
        event.preventDefault();
        event.stopPropagation();
        const source = categoryDrag.name;
        categoryPage = Math.floor((categories.length - 1) / 5);
        moveCategory(source, categories[categories.length - 1], false);
        clearCategoryDrag();
        renderCategoryControls();
        setTimeout(() => { suppressCategoryDragClick = false; }, 0);
        return;
    }
    const index = categoryRowIndexAt(event);
    if (index < 0) return;
    event.preventDefault();
    event.stopPropagation();
    const source = categoryDrag.name;
    const target = categoryDrag.row[index].name;
    moveCategory(source, target, false);
    clearCategoryDrag();
    setTimeout(() => { suppressCategoryDragClick = false; }, 0);
}, true);

categoryButtonsContainer.addEventListener("dragleave", event => {
    if (!categoryButtonsContainer.contains(event.relatedTarget)) resetCategoryRowPreview();
});

function moveCategory(source, target, swap) {
    if (!categories.includes(source) || !categories.includes(target) || source === target) return;
    categories = window.flashcardCategories.rearrange(categories, source, target, swap);
    clearCategoryDrag();
    renderCategoryControls();
    saveCards();
    const status = document.getElementById("categoryDragStatus");
    if (status) status.textContent = `${source} moved to position ${categories.indexOf(source) + 1}. Category order saved.`;
}

function categoryDragRow() {
    return [...categoryButtons].map(control => {
        const rect = control.getBoundingClientRect();
        return {control, name:control.dataset.category, left:rect.left, top:rect.top, bottom:rect.bottom,
            width:rect.width, transform:control.style.transform || "", opacity:control.style.opacity || ""};
    });
}

function cancelCategoryPageHover() {
    if (categoryDrag?.pageTimer != null) clearTimeout(categoryDrag.pageTimer);
    if (categoryDrag) { categoryDrag.pageTimer = null; categoryDrag.hoverArrow = null; }
}

function changeCategoryPage(direction) {
    resetCategoryRowPreview();
    categoryPage += direction;
    renderCategoryControls();
    if (categoryDrag) {
        categoryDrag.row = categoryDragRow();
        categoryDrag.from = categoryDrag.row.findIndex(slot => slot.name === categoryDrag.name);
        categoryDrag.row.forEach(slot => {
            if (slot.name === categoryDrag.name) slot.control.classList.add("category-drag-source");
        });
    }
}

function hoverCategoryPage(arrow, direction, event) {
    if (!categoryDrag) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    if (categoryDrag.hoverArrow === arrow) return;
    cancelCategoryPageHover();
    const drag = categoryDrag;
    drag.hoverArrow = arrow;
    drag.pageTimer = setTimeout(() => {
        if (categoryDrag !== drag) return;
        drag.pageTimer = null;
        changeCategoryPage(direction);
    }, 500);
}

function setCategoryDragImage(control, event) {
    if (!event.dataTransfer?.setDragImage) return;
    const rect = control.getBoundingClientRect();
    const appearance = getComputedStyle(control);
    const image = control.cloneNode(true);
    image.id = "";
    image.setAttribute("aria-hidden", "true");
    image.tabIndex = -1;
    Object.assign(image.style, {
        position:"fixed", left:`${rect.left}px`, top:`${rect.top}px`,
        width:`${rect.width}px`, height:`${rect.height}px`,
        minWidth:"0", maxWidth:"none", boxSizing:"border-box", margin:"0",
        transform:"none", transition:"none", opacity:"1", zIndex:"100000", pointerEvents:"none",
        font:appearance.font, color:appearance.color, background:appearance.background,
        border:appearance.border, borderRadius:appearance.borderRadius, padding:appearance.padding
    });
    document.body.appendChild(image);
    categoryDrag.image = image;
    const x = Number.isFinite(event.clientX) ? event.clientX - rect.left : rect.width / 2;
    const y = Number.isFinite(event.clientY) ? event.clientY - rect.top : rect.height / 2;
    event.dataTransfer.setDragImage(image, Math.max(0, Math.min(rect.width, x)), Math.max(0, Math.min(rect.height, y)));
    // Let the browser capture the visible copy before hiding the source to leave
    // its insertion gap. The captured drag image follows the pointer on its own.
    requestAnimationFrame(() => image.remove());
}

function enableCategoryDrag(control, inDropdown = false) {
    control.draggable = true;
    control.setAttribute("aria-describedby", "categoryDragStatus");
    control.addEventListener("dragstart", event => {
        event.stopPropagation();
        hideCategoryContextMenu();
        const row = categoryDragRow();
        categoryDrag = {name:control.dataset.category, sourceControl:control, inDropdown, row,
            from:row.findIndex(slot => slot.control === control), previewIndex:null};
        suppressCategoryDragClick = true;
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", categoryDrag.name);
            setCategoryDragImage(control, event);
        }
        control.classList.add("category-drag-source");
        categoryButtonsContainer.classList.add("is-reordering");
        if (!inDropdown) categoryButtonsContainer.classList.add("is-row-reordering");
    });
    control.addEventListener("dragover", event => {
        if (!categoryDrag || categoryDrag.name === control.dataset.category) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        if (!categoryDrag.inDropdown && !inDropdown) {
            previewCategoryRow(categoryDrag.row.findIndex(slot => slot.control === control));
        } else control.classList.add("category-drop-target");
    });
    control.addEventListener("dragleave", event => {
        if (!control.contains(event.relatedTarget)) control.classList.remove("category-drop-target");
    });
    control.addEventListener("drop", event => {
        if (!categoryDrag) return;
        event.preventDefault();
        event.stopPropagation();
        const source = categoryDrag;
        moveCategory(source.name, control.dataset.category, source.inDropdown || inDropdown);
        clearCategoryDrag();
        setTimeout(() => { suppressCategoryDragClick = false; }, 0);
    });
    control.addEventListener("dragend", () => {
        clearCategoryDrag();
        setTimeout(() => { suppressCategoryDragClick = false; }, 0);
    });
    control.addEventListener("click", event => {
        if (!suppressCategoryDragClick) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        event.stopPropagation();
    });
}

function getCategoryColor(name, index = categories.indexOf(name)) {
    const custom = globalThis.categoryColorsBySet?.[currentSet]?.[name];
    if (/^#[\da-f]{6}$/i.test(custom || "")) return custom;
    const palette = ["#D6DCC0", "#F3B09D", "#E8D1BA", "#F8E8B5", "#F8D2AF"];
    return palette[Math.max(0, index) % palette.length];
}

function getCategoryTextColor(background) {
    const luminance = hex => {
        const channels = hex.slice(1).match(/.{2}/g).map(value => {
            const channel = parseInt(value, 16) / 255;
            return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const backgroundLight = luminance(background);
    const contrast = color => {
        const textLight = luminance(color);
        return (Math.max(backgroundLight, textLight) + 0.05) / (Math.min(backgroundLight, textLight) + 0.05);
    };
    return contrast("#FCE4EC") > contrast("#E07A7A") ? "#FCE4EC" : "#E07A7A";
}

function setCategoryColor(name, color) {
    if (!currentSet || !/^#[\da-f]{6}$/i.test(color || "")) return;
    globalThis.categoryColorsBySet ||= {};
    globalThis.categoryColorsBySet[currentSet] = {...globalThis.categoryColorsBySet[currentSet], [name]:color.toLowerCase()};
}

function renderCategoryControls() {
    hideCategoryContextMenu();
    if (categoryDrag) {
        // Keep the native drag source mounted: removing it cancels browser dragging.
        const source = categoryDrag.sourceControl;
        const rect = source.getBoundingClientRect();
        [...categoryButtonsContainer.children].forEach(child => { if (child !== source) child.remove(); });
        Object.assign(source.style, {position:"absolute", width:`${rect.width}px`, height:`${rect.height}px`, opacity:"0", pointerEvents:"none"});
        source.dataset.categoryDragParked = "true";
        categoryDrag.parked = true;
    } else categoryButtonsContainer.replaceChildren();
    const isPro = hasProStudyModes();
    if (!isPro) cardCategory.value = categoryValue(categoryList(cardCategory.value).filter(name => categories.slice(0, 5).includes(name)));
    const page = window.flashcardCategories.page(categories, isPro, categoryPage);
    categoryPage = page.index;
    categoryButtonsContainer.classList.toggle("fewer-categories", false);
    categoryButtonsContainer.onfocusout = null;
    page.values.forEach(name => {
        const control = document.createElement("button");
        control.type = "button";
        control.className = "category-btn";
        const label = document.createElement("span");
        label.className = "category-slot-label";
        label.textContent = name;
        control.append(label);
        control.dataset.category = name;
        control.style.setProperty("--category-bg", getCategoryColor(name));
        control.style.color = getCategoryTextColor(getCategoryColor(name));
        control.title = name;
        control.setAttribute("aria-label", name);
        enableCategoryDrag(control);
        categoryButtonsContainer.appendChild(control);
    });
    if (page.add) {
        const add = document.createElement("button");
        add.type = "button";
        add.className = "category-btn category-add-btn";
        add.textContent = "+";
        add.title = "Add category";
        add.setAttribute("aria-label", "Add category");
        add.addEventListener("click", createCategoryFromPlus);
        categoryButtonsContainer.appendChild(add);
    }
    const addArrow = direction => {
        const arrow = document.createElement("button");
        arrow.type = "button";
        arrow.className = direction > 0 ? "category-page-arrow category-page-next" : "category-page-arrow category-page-previous";
        arrow.textContent = "";
        arrow.setAttribute("aria-label", direction > 0 ? "Next five categories" : "Previous five categories");
        arrow.title = direction > 0 ? "Next categories. Hold a dragged category here to browse." : "Previous categories. Hold a dragged category here to browse.";
        arrow.addEventListener("click", () => {
            changeCategoryPage(direction);
            const status = document.getElementById("categoryDragStatus");
            if (status) status.textContent = `Category page ${categoryPage + 1} of ${page.count}.`;
            const replacement = categoryButtonsContainer.querySelector(direction > 0 ? ".category-page-next" : ".category-page-previous")
                || categoryButtonsContainer.querySelector(".category-btn");
            replacement?.focus();
        });
        arrow.addEventListener("dragenter", event => hoverCategoryPage(arrow, direction, event));
        arrow.addEventListener("dragover", event => hoverCategoryPage(arrow, direction, event));
        arrow.addEventListener("dragleave", event => {
            if (categoryDrag?.hoverArrow === arrow && !arrow.contains(event.relatedTarget)) cancelCategoryPageHover();
        });
        categoryButtonsContainer.appendChild(arrow);
    };
    if (page.index > 0) addArrow(-1);
    if (page.index + 1 < page.count) addArrow(1);
    categoryButtons = [...categoryButtonsContainer.querySelectorAll(".category-btn:not(:disabled):not(.category-add-btn)")]
        .filter(button => !button.dataset.categoryDragParked);
    renderCategoryFilters();
    updateCategorySelection();
}

function renderCategoryFilters() {
    [[masterFilter, ["all", "mastered", "unmastered"]], [goalPopupFilter, ["all", "mastered", "unmastered"]]].forEach(([select, statuses]) => {
        const selected = select.value;
        const selections = select.multiple
            ? Array.from(select.selectedOptions, option => option.value).filter(value => value !== "all")
            : [];
        select.replaceChildren();
        [...statuses, ...categories].forEach(name => {
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            option.style.backgroundColor = statuses.includes(name) ? "#FCE4EC" : getCategoryColor(name);
            option.style.color = "#84373A";
            select.appendChild(option);
        });
        select.value = [...statuses, ...categories].includes(selected) ? selected : "all";
        if (select.multiple) {
            const valid = selections.filter(value => [...statuses, ...categories].includes(value));
            for (const option of select.options) {
                option.selected = valid.length ? valid.includes(option.value) : option.value === "all";
            }
        }
    });
    globalThis.collectionMasterFilter?.sync();
}

async function createCategoryFromPlus() {
    const originalCategories = categories;
    const initialColor = categoryColorPalette[categories.length % categoryColorPalette.length][1];
    const name = await requestRecordName("category", () => false, value =>
        window.flashcardCategories.add(categories, value.trim(), hasProStudyModes()).error || "", "", initialColor);
    if (!name || categories !== originalCategories) return;
    const result = window.flashcardCategories.add(categories, name.trim(), hasProStudyModes());
    if (result.error) return;
    categories = result.categories;
    const chosenColor = document.getElementById("categoryColorPicker")?.value;
    setCategoryColor(name.trim(), /^#[\da-f]{6}$/i.test(chosenColor || "") ? chosenColor : initialColor);
    categoryPage = Math.floor((categories.length - 1) / 5);
    renderCategoryControls();
    saveCards();
    categoryButtons[categoryButtons.length - 1]?.focus();
}

renderCategoryControls();

function applyCardFieldSettings() {
    showPronunciationSetting.checked = showPronunciationField;
    showSentenceSetting.checked = showSentenceField;
    showCategorySetting.checked = showCategoryField;
    cardForm.classList.toggle(
        "all-card-fields-visible",
        showPronunciationField && showSentenceField && showCategoryField
    );
    cardForm.classList.toggle(
        "all-text-fields-visible",
        showPronunciationField && showSentenceField
    );
    cardForm.classList.toggle(
        "pronunciation-category-visible",
        showPronunciationField && showCategoryField
    );
    cardForm.classList.toggle(
        "sentence-category-visible",
        showSentenceField && showCategoryField
    );
    cardForm.classList.toggle(
        "single-detail-field-visible",
        !showCategoryField && showPronunciationField !== showSentenceField
    );
    cardForm.classList.toggle("category-field-visible", showCategoryField);
    cardForm.classList.toggle(
        "basic-card-fields-only",
        !showPronunciationField && !showSentenceField && !showCategoryField
    );
    cardPronunciationInput.hidden = !showPronunciationField;
    cardPronunciationInput.classList.toggle("optional-card-field", !showPronunciationField);
    cardSentenceInput.hidden = !showSentenceField;
    cardSentenceInput.classList.toggle("optional-card-field", !showSentenceField);
    categoryButtonsContainer.hidden = !showCategoryField;
    categoryButtonsContainer.classList.toggle("optional-card-field", !showCategoryField);

    if (!showCategoryField) {
        cardCategory.value = "";
        categoryButtons.forEach((button) => {
            button.classList.remove("selected-category");
            button.setAttribute("aria-pressed", "false");
        });
    }
    updateCategorySelection();
}

function closeCardSettings() {
    cardSettingsPanel.hidden = true;
    cardSettingsButton.setAttribute("aria-expanded", "false");
    cardNotesPanel.hidden = true;
    cardNotesButton.setAttribute("aria-expanded", "false");
}

function positionCardSettings() {
    if (cardSettingsPanel.hidden) return;
    const parent = cardSettingsPanel.offsetParent;
    if (!parent) return;
    const board = redBoard.getBoundingClientRect();
    const origin = parent.getBoundingClientRect();
    const scale = origin.width / parent.offsetWidth;
    if (!scale || !board.width) return;
    const settingSize = board.height / scale * .205;
    cardSettingsPanel.style.setProperty("--card-setting-size", `${settingSize}px`);
    cardSettingsPanel.style.setProperty("--card-board-height", `${board.height / scale}px`);
    cardSettingsPanel.style.left = `${(board.left + board.width * .9675 - origin.left) / scale - settingSize / 7 + 3}px`;
    cardSettingsPanel.style.top = `${(board.top + board.height * .07 - origin.top) / scale}px`;
}
window.addEventListener("resize", positionCardSettings);
redBoard.addEventListener("load", positionCardSettings);

cardSettingsButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = cardSettingsPanel.hidden;
    if (!willOpen) {
        closeCardSettings();
        return;
    }
    cardSettingsPanel.hidden = !willOpen;
    cardSettingsPanel.classList.toggle("is-opening", willOpen);
    cardSettingsButton.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) positionCardSettings();
});

cardSettingsPanel.addEventListener("click", (event) => event.stopPropagation());
cardNotesButton.addEventListener("click", () => {
    const willOpen = cardNotesPanel.hidden;
    cardNotesPanel.hidden = !willOpen;
    cardNotesButton.setAttribute("aria-expanded", String(willOpen));
});

showPronunciationSetting.addEventListener("change", () => {
    showPronunciationField = showPronunciationSetting.checked;
    applyCardFieldSettings();
    saveCards();
});

showSentenceSetting.addEventListener("change", () => {
    showSentenceField = showSentenceSetting.checked;
    applyCardFieldSettings();
    saveCards();
});

showCategorySetting.addEventListener("change", () => {
    showCategoryField = showCategorySetting.checked;
    applyCardFieldSettings();
    saveCards();
});

document.addEventListener("click", closeCardSettings);
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !cardSettingsPanel.hidden) {
        if (!cardNotesPanel.hidden) {
            cardNotesPanel.hidden = true;
            cardNotesButton.setAttribute("aria-expanded", "false");
            cardNotesButton.focus();
            return;
        }
        closeCardSettings();
        cardSettingsButton.focus();
    }
});

applyCardFieldSettings();

const cardImportDialog = document.getElementById("cardImportDialog");
const cardImportFile = document.getElementById("cardImportFile");
const cardImportStatus = document.getElementById("cardImportStatus");
const cardImportPreview = document.getElementById("cardImportPreview");
const cardImportConfirm = document.getElementById("cardImportConfirm");
const cardImportCancel = document.getElementById("cardImportCancel");
document.body.appendChild(cardImportDialog);
let pendingImportCards = [];
let importDestination = null;
let importBusy = false;
let importReadVersion = 0;

function matchesImportDestination() {
    return importDestination && currentSet === importDestination.setId
        && currentLanguage === importDestination.languageId && activeAuthUserId === importDestination.owner;
}

document.getElementById("cardUploadButton").addEventListener("click", () => {
    if (!currentSet || !currentLanguage) return;
    importDestination = {setId:currentSet, languageId:currentLanguage, owner:activeAuthUserId};
    pendingImportCards = [];
    importReadVersion++;
    cardImportFile.value = "";
    cardImportPreview.replaceChildren();
    cardImportStatus.textContent = "Choose a file to preview its cards.";
    cardImportConfirm.disabled = true;
    cardImportConfirm.textContent = "Import cards";
    cardImportCancel.textContent = "Cancel";
    document.getElementById("cardImportDestination").textContent = `Add cards to ${sets.find(set => set.id === currentSet)?.name || "the current set"}.`;
    closeCardSettings();
    cardImportDialog.showModal();
});

cardImportFile.addEventListener("change", async () => {
    const version = ++importReadVersion;
    pendingImportCards = [];
    cardImportConfirm.disabled = true;
    cardImportPreview.replaceChildren();
    const file = cardImportFile.files[0];
    if (!file) return;
    if (!/\.txt$/i.test(file.name) || file.size > 1024 * 1024) {
        cardImportStatus.textContent = "Choose a .txt file no larger than 1 MB.";
        return;
    }
    cardImportStatus.textContent = "Reading file…";
    try {
        const text = await file.text();
        if (version !== importReadVersion || !cardImportDialog.open) return;
        if (text.replace(/(?:\r\n|\n|\r)$/, "").split(/\r\n|\n|\r/).length > 1000) {
            cardImportStatus.textContent = "This file has more than 1,000 lines. Split it into smaller files.";
            return;
        }
        if (!matchesImportDestination()) {
            cardImportStatus.textContent = "The current set changed. Close this preview and choose your set again.";
            return;
        }
        const existingCards = cards.filter(card => !card.hidden && card.setId === currentSet && card.languageId === currentLanguage);
        const preview = TextCardImport.preview(text, existingCards, sameFlashcardContent);
        pendingImportCards = preview.pending;
        const invalid = preview.invalidLines.length
            ? ` Invalid lines to skip: ${preview.invalidLines.slice(0, 10).join(", ")}${preview.invalidLines.length > 10 ? ", …" : ""}.` : "";
        cardImportStatus.textContent = `${pendingImportCards.length} cards ready. Skipping duplicates: ${preview.duplicates}; invalid lines: ${preview.invalidLines.length}.${invalid}`;
        pendingImportCards.slice(0, 5).forEach(card => {
            const item = document.createElement("li");
            item.textContent = `${card.word} = ${card.definition}`;
            cardImportPreview.appendChild(item);
        });
        cardImportConfirm.textContent = `Import ${pendingImportCards.length} cards`;
        cardImportConfirm.disabled = !pendingImportCards.length;
    } catch {
        if (version === importReadVersion) cardImportStatus.textContent = "The file could not be read. Please choose it again.";
    }
});

cardImportConfirm.addEventListener("click", async () => {
    if (importBusy || !pendingImportCards.length || !matchesImportDestination()) return;
    importBusy = true;
    cardImportFile.disabled = true;
    cardImportConfirm.disabled = true;
    cardImportCancel.disabled = true;
    let imported = 0;
    let reason = "";
    try {
        while (pendingImportCards.length) {
            if (!matchesImportDestination()) { reason = "Your selected set or account changed."; break; }
            if (!canCreateRecord("cards")) { reason = "Your account's card limit was reached or creation is unavailable."; break; }
            const details = pendingImportCards[0];
            if (cards.some(card => !card.hidden && card.setId === currentSet && card.languageId === currentLanguage && sameFlashcardContent(card, details))) {
                pendingImportCards.shift();
                continue;
            }
            const card = {...details, id:crypto.randomUUID(), languageId:importDestination.languageId,
                setId:importDestination.setId, status:"new", hidden:false};
            if (!await persistNewRecord("cards", card)) { reason = "Saving stopped. Check your connection before retrying."; break; }
            pendingImportCards.shift();
            recentlyCreatedCardIds.add(card.id);
            rewardDogFullness("create");
            imported++;
            cardImportStatus.textContent = `Imported ${imported} cards…`;
        }
        if (imported) {
            renderCards(masterFilter.value);
            await saveAppData();
            successMessage.classList.remove("success-message-hidden");
        }
    } catch {
        reason = "Import stopped unexpectedly. Cards already added have been kept.";
    } finally {
        importBusy = false;
        cardImportFile.disabled = false;
        cardImportCancel.disabled = false;
        cardImportCancel.textContent = "Done";
        cardImportPreview.replaceChildren();
        cardImportConfirm.textContent = pendingImportCards.length ? `Import ${pendingImportCards.length} remaining cards` : "Import complete";
        cardImportConfirm.disabled = !pendingImportCards.length || !matchesImportDestination();
        cardImportStatus.textContent = `Imported ${imported} cards. ${reason} ${pendingImportCards.length ? `${pendingImportCards.length} cards have not been added.` : "Import complete."}`;
    }
});
cardImportCancel.addEventListener("click", () => { if (!importBusy) cardImportDialog.close(); });
cardImportDialog.addEventListener("cancel", event => { if (importBusy) event.preventDefault(); });
cardImportDialog.addEventListener("close", () => {
    importReadVersion++;
    pendingImportCards = [];
    cardSettingsButton.focus({preventScroll:true});
});

function parseWordAndDefinition(value) {
    const rawValue = value.trim();
    const separatorIndex = rawValue.indexOf("=");

    if (separatorIndex < 1) return null;

    const word = rawValue.slice(0, separatorIndex).trim();
    const definition = rawValue.slice(separatorIndex + 1).trim();

    return word && definition ? { word, definition } : null;
}

function sameFlashcardContent(card, details) {
    const text = value => String(value ?? "").normalize("NFC").trim();
    const categories = value => JSON.stringify(categoryList(value).sort());
    return text(card.word).toLowerCase() === text(details.word).toLowerCase()
        && text(card.definition) === text(details.definition)
        && text(card.pronunciation) === text(details.pronunciation)
        && text(card.sentence) === text(details.sentence)
        && categories(card.category) === categories(details.category);
}

function updateCreateCardSubmitState() {
    const canCreateCard = Boolean(parseWordAndDefinition(cardTextInput.value));
    createCardSubmitButton.disabled = !canCreateCard;
    createCardSubmitButton.setAttribute("aria-disabled", String(!canCreateCard));
}

updateCreateCardSubmitState();

cardTextInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    if (showPronunciationField) {
        cardPronunciationInput.focus();
    } else if (showSentenceField) {
        cardSentenceInput.focus();
    } else if (showCategoryField && categoryButtons.length) {
        const selected = [...categoryButtons].find(button => categoryList(cardCategory.value).includes(button.dataset.category)) || categoryButtons[0];
        selected.focus();
    } else {
        cardForm.requestSubmit();
    }
});

cardPronunciationInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (showSentenceField) {
        cardSentenceInput.focus();
    } else if (showCategoryField && categoryButtons.length) {
        const selected = [...categoryButtons].find(button => categoryList(cardCategory.value).includes(button.dataset.category)) || categoryButtons[0];
        selected.focus();
    } else {
        cardForm.requestSubmit();
    }
});

cardSentenceInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (showCategoryField && categoryButtons.length) {
        const selected = [...categoryButtons].find(button => categoryList(cardCategory.value).includes(button.dataset.category)) || categoryButtons[0];
        selected.focus();
    } else {
        cardForm.requestSubmit();
    }
});

cardTextInput.addEventListener("input", () => {
    errorMessage.classList.add("error-message-hidden");
    cardTextInput.setCustomValidity("");
    updateCreateCardSubmitState();
});

categoryButtonsContainer.addEventListener("click", event => {
    const button = event.target.closest(".category-btn");
    if (button && !button.disabled && !button.classList.contains("category-add-btn") && !button.hasAttribute("aria-haspopup")) chooseCategory(button);
});
categoryButtonsContainer.addEventListener("keydown", event => {
        const button = event.target.closest(".category-btn");
        if (!button || button.disabled || button.classList.contains("category-add-btn")) return;
        const index = [...categoryButtons].indexOf(button);
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            event.stopPropagation();
            const direction = event.key === "ArrowRight" ? 1 : -1;
            const nextIndex = (index + direction + categoryButtons.length) % categoryButtons.length;
            const nextButton = categoryButtons[nextIndex];

            nextButton.focus();
        }

        if (event.key === "Enter") {
            if (button.hasAttribute("aria-haspopup")) return;
            event.preventDefault();
            if (!categoryList(cardCategory.value).includes(button.dataset.category) && !chooseCategory(button)) return;
            cardForm.requestSubmit();
        }
});

cardForm.addEventListener("submit",async (e)=>{
    e.preventDefault();
    if (!currentSet || !canCreateRecord("cards")) return;
    // hide both first
    errorMessage.classList.add("error-message-hidden");
    successMessage.classList.add("success-message-hidden");
    const parsedCardText = parseWordAndDefinition(cardTextInput.value);
    const category = showCategoryField && cardCategory.value ? cardCategory.value : "";
    const pronunciation = showPronunciationField ? cardPronunciationInput.value.trim() : "";
    const sentence = showSentenceField ? cardSentenceInput.value.trim() : "";

    if (!parsedCardText) {
        cardTextInput.setCustomValidity("Enter a word and definition separated by =.");
        cardTextInput.reportValidity();
        updateCreateCardSubmitState();
        return;
    }

    const { word, definition } = parsedCardText;
    const exists=cards.some(card=>
        !card.hidden &&
        card.languageId===currentLanguage && 
        card.setId === currentSet &&
        sameFlashcardContent(card, {word, definition, pronunciation, sentence, category})
    );
if(exists){
    // hide success message
    successMessage.classList.add("success-message-hidden");

    // show error
    errorMessage.classList.remove("error-message-hidden");

    cardTextInput.focus();
    cardTextInput.select();

    return;
};
    const newCard = {
        id:crypto.randomUUID(),
        word,
        definition,
        pronunciation,
        sentence,
        category,
        languageId:currentLanguage,
        setId:currentSet,
        status:"new",
        hidden:false
    };
    if (!await persistNewRecord("cards", newCard)) return;
    recentlyCreatedCardIds.add(newCard.id);
    rewardDogFullness("create");
    saveAppData();
    cardTextInput.value = "";
    cardPronunciationInput.value = "";
    cardSentenceInput.value = "";
    cardCategory.value = "";
    updateCreateCardSubmitState();
    updateCategorySelection();

    cardTextInput.focus();
    renderCards(masterFilter.value);
        successMessage.classList.remove("success-message-hidden");

    // Keep the collection shortcut available while more cards are being created.
});



function renderlanguagebtns(){
    updateAccountUsage();
    langoptions.innerHTML="";

    if (languages.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "no-languages-message";
        emptyMessage.textContent = "Add your first language!";
        langoptions.appendChild(emptyMessage);
        return;
    }

    languages.forEach((lang) => {
        const langbtn=document.createElement('button');
        langbtn.textContent=lang.name;
        langbtn.dataset.recordId=lang.id;
        langbtn.classList.add("lang-btn");
        langbtn.draggable=true;
        langbtn.title = "Drag to reorder; hold Shift to swap. Alt + Up/Down moves this language.";
        langbtn.ariaKeyShortcuts = "Alt+ArrowUp Alt+ArrowDown";
        langbtn.addEventListener("contextmenu", event => {
            event.preventDefault();
            renameRecord("language", lang.id);
        });
        langbtn.addEventListener("click",()=>{
            if (wasDragging) return;
            if (deleteSelectionMode === "language") {
                deleteTarget.type = "language";
                deleteTarget.id = lang.id;
                setDeleteSelectionMode(null);
                showDeletePopup();
                return;
            }
            currentLanguage=lang.id;
            currentSet = null;
            langscreen.classList.add("mainscreenlang");
            setsScreen.classList.remove("hiddensetsScreen");
            renderSets();
            backbtn1.classList.remove("back-button1");
        });
        langoptions.appendChild(langbtn);
    }
)}

let wasDragging = false;
let deleteSelectionMode = null;

function recordsInOrder(type) {
    return type === "language" ? languages : sets.filter(set => set.languageId === currentLanguage);
}

function announceRecordOrder(message) {
    document.getElementById("recordOrderStatus").textContent = message;
}

function commitRecordOrder(type, ordered) {
    if (type === "language") {
        languages = ordered;
        renderlanguagebtns();
    } else {
        // Replace only this language's slots so other languages keep their order.
        let index = 0;
        sets = sets.map(set => set.languageId === currentLanguage ? ordered[index++] : set);
        renderSets();
    }
    saveAppData();
}

[["language", langoptions, ".lang-btn"], ["set", setsContainer, ".set-btn"]].forEach(([type, container, selector]) => {
    window.RecordOrder.connect({
        container, selector,
        getRecords: () => recordsInOrder(type),
        commit: ordered => commitRecordOrder(type, ordered),
        announce: announceRecordOrder,
        onDragStart: () => { wasDragging = true; },
        onDragEnd: () => {
            setTimeout(() => { wasDragging = false; }, 50);
        }
    });
});

function setDeleteSelectionMode(mode) {
    deleteSelectionMode = mode;
    const deletingLanguage = mode === "language";
    const deletingSet = mode === "set";

    langscreen.classList.toggle("delete-selection-mode", deletingLanguage);
    setsScreen.classList.toggle("delete-selection-mode", deletingSet);
    deletelangbtn.classList.toggle("delete-selection-active", deletingLanguage);
    deleteSetBtn.classList.toggle("delete-selection-active", deletingSet);
    deletelangbtn.textContent = deletingLanguage ? "Cancel Delete" : "- Delete Language";
    deleteSetBtn.textContent = deletingSet ? "Cancel Delete" : "- Delete Set";
    deletelangbtn.setAttribute("aria-pressed", String(deletingLanguage));
    deleteSetBtn.setAttribute("aria-pressed", String(deletingSet));
}

deletelangbtn.addEventListener("click", () => {
    if (deleteSelectionMode === "language") {
        setDeleteSelectionMode(null);
        return;
    }
    if (languages.length > 0) setDeleteSelectionMode("language");
});

deleteSetBtn.addEventListener("click", () => {
    if (deleteSelectionMode === "set") {
        setDeleteSelectionMode(null);
        return;
    }
    const hasSets = sets.some(set => set.languageId === currentLanguage);
    if (hasSets) setDeleteSelectionMode("set");
});



const namePopup = document.getElementById("namePopup");
const namePopupInput = document.getElementById("namePopupInput");
const namePopupError = document.getElementById("namePopupError");
const categoryColorPresets = document.getElementById("categoryColorPresets");
const categoryColorPalette = [
    ["Sage", "#699583"], ["Olive", "#adbc8a"], ["Gold", "#ecd68d"], ["Apricot", "#f2b77e"],
    ["Peach", "#ed976f"], ["Tomato", "#d96b5b"], ["Brick", "#b9574f"], ["Burgundy", "#914945"],
    ["Soft sage", "#85a48c"], ["Pale green", "#d6dcc0"], ["Pale gold", "#f8e8b5"], ["Light apricot", "#f8d2af"],
    ["Soft peach", "#f3b09d"], ["Salmon", "#e3816c"], ["Dusty red", "#c37163"], ["Clay", "#a16559"],
    ["Sandstone", "#c7a86b"], ["Grey beige", "#e8d1ba"]
];

function setCategorySwatch(button, name, color) {
    button.dataset.color = color;
    button.title = name;
    button.setAttribute("aria-label", name);
    button.style.setProperty("--swatch-color", color);
}

function updateCategoryColorSelection(includeCurrent = false) {
    const selected = document.getElementById("categoryColorPicker").value.toLowerCase();
    const buttons = [...categoryColorPresets.querySelectorAll("button")];
    if (includeCurrent) buttons.forEach((button, index) => setCategorySwatch(button, ...categoryColorPalette[index]));
    let matching = buttons.find(button => button.dataset.color === selected);
    if (!matching && includeCurrent && /^#[\da-f]{6}$/i.test(selected) && buttons.length) {
        // Keep the grid at 18 squares while retaining older or previously custom colors.
        matching = buttons[buttons.length - 1];
        setCategorySwatch(matching, "Current color", selected);
    }
    buttons.forEach(button => {
        button.setAttribute("aria-checked", String(button === matching));
        button.tabIndex = button === (matching || buttons[0]) ? 0 : -1;
    });
}

categoryColorPalette.forEach(([name, color]) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    setCategorySwatch(swatch, name, color);
    swatch.setAttribute("role", "radio");
    swatch.addEventListener("click", () => {
        document.getElementById("categoryColorPicker").value = swatch.dataset.color;
        updateCategoryColorSelection();
    });
    categoryColorPresets.appendChild(swatch);
});
categoryColorPresets.addEventListener("keydown", event => {
    const steps = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-6, ArrowDown:6};
    if (!(event.key in steps) && !["Home", "End"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const buttons = [...categoryColorPresets.querySelectorAll("button")];
    const current = buttons.indexOf(event.target);
    const index = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : (current + steps[event.key] + buttons.length) % buttons.length;
    document.getElementById("categoryColorPicker").value = buttons[index].dataset.color;
    updateCategoryColorSelection();
    buttons[index].focus();
});
let resolveNamePopup = null;
let nameAlreadyExists = () => false;
let validateRecordName = () => "";

function requestRecordName(kind, exists, validate = () => "", initialName = "", initialColor = "#D6DCC0") {
    if (namePopup.open) return Promise.resolve(null);
    document.getElementById("namePopupTitle").textContent = initialName ? `${kind === "category" ? "Edit" : "Rename"} ${kind}:` : kind === "category" ? "Enter category:" : `Enter ${kind} name:`;
    namePopup.dataset.kind = kind;
    document.getElementById("categoryColorField").hidden = kind !== "category";
    document.getElementById("categoryColorPicker").value = initialColor;
    updateCategoryColorSelection(true);
    namePopupInput.value = initialName;
    namePopupInput.placeholder = `${kind} name`;
    namePopupError.textContent = "";
    nameAlreadyExists = exists;
    validateRecordName = validate;
    namePopup.returnValue = "";
    return new Promise(resolve => {
        resolveNamePopup = resolve;
        namePopup.showModal();
        positionAppPopups();
        namePopupInput.focus();
        if (initialName) namePopupInput.select();
    });
}

async function renameRecord(kind, id) {
    if (creationSaving || namePopup.open) return;
    const records = kind === "language" ? languages : sets;
    const record = records.find(item => item.id === id);
    if (!record) return;
    const owner = activeAuthUserId;
    const exists = name => records.some(item => item.id !== id &&
        (kind === "language" || item.languageId === record.languageId) &&
        item.name.toLocaleLowerCase() === name.toLocaleLowerCase());
    setDeleteSelectionMode(null);
    const name = await requestRecordName(kind, exists, () => "", record.name);
    if (!name || name === record.name || exists(name) || owner !== activeAuthUserId ||
        !(kind === "language" ? languages : sets).includes(record)) return;
    creationSaving = true;
    const app = document.getElementById("start");
    const wasInert = app.inert;
    app.inert = true;
    signOutButton.disabled = true;
    showLimitMessage("Saving...");
    try {
        const snapshot = getAppData();
        const key = kind === "language" ? "languages" : "sets";
        snapshot[key] = snapshot[key].map(item => item.id === id ? {...item, name} : item);
        await window.flashcardStorage.save(snapshot);
        if (owner !== activeAuthUserId) return;
        record.name = name;
        if (kind === "language") renderlanguagebtns();
        else renderSets();
        showLimitMessage("");
    } catch (error) {
        if (owner === activeAuthUserId) showLimitMessage(error.message || "Couldn't rename. Please try again.");
    } finally {
        creationSaving = false;
        app.inert = wasInert;
        signOutButton.disabled = false;
        updateAccountUsage();
    }
}

document.getElementById("namePopupForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = namePopupInput.value.trim();
    const validationError = validateRecordName(name);
    if (validationError) {
        namePopupError.textContent = validationError;
        namePopupInput.focus();
        return;
    }
    if (!name || nameAlreadyExists(name)) {
        namePopupError.textContent = name ? "That name already exists." : "Please enter a name.";
        namePopupInput.focus();
        return;
    }
    namePopup.close(name);
});
namePopupInput.addEventListener("input", () => { namePopupError.textContent = ""; });
document.getElementById("namePopupCancel").addEventListener("click", () => namePopup.close(""));
namePopup.addEventListener("close", () => {
    const resolve = resolveNamePopup;
    resolveNamePopup = null;
    if (resolve) resolve(namePopup.returnValue || null);
});

addlangbtn.addEventListener("click",async ()=>{
    setDeleteSelectionMode(null);
    if (!canCreateRecord("languages")) return;
    const newLang = await requestRecordName("language", name =>
        languages.some(language => language.name.toLocaleLowerCase() === name.toLocaleLowerCase()));
    if(!newLang) return;
    if (languages.some(language => language.name.toLocaleLowerCase() === newLang.toLocaleLowerCase())){
        alert("language already exists!");
        return;
    }
    if (!await persistNewRecord("languages", { id:crypto.randomUUID(), name:newLang })) return;
    renderlanguagebtns();
}) 

function updateSetUsageBars() {
    const plan = window.accountLimits.getPlan();
    const limit = window.accountLimits.limits.cards;
    setsContainer.querySelectorAll(".set-btn").forEach(button => {
        button.querySelector(".set-card-usage")?.remove();
        button.classList.toggle("has-card-usage", plan.ready && !plan.isPro);
        if (!plan.ready || plan.isPro) return;
        const count = cards.filter(card => String(card.setId) === button.dataset.recordId).length;
        const usage = document.createElement("span");
        usage.className = "set-card-usage";
        const label = document.createElement("span");
        label.className = "set-card-usage-label";
        label.textContent = `${count} / ${limit}`;
        const bar = document.createElement("span");
        bar.className = "set-card-usage-track";
        bar.setAttribute("role", "meter");
        bar.setAttribute("aria-label", "Card slots used");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", String(limit));
        bar.setAttribute("aria-valuenow", String(Math.min(count, limit)));
        bar.setAttribute("aria-valuetext", `${count} of ${limit} cards`);
        const fill = document.createElement("span");
        fill.style.width = `${Math.min(count / limit, 1) * 100}%`;
        bar.appendChild(fill);
        usage.append(label, bar);
        button.appendChild(usage);
    });
}

function renderSets() {
    updateAccountUsage();

    setsContainer.innerHTML = "";

    const languageSets = sets.filter(set => set.languageId === currentLanguage);
    if (languageSets.length === 0) {

        setsContainer.innerHTML = `
            <p class="no-sets-message">
                Create your first set!
            </p>
        `;

        return;
    }

    languageSets.forEach(set => {

        const setBtn = document.createElement("button");

        setBtn.classList.add("set-btn");

        setBtn.textContent = set.name;
        setBtn.dataset.recordId = set.id;

        setBtn.draggable = true;
        setBtn.title = "Drag to reorder; hold Shift to swap. Alt + Up/Down moves this set.";
        setBtn.ariaKeyShortcuts = "Alt+ArrowUp Alt+ArrowDown";
        setBtn.addEventListener("contextmenu", event => {
            event.preventDefault();
            renameRecord("set", set.id);
        });

        setBtn.addEventListener("click", () => {
    
                if (wasDragging) return;

            if (deleteSelectionMode === "set") {
                deleteTarget.type = "set";
                deleteTarget.id = set.id;
                setDeleteSelectionMode(null);
                showDeletePopup();
                return;
            }

            activateSetCategories(set.id);
            updateAccountUsage();

            setsScreen.classList.add("hiddensetsScreen");

            options.classList.remove("hidden");
            backbtn1.classList.remove("back-button1");
        });

        setsContainer.appendChild(setBtn);
    });
    updateSetUsageBars();
    updateSetDailyGoalBars();
}


addSetBtn.addEventListener("click", async () => {
    setDeleteSelectionMode(null);
    if (!currentLanguage || !canCreateRecord("sets")) return;

    const setName = await requestRecordName("set", name => sets.some(set =>
        set.languageId === currentLanguage && set.name.toLocaleLowerCase() === name.toLocaleLowerCase()));

    if (!setName || !currentLanguage) return;

    const alreadyExists = sets.some(set =>
        set.languageId === currentLanguage &&
        set.name.toLocaleLowerCase() === setName.toLocaleLowerCase()
    );
    if (alreadyExists) {
        alert("set already exists!");
        return;
    }

    if (!await persistNewRecord("sets", { id:crypto.randomUUID(), languageId:currentLanguage, name:setName })) return;

    renderSets();
});


function fitPracticeText(element, maximumFontSize, minimumFontSize = 8) {
    if (!element || element.hidden || element.classList.contains("hidden-definition")) return;

    let low = minimumFontSize;
    let high = maximumFontSize;
    let bestFit = minimumFontSize;

    // Find the largest whole-pixel font size that fits this text box.
    while (low <= high) {
        const size = Math.floor((low + high) / 2);
        element.style.fontSize = `${size}px`;

        if (element.scrollWidth <= element.clientWidth &&
            element.scrollHeight <= element.clientHeight) {
            bestFit = size;
            low = size + 1;
        } else {
            high = size - 1;
        }
    }

    element.style.fontSize = `${bestFit}px`;
}

function getStudyPromptInkBottom(word) {
    const range = document.createRange();
    range.selectNodeContents(word);
    const lines = [...range.getClientRects()];
    const lastLine = lines[lines.length - 1];
    if (!lastLine) return word.getBoundingClientRect().bottom;
    const style = getComputedStyle(word);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    let text = word.textContent;
    // Measure the final visible line when a long prompt wraps.
    if (lines.length > 1 && word.firstChild === word.lastChild && word.firstChild?.nodeType === 3) {
        let low = 0;
        let high = Math.max(0, text.length - 1);
        while (low < high) {
            const middle = Math.floor((low + high) / 2);
            range.setStart(word.firstChild, middle);
            range.setEnd(word.firstChild, middle + 1);
            if (range.getBoundingClientRect().top < lastLine.top - 0.5) low = middle + 1;
            else high = middle;
        }
        text = text.slice(low);
    }
    const metrics = context.measureText(text);
    const scale = word.getBoundingClientRect().height / word.offsetHeight;
    if (!scale || !Number.isFinite(metrics.fontBoundingBoxAscent) || !Number.isFinite(metrics.actualBoundingBoxDescent)) {
        return lastLine.bottom;
    }
    // DOM text rectangles include empty space below the letters. Canvas exposes
    // the actual ink descent, including letters such as g, p and y.
    return lastLine.top + (metrics.fontBoundingBoxAscent + metrics.actualBoundingBoxDescent) * scale;
}

function getStudyTextInkBounds(element, scale) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = [...range.getClientRects()];
    if (!lines.length) return element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const context = document.createElement("canvas").getContext("2d");
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = context.measureText(element.textContent);
    if (![metrics.fontBoundingBoxAscent, metrics.actualBoundingBoxAscent, metrics.actualBoundingBoxDescent].every(Number.isFinite)) {
        return {top:lines[0].top, bottom:lines[lines.length - 1].bottom};
    }
    return {
        top:lines[0].top + (metrics.fontBoundingBoxAscent - metrics.actualBoundingBoxAscent) * scale,
        bottom:lines[lines.length - 1].top + (metrics.fontBoundingBoxAscent + metrics.actualBoundingBoxDescent) * scale
    };
}

function centerTypingCategory(panel) {
    if (!panel.classList?.contains("typing-practice")) return;
    const details = panel.querySelector('.practice-card-details[data-detail-count="1"]');
    const category = details?.querySelector(".practice-card-category");
    if (!category) return;
    const row = panel.querySelector(".practice-typing-row");
    const word = panel.querySelector("h2");
    if (!row || !word) return;
    details.style.transform = "none";
    // Balance the visible gaps, excluding the font's invisible bottom padding.
    const midpoint = (getStudyPromptInkBottom(word) + row.getBoundingClientRect().top) / 2;
    const rect = category.getBoundingClientRect();
    const scale = word.getBoundingClientRect().height / word.offsetHeight;
    if (scale > 0) {
        details.style.transform = `translateY(${(midpoint - (rect.top + rect.height / 2)) / scale}px)`;
    }
}

function centerTypingText(panel) {
    if (!panel.classList?.contains("typing-practice")) return;
    const word = panel.querySelector("h2");
    const row = panel.querySelector(".practice-typing-row");
    if (!word || !row) return;
    const scale = word.getBoundingClientRect().height / word.offsetHeight;
    if (!(scale > 0)) return;
    const pronunciation = panel.querySelector(".practice-card-pronunciation");
    const category = panel.querySelector(".practice-card-category");
    if (pronunciation) {
        pronunciation.style.transform = "none";
        pronunciation.style.fontSize = "";
        fitPracticeText(pronunciation, parseFloat(getComputedStyle(pronunciation).fontSize), 6);
        const lowerEdge = category ? category.getBoundingClientRect().top : row.getBoundingClientRect().top;
        const target = (getStudyPromptInkBottom(word) + lowerEdge) / 2;
        const ink = getStudyTextInkBounds(pronunciation, scale);
        pronunciation.style.transform = `translateY(${(target - (ink.top + ink.bottom) / 2) / scale}px)`;
    }
    const answer = panel.querySelector("#hiddef:not(.hidden-definition), .spaced-answer:not([hidden])");
    if (!answer) return;
    const progress = panel.querySelector(".spaced-progress .quiz-progress-track") || document.getElementById("tomatoMeter");
    if (!progress?.getBoundingClientRect) return;
    const progressRect = progress.getBoundingClientRect();
    const rowBottom = row.getBoundingClientRect().bottom;
    if (!progressRect.height || progressRect.top <= rowBottom) return;
    const target = (rowBottom + progressRect.top) / 2;
    let halfSpace = (progressRect.top - rowBottom) / 2 - 4 * scale;
    const ratings = panel.querySelector(".spaced-ratings:not([hidden])");
    let ratingsTop;
    if (ratings) {
        ratingsTop = progressRect.top - ratings.getBoundingClientRect().height - 4 * scale;
        halfSpace = Math.min(halfSpace, ratingsTop - target - 3 * scale);
    }
    answer.style.transform = "none";
    answer.style.height = `${Math.max(4, Math.min(64, Math.floor(halfSpace * 2 / scale)))}px`;
    answer.style.fontSize = "";
    fitPracticeText(answer, parseFloat(getComputedStyle(answer).fontSize), 6);
    const ink = getStudyTextInkBounds(answer, scale);
    answer.style.transform = `translateY(${(target - (ink.top + ink.bottom) / 2) / scale}px)`;
    if (ratings) {
        ratings.style.transform = "none";
        ratings.style.transform = `translateY(${(ratingsTop - ratings.getBoundingClientRect().top) / scale}px)`;
    }
}

function fitCurrentPracticeCard() {
    const currentCard = scrollcards.querySelector(".current-scroll-card");
    if (!currentCard) return;

    fitPracticeText(currentCard.querySelector(".word"), 24);
    if (currentCard.classList.contains("typing-practice")) {
        centerTypingCategory(currentCard);
        centerTypingText(currentCard);
        return;
    }

    const details = currentCard.querySelector('.practice-card-details[data-detail-count="1"]');
    const answer = currentCard.querySelector("#hiddef:not(.hidden-definition)");
    const revealImage = currentCard.querySelector(".reveal-btn img");
    if (details?.querySelector(".practice-card-category") && (answer || revealImage)) {
        // Measure the text itself so short and wrapped words have equal spacing.
        const wordRange = document.createRange();
        wordRange.selectNodeContents(currentCard.querySelector(".word"));
        let lowerEdge;
        if (answer) {
            const answerRange = document.createRange();
            answerRange.selectNodeContents(answer);
            lowerEdge = answerRange.getBoundingClientRect().top;
        } else {
            const imageRect = revealImage.getBoundingClientRect();
            // The 3000px Reveal asset has 798px of transparent padding above the bone.
            lowerEdge = imageRect.top + imageRect.height * (798 / 3000);
        }
        const midpoint = (wordRange.getBoundingClientRect().bottom + lowerEdge) / 2;
        const detailsRect = details.getBoundingClientRect();
        const scale = detailsRect.height / details.offsetHeight;
        if (scale > 0) {
            const top = parseFloat(getComputedStyle(details).top);
            details.style.top = `${top + (midpoint - (detailsRect.top + detailsRect.height / 2)) / scale}px`;
        }
    }
}

function reserveStudyWordLeafClearance(word) {
    if (word) {
        // Keep the word's lower edge fixed, reserving room below the leaf above it.
        word.style.height = "";
        word.style.transform = "";
        const wordRect = word.getBoundingClientRect();
        const leafRect = leafOnRedBoard.getBoundingClientRect();
        if (word.clientHeight && wordRect.height && leafRect.width && leafRect.height) {
            const scale = wordRect.height / word.clientHeight;
            const clearance = Math.max(0, Math.ceil((leafRect.bottom - wordRect.top) / scale + 4));
            if (clearance) {
                word.style.height = `${Math.max(4, word.clientHeight - clearance)}px`;
                word.style.transform = `translateY(${clearance}px)`;
            }
        }
    }
}

function fitQuizWord() {
    const word = scrollcards.querySelector(".quiz-panel:not(.quiz-results-panel) .quiz-question-slot > h2");
    if (!word) return;
    const slot = word.parentElement;
    const details = slot?.querySelector(".quiz-card-details");
    const pronunciation = details?.querySelector(".quiz-card-pronunciation");
    const choices = details && slot.parentElement.querySelector(".quiz-choices");
    if (details && choices && slot.offsetHeight) {
        // Lay out the header above the existing answer grid. Its dimensions
        // never enter flex layout, so toggling details cannot move the bones.
        const slotRect = slot.getBoundingClientRect();
        const scale = slotRect.height / slot.offsetHeight;
        const boneTop = (choices.getBoundingClientRect().top - slotRect.top) / scale;
        const wordHeight = 28;
        const wordBottom = boneTop - 6 - 18;
        const wordTop = wordBottom - wordHeight;
        word.style.height = wordHeight + "px";
        word.style.transform = "translateY(" + (wordTop + 9) + "px)";
        details.style.top = wordBottom + 8 + "px";
    } else {
        reserveStudyWordLeafClearance(word);
    }
    word.style.fontSize = "";
    const maximumFontSize = Math.floor(parseFloat(getComputedStyle(word).fontSize));
    fitPracticeText(word, maximumFontSize, 4);
    if (pronunciation) {
        pronunciation.style.fontSize = Math.min(10, parseFloat(word.style.fontSize) * 0.65) + "px";
    }
}

function fitSpacedRepetitionCard() {
    const panel = scrollcards.querySelector(".spaced-panel");
    if (!panel) return;

    const word = panel.querySelector("h2");
    reserveStudyWordLeafClearance(word);

    const reveal = panel.querySelector(".spaced-reveal-btn");
    const revealImage = reveal && !reveal.hidden ? reveal.querySelector("img") : null;
    if (word && revealImage) {
        const wordRect = word.getBoundingClientRect();
        const imageRect = revealImage.getBoundingClientRect();
        const scale = word.clientHeight ? wordRect.height / word.clientHeight : 0;
        if (scale > 0 && imageRect.height > 0) {
            // The bone starts 798px down its 3000px canvas. Reserve an 8px
            // visible gap, including when the board is scaled on small screens.
            const boneTop = imageRect.top + imageRect.height * (798 / 3000);
            const availableHeight = Math.max(0, Math.floor((boneTop - wordRect.top) / scale - 8));
            word.style.height = `${Math.min(word.clientHeight, availableHeight)}px`;
        }
    }

    for (const element of [word, panel.querySelector(".spaced-answer")]) {
        if (!element || element.hidden) continue;
        // Start from the responsive CSS size so text can grow again after resizing.
        element.style.fontSize = "";
        const maximumFontSize = Math.floor(parseFloat(getComputedStyle(element).fontSize));
        fitPracticeText(element, maximumFontSize, 4);
    }
    centerTypingCategory(panel);
    centerTypingText(panel);
}

function fitCollectionText(element, maximumFontSize, minimumFontSize = 8) {
    if (!element) return;
    const fits = () => element.scrollWidth <= element.clientWidth &&
        element.scrollHeight <= element.clientHeight;
    element.style.fontSize = `${maximumFontSize}px`;
    // Hidden layouts will be measured again when rendered or resized.
    if (!element.clientWidth || !element.clientHeight) return maximumFontSize;
    let low = minimumFontSize;
    let high = maximumFontSize;
    element.style.fontSize = `${low}px`;
    while (!fits() && low > 0.125) {
        low /= 2;
        element.style.fontSize = `${low}px`;
    }
    let bestFit = low;
    // Fractional sizes avoid needlessly shrinking a whole pixel on small cards.
    for (let step = 0; step < 14; step++) {
        const size = (low + high) / 2;
        element.style.fontSize = `${size}px`;
        if (fits()) {
            bestFit = size;
            low = size;
        } else {
            high = size;
        }
    }
    const size = Math.floor(bestFit * 100) / 100;
    element.style.fontSize = `${size}px`;
    return size;
}

function fitCollectionCard(cardElement) {
    if (!cardElement) return;
    const word = cardElement.querySelector(".note-card-word");
    const definition = cardElement.querySelector(".note-card-definition");
    const text = word?.parentElement;
    if (text?.clientHeight && definition) {
        const gap = parseFloat(getComputedStyle(text).rowGap) || 0;
        // Leave a pixel per row for rounded browser measurements and glyph edges.
        const rowHeight = Math.max(1, Math.min(30, Math.floor((text.clientHeight - gap) / 2) - 1));
        word.style.maxHeight = `${rowHeight}px`;
        definition.style.maxHeight = `${rowHeight}px`;
    }
    const wordSize = fitCollectionText(word, 19, 2);
    // A long word may shrink; its definition must still remain visibly smaller.
    const definitionSize = Math.min(16, (wordSize || 19) * 0.8);
    fitCollectionText(definition, definitionSize, Math.min(1, definitionSize / 2));
    fitCollectionText(cardElement.querySelector(".note-card-sentence"), 14, 4);
    fitCollectionText(cardElement.querySelector(".filter-select.category-badges"), 10, 4);
}

// Re-measure after the web font swaps in so its final glyph widths are used.
document.fonts?.addEventListener("loadingdone", () => {
    fitCurrentPracticeCard();
    notesContainer.querySelectorAll(".note-card-details").forEach(fitCollectionCard);
    fitSpacedRepetitionCard();
    fitQuizWord();
});
window.addEventListener("resize", () => {
    fitCurrentPracticeCard();
    notesContainer.querySelectorAll(".note-card-details").forEach(fitCollectionCard);
    fitSpacedRepetitionCard();
    fitQuizWord();
});
leafOnRedBoard.addEventListener("load", () => {
    fitSpacedRepetitionCard();
    fitQuizWord();
});


function practiceSettingsMarkup(quizOnly = false, spacedOnly = false) {
    const revealSession = globalThis.practiceSessionMode === "scrollcards";
    const spacedSession = globalThis.practiceSessionMode === "spaced-repetition";
    const quizSession = !revealSession && !spacedSession && (quizOnly || globalThis.practiceSessionMode === "quiz");
    const revealSelected = quizSession && !quizOnly && !spacedOnly && !practiceTypingEnabled;
    const modeSelected = quizSession ? revealSelected : (revealSession || spacedSession) && quizOnly;
    return `
        <button type="button" class="settings-btn" aria-label="Open practice settings" aria-expanded="false" aria-controls="practiceSettingsPanel">
            <img src="images/shared/settingsbutton.png" alt="">
        </button>
        <div id="practiceSettingsPanel" class="practice-settings-panel" role="group" aria-label="Practice settings" hidden>
            <div class="practice-settings-side practice-settings-left" role="group" aria-label="Practice modes">
            ${hasProStudyModes() ? `<button type="button" class="practice-symbol-toggle" title="Typing practice" aria-label="Typing practice" data-practice-setting="typing" aria-pressed="${!quizOnly && practiceTypingEnabled}"><img class="practice-setting-icon" src="images/icons/pinktypingsymbol2.png" alt="" draggable="false"></button>` : ""}
            ${hasProStudyModes() ? `<button type="button" class="practice-symbol-toggle" title="${quizSession ? "Reveal" : "Quiz"}" aria-label="${quizSession ? "Reveal" : "Quiz"}" data-practice-setting="${quizSession ? "reveal" : "quiz"}" aria-pressed="${modeSelected}"><img class="practice-setting-icon" src="images/icons/${quizSession ? "revealsymbol4.png" : "pinkquizsymbol2.png"}" alt="" draggable="false"></button>` : ""}
            ${hasProStudyModes() ? `<button type="button" class="practice-symbol-toggle" title="${spacedSession ? "Reveal" : "Spaced repetition"}" aria-label="${spacedSession ? "Reveal" : "Spaced repetition"}" data-practice-setting="${spacedSession ? "reveal" : "spaced-repetition"}" aria-pressed="${spacedSession ? globalThis.practiceSpacedOverride === "reveal" : spacedOnly}"><img class="practice-setting-icon" src="images/icons/${spacedSession ? "revealsymbol4.png" : "pinkspacedrepetitionsymbol.png"}" alt="" draggable="false"></button>` : ""}
            ${hasProStudyModes() && revealSession ? `<button type="button" class="practice-symbol-toggle" title="Reveal" aria-label="Reveal" data-practice-setting="reveal" aria-pressed="${!quizOnly && !spacedOnly && !practiceTypingEnabled}"><img class="practice-setting-icon" src="images/icons/revealsymbol4.png" alt="" draggable="false"></button>` : ""}
            </div>
            <div class="practice-settings-side practice-settings-right" role="group" aria-label="Card display">
            ${globalThis.practiceTimer?.settingsMarkup() || ""}
            <button type="button" class="practice-symbol-toggle" title="Show pronunciation" aria-label="Show pronunciation" data-practice-setting="pronunciation" aria-pressed="${practiceShowPronunciation}"><img class="practice-setting-icon" src="images/icons/pinknotes.png" alt="" draggable="false"></button>
            <button type="button" class="practice-symbol-toggle" title="Show category" aria-label="Show category" data-practice-setting="category" aria-pressed="${practiceShowCategory}"><img class="practice-setting-icon" src="images/icons/pinkcategorysymbol2.png" alt="" draggable="false"></button>
            <button type="button" class="practice-reverse-toggle" aria-label="Reverse cards" title="Reverse cards" data-practice-reverse aria-pressed="${practiceReverseSides}"><img class="practice-setting-icon" src="images/icons/pinkswitchworddefinition.png" alt="" draggable="false"></button>
            </div>
        </div>`;
}

function addTypingPractice(container, card, revealed = false) {
    if (!practiceTypingEnabled || !hasProStudyModes()) return;
    container.classList.add("typing-practice");
    const answerLabel = practiceReverseSides ? "word" : "definition";
    const input = document.createElement("input");
    input.type = "text";
    input.className = "practice-typing-input";
    input.placeholder = answerLabel;
    input.setAttribute("aria-label", `Type the ${answerLabel}`);
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("autocapitalize", "off");
    input.spellcheck = false;
    const reveal = container.querySelector(".reveal-btn, .spaced-reveal-btn");
    reveal.setAttribute("aria-label", "Check answer");
    reveal.title = "Check answer (Enter)";
    reveal.disabled = !revealed;
    const answerRow = document.createElement("div");
    answerRow.className = "practice-typing-row";
    const assessment = document.createElement("span");
    assessment.className = "practice-typing-assessment";
    assessment.hidden = !revealed;
    assessment.setAttribute("role", "group");
    assessment.setAttribute("aria-label", "Was your answer correct?");
    const choices = [];
    [["correct", "I got it right", "✓"], ["incorrect", "I got it wrong", "×"]].forEach(([result, label, symbol]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `practice-typing-result practice-typing-${result}`;
        button.textContent = symbol;
        button.title = label;
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-pressed", "false");
        button.tabIndex = result === "correct" ? 0 : -1;
        button.addEventListener("focus", () => {
            choices.forEach(choice => {
                choice.dataset.selected = String(choice === button);
                choice.tabIndex = choice === button ? 0 : -1;
            });
        });
        button.addEventListener("keydown", event => {
            if (assessment.hidden || button.disabled || event.isComposing) return;
            if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
                event.preventDefault();
                event.stopPropagation();
                choices[event.key === "ArrowRight" || event.key === "End" ? 1 : 0].focus({preventScroll:true});
            } else if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                if (!event.repeat) button.click();
            }
        });
        button.addEventListener("click", () => {
            if (assessment.hidden || button.disabled) return;
            container.dataset.typingResult = result;
            choices.forEach(choice => {
                choice.setAttribute("aria-pressed", String(choice === button));
                choice.dataset.selected = String(choice === button);
                choice.disabled = true;
            });
            updateQuizSpeech();
            setTimeout(() => {
                // Navigation or a settings change may have replaced this card.
                if (!container.isConnected || scrollcards.classList.contains("scroll-cards") ||
                    scrollcards.querySelector(".typing-practice") !== container) return;
                if (scrollcards.classList.contains("spaced-repetition-mode")) {
                    const rating = result === "correct" ? "good" : "again";
                    container.querySelector(`[data-spaced-rating="${rating}"]`)?.click();
                } else {
                    moveToNextValidCard();
                }
                scrollcards.querySelector(".practice-typing-input:not([readonly])")?.focus({preventScroll:true});
            }, 600);
        });
        choices.push(button);
        assessment.append(button);
    });
    answerRow.dataset.revealed = String(revealed);
    answerRow.append(input, reveal, assessment);
    container.append(answerRow);
    input.dataset.expectedAnswer = practiceReverseSides ? card.word : card.definition;
    input.readOnly = revealed;
    input.addEventListener("input", () => { reveal.disabled = !input.value.trim(); });
    input.addEventListener("keydown", event => {
        if (input.readOnly) return;
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            if (input.value.trim()) reveal.click();
        }
    });
}

function revealTypedAnswer(container) {
    const input = container?.querySelector(".practice-typing-input");
    if (!input) return true;
    if (!input.value.trim()) {
        input.focus();
        return false;
    }
    input.readOnly = true;
    const assessment = container.querySelector(".practice-typing-assessment");
    assessment.hidden = false;
    const normalize = value => String(value ?? "").normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const matches = normalize(input.value) === normalize(input.dataset.expectedAnswer);
    const suggested = assessment.querySelector(matches ? ".practice-typing-correct" : ".practice-typing-incorrect");
    suggested.dataset.selected = "true";
    suggested.focus({preventScroll:true});
    container.querySelector(".practice-typing-row").dataset.revealed = "true";
    return true;
}

function renderstudyCards(cardId){
    scrollcards.innerHTML="";
    const card=cards.find(c => c.id === cardId);
    if (!card){
        scrollcards.innerHTML="<p>No cards for this language yet!</p>";
        return;
    }
    const promptText = practiceReverseSides ? card.definition : card.word;
    const answerText = practiceReverseSides ? card.word : card.definition;
    const answerLabel = practiceReverseSides ? "word" : "definition";
    const practiceDetails = [];

    if (practiceShowPronunciation && String(card.pronunciation || "").trim()) {
        practiceDetails.push('<span class="practice-card-pronunciation"></span>');
    }

    if (practiceShowCategory && String(card.category || "").trim()) {
        practiceDetails.push('<span class="practice-card-category"></span>');
    }

    const cardDiv=document.createElement("div");
        cardDiv.className="current-scroll-card";
        cardDiv.classList.toggle("has-practice-details", practiceDetails.length > 0);
        cardDiv.classList.toggle("has-two-practice-details", practiceDetails.length === 2);
        cardDiv.dataset.cardId = card.id;
        cardDiv.innerHTML=`
        <h2 class="word">${promptText}</h2>
        <h3 class="hidden-definition" id="hiddef">${answerText}</h3>
        ${practiceSettingsMarkup()}
        <button type="button" class="reveal-btn" aria-label="Reveal ${answerLabel}">
        <span class="reveal-bone">
            <img src="images/practicemodeimages/revealoptionbutton.png" id="revealthiscard" alt="">
        </span>
        </button>
        ${practiceDetails.length ? `<div class="practice-card-details" data-detail-count="${practiceDetails.length}">${practiceDetails.join("")}</div>` : ""}
        <button type="button" class="mastered-btn ${card.status === "mastered" ? "active-mastered" : ""}"
            aria-label="${card.status === "mastered" ? "Mark as not mastered" : "Mark as mastered"}"
            aria-pressed="${card.status === "mastered"}">
    <img
        src="${card.status === "mastered"
            ? "images/shared/goldstar.png"
            : "images/shared/pinkstar.png"}"
        class="master-scrollcardstar-img"
        alt="mastery star">
</button>
        <button type="button" class="nextcard-btn">
        <img src="images/website-only/fork.png" id="nextfork" alt="fork">
        </button>
        <button type="button" class="previouscard-btn">
        <img src="images/website-only/spoon.png" id="prevspoon" alt="spoon">
</button>`
        const pronunciationText = cardDiv.querySelector(".practice-card-pronunciation");
        if (pronunciationText) pronunciationText.textContent = card.pronunciation;
        const categoryBadge = cardDiv.querySelector(".practice-card-category");
        if (categoryBadge) {
            renderCategoryBadges(categoryBadge, card.category);
        }
        addTypingPractice(cardDiv, card);
        scrollcards.appendChild(cardDiv);

        cardDiv.querySelector(".reveal-btn img").addEventListener("load", fitCurrentPracticeCard);
        requestAnimationFrame(fitCurrentPracticeCard);
        document.fonts?.ready.then(fitCurrentPracticeCard);
        updateQuizSpeech();
}

function showPracticeCalendar() {
    const months = [
        ["January", "images/artwork/January.png"],
        ["February", "images/artwork/Feburary.png"],
        ["March", "images/artwork/March.png"],
        ["April", "images/artwork/April.png"],
        ["May", "images/artwork/May.png"],
        ["June", "images/artwork/June.png"],
        ["July", "images/artwork/July.png"],
        ["August", "images/artwork/August.png"],
        ["September", "images/artwork/September.png"],
        ["October", "images/artwork/October.png"],
        ["November", "images/artwork/November.png"],
        ["December", "images/artwork/December.png"]
    ];

    scrollcards.innerHTML = `
        <div class="practice-calendar" aria-label="Calendar months">
            ${months.map(([month, image], index) => `
                <button type="button" class="calendar-month-btn" data-month="${month}" data-days="${[31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][index]}" aria-label="${month}" title="${month}">
                    <img src="${image}" alt="">
                    <span class="calendar-month-number" aria-hidden="true">${index + 1}</span>
                </button>
            `).join("")}
            <h2 class="practice-calendar-title">calender</h2>
        </div>
    `;
    ketchupMeterContainer.classList.add("hidden-meter");
}

function refreshStudyCardSettings(currentCardId) {
    const spacedAnswer = scrollcards.querySelector(".spaced-answer");
    if (scrollcards.querySelector(".quiz-panel")) {
        renderQuizQuestion();
    } else if (spacedAnswer) {
        renderSpacedRepetitionCard(!spacedAnswer.hidden);
    } else if (currentCardId) {
        renderstudyCards(currentCardId);
    } else {
        return;
    }
    const refreshedPanel = scrollcards.querySelector(".practice-settings-panel");
    if (refreshedPanel) refreshedPanel.hidden = false;
    scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
}

scrollcards.addEventListener("click", (e) => {
    const settingsBtn = e.target.closest(".settings-btn");
    const reverseToggle = e.target.closest("[data-practice-reverse]");
    const settingsPanel = scrollcards.querySelector(".practice-settings-panel");

    if (settingsBtn) {
        const willOpen = settingsPanel?.hidden ?? false;
        if (settingsPanel) {
            settingsPanel.classList.toggle("is-opening", willOpen);
            settingsPanel.hidden = !willOpen;
        }
        settingsBtn.setAttribute("aria-expanded", String(willOpen));
        return;
    }

    if (reverseToggle) {
        practiceReverseSides = reverseToggle.getAttribute("aria-pressed") !== "true";
        const currentCardId = reverseToggle.closest(".current-scroll-card")?.dataset.cardId;
        saveCards();
        refreshStudyCardSettings(currentCardId);
        return;
    }

});

scrollcards.addEventListener("click", (event) => {
    const setting = event.target.closest("[data-practice-setting]");
    if (!setting) return;
    if (globalThis.goalLessonSession?.active && ["reveal", "typing", "spaced-repetition", "quiz"].includes(setting.dataset.practiceSetting)) {
        if (!hasProStudyModes()) return;
        const exercise = globalThis.goalLessonSession.current;
        if (!exercise) return;
        exercise.mode = setting.dataset.practiceSetting === "spaced-repetition" ? "spaced" : setting.dataset.practiceSetting;
        renderGoalLessonExercise();
        const panel = scrollcards.querySelector(".practice-settings-panel");
        if (panel) panel.hidden = false;
        scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
        return;
    }
    if (globalThis.practiceSessionMode === "spaced-repetition" && ["reveal", "typing", "spaced-repetition", "quiz"].includes(setting.dataset.practiceSetting)) {
        if (!hasProStudyModes() || setting.dataset.practiceSetting === "spaced-repetition") return;
        const mode = setting.dataset.practiceSetting;
        if (!globalThis.practiceSpacedOverride) {
            globalThis.practiceSpacedReviewActive = !!scrollcards.querySelector(".spaced-panel");
            const review = globalThis.spacedReviewNavigation?.current;
            const answer = scrollcards.querySelector(".spaced-answer");
            const input = scrollcards.querySelector(".practice-typing-input");
            if (review && answer) review.revealed = !answer.hidden;
            if (review && input) review.typedAnswer = input.value;
        }
        const selected = globalThis.practiceSpacedOverride !== mode;
        globalThis.practiceSpacedOverride = selected ? mode : null;
        practiceTypingEnabled = selected && mode === "typing";
        spacedMasteryPending = null;
        saveCards();
        if (!selected) {
            // Keep the active spaced review and its schedule while visiting another mode.
            openStudyArea(false, "spaced-repetition-mode");
            if (globalThis.practiceSpacedReviewActive && (globalThis.spacedReviewNavigation?.current || spacedRepetitionQueue.length)) renderSpacedRepetitionCard();
            else renderSpacedProgress();
        } else if (mode === "quiz") {
            startQuizSession({preserveSessionMode:true});
        } else {
            startPracticeSession({preserveProgress:true});
        }
        const panel = scrollcards.querySelector(".practice-settings-panel");
        if (panel) panel.hidden = false;
        scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
        scrollcards.querySelector('[data-practice-setting="' + mode + '"]')?.focus({preventScroll:true});
        return;
    }
    if (globalThis.practiceSessionMode === "scrollcards" && ["reveal", "typing", "spaced-repetition", "quiz"].includes(setting.dataset.practiceSetting)) {
        if (!hasProStudyModes()) return;
        const mode = setting.dataset.practiceSetting;
        const currentOverride = globalThis.practiceRevealOverride || (practiceTypingEnabled ? "typing" : null);
        const selected = mode !== "reveal" && currentOverride !== mode;
        globalThis.practiceRevealOverride = selected ? mode : null;
        practiceTypingEnabled = selected && mode === "typing";
        spacedMasteryPending = null;
        spacedRepetitionQueue = [];
        spacedRepetitionSessionTotal = 0;
        saveCards();
        if (selected && mode === "quiz") {
            startQuizSession({preserveSessionMode:true});
        } else if (selected && mode === "spaced-repetition") {
            startSpacedRepetitionSession();
        } else {
            // Keep Reveal's card order and navigation history while visiting other modes.
            openStudyArea(true);
            const cardId = practiceHistory[practiceHistoryIndex] || studyQueue[historyIndex];
            if (studyCardsInCurrentSet().some(card => card.id === cardId)) renderstudyCards(cardId);
            else startPracticeSession({preserveProgress:true});
        }
        const panel = scrollcards.querySelector(".practice-settings-panel");
        if (panel) panel.hidden = false;
        scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
        scrollcards.querySelector('[data-practice-setting="' + mode + '"]')?.focus({preventScroll:true});
        return;
    }
    if (globalThis.practiceSessionMode === "quiz" && ["reveal", "typing", "spaced-repetition", "quiz"].includes(setting.dataset.practiceSetting)) {
        if (!hasProStudyModes() || setting.dataset.practiceSetting === "quiz") return;
        const mode = setting.dataset.practiceSetting;
        const selected = globalThis.practiceQuizOverride !== mode;
        globalThis.practiceQuizOverride = selected ? mode : null;
        practiceTypingEnabled = selected && mode === "typing";
        spacedMasteryPending = null;
        spacedRepetitionQueue = [];
        spacedRepetitionSessionTotal = 0;
        saveCards();
        if (!selected) {
            // Resume the saved quiz question and answers rather than starting over.
            openStudyArea(false, "quiz-mode");
            renderQuizQuestion();
        } else if (mode === "spaced-repetition") {
            startSpacedRepetitionSession();
        } else {
            startPracticeSession({preserveProgress:true});
        }
        const panel = scrollcards.querySelector(".practice-settings-panel");
        if (panel) panel.hidden = false;
        scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
        scrollcards.querySelector('[data-practice-setting="' + mode + '"]')?.focus({preventScroll:true});
        return;
    }
    if (setting.dataset.practiceSetting === "spaced-repetition") {
        if (!hasProStudyModes()) return;
        const inSpaced = scrollcards.classList.contains("spaced-repetition-mode");
        practiceTypingEnabled = false;
        spacedMasteryPending = null;
        spacedRepetitionQueue = [];
        spacedRepetitionSessionTotal = 0;
        globalThis.practiceQuizReturnMode = "scrollcards";
        saveCards();
        if (inSpaced) startPracticeSession();
        else startSpacedRepetitionSession();
        const panel = scrollcards.querySelector(".practice-settings-panel");
        if (panel) panel.hidden = false;
        scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
        scrollcards.querySelector('[data-practice-setting="spaced-repetition"]')?.focus({preventScroll:true});
        return;
    }
    if (["quiz", "typing", "reveal"].includes(setting.dataset.practiceSetting)) {
        if (!hasProStudyModes()) return;
        const mode = setting.dataset.practiceSetting;
        const inQuiz = scrollcards.classList.contains("quiz-mode");
        const selected = mode === "quiz" ? !inQuiz : inQuiz || !practiceTypingEnabled;
        practiceTypingEnabled = mode === "typing" && selected;
        saveCards();
        if (mode === "reveal") {
            globalThis.practiceQuizReturnMode = "scrollcards";
            startPracticeSession();
        } else if (mode === "quiz" && selected) {
            globalThis.practiceQuizReturnMode = scrollcards.classList.contains("spaced-repetition-mode") ? "spaced-repetition" : "scrollcards";
            startQuizSession();
        } else if (inQuiz) {
            if (globalThis.practiceQuizReturnMode === "spaced-repetition") startSpacedRepetitionSession();
            else startPracticeSession();
        } else {
            const currentCardId = setting.closest(".current-scroll-card")?.dataset.cardId;
            refreshStudyCardSettings(currentCardId);
        }
        const panel = scrollcards.querySelector(".practice-settings-panel");
        if (panel) panel.hidden = false;
        scrollcards.querySelector(".settings-btn")?.setAttribute("aria-expanded", "true");
        const focusMode = mode === "quiz" && selected ? "reveal" : mode === "reveal" ? "quiz" : mode;
        scrollcards.querySelector('[data-practice-setting="' + focusMode + '"]')?.focus({preventScroll:true});
        return;
    }
    const selected = setting.getAttribute("aria-pressed") !== "true";
    setting.setAttribute("aria-pressed", String(selected));
    if (setting.dataset.practiceSetting === "clock-visible") {
        practiceShowTimer = selected;
        globalThis.practiceTimer?.setVisible(practiceShowTimer);
        if (selected) globalThis.practiceTimer?.start();
        saveCards();
        return;
    }

    if (setting.dataset.practiceSetting === "pronunciation") {
        practiceShowPronunciation = selected;
    } else if (setting.dataset.practiceSetting === "category") {
        practiceShowCategory = selected;
    }

    const currentCardId = setting.closest(".current-scroll-card")?.dataset.cardId;
    saveCards();
    refreshStudyCardSettings(currentCardId);
});

scrollcards.addEventListener("click", (e) => {
    const monthBtn = e.target.closest(".calendar-month-btn");
    if (!monthBtn) return;

    const month = monthBtn.dataset.month;
    const numberOfDays = Number(monthBtn.dataset.days);
    const dayNumbers = Array.from(
        { length: numberOfDays },
        (_, index) => `<span class="calendar-day">${index + 1}</span>`
    ).join("");

    scrollcards.innerHTML = `
        <div class="selected-calendar" aria-label="${month} calendar">
            <div class="calendar-sheet">
                <img src="images/artwork/calendar.png" alt="">
                <h2 class="selected-calendar-month">${month}</h2>
                <div class="calendar-days">${dayNumbers}</div>
            </div>
        </div>
    `;
});

scrollcards.addEventListener("click",(e)=>{
    const revealBtn=e.target.closest(".reveal-btn");
  if (revealBtn){
   const scrollc=e.target.closest(".current-scroll-card");
   const def= scrollc.querySelector(".hidden-definition");
   if (!def || masteryPlaying || achievementPlaying) return;
   if (!revealTypedAnswer(scrollc)) return;
   const revealRect = revealBtn.getBoundingClientRect();

   def.classList.remove("hidden-definition");
   def.style.transform = "none";
   fitCurrentPracticeCard();

   const answerRect = def.getBoundingClientRect();
   const moveX = scrollc.classList.contains("typing-practice") ? 0 : revealRect.left + revealRect.width / 2 - (answerRect.left + answerRect.width / 2);
   const moveY = scrollc.classList.contains("typing-practice") ? 0 : revealRect.top + revealRect.height / 2 - (answerRect.top + answerRect.height / 2);
   def.style.transform = `translate(${moveX}px, ${moveY}px)`;
   revealBtn.style.display="none";
   fitCurrentPracticeCard();

       // 🎯 SESSION PROGRESS LOGIC
    if (countCurrentPracticeReveal) {
        countCurrentPracticeReveal = false;
        if (globalThis.goalLessonSession?.active) {
            recordStudyAnswer();
            return;
        }
        if (sessionGoalMode === "study") sessionProgress += 1;
        tomatoes += 1;
        lastStudiedAt = Date.now();
        rewardDogFullness("review");
        recordSetGoalActivity("study");

        saveSession();
        updateMeter();
    }
}
})

scrollcards.addEventListener("click", (e) => {
    const prevBtn=e.target.closest(".previouscard-btn");
    if (!prevBtn) return;

    moveToPreviousValidCard();
});


document.addEventListener("keydown", (e) => {
    if (masteryPlaying || achievementPlaying) return;
    if (e.target.closest?.("input, textarea, [contenteditable='true']")) return;
    if (scrollcards.classList.contains("scroll-cards")) return;

    if (scrollcards.classList.contains("quiz-mode")) {
        const choices = [...scrollcards.querySelectorAll("[data-quiz-answer]:not(:disabled)")];
        if (!choices.length) {
            if (e.code === "ArrowRight") {
                e.preventDefault();
                scrollcards.querySelector("[data-quiz-next]:not(:disabled)")?.click();
            } else if (e.code === "ArrowLeft") {
                e.preventDefault();
                scrollcards.querySelector("[data-quiz-back]:not(:disabled)")?.click();
            }
            return;
        }

        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) {
            e.preventDefault();
            const currentIndex = choices.indexOf(document.activeElement);
            let nextIndex = currentIndex;

            if (currentIndex === -1) nextIndex = e.code === "ArrowLeft" || e.code === "ArrowUp" ? choices.length - 1 : 0;
            else if (e.code === "ArrowRight") nextIndex = (currentIndex + 1) % choices.length;
            else if (e.code === "ArrowLeft") nextIndex = (currentIndex - 1 + choices.length) % choices.length;
            else if (e.code === "ArrowDown") nextIndex = (currentIndex + 2) % choices.length;
            else if (e.code === "ArrowUp") nextIndex = (currentIndex - 2 + choices.length) % choices.length;

            choices[nextIndex].focus();
            return;
        }

        if (e.code === "Space") {
            const focusedChoice = document.activeElement.closest?.("[data-quiz-answer]");
            if (focusedChoice) {
                e.preventDefault();
                focusedChoice.click();
            }
        }
        return;
    }

    if (scrollcards.classList.contains("spaced-repetition-mode")) {
        if (e.target.closest?.(".practice-settings-panel, .settings-btn, select") || document.querySelector("dialog[open]")) return;
        const direction = e.code === "ArrowLeft" ? "-1" : e.code === "ArrowRight" ? "1" : null;
        if (direction) {
            e.preventDefault();
            scrollcards.querySelector(`[data-spaced-nav="${direction}"]:not(:disabled)`)?.click();
        } else if (e.code === "Space") {
            e.preventDefault();
            scrollcards.querySelector("[data-spaced-reveal]:not([hidden])")?.click();
        }
        return;
    }

    // only allow controls in study mode
    // 👉 SPACE = reveal
    if (e.code === "Space") {
        e.preventDefault();
        document.querySelector(".reveal-btn")?.click();
    }

    // 👉 RIGHT = next
    if (e.code === "ArrowRight") {
        document.querySelector(".nextcard-btn")?.click();
    }

    // 👉 LEFT = previous
    if (e.code === "ArrowLeft") {
        document.querySelector(".previouscard-btn")?.click();
    }
});


scrollcards.addEventListener("click",(e)=>{
    const nextBtn = e.target.closest(".nextcard-btn");
   if (!nextBtn) return;

      moveToNextValidCard();
});

scrollcards.addEventListener("click", (e) => {
    const btn = e.target.closest(".mastered-btn");
    if (!btn) return;
    if (achievementPlaying) return;

    const cardId = btn.closest(".current-scroll-card")?.dataset.cardId;
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    if (card.status === "mastered") {
        const restoredIndex = masteryPlaying && cardId === masteryCardId
            ? Math.min(Math.max(masteryQueueIndex, 0), studyQueue.length)
            : Math.min(Math.max(historyIndex, 0), studyQueue.length);

        hideMasteredAnimation();
        card.status = "new";
        if (!studyQueue.includes(cardId)) studyQueue.splice(restoredIndex, 0, cardId);
        historyIndex = studyQueue.indexOf(cardId);
        saveCards();
        renderstudyCards(cardId);
        renderCards(masterFilter.value);
        return;
    }

    if (masteryPlaying) return;

    card.status = "mastered";
    btn.innerHTML = `
        <img src="images/shared/goldstar.png" class="master-scrollcardstar-img" alt="mastery star">
    `;
    btn.classList.add("active-mastered");
    btn.setAttribute("aria-label", "Mark as not mastered");
    btn.setAttribute("aria-pressed", "true");
    saveCards();

    masteryCardId = cardId;
    masteryQueueIndex = historyIndex;
    studyQueue = studyQueue.filter(id => id !== cardId);
    if (historyIndex >= studyQueue.length) {
        historyIndex = studyQueue.length - 1;
    }

    playMasteredAnimation(() => {
    if (globalThis.goalLessonSession?.active) { advanceGoalLesson({mastered:true}); return; }
    if (studyQueue.length === 0) {
        scrollcards.innerHTML = "<p>🎉 Session complete!</p>";
        if (sessionGoalMode === "study") resetMeter();
        renderCards(masterFilter.value);
        return;
    }

        const nextCardId = studyQueue[historyIndex];
        practiceHistory = practiceHistory.slice(0, practiceHistoryIndex + 1);
        practiceHistory.push(nextCardId);
        practiceHistoryIndex = practiceHistory.length - 1;
        countCurrentPracticeReveal = false;
        renderstudyCards(nextCardId);
        updateDog();
    });
    renderCards(masterFilter.value);
});

  
function moveToNextValidCard() {
    if (masteryPlaying) return;
    if (achievementPlaying) return;
    if (globalThis.goalLessonSession?.active) { advanceGoalLesson(); return; }

    while (practiceHistoryIndex + 1 < practiceHistory.length) {
        practiceHistoryIndex += 1;
        const cardId = practiceHistory[practiceHistoryIndex];
        if (!cards.some(card => card.id === cardId && matchesPracticeFilter(card))) continue;
        const queueIndex = studyQueue.indexOf(cardId);
        if (queueIndex >= 0) historyIndex = queueIndex;
        countCurrentPracticeReveal = true;
        renderstudyCards(cardId);
        updateDog();
        return;
    }

    const previousCardId = studyQueue[historyIndex];
    let i = historyIndex + 1;

    while (i < studyQueue.length) {
        const card = cards.find(c => c.id === studyQueue[i]);

        // skip deleted or invalid
        if (matchesPracticeFilter(card)) break;

        i++;
    }

    if (i < studyQueue.length) {
        historyIndex = i;
        practiceHistory.push(studyQueue[historyIndex]);
        practiceHistoryIndex = practiceHistory.length - 1;
        countCurrentPracticeReveal = true;
        renderstudyCards(studyQueue[historyIndex]);
        updateDog();
   } else {

    // Keep the selected session filter when reshuffling.
    studyQueue = shuffle(
        studyCardsInCurrentSet()
            .map(c => c.id)
    );

    // Do not immediately repeat the card shown before wrapping the queue.
    if (studyQueue.length > 1 && studyQueue[0] === previousCardId) {
        const nextDifferentIndex = studyQueue.findIndex(id => id !== previousCardId);
        [studyQueue[0], studyQueue[nextDifferentIndex]] = [studyQueue[nextDifferentIndex], studyQueue[0]];
    }

    // if everything is mastered
    if (studyQueue.length === 0) {
        showNoStudyCards();
        if (sessionGoalMode === "study") resetMeter();
        return;
    }

    // restart from beginning
    historyIndex = 0;
    practiceHistory.push(studyQueue[historyIndex]);
    practiceHistoryIndex = practiceHistory.length - 1;
    countCurrentPracticeReveal = true;
    renderstudyCards(studyQueue[historyIndex]);
    updateDog();
}
}

function moveToPreviousValidCard() {
    if (globalThis.goalLessonSession?.active) return;
    if (masteryPlaying) return;
    if (achievementPlaying) return;

    let i = practiceHistoryIndex - 1;

    while (i >= 0) {
        const card = cards.find(c => c.id === practiceHistory[i]);
        if (matchesPracticeFilter(card)) break;
        i--;
    }

    if (i >= 0) {
        practiceHistoryIndex = i;
        const cardId = practiceHistory[i];
        const queueIndex = studyQueue.indexOf(cardId);
        if (queueIndex >= 0) historyIndex = queueIndex;
        countCurrentPracticeReveal = false;
        renderstudyCards(cardId);
        subtractDog();
    }
}

function updateMeter() {
    if (currentSet) sessionProgress = SetGoals.progress(setGoals, currentSet, 10, "study").count;
    else if (sessionGoalMode === "master") sessionProgress = sessionMasteredCards.size;
    const percent = Math.min((sessionProgress / sessionGoal) * 100, 100);
    const labelEdge = `calc(${percent}% + ${2.5 - percent / 100 * 5}px)`;
    tomatoText.style.backgroundImage = `linear-gradient(to right, #F7E4AA ${labelEdge}, #DB6B5C ${labelEdge})`;

    document.getElementById("tomatoFill").style.width = percent + "%";
    document.getElementById("revealProgressTomato").style.left =
        `clamp(12px, ${percent}%, calc(100% - 12px))`;
    const meter = document.getElementById("tomatoMeter");
    meter.setAttribute("aria-valuemax", String(sessionGoal));
    meter.setAttribute("aria-valuenow", String(Math.min(sessionProgress, sessionGoal)));
    meter.setAttribute("aria-label", `Cards ${sessionGoalMode === "master" ? "mastered" : "studied"}`);
    tomatoText.title = `Goal: ${sessionGoalMode} ${sessionGoal} cards. Click to change.`;

    document.getElementById("tomatoText").textContent =
        `${sessionProgress} / ${sessionGoal}`;

    if (sessionProgress >= sessionGoal) {
        meterComplete();
    }
}

function resetMeter() {
    sessionProgress = 0;
    sessionMasteredCards.clear();
    tomatoText.style.removeProperty("background-image");

    const fill = document.getElementById("tomatoFill");
    fill.style.width = "0%";
    fill.style.removeProperty("background");
    fill.style.boxShadow = "none";
    document.getElementById("revealProgressTomato").style.left =
        "clamp(12px, 0%, calc(100% - 12px))";
    const meter = document.getElementById("tomatoMeter");
    meter.setAttribute("aria-valuemax", String(sessionGoal));
    meter.setAttribute("aria-valuenow", "0");

    document.getElementById("tomatoText").textContent =
        `0 / ${sessionGoal}`;
}

function meterComplete() {

    if (achievementPlaying || dailyGoalReached) return;
    achievementPlaying = true;
    dailyGoalReached = true;
    recordDailyGoalCompletion();

    const fill = document.getElementById("tomatoFill");

    // little completion glow
    fill.style.removeProperty("background");

    fill.style.boxShadow = "0 0 12px #ff4d4d";

    // Restart the GIF, hide the practice card, and show the celebration.
    scrollcards.classList.add("goal-card-hidden");
    ketchupMeterContainer.classList.add("hidden-meter");
    goalAchievement.hidden = false;
    playGoalCelebration();

}

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function recordDailyGoalCompletion() {
    const today = getLocalDateKey(new Date());
    // The calendar counts distinct days; feeding rewards also work in later sessions.
    if (!goalCompletionDates.includes(today)) goalCompletionDates.push(today);
    rewardDogFullness("goal");
    saveAppData();
}

function hideGoalAchievement() {
    closeDailyGoalPreview();
    resetGoalFoodReveal();
    goalAchievement.hidden = true;
    scrollcards.classList.remove("goal-card-hidden");
    achievementPlaying = false;
}

function advanceDailyPractice() {
    const inLesson = globalThis.goalLessonSession?.active;
    const inQuiz = scrollcards.classList.contains("quiz-mode");
    const inSpaced = scrollcards.classList.contains("spaced-repetition-mode");
    const next = SetGoals.nextSet(setGoals, languages, sets, cards, currentLanguage, currentSet, 10, "study");
    hideGoalAchievement();
    hideMasteredAnimation();
    if (!next) {
        globalThis.goalLessonSession?.stop();
        openStudyArea(false);
        dailyGoalReached = true;
        const unfinished = sets.some(set => languages.some(language => language.id === set.languageId) &&
            !SetGoals.progress(setGoals, set.id, 10, "study").achieved);
        const message = unfinished
            ? 'No more cards are available for your unfinished goals. Add or unmaster cards to continue.'
            : 'All daily set goals achieved across your languages! Great studying!';
        scrollcards.innerHTML = `<section class="daily-goals-complete">
            <p>${message}</p>
            <p>You can keep practicing any set individually.</p>
            <button type="button" class="choose-extra-practice-set">Choose a set to practice</button>
        </section>`;
        scrollcards.querySelector(".choose-extra-practice-set").addEventListener("click", () => {
            backbtn4.click();
            backbtn1.click();
        });
        globalThis.practiceTimer?.stop();
        return;
    }
    currentLanguage = next.languageId;
    activateSetCategories(next.id);
    // Category filters belong to the previous set; the new set starts with its own cards.
    globalThis.practiceCardFilter = sessionGoalMode === "master" ? "unmastered" : "all";
    updateAccountUsage();
    dailyGoalReached = false;
    resetMeter();
    if (inLesson) startGoalLesson();
    else if (inQuiz && hasProStudyModes()) startQuizSession({preserveSessionMode:true});
    else if (inSpaced && hasProStudyModes()) startSpacedRepetitionSession();
    else startPracticeSession();
    updateMeter();
    saveSession();
}

keepPracticingBtn.addEventListener("click", advanceDailyPractice);

returnToOptionsBtn.addEventListener("click", () => {
    hideGoalAchievement();
    resetMeter();
    backbtn4.click();
    showOptionsPage();
});

function getSpacedReviewProgress(pool, schedule, now = Date.now()) {
    let newCards = 0;
    let due = 0;
    let scheduled = 0;
    let nextDue = null;
    for (const card of pool) {
        const dueAt = Number(schedule[card.id]?.dueAt);
        if (!Number.isFinite(dueAt) || dueAt <= 0) newCards += 1;
        else if (dueAt <= now) due += 1;
        else {
            scheduled += 1;
            nextDue = nextDue === null ? dueAt : Math.min(nextDue, dueAt);
        }
    }
    return { total:pool.length, reviewed:due + scheduled, newCards, due, scheduled, nextDue };
}

function renderSpacedProgress() {
    globalThis.spacedReviewNavigation = null;
    scrollcards.innerHTML = "";
    const stats = getSpacedReviewProgress(studyCardsInCurrentSet(), spacedRepetitionSchedule);
    if (!stats.total) {
        showNoStudyCards();
        scrollcards.insertAdjacentHTML?.("beforeend", practiceSettingsMarkup(false, true));
        return;
    }
    const panel = document.createElement("section");
    panel.className = "review-progress";
    panel.setAttribute("aria-label", "Spaced repetition progress for this set");
    panel.innerHTML = `
        <div class="review-progress-counts">
            <button type="button" class="review-progress-stat" data-spaced-new aria-label="Study new cards (${stats.newCards} new)" ${stats.newCards ? "" : "disabled"}><span class="review-progress-label">New</span><img src="images/practicemodeimages/spaced%20repetition/newimage.png" alt=""><strong>${stats.newCards}</strong></button>
            <button type="button" class="review-progress-stat" aria-label="Review available cards (${stats.due} due now)" ${stats.newCards + stats.due ? "" : "disabled"}><span class="review-progress-label">Due now</span><img src="images/practicemodeimages/spaced%20repetition/duenowimage.png" alt=""><strong>${stats.due}</strong></button>
            <span><span class="review-progress-label">Scheduled</span><img src="images/practicemodeimages/spaced%20repetition/scheduledimage.png" alt=""><strong>${stats.scheduled}</strong></span>
        </div>`;
    if (stats.nextDue !== null) {
        const next = document.createElement("p");
        next.className = "review-next-due";
        next.textContent = `Next review: ${new Date(stats.nextDue).toLocaleString([], { month:"short", day:"numeric", hour:"numeric", minute:"2-digit" })}`;
        panel.appendChild(next);
    }
    panel.querySelectorAll(".review-progress-stat").forEach(button => {
        button.addEventListener("click", () => beginSpacedReview(button.hasAttribute("data-spaced-new")));
    });
    scrollcards.appendChild(panel);
    scrollcards.insertAdjacentHTML?.("beforeend", practiceSettingsMarkup(false, true));
}

function collectionEmptyMessage() {
    return cardsInCurrentSet().length === 0
        ? "No cards created yet."
        : "no matching cards found ...";
}

function renderCollectionSentence(element, sentence, terms) {
    element.textContent = "";
    const uniqueTerms = (Array.isArray(terms) ? terms : [terms])
        .map(term => String(term || "").trim())
        .filter((term, index, allTerms) => term &&
            allTerms.findIndex(candidate => candidate.toLocaleLowerCase() === term.toLocaleLowerCase()) === index)
        .sort((first, second) => second.length - first.length);
    if (!uniqueTerms.length) {
        element.textContent = sentence;
        return;
    }

    const alternatives = uniqueTerms
        .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");
    const matches = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alternatives})(?![\\p{L}\\p{N}_])`, "giu");
    let offset = 0;
    for (const match of sentence.matchAll(matches)) {
        element.append(document.createTextNode(sentence.slice(offset, match.index)));
        const emphasis = document.createElement("mark");
        emphasis.className = "tomato-sentence-match";
        emphasis.textContent = match[0];
        element.append(emphasis);
        offset = match.index + match[0].length;
    }
    element.append(document.createTextNode(sentence.slice(offset)));
}

function renderTableSentence(element, sentence, terms) {
    element.textContent = "";
    const uniqueTerms = terms
        .map(term => String(term || "").trim())
        .filter((term, index, allTerms) => term &&
            allTerms.findIndex(candidate => candidate.toLocaleLowerCase() === term.toLocaleLowerCase()) === index)
        .sort((first, second) => second.length - first.length);

    if (!uniqueTerms.length || !sentence) {
        element.textContent = sentence;
        return;
    }

    const alternatives = uniqueTerms
        .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");
    const matches = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alternatives})(?![\\p{L}\\p{N}_])`, "giu");
    let offset = 0;

    for (const match of sentence.matchAll(matches)) {
        element.append(document.createTextNode(sentence.slice(offset, match.index)));
        const highlight = document.createElement("mark");
        highlight.className = "table-sentence-match";
        highlight.textContent = match[0];
        element.append(highlight);
        offset = match.index + match[0].length;
    }
    element.append(document.createTextNode(sentence.slice(offset)));
}

function renderCards(filterCategory="all", { preserveTableScroll = false } = {}){
    globalThis.collectionMasterFilter?.sync();
    if (!currentLanguage) return;
    const selectedFilters = globalThis.collectionMasterFilter?.values() || [filterCategory];
    const previousTableWrap = preserveTableScroll && collectionView === "table"
        ? notesContainer.querySelector(".collection-table-wrap") : null;
    const tableScroll = previousTableWrap ? {
        top: previousTableWrap.scrollTop,
        left: previousTableWrap.scrollLeft,
        containerTop: notesContainer.scrollTop,
        containerLeft: notesContainer.scrollLeft
    } : null;
    const normalizeSearchText = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const searchValue = normalizeSearchText(searchBar.value.trim());
    searchBar.placeholder = collectionView === "calendar" ? "Search date:" : "";
    notesContainer.innerHTML="";
    notesContainer.classList.toggle("table-view", collectionView === "table");
    notesContainer.classList.toggle("calendar-view", collectionView === "calendar");

    if (collectionView === "calendar") {
        renderCollectionCalendar();
        return;
    }

    const matchingCards = cards.filter((card) => {
        const isInSelectedPlace =
            card.languageId === currentLanguage &&
            card.setId === currentSet &&
            !card.hidden;

        const matchesCategory = selectedFilters.every(filter =>
            filter === "all" ||
            (filter === "mastered"
                ? card.status === "mastered"
                : filter === "unmastered"
                    ? card.status !== "mastered"
                    : categoryList(card.category).includes(filter)));

        const matchesSearch =
            normalizeSearchText(card.word).includes(searchValue) ||
            normalizeSearchText(card.definition).includes(searchValue) ||
            normalizeSearchText(card.pronunciation).includes(searchValue);

        return isInSelectedPlace && matchesCategory && matchesSearch;
    });

    if (collectionView === "table") {
        renderCardsTable(matchingCards);
        if (tableScroll) {
            const tableWrap = notesContainer.querySelector(".collection-table-wrap");
            tableWrap.scrollTop = tableScroll.top;
            tableWrap.scrollLeft = tableScroll.left;
            notesContainer.scrollTop = tableScroll.containerTop;
            notesContainer.scrollLeft = tableScroll.containerLeft;
        }
        return;
    }

    if (matchingCards.length === 0) {
        notesContainer.innerHTML = `<p class="no-matching-cards">${collectionEmptyMessage()}</p>`;
        return;
    }

    matchingCards.sort((first, second) => Number(highlightedCollectionCardIds.has(second.id))
        - Number(highlightedCollectionCardIds.has(first.id)));
    matchingCards.forEach((card) => {
         const cardElement=document.createElement("div");
         cardElement.className ="note-card-details";
         cardElement.dataset.id=card.id;
         const newlyCreated = highlightedCollectionCardIds.has(card.id);
         cardElement.classList.toggle("newly-created-card", newlyCreated);
         cardElement.innerHTML=`
          <button type="button" class="note-card-flip" aria-pressed="false">
            <span class="note-card-face note-card-front">
              <span class="note-card-text">
                <span class="note-card-word"></span>
                <span class="note-card-definition"></span>
              </span>
            </span>
            <span class="note-card-face note-card-back" aria-hidden="true">
              <span class="note-card-text"><span class="note-card-sentence"></span></span>
            </span>
          </button>
         <button class="master-toggle-btn ${card.status === "mastered" ? "active-mastered" : ""}">
         <img src="${card.status === "mastered" ? "images/shared/goldstar.png" : "images/shared/pinkstar.png"}" class="master-star-img" alt="mastery star">
        </button>
           <button type="button" class="delete-btn">
           <img src="images/collectionpage%20images/deleteleaf.png" id="deletethiscard" alt="tomatostem">
           </button>
           <div class="tomato-category-dropdown">
             <button type="button" class="filter-select" aria-haspopup="menu" aria-expanded="false"></button>
             <div class="tomato-category-menu" role="menu" aria-label="Category" hidden></div>
           </div>
             `;

           const flipButton = cardElement.querySelector(".note-card-flip");
           const front = cardElement.querySelector(".note-card-front");
           const back = cardElement.querySelector(".note-card-back");
           const sentence = card.sentence || "No sentence added yet.";
           cardElement.querySelector(".note-card-word").textContent = card.word;
           cardElement.querySelector(".note-card-definition").textContent = card.definition;
           renderCollectionSentence(
               cardElement.querySelector(".note-card-sentence"),
               sentence,
               card.sentence ? [card.word, card.definition] : []
           );
           flipButton.setAttribute("aria-label", `${newlyCreated ? "Newly created card. " : ""}${card.word}: ${card.definition}. Show sentence`);
           flipButton.addEventListener("click", () => {
               const flipped = flipButton.classList.toggle("is-flipped");
               flipButton.setAttribute("aria-pressed", String(flipped));
               front.setAttribute("aria-hidden", String(flipped));
               back.setAttribute("aria-hidden", String(!flipped));
               flipButton.setAttribute("aria-label", flipped
                   ? `${sentence} Show word and definition`
                   : `${card.word}: ${card.definition}. Show sentence`);
           });
        
           const select=cardElement.querySelector(".filter-select");
           const dropdown = cardElement.querySelector(".tomato-category-dropdown");
           const menu = cardElement.querySelector(".tomato-category-menu");
           renderCategoryBadges(select, card.category);
           select.setAttribute("aria-label", `Change category for ${card.word}`);
           let categoryChanged = false;
           const closeMenu = () => {
               menu.hidden = true;
               select.setAttribute("aria-expanded", "false");
               if (categoryChanged && masterFilter.value !== "all") {
                   categoryChanged = false;
                   renderCards(masterFilter.value);
               }
           };
           [...new Set([...categories, ...categoryList(card.category), ""])].forEach(category => {
               const option = document.createElement("button");
               option.type = "button";
               option.textContent = category;
               if (!category) option.setAttribute("aria-label", "Clear category");
               option.dataset.category = category;
               option.style.setProperty("--category-bg", getCategoryColor(category));
               option.setAttribute("role", "menuitemcheckbox");
               option.setAttribute("aria-checked", String(categoryList(card.category).includes(category)));
               option.addEventListener("click", () => {
                   const result = toggleCategoryValue(card.category, category);
                   if (result.error) { showLimitMessage(result.error); return; }
                   card.category = result.value;
                   renderCategoryBadges(select, card.category);
                   fitCollectionCard(cardElement);
                   menu.querySelectorAll("button").forEach(item => item.setAttribute("aria-checked", String(categoryList(card.category).includes(item.dataset.category))));
                   categoryChanged = true;
                   saveCards();
               });
               menu.appendChild(option);
           });
           const openMenu = () => {
               prioritizeSelectedCategories(menu, card.category);
               menu.hidden = false;
               select.setAttribute("aria-expanded", "true");
               (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button'))?.focus();
           };
           select.addEventListener("click", () => {
               if (menu.hidden) openMenu();
               else closeMenu();
           });
           dropdown.addEventListener("focusout", event => {
               if (!dropdown.contains(event.relatedTarget)) closeMenu();
           });
           dropdown.addEventListener("keydown", event => {
               if (event.key === "Escape") {
                   closeMenu();
                   select.focus();
                   event.preventDefault();
               } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
                   event.preventDefault();
                   if (menu.hidden) { openMenu(); return; }
                   const options = [...menu.querySelectorAll("button")];
                   const index = options.indexOf(document.activeElement);
                   const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1
                       : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
                   options[next].focus();
               }
           });
             notesContainer.appendChild(cardElement);
             fitCollectionCard(cardElement);
        });

}

let collectionCalendarSearchDate = null;

function searchCollectionDate(value) {
    collectionCalendarSearchDate = null;
    const text = value.trim();
    const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/)
        || text.match(/^(\d{2})(\d{2})(\d{2}|\d{4})$/);
    const namedMatch = text.match(/^([a-z]+)\s+(\d{1,2})(?:,\s*|\s+)(\d{2}|\d{4})$/i);
    const dayFirstMatch = text.match(/^(\d{1,2})\s+([a-z]+)(?:,\s*|\s+)(\d{2}|\d{4})$/i);
    const yearText = (match || namedMatch || dayFirstMatch)?.[3];
    if (!yearText) return false;
    const year = yearText.length === 2 ? 2000 + Number(yearText) : Number(yearText);
    const candidates = [];
    if (match) {
        // Preserve month-first searches when both date orders are valid.
        candidates.push([Number(match[1]), Number(match[2])], [Number(match[2]), Number(match[1])]);
    } else {
        const monthName = namedMatch ? namedMatch[1] : dayFirstMatch[2];
        const month = collectionMonths.findIndex(([name]) => name.toLowerCase() === monthName.toLowerCase()) + 1;
        candidates.push([month, Number(namedMatch ? namedMatch[2] : dayFirstMatch[1])]);
    }
    for (const [month, day] of candidates) {
        const date = new Date(year, month - 1, day);
        if (year < 2026 || year > 9999 || date.getFullYear() !== year
            || date.getMonth() !== month - 1 || date.getDate() !== day) continue;
        collectionCalendarMonth = month - 1;
        collectionCalendarYear = year;
        collectionCalendarShowingMonths = false;
        collectionCalendarSearchDate = getLocalDateKey(date);
        return true;
    }
    return false;
}

const collectionMonths = [
    ["January", "images/artwork/January.png"],
    ["February", "images/artwork/Feburary.png"],
    ["March", "images/artwork/March.png"],
    ["April", "images/artwork/April.png"],
    ["May", "images/artwork/May.png"],
    ["June", "images/artwork/June.png"],
    ["July", "images/artwork/July.png"],
    ["August", "images/artwork/August.png"],
    ["September", "images/artwork/September.png"],
    ["October", "images/artwork/October.png"],
    ["November", "images/artwork/November.png"],
    ["December", "images/artwork/December.png"]
];

function renderCollectionMonthPicker() {
    const year = collectionCalendarYear;
    const today = new Date();
    const lastYear = Math.max(today.getFullYear() + 10, year);
    const availableYears = Array.from({ length:lastYear - 2026 + 1 }, (_, index) => 2026 + index);
    notesContainer.innerHTML = `
        <section class="collection-hotdog-months" aria-label="Choose a calendar month">
            <div class="collection-hotdog-box">
                <div class="collection-hotdog-rack">
                    <div class="collection-hotdog-group">
                    ${collectionMonths.map(([month], index) => {
                        const row = Math.floor(index / 4);
                        const column = index % 4;
                        const left = [23.3, 16.4, 10.8][row] + column * 17.7;
                        const top = [9.6, 21.8, 34.2][row];
                        const lift = [40, 62, 84][row];
                        const currentMonth = year === today.getFullYear() && index === today.getMonth();
                        return `<button type="button" class="collection-hotdog-month" data-calendar-month="${index}"${currentMonth ? ' aria-current="date"' : ""} style="--hotdog-left:${left}%;--hotdog-top:${top}%;--hotdog-layer:${row + 1};--hotdog-lift:-${lift}%" aria-label="View ${month} ${year}" title="${month}">
                            <img src="images/collectionpage%20images/calendar%20section/realmonthhotdog.png" alt="" draggable="false">
                            <span class="collection-hotdog-month-name" aria-hidden="true">${month}</span>
                        </button>`;
                    }).join("")}
                    </div>
                </div>
                <img class="collection-hotdog-box-front" src="images/collectionpage%20images/calendar%20section/hotdogbox.png" alt="" draggable="false">
                <div class="collection-hotdog-box-label">
                    <img src="images/collectionpage%20images/calendar%20section/hotdogboxlabel.png" alt="" draggable="false">
                    <select class="collection-calendar-year-select collection-hotdog-year" aria-label="Choose calendar year">
                        ${availableYears.map(value => `<option value="${value}"${value === year ? " selected" : ""}>${value}</option>`).join("")}
                    </select>
                </div>
            </div>
        </section>`;
}

function renderCollectionCalendar() {
    const today = new Date();
    collectionCalendarMonth ??= today.getMonth();
    collectionCalendarYear ??= today.getFullYear();
    if (collectionCalendarShowingMonths) {
        renderCollectionMonthPicker();
        return;
    }
    const year = collectionCalendarYear;

    const monthIndex = collectionCalendarMonth;
    const monthName = collectionMonths[monthIndex][0];
    const firstWeekday = new Date(year, monthIndex, 1).getDay();
    const numberOfDays = new Date(year, monthIndex + 1, 0).getDate();
    const numberOfWeeks = Math.ceil((firstWeekday + numberOfDays) / 7);
    const blankDays = Array.from({ length: firstWeekday }, () => "<span class=\"collection-calendar-blank\" aria-hidden=\"true\"></span>").join("");
    const dayNumbers = Array.from({ length: numberOfDays }, (_, index) => {
        const day = index + 1;
        const dateKey = getLocalDateKey(new Date(year, monthIndex, day));
        const goalWasReached = goalCompletionDates.includes(dateKey);
        const searchMatch = collectionCalendarSearchDate === dateKey
            ? ' data-date-search-match="true" aria-current="date"' : "";

        if (goalWasReached) {
            return `
                <span class="collection-calendar-day earned-tomato"${searchMatch} aria-label="${monthName} ${day}: daily goal achieved" title="Daily goal achieved">
                    <img src="images/optionspage/tomato.PNG" alt="">
                    <span class="visually-hidden">${day}</span>
                </span>
            `;
        }

        return `<span class="collection-calendar-day"${searchMatch}>${day}</span>`;
    }).join("");

    notesContainer.innerHTML = `
        <section class="collection-calendar-detail" aria-labelledby="selectedCollectionMonth">
            <button type="button" class="collection-calendar-back" data-calendar-months>All months</button>
            <div class="collection-calendar-art">
                <img src="images/collectionpage%20images/calendar%20section/breadsleeping.png" alt="">
                <h2 id="selectedCollectionMonth" class="collection-calendar-month-title" tabindex="-1" aria-live="polite">${monthName} ${year}</h2>
                <button class="collection-calendar-nav collection-calendar-prev" type="button" data-calendar-step="-1" aria-label="Previous month"><img src="images/collectionpage%20images/calendar%20section/leftcalendarbutton.png" alt=""></button>
                <div class="collection-calendar-weekdays">
                    ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => `<span aria-label="${day}" title="${day}">${day[0]}</span>`).join("")}
                </div>
                <button class="collection-calendar-nav collection-calendar-next" type="button" data-calendar-step="1" aria-label="Next month"><img src="images/collectionpage%20images/calendar%20section/rightcalendarbutton.png" alt=""></button>
                <div class="collection-calendar-days" style="--calendar-weeks:${numberOfWeeks}">
                    ${blankDays}${dayNumbers}
                </div>
            </div>
        </section>
    `;
}

notesContainer.addEventListener("click", (event) => {
    const monthButton = event.target.closest("[data-calendar-month]");
    if (monthButton) {
        const month = Number(monthButton.dataset.calendarMonth);
        if (!Number.isInteger(month) || month < 0 || month > 11) return;
        collectionCalendarMonth = month;
        collectionCalendarShowingMonths = false;
        renderCollectionCalendar();
        notesContainer.querySelector("#selectedCollectionMonth")?.focus({ preventScroll:true });
        return;
    }
    if (event.target.closest("[data-calendar-months]")) {
        collectionCalendarShowingMonths = true;
        renderCollectionCalendar();
        notesContainer.querySelector(`[data-calendar-month="${collectionCalendarMonth}"]`)?.focus({ preventScroll:true });
        return;
    }
    const button = event.target.closest("[data-calendar-step]");
    if (!button) return;
    const step = Number(button.dataset.calendarStep);
    const nextMonth = new Date(collectionCalendarYear, collectionCalendarMonth + step, 1);
    if (nextMonth.getFullYear() < 2026) return;
    collectionCalendarMonth = nextMonth.getMonth();
    collectionCalendarYear = nextMonth.getFullYear();
    renderCollectionCalendar();
    notesContainer.querySelector(`[data-calendar-step="${step}"]`)?.focus({ preventScroll: true });
});

notesContainer.addEventListener("change", (event) => {
    if (!event.target.matches(".collection-hotdog-year")) return;
    const value = Number(event.target.value);
    if (!Number.isInteger(value)) return;
    if (value < 2026 || value > 9999) return;
    collectionCalendarYear = value;
    renderCollectionCalendar();
    notesContainer.querySelector(".collection-hotdog-year")?.focus({ preventScroll: true });
});

const expandedSentenceCards = new Set();

function renderCardsTable(matchingCards) {
    const toolbar = document.createElement("div");
    toolbar.className = "collection-table-toolbar";

    const columnOptions = document.createElement("div");
    const columnOptionsTitle = document.createElement("span");
    columnOptions.className = "table-column-options";
    columnOptionsTitle.className = "table-column-options-title";
    columnOptionsTitle.textContent = "Columns:";
    columnOptions.appendChild(columnOptionsTitle);

    function addColumnOption(labelText, checked, onChange) {
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = checked;
        checkbox.addEventListener("change", () => onChange(checkbox.checked));
        label.append(checkbox, document.createTextNode(labelText));
        columnOptions.appendChild(label);
    }

    addColumnOption("Pronunciation", showTablePronunciationColumn, (checked) => {
        showTablePronunciationColumn = checked;
        saveCards();
        renderCards(masterFilter.value);
    });

    addColumnOption("Category", showTablePropertyColumn, (checked) => {
        showTablePropertyColumn = checked;
        saveCards();
        renderCards(masterFilter.value);
    });

    addColumnOption("Sentence", showTableSentenceRows, (checked) => {
        showTableSentenceRows = checked;
        saveCards();
        renderCards(masterFilter.value);
    });

    const deleteSelectedBtn = document.createElement("button");
    deleteSelectedBtn.type = "button";
    deleteSelectedBtn.className = "delete-selected-btn";
    deleteSelectedBtn.textContent = "Delete selected";
    deleteSelectedBtn.disabled = true;
    toolbar.append(columnOptions, deleteSelectedBtn);

    const tableWrap = document.createElement("div");
    tableWrap.className = "collection-table-wrap";

    const table = document.createElement("table");
    table.className = "collection-table";
    const optionalColumnCount = Number(showTablePronunciationColumn) + Number(showTablePropertyColumn);
    table.classList.add(`table-optional-columns-${optionalColumnCount}`);

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    const selectHeader = document.createElement("th");
    const selectHeaderLabel = document.createElement("label");
    const selectAll = document.createElement("input");

    selectAll.type = "checkbox";
    selectAll.className = "select-all-cards";
    selectAll.disabled = matchingCards.length === 0;
    selectAll.setAttribute("aria-label", "Select all visible cards");
    selectHeaderLabel.appendChild(selectAll);
    selectHeader.appendChild(selectHeaderLabel);
    selectHeader.className = "table-select-column";
    headerRow.appendChild(selectHeader);

    const tableHeadings = [
        { label: "", className: "table-master-column" },
        { label: "Word", className: "table-word-column" },
        { label: "Definition", className: "table-definition-column" }
    ];

    if (showTablePronunciationColumn) {
        tableHeadings.push({ label: "Pronunciation", className: "table-pronunciation-column" });
    }

    if (showTablePropertyColumn) {
        tableHeadings.push({ label: "Category", className: "table-property-column" });
    }

    tableHeadings.forEach(({ label, className }) => {
        const th = document.createElement("th");
        th.textContent = label;
        th.className = className;
        if (!label) th.setAttribute("aria-label", "Mastered");
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    if (matchingCards.length === 0) {
        const emptyRow = document.createElement("tr");
        const emptyCell = document.createElement("td");
        const emptyMessage = document.createElement("p");
        emptyCell.colSpan = 4 + optionalColumnCount;
        emptyCell.className = "table-empty-cell";
        emptyMessage.className = "table-empty-message";
        emptyMessage.textContent = collectionEmptyMessage();
        emptyCell.appendChild(emptyMessage);
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
    }

    matchingCards.forEach((card, cardIndex) => {
        const row = document.createElement("tr");
        row.dataset.id = card.id;
        row.className = cardIndex % 2 === 0 ? "table-card-odd" : "table-card-even";

        const sentenceRow = document.createElement("tr");
        sentenceRow.className = `table-sentence-row ${row.className}`;
        sentenceRow.id = `table-sentence-${cardIndex}`;
        sentenceRow.hidden = !showTableSentenceRows || !expandedSentenceCards.has(card.id);
        const sentenceCell = document.createElement("td");
        sentenceCell.colSpan = 4 + optionalColumnCount;
        const sentenceText = document.createElement("div");
        sentenceText.className = "table-sentence-edit";
        sentenceText.contentEditable = "true";
        sentenceText.spellcheck = true;
        sentenceText.setAttribute("role", "textbox");
        sentenceText.setAttribute("aria-multiline", "false");
        sentenceText.dataset.placeholder = "Add a sentence...";
        sentenceText.setAttribute("aria-label", `Edit sentence for ${card.word}`);
        const refreshSentence = () => {
            renderTableSentence(sentenceText, card.sentence || "", [card.word, card.definition]);
            sentenceText.setAttribute("aria-label", `Edit sentence for ${card.word}`);
        };
        refreshSentence();
        const beginSentenceEdit = () => {
            if (sentenceText.classList.contains("is-editing")) return;
            sentenceText.textContent = card.sentence || "";
            sentenceText.classList.add("is-editing");
        };
        sentenceText.addEventListener("pointerdown", beginSentenceEdit);
        sentenceText.addEventListener("focus", beginSentenceEdit);
        sentenceText.addEventListener("blur", () => {
            card.sentence = sentenceText.textContent.replace(/[\r\n]+/g, " ").trim();
            sentenceText.classList.remove("is-editing");
            refreshSentence();
            saveCards();
        });
        sentenceText.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                sentenceText.blur();
            }
        });
        sentenceCell.appendChild(sentenceText);
        sentenceRow.appendChild(sentenceCell);

        const sentenceToggle = document.createElement("button");
        sentenceToggle.type = "button";
        sentenceToggle.className = "table-sentence-toggle";
        sentenceToggle.textContent = "▶";
        sentenceToggle.setAttribute("aria-controls", sentenceRow.id);
        const updateSentenceToggle = () => {
            sentenceToggle.setAttribute("aria-expanded", String(!sentenceRow.hidden));
            sentenceToggle.setAttribute("aria-label", `${sentenceRow.hidden ? "Show" : "Hide"} sentence for ${card.word}`);
        };
        updateSentenceToggle();
        sentenceToggle.addEventListener("click", () => {
            sentenceRow.hidden = !sentenceRow.hidden;
            if (sentenceRow.hidden) expandedSentenceCards.delete(card.id);
            else expandedSentenceCards.add(card.id);
            updateSentenceToggle();
        });

        const selectCell = document.createElement("td");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "table-card-select";
        checkbox.dataset.cardId = card.id;
        checkbox.setAttribute("aria-label", `Select ${card.word}`);
        selectCell.appendChild(checkbox);
        selectCell.className = "table-select-column";
        row.appendChild(selectCell);

        const masteredCell = document.createElement("td");
        const starButton = document.createElement("button");
        const star = document.createElement("img");
        const isMastered = card.status === "mastered";
        starButton.type = "button";
        starButton.className = "table-master-toggle";
        starButton.setAttribute(
            "aria-label",
            isMastered ? `Mark ${card.word} as not mastered` : `Mark ${card.word} as mastered`
        );
        star.src = isMastered ? "images/shared/goldstar.png" : "images/shared/pinkstar.png";
        star.alt = isMastered ? "mastered" : "not mastered";
        star.className = "table-master-star";
        starButton.appendChild(star);
        masteredCell.appendChild(starButton);
        masteredCell.className = "table-master-column";
        row.appendChild(masteredCell);

        starButton.addEventListener("click", () => {
            card.status = card.status === "mastered" ? "new" : "mastered";
            saveCards();
            renderCards(masterFilter.value, { preserveTableScroll: true });
        });

        const editableFields = ["word", "definition"];
        if (showTablePronunciationColumn) editableFields.push("pronunciation");

        editableFields.forEach((field) => {
            const cell = document.createElement("td");
            const input = document.createElement("input");

            input.type = "text";
            input.className = "table-card-edit";
            input.value = card[field] || "";
            input.setAttribute("aria-label", `Edit ${field} for ${card.word}`);

            input.addEventListener("change", () => {
                const updatedValue = input.value.trim();

                if (!updatedValue && field !== "pronunciation") {
                    input.value = card[field] || "";
                    return;
                }

                card[field] = updatedValue;
                if (field === "word" || field === "definition") {
                    refreshSentence();
                }
                if (field === "word") {
                    updateSentenceToggle();
                }
                saveCards();
            });

            input.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    input.blur();
                }
            });

            if (field === "word" && showTableSentenceRows) {
                const wordContent = document.createElement("div");
                wordContent.className = "table-word-content";
                wordContent.append(sentenceToggle, input);
                cell.appendChild(wordContent);
            } else {
                cell.appendChild(input);
            }
            cell.className = `table-${field}-cell`;
            row.appendChild(cell);
        });

        if (showTablePropertyColumn) {
        const propertyCell = document.createElement("td");
        const propertyDropdown = document.createElement("div");
        const propertyButton = document.createElement("button");
        const propertyMenu = document.createElement("div");

        propertyDropdown.className = "table-property-dropdown";
        propertyButton.type = "button";
        propertyButton.className = "table-property-select";
        renderCategoryBadges(propertyButton, card.category);
        propertyButton.setAttribute("aria-label", `Edit category for ${card.word}`);
        propertyButton.setAttribute("aria-haspopup", "listbox");
        propertyButton.setAttribute("aria-expanded", "false");
        propertyMenu.className = "table-property-options";
        propertyMenu.setAttribute("role", "listbox");
        propertyMenu.setAttribute("aria-multiselectable", "true");
        propertyMenu.hidden = true;
        let categoryChanged = false;
        const closePropertyMenu = () => {
            propertyMenu.hidden = true;
            propertyButton.setAttribute("aria-expanded", "false");
            if (categoryChanged && masterFilter.value !== "all") {
                categoryChanged = false;
                renderCards(masterFilter.value, { preserveTableScroll: true });
            }
        };

        [...new Set([...categories, ...categoryList(card.category), ""])].forEach((property) => {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "table-property-option";
            option.textContent = property;
            if (!property) option.setAttribute("aria-label", "Clear category");
            option.dataset.category = property;
            option.style.setProperty("--category-bg", getCategoryColor(property));
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", String(categoryList(card.category).includes(property)));

            option.addEventListener("click", () => {
                const result = toggleCategoryValue(card.category, property);
                if (result.error) { showLimitMessage(result.error); return; }
                card.category = result.value;
                renderCategoryBadges(propertyButton, card.category);
                propertyMenu.querySelectorAll("button").forEach(item => item.setAttribute("aria-selected", String(categoryList(card.category).includes(item.dataset.category))));
                categoryChanged = true;
                saveCards();
            });

            propertyMenu.appendChild(option);
        });

        propertyButton.addEventListener("click", () => {
            const willOpen = propertyMenu.hidden;
            if (!willOpen) {
                closePropertyMenu();
                return;
            }

            table.querySelectorAll(".table-property-options").forEach((menu) => {
                menu.hidden = true;
                menu.previousElementSibling?.setAttribute("aria-expanded", "false");
            });

            if (willOpen) prioritizeSelectedCategories(propertyMenu, card.category);
            propertyMenu.hidden = !willOpen;
            propertyButton.setAttribute("aria-expanded", String(willOpen));
        });

        propertyDropdown.addEventListener("focusout", (event) => {
            if (!propertyDropdown.contains(event.relatedTarget)) {
                closePropertyMenu();
            }
        });
        propertyDropdown.addEventListener("keydown", event => {
            if (event.key === "Escape" && !propertyMenu.hidden) {
                event.preventDefault();
                propertyButton.focus();
                closePropertyMenu();
            }
        });

        propertyDropdown.append(propertyButton, propertyMenu);
        propertyCell.appendChild(propertyDropdown);
        propertyCell.className = "table-property-column";
        row.appendChild(propertyCell);
        }

        tbody.appendChild(row);
        tbody.appendChild(sentenceRow);
    });

    table.appendChild(tbody);
    tableWrap.appendChild(table);
    notesContainer.append(toolbar, tableWrap);

    const rowCheckboxes = [...tbody.querySelectorAll(".table-card-select")];

    function updateTableSelection() {
        const selectedCount = rowCheckboxes.filter((checkbox) => checkbox.checked).length;
        selectAll.checked = selectedCount === rowCheckboxes.length;
        selectAll.indeterminate = selectedCount > 0 && selectedCount < rowCheckboxes.length;
        deleteSelectedBtn.disabled = selectedCount === 0;
    }

    selectAll.addEventListener("change", () => {
        rowCheckboxes.forEach((checkbox) => {
            checkbox.checked = selectAll.checked;
        });
        updateTableSelection();
    });

    rowCheckboxes.forEach((checkbox) => {
        checkbox.addEventListener("change", updateTableSelection);
    });

    deleteSelectedBtn.addEventListener("click", () => {
        const selectedIds = rowCheckboxes
            .filter((checkbox) => checkbox.checked)
            .map((checkbox) => checkbox.dataset.cardId);

        if (selectedIds.length === 0) return;

        deleteTarget.type = "cards";
        deleteTarget.id = selectedIds;
        showDeletePopup();
    });
}


let draggedCardId = null;

searchBar.addEventListener("input",()=>{
    if (collectionView === "calendar") searchCollectionDate(searchBar.value);
    renderCards(masterFilter.value);
});

masterFilter.addEventListener("change",()=>{
    saveAppData();
    renderCards(masterFilter.value);
});

renderCards(masterFilter.value);


let deleteTarget = {
    type: null,
    id: null
};

let highlightedDeleteBtn = null;

function clearDeleteHighlight() {
    highlightedDeleteBtn?.classList.remove("pending-delete");
    highlightedDeleteBtn = null;
}

notesContainer.addEventListener("click",function(e){
    const deleteBtn = e.target.closest(".delete-btn");
    if(!deleteBtn) return;
    const cardElement= deleteBtn.closest(".note-card-details");
    clearDeleteHighlight();
    highlightedDeleteBtn = deleteBtn;
    highlightedDeleteBtn.classList.add("pending-delete");
    deleteTarget.type="card";

    deleteTarget.id = cardElement.dataset.id;
    showDeletePopup();
});

cancelDeleteBtn.addEventListener("click", () => {

    deletePopup.classList.add("popup-hidden");
    clearDeleteHighlight();
    
    deleteTarget.id = null;
    deleteTarget.type= null;
});

confirmDeleteBtn.addEventListener("click", () => {
    if (deleteTarget.type === "category") {
        const name = deleteTarget.id;
        deleteTarget.type = null;
        deleteTarget.id = null;
        deletePopup.classList.add("popup-hidden");
        clearDeleteHighlight();
        deleteCategory(name);
        categoryButtonsContainer.querySelector(".category-btn")?.focus();
        return;
    }
    if(deleteTarget.type=== "card"){
             cards = cards.filter(card => String(card.id) !== String(deleteTarget.id));
             renderCards(masterFilter.value);
    }
    else if (deleteTarget.type === "cards") {
        const selectedIds = new Set(deleteTarget.id.map(String));
        cards = cards.filter(card => !selectedIds.has(String(card.id)));
        renderCards(masterFilter.value);
    }
    //DELETE SET
    else if (deleteTarget.type === "set") {

        sets = sets.filter(set => set.id !== deleteTarget.id);
        cards = cards.filter(card => card.setId !== deleteTarget.id);

        if (currentSet === deleteTarget.id) {
            currentSet = null;
        }

        renderSets();
    }
    else if(deleteTarget.type === "language"){

             // remove language
    const deletedSetIds = new Set(
        sets.filter(set => set.languageId === deleteTarget.id).map(set => set.id)
    );
    languages = languages.filter(lang => lang.id !== deleteTarget.id);
    sets = sets.filter(set => set.languageId !== deleteTarget.id);

    // remove all cards in that language
    cards = cards.filter(card =>
        card.languageId !== deleteTarget.id && !deletedSetIds.has(card.setId)
    );

    // reset selected language if deleted
    if(currentLanguage === deleteTarget.id){
        currentLanguage = null;
        currentSet = null;
    }

    // update language buttons
    renderlanguagebtns();

    // update cards
    renderCards(masterFilter.value);

    }
     deletePopup.classList.add("popup-hidden");
    clearDeleteHighlight();
    deleteTarget.type = null;
    deleteTarget.id = null;
    saveCards();
});

notesContainer.addEventListener("click", (e) => {
    const starBtn = e.target.closest(".master-toggle-btn");
    if (!starBtn) return;
        console.log("star clicked");

    const cardElement = starBtn.closest(".note-card-details");
    const id = cardElement.dataset.id;

    const card = cards.find(c => c.id === id);
    if (!card) return;

 // TOGGLE STATUS
    if (card.status === "mastered") {
        card.status = "new";

        // update button visually
        starBtn.innerHTML = `
<img
src="images/shared/pinkstar.png"
class="master-star-img"
alt="mastery star">
`;
        starBtn.classList.remove("active-mastered");

    } else {
        card.status = "mastered";

        // update button visually
                starBtn.innerHTML = `
<img
src="images/shared/goldstar.png"
class="master-star-img"
alt="mastery star">
`;
        starBtn.classList.add("active-mastered");
    }

    saveCards();

    // animation restart
    starBtn.classList.remove("stamp");
    void starBtn.offsetWidth;
    starBtn.classList.add("stamp");

});


function saveCards(){
    const mastered = new Set(cards.filter(card => card.status === "mastered").map(card => card.id));
    for (const card of cards) {
        if (mastered.has(card.id) && !previousMasteredCards.has(card.id)) {
            recordSetGoalActivity("master", card);
            rewardDogFullness("master");
        }
        if (!mastered.has(card.id) && previousMasteredCards.has(card.id)) recordSetGoalActivity("unmaster", card);
    }
    for (const id of mastered) {
        if (!previousMasteredCards.has(id)) sessionMasteredCards.add(id);
    }
    for (const id of sessionMasteredCards) {
        if (!mastered.has(id)) sessionMasteredCards.delete(id);
    }
    previousMasteredCards = mastered;
    if (sessionGoalMode === "master") {
        clearTimeout(masteryGoalUpdateTimer);
        // Let the star animation finish before showing the goal celebration.
        const refresh = () => {
            if (masteryPlaying) masteryGoalUpdateTimer = setTimeout(refresh, 100);
            else updateMeter();
        };
        masteryGoalUpdateTimer = setTimeout(refresh, 0);
    }
    return saveAppData();

};

function renderVendingSnackProgress() {
    document.querySelectorAll(".vending-product").forEach(product => {
        const name = product.dataset.name;
        const count = product.querySelector(".snack-progress-count");
        const quantity = snackChallenges.inventory[name] || 0;
        if (count) count.textContent = String(quantity);
        const discovered = snackChallenges.discovered[name] === true;
        product.dataset.rewardLabel = discovered ? name : "";
        product.classList.toggle("snack-ready", quantity > 0);
        product.classList.toggle("snack-discovered", discovered);
        product.dataset.quantity = String(quantity);
        product.setAttribute("aria-label", discovered
            ? `${name}: ${quantity} available. View reward details`
            : "Mystery food. Earn a daily-goal gift to reveal it");
        product.querySelector("img").alt = discovered ? name : "Mystery food silhouette";
    });
}

let dogEatingAnimation = null;
let dogEatingReplay = 0;

function playDogEating() {
    const finish = () => {
        dogEatingAnimation?.remove();
        dogEatingAnimation = null;
        renderDogFullness();
        if (!vendingMachinePanel.hidden || !startButton.hidden) {
            renderDogHungerMood(DogFullness.level(dogFullness), true);
        }
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
    }

    const image = document.createElement("img");
    image.className = "dog-eating-head";
    image.alt = "";
    image.hidden = true;
    dogEatingAnimation = image;
    const loadTimer = setTimeout(finish, 10000);
    image.addEventListener("load", () => {
        clearTimeout(loadTimer);
        image.hidden = false;
        // The GIF has 22 frames at 150 ms each and no playback-ended event.
        setTimeout(finish, 3300);
    }, {once:true});
    image.addEventListener("error", () => {
        clearTimeout(loadTimer);
        finish();
    }, {once:true});
    dogphoto.appendChild(image);
    image.src = `images/shared/dogeating.gif?replay=${++dogEatingReplay}`;
}

function feedDogSnack(name) {
    if (vendingMachinePanel.hidden || dogEatingAnimation) return false;
    if (!SnackChallenges.consume(snackChallenges, name)) return false;
    rewardDogFullness("snack");
    playDogEating();
    const full = DogFullness.level(dogFullness) === 100;
    document.getElementById("snackReaction").textContent = full
        ? `${name} shared. Full tummy!`
        : `${name} shared. Your dog has room for more tomatoes!`;
    renderVendingSnackProgress();
    saveAppData();
    return true;
}

function openSnackDetails(product) {
    if (vendingMachinePanel.hidden || !product || product.hidden) return;
    renderVendingSnackProgress();
    const food = SnackChallenges.definitions.find(item => item.name === product.dataset.name);
    if (!food) return;
    const dialog = document.getElementById("snackDetails");
    dialog.dataset.snack = food.name;
    const discovered = snackChallenges.discovered[food.name] === true;
    const quantity = snackChallenges.inventory[food.name] || 0;
    document.getElementById("snackName").textContent = discovered ? food.name : "Mystery food";
    const image = document.getElementById("snackImage");
    image.src = product.querySelector("img").getAttribute("src");
    image.alt = discovered ? food.name : "Mystery food silhouette";
    dialog.classList.toggle("snack-mystery", !discovered);
    document.getElementById("snackBenefit").textContent = food.benefit;
    document.getElementById("snackProgressText").textContent = `${quantity} available to feed`;
    const claim = document.getElementById("snackClaim");
    claim.disabled = quantity === 0;
    claim.textContent = quantity > 0 ? "Give to your dog" : "No food available";
    dialog.showModal();
}

document.getElementById("snackClose").addEventListener("click", () => document.getElementById("snackDetails").close());
document.getElementById("snackDetails").addEventListener("click", event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.currentTarget.close();
});
document.getElementById("snackClaim").addEventListener("click", () => {
    const dialog = document.getElementById("snackDetails");
    if (feedDogSnack(dialog.dataset.snack)) dialog.close();
});
renderVendingSnackProgress();

const vendingMachinePanel = document.getElementById("vendingMachinePanel");
const closeVendingMachine = document.getElementById("closeVendingMachine");
const vendingMachineScene = mainBoard.closest(".flashcards");
const vendingTomato = document.getElementById("vendingTomato");
const vendingTomatoBox = document.getElementById("vendingTomatoBox");
let vendingTomatoDrag = null;
let snackDrag = null;

function isOverDogHead(event) {
    return document.elementFromPoint(event.clientX, event.clientY) === dogHead;
}

function cancelSnackDrag(event) {
    if (!snackDrag || (event && event.pointerId !== snackDrag.id)) return;
    const {product, id, ghost} = snackDrag;
    snackDrag = null;
    ghost?.remove();
    dogHead.classList.remove("snack-drop-target");
    if (product.hasPointerCapture(id)) product.releasePointerCapture(id);
}

function initializeVendingProducts() {
    const viewport = document.getElementById("vendingProducts");
    if (!viewport?.querySelectorAll) return;
    const products = [...viewport.querySelectorAll(".vending-product")];
    let pointerStart = null;
    let dragged = false;
    products.forEach(product => {
        product.hidden = false;
        product.setAttribute("role", "button");
        product.setAttribute("aria-haspopup", "dialog");
        product.tabIndex = 0;
        product.addEventListener("click", event => {
            if (dragged && event.detail !== 0) return;
            openSnackDetails(product);
        });
        product.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) openSnackDetails(product);
        });
        product.addEventListener("pointerdown", event => {
            if (event.button !== 0 || snackDrag || dogEatingAnimation || !product.classList.contains("snack-ready")) return;
            snackDrag = {product, id:event.pointerId, x:event.clientX, y:event.clientY, ghost:null};
            product.setPointerCapture(event.pointerId);
        });
        product.addEventListener("pointermove", event => {
            if (snackDrag?.product !== product || snackDrag.id !== event.pointerId) return;
            if (!snackDrag.ghost) {
                if (Math.hypot(event.clientX - snackDrag.x, event.clientY - snackDrag.y) <= 10) return;
                dragged = true;
                const ghost = product.querySelector("img").cloneNode(false);
                ghost.className = "snack-drag-ghost";
                ghost.alt = "";
                ghost.setAttribute("aria-hidden", "true");
                document.body.appendChild(ghost);
                snackDrag.ghost = ghost;
            }
            snackDrag.ghost.style.left = `${event.clientX}px`;
            snackDrag.ghost.style.top = `${event.clientY}px`;
            dogHead.classList.toggle("snack-drop-target", isOverDogHead(event));
        });
        product.addEventListener("pointerup", event => {
            if (snackDrag?.product !== product || snackDrag.id !== event.pointerId) return;
            const droppedOnDog = snackDrag.ghost && isOverDogHead(event);
            cancelSnackDrag();
            if (droppedOnDog) feedDogSnack(product.dataset.name);
        });
        product.addEventListener("pointercancel", cancelSnackDrag);
        product.addEventListener("lostpointercapture", cancelSnackDrag);
    });
    // Let the browser scroll normally; a drag must not also open a reward.
    viewport.addEventListener("pointerdown", event => {
        dragged = false;
        pointerStart = {id:event.pointerId, x:event.clientX, y:event.clientY};
    });
    viewport.addEventListener("pointermove", event => {
        if (!pointerStart || pointerStart.id !== event.pointerId) return;
        if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 10) dragged = true;
    });
    viewport.addEventListener("pointerup", () => { pointerStart = null; });
    viewport.addEventListener("pointercancel", () => { pointerStart = null; dragged = true; });
}
initializeVendingProducts();

function buyVendingProduct(product) {
    if (vendingMachinePanel.hidden || !product || product.hidden) return;
    const cost = Number(product.dataset.cost);
    if (!Number.isSafeInteger(cost) || cost <= 0) return;
    const notice = document.getElementById("vendingPurchaseStatus");
    if (vendingTomatoes < cost) {
        notice.textContent = `Add ${cost - vendingTomatoes} more tomatoes to buy ${product.dataset.name}.`;
        return;
    }
    vendingTomatoes -= cost;
    updateVendingTomatoBalance();
    notice.textContent = `Bought ${product.dataset.name}! ${vendingTomatoes} tomatoes left in the machine.`;
    saveAppData();
}

function updateVendingTomatoBalance() {
    const count = document.getElementById("vendingTomatoCount");
    if (!count) return;
    const balance = Math.max(0, Math.floor(Number(tomatoes) || 0));
    count.textContent = String(balance);
    count.setAttribute("aria-label", `${balance} tomatoes available`);
    count.style.fontSize = balance >= 10000 ? "8px" : "";
    vendingTomato.setAttribute("aria-disabled", String(balance === 0));
    vendingTomatoBox.disabled = balance === 0;
    const credit = document.getElementById("vendingMachineCredit");
    credit.value = String(vendingTomatoes);
    credit.setAttribute("aria-label", `${vendingTomatoes} tomatoes in the machine`);
    const clear = document.getElementById("vendingClearDeposit");
    if (clear) clear.disabled = vendingTomatoes <= 0;
}

function animateVendingTomatoDrop(event, amount = 1, returning = false) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tomatoRect = vendingTomato.getBoundingClientRect();
    const creditRect = document.getElementById("vendingMachineCredit").getBoundingClientRect();
    const source = returning ? creditRect : tomatoRect;
    const destination = returning ? tomatoRect : creditRect;
    const x = event?.clientX ?? source.left + source.width / 2;
    const y = event?.clientY ?? source.top + source.height / 2;
    const count = Math.min(amount, 8);
    for (let index = 0; index < count; index++) {
        const ghost = vendingTomato.cloneNode(false);
        ghost.id = "";
        ghost.className = "vending-tomato-ghost";
        ghost.classList.remove("is-dragging");
        ghost.alt = "";
        ghost.setAttribute("aria-hidden", "true");
        ghost.style.width = `${tomatoRect.width}px`;
        ghost.style.left = `${x}px`;
        ghost.style.top = `${y}px`;
        document.body.appendChild(ghost);
        const dx = (destination.left + destination.right) / 2 - x;
        const dy = (destination.top + destination.bottom) / 2 - y;
        const animation = ghost.animate([
            {transform:"translate(-50%, -50%) scale(1)", opacity:1},
            {transform:`translate(calc(-50% + ${dx * 0.65}px), calc(-50% + ${dy * 0.3 - 6}px)) scale(0.75)`, opacity:1, offset:0.4},
            {transform:`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.08)`, opacity:0}
        ], {duration:amount > 1 ? 540 : 380, delay:index * 85, easing:"ease-in", fill:"both"});
        animation.onfinish = () => ghost.remove();
        animation.oncancel = () => ghost.remove();
    }
}

function spendVendingTomato(event) {
    if (vendingMachinePanel.hidden || !(tomatoes >= 1)) return;
    tomatoes = Math.max(0, Math.floor(tomatoes) - 1);
    vendingTomatoes += 1;
    updateVendingTomatoBalance();
    document.getElementById("vendingPurchaseStatus").textContent = "";
    animateVendingTomatoDrop(event);
    saveAppData();
}

function clearVendingTomatoes() {
    if (vendingMachinePanel.hidden || vendingTomatoes < 1) return;
    const returned = vendingTomatoes;
    vendingTomatoes = 0;
    tomatoes = Math.max(0, Math.floor(Number(tomatoes) || 0)) + returned;
    updateVendingTomatoBalance();
    document.getElementById("vendingPurchaseStatus").textContent = `Returned ${returned} tomatoes.`;
    animateVendingTomatoDrop(undefined, returned, true);
    saveAppData();
}

function isOverVendingTomatoBox(event) {
    const rect = vendingTomatoBox.getBoundingClientRect();
    return event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
}

function cancelVendingTomatoDrag() {
    if (!vendingTomatoDrag) return;
    const {id, ghost} = vendingTomatoDrag;
    vendingTomatoDrag = null;
    ghost.remove();
    vendingTomato.classList.remove("is-dragging");
    vendingTomatoBox.classList.remove("is-drag-over");
    if (vendingTomato.hasPointerCapture(id)) vendingTomato.releasePointerCapture(id);
}

vendingTomato?.addEventListener("pointerdown", event => {
    if (event.button !== 0 || vendingTomatoDrag || vendingMachinePanel.hidden || !(tomatoes >= 1)) return;
    event.preventDefault();
    const ghost = vendingTomato.cloneNode(false);
    ghost.id = "vendingTomatoGhost";
    ghost.alt = "";
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.width = `${vendingTomato.getBoundingClientRect().width}px`;
    ghost.style.left = `${event.clientX}px`;
    ghost.style.top = `${event.clientY}px`;
    document.body.appendChild(ghost);
    vendingTomatoDrag = {id:event.pointerId, ghost};
    vendingTomato.classList.add("is-dragging");
    vendingTomato.setPointerCapture(event.pointerId);
});
vendingTomato?.addEventListener("pointermove", event => {
    if (!vendingTomatoDrag || event.pointerId !== vendingTomatoDrag.id) return;
    vendingTomatoDrag.ghost.style.left = `${event.clientX}px`;
    vendingTomatoDrag.ghost.style.top = `${event.clientY}px`;
    vendingTomatoBox.classList.toggle("is-drag-over", isOverVendingTomatoBox(event));
});
vendingTomato?.addEventListener("pointerup", event => {
    if (!vendingTomatoDrag || event.pointerId !== vendingTomatoDrag.id) return;
    const droppedInBox = isOverVendingTomatoBox(event);
    cancelVendingTomatoDrag();
    if (droppedInBox) spendVendingTomato(event);
});
vendingTomato?.addEventListener("pointercancel", cancelVendingTomatoDrag);
vendingTomato?.addEventListener("lostpointercapture", cancelVendingTomatoDrag);
vendingTomato?.addEventListener("dragstart", event => event.preventDefault());
vendingTomatoBox?.addEventListener("click", spendVendingTomato);
document.getElementById("vendingMachineCredit")?.addEventListener?.("change", commitVendingMachineCredit);
document.getElementById("vendingMachineCredit")?.addEventListener?.("keydown", event => {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Escape") updateVendingTomatoBalance();
    else if (!event.repeat) commitVendingMachineCredit();
    event.target.blur();
});

function commitVendingMachineCredit() {
    if (vendingMachinePanel.hidden) return;
    const input = document.getElementById("vendingMachineCredit");
    const raw = input.value.trim();
    const amount = Number(raw);
    const wallet = Math.max(0, Math.floor(Number(tomatoes) || 0));
    const difference = amount - vendingTomatoes;
    const notice = document.getElementById("vendingPurchaseStatus");
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(amount) || amount < 0) {
        notice.textContent = "Enter a whole number of tomatoes, at least 0.";
        updateVendingTomatoBalance();
        return;
    }
    if (difference > wallet) {
        notice.textContent = `You can put up to ${wallet + vendingTomatoes} tomatoes in the machine.`;
        updateVendingTomatoBalance();
        return;
    }
    if (difference === 0) return;
    tomatoes = wallet - difference;
    vendingTomatoes = amount;
    updateVendingTomatoBalance();
    notice.textContent = difference > 0 ? `Deposited ${difference} tomatoes.` : `Returned ${-difference} tomatoes.`;
    animateVendingTomatoDrop(undefined, Math.abs(difference), difference < 0);
    saveAppData();
}

document.getElementById("vendingClearDeposit")?.addEventListener("click", clearVendingTomatoes);

function setVendingMachineOpen(open) {
    if (open && (document.body.classList.contains("auth-locked") ||
        document.body.classList.contains("alt-bg") ||
        mainBoard.classList.contains("hide-board") ||
        mainBoard.classList.contains("mastery-playing") ||
        !document.getElementById("subscriptionPanel").hidden)) return;
    vendingMachinePanel.hidden = !open;
    closeVendingMachine.hidden = !open;
    if (open) {
        updateVendingTomatoBalance();
        if (globalThis.SnackChallenges) {
            renderVendingSnackProgress();
            renderDogHungerMood(DogFullness.level(dogFullness), true);
        }
    }
    else {
        cancelVendingTomatoDrag();
        cancelSnackDrag();
    }
    vendingMachineScene.classList.toggle("vending-open", open);
    dogHead.setAttribute("aria-expanded", String(open));
    dogHead.setAttribute("aria-label", open ? "Close Rewards" : "Open Rewards");
    if (open) closeVendingMachine.focus({preventScroll:true});
    else dogHead.focus({preventScroll:true});
}

dogHead.addEventListener("click", () => setVendingMachineOpen(vendingMachinePanel.hidden));
dogHead.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setVendingMachineOpen(vendingMachinePanel.hidden);
});
closeVendingMachine.addEventListener("click", () => setVendingMachineOpen(false));
document.addEventListener("keydown", event => {
    if (document.getElementById("snackDetails")?.open) return;
    if (event.key === "Escape" && !vendingMachinePanel.hidden) setVendingMachineOpen(false);
});

function saveAppData(){
    updateAccountUsage();
    return window.flashcardStorage.save(getAppData()).catch(error => {
        console.error("Flashcard data could not be saved.", error);
        showLimitMessage(error.message || "Changes could not be saved. Check your connection and try again.");
    });

};

});
