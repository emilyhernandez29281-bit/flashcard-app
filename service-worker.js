const CACHE_NAME = "flashcards-v681";
const APP_SHELL = [
    "./implementation/text-card-import.js",
    "./images/icons/settingbox.png",
    "./images/icons/pinknotes.png",
    "./images/icons/pinkuploadtextfilesymbol.png",
    "./images/icons/pinkcategorysymbol2.png",
    "./images/icons/pinkclocksymbol.png",
    "./images/icons/pinktypingsymbol2.png",
    "./images/icons/pinkquizsymbol2.png",
    "./images/icons/pinkspacedrepetitionsymbol.png",
    "./images/icons/pinkswitchworddefinition.png",
    "./images/icons/revealsymbol4.png",
    "./images/website-only/reacheddailygoalpage/Gift.png",
    "./images/website-only/tomatoloading1%20(1).gif",
    "./images/icons/search.svg",
    "./images/icons/reveal%20icon.png",
    "./images/icons/quiz%20icon.png",
    "./images/icons/clockicon.png",
    "./images/icons/noteicon.png",
    "./images/icons/category%20icon.png",
    "./images/icons/typing.png",
    "./images/icons/spacedrepetitionicon.png",
    "./implementation/record-order.js",
    "./implementation/goal-lesson.js",
    "./images/dogparts/dizzydog%20(1).png",
    "./images/dogparts/happy%20dog%20heads/happydog1.png",
    "./images/dogparts/happy%20dog%20heads/happydog2.png",
    "./images/dogparts/happy%20dog%20heads/happydog3.png",
    "./images/dogparts/happy%20dog%20heads/happydog4.png",
    "./images/dogparts/happy%20dog%20heads/happydog5.png",
    "./images/dogparts/happy%20dog%20heads/stunneddog6.png",
    "./images/dogparts/happy%20dog%20heads/hearteyesdog7.png",
    "./images/dogparts/happy%20dog%20heads/happykissydog8.png",
    "./implementation/set-goals.js",
    "./implementation/dog-fullness.js",
    "./implementation/spaced-navigation.js",
    "./images/clock/clockbutton.png",
    "./images/clock/clockredtomatobackgorund.png",
    "./images/clock/clockleafactual.png",
    "./implementation/snack-challenges.js",
    "./images/reward%20images/tomatocereal.png",
    "./images/reward%20images/tomatoboba.png",
    "./images/reward%20images/tomatochips.png",
    "./images/reward%20images/tomato%20chocolate.png",
    "./images/reward%20images/tomatosandwich.png",
    "./images/reward%20images/actualtomatoicecream.png",
    "./images/practicemodeimages/spaced%20repetition/newimage.png",
    "./images/practicemodeimages/spaced%20repetition/duenowimage.png",
    "./images/practicemodeimages/spaced%20repetition/scheduledimage.png",
    "./images/collectionpage%20images/calendar%20section/longhotdog.png",
    "./implementation/practice-timer.js",
    "./implementation/goal-filter.js",
    "./implementation/collection-filter.js",
    "./images/collectionpage%20images/calendar%20section/leftcalendarbutton.png",
    "./images/collectionpage%20images/calendar%20section/rightcalendarbutton.png",
    "./images/collectionpage%20images/calendar%20section/breadsleeping.png",
    "./images/collectionpage%20images/calendar%20section/hotdogbox.png",
    "./images/collectionpage%20images/calendar%20section/hotdogboxlabel.png",
    "./images/collectionpage%20images/calendar%20section/realmonthhotdog.png",
    "./",
    "./index.html",
    "./implementation/style.css",
    "./implementation/storage.js",
    "./implementation/supabase-client.js",
    "./implementation/billing.js",
    "./implementation/account-limits.js",
    "./implementation/script.js",
    "./implementation/categories.js",
    "./manifest.json",
    "./images/icons/apple-touch-icon-180.png",
    "./images/icons/app-icon-192.png",
    "./images/icons/app-icon-512.png",
    "./images/icons/icon-maskable-512.png",
    "./images/website-only/reacheddailygoalpage/achievedgif.gif",
    "./images/website-only/reacheddailygoalpage/rainingtomatoes.gif",
    "./images/website-only/reacheddailygoalpage/Achievement_Back_Button.png",
    "./images/website-only/reacheddailygoalpage/Achievement_Front_Button.png",
    "./images/practicemodeimages/masteredgiff.gif",
    "./images/reward%20images/secondstudymode.png",
    "./images/reward%20images/thirdstudymode.png",
    "./images/shared/backicon.png",
    "./images/shared/dogeating.gif",
    "./images/shared/Gift_reveal.gif",
    "./images/collectionpage%20images/Calendar_Button.png",
    "./images/collectionpage%20images/Table_Button.png",
    "./images/collectionpage%20images/Grid_Button.png",
    "./images/collectionpage%20images/calendar%20section/realmonthhotdog.png",
    "./images/popups/checkmarkbtn.png",
    "./images/website-only/collectionbackground/collectback.png",
    "./images/website-only/collectionbackground/Bottom_Tomato_1.png",
    "./images/website-only/collectionbackground/Bottom_Tomato_2edit.png",
    "./images/website-only/collectionbackground/Bottom_Tomato3edit.png",
    "./images/website-only/collectionbackground/Bottom_Tomato4.png",
    "./images/website-only/collectionbackground/Bottom_Tomato5edit.png",
    "./images/website-only/collectionbackground/Bottom_Tomato_6.png",
    "./images/website-only/reacheddailygoalpage/completionbackground.png",
    "./images/website-only/reacheddailygoalpage/tomatofield.png",
    "./images/collectionpage%20images/deleteleaf.png",
    "./images/shared/enterbutton.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead1.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead2.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead3.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead4.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead5.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead6.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doghead7.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg1.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg2.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg3.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg5.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Dogleg6.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doglegs4.png",
    "./images/dogparts/practice%20dog%20heads%20and%20legs/Doglegs7.png",
    "./images/website-only/fork.png",
    "./images/shared/goldstar.png",
    "./images/website-only/greenbackground.png",
    "./images/website-only/hotdog.png",
    "./images/artwork/ketchup.PNG",
    "./images/shared/leafonredbackground.png",
    "./images/shared/pinkstar.png",
    "./images/popups/Tomato_can_Pop_up.png",
    "./images/popups/popuphotdog.png",
    "./images/popups/Yes_Delete_Button.png",
    "./images/popups/No_delete_Button.png",
    "./images/shared/redfullbackground.png",
    "./images/practicemodeimages/revealbone.png",
    "./images/practicemodeimages/revealoptionbutton.png",
    "./images/optionspage/sandwich.png",
    "./images/shared/settingsbutton.png",
    "./images/website-only/spoon.png",
    "./images/optionspage/tomato.PNG",
    "./images/collectionpage%20images/tomatocard.png",
    "./images/dogparts/upsetdog1.png",
    "./images/dogparts/upsetdog2.png",
    "./images/dogparts/upsetdog3.png",
    "./images/dogparts/upsetdog4.png",
    "./images/dogparts/upsetdog5.png",
    "./images/dogparts/upsetdog6.png",
    "./images/dogparts/upsetdog7.png",
    "./images/dogparts/upsetdog8.png",
    "./images/popups/xmark.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const requestUrl = new URL(event.request.url);
    if (requestUrl.origin !== self.location.origin) return;

    // Ignore cache-busting query strings, such as the replay parameter on the
    // achievement animation, so they do not create duplicate cached files.
    const cacheKey = `${requestUrl.origin}${requestUrl.pathname}`;

    event.respondWith(
        fetch(event.request)
            .then(response => {
                if (response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, copy));
                }
                return response;
            })
            .catch(async () => {
                const cachedResponse = await caches.match(cacheKey);
                if (cachedResponse) return cachedResponse;
                if (event.request.mode === "navigate") return caches.match("./index.html");
                return Response.error();
            })
    );
});
