// Page behaviour: menu, tabbed feature rows, the plan finder, the moving strip and the runner that jogs as you scroll.
(function () {
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { if (localStorage.getItem("mcks-free") || localStorage.getItem("mcks-tier")) all(".nav-in").forEach((a) => (a.textContent = "Account")); } catch (e) {}
  const mb = $(".menu-btn"), nav = $("#nav");
  mb.addEventListener("click", () => mb.setAttribute("aria-expanded", nav.classList.toggle("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", false); mb.focus(); } });
  /* feature rows become tabs: one at a time instead of a long page */
  all(".club-rows").forEach((box, bi) => {
    const rows = all(".club-row", box), bar = document.createElement("div"); bar.className = "ctabs"; bar.setAttribute("role", "tablist");
    rows.forEach((r, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.id = `ct${bi}-${i}`; r.id = `cp${bi}-${i}`; b.setAttribute("aria-controls", r.id); r.setAttribute("role", "tabpanel"); r.setAttribute("aria-labelledby", b.id); b.textContent = r.dataset.tab || $("h3", r).textContent; b.onclick = () => pick(i); bar.append(b); });
    bar.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const i = (rows.findIndex((r) => !r.hidden) + d + rows.length) % rows.length; pick(i); bar.children[i].focus(); } });
    function pick(n) { rows.forEach((r, i) => { r.hidden = i !== n; const b = bar.children[i]; b.setAttribute("aria-selected", i === n); b.tabIndex = i === n ? 0 : -1; all("video", r).forEach((v) => (i === n && !still ? v.play().catch(() => {}) : v.pause())); }); const b = bar.children[n]; bar.scrollTo({ left: b.offsetLeft - 40, behavior: still ? "auto" : "smooth" }); }
    box.before(bar); box.classList.add("tabbed"); pick(0);
  });
  /* plan finder: one question at a time */
  const q = $("#quiz");
  if (q) { const f = all("fieldset", q), go = $("#quiz-go"), dots = document.createElement("div"); dots.className = "q-dots"; q.prepend(dots); let n = 0;
    const show = (i) => { n = i; f.forEach((x, k) => (x.hidden = k !== i)); go.hidden = true; dots.innerHTML = `<button type="button" ${i ? "" : "hidden"}>Back</button><span>Question ${i + 1} of ${f.length}</span>`; const b = $("button", dots); b.onclick = () => { $("#quiz-out").replaceChildren(); show(n - 1); }; };
    f.forEach((x, i) => x.addEventListener("click", (e) => { if (!e.target.matches("input")) return; setTimeout(() => { if (i < f.length - 1) { show(i + 1); $("input", f[i + 1]).focus({ preventScroll: true }); } else go.click(); }, still ? 0 : 220); })); show(0); }
  /* every looping clip can be paused */
  const vps = () => all("video[loop]:not([controls])").forEach((v) => { if (v.id === "t-video" || v.closest(".vp")) return; const w = document.createElement("span"); w.className = "vp"; v.before(w); w.append(v); const b = document.createElement("button"); b.type = "button"; b.className = "vp-b"; w.append(b);
    const draw = () => { b.innerHTML = v.paused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'; b.setAttribute("aria-label", v.paused ? "Play the animation" : "Pause the animation"); };
    const flip = () => (v.paused ? v.play().catch(() => {}) : v.pause()); b.onclick = flip; v.addEventListener("click", flip); v.addEventListener("play", draw); v.addEventListener("pause", draw); draw(); }); vps(); window.MCKS_VP = vps;
  /* moving strip can be paused */
  const strip = $(".strip"); if (strip && !still) { const b = document.createElement("button"); b.type = "button"; b.className = "strip-p"; b.textContent = "Pause"; b.setAttribute("aria-label", "Pause the moving strip"); b.onclick = () => { const p = strip.classList.toggle("off"); b.textContent = p ? "Play" : "Pause"; b.setAttribute("aria-label", p ? "Play the moving strip" : "Pause the moving strip"); }; strip.append(b); }
  /* the runner: jogs along the bottom edge as far as you have scrolled, only while you scroll */
  if (!still) { const r = document.createElement("div"); r.className = "runner"; r.setAttribute("aria-hidden", "true"); r.innerHTML = "<i></i>"; document.body.append(r); const i = r.firstChild; let last = scrollY, acc = 0, t = 0;
    addEventListener("scroll", () => { const max = document.documentElement.scrollHeight - innerHeight; if (max < innerHeight * 0.6) return; const y = scrollY, d = y - last; last = y; if (Math.abs(d) > innerHeight) return; acc += Math.abs(d); i.style.backgroundPosition = `${-(Math.floor(acc / 22) % 12) * 100 / 1}% 0`; const room = innerWidth - i.offsetWidth - (innerWidth > 820 ? 260 : 220); i.style.backgroundPositionX = `${(Math.floor(acc / 22) % 12) * (100 / 11)}%`; i.style.transform = `translateX(${8 + room * Math.min(1, y / max)}px) scaleX(${d < 0 ? -1 : 1})`; r.classList.add("on"); clearTimeout(t); t = setTimeout(() => r.classList.remove("on"), 900); }, { passive: true }); }
})();

// Visitor counts for the owner's stats page: no cookies, no personal details. Respects "do not track" settings.
(function () {
  const api = document.documentElement.dataset.api, get = (s, k) => { try { return window[s].getItem(k); } catch (e) { return null; } };
  if (!api || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || get("localStorage", "mcks-owner") || /localhost|127\.0\.0\.1/.test(location.hostname) && !window.MCKS_TEST) return;
  const p = (location.pathname.split("/").pop() || "home").replace(/\.html$/, "").replace(/^index$/, "home").toLowerCase();
  const hit = window.MCKS_HIT = (e, x) => { try { navigator.sendBeacon(api + "/free/hit", JSON.stringify({ e, p, ...x })); } catch (err) {} };
  let ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
  if (!get("sessionStorage", "mcks-visit") && ref !== location.hostname) { try { sessionStorage.setItem("mcks-visit", "1"); } catch (e) {} hit("visit", { r: ref, m: matchMedia("(pointer: coarse)").matches ? 1 : 0 }); }
  hit("view");
  document.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (a && /gumroad\.com\/l\//.test(a.href)) hit(/kickstart/.test(a.href) ? "kick" : "buy"); }, true);
  document.addEventListener("toggle", (e) => { if (e.target.matches && e.target.matches(".pl[open]")) hit("plan"); }, true);
})();

/* real clips play only while they are on screen */
(() => { const L = [...document.querySelectorAll("video[data-loop]")]; if (!L.length || matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection || {}).saveData || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .25 }); L.forEach((v) => io.observe(v)); })();

/* our animations: no right-click save, no dragging off the page, no download button */
(() => { const own = (t) => t && t.matches && (t.matches("video, canvas") || (t.matches("img") && /media\/|img\/club/.test(t.src)) || (t.closest && t.closest(".lib-media,.stage,.vs-m,.strip-item,.mx")));
  for (const k of ["contextmenu", "dragstart"]) addEventListener(k, (e) => { if (own(e.target)) e.preventDefault(); }, true);
  addEventListener("play", (e) => { const v = e.target; if (v.matches && v.matches("video")) { v.setAttribute("controlslist", "nodownload noremoteplayback"); v.disablePictureInPicture = true; } }, true); })();
