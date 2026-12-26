// Free workout builder and guided timer. Saves finished workouts on this device so visitors see their streak.
import { EXERCISES } from "./exercises.js";
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

const FOCUS = {
  full: ["airsquat", "pushup", "bridge", "bwlunge", "plank", "birddog", "climber", "kneepush", "superman", "deadbug"],
  core: ["plank", "deadbug", "birddog", "crunch", "reversecrunch", "hollow", "legraise", "climber"],
  legs: ["airsquat", "bwlunge", "calfraise", "bridge", "slbridge", "bwgoodmorning", "standkick", "donkeykick", "slcalf"],
  upper: ["pushup", "kneepush", "pikepush", "superman", "swimmers", "cobra", "armcircles", "invrow"],
  cardio: ["highknees", "march", "jog", "climber", "bearcrawl", "airsquat", "bwlunge", "armcircles", "plank"],
};
const WARM = ["jog", "armcircles", "bwgoodmorning"];
const LEVEL = { easy: { work: 30, rest: 30, max: 1 }, regular: { work: 40, rest: 20, max: 2 }, hard: { work: 45, rest: 15, max: 3 } };

// moves that train one leg at a time: the timer calls "switch sides" halfway
const ONE_SIDE = new Set(["slbridge", "donkeykick", "standkick", "slcalf"]);
let plan = [];
// a workout from Ask Max or the library arrives as ?moves=a,b,c&min=20
const Q = new URLSearchParams(location.search); let own = (Q.get("moves") || "").split(",").filter((id) => byId[id]).slice(0, 8);
if (own.length && /^(10|20|30)$/.test(Q.get("min") || "")) $("#w-min").value = Q.get("min");
if (own.length && /^(easy|regular|hard)$/.test(Q.get("lvl") || "")) $("#w-lvl").value = Q.get("lvl"); // from the free plan builder
const warmQ = (Q.get("warm") || "").split(",").filter((id) => byId[id]).slice(0, 3);
function build() {
  const mins = +$("#w-min").value, focus = $("#w-focus").value, lv = LEVEL[$("#w-lvl").value];
  let pool = FOCUS[focus].filter((id) => byId[id] && byId[id].lvl <= lv.max);
  pool = pool.sort(() => Math.random() - 0.5);
  if (own.length) pool = own.length < 4 ? [...own, ...pool.filter((x) => !own.includes(x))].slice(0, 5) : own; else pool = pool.slice(0, mins <= 10 ? 4 : 5);
  const warm = (own.length && warmQ.length ? warmQ : WARM).map((id) => ({ id, secs: 30, label: "Warm-up" }));
  const round = (lv.work + lv.rest) * pool.length;
  const rounds = Math.max(1, Math.round((mins * 60 - 90) / round));
  plan = [...warm];
  for (let r = 1; r <= rounds; r++) for (const id of pool) { plan.push({ id, secs: lv.work, label: `Round ${r} of ${rounds}` }); plan.push({ id: "rest", secs: lv.rest, label: "Rest" }); }
  plan.pop();
  const total = plan.reduce((a, s) => a + s.secs, 0);
  $("#w-plan").innerHTML = `
    <p class="w-sum"><strong>${Math.round(total / 60)} minutes</strong>: a ${warm.length * 30}-second warm-up, then ${rounds} round${rounds > 1 ? "s" : ""} of ${pool.length} moves. ${lv.work} seconds on, ${lv.rest} seconds rest.</p>
    <ol class="w-list">${pool.map((id) => `<li><img src="media/${id}.jpg" alt="" width="64" height="64" loading="lazy"><span><b>${esc(byId[id].name)}</b><br>${esc(byId[id].cue)}</span></li>`).join("")}</ol>
    <div class="btns"><button class="btn btn-lime" id="w-go" type="button">Start workout</button><button class="btn btn-line" id="w-again" type="button">Shuffle moves</button></div>`;
  $("#w-go").onclick = start; $("#w-again").onclick = () => { own = []; build(); };
}

// ---- guided timer
let i = 0, left = 0, tick = null, paused = false, ac = null;
const beep = (f = 880, d = 0.12) => { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} };
// pausing freezes the clock and the figure; skipping or starting again always plays
let wl = null; const awake = async (on) => { try { if (on) { wl = await navigator.wakeLock.request("screen"); } else if (wl) { await wl.release(); wl = null; } } catch (e) {} };
function hold(p) { paused = p; $("#t-pause").textContent = p ? "Resume" : "Pause"; $("#w-run").classList.toggle("held", p); const v = $("#t-video"); if (p) v.pause(); else if (!still && v.src) v.play().catch(() => {}); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("#w-run").hidden) awake(true); });
function start() { i = 0; awake(true); $("#w-run").hidden = false; $("#w-setup").hidden = true; step(); $("#w-run").scrollIntoView({ block: "start" }); }
function step() {
  if (paused) hold(false);
  if (i >= plan.length) return done();
  const s = plan[i]; left = s.secs;
  const nx = plan.slice(i + 1).find((x) => x.id !== "rest");
  $("#t-label").textContent = s.label;
  $("#t-name").textContent = s.id === "rest" ? "Rest" : byId[s.id].name;
  $("#t-cue").textContent = s.id === "rest" ? "Breathe and shake it out." : byId[s.id].cue + (ONE_SIDE.has(s.id) ? " Start on one leg; we'll tell you when to switch." : "");
  $("#t-next").textContent = nx ? "Next: " + byId[nx.id].name : "Last one. Finish strong.";
  const v = $("#t-video"), show = s.id === "rest" ? (nx ? nx.id : null) : s.id;
  if (show) { v.poster = `media/${show}.jpg`; if (!still) { v.src = `media/${show}.mp4`; v.play().catch(() => {}); } }
  $("#w-run").classList.toggle("resting", s.id === "rest");
  beep(s.id === "rest" ? 520 : 880); draw();
  clearInterval(tick); tick = setInterval(() => { if (paused) return; left--; const s = plan[i]; if (ONE_SIDE.has(s.id) && left === Math.floor(s.secs / 2)) { beep(990, 0.25); $("#t-cue").textContent = "Switch sides now. Same move, other leg."; }
    if (left <= 3 && left > 0) beep(660, 0.07); if (left <= 0) { i++; step(); } else draw(); }, 1000);
}
function draw() {
  const s = plan[i]; $("#t-time").textContent = left;
  $("#t-ring").style.setProperty("--p", (1 - left / s.secs) * 100);
  $("#t-prog").style.width = Math.round((i / plan.length) * 100) + "%";
}
function done() {
  awake(false); $("#t-video").pause();
  clearInterval(tick); beep(988, 0.25);
  const log = save();
  $("#w-run").hidden = true; $("#w-done").hidden = false;
  $("#d-streak").textContent = streak(log); $("#d-total").textContent = log.length;
  $("#w-done").scrollIntoView({ block: "start" });
}
$("#t-pause").onclick = () => hold(!paused); $("#t-video").onclick = () => hold(!paused);
$("#t-skip").onclick = () => { i++; step(); };
$("#t-stop").onclick = () => { hold(false); $("#t-video").pause(); awake(false); clearInterval(tick); $("#w-run").hidden = true; $("#w-setup").hidden = false; };
$("#d-again").onclick = () => { $("#w-done").hidden = true; $("#w-setup").hidden = false; build(); };

// ---- progress kept on this device only
const KEY = "mcks-log-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
function save() { const log = load(); const d = new Date(); log.push({ day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, focus: $("#w-focus").value, mins: +$("#w-min").value }); try { localStorage.setItem(KEY, JSON.stringify(log.slice(-400))); } catch (e) {} return log; }
function streak(log) {
  const days = new Set(log.map((x) => x.day)); let n = 0; const d = new Date();
  const key = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!days.has(key(d))) d.setDate(d.getDate() - 1);
  while (days.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const prior = load(); if (prior.length) { $("#w-history").hidden = false; $("#h-total").textContent = prior.length; $("#h-streak").textContent = streak(prior); }

["#w-min", "#w-focus", "#w-lvl"].forEach((s) => $(s).addEventListener("change", () => { if (s === "#w-focus") own = []; build(); }));
build();
