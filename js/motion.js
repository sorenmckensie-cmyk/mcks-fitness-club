// Motion with a job: a squat you control by scrolling, a price list that adds itself up, and photos that wipe in once.
// Everything is readable without it, and nothing here runs for people who ask their device for less motion.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)], clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => x * x * (3 - 2 * x);
  /* 1. scroll to squat */
  const sec = $("#rep");
  if (sec) {
    const cv = $("canvas", sec), c = cv.getContext("2d"), N = 24, Z = 520, img = {}, steps = all(".rep-s li", sec), count = $(".rep-n b", sec); let look = "b", want = -1, on = false;
    try { look = localStorage.getItem("mcks-fig") === "l" ? "l" : "b"; } catch (e) {}
    const get = (k) => (img[k] = img[k] || Object.assign(new Image(), { src: `media/rep/airsquat-${k}.webp`, onload: () => draw(true) }));
    const cell = (k, i) => { const m = get(k); if (m.complete && m.naturalWidth) c.drawImage(m, (i % 6) * Z, Math.floor(i / 6) * Z, Z, Z, 0, 0, Z, Z); };
    let last = "";
    const draw = (force) => {
      const r = sec.getBoundingClientRect(), p = on ? clamp(-(r.top - 64) / (r.height - innerHeight + 64)) : 0.45, down = ease(clamp(p / 0.3)), up = ease(clamp((p - 0.62) / 0.26)), i = Math.round(down * 11 + up * 12), m = on ? clamp((p - 0.34) / 0.08) * (1 - clamp((p - 0.7) / 0.1)) : 1, s = p < 0.31 ? 0 : p < 0.62 ? 1 : p < 0.88 ? 2 : 3;
      const key = i + "|" + m.toFixed(2) + look; if (key !== last || force) { last = key; c.globalAlpha = 1; cell(look + 0, Math.min(N - 1, i)); if (m > 0) { c.globalAlpha = m; cell(look + 1, Math.min(N - 1, i)); c.globalAlpha = 1; } }
      if (on && s !== want) { want = s; steps.forEach((l, k) => { l.classList.toggle("now", k === s); l.classList.toggle("was", k < s); }); count.textContent = s === 3 ? "1" : "0"; sec.classList.toggle("done", s === 3); }
    };
    const near = new IntersectionObserver((E) => { if (E.some((e) => e.isIntersecting)) { near.disconnect(); get(look + 0); get(look + 1); draw(true); } }, { rootMargin: "500px" }); near.observe(sec);
    if (!still && innerHeight >= 420) { on = true; sec.classList.add("on"); let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; draw(); }); }, { passive: true }); addEventListener("resize", () => draw(true)); }
    all("[data-fig]", sec).forEach((b) => { const set = () => all("[data-fig]", sec).forEach((x) => x.setAttribute("aria-pressed", x.dataset.fig === look)); b.onclick = () => { look = b.dataset.fig; try { localStorage.setItem("mcks-fig", look); } catch (e) {} set(); get(look + 0); get(look + 1); draw(true); }; set(); });
    draw(true);
  }
  if (still || !("IntersectionObserver" in window)) return;
  /* 2. the price list adds itself up */
  const t = $(".stack"); if (t && t.getBoundingClientRect().top > innerHeight * 0.7) { const R = all("tbody tr", t), total = $(".sum td", t), items = R.filter((r) => !r.matches(".sum,.aa")).map((r) => +r.lastElementChild.textContent.slice(1)), end = total.textContent; t.classList.add("wait"); total.textContent = "$0";
    const io = new IntersectionObserver((E) => { if (!E[0].isIntersecting) return; io.disconnect(); let sum = 0; R.forEach((r, k) => setTimeout(() => { r.classList.add("in"); if (k < items.length) total.textContent = "$" + (sum += items[k]); if (r.matches(".sum")) total.textContent = end; }, r.matches(".aa") ? items.length * 170 + 560 : r.matches(".sum") ? items.length * 170 : k * 170)); }, { threshold: 0.35 }); io.observe(t); }
  /* 3. photos wipe in once, only those not yet on screen */
  const P = all(".photos figure, .ycs>a, .svg .svb").filter((e) => e.getBoundingClientRect().top > innerHeight); if (P.length) { P.forEach((e) => e.classList.add("wipe"));
    const io = new IntersectionObserver((E) => { E.filter((e) => e.isIntersecting).forEach((e, k) => { io.unobserve(e.target); setTimeout(() => e.target.classList.add("in"), k * 90); }); }, { threshold: 0.12 }); P.forEach((e) => io.observe(e)); addEventListener("beforeprint", () => P.forEach((e) => e.classList.add("in"))); }
})();
