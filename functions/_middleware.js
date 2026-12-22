// Adds the owner's published changes to each page as it is served. If anything goes wrong the original page is shown.
import { apply, head } from "../js/blocks.js";
const API = "https://mcks-members.sorenmckensie.workers.dev/site/pub?p=";
export async function onRequest(ctx) {
  const { request, env, next } = ctx, url = new URL(request.url);
  const page = url.pathname.replace(/^\/+|\/+$/g, "").replace(/(^|\/)index(\.html)?$|\.html$/, "") || "index", mine = /^p\/[a-z0-9-]{1,60}$/.test(page);
  if (request.method !== "GET" || !(mine || /^[a-z0-9-]{1,60}$/.test(page)) || page === "editor") return next();
  const asset = (p) => env.ASSETS.fetch(new Request(new URL(p, url)));
  const edits = fetch(API + encodeURIComponent(page), { cf: { cacheTtl: 20, cacheEverything: true }, signal: AbortSignal.timeout(2500) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const h = new Headers(request.headers); h.delete("If-None-Match"); h.delete("If-Modified-Since"); // edits change the page without changing the file
  const res = mine ? await asset("/blank") : await next(new Request(request, { headers: h }));
  if (res.status !== 200 || !/text\/html/.test(res.headers.get("Content-Type") || "")) return res;
  if (url.searchParams.has("raw")) return new Response(res.body, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  const d = await edits;
  if (mine && !(d && d.page)) { const nf = await asset("/404"); return new Response(nf.body, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }); }
  if (!d || (!d.page && !d.all)) return res;
  const copy = res.clone();
  try {
    let s = apply(await res.text(), d.page, d.all); if (mine) s = head(s, d.page.title || "MCKS Fitness Club", d.page.desc || d.page.title || "", url.origin + "/" + page);
    const o = new Headers(copy.headers); ["ETag", "Content-Length", "Last-Modified"].forEach((k) => o.delete(k)); o.set("Cache-Control", "public, max-age=0, must-revalidate"); return new Response(s, { status: 200, headers: o });
  } catch (e) { return copy; }
}
