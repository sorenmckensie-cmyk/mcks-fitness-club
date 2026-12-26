// Samples on the "try it" page.
{
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], v = $("#ty-v"), x = $("#ty-x"); let m = "pushup";
const set = () => { const f = m + (x.checked ? "_xray" : ""); v.poster = `media/${f}.jpg`; v.src = `media/${f}.mp4`; if (!matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {}); };
$$("[data-ty]").forEach((b) => (b.onclick = () => { m = b.dataset.ty; $$("[data-ty]").forEach((c) => c.setAttribute("aria-pressed", c === b)); set(); })); x.onchange = set;
$$("[data-sw]").forEach((b) => (b.onclick = () => { $$("[data-sw]").forEach((c) => c.setAttribute("aria-pressed", c === b)); $$("[data-swl]").forEach((u) => (u.hidden = u.dataset.swl !== b.dataset.sw)); }));
const HP = 420; $$("[data-pt]").forEach((b) => (b.onclick = () => { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); const p = $$("[data-pt][aria-pressed=true]").reduce((s, c) => s + +c.dataset.pt, 0); $("#ty-hp").style.width = 100 * (HP - p) / HP + "%"; $("#ty-m").textContent = p ? `${p} points today. ${p >= 60 ? "Seven days like this and The Sofa is beaten." : "Every bit counts. The Sofa has " + (HP - p) + " left."}` : "What did you do today?"; }));
}
