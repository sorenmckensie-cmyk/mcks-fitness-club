// Puts the owner's published changes into a page. Shared by the live site and the editor, so both show the same thing.
// A page is ordinary HTML with <!--[key--> … <!--key]--> around every piece that can be changed.
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const FILES = "https://mcks-members.sorenmckensie.workers.dev/site/f/";
/** Only ordinary web, email and phone links, or pages of this site. */
export const goodLink = (u) => { u = String(u || "").trim(); if (/^(https?:\/\/|mailto:|tel:)[^\s"<>]+$/i.test(u) || /^[a-z0-9][a-z0-9/_-]*(\.html|\.pdf)?([?#][^\s"<>:]*)?$/i.test(u) || /^#[\w-]*$/.test(u) || u === "/") return u; return ""; };
export const goodSrc = (u) => { u = String(u || ""); return /^https:\/\/[^\s"<>]+$/i.test(u) || /^(img|media)\/[\w/.-]+$/.test(u) ? u : ""; };
export const ytId = (u) => (/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/.exec(String(u || "")) || [])[1] || "";
const ext = (h) => (/^https?:/i.test(h) ? ' target="_blank" rel="noopener"' : "");

/** Words are kept as pieces: [text, style letters (b bold, i italic, s small), link]. */
export const runs = (r) => (Array.isArray(r) ? r : [[String(r ?? "")]]).map(([t, f = "", h = ""]) => { let o = esc(t).replace(/\n/g, "<br>"); if (f.includes("s")) o = `<small>${o}</small>`; if (f.includes("i")) o = `<em>${o}</em>`; if (f.includes("b")) o = `<strong>${o}</strong>`; h = goodLink(h); return h ? `<a href="${esc(h)}"${ext(h)}>${o}</a>` : o; }).join("");

const W = { s: 35, m: 60, l: 80, f: 100 };
const img = (b) => { const s = goodSrc(b.src); return s ? `<img src="${esc(s)}" alt="${esc(b.alt)}" loading="lazy"${b.iw ? ` width="${+b.iw}" height="${+b.ih}"` : ""}>` : `<span class="xb-need">Choose a picture</span>`; };
const btn = (b) => (b.label ? `<a class="btn ${b.style === "line" ? "btn-line" : "btn-lime"}" href="${esc(goodLink(b.href) || "#")}"${ext(b.href || "")}>${esc(b.label)}</a>` : "");
export const BLOCKS = {
  heading: { n: "Heading", d: { runs: [["Your heading"]], size: 2 }, h: (b) => { const t = [2, 3].includes(+b.size) ? +b.size : 2; return `<h${t} data-t="runs">${runs(b.runs)}</h${t}>`; } },
  text: { n: "Text", d: { runs: [["Write your text here."]] }, h: (b) => `<p data-t="runs"${b.big ? ' class="xb-big"' : ""}>${runs(b.runs)}</p>` },
  picture: { n: "Picture", d: { src: "", alt: "", size: "f", align: "c" }, h: (b) => { const i = img(b), h = goodLink(b.href), c = b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ""; return `<figure class="xb-fig ${b.align === "l" ? "l" : b.align === "r" ? "r" : ""}" style="width:${W[b.size] || 100}%">${h ? `<a href="${esc(h)}"${ext(h)}>${i}</a>` : i}${c}</figure>`; } },
  button: { n: "Button", d: { label: "Click here", href: "", style: "lime", align: "l" }, h: (b) => `<div class="btns ${b.align === "c" ? "xb-c" : ""}">${btn({ ...b, label: b.label || "Button" })}</div>` },
  side: { n: "Picture and text", d: { src: "", alt: "", title: [["A short title"]], runs: [["Say something about the picture."]], flip: 0, label: "", href: "" }, h: (b) => `<div class="xb-side${b.flip ? " flip" : ""}"><div class="xb-pic">${img(b)}</div><div><h3 data-t="title">${runs(b.title)}</h3><p data-t="runs">${runs(b.runs)}</p>${btn(b)}</div></div>` },
  video: { n: "Video", d: { url: "", src: "" }, h: (b, e) => { const y = ytId(b.url), s = goodSrc(b.src); if (y) return e ? `<div class="xb-vid"><img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt=""><b>▶</b></div>` : `<div class="xb-vid"><iframe src="https://www.youtube-nocookie.com/embed/${y}" title="${esc(b.title || "Video")}" loading="lazy" allowfullscreen allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`; return s ? `<video class="xb-mp4" src="${esc(s)}" controls playsinline preload="metadata"></video>` : `<span class="xb-need">Paste a YouTube link or choose a video</span>`; } },
  file: { n: "File to download", d: { src: "", title: "My file", note: "", label: "Download" }, h: (b) => { const s = goodSrc(b.src); return `<div class="xb-file"><div><strong>${esc(b.title)}</strong>${b.note ? `<span>${esc(b.note)}</span>` : ""}</div>${s ? `<a class="btn btn-lime" href="${esc(s)}" target="_blank" rel="noopener">${esc(b.label || "Download")}</a>` : `<span class="xb-need">Choose a file</span>`}</div>`; } },
  notice: { n: "Notice", d: { runs: [["Something important to say."]] }, h: (b) => `<div class="callout" data-t="runs">${runs(b.runs)}</div>` },
  line: { n: "Line or space", d: { size: "m", line: 1 }, h: (b) => `<div class="xb-gap ${b.size === "s" ? "s" : b.size === "l" ? "l" : ""}">${b.line ? "<hr>" : ""}</div>` },
};
export function blockHtml(id, b, wide, edit) {
  const t = BLOCKS[b && b.type]; if (!t) return ""; const at = `data-k="b-${id}"`, inner = t.h({ ...t.d, ...b }, edit);
  return wide ? `<section class="band xbs${b.bg === "white" ? " band-white" : b.bg === "dark" ? " band-dark on-dark" : ""}" ${at}><div class="wrap">${inner}</div></section>` : `<div class="xb" ${at}>${inner}</div>`;
}

export function parse(html) {
  const root = { k: "", parts: [] }, st = [root], map = {}; let at = 0;
  for (const m of html.matchAll(/<!--(?:\[([\w-]+)|([\w-]+)\])-->/g)) {
    const top = st[st.length - 1]; top.parts.push(html.slice(at, m.index)); at = m.index + m[0].length;
    if (m[1]) { const n = { k: m[1], parts: [], up: top }; top.parts.push(n); st.push(n); map[m[1]] = n; } else if (st.length > 1 && top.k === m[2]) st.pop();
  }
  root.parts.push(html.slice(at)); return { root, map };
}
const out = (n) => n.parts.map((p) => (typeof p === "string" ? p : out(p))).join("");
/** The words inside one piece, as the page was built. */
export const inner = (n) => { const s = out(n); return s.slice(s.indexOf(">") + 1, s.lastIndexOf("</")); };
const setAttr = (n, name, v) => { const s = String(n.parts[0]), e = s.indexOf(">"), t = s.slice(0, e).replace(new RegExp(`\\s${name}="[^"]*"`), ""); n.parts[0] = t.replace(/\s*\/?$/, "") + ` ${name}="${esc(v)}"` + s.slice(e); };

export function apply(html, doc, all, edit = false) {
  const D = doc || {}, { root, map } = parse(html), own = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k);
  for (const k in D.text || {}) if (own(map, k) && !map[k].parts.some((p) => typeof p === "object")) { const s = map[k].parts.join(""), a = s.indexOf(">") + 1, b = s.lastIndexOf("</"); if (a && b >= a) map[k].parts = [s.slice(0, a) + runs(D.text[k]) + s.slice(b)]; }
  for (const k in D.img || {}) if (own(map, k) && goodSrc(D.img[k].src)) { setAttr(map[k], "src", D.img[k].src); if (D.img[k].alt !== undefined) setAttr(map[k], "alt", D.img[k].alt); }
  for (const k in D.link || {}) if (own(map, k) && goodLink(D.link[k])) setAttr(map[k], "href", D.link[k]);
  const lost = []; // a block whose neighbour no longer exists still shows, at the end
  for (const p of Array.isArray(D.place) ? D.place : []) {
    let n; const id = /^b-(\w+)$/.exec(p.k); if (id) { if (!own(D.blocks, id[1])) continue; n = { k: p.k, parts: [blockHtml(id[1], D.blocks[id[1]], p.w, edit)] }; } else { if (!own(map, p.k)) continue; n = map[p.k]; }
    const r = own(map, p.ref) && map[p.ref]; if (!r || !r.up || r === n) { if (id) lost.push(p); continue; }
    let u = r; while (u && u !== n) u = u.up; if (u === n) continue;
    if (n.up) n.up.parts.splice(n.up.parts.indexOf(n), 1);
    r.up.parts.splice(r.up.parts.indexOf(r) + (p.pos === "after" ? 1 : 0), 0, n); n.up = r.up; map[p.k] = n;
  }
  for (const k of D.hide || []) if (own(map, k)) { if (edit) setAttr(map[k], "data-hid", "1"); else if (map[k].up) { const u = map[k].up; u.parts.splice(u.parts.indexOf(map[k]), 1); } }
  let s = out(root);
  if (lost.length) s = s.replace("</main>", () => lost.map((p) => blockHtml(p.k.slice(2), D.blocks[p.k.slice(2)], true, edit)).join("") + "</main>");
  if (all) {
    const b = all.banner; if (b && b.on && b.text) { const h = goodLink(b.href); s = s.replace('<header class="top">', () => `<div class="xb-ban">${esc(b.text)}${h && b.label ? ` <a href="${esc(h)}"${ext(h)}>${esc(b.label)}</a>` : ""}</div><header class="top">`); }
    const mn = (all.menu || []).filter((m) => m.t && goodLink(m.h)).slice(0, 4).map((m) => `<a class="nx" href="${esc(m.h)}"${ext(m.h)}>${esc(m.t)}</a>`).join(""); if (mn) s = s.replace(/(<nav class="nav" id="nav"[^>]*>[\s\S]*?)(<a [^>]*href="members\.html")/, (x, a, c) => a + mn + c);
  }
  return s;
}
/** Title and address of a page the owner added. */
export const head = (s, title, desc, url) => s.replace('<meta name="robots" content="noindex">', "").replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)} | MCKS Fitness Club</title>`).replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (x, a) => a + esc(desc)).replace(/(<meta property="og:title" content=")[^"]*/, (x, a) => a + esc(title)).replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (x, a) => a + esc(url));
