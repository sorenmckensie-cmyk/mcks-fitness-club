// Menu groups and the site-wide search. Press "/" anywhere to open it.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* menu groups */
const G = $$(".ng>button"), shut = (x) => G.forEach((b) => b !== x && b.setAttribute("aria-expanded", false));
G.forEach((b) => { b.onclick = () => { const o = b.getAttribute("aria-expanded") === "true"; shut(); b.setAttribute("aria-expanded", !o); }; });
document.addEventListener("click", (e) => { if (!e.target.closest(".ng")) shut(); }); document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const b = G.find((x) => x.getAttribute("aria-expanded") === "true"); if (b) { shut(); b.focus(); } } });
$$(".ng").forEach((g) => g.addEventListener("focusout", (e) => { if (e.relatedTarget && !g.contains(e.relatedTarget)) $("button", g).setAttribute("aria-expanded", false); }));
/* search */
let D = null, P = null; const load = () => (P = P || fetch("data/search.json").then((r) => r.json()).then((x) => (D = x.map((r) => ({ r, t: r[0].toLowerCase(), k: (r[3] + " " + r[2]).toLowerCase() }))))), LAB = ["", "Free account", "Membership"], ORD = ["Training", "Tools", "Templates", "Exercises", "Plans", "Food", "Posts", "Learn", "Membership"];
const SYN = { tdee: "energy", bmr: "energy", hiit: "interval", tummy: "abs", belly: "abs", stomach: "abs", core: "abs", booty: "glutes", bum: "glutes", butt: "glutes", arms: "biceps", legs: "quads", shin: "shins", fiber: "fibre", diet: "food", song: "music", songs: "music", login: "sign", cancel: "membership", price: "membership", cost: "membership" };
const STOP = new Set("a an the to how do i my for of in is it what can with and on your".split(" "));
function find(q) { const W = q.toLowerCase().split(/[^a-z0-9&'-]+/).filter((w) => w && !STOP.has(w)); if (!W.length) return []; return D.map((d) => { let s = 0; for (const w0 of W) { const w = w0.length > 3 ? w0.replace(/s$/, "") : w0, y = SYN[w0] || SYN[w]; let b = d.t === w ? 12 : d.t.startsWith(w) ? 9 : new RegExp("\\b" + w.replace(/[^a-z0-9]/g, "")).test(d.t) ? 7 : d.t.includes(w) && w.length > 3 ? 4 : d.k.includes(w) ? 2.5 : 0; if (!b && y) b = d.t.includes(y) ? 5 : d.k.includes(y) ? 2 : 0; if (!b) return null; s += b; } return [s + (d.r[2] === "Posts" ? 0 : 1.5) + (d.r[4] === 0 ? 0.6 : 0) - d.t.length / 90, d.r]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((x) => x[1]); }
function mount(box, focus) {
  const id = "fq" + Math.random().toString(36).slice(2, 6);
  box.innerHTML = `<div class="fq"><label class="sr" for="${id}">Search the site</label><input id="${id}" type="search" placeholder="Try: glutes, plank, sleep, protein" autocomplete="off" enterkeyhint="search"></div><div class="fs" role="group" aria-label="Popular searches">${["Beginner", "Abs", "Back pain", "Protein", "Timer", "Stretch"].map((x) => `<button type="button">${x}</button>`).join("")}</div><div class="fr" aria-live="polite"></div>`;
  const i = $("input", box), o = $(".fr", box); let tm, lim = {};
  const run = () => load().then(() => { const q = i.value.trim(); if (!q) { o.innerHTML = ""; return; } const R = find(q); if (!R.length) { o.innerHTML = `<p>No match for "${esc(q)}". Try one word, like a muscle or a food, or <button type="button" class="lnk" data-max>ask Coach Max</button>.</p>`; return; }
    const by = {}; R.forEach((r) => (by[r[2]] = by[r[2]] || []).push(r)); const top = R.slice(0, 1)[0][2];
    o.innerHTML = Object.keys(by).sort((a, b) => (a === top ? -1 : b === top ? 1 : ORD.indexOf(a) - ORD.indexOf(b))).map((c) => { const n = lim[c] || 5; return `<section><h3>${c}</h3><ul>${by[c].slice(0, n).map((r) => `<li><a href="${esc(r[1])}"><b>${esc(r[0])}</b>${r[4] ? `<small>${LAB[r[4]]}</small>` : ""}</a></li>`).join("")}</ul>${by[c].length > n ? `<button type="button" class="lnk" data-c="${c}">Show ${Math.min(20, by[c].length - n)} more of ${by[c].length}</button>` : ""}</section>`; }).join(""); }).catch(() => (o.innerHTML = "<p>Search didn't load. Refresh the page to try again.</p>"));
  i.addEventListener("input", () => { lim = {}; clearTimeout(tm); tm = setTimeout(run, 90); }); i.addEventListener("focus", load, { once: true });
  box.addEventListener("click", (e) => { const p = e.target.closest(".fs button"), m = e.target.closest("[data-c]"); if (p) { i.value = p.textContent; lim = {}; run(); i.focus(); } if (m) { lim[m.dataset.c] = (lim[m.dataset.c] || 5) + 20; run(); } if (e.target.closest("[data-max]")) { dlg.open && dlg.close(); $("#askB")?.click(); } if (e.target.closest(".fr a") && dlg.open) dlg.close(); });
  if (focus) i.focus(); return i;
}
const dlg = document.createElement("dialog"); dlg.className = "find"; dlg.setAttribute("aria-label", "Search the site"); dlg.innerHTML = '<button type="button" class="fcl" aria-label="Close search">Close</button><div></div><p class="fall"><a href="explore.html">Browse everything by category</a></p>'; document.body.append(dlg);
$(".fcl", dlg).onclick = () => dlg.close(); dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
let inp; const open = () => { const n = $("#nav.open"); if (n) { n.classList.remove("open"); $(".menu-btn").setAttribute("aria-expanded", false); } if (!inp) inp = mount($("div", dlg)); dlg.showModal(); inp.focus(); inp.select(); };
$$("[data-find]").forEach((b) => (b.onclick = open)); document.addEventListener("keydown", (e) => { if (e.key === "/" && !e.target.closest("input,textarea,select,[contenteditable]") && !dlg.open) { e.preventDefault(); open(); } });
const fx = $("#fx"); if (fx) { const i = mount(fx); const q = new URLSearchParams(location.search).get("q"); if (q) { i.value = q; i.dispatchEvent(new Event("input")); } }
}
