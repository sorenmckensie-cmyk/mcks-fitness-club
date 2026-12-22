// Gumroad memberships for a website — Cloudflare Worker (free plan).
//
// A visitor signs in on the website (Firebase Auth), buys on Gumroad, and types the license key from their
// Gumroad receipt. This worker checks the key with Gumroad and records the membership in Firestore
// (members/{uid}). Firestore rules then let active members read members-only content. Every day the worker
// re-checks every member, so refunds, disputes, ended or unpaid subscriptions lose access automatically.
//
// Settings → Variables and Secrets (all belong to the SITE OWNER's own accounts):
//   FIREBASE_PROJECT_ID   their Firebase project id
//   ALLOWED_ORIGINS       their website address(es), comma separated, no slash at the end
//   GUMROAD_PRODUCTS      their Gumroad product ids and the level each gives, e.g.  "AbC123==:gold+silver, XyZ789==:silver"
//                         ("gold+silver" = level gold, and it also opens everything for silver)
//                         (product id: Gumroad product → Content → License key module → "product_id")
//   GOOGLE_SERVICE_ACCOUNT  (Secret) the whole JSON key of a Firebase service account in THEIR project
//                         (Firebase → Project settings → Service accounts → Generate new private key)
//   GUMROAD_TIERS         (optional) membership tiers inside ONE Gumroad product, matched against the purchase's
//                         tier name, e.g. "All Access:allaccess+member, Member:member". First match wins, so list the
//                         longer/higher tier first. Products with no matching tier use their GUMROAD_PRODUCTS levels.
// Triggers → Cron Triggers: add "17 6 * * *" (daily re-check).

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let jwksCache = { keys: null, at: 0 };
let tokenCache = { token: null, exp: 0 };

// ------------------------------------------------------------------ small helpers
const enc = new TextEncoder();
export function b64urlToBytes(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
const bytesToB64url = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jsonB64url = (o) => bytesToB64url(enc.encode(JSON.stringify(o)));

export function parseProducts(text) {
  return String(text || "").split(",").map(s => s.trim()).filter(Boolean).map(s => {
    const i = s.lastIndexOf(":"); // product ids can contain "=" but not ":"
    const levels = (i > 0 ? s.slice(i + 1) : "member").split("+").map(x => x.trim().toLowerCase()).filter(Boolean);
    return { id: (i > 0 ? s.slice(0, i) : s).trim(), tier: levels[0] || "member", access: levels.length ? levels : ["member"] };
  });
}

/** Decides whether a Gumroad purchase still gives access. Cancelled subscriptions keep access until they end. */
export function accessFrom(purchase) {
  if (!purchase) return { active: false, reason: "No purchase found for that key." };
  if (purchase.refunded) return { active: false, reason: "This purchase was refunded." };
  if (purchase.chargebacked || purchase.disputed) return { active: false, reason: "This purchase is disputed." };
  if (purchase.subscription_ended_at) return { active: false, reason: "This membership has ended." };
  if (purchase.subscription_failed_at) return { active: false, reason: "The last membership payment failed. Update your card on Gumroad, then try again." };
  return { active: true, reason: purchase.subscription_cancelled_at ? "Cancelled: access continues until the paid period ends." : "" };
}

// ------------------------------------------------------------------ Gumroad
/** Picks the levels for a purchase: a matching membership tier (GUMROAD_TIERS) beats the product default. */
export function levelsFor(product, purchase, tiersText) {
  const variant = String((purchase && (purchase.variants || purchase.tier || "")) || "").toLowerCase();
  for (const t of parseProducts(tiersText)) {
    if (t.id && variant.includes(t.id.toLowerCase())) return { tier: t.tier, access: t.access };
  }
  return { tier: product.tier, access: product.access };
}
export async function verifyKey(licenseKey, products, fetchImpl = fetch) {
  for (const p of products) {
    const body = new URLSearchParams({ product_id: p.id, license_key: licenseKey, increment_uses_count: "false" });
    const r = await fetchImpl("https://api.gumroad.com/v2/licenses/verify", { method: "POST", body });
    if (r.status === 429 || r.status >= 500) throw new Error("Gumroad is busy (" + r.status + ")"); // never treat an outage as "not a member"
    const d = await r.json().catch(() => ({}));
    if (d.success && d.purchase) return { product: p, purchase: d.purchase };
  }
  return null;
}

// ------------------------------------------------------------------ Firebase sign-in check
async function getKeys(fetchImpl) {
  if (jwksCache.keys && Date.now() - jwksCache.at < 3600000) return jwksCache.keys;
  const j = await (await fetchImpl(JWKS_URL)).json();
  jwksCache = { keys: j.keys, at: Date.now() };
  return j.keys;
}
export async function verifyFirebaseToken(token, projectId, fetchImpl = fetch) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3 || !projectId) throw new Error("bad token");
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  if (header.alg !== "RS256") throw new Error("bad alg");
  const jwk = (await getKeys(fetchImpl)).find(k => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlToBytes(parts[2]), enc.encode(parts[0] + "." + parts[1]));
  if (!ok) throw new Error("bad signature");
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error("wrong project");
  if (!(payload.exp > now) || payload.iat > now + 300 || !payload.sub) throw new Error("expired");
  return { uid: payload.sub, email: payload.email || "" };
}

// ------------------------------------------------------------------ Firestore (as the owner's service account)
async function accessToken(env, fetchImpl) {
  if (tokenCache.token && Date.now() < tokenCache.exp - 60000) return tokenCache.token;
  const sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT);
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = jsonB64url({ alg: "RS256", typ: "JWT" }) + "." + jsonB64url({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(unsigned));
  const r = await fetchImpl("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: unsigned + "." + bytesToB64url(sig) }) });
  const d = await r.json();
  if (!d.access_token) throw new Error("Google sign-in for the worker failed: " + (d.error_description || d.error || r.status));
  tokenCache = { token: d.access_token, exp: Date.now() + (d.expires_in || 3600) * 1000 };
  return d.access_token;
}
const toValue = (v) => Array.isArray(v) ? { arrayValue: { values: v.map(toValue) } } : v === null || v === undefined ? { nullValue: null } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) };
const fromValue = (v) => ("arrayValue" in v ? (v.arrayValue.values || []).map(fromValue) : "booleanValue" in v ? v.booleanValue : "integerValue" in v ? Number(v.integerValue) : "nullValue" in v ? null : v.stringValue ?? v.timestampValue ?? null);
const docBase = (env) => `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents`;

export async function writeMember(env, uid, data, fetchImpl = fetch) {
  const token = await accessToken(env, fetchImpl);
  const r = await fetchImpl(`${docBase(env)}/members/${encodeURIComponent(uid)}`, {
    method: "PATCH", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toValue(v)])) }) });
  if (!r.ok) throw new Error("Saving the membership failed (" + r.status + ")");
}
async function listMembers(env, fetchImpl) {
  const token = await accessToken(env, fetchImpl), out = [];
  let page = "";
  do {
    const r = await fetchImpl(`${docBase(env)}/members?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`, { headers: { Authorization: "Bearer " + token } });
    const d = await r.json();
    for (const doc of d.documents || []) out.push({ uid: doc.name.split("/").pop(), ...Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, fromValue(v)])) });
    page = d.nextPageToken || "";
  } while (page);
  return out;
}

// ------------------------------------------------------------------ the worker
const hits = new Map(); // best-effort rate limit: 10 key checks per signed-in user per hour
const membership = {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim().replace(/\/$/, "")).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = { "Access-Control-Allow-Origin": okOrigin ? origin : "null", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Vary": "Origin" };
    const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method === "GET") return reply({ ok: true, service: "memberships" });
    if (request.method !== "POST") return reply({ error: "Use POST." }, 405);
    if (!okOrigin) return reply({ error: "This website isn't allowed to use this membership service." }, 403);

    let user;
    try { user = await verifyFirebaseToken((request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env.FIREBASE_PROJECT_ID); }
    catch (e) { return reply({ error: "Please sign in first." }, 401); }
    const h = hits.get(user.uid) || []; const recent = h.filter(t => Date.now() - t < 3600000);
    if (recent.length >= 10) return reply({ error: "Too many tries. Please wait an hour and try again." }, 429);
    hits.set(user.uid, [...recent, Date.now()]);

    let body = {}; try { body = await request.json(); } catch (e) {}
    const licenseKey = String(body.licenseKey || "").trim();
    if (!/^[A-Za-z0-9-]{8,64}$/.test(licenseKey)) return reply({ error: "That doesn't look like a Gumroad license key. Copy it from your Gumroad receipt." }, 400);
    const products = parseProducts(env.GUMROAD_PRODUCTS);
    if (!products.length) return reply({ error: "Memberships aren't set up yet (no Gumroad products)." }, 500);

    try {
      const found = await verifyKey(licenseKey, products);
      if (!found) return reply({ error: "Gumroad doesn't recognise that key for this site's memberships." }, 404);
      const access = accessFrom(found.purchase);
      const lv = levelsFor(found.product, found.purchase, env.GUMROAD_TIERS);
      await writeMember(env, user.uid, { active: access.active, tier: lv.tier, access: lv.access, productId: found.product.id, productName: found.purchase.product_name || "",
        licenseKey, buyerEmail: found.purchase.email || "", signedInEmail: user.email, note: access.reason, checkedAt: Date.now() });
      return access.active ? reply({ ok: true, tier: lv.tier, note: access.reason }) : reply({ error: access.reason }, 402);
    } catch (e) { return reply({ error: "Couldn't check right now. Please try again in a minute." }, 502); }
  },

  // Daily: re-check every member so ended, refunded or unpaid memberships lose access.
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      const products = parseProducts(env.GUMROAD_PRODUCTS);
      for (const m of await listMembers(env, fetch)) {
        if (!m.licenseKey) continue;
        const p = products.find(x => x.id === m.productId);
        const found = await verifyKey(m.licenseKey, p ? [p] : products).catch(() => undefined);
        if (found === undefined) continue; // Gumroad unreachable: try again tomorrow
        const access = found ? accessFrom(found.purchase) : { active: false, reason: "The license key no longer works." };
        const lv = found ? levelsFor(found.product, found.purchase, env.GUMROAD_TIERS) : { tier: m.tier, access: m.access };
        const changed = access.active !== m.active || access.reason !== (m.note || "") || lv.tier !== m.tier;
        if (changed) { const { uid, ...rest } = m; await writeMember(env, uid, { ...rest, active: access.active, tier: lv.tier, access: lv.access, note: access.reason, checkedAt: Date.now() }); }
      }
    })());
  },
};


// ------------------------------------------------------------------ MCKS Workout Club (All Access only)
// The club app's files are bundled with this worker (Workers static assets) and are served only to
// visitors holding a valid club cookie. The cookie is issued at /club/session after the worker checks
// the visitor's Firebase sign-in and their Firestore membership (active, with "allaccess").
const CLUB_LEVEL = "allaccess";
const COOKIE = "mcks_club";
const SITE_MEMBERS = "https://sorenmckensie-cmyk.github.io/mcks-fitness-club/members.html";
let hmacKey = null;
async function clubKey(env) {
  if (hmacKey) return hmacKey;
  const raw = await crypto.subtle.digest("SHA-256", enc.encode("mcks-club|" + env.GOOGLE_SERVICE_ACCOUNT));
  hmacKey = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return hmacKey;
}
async function signSession(env, uid, exp, lvl) {
  const body = uid + "." + exp + "." + lvl;
  const sig = await crypto.subtle.sign("HMAC", await clubKey(env), enc.encode(body));
  return body + "." + bytesToB64url(sig);
}
async function readSession(env, cookieHeader) {
  const m = /(?:^|;\s*)mcks_club=([^;]+)/.exec(cookieHeader || "");
  if (!m) return null;
  const [uid, exp, lvl, sig] = m[1].split("."); // lvl: "a" All Access, "m" Member (My Training only)
  if (!uid || !exp || !sig || Date.now() > Number(exp)) return null;
  const ok = await crypto.subtle.verify("HMAC", await clubKey(env), b64urlToBytes(sig), enc.encode(uid + "." + exp + "." + lvl));
  return ok ? { uid, exp: Number(exp), lvl } : null;
}
export async function getMember(env, uid, fetchImpl = fetch) {
  const token = await accessToken(env, fetchImpl);
  const r = await fetchImpl(`${docBase(env)}/members/${encodeURIComponent(uid)}`, { headers: { Authorization: "Bearer " + token } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("Reading the membership failed (" + r.status + ")");
  const d = await r.json();
  return Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, fromValue(v)]));
}
const ENTER_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Opening the MCKS Workout Club</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a3b3e;color:#f4f6f1;font:600 18px/1.5 system-ui,sans-serif;text-align:center;padding:24px}a{color:#b8f23c}</style></head>
<body><main><p id="m">Opening the MCKS Workout Club…</p></main><script>
(async()=>{const m=document.getElementById('m');const h=new URLSearchParams(location.hash.slice(1)),t=h.get('t'),my=h.get('to')==='my';history.replaceState(null,'',location.pathname);
if(!t){m.innerHTML='Please open the Workout Club from the <a href="${SITE_MEMBERS}">members area</a>.';return}
try{const r=await fetch('/club/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:t,my}),credentials:'same-origin'});const d=await r.json();
if(r.ok){location.replace(my?'/club/my/':'/club/');return}m.innerHTML=(d.error||'Could not open the Workout Club.')+' <br><a href="${SITE_MEMBERS}">Back to the members area</a>'}
catch(e){m.innerHTML='Could not reach the Workout Club. Please try again. <br><a href="${SITE_MEMBERS}">Back to the members area</a>'}})();
</script></body></html>`;
async function handleClub(request, env, url) {
  const p = url.pathname;
  const html = (s, status = 200) => new Response(s, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  if (p === "/club/enter") return html(ENTER_PAGE);
  if (p === "/club/session" && request.method === "POST") {
    const json = (o, s = 200, extra = {}) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra } });
    let body = {}; try { body = await request.json(); } catch (e) {}
    let user; try { user = await verifyFirebaseToken(String(body.token || ""), env.FIREBASE_PROJECT_ID); } catch (e) { return json({ error: "Your sign-in has expired. Please sign in again." }, 401); }
    let m; try { m = await getMember(env, user.uid); } catch (e) { return json({ error: "Couldn't check your membership right now. Please try again in a minute." }, 502); }
    if (!m || !m.active) return json({ error: "Your membership isn't active. Add your Gumroad license key in the members area." }, 403);
    const full = (m.access || []).includes(CLUB_LEVEL);
    if (!full && !body.my) return json({ error: "The Workout Club is part of MCKS All Access. Upgrade on the membership page to unlock it." }, 403);
    const exp = Date.now() + 12 * 3600 * 1000;
    const cookie = `${COOKIE}=${await signSession(env, user.uid, exp, full ? "a" : "m")}; Path=/club; Max-Age=43200; HttpOnly; Secure; SameSite=Lax`;
    return json({ ok: true }, 200, { "Set-Cookie": cookie });
  }
  if (p === "/club/leave") return new Response(null, { status: 302, headers: { Location: SITE_MEMBERS, "Set-Cookie": `${COOKIE}=; Path=/club; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } });
  const s = await readSession(env, request.headers.get("Cookie"));
  if (!s) {
    if (/\.(mp4|jpg|png|webp|json|woff2|js|css)$/.test(p)) return new Response("Members only", { status: 403, headers: { "Cache-Control": "no-store" } });
    return Response.redirect(SITE_MEMBERS + "#club", 302);
  }
  const shared = p.startsWith("/club/my/") || p.startsWith("/club/fonts/");
  if (s.lvl !== "a" && !shared) return p === "/club/" ? Response.redirect(url.origin + "/club/my/", 302) : new Response("All Access only", { status: 403, headers: { "Cache-Control": "no-store" } });
  if (p === "/club/my/level.js") return new Response(`window.MCKS_LEVEL=${JSON.stringify(s.lvl)};`, { headers: { "Content-Type": "application/javascript", "Cache-Control": "private, no-store" } });
  if (!env.ASSETS) return new Response("Club files are not deployed yet.", { status: 503 });
  const res = await env.ASSETS.fetch(request);
  // phones ask for video in pieces: answer with just the part they asked for
  const rg = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  if (rg && res.status === 200 && /\.mp4$/.test(p)) {
    const buf = await res.arrayBuffer(), n = buf.byteLength, from = rg[1] ? +rg[1] : Math.max(0, n - (+rg[2] || 0)), to = rg[1] && rg[2] ? Math.min(+rg[2], n - 1) : n - 1;
    if (from >= n || from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${n}` } });
    return new Response(buf.slice(from, to + 1), { status: 206, headers: { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Range": `bytes ${from}-${to}/${n}`, "Content-Length": String(to - from + 1), "Cache-Control": "private, max-age=86400", "X-Robots-Tag": "noindex" } });
  }
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", /\.(mp4|jpg|png|webp|woff2)$/.test(p) ? "private, max-age=86400" : "private, no-cache");
  out.headers.set("X-Robots-Tag", "noindex");
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/club" ) return Response.redirect(url.origin + "/club/", 301);
    if (url.pathname.startsWith("/club/")) return handleClub(request, env, url);
    return membership.fetch(request, env, ctx);
  },
  scheduled: (event, env, ctx) => membership.scheduled(event, env, ctx),
};
