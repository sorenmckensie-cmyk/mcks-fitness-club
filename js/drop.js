// The limited-time free pack: a real countdown (the members' server decides) and downloads for anyone signed in.
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/"; // the same copy gate.js signs in with
const S = document.querySelector(".drop"), api = document.documentElement.dataset.api, id = S.dataset.id, main = document.getElementById("main"); let end = +S.dataset.end, skew = 0, timer;
const $ = (q) => S.querySelector(q), left = () => end - (Date.now() + skew);
$("[data-when]").textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date(end)) + " your time";
function closed() { clearInterval(timer); main.classList.add("closed"); S.querySelector("h1").textContent = "The 21-Day Reset has moved into the Kit"; $(".lead").textContent = "The free offer closed on 10 January. The whole pack is now part of All Access."; $(".cd-t").textContent = "Still want something free? The plan builder makes you a week right now, with no email needed."; $("[data-go]").innerHTML = '<a class="btn btn-lime" href="start.html">Build my free week</a><a class="btn btn-line" href="kit.html">See the Kit</a>'; }
function tick() { const l = left(); if (l <= 0) return closed(); const s = Math.floor(l / 1000), v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; for (const k in v) $(`[data-${k}]`).textContent = v[k]; }
tick(); if (left() > 0) timer = setInterval(tick, 1000);
fetch(`${api}/free/drop?id=${id}`).then((r) => r.json()).then((d) => { if (d.end) { end = d.end; skew = d.now - Date.now(); tick(); } }).catch(() => {});
// once signed in, the big button goes to the downloads
const go = () => { const a = $("[data-top]"); if (!a) return; const i = document.documentElement.classList.contains("in"); a.href = i ? "#files" : "#join-free"; a.textContent = i ? "Go to your downloads" : "Get the free pack"; };
new MutationObserver(go).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); go();
document.querySelectorAll("[data-f]").forEach((b) => (b.onclick = async () => {
  const m = b.nextElementSibling; m.textContent = "Getting it…"; b.disabled = true;
  try {
    const [{ getApps }, { getAuth }] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js")]), app = getApps().find((a) => a.name === "members"), u = app && getAuth(app).currentUser; if (!u) throw new Error("Please sign in first, then press Download again.");
    const r = await fetch(`${api}/free/drop?id=${id}&f=${b.dataset.f}`, { headers: { Authorization: "Bearer " + (await u.getIdToken()) } });
    if (!r.ok) { const d = await r.json().catch(() => ({})); if (d.closed) { end = 0; closed(); } throw new Error(d.error || "The download didn't work. Please try again."); }
    const n = (/filename="([^"]+)"/.exec(r.headers.get("Content-Disposition") || "") || [])[1] || { plan: "MCKS-21-Day-Reset.pdf", poster: "MCKS-21-Day-Wall-Poster.pdf", wallpapers: "MCKS-Reset-Wallpapers.zip", audio: "MCKS-10-Minute-Audio-Workout.mp3" }[b.dataset.f];
    const a = document.createElement("a"); a.href = URL.createObjectURL(await r.blob()); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); m.textContent = "Saved. Look in your downloads.";
  } catch (e) { m.textContent = e.message === "Failed to fetch" ? "Check your connection and try again." : e.message; }
  b.disabled = false;
}));
