const CACHE_NAME = "flashcards-v583";
const APP_SHELL = [
    "./images/artwork/dizzydog (1).png",
    "./images/artwork/happydog1.png",
    "./images/artwork/happydog2.png",
    "./images/artwork/happydog3.png",
    "./images/artwork/happydog4.png",
    "./images/artwork/happydog5.png",
    "./images/artwork/stunneddog6.png",
    "./images/artwork/hearteyesdog7.png",
    "./images/artwork/happykissydog8.png",
    "./implementation/set-goals.js",
    "./implementation/dog-fullness.js",
    "./implementation/spaced-navigation.js",
    "./images/artwork/actualactualclockbackground.png",
    "./images/artwork/actualclockleaf.png",
    "./images/artwork/clockbutton.png",
    "./implementation/snack-challenges.js",
    "./images/artwork/actualnewBigspeechbubble.png",
    "./images/artwork/Vendingmachinebackground.png",
    "./images/artwork/tomatocereal.png",
    "./images/artwork/tomatoboba.png",
    "./images/artwork/tomatochips.png",
    "./images/artwork/tomatosandwich.png",
    "./images/artwork/actualtomatoicecream.png",
    "./images/artwork/newimage.png",
    "./images/artwork/duenowimage.png",
    "./images/artwork/scheduledimage.png",
    "./images/artwork/cardssymbol.png",
    "./images/artwork/longhotdog.png",
    "./implementation/practice-timer.js",
    "./implementation/goal-filter.js",
    "./images/artwork/goalsettingbackgroundv2.png",
    "./images/artwork/cardnumberarea.png",
    "./images/artwork/cardnumbersuggestion.png",
    "./images/artwork/cardmasterarea.png",
    "./images/artwork/cardmastersuggestion.png",
    "./images/artwork/dogframe1real.png",
    "./images/artwork/leftcalendarbutton.png",
    "./images/artwork/rightcalendarbutton.png",
    "./images/artwork/breadsleeping.png",
    "./images/artwork/hotdogbox.png",
    "./images/artwork/hotdogboxlabel.png",
    "./images/artwork/realmonthhotdog.png",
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
    "./images/icons/icon-180.png",
    "./images/icons/icon-192.png",
    "./images/icons/icon-512.png",
    "./images/icons/icon-maskable-512.png",
    "./images/artwork/achievedgif.gif",
    "./images/artwork/rainingtomatoes.gif",
    "./images/artwork/Achievement_Back_Button.png",
    "./images/artwork/Achievement_Front_Button.png",
    "./images/artwork/Big_Speech_Bubble.png",
    "./images/artwork/Smaller_Speech_Bubble.png",
    "./images/artwork/masteredgiff.gif",
    "./images/artwork/tomatoloading1.gif",
    "./images/artwork/firststudymode.png",
    "./images/artwork/secondstudymode.png",
    "./images/artwork/thirdstudymode.png",
    "./images/artwork/April.png",
    "./images/artwork/August.png",
    "./images/artwork/backicon.png",
    "./images/artwork/calendar.png",
    "./images/artwork/Calendar_Button.png",
    "./images/artwork/Table_Button.png",
    "./images/artwork/Grid_Button.png",
    "./images/artwork/realmonthhotdog.png",
    "./images/artwork/checkmarkbtn.png",
    "./images/artwork/collectback.png",
    "./images/artwork/Bottom_Tomato_1.png",
    "./images/artwork/Bottom_Tomato_2edit.png",
    "./images/artwork/Bottom_Tomato3edit.png",
    "./images/artwork/Bottom_Tomato4.png",
    "./images/artwork/Bottom_Tomato5edit.png",
    "./images/artwork/Bottom_Tomato_6.png",
    "./images/artwork/completionbackground.png",
    "./images/artwork/tomatofield.png",
    "./images/artwork/December.png",
    "./images/artwork/deleteleaf.png",
    "./images/artwork/enterbutton.png",
    "./images/artwork/Doghead1.png",
    "./images/artwork/Doghead2.png",
    "./images/artwork/Doghead3.png",
    "./images/artwork/Doghead4.png",
    "./images/artwork/Doghead5.png",
    "./images/artwork/Doghead6.png",
    "./images/artwork/Doghead7.png",
    "./images/artwork/Dogleg1.png",
    "./images/artwork/Dogleg2.png",
    "./images/artwork/Dogleg3.png",
    "./images/artwork/Dogleg5.png",
    "./images/artwork/Dogleg6.png",
    "./images/artwork/Doglegs4.png",
    "./images/artwork/Doglegs7.png",
    "./images/artwork/Feburary.png",
    "./images/artwork/fork.png",
    "./images/artwork/goldstar.png",
    "./images/artwork/greenbackground.png",
    "./images/artwork/hotdog.png",
    "./images/artwork/January.png",
    "./images/artwork/July.png",
    "./images/artwork/June.png",
    "./images/artwork/ketchup.PNG",
    "./images/artwork/leafonredbackground.png",
    "./images/artwork/March.png",
    "./images/artwork/May.png",
    "./images/artwork/November.png",
    "./images/artwork/October.png",
    "./images/artwork/pinkstar.png",
    "./images/artwork/Tomato_can_Pop_up.png",
    "./images/artwork/popuphotdog.png",
    "./images/artwork/Yes_Delete_Button.png",
    "./images/artwork/No_delete_Button.png",
    "./images/artwork/redfullbackground.png",
    "./images/artwork/revealbone.png",
    "./images/artwork/revealoptionbutton.png",
    "./images/artwork/sandwich.png",
    "./images/artwork/September.png",
    "./images/artwork/settingsbutton.png",
    "./images/artwork/spoon.png",
    "./images/artwork/tomato.PNG",
    "./images/artwork/tomatocard.png",
    "./images/artwork/upsetdog1.png",
    "./images/artwork/upsetdog2.png",
    "./images/artwork/upsetdog3.png",
    "./images/artwork/upsetdog4.png",
    "./images/artwork/upsetdog5.png",
    "./images/artwork/upsetdog6.png",
    "./images/artwork/upsetdog7.png",
    "./images/artwork/upsetdog8.png",
    "./images/artwork/xmark.png"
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
