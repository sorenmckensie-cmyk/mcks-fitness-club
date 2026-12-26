// Country, language, units and money. Works out the country from the clock on the visitor's device: nothing is looked up or sent.
(function () {
  const T = /*TABLE*/{}, $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  let S = {}; try { S = JSON.parse(localStorage.getItem("mcks-loc")) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem("mcks-loc", JSON.stringify(S)); } catch (e) {} };
  const guess = () => { let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} for (const c in T) if (T[c].split("|")[1].split(",").includes(z)) return c; const r = /-([A-Z]{2})\b/.exec(navigator.language || ""); return r && T[r[1]] ? r[1] : ""; };
  const cc = S.c && T[S.c] ? S.c : guess(), us = S.u ? S.u === "us" : ["US", "LR", "MM"].includes(cc) || !cc, money = cc ? T[cc].split("|")[0] : "USD", tr = /translate\.goog$/.test(location.hostname);
  const HOME = "https://mcksfitnessclub.pages.dev/", GO = "https://mcksfitnessclub-pages-dev.translate.goog/";
  window.MCKS_UNITS = us ? "us" : "metric"; if (tr) document.documentElement.classList.add("tr");
  const here = () => location.pathname.replace(/^\//, "");
  const to = (l) => (l === "en" ? HOME + here() : `${GO}${here()}?_x_tr_sl=en&_x_tr_tl=${l}&_x_tr_hl=${l}`);
  const LG = "af am ar az be bg bn bs ca ceb cs cy da de el es et eu fa fi fil fr ga gl gu ha hi hr ht hu hy id ig is it he ja jv ka kk km kn ko ku ky lo lt lv mg mi mk ml mn mr ms mt my ne nl no om pa pl ps pt ro ru rw sd si sk sl sm sn so sq sr st su sv sw ta te tg th tk tr ug uk ur uz vi xh yi yo zh-CN zh-TW zu".split(" ");
  const G = { fil: "tl", he: "iw", jv: "jw" }, own = (l) => { try { const n = new Intl.DisplayNames([l], { type: "language" }).of(l); return n.charAt(0).toLocaleUpperCase(l) + n.slice(1); } catch (e) { return l; } }, eng = (l) => { try { return new Intl.DisplayNames(["en"], { type: "language" }).of(l); } catch (e) { return l; } };
  const PAGE = ["es", "pt", "fr", "de", "it", "nl", "hi", "ar", "id", "ja"];
  /* the settings box */
  let box; const open = () => {
    if (!box) { box = document.createElement("dialog"); box.className = "wd"; box.setAttribute("aria-labelledby", "wd-h"); box.setAttribute("translate", "no");
      const cn = (c) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c); } catch (e) { return c; } }, C = Object.keys(T).map((c) => [c, cn(c)]).sort((a, b) => a[1].localeCompare(b[1])), now = tr ? (new URLSearchParams(location.search).get("_x_tr_tl") || "") : "en";
      box.innerHTML = `<form method="dialog"><h2 id="wd-h">Language and country</h2><label>Language<select id="wd-l"><option value="en">English</option>${LG.map((l) => `<option value="${G[l] || l}" ${(G[l] || l) === now ? "selected" : ""}>${own(l)} (${eng(l)})</option>`).join("")}</select></label><label>Country or area<select id="wd-c"><option value="">Choose</option>${C.map(([c, n]) => `<option value="${c}" ${c === cc ? "selected" : ""}>${n}</option>`).join("")}</select></label><label>Units<select id="wd-u"><option value="us" ${us ? "selected" : ""}>Pounds and feet</option><option value="m" ${us ? "" : "selected"}>Kilos and centimetres</option></select></label><p class="note">Other languages are translated by Google. Prices are shown in your money as a guide, and you pay in US dollars.</p><div class="btns"><button class="btn btn-lime" value="ok">Save</button><button class="btn btn-line" value="">Cancel</button></div></form>`;
      document.body.append(box); $("#wd-c", box).onchange = (e) => { $("#wd-u", box).value = ["US", "LR", "MM"].includes(e.target.value) ? "us" : "m"; };
      box.onclick = (e) => { if (e.target === box) box.close(""); };
      box.addEventListener("close", () => { if (box.returnValue !== "ok") return; S.c = $("#wd-c", box).value; S.u = $("#wd-u", box).value; S.ask = 1; save(); const l = $("#wd-l", box).value; if (l !== now) location.href = to(l); else location.reload(); }); }
    box.returnValue = ""; box.showModal(); };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-world]")) { e.preventDefault(); open(); return; }
    /* on the translated copy, signing in and paying always happen on the real sites */
    const a = tr && e.target.closest("a[href]"); if (!a) return; const h = a.getAttribute("href") || "", n = /gumroad(-|\.|%2E)com/i.exec(h);
    if (n) { e.preventDefault(); e.stopImmediatePropagation(); let u = new URL(a.href); if (/^translate\.google\./.test(u.hostname) && u.searchParams.get("u")) u = new URL(u.searchParams.get("u")); if (/\.translate\.goog$/.test(u.hostname)) u.hostname = u.hostname.replace(/\.translate\.goog$/, "").replace(/--/g, "\u0000").replace(/-/g, ".").replace(/\u0000/g, "-"); [...u.searchParams.keys()].filter((k) => k.startsWith("_x_tr")).forEach((k) => u.searchParams.delete(k)); window.open(u.href, "_blank", "noopener"); }
    else if (/(^|\/)(members|workout|exercises|tools)(\.html)?([?#]|$)/.test(h)) { e.preventDefault(); location.href = HOME + /(members|workout|exercises|tools)/.exec(h)[1]; } }, true);
  /* offer the visitor's own language once */
  const nl = (navigator.language || "en").toLowerCase(), b = nl.split("-")[0], lang = b === "zh" ? (/tw|hk|mo|hant/.test(nl) ? "zh-TW" : "zh-CN") : b === "nb" || b === "nn" ? "no" : b === "tl" ? "fil" : b;
  if (!tr && !S.ask && lang !== "en" && LG.includes(lang) && !$(".wl") && !document.documentElement.classList.contains("translated-ltr")) {
    const d = document.createElement("div"); d.className = "wb"; d.setAttribute("translate", "no"); d.innerHTML = `<a lang="${lang}" href="${PAGE.includes(lang) && !here() ? lang + ".html" : to(G[lang] || lang)}">${own(lang)}</a><button type="button" aria-label="Close">English</button>`; document.body.prepend(d);
    d.addEventListener("click", (e) => { if (e.target.closest("a,button")) { S.ask = 1; save(); if (e.target.closest("button")) d.remove(); } }); }
  /* prices in local money, from the day's rate */
  const P = all(".cost,.price").filter((e) => /\$\d/.test(e.textContent) && !e.closest("[data-nofx]")), api = document.documentElement.dataset.api;
  if (P.length && money !== "USD" && api) fetch(`${api}/free/rate?c=${money}`).then((r) => (r.ok ? r.json() : 0)).then((d) => {
    if (!d || !(d.r > 0)) return; const f = (n) => { const v = n * d.r, o = v >= 20 ? 0 : 2, r = v >= 1000 ? Number(v.toPrecision(3)) : v; try { return new Intl.NumberFormat(navigator.language || "en", { style: "currency", currency: money, minimumFractionDigits: o, maximumFractionDigits: o }).format(r); } catch (e) { return ""; } };
    P.forEach((e) => { const m = /\$(\d+(?:\.\d+)?)/.exec(e.textContent), t = m && f(+m[1]); if (t && +m[1]) { const s = document.createElement("span"); s.className = "lcur"; s.setAttribute("translate", "no"); s.textContent = "about " + t; e.append(s); } });
    const n = document.createElement("p"); n.className = "note lcurn"; n.innerHTML = `Local prices are a guide from the rate on ${new Date(d.at).toLocaleDateString(undefined, { day: "numeric", month: "long" })}. You pay in US dollars, and your bank sets the final rate. Tax may be added at checkout. <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>`; (P[P.length - 1].closest(".wrap") || $("main")).append(n); }).catch(() => {});
})();
