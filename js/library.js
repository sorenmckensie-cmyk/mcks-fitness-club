// Exercise library page: filter by body area, tap a move to see it, its muscles and the common mistake.
import { EXERCISES } from "./exercises.js";
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LV = ["", "Beginner", "Regular", "Harder"];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const grid = $("#lib-grid"), chips = $("#lib-chips"), detail = $("#lib-detail");
const cats = ["All", ...new Set(EXERCISES.map((e) => e.cat))];
let cat = "All", pg = 0;
const per = () => (innerWidth <= 820 ? 9 : 12), bar = document.createElement("div"); bar.className = "pgr"; grid.after(bar);

chips.innerHTML = cats.map((c) => `<button class="chip-l" type="button" aria-pressed="${c === cat}">${esc(c)}</button>`).join("");
chips.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  cat = b.textContent; pg = 0; if (!detail.hidden) history.replaceState(null, "", "#library"), route(); chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
});

function draw() {
  const full = EXERCISES.filter((e) => cat === "All" || e.cat === cat), n = Math.ceil(full.length / per()); pg = Math.max(0, Math.min(pg, n - 1)); const list = full.slice(pg * per(), (pg + 1) * per());
  bar.hidden = n < 2; bar.innerHTML = `<button type="button" ${pg ? "" : "disabled"}>Previous</button><span>Page ${pg + 1} of ${n}</span><button type="button" ${pg < n - 1 ? "" : "disabled"}>Next</button>`; bar.firstChild.onclick = () => { pg--; draw(); }; bar.lastChild.onclick = () => { pg++; draw(); };
  grid.innerHTML = list.map((e) => `
    <a class="lib-card" href="#${e.id}" data-id="${e.id}">
      <span class="lib-media"><img src="media/${e.id}.jpg" alt="" loading="lazy" width="640" height="640"></span>
      <span class="lib-name">${esc(e.name)}</span>
      <span class="lib-meta">${esc(e.cat)}, ${LV[e.lvl].toLowerCase()}</span>
    </a>`).join("") + (cat === "All" && pg === n - 1 ? `<a class="lib-more" href="workout-club.html"><b>370+ more moves in the Workout Club</b><span>Gym, bands, dumbbells and stretches.</span><span>See what's inside</span></a>` : "");
  if (!still) grid.querySelectorAll(".lib-card").forEach((a) => {
    const box = a.querySelector(".lib-media"); let v;
    a.addEventListener("pointerenter", () => { v = Object.assign(document.createElement("video"), { src: `media/${a.dataset.id}.mp4`, muted: true, loop: true, playsInline: true, autoplay: true }); box.append(v); });
    a.addEventListener("pointerleave", () => { v && v.remove(); v = null; });
  });
}

function show(id) {
  const e = EXERCISES.find((x) => x.id === id);
  grid.hidden = bar.hidden = !!e; if (!e) { detail.hidden = true; draw(); return; }
  const bars = e.mus.map(([m, w]) => `<li><span>${esc(m)}</span><b style="width:${Math.round(w * 100)}%"></b></li>`).join("");
  detail.hidden = false;
  detail.innerHTML = `
    <div class="lib-d-media">
      <video id="lib-v" src="media/${e.id}.mp4" poster="media/${e.id}.jpg" ${still ? "" : "autoplay"} muted loop playsinline controls width="640" height="640"></video>
      ${e.xray ? `<label class="xray light"><input type="checkbox" id="lib-x"> Show the working muscles</label>` : ""}
    </div>
    <div>
      <h2>${esc(e.name)}</h2>
      <p class="lib-meta" style="padding:0">${esc(e.cat)}, ${LV[e.lvl].toLowerCase()}</p>
      <h3 class="small">How to do it</h3><p>${esc(e.cue)}</p>
      ${e.mistake ? `<h3 class="small">Common mistake</h3><p><strong>${esc(e.mistake)}.</strong> ${esc(e.fix)}.</p>` : ""}
      <h3 class="small">Muscles it works most</h3><ul class="mus">${bars}</ul>
      <div class="up3d"><img src="img/up3d.webp" alt="" width="92" height="92" loading="lazy"><div><b>This is the free drawing. Members get the 3D version.</b><span>Turn it to any side, slow it down and see the real muscles work, on 370+ moves. <a href="membership.html">All Access, $25 a month</a> or <a href="try.html">try a sample</a>.</span></div></div>
      <div class="btns"><a class="btn btn-lime" href="workout.html?moves=${e.id}">Build a workout with it</a><a class="btn btn-line" href="#library">Back to all moves</a></div>
    </div>`;
  const x = $("#lib-x"), v = $("#lib-v");
  if (x) x.addEventListener("change", () => { const n = e.id + (x.checked ? "_xray" : ""); v.poster = `media/${n}.jpg`; v.src = `media/${n}.mp4`; if (!still) v.play().catch(() => {}); });
  document.title = `${e.name}: How to Do It and Muscles Worked | MCKS Fitness Club`;
  if (detail.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
}

draw(); let w0 = per(); addEventListener("resize", () => { if (per() !== w0) { w0 = per(); if (detail.hidden) draw(); } });
const route = () => { const h = location.hash.slice(1); if (h && h !== "library") show(h); else { detail.hidden = true; grid.hidden = false; draw(); } };
addEventListener("hashchange", route); route();
