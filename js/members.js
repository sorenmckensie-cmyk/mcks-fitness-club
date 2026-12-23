// Members area for any static website: sign-in, "Buy on Gumroad", unlock with the Gumroad license key,
// then show members-only content from Firestore. No framework. Style it with your site's own CSS
// (every element has a "mbr-" class). Uses the SITE OWNER's own Firebase project and worker.
//
// <div id="members"></div>
// <script type="module">
//   import { mountMembers } from "./js/members.js";
//   mountMembers(document.getElementById("members"), {
//     firebaseConfig: { apiKey: "…", authDomain: "…", projectId: "…", appId: "…" },   // the owner's project
//     workerUrl: "https://members.OWNER.workers.dev",                                  // the owner's worker
//     levels: [ { tier: "gold", label: "Gold membership", buyUrl: "https://OWNER.gumroad.com/l/gold" },
//               { tier: "silver", label: "Silver membership", buyUrl: "https://OWNER.gumroad.com/l/silver" } ],
//     words: { title: "Members area" },   // optional: change any text to suit the site's voice
//   });
// </script>

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const WORDS = {
  title: "Members area",
  intro: "Sign in, then unlock with the license key from your Gumroad receipt.",
  email: "Email", password: "Password", signIn: "Sign in", signUp: "Create account", google: "Continue with Google",
  switchToUp: "New here? Create an account", switchToIn: "Already have an account? Sign in",
  forgot: "Forgot password?", resetSent: "Check your email for a link to reset your password.",
  buy: "Join", haveKey: "Already bought? Paste your license key", keyPlaceholder: "XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX", unlock: "Unlock",
  checking: "Checking with Gumroad…", welcome: "Welcome, member.", signOut: "Sign out", empty: "New content is on its way.",
  inactive: "Your membership isn't active.", open: "Open",
};

const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k))); return e; };
const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === "https:" ? x.href : null; } catch (e) { return null; } };
// the key is long, so people can paste the whole line from the receipt: this picks the key out of it
export const tidyKey = (t) => { const m = /[0-9A-F]{8}(?:\s*-\s*[0-9A-F]{8}){3}/i.exec(String(t || "")); return (m ? m[0].replace(/\s+/g, "") : String(t || "").trim()).toUpperCase(); };
const goodKey = (k) => /^[0-9A-F]{8}(-[0-9A-F]{8}){3}$/.test(k);
const held = { get: () => { try { return sessionStorage.getItem("mcks-key") || ""; } catch (e) { return ""; } }, set: (k) => { try { k ? sessionStorage.setItem("mcks-key", k) : sessionStorage.removeItem("mcks-key"); } catch (e) {} } };
let gumroadScript = false;
const loadGumroad = () => { if (gumroadScript) return; gumroadScript = true; const s = document.createElement("script"); s.src = "https://gumroad.com/js/gumroad.js"; s.async = true; document.head.append(s); };

export async function mountMembers(root, { firebaseConfig, workerUrl, levels = [], words = {} }) {
  const W = { ...WORDS, ...words };
  const [{ initializeApp, getApps }, A, F] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")]);
  const app = getApps().find(a => a.name === "members") || initializeApp(firebaseConfig, "members");
  const auth = A.getAuth(app), db = F.getFirestore(app);
  const msg = el("p", "mbr-msg"); msg.setAttribute("aria-live", "polite");
  const show = (text, kind = "") => { msg.textContent = text || ""; msg.className = "mbr-msg " + kind; };
  const box = el("div", "mbr-body"), head = el("h2", "mbr-title", W.title);
  root.replaceChildren(el("section", "mbr", head, msg, box));
  if (levels.some(l => l.buyUrl)) loadGumroad();

  // ---- signed out: email/password and Google
  const remember = (t) => { try { t ? localStorage.setItem("mcks-tier", t) : localStorage.removeItem("mcks-tier"); } catch (e) {} };
  const padlock = () => { const s = el("span", "lk"); s.setAttribute("aria-hidden", "true"); s.innerHTML = '<svg viewBox="0 0 40 46"><path class="sh" d="M11 21v-8a9 9 0 0 1 18 0v8" fill="none" stroke-width="5" stroke-linecap="round"/><rect x="5" y="20" width="30" height="22" rx="6"/><circle class="kh" cx="20" cy="29" r="3.4"/></svg>'; return s; };
  const locked = (title, text, label, href) => { const a = el("a", "mbr-btn mbr-btn-alt", label); a.href = href; if (/^https/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } return el("article", "mbr-item locked", padlock(), el("h3", "", title), el("p", "", text), a); };
  const signedOut = () => { remember(""); try { localStorage.removeItem("mcks-free"); } catch (e) {}
    let up = false;
    const email = el("input", "mbr-input"); email.type = "email"; email.autocomplete = "email"; email.placeholder = W.email;
    const pass = el("input", "mbr-input"); pass.type = "password"; pass.autocomplete = "current-password"; pass.placeholder = W.password;
    const go = el("button", "mbr-btn", W.signIn); const toggle = el("button", "mbr-link", W.switchToUp);
    const forgot = el("button", "mbr-link", W.forgot); const google = el("button", "mbr-btn mbr-btn-alt", W.google);
    const form = el("form", "mbr-form", el("p", "mbr-intro", W.intro), email, pass, go, el("div", "mbr-row", toggle, forgot), google);
    form.addEventListener("submit", async (e) => { e.preventDefault(); show("");
      try { up ? await A.createUserWithEmailAndPassword(auth, email.value.trim(), pass.value) : await A.signInWithEmailAndPassword(auth, email.value.trim(), pass.value); }
      catch (err) { show(friendly(err), "bad"); } });
    toggle.type = forgot.type = google.type = "button";
    toggle.onclick = () => { up = !up; go.textContent = up ? W.signUp : W.signIn; toggle.textContent = up ? W.switchToIn : W.switchToUp; pass.autocomplete = up ? "new-password" : "current-password"; };
    forgot.onclick = async () => { if (!email.value.trim()) return show("Type your email first.", "bad"); try { await A.sendPasswordResetEmail(auth, email.value.trim()); show(W.resetSent, "ok"); } catch (err) { show(friendly(err), "bad"); } };
    google.onclick = async () => { try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); } catch (err) { if (err.code !== "auth/popup-closed-by-user") show(friendly(err), "bad"); } };
    const k = keyField(), kh = el("p", "mbr-hint"); k.value = held.get(); const kSay = () => { const t = tidyKey(k.value); held.set(goodKey(t) ? t : ""); kh.textContent = goodKey(t) ? "Got it. Now sign in or create your account, and your plan opens by itself." : k.value.trim() ? "Keep going. The whole key has four groups of eight characters." : ""; }; k.addEventListener("input", kSay); kSay(); kh.setAttribute("aria-live", "polite");
    const paid = el("details", "mbr-paid", el("summary", "", "Just paid? Start with your license key"), el("p", "", "Copy it from your Gumroad receipt and paste it here. You can paste the whole line."), el("label", "mbr-label", "License key", k), kh); paid.open = location.hash === "#key" || !!k.value;
    box.replaceChildren(paid, form);
  };

  const keyField = () => { const i = el("input", "mbr-input mbr-key"); i.name = "license-key"; i.placeholder = W.keyPlaceholder; i.autocomplete = "off"; i.spellcheck = false; i.setAttribute("autocapitalize", "characters"); i.addEventListener("paste", (e) => { const t = tidyKey(e.clipboardData?.getData("text")); if (goodKey(t)) { e.preventDefault(); i.value = t; i.dispatchEvent(new Event("input")); } }); return i; };
  // a paid member can always see and copy their key here
  const keyBox = (k) => { if (!k) return null;
    const code = el("code", "mbr-code", "••••••••-••••••••-••••••••-" + k.slice(-8)), see = el("button", "mbr-btn mbr-btn-alt", "Show key"), cp = el("button", "mbr-btn mbr-btn-alt", "Copy key"); see.type = cp.type = "button"; let on = false;
    see.onclick = () => { on = !on; code.textContent = on ? k : "••••••••-••••••••-••••••••-" + k.slice(-8); see.textContent = on ? "Hide key" : "Show key"; };
    cp.onclick = async () => { try { await navigator.clipboard.writeText(k); cp.textContent = "Copied"; setTimeout(() => (cp.textContent = "Copy key"), 2000); } catch (e) { on = false; see.onclick(); show("Press and hold the key to copy it."); } };
    return el("article", "mbr-item", el("h3", "", "Your license key"), el("p", "", "It's saved on your account. If you sign out, just sign in again the same way. You won't need to type the key."), code, el("div", "btns", see, cp), el("p", "", "It's also in your Gumroad receipt email. It works for you only, so please don't share it.")); };
  const freeBox = () => { const l = (t, h) => { const a = el("a", "mbr-btn mbr-btn-alt", t); a.href = h; return a; }; return el("article", "mbr-item", el("h3", "", "Your free membership"), el("p", "", "All of this is open on your account."), el("div", "btns", l("Blog", "blog.html"), l("Workout builder", "workout.html"), l("Exercises", "exercises.html"), l("Tools", "tools.html"))); };

  // ---- signed in: buy / unlock, or show the content
  const signedIn = async (user) => {
    show(""); try { localStorage.setItem("mcks-free", "1"); } catch (e) {}
    let m = null; try { const s = await F.getDoc(F.doc(db, "members", user.uid)); m = s.exists() ? s.data() : null; } catch (e) {}
    const out = el("button", "mbr-link", W.signOut); out.type = "button"; out.onclick = () => A.signOut(auth);
    remember(m?.active ? ((m.access || []).includes("allaccess") ? "allaccess" : "member") : "");
    if (!m?.active) {
      const buys = levels.filter(l => safeUrl(l.buyUrl)).map(l => { const a = el("a", "mbr-btn gumroad-button", `${W.buy}: ${l.label || l.tier}`); a.href = safeUrl(l.buyUrl); a.rel = "noopener"; return a; });
      const key = keyField(), was = m?.licenseKey, ended = /has ended|refunded|no longer works/.test(m?.note || ""), failed = /payment failed/.test(m?.note || ""); key.value = held.get() || (failed ? was : "") || "";
      const unlock = el("button", "mbr-btn", W.unlock);
      const form = el("form", "mbr-form", buys.length ? el("div", "mbr-buy", buys) : null, el("label", "mbr-label", ended ? "Joined again? Paste your new license key" : W.haveKey, key), el("p", "mbr-hint", "It's in your Gumroad receipt email. You can paste the whole line, and you only do this once."), unlock);
      form.addEventListener("submit", async (e) => { e.preventDefault(); unlock.disabled = true; show(W.checking);
        try {
          const r = await fetch(workerUrl, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await user.getIdToken() }, body: JSON.stringify({ licenseKey: tidyKey(key.value) }) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d.error || "That didn't work. Please try again.");
          held.set(""); await signedIn(user); show(d.note || "Your plan is open. Your key is saved, so next time you only sign in.", "ok");
        } catch (err) { held.set(""); show(err.message, "bad"); unlock.disabled = false; } });
      box.replaceChildren(...[el("p", "mbr-who", user.email || "", " · ", out), m ? el("p", "mbr-note", ended ? "Your paid membership has ended, so the old license key no longer opens it. To come back, join again on Gumroad. You'll get a new key by email, and you paste that one below. Your account and free membership are still open." : failed ? "Your last payment didn't go through. Update your card in your Gumroad library, then press Unlock to check again. You keep the same key." : W.inactive + (m.note ? " " + m.note : "")) : null, form, freeBox(), el("h3", "", "What the paid plans open"), el("div", "mbr-items", locked("Step-by-step plans", "38 day-by-day plans that carry on from the blog. Member opens 27, All Access opens all of them.", "Look inside", "plans.html"), locked("My Training", "A personal 8-week plan, this month's program and challenge, progress tracking, dinners and recipes. Opens with either plan.", "See what's inside", "workout-club.html#training"), locked("MCKS Workout Club", "The 3D simulator, 375 demonstrations and 49 guided workouts. Opens with All Access.", "Look around", "workout-club.html"))].filter(Boolean));
      if (goodKey(held.get())) form.requestSubmit(); else if (location.hash === "#key") key.focus();
      return;
    }
    held.set("");
    const levelsOpen = ["all", ...(m.access || [m.tier])];
    const items = [];
    for (const t of [...new Set(levelsOpen)]) {
      try { const qs = await F.getDocs(F.collection(db, "tiers", t, "items")); qs.forEach(d => items.push({ id: d.id, ...d.data() })); } catch (e) { /* not allowed or empty */ }
    }
    items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.title).localeCompare(String(b.title)));
    const list = !items.length ? null : el("div", "mbr-items", items.length ? items.map(it => {
      const link = safeUrl(it.link); const a = link ? el("a", "mbr-open", W.open) : null; if (a) { a.href = link; a.target = "_blank"; a.rel = "noopener"; }
      return el("article", "mbr-item" + (it.kind ? " mbr-" + String(it.kind).replace(/[^a-z-]/gi, "") : ""), el("h3", "", it.title || ""), it.text ? el("p", "", String(it.text)) : null, a);
    }) : null);
    // MCKS Workout Club: All Access opens it; Member sees how to unlock it
    let club;
    if ((m.access || []).includes("allaccess")) {
      const go = el("button", "mbr-btn mbr-club-go", "Open the Workout Club");
      go.type = "button";
      go.addEventListener("click", async () => {
        go.disabled = true; go.textContent = "Opening…";
        try { const t = await user.getIdToken(true); window.location.href = workerUrl.replace(/\/$/, "") + "/club/enter#t=" + encodeURIComponent(t); }
        catch (e) { go.disabled = false; go.textContent = "Open the Workout Club"; show("Couldn't open the Workout Club. Please try again.", "bad"); }
      });
      club = el("article", "mbr-item mbr-club", el("h3", "", "MCKS Workout Club"), el("p", "", "The full simulator: 3D muscle view, 370+ animated demonstrations including the MCKS 3D Studio clips, ready-made workouts, the guided trainer and your progress."), go);
    } else {
      const up = el("a", "mbr-btn", "Upgrade on Gumroad"); up.href = "https://app.gumroad.com/library"; up.target = "_blank"; up.rel = "noopener";
      const chk = el("button", "mbr-btn mbr-btn-alt", "Check my plan"); chk.type = "button";
      chk.onclick = async () => { chk.disabled = true; show(W.checking);
        try { const r = await fetch(workerUrl, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await user.getIdToken() }, body: JSON.stringify({ licenseKey: m.licenseKey }) }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "Couldn't check right now."); await signedIn(user); show(d.tier === "allaccess" ? "You're on All Access. The Workout Club is open." : "Gumroad still shows the Member plan. If you just upgraded, wait a minute and try again.", d.tier === "allaccess" ? "ok" : ""); }
        catch (e) { show(e.message, "bad"); chk.disabled = false; } };
      club = el("article", "mbr-item mbr-club locked", padlock(), el("h3", "", "MCKS Workout Club"), el("p", "", "Your plan has My Training. All Access adds the 3D simulator, 375 demonstrations and 49 guided workouts. On Gumroad, open your MCKS membership and change the plan, then press Check my plan."), el("div", "btns", up, chk));
    }
    const free = freeBox();
    const mine = el("button", "mbr-btn", "Open My Training"); mine.type = "button";
    mine.addEventListener("click", async () => { mine.disabled = true; try { const t = await user.getIdToken(true); window.location.href = workerUrl.replace(/\/$/, "") + "/club/enter#to=my&t=" + encodeURIComponent(t); } catch (e) { mine.disabled = false; show("Couldn't open My Training. Please try again.", "bad"); } });
    const training = el("article", "mbr-item", el("h3", "", "My Training"), el("p", "", "Your step-by-step plans, personal 8-week plan, this month's program and challenge, progress and photos, strength log, habits, reminders, dinners, recipes and stretches."), mine);
    box.replaceChildren(...[el("p", "mbr-who", W.welcome, " ", user.email || "", " · ", out), m.note ? el("p", "mbr-note", m.note) : null, training, club, keyBox(m.licenseKey), free, list].filter(Boolean));
  };
  A.onAuthStateChanged(auth, (u) => { head.textContent = u ? "Your account" : W.title; u ? signedIn(u) : signedOut(); });
}

function friendly(err) {
  const c = err?.code || "";
  if (/invalid-credential|wrong-password|user-not-found/.test(c)) return "That email and password don't match.";
  if (/email-already-in-use/.test(c)) return "There's already an account with that email. Sign in instead.";
  if (/weak-password/.test(c)) return "Use a password of at least 6 characters.";
  if (/invalid-email/.test(c)) return "That email address doesn't look right.";
  if (/too-many-requests/.test(c)) return "Too many tries. Please wait a few minutes.";
  if (/network/.test(c)) return "No internet connection. Please try again.";
  if (/unauthorized-domain/.test(c)) return "This website's address isn't added in Firebase (Authentication → Settings → Authorized domains).";
  return err?.message || "Something went wrong. Please try again.";
}
