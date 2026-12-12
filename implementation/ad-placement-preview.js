(function () {
    "use strict";
    if (new URLSearchParams(location.search).get("ad-preview") !== "1") return;
    const style = document.createElement("style");
    style.textContent = `
        #adPreviewControls { position:fixed; top:8px; right:8px; z-index:20000; display:flex; align-items:center; gap:8px; padding:7px 10px; border:1px solid #A94A4A; border-radius:8px; background:#FFF1C9; color:#74363D; font:12px "Pixelify Sans",sans-serif; }
        #adPreviewControls label { display:flex; align-items:center; gap:3px; cursor:pointer; }
        #adPreviewControls input { margin:0; accent-color:#A94A4A; }
        #adPreviewControls a { color:inherit; }
        #adPlacementSample { position:fixed; z-index:30; box-sizing:border-box; height:70px; padding:7px 12px; border:1px dashed #A94A4A; border-radius:6px; background:#FFF1C9; color:#74363D; text-align:center; font:12px/1.4 "Pixelify Sans",sans-serif; }
        #adPlacementSample small { display:block; font-size:10px; letter-spacing:1px; margin-bottom:3px; }
        #adPlacementSample[hidden], body:has(#adPreviewPro:checked) #adPlacementSample { display:none; }
    `;
    document.head.append(style);
    const controls = document.createElement("aside");
    controls.id = "adPreviewControls";
    controls.setAttribute("aria-label", "Ad preview — does not change your subscription");
    controls.innerHTML = `Preview <label><input type="radio" name="adPreviewPlan" value="free" checked>Free</label><label><input id="adPreviewPro" type="radio" name="adPreviewPlan" value="pro">Pro</label><a href="index.html" aria-label="Close ad preview">Close</a>`;
    const sample = document.createElement("aside");
    sample.id = "adPlacementSample";
    sample.hidden = true;
    sample.setAttribute("aria-label", "Sample advertisement placement");
    sample.innerHTML = "<small>ADVERTISEMENT · PREVIEW ONLY</small>Sample ad placement<br>No live ads or tracking";
    document.body.append(controls, sample);
    const collection = document.getElementById("notesContainer");
    const originalMaxHeight = collection.style.maxHeight;
    const originalHeight = collection.style.height;
    let frame;
    function position() {
        frame = null;
        collection.style.maxHeight = originalMaxHeight;
        collection.style.height = originalHeight;
        const visible = !document.body.classList.contains("auth-locked")
            && !document.body.classList.contains("landing-open")
            && document.body.classList.contains("alt-bg")
            && !collection.classList.contains("card-grid-hidden")
            && !document.getElementById("adPreviewPro").checked;
        sample.hidden = !visible;
        if (!visible) return;
        let rect = collection.getBoundingClientRect();
        const available = window.innerHeight - rect.top - 94;
        if (rect.height > available && available > 0) {
            collection.style.maxHeight = `${available}px`;
            collection.style.height = `${available}px`;
            rect = collection.getBoundingClientRect();
        }
        sample.style.left = `${Math.max(8, rect.left)}px`;
        sample.style.top = `${rect.bottom + 12}px`;
        sample.style.width = `${Math.min(rect.width, window.innerWidth - Math.max(8, rect.left) - 8)}px`;
    }
    function schedule() {
        if (frame == null) frame = requestAnimationFrame(position);
    }
    controls.addEventListener("change", schedule);
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { attributes:true, attributeFilter:["class"] });
    observer.observe(collection, { attributes:true, attributeFilter:["class"], childList:true });
    schedule();
})();
