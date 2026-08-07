(function defineConfig(namespace) {
    "use strict";

    namespace.config = Object.freeze({
        storageKey: "tomatoTailsStateV2",
        dogImages: Object.freeze([
            "assets/images/dogs/dogframe1real.png",
            "assets/images/dogs/dogframe2real.png",
            "assets/images/dogs/dogframe3real.png",
            "assets/images/dogs/dogframe4real.png",
            "assets/images/dogs/dogframe5real.png",
            "assets/images/dogs/dogframe6.png",
            "assets/images/dogs/dogframe7real.png"
        ]),
        categories: Object.freeze([
            Object.freeze({ value: "noun", label: "Noun" }),
            Object.freeze({ value: "verb", label: "Verb" }),
            Object.freeze({ value: "adjective", label: "Adjective" }),
            Object.freeze({ value: "other", label: "Other" })
        ])
    });
})(window.TomatoTails = window.TomatoTails || {});
