// The club, open to look around, with a lock on what needs a paid plan. Only names and still pictures are here:
// the real videos and workouts sit on the members' server, which checks the membership itself.
import { DEMOS, WORKOUTS, PLANS, SIM } from "./clubdata.js";
const $ = (s, r = document) => r.querySelector(s), esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BUY = "https://sorenmckensie.gumroad.com/l/qexvpe?variant=MCKS%20All%20Access%20(Best%20value)", LIB = "https://app.gumroad.com/library";
let tier = ""; try { tier = localStorage.getItem("mcks-tier") || ""; } catch (e) {}
const RANK = { "": 0, member: 1, allaccess: 2 }, opened = (need) => RANK[tier] >= RANK[need];
export const lock = (need, big) => `<span class="lk${big ? " big" : ""}${opened(need) ? " open" : ""}" aria-hidden="true"><svg viewBox="0 0 40 46"><path class="sh" d="M11 21v-8a9 9 0 0 1 18 0v8" fill="none" stroke-width="5" stroke-linecap="round"/><rect x="5" y="20" width="30" height="22" rx="6"/><circle class="kh" cx="20" cy="29" r="3.4"/><path class="kh" d="M18.4 30h3.200l1 7h-5.200z"/></svg></span>`;
const pic = (i) => `background-image:url(img/club/d${(i / 12) | 0}.webp);background-position:${((i % 12) % 4) * (100 / 3)}% ${(((i % 12) / 4) | 0) * 50}%`;

/* ---------- the upgrade window ---------- */
const dlg = document.createElement("dialog"); dlg.className = "lkd"; dlg.setAttribute("aria-labelledby", "lkt"); document.body.append(dlg);
export function ask({ name, need = "allaccess", img = "", what = "" }) {
  const all = need === "allaccess", have = opened(need), up = tier === "member" && all;
  const list = all ? ["All 375 animated demonstrations, with steps and form tips", "49 guided workouts that count your sets and rest", "71 moves on the 3D figure, with muscles and skeleton", "Everything in the Member plan"] : ["A personal 8-week plan that adjusts to you", "A new 4-week program and 30-day challenge every month", "Progress tracking, habits, strength log and reminders", "Dinner planner, recipes and a shopping list", "Guided stretch routines"];
  dlg.innerHTML = `<button type="button" class="lkx" aria-label="Close">×</button><div class="lkh">${img ? `<i style="${img}"></i>` : ""}${lock(need, true)}</div>
  <h2 id="lkt">${esc(name)}</h2><p>${have ? "This is open on your plan." : (what ? esc(what) + " " : "") + (up ? "Upgrade to All Access to open it." : "Join All Access to open it.")}</p>${have ? "" : `<ul class="ticks light">${list.map((x) => `<li>${x}</li>`).join("")}</ul>`}
  <div class="btns">${have ? `<a class="btn btn-lime" href="members.html">Open it in the Members area</a>` : up ? `<a class="btn btn-lime" href="${LIB}" target="_blank" rel="noopener">Upgrade on Gumroad, $25 a month</a><a class="btn btn-line" href="members.html">I've upgraded, unlock it</a>` : `<a class="btn btn-lime" href="${BUY}" target="_blank" rel="noopener">Unlock with All Access, $25 a month</a><a class="btn btn-line" href="members.html">Already paid? Sign in</a>`}</div>
  ${have ? "" : `<p class="note">${up ? "On Gumroad, open your MCKS membership and change the plan to All Access. Then press “Check my plan” in the Members area." : `${all ? "" : "This also opens with Member, $15.99 a month. "}Cancel any time. <a href="membership.html">Compare plans</a>`}</p>`}`;
  $(".lkx", dlg).onclick = () => dlg.close(); if (!dlg.open) dlg.showModal();
}
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-lk]"); if (!b) return; e.preventDefault(); const [k, i] = b.dataset.lk.split(":");
  if (k === "d") ask({ name: DEMOS[i][0], img: pic(+i), what: "Watch it move, with steps and the mistake to avoid." });
  if (k === "w") { const w = WORKOUTS[i]; ask({ name: w[0], img: w[7].length ? pic(w[7][0]) : "", what: `A ${w[1]}-minute guided workout with ${w[6]} moves.` }); }
  if (k === "s") ask({ name: SIM[i][0] + " in 3D", what: "Turn the figure, see through the skin and slow it down." });
  if (k === "x") ask({ name: b.dataset.n, what: b.dataset.w || "" });
  if (k === "m") ask({ name: b.dataset.n, need: "member", what: b.dataset.w || "" }); });

const demo = (i) => `<button type="button" class="lkc" data-lk="d:${i}" aria-label="${esc(DEMOS[i][0])}, ${opened("allaccess") ? "open" : "locked"}"><i style="${pic(i)}"></i>${lock("allaccess")}<b>${esc(DEMOS[i][0])}</b><small>${esc(DEMOS[i][1])}</small></button>`;
const work = (w, i) => `<button type="button" class="lkc wide" data-lk="w:${i}" aria-label="${esc(w[0])}, ${opened("allaccess") ? "open" : "locked"}"><span class="tri">${w[7].map((x) => `<i style="${pic(x)}"></i>`).join("")}</span>${lock("allaccess")}<b>${esc(w[0])}<em>${w[1]} min</em></b><small>${esc(w[2])}, ${esc(w[3].toLowerCase())}</small></button>`;

/* ---------- small rows on other pages ---------- */
document.querySelectorAll("[data-locked]").forEach((el) => { const [k, n] = el.dataset.locked.split(":"); el.classList.add("lkg"); el.innerHTML = k === "demos" ? DEMOS.slice(0, +n).map((_, i) => demo(i)).join("") : WORKOUTS.map((w, i) => [w, i]).filter(([w]) => /Bodyweight|Dumbbells/.test(w[3])).slice(0, +n).map(([w, i]) => work(w, i)).join(""); });

/* ---------- this month's rows on the membership page ---------- */
const MON = { "2027-01": "Build Your Base and Start Where You Are", "2027-02": "Strong Heart and Move More, Sit Less", "2027-03": "Stand Tall and Steady for Spring" }, nm = $("#now-month"); if (nm) { const d = new Date(), k = Object.keys(MON).filter((x) => x <= `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`).pop(); if (k) nm.textContent = MON[k]; }
document.querySelectorAll("#my-training .club-row").forEach((r) => { const im = $("img", r), n = $("h3", r).textContent; if (!im) return; const b = document.createElement("button"); b.type = "button"; b.className = "lkv"; b.dataset.lk = "m"; b.dataset.n = n; b.setAttribute("aria-label", n + (opened("member") ? ", open" : ", locked")); im.before(b); b.append(im); b.insertAdjacentHTML("beforeend", lock("member", true)); });
/* the padlocks printed in the page open for people on the right plan */
if (opened("allaccess")) document.querySelectorAll(".lk.nl").forEach((x) => x.classList.add("open"));

/* ---------- the full look inside, on the Workout Club page ---------- */
const root = $("#inside");
if (root) {
  const TABS = [["sim", "3D simulator"], ["demos", "Demonstrations"], ["workouts", "Workouts"], ["plans", "Weekly plans"], ["training", "My Training"]];
  root.innerHTML = `<div class="ctabs xtabs" role="tablist">${TABS.map(([k, t]) => `<button type="button" role="tab" id="xt-${k}" aria-controls="xp" data-k="${k}">${t}</button>`).join("")}</div><div id="xp" role="tabpanel" class="xp"></div>`;
  const bar = $(".xtabs", root), P = $("#xp"); let cur = "";
  const per = () => (innerWidth <= 820 ? 6 : 12);
  const pager = (host, n, pg, go) => { const d = document.createElement("div"); d.className = "pgr"; d.innerHTML = `<button type="button" ${pg ? "" : "disabled"}>Previous</button><span>Page ${pg + 1} of ${n}</span><button type="button" ${pg < n - 1 ? "" : "disabled"}>Next</button>`; d.firstChild.onclick = () => go(pg - 1); d.lastChild.onclick = () => go(pg + 1); host.append(d); };
  const chips = (names, on, cls = "") => `<div class="lib-chips ${cls}" role="group" aria-label="Filter">${names.map((n) => `<button type="button" class="chip-l" aria-pressed="${n === on}">${esc(n)}</button>`).join("")}</div>`;
  const V = {
    sim() {
      P.innerHTML = `<div class="xs"><div class="xst"><button type="button" class="lkv" data-lk="x" data-n="3D simulator" data-w="Turn the figure, see the muscles and skeleton, and slow any move down." aria-label="3D simulator, ${opened("allaccess") ? "open" : "locked"}"><img src="img/club-sim.webp" alt="The 3D simulator showing a back squat with the working muscles labelled" width="1100" height="608">${lock("allaccess", true)}</button>
        <div class="xb">${["Skin", "Muscles", "Skeleton", "Turn the figure", "Slow motion", "Guided trainer"].map((n) => `<button type="button" class="chip" data-lk="x" data-n="${n}">${n} ${lock("allaccess")}</button>`).join("")}</div></div>
        <div class="xl"><p><strong>${SIM.length} moves in 3D.</strong> They open with All Access. Want to try something now? <a href="exercises.html">29 moves are free</a> in our 2D library.</p><div class="xm">${SIM.map((s, i) => `<button type="button" data-lk="s:${i}"><b>${esc(s[0])}</b><small>${esc(s[1])}</small>${lock("allaccess")}</button>`).join("")}</div></div></div>`;
    },
    demos(f = "All", pg = 0, q = "") {
      const names = ["All", "No equipment", "3D Studio", "Chest", "Shoulders", "Arms", "Core", "Back", "Glutes", "Legs", "Cardio", "Stretches"];
      if (!$("#xq", P)) { P.innerHTML = `<input id="xq" class="xq" type="search" placeholder="Search all 375, e.g. lunge" aria-label="Search the demonstrations"><div class="xc"></div><div class="lkg"></div><div class="xg"></div>`; $("#xq").oninput = (e) => V.demos("All", 0, e.target.value); }
      const L = DEMOS.map((d, i) => i).filter((i) => (f === "All" || (f === "No equipment" ? DEMOS[i][3] : f === "3D Studio" ? DEMOS[i][4] : DEMOS[i][2].includes(f))) && q.toLowerCase().split(/\s+/).every((w) => (DEMOS[i][0] + " " + DEMOS[i][1]).toLowerCase().includes(w))), n = Math.max(1, Math.ceil(L.length / per())); pg = Math.max(0, Math.min(pg, n - 1));
      $(".xc", P).innerHTML = chips(names, f); $(".xc", P).onclick = (e) => { const b = e.target.closest("button"); if (b) { $("#xq").value = ""; const l = $(".lib-chips", P).scrollLeft; V.demos(b.textContent, 0); $(".lib-chips", P).scrollLeft = l; } };
      $(".lkg", P).innerHTML = L.slice(pg * per(), (pg + 1) * per()).map(demo).join("") || "<p>No move with that name. Try one word, like squat.</p>"; const g = $(".xg", P); g.replaceChildren(); if (n > 1) pager(g, n, pg, (x) => V.demos(f, x, q));
    },
    workouts(f = "All", pg = 0) {
      const names = ["All", ...new Set(WORKOUTS.map((w) => w[4]))], L = WORKOUTS.map((w, i) => i).filter((i) => f === "All" || WORKOUTS[i][4] === f), k = innerWidth <= 820 ? 4 : 8, n = Math.ceil(L.length / k); pg = Math.max(0, Math.min(pg, n - 1)); const l = $(".lib-chips", P)?.scrollLeft || 0;
      P.innerHTML = chips(names, f) + `<div class="lkg w4">${L.slice(pg * k, (pg + 1) * k).map((i) => work(WORKOUTS[i], i)).join("")}</div>`; $(".lib-chips", P).scrollLeft = l; $(".lib-chips", P).onclick = (e) => { const b = e.target.closest("button"); if (b) V.workouts(b.textContent, 0); }; if (n > 1) pager(P, n, pg, (x) => V.workouts(f, x));
    },
    plans() { P.innerHTML = `<div class="xpl">${PLANS.map(([t, d]) => `<button type="button" data-lk="x" data-n="${esc(t)}" data-w="${d.length} workouts, planned across your week.">${lock("allaccess")}<b>${esc(t)}</b>${d.map((x, i) => `<span>Day ${i + 1}: ${esc(x)}</span>`).join("")}</button>`).join("")}</div>`; },
    training() { const T = [["A personal 8-week plan", "Built from your goal, days and time. It adjusts to how each session felt.", "img/my-plan.webp"], ["Progress and milestones", "Weekly minutes, measurements, private photos and 16 milestones.", "img/my-progress.webp"], ["This month's program", "Four weeks, three guided workouts and two walks a week.", "img/challenge.webp"], ["30-day challenge", "One short task a day, with a tracker.", "img/real/tying-shoes-track.webp"], ["Weekly planner and habits", "Plan your days, add calendar reminders and watch four weeks fill in.", "img/real/mint-notebook-pen.webp"], ["Strength log", "Write down your lifts and see when you set a new best.", "img/real/hex-dumbbells-on-floor.webp"], ["Meals and recipes", "A week of meals in one tap, recipes and a shopping list by aisle.", "img/real/chop-tomato-pepper.webp"], ["Stretch routines", "Short follow-along routines with a timer.", "img/real/stretch-man-home.webp"]];
      P.innerHTML = `<p>These open with All Access, $25 a month, and with Member, $15.99.</p><div class="lkg w3">${T.map(([n, w, i]) => `<button type="button" class="lkc wide ph" data-lk="m" data-n="${n}" data-w="${w}"><i style="background-image:url(${i})"></i>${lock("member")}<b>${n}</b><small>${w}</small></button>`).join("")}</div>`; },
  };
  const pick = (k, focus) => { if (!V[k]) k = "sim"; cur = k; bar.querySelectorAll("button").forEach((b) => { const on = b.dataset.k === k; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on) { bar.scrollLeft = b.offsetLeft - 40; if (focus) b.focus(); } }); P.style.minHeight = P.offsetHeight + "px"; P.replaceChildren(); P.setAttribute("aria-labelledby", "xt-" + k); V[k](); const y = root.getBoundingClientRect().top; setTimeout(() => (P.style.minHeight = innerWidth > 820 && y < 200 ? "560px" : ""), 30); };
  bar.onclick = (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.k); };
  bar.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const i = TABS.findIndex((t) => t[0] === cur); pick(TABS[(i + d + TABS.length) % TABS.length][0], true); } };
  const h = () => { const k = location.hash.slice(1); if (V[k]) { pick(k); root.scrollIntoView({ block: "start" }); } }; pick("sim"); h(); addEventListener("hashchange", h);
  let w0 = per(); addEventListener("resize", () => { if (per() !== w0) { w0 = per(); pick(cur); } });
}
