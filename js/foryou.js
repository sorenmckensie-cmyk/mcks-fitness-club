// "Find your starting point": joins what matters for women or men with an age group.
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], D = JSON.parse($("#y-d").textContent), Q = { "age-18-39": "a", "age-40-59": "b", "age-60-plus": "c" };
let w = "", a = "";
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
function draw() {
  $$("[data-w]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.w === w)); $$("[data-a]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a === a));
  const o = $("#yo"); if (a === "young") { o.hidden = true; $("#young").scrollIntoView({ behavior: "smooth" }); return; }
  if (!w && !a) { o.hidden = true; return; } o.hidden = false;
  const A = a && D[a], W = w && D[w], f = A && W ? [A.f[0], A.f[1], W.f[0], W.f[1]] : (A || W).f, p = A && W ? [...A.p.slice(0, 5), ...W.p.slice(0, 5)] : (A || W).p, seen = new Set();
  // leave out posts that don't fit the pair
  const no = w === "men" ? ["menopause-and-strength"] : w === "women" ? ["exercise-for-men-over-50", "myth-soy-lowers-testosterone"] : []; if (w === "women" && a === "age-60-plus") no.push("exercise-and-your-period", "exercise-in-pregnancy-basics", "exercise-after-birth"); if (w === "men" && a === "age-18-39") no.push("exercise-for-men-over-50");
  let F = f; if (w === "men" && a === "age-40-59") F = [A.f[0], A.f[1], A.f[3], W.f[1]]; if (w === "women" && a === "age-60-plus") F = [A.f[0], A.f[1], A.f[2], W.f[1]];
  const L = p.filter(([s]) => !no.includes(s) && !seen.has(s) && seen.add(s)).slice(0, 8), n = [A && A.o, W && W.o].filter(Boolean);
  const more = [w, a].filter(Boolean).map((k) => `<a class="btn btn-line" href="${k}.html">More for ${D[k].n.toLowerCase()}</a>`).join("");
  $("#yo-b").innerHTML = `<h2>${W && A ? `${W.n}, ${A.n.replace("Ages ", "").replace("Ages", "")}` : (W || A).n}</h2><div class="yf">${F.map(([t, x]) => `<article><h3>${t}</h3><p>${x}</p></article>`).join("")}</div><div class="btns"><a class="btn btn-lime" href="start.html?${[w && "who=" + w, Q[a] && "age=" + Q[a]].filter(Boolean).join("&")}">Build my free week</a>${more}</div><h3>Worth reading</h3><ul class="open-l">${L.map(([s, t]) => `<li><a href="${s}.html">${esc(t)}</a></li>`).join("")}</ul>${n.map((x) => `<p class="note">${x}</p>`).join("")}`;
}
$$("[data-w]").forEach((b) => (b.onclick = () => { w = b.dataset.w; draw(); })); $$("[data-a]").forEach((b) => (b.onclick = () => { a = a === b.dataset.a ? "" : b.dataset.a; draw(); }));
