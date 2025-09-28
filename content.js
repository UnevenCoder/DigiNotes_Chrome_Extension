// Utility: throttle attach to avoid too many listeners
const SELECTOR = "p, div";
let hoverTarget = null;

const addBtn = document.createElement("button");
addBtn.textContent = "Add to Notes";
addBtn.id = "hover-notes-add-btn";
addBtn.style.display = "none";
document.documentElement.appendChild(addBtn);

function showButtonNear(el) {
    const rect = el.getBoundingClientRect();
    addBtn.style.left = `${Math.min(rect.right + 8, window.innerWidth - 120)}px`;
    addBtn.style.top = `${window.scrollY + rect.top}px`;
    addBtn.style.display = "block";
}

function clearHighlight() {
    if (hoverTarget) hoverTarget.classList.remove("hover-notes-highlight");
    hoverTarget = null;
    addBtn.style.display = "none";
}

document.addEventListener("mouseover", (e) => {
    const el = e.target.closest(SELECTOR);
    if (!el) return;
    if (hoverTarget === el) return;
    if (hoverTarget) hoverTarget.classList.remove("hover-notes-highlight");
    hoverTarget = el;
    hoverTarget.classList.add("hover-notes-highlight");
    showButtonNear(hoverTarget);
});

document.addEventListener("scroll", () => {
    if (hoverTarget) showButtonNear(hoverTarget);
}, { passive: true });

document.addEventListener("mouseout", (e) => {
    // Only clear if moving off the target and not into the button
    if (hoverTarget && !e.relatedTarget?.closest("#hover-notes-add-btn") && !e.relatedTarget?.closest(SELECTOR)) {
        clearHighlight();
    }
});

addBtn.addEventListener("click", async () => {
    if (!hoverTarget) return;
    const text = hoverTarget.innerText.trim();
    if (!text) return;

    // Store note with source URL and timestamp
    const note = {
        text,
        url: location.href,
        ts: Date.now(),
        topic: "Default" // keep it minimal; can add topic UI later
    };

    const { notes = [] } = await chrome.storage.local.get(["notes"]);
    notes.push(note);
    await chrome.storage.local.set({ notes });

    addBtn.textContent = "Added!";
    setTimeout(() => (addBtn.textContent = "Add to Notes"), 1000);
});
