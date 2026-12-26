// Food finder: USDA figures for everyday portions.
{
const $ = (s) => document.querySelector(s), NM = { p: ["protein", "g"], f: ["fibre", "g"], fe: ["iron", "mg"], ca: ["calcium", "mg"], k: ["potassium", "mg"], mg: ["magnesium", "mg"], vc: ["vitamin C", "mg"], d: ["vitamin D", "µg"], b12: ["vitamin B12", "µg"], c: ["carbs", "g"], t: ["fat", "g"], s: ["saturated fat", "g"], na: ["sodium", "mg"] }, MEAT = ["Beef", "Pork", "Lamb", "Poultry", "Fish and seafood"];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
fetch("data/foods.json").then((r) => r.json()).then((D) => {
  let n = 12; const fmt = (x) => (x === undefined ? "no figure" : x >= 100 ? Math.round(x).toLocaleString("en-US") : x);
  const draw = (openId) => {
    const q = $("#ff-q").value.trim().toLowerCase(), k = $("#ff-s").value, g = $("#ff-g").value;
    let L = D.filter((f) => (!q || (f.n + " " + f.g).toLowerCase().includes(q.replace(/s$/, ""))) && (!g || (g === "veg" ? !MEAT.includes(f.g) : f.g === g)));
    L.sort((a, b) => (k === "n" ? a.n.localeCompare(b.n) : (b.v[k] ?? -1) - (a.v[k] ?? -1))); const max = k === "n" ? 1 : Math.max(...L.map((f) => f.v[k] || 0), 1e-9), show = k === "n" ? "p" : k;
    $("#ff-c").textContent = L.length ? `${L.length} ${L.length === 1 ? "food" : "foods"}${k === "n" ? "" : `, most ${NM[k][0]} first`}` : "Nothing matches. Try a shorter word.";
    $("#ff-l").innerHTML = L.slice(0, n).map((f) => `<details id="${f.id}"${f.id === openId ? " open" : ""}><summary><span><b>${esc(f.n)}</b><small>${esc(f.p)}, ${f.w} g</small></span><i><u style="width:${k === "n" ? 0 : Math.max(1, (f.v[k] || 0) / max * 100)}%"></u></i><em>${fmt(f.v[show])}${f.v[show] === undefined ? "" : " " + NM[show][1]}${k === "n" ? "<small> protein</small>" : ""}</em></summary><dl>${Object.keys(NM).map((m) => `<div><dt>${NM[m][0]}</dt><dd>${fmt(f.v[m])}${f.v[m] === undefined ? "" : " " + NM[m][1]}</dd></div>`).join("")}</dl></details>`).join("");
    $("#ff-m").hidden = L.length <= n;
  };
  ["#ff-q", "#ff-s", "#ff-g"].forEach((s) => $(s).addEventListener("input", () => { n = 12; draw(); })); $("#ff-m").onclick = () => { n += 24; draw(); };
  const go = () => { const f = D.find((x) => x.id === location.hash.slice(1)); if (f) { $("#ff-q").value = f.n; draw(f.id); $("#ff").scrollIntoView(); } else draw(); }; addEventListener("hashchange", go); go();
}).catch(() => { $("#ff-c").textContent = "The food list didn't load. Refresh the page to try again."; });
}
