// Workout music player. data/music.json holds the tracks this page may play.
{
const $ = (s) => document.querySelector(s), A = new Audio(), BASE = document.body.dataset.music || "media/music/"; A.preload = "none";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), t = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`, IC = { p: '<path d="M7 4l13 8-13 8z"/>', s: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' };
let L = [], i = -1;
const mark = () => { const on = !A.paused; $("#mu-p svg").innerHTML = on ? IC.s : IC.p; $("#mu-p").setAttribute("aria-label", on ? "Pause" : "Play"); document.querySelectorAll("#mu [data-i]").forEach((b) => { const me = +b.dataset.i === i; b.setAttribute("aria-pressed", me && on); b.classList.toggle("on", me); }); };
const play = (n) => { i = (n + L.length) % L.length; const x = L[i]; A.src = BASE + x.f; A.play().catch(() => {}); $("#mu-t").textContent = x.t; $("#mu-a").textContent = `${x.a}, ${t(x.d)}`; if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: x.t, artist: x.a, album: "MCKS workout music" }); } };
fetch(document.body.dataset.musicList || "data/music.json").then((r) => r.json()).then((D) => {
  document.querySelectorAll("#mu [data-s]").forEach((s) => { const u = s.querySelector("ul"), T = D.filter((x) => x.g === s.dataset.s); if (!T.length) { s.hidden = true; return; } u.innerHTML = T.map((x) => { const k = L.push(x) - 1; return `<li><button type="button" data-i="${k}" aria-pressed="false"><b>${esc(x.t)}</b><small>${t(x.d)}, ${x.b} beats a minute</small></button><a href="${BASE + x.f}" download aria-label="Download ${esc(x.t)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a></li>`; }).join(""); });
  $("#mu").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; +b.dataset.i === i ? (A.paused ? A.play() : A.pause()) : play(+b.dataset.i); });
}).catch(() => { $("#mu-t").textContent = "The music list didn't load. Refresh to try again."; });
$("#mu-p").onclick = () => (i < 0 ? L.length && play(0) : A.paused ? A.play() : A.pause()); $("#mu-n").onclick = () => L.length && play(i + 1);
$("#mu-v").oninput = (e) => (A.volume = e.target.value / 100); A.volume = 0.8;
$("#mu-r").oninput = (e) => { if (A.duration) A.currentTime = e.target.value / 1000 * A.duration; };
A.ontimeupdate = () => { if (A.duration) $("#mu-r").value = A.currentTime / A.duration * 1000; }; A.onplay = A.onpause = mark; A.onended = () => play(i + 1); A.onerror = () => { if (i >= 0) $("#mu-a").textContent = "That one didn't load. Try the next track."; };
if ("mediaSession" in navigator) { const m = navigator.mediaSession; m.setActionHandler("nexttrack", () => play(i + 1)); m.setActionHandler("previoustrack", () => play(i - 1)); }
}
