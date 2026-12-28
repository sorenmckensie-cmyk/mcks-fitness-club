// Free membership: reading the blog and using the free tools needs a free account (the site's own Firebase sign-in).
// A post's full text isn't in the page. It comes from the members' server once the reader is signed in.
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/", C = JSON.parse(document.getElementById("gate-cfg").textContent), H = document.documentElement;
const main = document.getElementById("main"), body = document.getElementById("post-body"), slug = body && body.dataset.slug, page = main.dataset.gate, openP = page === "open"; // "open" posts are readable by anyone
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
const TXT = { post: ["Read the whole post, free", "One free account opens this post and every other post on the blog."], tool: ["Open it with a free account", "The workout builder, exercise library, training tools and blog all open with one free account."] , drop: ["Join free and download it", "The four files open as soon as you're in. Your account also opens the blog, the workout builder and the training tools."], list: ["Open every post, free", "Join once and the whole blog opens, on any phone or computer."], open: ["Liked this one? Read the rest free", "A free account opens the whole blog, the workout builder and the training tools."] }[openP ? "open" : slug ? "post" : page === "drop" ? "drop" : page === "list" ? "list" : "tool"];
const G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.600 1.200 9.100 3.600l6.800-6.800C35.800 2.400 30.300 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.900 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.1-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.900 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-7.900-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
let up = true, A, auth, box, fresh = false;
const msg = (t, bad) => { const m = box.querySelector(".g-msg"); m.textContent = t || ""; m.className = "g-msg" + (bad ? " bad" : ""); };
const why = (e) => { const c = e && e.code || ""; return /invalid-credential|wrong-password|user-not-found/.test(c) ? "That email and password don't match." : /email-already-in-use/.test(c) ? "You already have an account with that email. Press “Sign in” below." : /weak-password/.test(c) ? "Use at least 6 characters for your password." : /invalid-email/.test(c) ? "Please check your email address." : /too-many/.test(c) ? "Too many tries. Please wait a few minutes." : /popup-blocked/.test(c) ? "Your browser blocked the Google window. Allow pop-ups, or use your email." : "That didn't work. Check your connection and try again."; };
function draw() {
  if (!box) {
    box = document.createElement("section"); box.className = "gate"; box.id = "join-free"; box.setAttribute("aria-labelledby", "g-t");
    box.innerHTML = `<div class="g-in"><img src="img/max-wave.webp" alt="" width="150" height="150" onerror="this.remove()"><div><h2 id="g-t">${TXT[0]}</h2><p>${TXT[1]} No card, no trial that runs out.</p><ul class="ticks g-ul"><li>The whole blog, sources included</li><li>A workout builder with a timer</li><li>29 animated exercises and all the free tools</li></ul>
      <button type="button" class="btn btn-line g-g">${G} Continue with Google</button><p class="g-or">or use your email</p>
      <form novalidate><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="pw" type="password" autocomplete="new-password" minlength="6" required></label>
      <label class="su-consent g-c"><input type="checkbox" name="news"> Email me the weekly workout too. I can unsubscribe any time.</label><button class="btn btn-lime" type="submit">Join free</button></form>
      <p class="g-msg" aria-live="polite"></p><p class="g-alt"><button type="button" class="g-sw">Already joined? Sign in</button><button type="button" class="g-fo" hidden>Forgot password?</button></p>
      <p class="note">We keep your email address to sign you in. See <a href="legal.html">privacy</a>. Already paying for a plan? Use the same sign-in.</p></div></div>`;
    openP ? document.querySelector(".after").after(box) : slug ? body.before(box) : page === "list" ? document.getElementById("blog-join").append(box) : main.querySelector("section.hero").after(box);
    const f = box.querySelector("form"), q = (s) => box.querySelector(s);
    q(".g-sw").onclick = () => { up = !up; q("[type=submit]").textContent = up ? "Join free" : "Sign in"; q(".g-sw").textContent = up ? "Already joined? Sign in" : "New here? Join free"; q(".g-c").hidden = !up; q(".g-fo").hidden = up; f.pw.autocomplete = up ? "new-password" : "current-password"; msg(""); };
    q(".g-g").onclick = async () => { if (!A) return msg("One moment, still loading."); try { const r = await A.signInWithPopup(auth, new A.GoogleAuthProvider()); fresh = !!(A.getAdditionalUserInfo(r) || {}).isNewUser; if (fresh && window.MCKS_HIT) MCKS_HIT("google"); if (fresh && up && f.news.checked) news(r.user.email); welcome(); } catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code)) msg(why(e), true); } };
    q(".g-fo").onclick = async () => { if (!f.email.value.trim()) return msg("Type your email first.", true); try { await A.sendPasswordResetEmail(auth, f.email.value.trim()); msg("Check your email for a link to set a new password."); } catch (e) { msg(why(e), true); } };
    f.onsubmit = async (e) => { e.preventDefault(); if (!A) return msg("One moment, still loading."); const em = f.email.value.trim(), b = q("[type=submit]"); if (!em || !f.pw.value) return msg("Fill in your email and password.", true); b.disabled = true; msg("One moment…");
      try { if (up) { fresh = true; await A.createUserWithEmailAndPassword(auth, em, f.pw.value); if (window.MCKS_HIT) MCKS_HIT("free"); if (f.news.checked) news(em.toLowerCase()); } else await A.signInWithEmailAndPassword(auth, em, f.pw.value); welcome(); } catch (x) { fresh = false; msg(why(x), true); } b.disabled = false; };
  }
  box.hidden = false; H.classList.remove("in"); H.classList.add("out"); lockRest(true);
}
const lockRest = (on) => { if (!slug && page !== "drop" && page !== "list") main.querySelectorAll(":scope > section.band").forEach((s) => (s.inert = on)); };
async function news(email) { try { const F = await import(SDK + "firebase-firestore.js"); await F.addDoc(F.collection(F.getFirestore(auth.app), "subscribers"), { email, source: "free-account", at: F.serverTimestamp() }); } catch (e) {} }
function welcome() { if (!fresh || document.querySelector(".g-hi")) return; const d = document.createElement("div"); d.className = "callout g-hi"; d.setAttribute("role", "status"); d.innerHTML = `<strong>You're in.</strong> Everything free is open: the <a href="blog.html">blog</a>, <a href="workout.html">workout builder</a>, <a href="exercises.html">exercise library</a> and <a href="tools.html">tools</a>. When you want a day-by-day plan, <a href="plans.html">see what the paid plans add</a>.`; (openP ? box : slug ? body : main.querySelector("section.hero").nextElementSibling || main).before(d); }
function open() { H.classList.remove("out"); H.classList.add("in"); if (box) box.hidden = true; lockRest(false); }
function track() {
    let l = []; try { l = JSON.parse(store.get("mcks-read") || "[]"); } catch (e) {} if (!l.includes(slug)) { l.push(slug); store.set("mcks-read", JSON.stringify(l.slice(-300))); }
    const h = document.querySelector(".promo .p-n"); if (h && l.length >= 3 && !store.get("mcks-tier")) h.textContent = `That's ${l.length} posts read. Ready to put one to work?`;
}
// the moving demonstrations play while they're on screen, unless the visitor prefers less motion
if (openP) {
  const V = [...document.querySelectorAll(".demo video")];
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion:reduce)").matches) V.forEach((v) => (v.controls = true));
  else {
    const O = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting: on }) => (on ? v.play().catch(() => {}) : v.pause())), { threshold: 0.4 });
    V.forEach((v) => O.observe(v)); // pausing by hand is handled by the site's own pause button (site.js)
  }
}
if (openP) { track(); addEventListener("load", () => window.MCKS_HIT && MCKS_HIT("read")); }
// one free thing and one All Access feature, placed between sections of an open post (postoffers.py chooses them). Paying members don't see them.
function offers() {
  if (!body || store.get("mcks-tier") || body.querySelector(".of")) return;
  const h = [...body.querySelectorAll("h2")].filter((x) => !/^(sources|quick questions|moves to try)$/i.test(x.textContent.trim())), put = (id, i) => { const t = document.getElementById(id); if (t && h[i]) h[i].before(t.content.cloneNode(true)); };
  if (h.length > 3) { if (!body.querySelector(".try")) put("of-f", 2); put("of-p", Math.max(4, Math.min(5, h.length - 1))); }
}
if (openP) offers();
async function post(user) {
  if (body.dataset.done) return; body.innerHTML = '<p class="note">Opening the post…</p>';
  try { const r = await fetch(C.api + "/free/post?slug=" + encodeURIComponent(slug), { headers: { Authorization: "Bearer " + (await user.getIdToken()) } }), d = await r.json(); if (!r.ok) throw new Error(d.error);
    body.innerHTML = d.html.replaceAll("%IMG%", "img/lib/"); body.dataset.done = 1; if (window.MCKS_HIT) MCKS_HIT("read"); document.querySelectorAll(".after").forEach((x) => (x.hidden = false));
    offers(); track();
  } catch (e) { body.innerHTML = `<div class="callout">The post didn't load. <button type="button" class="btn btn-line">Try again</button></div>`; body.querySelector("button").onclick = () => post(user); }
}
if (!H.classList.contains("in")) draw();
try {
  const [{ initializeApp, getApps }, M] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js")]); A = M;
  auth = A.getAuth(getApps().find((a) => a.name === "members") || initializeApp(C.fb, "members"));
  A.onAuthStateChanged(auth, (u) => { if (u) { store.set("mcks-free", "1"); open(); if (slug && !openP) post(u); } else { store.set("mcks-free", null); store.set("mcks-tier", null); if (slug && !openP) { body.innerHTML = ""; delete body.dataset.done; document.querySelectorAll(".after").forEach((x) => (x.hidden = true)); } draw(); } });
} catch (e) { draw(); msg("The sign-in didn't load. Check your connection and refresh the page.", true); }
