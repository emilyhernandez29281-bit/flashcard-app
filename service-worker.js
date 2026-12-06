const CACHE_NAME = "flashcards-v582";
const APP_SHELL = [
    "./dizzydog (1).png",
    "./happydog1.png",
    "./happydog2.png",
    "./happydog3.png",
    "./happydog4.png",
    "./happydog5.png",
    "./stunneddog6.png",
    "./hearteyesdog7.png",
    "./happykissydog8.png",
    "./set-goals.js",
    "./dog-fullness.js",
    "./spaced-navigation.js",
    "./actualactualclockbackground.png",
    "./actualclockleaf.png",
    "./clockbutton.png",
    "./snack-challenges.js",
    "./actualnewBigspeechbubble.png",
    "./Vendingmachinebackground.png",
    "./tomatocereal.png",
    "./tomatoboba.png",
    "./tomatochips.png",
    "./tomatosandwich.png",
    "./actualtomatoicecream.png",
    "./newimage.png",
    "./duenowimage.png",
    "./scheduledimage.png",
    "./cardssymbol.png",
    "./longhotdog.png",
    "./practice-timer.js",
    "./goal-filter.js",
    "./goalsettingbackgroundv2.png",
    "./cardnumberarea.png",
    "./cardnumbersuggestion.png",
    "./cardmasterarea.png",
    "./cardmastersuggestion.png",
    "./dogframe1real.png",
    "./leftcalendarbutton.png",
    "./rightcalendarbutton.png",
    "./breadsleeping.png",
    "./hotdogbox.png",
    "./hotdogboxlabel.png",
    "./realmonthhotdog.png",
    "./",
    "./index.html",
    "./style.css",
    "./storage.js",
    "./supabase-client.js",
    "./billing.js",
    "./account-limits.js",
    "./script.js",
    "./categories.js",
    "./manifest.json",
    "./icons/icon-180.png",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/icon-maskable-512.png",
    "./achievedgif.gif",
    "./rainingtomatoes.gif",
    "./Achievement_Back_Button.png",
    "./Achievement_Front_Button.png",
    "./Big_Speech_Bubble.png",
    "./Smaller_Speech_Bubble.png",
    "./masteredgiff.gif",
    "./tomatoloading1.gif",
    "./firststudymode.png",
    "./secondstudymode.png",
    "./thirdstudymode.png",
    "./April.png",
    "./August.png",
    "./backicon.png",
    "./calendar.png",
    "./Calendar_Button.png",
    "./Table_Button.png",
    "./Grid_Button.png",
    "./realmonthhotdog.png",
    "./checkmarkbtn.png",
    "./collectback.png",
    "./Bottom_Tomato_1.png",
    "./Bottom_Tomato_2edit.png",
    "./Bottom_Tomato3edit.png",
    "./Bottom_Tomato4.png",
    "./Bottom_Tomato5edit.png",
    "./Bottom_Tomato_6.png",
    "./completionbackground.png",
    "./tomatofield.png",
    "./December.png",
    "./deleteleaf.png",
    "./enterbutton.png",
    "./Doghead1.png",
    "./Doghead2.png",
    "./Doghead3.png",
    "./Doghead4.png",
    "./Doghead5.png",
    "./Doghead6.png",
    "./Doghead7.png",
    "./Dogleg1.png",
    "./Dogleg2.png",
    "./Dogleg3.png",
    "./Dogleg5.png",
    "./Dogleg6.png",
    "./Doglegs4.png",
    "./Doglegs7.png",
    "./Feburary.png",
    "./fork.png",
    "./goldstar.png",
    "./greenbackground.png",
    "./hotdog.png",
    "./January.png",
    "./July.png",
    "./June.png",
    "./ketchup.PNG",
    "./leafonredbackground.png",
    "./March.png",
    "./May.png",
    "./November.png",
    "./October.png",
    "./pinkstar.png",
    "./Tomato_can_Pop_up.png",
    "./popuphotdog.png",
    "./Yes_Delete_Button.png",
    "./No_delete_Button.png",
    "./redfullbackground.png",
    "./revealbone.png",
    "./revealoptionbutton.png",
    "./sandwich.png",
    "./September.png",
    "./settingsbutton.png",
    "./spoon.png",
    "./tomato.PNG",
    "./tomatocard.png",
    "./upsetdog1.png",
    "./upsetdog2.png",
    "./upsetdog3.png",
    "./upsetdog4.png",
    "./upsetdog5.png",
    "./upsetdog6.png",
    "./upsetdog7.png",
    "./upsetdog8.png",
    "./xmark.png"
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
