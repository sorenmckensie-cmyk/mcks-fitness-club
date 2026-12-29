// Blog list: search, topics, show more.
import { TOPS, POSTS, FOR } from "./blogdata.js";
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let q = "", n = 12, top = new URLSearchParams(location.search).get("topic") || (/^#[1-8]$/.test(location.hash) ? location.hash[1] : "");
let who = new URLSearchParams(location.search).get("for") || ""; if (!FOR[who]) who = "";
const WHO = [["", "Everyone"], ["women", "Women"], ["men", "Men"], ["age-18-39", "18 to 39"], ["age-40-59", "40 to 59"], ["age-60-plus", "60 and over"], ["young", "Children and teens"]];
// the front page mixes topics so it isn't one long run of the same thing
const mix = () => { const g = TOPS.map(([k]) => POSTS.filter((p) => p[2] === k)), o = []; for (let i = 0; o.length < POSTS.length; i++) for (const l of g) if (l[i]) o.push(l[i]); return o; }, MIX = mix();
function draw() {
  $("#bl-t").innerHTML = [["", "All"], ...TOPS].map(([k, t]) => `<button type="button" class="chip-l" data-k="${k}" aria-pressed="${!q && k === top}">${t}</button>`).join("");
  const w = q.toLowerCase().split(/\s+/).filter(Boolean); let l = w.length ? POSTS.filter((p) => w.every((x) => (p[1] + " " + p[3]).toLowerCase().includes(x))) : top ? POSTS.filter((p) => p[2] === top) : MIX;
  $("#bl-w").innerHTML = WHO.map(([k, t]) => `<button type="button" class="chip-l" data-w="${k}" aria-pressed="${k === who}">${t}</button>`).join(""); if (who) { const o = FOR[who]; l = POSTS.filter((p) => o.includes(p[0]) && (!top || p[2] === top) && w.every((x) => (p[1] + " " + p[3]).toLowerCase().includes(x))).sort((a, b) => o.indexOf(a[0]) - o.indexOf(b[0])); }
  $("#bl-g").innerHTML = l.slice(0, n).map((p) => `<a class="bc" href="${p[0]}.html"><i${p[5] ? ' class="ph"' : ""}><img src="${p[4]}" alt="" loading="lazy" width="240" height="150"></i><span><b>${esc(p[1])}</b><small>${esc(p[3])}</small></span></a>`).join("") || "<p>No post on that yet. Try one simple word, such as knees or sleep.</p>"; $("#bl-m").hidden = l.length <= n;
  for (const s of ["#bl-t", "#bl-w"]) { const r = $(s), a = r.querySelector("[aria-pressed=true]"); if (a) r.scrollLeft = a.offsetLeft - r.offsetLeft - 20; }
  const T = (TOPS.find(([k]) => k === top) || [])[1], W = who && WHO.find(([k]) => k === who)[1];
  $("#bl-n").textContent = `${l.length} ${l.length === 1 ? "post" : "posts"}${q ? ` for “${q.trim()}”` : T ? ` on ${T.toLowerCase()}` : ""}${W ? `, ${W.toLowerCase()}` : ""}`;
  for (const a of document.querySelectorAll(".bl-top .topics a")) a.toggleAttribute("aria-current", !q && a.dataset.top === top);
}
const go = () => $("#posts").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
$(".bl-find").onsubmit = (e) => { e.preventDefault(); $("#bl-q").blur(); go(); };
$(".bl-top .topics").onclick = (e) => { const a = e.target.closest("[data-top]"); if (!a) return; e.preventDefault(); top = a.dataset.top; who = ""; q = $("#bl-q").value = ""; n = 12; history.replaceState(null, "", "#" + top); draw(); go(); };
$("#bl-t").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; top = b.dataset.k; q = $("#bl-q").value = ""; n = 12; draw(); };
$("#bl-w").onclick = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; who = b.dataset.w; top = ""; n = 12; draw(); };
$("#bl-q").oninput = (e) => { q = e.target.value; n = 12; draw(); }; $("#bl-m").onclick = () => { n += 24; draw(); }; draw(); if (top || who) requestAnimationFrame(() => $("#posts").scrollIntoView({ block: "start" }));

addEventListener("hashchange", () => { if (/^#[1-8]$/.test(location.hash)) { top = location.hash[1]; q = $("#bl-q").value = ""; n = 12; draw(); go(); } });

// posts behind the newest videos: the last six that are out
{ const el = $(".vp-l"); if (el) { const V = JSON.parse(el.dataset.v), t = new Date().toLocaleDateString("en-CA"), out = V.filter((v) => v[0] <= t); el.innerHTML = (out.length ? out.slice(-6).reverse() : V.slice(0, 3)).map((v) => `<a href="${v[1]}.html">${esc(v[2])}</a>`).join(""); } }
