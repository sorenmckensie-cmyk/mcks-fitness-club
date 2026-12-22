// Coach Max on the website: a guide that points at things on this page, and Ask Max for workouts, moves and questions.
// Everything runs in the browser. Nothing you type is sent to us.
import { EXERCISES } from "./exercises.js";
const ST = "https://sorenmckensie.gumroad.com/l/";
const $ = (s, r = document) => r.querySelector(s), esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = () => innerWidth <= 820;
const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") + ".html";
document.documentElement.classList.add("js");

/* ---------- pointing guide, one short list per page ---------- */
const GUIDES = {
  "index.html": [
    { sel: '.chip[data-move="pushup"]', say: "{Tap} a move to see it done properly.", tap: 1, hold: 1400 },
    { sel: ".stage .xray", say: "{Tap} Show muscles to see what's working.", tap: 1, hold: 1600, act: () => $("#xray").click() },
    { sel: '.tools .tool[href="workout.html"]', say: "Start here, free. Pick a time and a focus, and I'll run the timer." },
    { sel: ".band-dark .btns .btn-lime", say: "Want a new plan every month? Join here. You can cancel any time.", pose: "thumbs" },
    { sel: "#askB", say: "And {tap} my face whenever you want a workout or an answer.", tag: "Ask me" },
  ],
  "workout.html": [
    { sel: "#w-min", say: "Choose how long you have.", tag: "Choose here" },
    { sel: "#w-focus", say: "Then what you want to train." , tag: "Choose here" },
    { sel: "#w-again", say: "Don't like a move? {Tap} Shuffle moves.", tap: 1 },
    { sel: "#w-go", say: "Press Start workout. I show every move, count the time and tell you when to switch legs.", pose: "thumbs" },
  ],
  "exercises.html": [
    { sel: "#lib-chips button:nth-child(3)", say: "{Tap} a body area.", tap: 1 },
    { sel: "#lib-grid .lib-card", say: "{Tap} a move.", tap: 1, after: 500 },
    { sel: ".lib-d-media .xray", say: "Turn on the working muscles. The steps and the usual mistake are right here too." },
  ],
  "tools.html": [
    { sel: "#tt button:first-child", say: "{Tap} to pick a tool.", tap: 1 },
    { sel: '[data-pre="tabata"]', say: "{Tap} a set-up, or type your own times.", tap: 1 },
    { sel: "#i-go", say: "Press Start. It beeps when it's time to switch, so you can put the phone down.", pose: "thumbs" },
  ],
  "programs.html": [
    { sel: ".item.feature .btn", say: "Start with the free three days. It costs nothing." },
    { sel: "#quiz", say: "Not sure which plan? Answer three questions and I'll pick one for you.", pose: "think" },
  ],
  "membership.html": [
    { sel: ".plan:not(.best) .btn", say: "Member gives you the new plan each month and My Training." },
    { sel: ".plan.best .btn", say: "All Access adds the Workout Club, with every move in 3D." },
    { sel: ".fold summary", say: "{Tap} to compare them line by line.", tap: 1, hold: 900 },
    { sel: "#questions summary", say: "How to cancel, switch plans or find your key is all here.", pose: "think" },
  ],
  "workout-club.html": [
    { sel: ".ctabs button:nth-child(2)", say: "{Tap} to see each part of the club.", tap: 1, hold: 900 },
    { sel: "#xp .lkc", say: "A lock means it needs a paid plan. {Tap} one to see which plan opens it.", tag: "Locked" },
    { sel: ".hero .btn-lime", say: "Get All Access here to use it yourself." },
    { sel: ".hero .btn-line", say: "Already a member? Open it here." },
  ],
  "members.html": [
    { sel: ".mbr", say: "First time? Create an account with the email you used on Gumroad. Then paste the license key from your receipt, once." },
  ],
  "learn.html": [{ sel: ".art-card", say: "{Tap} a question to read the short answer. Each guide names its sources." }],
};
const MORE = { "How do I build a workout?": "workout.html", "How do I look up a move?": "exercises.html", "Which plan should I get?": "programs.html", "How does membership work?": "membership.html", "What's in the Workout Club?": "workout-club.html" };
function guide() {
  close(); const steps = GUIDES[page] || GUIDES["index.html"].slice(-1);
  MaxGuide.run({ title: "How to use this page", steps, again: () => { open(false); say("What do you want to do? I'll take you there and point."); chips(Object.keys(MORE).filter((k) => MORE[k] !== page)); } });
}
function goGuide(p) { if (p === page) return guide(); try { sessionStorage.setItem("mcks-guide", p); } catch (e) {} location.href = p; }

/* ---------- Ask Max ---------- */
const KEY = { Quads: "quads", Glutes: "glutes", Hamstrings: "hams", Calves: "calves", Abs: "abs", Chest: "pecs", Lats: "lats", Traps: "traps", "Lower back": "erectors", Shoulders: "delts", Biceps: "biceps", Triceps: "triceps", Forearms: "forearms" };
const NAMES = Object.fromEntries(Object.entries(KEY).map(([a, b]) => [b, a]));
const SIM = EXERCISES.map((e) => ({ id: e.id, name: e.name, eq: "Bodyweight", cat: e.cat, cue: e.cue, mus: Object.fromEntries(e.mus.map(([m, w]) => [KEY[m] || m, w])) }));
const ctx = { clips: [], guide: {}, workouts: [], sim: SIM, names: NAMES, facts: window.MaxFacts };
const A = (href, t) => `<a class="go" href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
const SITE = [
  [/\b(tabata|interval|hiit|emom)\b.*\b(timer|clock)\b|\b(set|start|open|need|use|have) (a |an |the )?(interval |tabata |workout )?timer\b|^timer$/, "Here's the free interval timer. Pick Tabata or set your own work, rest and rounds.", [["tools.html#timer", "Open the timer"], ["workout.html", "Workout with moves"]]],
  [/\b(1 ?rm|one[- ]rep|rep max|plates?\b.*\bbar|plate (calculator|loader|math))\b/, "Type in a set you've done and I'll estimate your best single. It works out the plates for each side too.", [["tools.html#max", "One-rep max and plates"]]],
  [/\b(heart ?rate|bpm|pulse|cardio) (zones?|calculator|should|target)\b|\bmy (heart rate )?zones?\b/, "Put your age in and you'll see your moderate and hard zones, using the CDC's method.", [["tools.html#heart", "Heart-rate zones"]]],
  [/\bprotein (calculator|target|do i need|per day)|how much protein (should|do) i\b/, "For healthy adults who train, the usual range is 1.4 to 2.0 grams per kilogram of body weight a day (International Society of Sports Nutrition). The tool works yours out.", [["tools.html#protein", "Work out my protein"]]],
  [/\b(personal(ised|ized)?|custom|own) (plan|program)\b|\bplan (for|just for) me\b/, "Members get a personal 8-week plan. You choose the goal, days, time and level, and it adjusts to how each session felt. I can also build you a free one-off workout right now.", [["membership.html#my-training", "See My plan"], ["workout.html", "Build a free workout"]]],
  [/\b(track|log|record|see)\b.*\b(progress|weight|measurements?|photos?|lifts?)\b|\bprogress (photos?|tracker|tracking)\b/, "My Training tracks your minutes, measurements, lifts and milestones. Progress photos stay on your own device. It comes with either plan.", [["membership.html#my-training", "Look inside"]]],
  [/\bremind(er|ers| me)\b/, "In My Training, plan your week and add it to your phone's calendar. You get a reminder 15 minutes before each session.", [["membership.html#my-training", "Look inside"]]],
  [/\b(price|cost|how much (is|does|are)|pay|expensive|cheap)\b(?!.*(protein|sleep|water))/, "The free 3-day plan and the tools on this site cost nothing. Membership is $15.99 a month, or $25 a month with the Workout Club. Programs you keep start at $9.", [["membership.html", "Compare plans"], ["programs.html", "See programs"]]],
  [/\b(cancel|unsubscribe|stop my (membership|subscription))\b/, "Open the membership in your Gumroad library, or the link in your receipt, and choose cancel. You keep access until the end of the month you paid for.", [["https://app.gumroad.com/library", "My Gumroad library"]]],
  [/\b(refund|money back|charged twice|billing)\b/, "Payments go through Gumroad. Reply to your Gumroad receipt or use the contact link on the product page and we'll look at it.", [["https://app.gumroad.com/library", "My Gumroad library"]]],
  [/\b(sign ?in|log ?in|sign ?up|licen[sc]e|my key|account|password)\b/, "Go to the Members area. Use the email you bought with, and paste the license key from your Gumroad receipt once. Please don't type a password or key to me.", [["members.html", "Members area"]]],
  [/\b(join|member(ship)?|subscribe|subscription|all access)\b/, "Members get a new 4-week plan and challenge every month plus My Training. All Access adds the Workout Club with every move in 3D.", [["membership.html", "See the plans"]]],
  [/\b(simulator|workout club|skeleton|x-?ray|3d)\b/, "The Workout Club shows 71 exercises on a 3D figure you can turn, with see-through muscles and a skeleton, plus 370+ demonstrations. It comes with All Access.", [["workout-club.html", "Look inside"]]],
  [/\b(free|kickstart)\b.*\b(plan|program|week|stuff|trial)\b|\bfree\b$/, "Yes. The 3-Day Kickstart, the workout builder, the exercise library and the guides are all free.", [[ST + "kickstart", "Get the free plan"], ["workout.html", "Build a workout"]]],
  [/\bmeals?\b|meal ?plan|recipes?|grocer/, "Healthy Eating Made Simple is $12 to keep: five habits, easy meals and a grocery list. Members also get a dinner planner, 12 recipes and a shopping list in My Training.", [["programs.html", "See the eating guide"], ["membership.html", "See membership"]]],
  [/\b(program|weekly plan|week plan|pdf|bundle)s?\b/, "The free 3-Day Kickstart is a good way to start. After that, answer three quick questions and I'll match you to a plan.", [["programs.html#find", "Find my plan"], [ST + "kickstart", "Get the free plan"]]],
];
let mem = {}, L, voiced = false;
const ic = { mic: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>', up: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/></svg>', x: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, TTS = "speechSynthesis" in window;
document.body.insertAdjacentHTML("beforeend", `<div class="helpers"><button id="howB" type="button" aria-label="How to use this page" title="How to use this page">?</button><button id="askB" type="button"><img src="img/max-face.webp" alt="" width="46" height="46"><span>Ask Max</span></button></div>
<section id="ask" role="dialog" aria-label="Ask Max" hidden><div class="askh"><div class="hd"><img src="img/max-explain.webp" alt=""></div><b>Ask Max</b><button type="button" id="askX" aria-label="Close">${ic.x}</button></div><div id="askL" role="log" aria-live="polite"></div>
<form class="askf" id="askF"><input id="askI" type="text" maxlength="200" placeholder="e.g. 20 minute ab workout" aria-label="Ask Max" autocomplete="off" enterkeyhint="send">${SR ? `<button type="button" id="askMic" aria-label="Speak to Max">${ic.mic}</button>` : ""}<button type="submit" aria-label="Send">${ic.up}</button></form>
<p class="askn">General fitness help, not medical advice.${SR ? " If you use the microphone, your browser turns your speech into text, and some browsers send it to their own service to do that." : ""}</p></section>`);
L = $("#askL");
const add = (h, c) => { const d = document.createElement("div"); d.className = c; d.innerHTML = h; L.append(d); return d; };
const say = (t) => add(esc(t), "ma");
const chips = (a) => a && a.length && add(a.map((x) => `<button type="button">${esc(x)}</button>`).join(""), "mchips");
function open(greet = true) {
  $("#ask").hidden = false; $(".helpers").hidden = true;
  if (greet && !L.children.length) { say("Hey, I'm Max. Tell me what you want to train and how long you've got, or ask me a fitness question."); chips(["20 minute leg workout", "Show me all ab exercises", "How much protein do I need?", "Show me around this page"]); }
  if (!("ontouchstart" in window)) $("#askI").focus({ preventScroll: true });
}
function close() { if (!$("#ask") || $("#ask").hidden) return; stopMic(); if (TTS) speechSynthesis.cancel(); $("#ask").hidden = true; $(".helpers").hidden = false; }
function card(c) {
  if (c.type === "built3d") { const w = c.w, ids = w.steps.slice(1).map((s) => s.ex), n = (i) => EXERCISES.find((e) => e.id === i).name; return `<div class="mw lead"><b>${esc(w.n)}</b><small>No equipment, with a timer</small><ol>${ids.map((i) => `<li>${esc(n(i))}</li>`).join("")}</ol><div class="row">${A(`workout.html?moves=${ids.join(",")}&min=${w.min <= 13 ? 10 : w.min <= 24 ? 20 : 30}`, "Start this workout")}</div></div>`; }
  if (c.type === "sim") return `<div class="mx">${c.items.slice(0, 9).map((i) => `<a href="exercises.html#${i}"><i style="background-image:url(media/${i}.jpg)"></i>${esc(EXERCISES.find((e) => e.id === i).name)}</a>`).join("")}</div>`;
  if (c.type === "src") return `<div class="mlab">Source: ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</div>`;
  if (c.type === "links") return `<div class="ms">${c.items.map(([h, t]) => A(h, t)).join("")}</div>`;
  return "";
}
function reply(q) {
  const t = q.toLowerCase().replace(/[’]/g, "'"), club = { type: "links", items: [["workout-club.html", "See the Workout Club"]] };
  if (MORE[q]) { goGuide(MORE[q]); return null; }
  if (/show me around|how (do|to) .*(use|work).*(page|site|website)|^help$|^how to use/.test(t)) { setTimeout(guide, 500); return { say: "Sure. Follow the arrow." }; }
  const hurt = /pain|hurt|faint|dizzy|pregnan|injur|suicid|kill|starv|purg|steroid|breathe/.test(t);
  if (!hurt) for (const [re, s, l] of SITE) if (re.test(t)) return { say: s, cards: [{ type: "links", items: l }] };
  const kit = /dumb ?bells?|barbells?|kettle ?bells?|\bbands?\b|cables?|machines?|\bgym\b/.test(t) && !/no gym|without/.test(t);
  const r = MaxBrain.answer(kit || /equipment/.test(t) ? t.replace(/(with |using |and )?(a |my |the )?(resistance )?(dumb ?bells?|barbells?|kettle ?bells?|bands?|cables?|machines?|gym)/g, " ") + " no equipment" : /work ?out|routine|exercises|session/.test(t) || (mem.p && /another|harder|easier|shorter|longer/.test(t)) ? q + " no equipment" : q, ctx, mem);
  if (r.p && r.p.mus && r.p.mus.length && (r.cards || []).length) mem = { p: r.p };
  r.cards = (r.cards || []).filter((c) => ["built3d", "sim", "src"].includes(c.type)); r.say = r.say.replace(" I do every rep with you.", "").replace(/ Tap “No equipment”\.?/, "").replace(/, about \d+ minutes/, "");
  r.chips = (r.chips || []).filter((x) => !/dumbbells|band|barbell|No equipment|skeleton|muscles\?|skin|Show the|Slow|From the|weekly plan|Tabata|stretch/i.test(x));
  if (r.act) { const [k, v] = r.act; if (k === "move" && v && EXERCISES.some((e) => e.id === v)) r.cards.unshift({ type: "sim", items: [v] }); else if (k === "move" && v) { r.cards.push(club); } else if (k === "guide" || k === "go" || k === "timer" || k === "quiz" || k === "play" || k === "slow") { r.say = "That's a Workout Club feature. Here on the site I can build you a timed workout or show you a move."; r.cards = [club]; r.chips = ["20 minute full body workout", "Show me a squat"]; } }
  if (kit && r.cards.some((c) => c.type === "built3d" || c.type === "sim")) { r.say = "The free moves here need no equipment, so here's that version. Gym, dumbbell and band moves are in the Workout Club."; r.cards.push(club); }
  if (/^I didn't catch/.test(r.say) && /^(can you )?(show|how|watch|see|what does)/.test(t)) { r.say = "I don't have that one in the free library. The Workout Club has 370+ demonstrations, so look there, or try one of these."; r.cards = [club]; r.chips = ["Show me a squat", "Show me all ab exercises"]; }
  if (/stretch/.test(t) && !r.cards.length && !r.fact) { r.say = "Guided stretch routines are in My Training, which comes with membership."; r.cards = [{ type: "links", items: [["membership.html", "See membership"]] }]; r.chips = ["Should I stretch before training?"]; }
  if (!r.cards.length && !r.fact && !r.urgent && /can't make|couldn't find|no .* exercises/i.test(r.say)) { r.say = "That one needs some equipment. The Workout Club covers it, or I can give you a full body workout with none."; r.cards = [club]; r.chips = ["Full body, no equipment"]; }
  return r;
}
function ask(q) {
  q = q.trim(); if (!q) return; add(esc(q), "mq"); $("#askI").value = ""; const r = reply(q); if (!r) return;
  setTimeout(() => {
    const m = say(r.say); if (r.urgent) m.classList.add("urgent"); for (const c of r.cards || []) { const h = card(c); if (h) add(h, "mc"); } chips(r.chips);
    if (voiced && TTS) { voiced = false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(r.say); u.pitch = 0.85; u.onstart = () => $("#ask").classList.add("talk"); u.onend = u.onerror = () => $("#ask").classList.remove("talk"); speechSynthesis.speak(u); }
    L.scrollTo({ top: Math.max(0, m.offsetTop - L.offsetTop - 64), behavior: still ? "auto" : "smooth" });
  }, still ? 0 : 240);
}
L.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) ask(b.textContent); if (e.target.closest(".mx a") && page === "exercises.html") close(); });
$("#askF").addEventListener("submit", (e) => { e.preventDefault(); ask($("#askI").value); });
$("#askB").onclick = () => open(); $("#howB").onclick = guide; $("#askX").onclick = () => { close(); $("#askB").focus(); };
$("#ask").addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); $("#askB").focus(); } });
document.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => { open(false); ask(b.dataset.ask); }));
document.querySelectorAll("[data-guide]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); guide(); }));
let rec = null; function stopMic() { if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) {} } const m = $("#askMic"); if (m) m.classList.remove("rec"); }
const noMic = () => { stopMic(); say("I can't use the microphone here. Allow it in your browser, or just type to me."); };
if (SR) $("#askMic").onclick = () => { if (rec) return stopMic(); let r; try { r = new SR(); } catch (e) { return noMic(); } rec = r; r.lang = "en-US"; r.interimResults = true; $("#askMic").classList.add("rec"); $("#askI").value = "";
  r.onresult = (e) => { let t = ""; for (const x of e.results) t += x[0].transcript; $("#askI").value = t; }; r.onerror = (e) => { if (/not-allowed|service|audio/.test(e.error)) noMic(); };
  r.onend = () => { const t = $("#askI").value; stopMic(); if (t.trim()) { voiced = true; ask(t); } }; try { r.start(); } catch (e) { stopMic(); } };
let want; try { want = sessionStorage.getItem("mcks-guide"); sessionStorage.removeItem("mcks-guide"); } catch (e) {} if (want === page) setTimeout(guide, 700);
