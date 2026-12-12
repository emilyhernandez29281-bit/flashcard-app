(() => {
    const content = document.querySelector(".landing-content");
    const inner = document.querySelector(".landing-content-inner");
    if (content && inner) {
        const fitContent = () => {
            if (!content.clientWidth || !content.clientHeight || !inner.offsetHeight) return;
            const scale = Math.min(1, content.clientWidth / inner.offsetWidth,
                content.clientHeight / inner.offsetHeight);
            inner.style.setProperty("--landing-content-scale", String(scale));
        };
        const observer = new ResizeObserver(fitContent);
        observer.observe(content);
        observer.observe(inner);
        document.fonts.ready.then(fitContent);
        fitContent();
    }
    const page = document.getElementById("landingPage");
    const splatter = document.getElementById("landingSplatter");
    const throwImage = document.getElementById("landingThrow");
    if (!page || !splatter || !throwImage) return;
    try {
        if (sessionStorage.getItem("tomatoTailsLandingSeen") === "true") return;
    } catch {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let finished = false;
    let revealTimer;
    let fallbackTimer;
    function reveal() {
        if (finished) return;
        finished = true;
        clearTimeout(revealTimer);
        clearTimeout(fallbackTimer);
        page.classList.remove("intro-loading", "intro-playing");
        page.classList.add("intro-revealing");
        splatter.inert = false;
        splatter.removeAttribute("aria-hidden");
    }
    page.classList.add("intro-loading");
    splatter.inert = true;
    splatter.setAttribute("aria-hidden", "true");
    throwImage.addEventListener("load", () => {
        if (finished) return;
        page.classList.replace("intro-loading", "intro-playing");
        // The supplied GIF has 29 frames at 70 ms each. Reveal at its impact.
        revealTimer = setTimeout(reveal, 1960);
    }, { once:true });
    throwImage.addEventListener("error", reveal, { once:true });
    fallbackTimer = setTimeout(reveal, 5000);
    throwImage.src = throwImage.dataset.src;
})();
