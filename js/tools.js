// Free training tools: interval timer, one-rep max and plates, heart-rate zones, daily protein. Nothing typed here leaves the page.
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const pick = (k) => { if (!$("#tp-" + k)) k = "timer"; $$("#tt button").forEach((b) => { const on = b.dataset.k === k; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; }); $$(".tp").forEach((s) => (s.hidden = s.id !== "tp-" + k)); };
$$("#tt button").forEach((b, i, a) => { b.onclick = () => { pick(b.dataset.k); try { history.replaceState(null, "", "#" + b.dataset.k); } catch (e) {} }; b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = a[(i + d + a.length) % a.length]; n.click(); n.focus(); } }; });
pick(location.hash.slice(1)); addEventListener("hashchange", () => pick(location.hash.slice(1)));
const num = (s, lo, hi) => { const v = parseFloat($(s).value); return v >= lo && v <= hi ? v : null; };

/* ---------- interval timer ---------- */
const PRE = { tabata: [20, 10, 8], even: [30, 30, 10], minute: [40, 20, 10], long: [60, 30, 6] };
let ac, wl = null, seq = [], i = 0, left = 0, end = 0, tk, on = false, held = false, last = 0;
const beep = (f, d = 0.13) => { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.1; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} };
const awake = async (y) => { try { if (y) wl = await navigator.wakeLock.request("screen"); else if (wl) { await wl.release(); wl = null; } } catch (e) {} };
document.addEventListener("visibilitychange", () => { if (!document.hidden && on && !held) awake(true); });
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const vals = () => [num("#i-w", 5, 600), num("#i-r", 0, 600), num("#i-n", 1, 60)].map((v) => (v === null ? null : Math.round(v)));
function sum() { const [w, r, n] = vals(), ok = w !== null && r !== null && n !== null; $("#i-go").disabled = !ok; $("#i-sum").textContent = ok ? `${n} ${n === 1 ? "round" : "rounds"}, ${clock(n * w + (n - 1) * r)} in total, plus 10 seconds to get ready.` : "Use 5 to 600 seconds of work, 0 to 600 of rest and 1 to 60 rounds."; $$("[data-pre]").forEach((b) => b.setAttribute("aria-pressed", ok && PRE[b.dataset.pre].join() === [w, r, n].join())); }
$$("[data-pre]").forEach((b) => (b.onclick = () => { PRE[b.dataset.pre].forEach((v, k) => ($(["#i-w", "#i-r", "#i-n"][k]).value = v)); sum(); }));
["#i-w", "#i-r", "#i-n"].forEach((s) => ($(s).oninput = sum)); sum();
function draw() { const s = seq[i]; $("#i-t").textContent = left > 99 ? clock(left) : left; $("#i-ring").style.setProperty("--p", (1 - left / s.s) * 100); }
function stage() {
  if (i >= seq.length) { stop(); beep(988, 0.5); $("#i-fin").hidden = false; return; }
  const s = seq[i]; left = last = s.s; end = Date.now() + left * 1000; $("#i-run").classList.toggle("resting", s.k !== "work"); $("#i-lab").textContent = s.k === "ready" ? "Get ready" : s.k === "rest" ? "Rest" : "Work"; $("#i-rd").textContent = `Round ${s.n} of ${seq[seq.length - 1].n}`; beep(s.k === "work" ? 880 : 520, 0.25); draw();
}
function tick() { if (held || !on) return; left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (left !== last) { last = left; if (left > 0 && left <= 3) beep(660, 0.07); if (left <= 0) { i++; stage(); return; } draw(); } }
function hold(p) { held = p; $("#i-p").textContent = p ? "Resume" : "Pause"; if (!p) end = Date.now() + left * 1000; awake(!p); }
function stop() { on = false; held = false; clearInterval(tk); awake(false); $("#i-run").hidden = true; $("#i-set").hidden = false; }
$("#i-go").onclick = () => { const [w, r, n] = vals(); seq = [{ k: "ready", s: 10, n: 1 }]; for (let k = 1; k <= n; k++) { seq.push({ k: "work", s: w, n: k }); if (r && k < n) seq.push({ k: "rest", s: r, n: k + 1 }); } i = 0; on = true; held = false; $("#i-p").textContent = "Pause"; $("#i-fin").hidden = true; $("#i-set").hidden = true; $("#i-run").hidden = false; awake(true); stage(); clearInterval(tk); tk = setInterval(tick, 100); $("#i-p").focus({ preventScroll: true }); };
$("#i-p").onclick = () => hold(!held); $("#i-s").onclick = () => { if (held) hold(false); i++; stage(); }; $("#i-x").onclick = stop;

if (window.MCKS_UNITS === "metric") { ["#o-u", "#b-u", "#p-u"].forEach((x) => { if ($(x)) $(x).value = "kg"; }); $("#o-w").value = 45; $("#p-w").value = 72; }
/* ---------- one-rep max and plates ---------- */
const step = (u) => (u === "kg" ? 2.5 : 5), rnd = (v, s) => Math.round(v / s) * s, f1 = (v) => String(Math.round(v * 100) / 100);
function rm() {
  const w = num("#o-w", 1, 1500), r = num("#o-r", 1, 10), u = $("#o-u").value, out = $("#o-out");
  if (w === null || r === null || r % 1) { out.innerHTML = "<p>Enter a weight you lifted with good form and how many reps you got, from 1 to 10.</p>"; return; }
  const a = r === 1 ? w : w * (1 + r / 30), b = r === 1 ? w : (w * 36) / (37 - r), m = (a + b) / 2, s = step(u);
  out.innerHTML = `<p class="t-big"><strong>About ${Math.round(m)} ${u}</strong></p><p>${r === 1 ? "That is your single." : `Two common formulas put it between ${Math.round(Math.min(a, b))} and ${Math.round(Math.max(a, b))} ${u}.`} The real number can differ by 10 percent or more.</p><table class="compare"><thead><tr><th scope="col">Percent</th><th scope="col">Load on the bar</th></tr></thead><tbody>${[90, 80, 70, 60, 50].map((p) => `<tr><td>${p}%</td><td>${f1(rnd((m * p) / 100, s))} ${u}</td></tr>`).join("")}</tbody></table>`;
}
["#o-w", "#o-r", "#o-u"].forEach((s) => $(s).addEventListener("input", rm)); rm();
const PL = { lb: [45, 35, 25, 10, 5, 2.5], kg: [25, 20, 15, 10, 5, 2.5, 1.25] }, BAR = { lb: [45, 35, 15], kg: [20, 15, 10] }, HT = { 45: 96, 35: 88, 25: 78, 20: 92, 15: 84, 10: 62, 5: 48, 2.5: 38, 1.25: 32 };
function bars() { const u = $("#b-u").value; $("#b-b").innerHTML = BAR[u].map((b) => `<option value="${b}">${b} ${u}</option>`).join(""); $("#b-t").value = u === "kg" ? 60 : 135; plates(); }
function plates() {
  const u = $("#b-u").value, bar = +$("#b-b").value, t = num("#b-t", 1, 1500), out = $("#b-out"); if (t === null) { out.innerHTML = "<p>Enter the total weight you want.</p>"; return; } if (t < bar) { out.innerHTML = `<p>That's less than the bar on its own (${bar} ${u}).</p>`; return; }
  let side = (t - bar) / 2; const use = []; for (const p of PL[u]) while (side >= p - 1e-9) { use.push(p); side -= p; }
  const got = bar + 2 * use.reduce((a, b) => a + b, 0), cnt = [...new Set(use)].map((p) => `${use.filter((x) => x === p).length} × ${p}`).join(", ");
  out.innerHTML = `<p class="t-big"><strong>${use.length ? `Each side: ${cnt} ${u}` : "Just the bar"}</strong></p><div class="plts" aria-hidden="true"><i></i>${use.slice(0, 12).map((p) => `<b style="height:${HT[p]}px">${p}</b>`).join("")}</div>${got !== t ? `<p>Closest you can load is ${f1(got)} ${u}.</p>` : ""}`;
}
$("#b-u").oninput = bars; ["#b-b", "#b-t"].forEach((s) => $(s).addEventListener("input", plates)); bars();

/* ---------- heart rate ---------- */
function hr() { const a = num("#h-a", 18, 100), out = $("#h-out"); if (a === null) { out.innerHTML = "<p>Enter an age from 18 to 100.</p>"; return; } const m = 220 - a, z = (p) => Math.round((m * p) / 100);
  out.innerHTML = `<div class="zones"><div><h3>Moderate</h3><p class="t-big"><strong>${z(64)} to ${z(76)}</strong></p><p>beats a minute. You can talk, but not sing.</p></div><div class="hard"><h3>Hard</h3><p class="t-big"><strong>${z(77)} to ${z(93)}</strong></p><p>beats a minute. You can only say a few words.</p></div></div><p>Estimated maximum: ${m} beats a minute.</p>`; }
$("#h-a").oninput = hr; hr();

/* ---------- protein ---------- */
function pro() { const w = num("#p-w", 30, 700), u = $("#p-u").value, out = $("#p-out"), k = w === null ? null : u === "kg" ? w : w * 0.45359237; if (k === null || k < 30 || k > 300) { out.innerHTML = "<p>Enter your body weight.</p>"; return; } const lo = Math.round(k * 1.4), hi = Math.round(k * 2);
  out.innerHTML = `<p class="t-big"><strong>${lo} to ${hi} grams a day</strong></p><p>Spread over three meals, that's about ${Math.round(lo / 3)} to ${Math.round(hi / 3)} grams each. When people lift, muscle gains level off at around ${Math.round(k * 1.6)} grams a day, so more isn't better.</p>`; }
["#p-w", "#p-u"].forEach((s) => $(s).addEventListener("input", pro)); pro();
