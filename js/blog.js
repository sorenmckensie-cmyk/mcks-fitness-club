// Blog list: search, topics, show more.
import { TOPS, POSTS } from "./blogdata.js";
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let q = "", n = 12, top = new URLSearchParams(location.search).get("topic") || (/^#[1-8]$/.test(location.hash) ? location.hash[1] : "");
// the front page mixes topics so it isn't one long run of the same thing
const mix = () => { const g = TOPS.map(([k]) => POSTS.filter((p) => p[2] === k)), o = []; for (let i = 0; o.length < POSTS.length; i++) for (const l of g) if (l[i]) o.push(l[i]); return o; }, MIX = mix();
function draw() {
  $("#bl-t").innerHTML = [["", "All"], ...TOPS].map(([k, t]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${!q && k === top}">${t}</button>`).join("");
  const w = q.toLowerCase().split(/\s+/).filter(Boolean), l = w.length ? POSTS.filter((p) => w.every((x) => (p[1] + " " + p[3]).toLowerCase().includes(x))) : top ? POSTS.filter((p) => p[2] === top) : MIX;
  $("#bl-g").innerHTML = l.slice(0, n).map((p) => `<a class="bc" href="${p[0]}.html"><i${p[5] ? ' class="ph"' : ""}><img src="${p[4]}" alt="" loading="lazy" width="240" height="150"></i><span><b>${esc(p[1])}</b><small>${esc(p[3])}</small></span></a>`).join("") || "<p>No post on that yet. Try one simple word, such as knees or sleep.</p>"; $("#bl-m").hidden = l.length <= n;
}
$("#bl-t").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; top = b.dataset.k; q = $("#bl-q").value = ""; n = 12; draw(); };
$("#bl-q").oninput = (e) => { q = e.target.value; n = 12; draw(); }; $("#bl-m").onclick = () => { n += 24; draw(); }; draw();

addEventListener("hashchange", () => { if (/^#[1-8]$/.test(location.hash)) { top = location.hash[1]; q = $("#bl-q").value = ""; n = 12; draw(); } });
