import re
"""Builds the MCKS Fitness Club website pages from one place.
Edit SETTINGS below (or site.json) and run:  python3 build.py
Every page shares the same header, footer and SEO tags."""
import json, os, html
from annotate import annotate

SETTINGS = {
    "base": "https://mcksfitnessclub.github.io/",          # the site's full address, ending with /
    "store": "https://sorenmckensie.gumroad.com",
    "youtube": "https://www.youtube.com/@MCKSFitnessClub",
    "firebaseConfig": None,                                # filled in after Firebase is set up
    "workerUrl": "",                                       # filled in after the Cloudflare worker is set up
    "verify": "",                                          # Google Search Console verification tag content
}
if os.path.exists("site.json"):
    SETTINGS.update(json.load(open("site.json")))
B, S = SETTINGS["base"], SETTINGS["store"]
L = lambda slug: f"{S}/l/{slug}"

import toolpages as TP
NAV = [("workout.html", "Free workout"), ("exercises.html", "Exercises"), ("programs.html", "Programs"), ("plans.html", "Plans"), ("workout-club.html", "Workout Club"), ("blog.html", "Blog"), ("membership.html", "Membership")]

_ic=lambda p:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
_T=[("index.html","Home",'<path d="M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z"/>'),("workout.html","Workout",'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5"/>'),("exercises.html","Moves",'<circle cx="14.5" cy="4.5" r="2"/><path d="M5 10l4-2.5 4 1.5-2.5 5 4 2.5-1 5M10.5 14 7 16.5 4.5 21M13 9l2.5 3H19"/>'),("blog.html","Blog",'<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>'),("explore.html","Find",'<path d="M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500 21 21"/>'),("membership.html","Join",'<path d="M12 4l2.3 5 5.4.6-4 3.700 1.100 5.400L12 16l-4.800 2.700 1.100-5.400-4-3.700 5.400-.6z"/>')]
TABS=lambda fn:'<nav class="tabs-b" aria-label="Quick links">'+"".join(f'<a href="{h}"{" aria-current=page" if h==fn or (h=="blog.html" and fn in TP.ISPOST) else ""}>{_ic(p)}{t}</a>' for h,t,p in _T)+'</nav>'
LK=lambda c="":f'<span class="lk {c}" aria-hidden="true"><svg viewBox="0 0 40 46"><path class="sh" d="M11 21v-8a9 9 0 0 1 18 0v8" fill="none" stroke-width="5" stroke-linecap="round"/><rect x="5" y="20" width="30" height="22" rx="6"/><circle class="kh" cx="20" cy="29" r="3.4"/><path class="kh" d="M18.4 30h3.2l1 7h-5.2z"/></svg></span>'
CLUBJS=lambda fn:'<script type="module" src="js/club.js?v=52"></script>' if fn in ("index.html","programs.html","membership.html","workout-club.html","exercises.html","workout.html","kit.html","templates.html","try.html") else ""
DISCLAIMER = ("MCKS Fitness Club gives general fitness education for healthy adults. It is not medical, physiotherapy or "
              "nutrition advice. Check with your doctor before you start, especially if you have a health condition or "
              "injury, take medication, or are pregnant. Stop and get medical help if you feel chest pain, dizziness or "
              "sharp pain. Results vary from person to person.")

SEARCH='<meta name="claude:search" content="Website for MCKS Fitness Club, a home workout brand with an animated coach. Visitors watch an animated exercise demonstrator, pick moves, see muscles light up, browse printable workout programs and join a monthly membership through Gumroad.">'
CLEAN = 'github.io' not in B  # Cloudflare drops .html from page addresses
# the old github.io address sends visitors to the same page on the new address
MOVED = '<script>if(/' + (r'github\.io$' if 'pages.dev' in B else r'(github\.io|pages\.dev)$') + '/.test(location.hostname))location.replace(' + json.dumps(B) + '+location.pathname.replace(/^\\/mcks-fitness-club\\/?/,"").replace(/(index)?\\.html$/,"")+location.search+location.hash)</script>' if CLEAN else ''
GATED = {f: ' data-gate="tool"' for f in ("workout.html", "exercises.html", "tools.html")}; GATED["blog.html"] = ' data-gate="list"'  # posts are added below
import droppage as DP; GATED[DP.FN] = ' data-gate="drop"'
GATEHEAD = '<script>try{document.documentElement.classList.add(localStorage.getItem("mcks-free")||localStorage.getItem("mcks-tier")?"in":"out")}catch(e){document.documentElement.classList.add("out")}</script>'
GATECFG = f'<script type="application/json" id="gate-cfg">{json.dumps({"fb": SETTINGS["firebaseConfig"], "api": SETTINGS["workerUrl"].rstrip("/")})}</script><script type="module" src="js/gate.js?v=52"></script>'
PINV = '<meta name="p:domain_verify" content="cca7b3335f997af3a8cefef80c38c603"/>'  # Pinterest website claim
import showpages as SV; SV.copy()
import world as WD, units; WD.write()
def page(fn, title, desc, body, *, lang="en", noindex=False, extra_head="", scripts=""):
    canon = B + ("" if fn == "index.html" else fn[:-5] if CLEAN else fn)
    nav = TP.nav(fn, LK)
    verify = f'<meta name="google-site-verification" content="{SETTINGS["verify"]}">' if SETTINGS["verify"] and fn == "index.html" else ""
    robots = '<meta name="robots" content="noindex">' if noindex else ""
    return f"""<!doctype html>
<html lang="{lang}" data-api="{SETTINGS["workerUrl"].rstrip("/")}">
<head>
<meta charset="utf-8">
{MOVED}{'<base href="/">' if fn in ("404.html", "blank.html") and CLEAN else ""}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title if len(title) <= 65 else title.replace(" | MCKS Fitness Club", " | MCKS") if len(title) <= 80 else title.replace(" | MCKS Fitness Club", "").replace(" | MCKS", ""))}</title>
{SEARCH if fn=="index.html" else ""}
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{canon}">
{robots}{verify}{PINV if fn == "index.html" else ""}
<meta property="og:type" content="{"article" if fn[:-5] in OPEN else "website"}">
<meta property="og:site_name" content="MCKS Fitness Club">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{B}img/{"feed/" + fn[:-5] + ".jpg" if fn[:-5] in OPEN else "og.jpg"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a3b3e">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png"><link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/MCKSDisplay-Black.woff2" as="font" type="font/woff2" crossorigin>
<meta name="google-site-verification" content="9ssV3IljYmYH65itc-xKQM9SEvxyqoctSYk-54DKWnY">
<link rel="stylesheet" href="css/site.css?v=52">
<link rel="stylesheet" href="css/guide.css"><link rel="stylesheet" href="css/post.css?v=52"><link rel="alternate" type="application/rss+xml" title="MCKS Fitness Club blog" href="feed.xml"><link rel="stylesheet" href="css/max.css?v=52">
{GATEHEAD if fn in GATED else ""}{extra_head}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{DP.bar(fn)}
<header class="top"><div class="wrap">
  <a class="brand" href="index.html" translate="no"><img src="img/apple-touch-icon.png" alt="" width="40" height="40">MCKS Fitness Club</a>
  <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav class="nav" id="nav" aria-label="Main">{nav}<button type="button" class="nav-s" data-find><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500 21 21" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/></svg>Search</button><button type="button" class="nav-w" data-world aria-label="Language and country"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.200 3 3.200 15 0 18M12 3c-3.200 3-3.200 15 0 18"/></svg><span>Language and country</span></button><a class="nav-in" href="members.html"{" aria-current=page" if fn == "members.html" else ""}>Sign in</a><a class="btn btn-lime" href="{L('kickstart')}">Free 3-day plan</a></nav>
</div></header>
<main id="main"{GATED.get(fn, "")}>
{body}
</main>
<footer class="foot"><div class="wrap">
  <div class="cols">
    <div><h2>MCKS Fitness Club</h2><p>Home workouts you can see before you do them, taught by Coach Max. No gym and no equipment needed.</p>
      <p>Open with a free membership: <a href="workout.html">workout builder</a>, <a href="exercises.html">exercise library</a>, <a href="tools.html">training tools</a>, <a href="blog.html">blog</a>. Also on <a href="{SETTINGS['youtube']}" rel="noopener">YouTube</a>.</p></div>
    {"".join(f'<div><h2>{g}</h2><ul>' + "".join(f'<li><a href="{h}">{t}</a></li>' for h, t, _ in L) + "</ul></div>" for g, L in TP.NAVG[:3])}
    <div><h2>Club and help</h2><ul><li><a href="{L('kickstart')}">Free 3-Day Kickstart</a></li><li><a href="membership.html">Membership</a></li><li><a href="try.html">Try it free</a></li><li><a href="videos.html">Watch what's inside</a></li><li><a href="kit.html">The Kit</a></li><li><a href="members.html">Members area</a></li><li><a href="about.html">About us and how we check</a></li><li><a href="membership.html#questions">Questions</a></li><li><a href="#" data-guide>How to use this page</a></li><li><a href="legal.html">Privacy and health</a></li><li><a href="{S}">Gumroad store</a></li><li><a href="explore.html">Find anything</a></li></ul></div>
  </div>
  <p class="wf"><button type="button" class="btn btn-line" data-world>Language and country</button> <span translate="no">{" ".join(f'<a lang="{k}" hreflang="{k}" href="{k}.html">{x["n"]}</a>' for k, x in WD.L.items())}</span></p>
  <p class="legal">{DISCLAIMER} Payments, receipts and cancellations are handled by Gumroad. Photos on this site are illustrative. Exercise animations © 2026 MCKS Fitness Club, not for copying or re-use. Muscle and bone models: BodyParts3D, &copy; The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>, adapted for our figure. &copy; 2026 MCKS Fitness Club.</p>
</div></footer>
{TABS(fn)}
<script src="js/world.js?v=52" defer></script><script src="js/site.js?v=52" defer></script><script src="js/motion.js?v=52" defer></script><script src="js/find.js?v=52" defer></script><script src="js/guide.js?v=52" data-img="img/" defer></script><script src="js/facts.js?v=52" defer></script><script src="js/maxbrain.js?v=52" defer></script><script type="module" src="js/max.js?v=52"></script>{CLUBJS(fn)}
<script src="https://gumroad.com/js/gumroad.js" async></script>
{GATECFG if fn in GATED else ""}{SV.data(allin,buy)+'<script type="module" src="js/show.js?v=52"></script>' if 'data-sv=' in body else ''}{scripts}
</body>
</html>
"""

AAU = S + "/l/qexvpe?variant=MCKS%20All%20Access%20(Best%20value)"  # opens Gumroad with All Access chosen
def allin(label="Get All Access, $25 a month", cls="btn btn-lime"): return f'<a class="{cls} gumroad-button" href="{AAU}">{label}</a>'
def buy(slug, label, cls="btn btn-lime"):
    return f'<a class="{cls} gumroad-button" href="{L(slug)}">{label}</a>'

# ---------------------------------------------------------------- blog and plans data (made by build_docs.py)
from articles import ARTICLES
import postoffers as OF
DF = json.load(open("docs_free.json")); TOPN = {k: n for k, n, _ in DF["tops"]}; TOPS_B = [t for t in DF["tops"] if t[0] not in "79"]
POSTS = [d for d in DF["idx"] if d[2] == "f"]; NPOST = len(POSTS) + len(ARTICLES); PAIDN = {"7": sum(1 for d in DF["idx"] if d[3] == "7"), "9": DF["nx"]}; PLANS = {x[0]: x for x in DF["plans"]}
BODY = json.load(open("../mcks-club-app/docs/post-bodies.json"))  # full posts: only ever sent to the members' server
import units as _un; BODY = {k: _un.us(v) for k, v in BODY.items()}  # pounds, inches and Fahrenheit beside the metric
OLDER = json.load(open("../mcks-club-app/docs/older-long.json"))
GATED.update({d[0] + ".html": ' data-gate="post"' for d in POSTS}); GATED.update({a["slug"] + ".html": ' data-gate="post"' for a in ARTICLES})
# posts anyone can read without signing in, so search engines can read them in full (owner's choice, 23 December 2026)
OPEN = "how-to-wall-sit what-is-zone-2 creatine-how-to-take walking-vs-running upper-lower-vs-full-body myth-ten-thousand-steps myth-fasted-cardio five-minute-workout how-to-learn-pull-ups-with-bands spot-reduction why-calf-cramps fall-asleep-faster protein-breakfast-ideas recipe-overnight-oats how-long-should-a-workout-be exercise-snacks how-to-increase-weight-safely desk-setup home-gym-under-small-budget protein-guide".split() + DF["open"]; NOPEN = len(OPEN); assert len(set(OPEN)) == NOPEN and set(OPEN) <= {d[0] for d in POSTS}; GATED.update({x + ".html": ' data-gate="open"' for x in OPEN})
POSTS.sort(key=lambda d: 0 if d[0] in DF["open"] else 1 if d[0] in OPEN else 2)  # the open ones come first in lists and in "Read next"
FRESH = set(DF["open"])
PLANU = SETTINGS["workerUrl"].rstrip("/") + "/club/my/docs/#"
open("js/blogdata.js", "w").write("// Blog list. Made by build.py.\nexport const TOPS=" + json.dumps([[k, n] for k, n, _ in DF["tops"] if k not in "09"]) + ";\nexport const POSTS=" + json.dumps([[a["slug"], a["h1"], "2", a["desc"], "img/" + a["img"], 1] for a in ARTICLES] + [[d[0], d[1], d[3], d[4], "img/lib/" + d[5] + ".webp", 0] for d in POSTS], ensure_ascii=False, separators=(",", ":")) + ";\nexport const FOR=" + json.dumps({k: v for k, v in __import__("whopages").GROUPS.items()}, separators=(",", ":")) + ";\nexport const PLANS=" + json.dumps([[x[0], x[1], x[3], x[2]] for x in DF["plans"]], ensure_ascii=False, separators=(",", ":")) + ";\nexport const LINK=" + json.dumps(DF["link"], separators=(",", ":")) + ";\n")
NM = sum(1 for x in DF["plans"] if x[2] == "m"); NA = len(DF["plans"])
# ---------------------------------------------------------------- shared bits
# Real photos and clips (Pexels licence). Made by kt/realmedia.py from the asset library.
def PH(k, alt, cls="real", lazy=True, sizes="(max-width:900px) 92vw, 560px"): return f'<img class="{cls}" src="img/real/{k}.webp" srcset="img/real/{k}-s.webp 600w, img/real/{k}.webp 1200w" sizes="{sizes}" alt="{alt}" width="1200" height="800"{" loading=lazy" if lazy else ""}>'
UP3D = '<div class="up3d"><img src="img/up3d.webp" alt="" width="92" height="92" loading="lazy"><div><b>These are the free drawings. Members get the 3D version.</b><span>Turn it to any side, slow it down and see the real muscles work, on 370+ moves. <a href="membership.html">All Access, $25 a month</a> or <a href="try.html">try a sample</a>.</span></div></div>'
def CL(k, alt, cls="real"): return f'<video class="{cls}" data-loop src="media/real/{k}.mp4" poster="media/real/{k}.jpg" width="960" height="640" muted loop playsinline preload="none" aria-label="{alt}"></video>'
import shutil
if os.path.isdir("../workout-sim/ui"):
    for a, b in [("guide.css","css"),("guide.js","js"),("maxbrain.js","js"),("facts.js","js")]: shutil.copy(f"../workout-sim/ui/{a}", b)
    import subprocess as _sp; _sp.run(["node","safety_check.mjs"],check=True)
EX = json.loads(open("js/exercises.js").read().split("= ", 1)[1].rstrip().rstrip(";"))
EXN = {e["id"]: e["name"] for e in EX}
strip_items = "".join(f'<a class="strip-item" href="exercises.html#{e["id"]}"><img src="media/{e["id"]}.jpg" alt="" width="200" height="200" loading="lazy"><span>{e["name"]}</span></a>' for e in EX[:14]) * 2
if SETTINGS["firebaseConfig"]:
    signup_form = """<form class="signup" data-source="home" novalidate>
  <label for="su-email">Your email</label>
  <div class="su-row"><input id="su-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com"><button class="btn btn-lime" type="submit">Send me workouts</button></div>
  <label class="su-consent"><input type="checkbox" name="consent"> Email me the weekly workout. I can unsubscribe any time.</label>
  <p class="su-msg" aria-live="polite"></p></form>"""
    signup_js = f"""<script type="module">import {{ mountSignup }} from "./js/signup.js"; document.querySelectorAll("form.signup").forEach(f => mountSignup(f, {json.dumps(SETTINGS['firebaseConfig'])}));</script>"""
else:
    signup_form = f"""<p>The weekly email opens soon. Until then, the free 3-Day Kickstart gets you started and keeps you on the list for new plans.</p><p>{'<a class="btn btn-lime gumroad-button" href="' + S + '/l/kickstart">Get the free 3-day plan</a>'}</p>"""
    signup_js = ""

# ---------------------------------------------------------------- home
MOVES = [("airsquat", "Squat", True), ("pushup", "Push-up", True), ("bwlunge", "Lunge", True),
         ("plank", "Plank", False), ("bridge", "Glute bridge", False), ("birddog", "Bird dog", False)]
chips = "".join(f'<button class="chip" type="button" data-move="{m}" data-xray="{int(x)}" aria-pressed="{str(i==0).lower()}">{n}</button>' for i, (m, n, x) in enumerate(MOVES))

_mu = json.load(open("../mcks-club-app/public/club/music/music.json")); MUS = (len(_mu), len(json.load(open("data/music.json"))), round(sum(x["d"] for x in _mu) / 3600))
import whopages as WP
WHO5 = "".join(f'<a class="yc" href="{k}.html">{PH(g["ph"][0], g["ph"][1], "real", True, "(max-width:760px) 92vw, 380px")}<b>{g["nav"]}</b><span>{g["sub"]}</span></a>' for k, g in WP.G.items())
TOPICS = "".join(f'<a href="#{k}" data-top="{k}">{PH(p, "", sizes="(max-width:760px) 44vw, 180px")}<b>{n}</b></a>' for k, n, p in [("3", "Muscles", "lunge-outdoor-gym"), ("2", "Training", "weights-rack-tidy"), ("6", "Food", "chop-tomato-pepper"), ("4", "Posture", "office-desks"), ("5", "Healthy living", "forest-road-walk"), ("1", "Myths", "jump-ropes-dumbbells")])
HTOP = TOPICS.replace('href="#', 'href="blog.html#')
home = f"""
<section class="hero"><div class="wrap">
  <div>
    <h1>See every move before you do it.</h1>
    <p class="lead">Every exercise in our plans is shown by an animated figure, so you know exactly where your hands, knees and back should be. Start free, train at home, no equipment.</p>
    <div class="btns">{buy('kickstart','Get the free 3-day plan')}<button class="btn btn-line" type="button" data-ask="20 minute full body workout">Ask Max for a workout</button></div>
  </div>
  <figure class="stage" aria-label="Animated exercise demonstrator">
    <video id="demo" src="media/airsquat.mp4" poster="media/airsquat.jpg" autoplay muted loop playsinline width="640" height="640"></video>
    <img class="coach" src="img/max-point.webp" alt="" width="300" height="300">
    <div class="stage-bar" role="group" aria-label="Choose a move">{chips}
      <label class="xray"><input type="checkbox" id="xray"> Show muscles</label></div>
    <figcaption class="stage-cap" id="cap">Squat: sit your hips back, knees over toes, chest up.</figcaption>
    <a class="stage-up" href="membership.html">See it in 3D, from any side</a>
  </figure>
</div></section>


<section class="band bl-home"><div class="wrap"><div class="lkhead" style="margin-top:0"><div><h2>Read the free blog</h2><p>{NPOST} posts on muscles, food, sleep, posture and training. Pick a topic.</p></div><a class="btn btn-lime" href="blog.html">Open the blog</a></div><div class="topics">{HTOP}</div></div></section>
{TP.want()}
<section class="strip" aria-label="Moves in the library"><div class="strip-track">{strip_items}</div></section>
<section class="rep" id="rep" aria-labelledby="rep-h"><div class="wrap rep-in">
  <div class="rep-t"><h2 id="rep-h">Scroll to squat.</h2>
    <ol class="rep-s"><li><b>Down</b>Sit your hips back and keep your chest up. Go as low as feels good.</li><li><b>See what's working</b>Your thighs and glutes do most of the lifting.</li><li><b>Up</b>Push through your whole foot and stand tall.</li><li><b>That's one rep</b>Work each big muscle group at least twice a week. <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener">ACSM, 2026</a></li></ol>
    <div class="rep-f" role="group" aria-label="Figure"><button type="button" data-fig="b"><i style="background:#96603a"></i>Brown and gold</button><button type="button" data-fig="l"><i style="background:#f3c9a8"></i>Classic</button></div>
    <div class="btns"><a class="btn btn-lime" href="start.html">Build my free week</a><a class="btn btn-line" href="videos.html">See it in 3D</a></div></div>
  <div class="rep-v"><canvas width="520" height="520" role="img" aria-label="An animated figure doing a bodyweight squat, with the thigh and glute muscles lit up at the bottom"></canvas><p class="rep-n" aria-hidden="true">Rep <b>0</b></p></div>
</div></section>
<section class="band band-white"><div class="wrap">
  <h2>Train where you live.</h2>
  <p>No gym, no machines, no commute. A bit of floor and 20 minutes is enough for every plan we make, whatever your age or starting point. We teach general fitness based on established guidance such as the World Health Organization's activity guidelines, and we don't promise overnight results.</p>
  <div class="photos four">
    <figure>{CL("home-workout-couple","A man and a woman holding a high plank side by side on mats in a living room")}<figcaption>At home</figcaption></figure>
    <figure>{CL("push-ups-home-older","An older man with a grey beard doing push-ups on a wooden floor")}<figcaption>At any age</figcaption></figure>
    <figure>{CL("stairs-three-women","Three women in bright jackets jogging up wide steps")}<figcaption>With friends</figcaption></figure>
    <figure>{CL("air-squat-water","A man doing bodyweight squats beside the water")}<figcaption>Outside</figcaption></figure>
  </div>
</div></section>
<section class="band"><div class="wrap"><div class="lkhead" style="margin-top:0"><div><h2>Made for where you are now</h2><p>Women, men, 25 or 75. Start in the right place.</p></div><a class="btn btn-line" href="for-you.html">Find my starting point</a></div><div class="ycs">{WHO5}</div></div></section>
<section class="band"><div class="wrap">
    <h2>Start with a free membership</h2>
  <div class="tools">
    <a class="tool" href="start.html"><img src="img/max-point.webp" alt="" width="160" height="160" loading="lazy"><h3>Free plan builder</h3><p>Seven questions about you, then seven days of workouts and walks that fit. Nothing to sign up for.</p></a>
    <a class="tool" href="workout.html"><span class="tool-ring" aria-hidden="true"><span>40</span></span><h3>Workout builder</h3><p>Choose 10, 20 or 30 minutes and a focus. Get a circuit with a guided timer and the move playing on screen.</p></a>
    <a class="tool" href="exercises.html"><img src="media/bwlunge_xray.jpg" alt="" width="160" height="160" loading="lazy"><h3>Exercise library</h3><p>29 moves, each with the animated demonstration, the muscles it works and the most common mistake.</p></a>
    <a class="tool" href="blog.html"><img src="img/real/couple-walk-sunny-s.webp" alt="" width="160" height="160" loading="lazy"><h3>Fitness blog</h3><p>Myths, muscles, posture, food and sleep in posts you can trust. Open with a free membership.</p></a>
    <a class="tool" href="tools.html"><img src="img/real/hex-dumbbells-on-floor-s.webp" alt="" width="160" height="160" loading="lazy"><h3>Training tools</h3><p>An interval timer, one-rep max and plate loader, heart-rate zones and a protein guide.</p></a>
    <a class="tool" href="quiz.html"><img src="img/max-explain.webp" alt="" width="160" height="160" loading="lazy"><h3>What's holding you back?</h3><p>Seven quick questions, one thing to fix first, and three steps for this week.</p></a>
  </div>
</div></section>
<section class="band band-white"><div class="wrap">
  <h2>Free shows you the move. All Access shows you why it works.</h2>
  <div class="vs">
    <article><div class="vs-m"><video data-loop src="media/airsquat.mp4" poster="media/airsquat.jpg" width="720" height="720" muted loop playsinline preload="none" aria-label="A drawn figure doing a bodyweight squat"></video></div><h3>Free</h3><ul class="ticks"><li>29 drawn demonstrations, no equipment</li><li>One view of each move</li><li>A form cue and the most common mistake</li></ul><a class="btn btn-line" href="exercises.html">Watch the free moves</a></article>
    <article class="best"><div class="vs-m"><img src="img/club-sim.webp" alt="The 3D figure doing a back squat with the thigh and hip muscles glowing" width="1100" height="608" loading="lazy"></div><h3>All Access, $25 a month</h3><ul class="ticks"><li>370+ demonstrations, with dumbbells, bars, bands and machines</li><li>Turn the 3D figure to any side and slow it down</li><li>See through the skin to the muscles doing the work</li><li>49 guided workouts that count your sets and time your rest</li></ul><div class="btns">{buy('qexvpe','Get All Access')}<a class="btn btn-line" href="try.html">Try a sample first</a></div></article>
  </div>
</div></section>
<section class="band band-dark on-dark"><div class="wrap split">
  <div>
    <h2>A new plan every month, so you never wonder what to do next.</h2>
    <ul class="ticks">
      <li>A new printable 4-week program and 30-day challenge each month</li>
      <li>A personal 8-week plan that adjusts to how each session felt</li>
      <li>My Training: progress, habits, lifts, meals, recipes and calendar reminders in one place</li>
      <li>The full library of MCKS guides</li>
      <li>Early access to new videos and a vote on new topics</li>
      <li>All Access adds the MCKS Workout Club: 370+ animated demonstrations, 49 guided workouts with timers, and see-through muscles</li>
    </ul>
    <p><strong>All Access, $25 a month</strong>, opens everything. Member is $15.99. Cancel any time on Gumroad.</p>
    <div class="btns">{buy('qexvpe','Join the membership')}<a class="btn btn-line" href="membership.html">Compare plans</a></div>
  </div>
  <img class="coach-side" src="img/max-thumbs.webp" alt="Coach Max giving two thumbs up" width="420" height="420" loading="lazy">
</div></section>

<section class="band band-white"><div class="wrap">
  <div class="lkhead" style="margin-top:0"><div><h2>Look inside before you join</h2><p>You can browse everything. Tap a lock to see which plan opens it.</p></div><a class="btn btn-line" href="workout-club.html">Look around the club</a></div>
  <div class="svg two" style="margin-top:0">{SV.big("all-access","All Access")}{SV.big("member","Member")}</div>
  <div data-locked="demos:6"></div>
</div></section>
<section class="band"><div class="wrap">
  <h2>Plans you can buy once</h2>
  <p>Prefer to buy a plan and keep it? Every program is a printable PDF with easier and harder options for each move.</p>
  <div class="shop row">
    <article class="item">{LK()}{PH("sit-ups-couple-home","A couple doing sit-ups and side bends in their living room",sizes="(max-width:760px) 76vw, 400px")}<div class="body"><span class="tag">All four guides</span><h3>Complete Home Training Bundle</h3><p>All four programs in one download.</p><p class="price">$39 <small>instead of $54</small></p>{buy('bundle','Buy the bundle')}</div></article>
    <article class="item">{LK()}{PH("plank-woman-home","A woman holding a forearm plank on a mat at home",sizes="(max-width:760px) 76vw, 400px")}<div class="body"><h3>30-Day No-Equipment Starter Plan</h3><p>Three full-body workouts that build week by week.</p><p class="price">$9</p>{buy('starter-plan','Buy the starter plan')}</div></article>
    <article class="item">{LK()}{PH("bridge-coached","A woman in a glute bridge while a coach watches",sizes="(max-width:760px) 76vw, 400px")}<div class="body"><h3>4-Week Core Strength Program</h3><p>A stronger core and better posture.</p><p class="price">$14</p>{buy('core-strength','Buy the core program')}</div></article>
    <article class="item">{LK()}{PH("stairs-run-man","A man running up stone steps",sizes="(max-width:760px) 76vw, 400px")}<div class="body"><h3>6-Week Home Fat Burn Program</h3><p>Cardio and strength circuits for your living room.</p><p class="price">$19</p>{buy('fat-burn','Buy the fat burn program')}</div></article>
  </div>
  <p class="btns"><a class="btn btn-line" href="programs.html">See all programs</a></p>
</div></section>


<section class="band band-teal on-dark" id="email"><div class="wrap split">
  <div>
    <h2>One workout a week, in your inbox.</h2>
    <p>A short new workout, one form tip and one plain-English fact every week. Free, and you can unsubscribe any time.</p>
  </div>
  <div>{signup_form}</div>
</div></section>
{TP.trust("band-white")}
"""

demo_js = """<script>
(function(){
  var caps={airsquat:'Squat: sit your hips back, knees over toes, chest up.',pushup:'Push-up: hands under shoulders, body in one straight line.',bwlunge:'Lunge: step back, both knees to about 90 degrees, front knee over the ankle.',plank:'Plank: forearms down, squeeze your glutes, keep your hips level.',bridge:'Glute bridge: drive through your heels and lift until shoulders, hips and knees line up.',birddog:'Bird dog: reach the opposite arm and leg, keep your back flat.'};
  var v=document.getElementById('demo'),x=document.getElementById('xray'),xl=x.parentNode,cap=document.getElementById('cap'),cur='airsquat',canX=true;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches; if(still){v.removeAttribute('autoplay');v.pause();}
  function load(){var n=cur+(canX&&x.checked?'_xray':'');v.poster='media/'+n+'.jpg';v.src='media/'+n+'.mp4';if(!still)v.play().catch(function(){});cap.textContent=caps[cur]+(canX&&x.checked?' Working muscles are in orange.':'');}
  document.querySelectorAll('.chip').forEach(function(b){b.addEventListener('click',function(){
    document.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');
    cur=b.dataset.move;canX=b.dataset.xray==='1';xl.hidden=!canX;load();});});
  x.addEventListener('change',load);
})();
</script>"""

ld_org = json.dumps({"@context": "https://schema.org", "@type": "Organization", "name": "MCKS Fitness Club", "url": B,
                     "logo": B + "img/apple-touch-icon.png", "sameAs": [SETTINGS["youtube"], S]})

# ---------------------------------------------------------------- programs
INSIDE = {  # what each product page on Gumroad says is inside, plus moves from the program shown moving
 "starter-plan": (["Three full-body sessions: Strength Base, Cardio Burn, and Core and Control", "15 exercises, each with an easier and a harder option", "Four weeks that climb from 30 to 45 seconds of work", "A 30-day checklist, and a fitness test on day 1 and day 30"], [("pushup", "Push-up"), ("airsquat", "Squat")]),
 "core-strength": (["Three core sessions: Stability, Strength and Rotation", "15 core exercises with steps and easier or harder options", "How to brace, and the five core mistakes to avoid", "A 28-day checklist, and a core test on day 1 and day 28"], [("deadbug", "Dead bug"), ("birddog", "Bird dog")]),
 "fat-burn": (["Two circuits and a strength builder, in three phases over six weeks", "18 exercises with easier and harder options", "A low-impact swap for every jump", "A 42-day checklist, and a tracker for waist, weight and fitness"], [("climber", "Mountain climber"), ("bwlunge", "Lunge")]),
 "healthy-eating": (["Five habits that matter most, and a weekly habit tracker", "Balanced plates by hand size, with no weighing", "A full grocery list, budget tips and a 60-minute meal-prep plan", "A sample week of meals and five simple recipes"], []),
 "bundle": (["All four programs: Starter, Core Strength, Home Fat Burn and Healthy Eating", "An easier and a harder option for every move", "Checklists, trackers and before-and-after tests", "$39 together, or $54 one by one"], [("pushup", "Push-up"), ("deadbug", "Dead bug")])}

def inside(slug):
    if slug not in INSIDE: return ""
    a, v = INSIDE[slug]; vid = "".join(f'<figure><video src="media/{m}.mp4" poster="media/{m}.jpg" width="640" height="640" muted loop playsinline preload="none" aria-label="{n}"></video><figcaption>{n}</figcaption></figure>' for m, n in v)
    return f'<details class="ins"><summary>Look inside</summary><ul>{"".join(f"<li>{x}</li>" for x in a)}</ul>{f"<div class=ins-v>{vid}</div>" if vid else ""}</details>'
def item(img, alt, title, text, price, slug, label, tag="", note=""):
    t = f'<span class="tag">{tag}</span>' if tag else ""
    return f'<article class="item">{LK()}{PH(img, alt, sizes="(max-width:760px) 76vw, 400px")}<div class="body">{t}<h3>{title}</h3><p>{text}</p>{SV.pill(SV.SLUG.get(slug,slug),"Watch")}{inside(slug)}<p class="price">{price}{note}</p>{buy(slug,label)}</div></article>'

programs = f"""
<section class="hero"><div class="wrap">
  <div><h1>Programs</h1><p class="lead">Printable home programs you buy once and keep. Each one has every move explained, an easier and a harder option, and a tracker. No equipment needed.</p></div>
  {PH("plank-man-home","A man holding a forearm plank on a mat beside his sofa","real hero-real",False)}
</div></section>
<section class="band" style="padding-top:10px"><div class="wrap">
  <h2>Start free</h2><div class="shop">
    <article class="item feature">{PH("laptop-yoga-mat","A woman following a workout on a laptop, sitting on a mat",sizes="(max-width:760px) 76vw, 400px")}<div class="body"><span class="tag">Free, open now</span><h3>3-Day Home Workout Kickstart</h3><p>Three sessions of about 20 minutes mixing strength, core and walking, with a tracker and day-by-day notes from Coach Max. Every move shown with an animated figure.</p><p class="price">Free</p>{buy('kickstart','Get the free plan')}</div></article></div>
  <h2>Guides you buy once</h2><div class="shop row">
    {item('sit-ups-couple-home','A couple doing sit-ups and side bends in their living room','Complete Home Training Bundle','The Starter Plan, Core Strength, Home Fat Burn and Healthy Eating Made Simple together.','$39',"bundle",'Buy the bundle','All four guides',' <small>$54 if bought separately</small>')}
    {item('plank-woman-home','A woman holding a forearm plank on a mat at home','30-Day No-Equipment Starter Plan','Three full-body workouts and 15 exercises, progressing from 30 to 45 seconds of work over four weeks.','$9','starter-plan','Buy the starter plan')}
    {item('bridge-coached','A woman in a glute bridge while a coach watches','4-Week Core Strength Program','Plank, dead bug, bird dog and bridge progressions for a stronger core and better posture.','$14','core-strength','Buy the core program')}
    {item('stairs-run-man','A man running up stone steps','6-Week Home Fat Burn Program','Cardio and strength circuits for your living room that build week by week.','$19','fat-burn','Buy the fat burn program')}
    {item('meal-prep-box','A lunch box of rice, green beans and minced meat','Healthy Eating Made Simple','Five simple eating habits, easy meals and a grocery list so your food supports your training.','$12','healthy-eating','Buy the eating guide')}
  </div>
  <div class="callout aa"><div><strong>Thinking of buying more than one?</strong> All Access opens all four guides, the audio workouts, the card deck and the whole Workout Club for $25 a month. Cancel any time.</div>{allin()}</div>
  <h2>Small extras</h2><div class="shop row">
    {item('mat-accessories-top','A phone with earphones beside a mat, trainers and a water bottle','12 Audio Workouts','A calm voice counts the lift, times the rest and tells you what comes next. Over two and a half hours in all.','$12','audio-workouts','Buy the audio workouts')}
    {item('mats-couple-home','A man helping a woman with a floor exercise at home','Workout Card Deck','52 bodyweight moves to print, cut and shuffle, each with three levels and an easier version.','$9','workout-cards','Buy the card deck')}
    {item('smartwatch-health',"A smartwatch on a runner's wrist",'Lock-Screen Gym Cards','Eight cards with warm-ups, reps, rest and plate maths, sized for iPhone and Android.','$7','lock-screen-cards','Buy the cards')}
  </div>
  <p class="note">You pay securely on Gumroad and get your download straight away by email and in your Gumroad library. For questions about an order, contact us through the Gumroad product page.</p>
</div></section>
"""

# ---------------------------------------------------------------- membership
membership = f"""
<section class="hero"><div class="wrap">
  <div>
    <h1>Train with us every month.</h1>
    <p class="lead">A new 4-week plan and challenge every month, the full guide library, and with All Access the animated MCKS Workout Club. You pay monthly on Gumroad and can cancel any time.</p><p><a href="try.html"><strong>Try a sample of everything first</strong></a>, no card needed.</p>
    <div class="btns">{allin()}<a class="btn btn-line" href="members.html">I'm already a member</a></div>
  </div>
  <div class="hero-stack">{CL("home-exercise-woman","A woman holding a plank on a mat in morning light","real hero-real")}<img class="stack-max" src="img/max-flex.webp" alt="Coach Max flexing both arms" width="420" height="520"></div>
</div></section>

<section class="band band-white"><div class="wrap"><h2>See it before you pay</h2><div class="svg two">{SV.big("all-access","All Access")}{SV.big("member","Member")}</div><p><a href="videos.html">Watch a video of every guide too</a></p></div></section>

<section class="band band-dark on-dark"><div class="wrap">
  <h2>Choose your plan</h2>
  <div class="plans three">
    <div class="plan best"><span class="tag">Best value: opens everything</span><h3>MCKS All Access</h3><p class="cost">$25 <span>a month</span></p><p class="pd">$9 more than Member, and nothing is locked.</p>
      <ul class="ticks"><li><strong>Opens everything on this website</strong></li><li>Every guide and download in our store, $82 bought one by one</li><li>Everything in MCKS Member</li><li>All {NA} step-by-step plans, 34 workout plans and 353 printable exercise guides</li><li>The MCKS Workout Club: an animated figure with see-through muscles for every move</li><li>370+ animated demonstrations with form tips</li><li>49 guided workouts with built-in timers and rest</li><li>Dumbbell moves in your personal plan</li><li>A food log with a daily target that adjusts to you</li><li>“Stiff today?” routines for ten areas</li><li><a href="kit.html">The Kit</a>: swap finder, 12 audio workouts, a card deck, a travel guide and the Level Up game</li></ul>
      {allin('Get All Access, $25 a month')}</div>
    <div class="plan"><h3>MCKS Member</h3><p class="cost">$15.99 <span>a month</span></p>
      <ul class="ticks"><li>{NM} step-by-step plans that carry on from the blog</li><li>24 printable workout plans</li><li>Everything in the free membership</li><li>A personal 8-week plan that gets easier or harder with you, with a spoken coach</li><li>Progress tracking: weekly minutes, measurements, photos and milestones</li><li>Strength log, daily habits and a weekly planner with calendar reminders</li><li>A week of meals in one click, recipes and a shopping list by aisle</li><li>Step challenge, movement checks, streaks and levels</li><li>Guided stretch routines</li><li>A new 4-week program every month</li><li>A new 30-day challenge with its own tracker</li><li>Early access to new videos</li><li>Longer follow-along workouts</li><li>A vote on upcoming topics</li></ul>
      {buy('qexvpe','Choose Member','btn btn-line')}</div>
    <div class="plan"><h3>Free membership</h3><p class="cost">$0 <span>no card</span></p>
      <ul class="ticks"><li>The whole blog: {NPOST} posts on training, muscles, posture, food and sleep</li><li>Workout builder with a guided timer</li><li>29 animated exercises</li><li>Interval timer, one-rep max, heart-rate and protein tools</li></ul>
      <a class="btn btn-line" href="blog.html">Join free</a></div>
  </div>
  <details class="fold"><summary>Compare them line by line</summary><table class="compare">
    <thead><tr><th scope="col">Included</th><th scope="col">Free</th><th scope="col">Member</th><th scope="col">All Access</th></tr></thead>
    <tbody>
      <tr><td>New 4-week program each month</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Monthly 30-day challenge and tracker</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Fitness blog and free tools</td><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td></tr><tr><td>Step-by-step plans that go with the blog</td><td class="no">No</td><td class="yes">{NM}</td><td class="yes">All {NA}</td></tr><tr><td>Printable workout plans</td><td class="no">No</td><td class="yes">24</td><td class="yes">All 34</td></tr><tr><td>353 printable exercise guides</td><td class="no">No</td><td class="no">No</td><td class="yes">Yes</td></tr>
      <tr><td>Early access and topic votes</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Personal 8-week plan that adjusts to you</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Progress tracking and milestones that follow you to your other devices</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Planner with calendar reminders, habits, strength log, stretch routines</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Spoken coach that names each move and counts you down</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Core and posture challenge, step challenge, streaks and levels</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>7-day meal plan, recipes and shopping list by aisle</td><td class="no">No</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Your first week, planned from seven questions</td><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
      <tr><td>Dumbbell moves in your personal plan</td><td class="no">No</td><td class="no">No</td><td class="yes">Yes</td></tr>
      <tr><td>Food log with targets that adjust to you</td><td class="no">No</td><td class="no">No</td><td class="yes">Yes</td></tr>
      <tr><td>“Stiff today?” routines for ten areas</td><td class="no">No</td><td class="no">No</td><td class="yes">Yes</td></tr>
      <tr><td>The Kit: swap finder, audio workouts, card deck, travel guide and Level Up</td><td class="no">No</td><td class="no">No</td><td class="yes">Yes</td></tr>
      <tr><td>MCKS Workout Club (animated demonstrations, guided workouts, see-through muscles)</td><td class="no">No</td><td class="no">No</td><td class="yes">Yes</td></tr>
    </tbody>
  </table></details>
  <p class="note" style="margin-top:16px">On Gumroad, pick the plan you want at checkout. Prices are in US dollars. Each membership is for one person, on one device at a time.</p>
</div></section>

<section class="band band-white" id="value"><div class="wrap split top-al"><div><h2>Bought one by one, that's $82. All Access opens it all for $25.</h2><p>Every guide and download in our store is included from day one. Then come the things we don't sell on their own.</p><ul class="ticks"><li>The 3D Workout Club, with 370+ demonstrations and 49 guided workouts</li><li>A food log that adjusts to you, and “Stiff today?” routines</li><li>Dumbbell moves in your personal plan</li><li>All {NA} step-by-step plans and 353 exercise guides</li><li>A new program and challenge every month</li></ul><div class="btns">{allin()}<a class="btn btn-line" href="videos.html">Watch what's inside</a></div></div>
<table class="stack" data-nofx><caption>Our store, one by one</caption><tbody><tr><th scope="row">30-Day Starter Plan</th><td>$9</td></tr><tr><th scope="row">4-Week Core Strength</th><td>$14</td></tr><tr><th scope="row">6-Week Home Fat Burn</th><td>$19</td></tr><tr><th scope="row">Healthy Eating Made Simple</th><td>$12</td></tr><tr><th scope="row">12 audio workouts</th><td>$12</td></tr><tr><th scope="row">Workout card deck</th><td>$9</td></tr><tr><th scope="row">Lock-screen cards</th><td>$7</td></tr><tr class="sum"><th scope="row">Total</th><td>$82</td></tr><tr class="aa"><th scope="row">All Access, each month</th><td>$25</td></tr></tbody></table></div></section>

<section class="band" id="look-in"><div class="wrap"><h2>Look inside All Access</h2><p>Try before you join. Each of these opens a real preview.</p><div class="lk4 six">
  <a href="try.html#foodlog"><img src="img/my-food.webp" alt="The food log with progress bars for protein, energy, carbs, fat and fibre" loading="lazy" width="1100" height="633"><b>A food log that adjusts</b><span>Your target moves with your weight trend and your training.</span></a>
  <a href="try.html#stiff"><img src="img/my-stiff.webp" alt="The stiffness check-in with a hip routine" loading="lazy" width="1100" height="633"><b>Stiff today?</b><span>Tap where it's tight and follow a five-minute routine.</span></a>
  <a href="workout-club.html"><img src="img/club-sim.webp" alt="The Workout Club with the animated figure in the middle of a move" loading="lazy" width="1100" height="633"><b>The Workout Club</b><span>Turn the figure, see the muscles work, and follow 49 guided workouts.</span></a>
  <a href="plans.html"><img src="img/club-library.webp" alt="The library of plans and moves" loading="lazy" width="1100" height="633"><b>{NA} step-by-step plans</b><span>See how each one begins, from better sleep to your first 5K.</span></a>
  <a href="plans.html#guides"><img src="img/club-workouts.webp" alt="A list of guided workouts" loading="lazy" width="1100" height="633"><b>{DF["nx"]} exercise guides</b><span>Read a whole one free, then find the moves you do.</span></a>
  <a href="#my-training"><img src="img/my-plan.webp" alt="The My plan page with week 1, session 1" loading="lazy" width="1100" height="633"><b>A plan built around you</b><span>Eight weeks that get easier or harder with you.</span></a>
  <a href="kit.html"><img src="img/kit/swap-wide.webp" alt="The swap finder showing three moves to do instead of a bench press" loading="lazy" width="1100" height="633"><b>The Kit</b><span>Swap a busy machine, train by ear, or shuffle a card deck.</span></a></div>
  <div class="btns">{allin()}</div></div></section>

<section class="band band-white" id="my-training"><div class="wrap">
  <h2>What opens in both plans</h2>
  <p>Look through it here. It unlocks in My Training, your private page, when you join either plan.</p>
  <div class="club-rows">
    <div class="club-row" data-tab="Your plan"><div><h3>A plan built around you</h3><p>Choose your goal, days, time, age and level, and tell it what's sore or what you'd rather skip. You get eight weeks of guided sessions. After each one you say how it felt, and the next sessions adjust.</p></div><img src="img/my-plan.webp" alt="The My plan page showing week 1, session 1 with six moves and a start button" width="1100" height="633" loading="lazy"></div>
    <div class="club-row" data-tab="This month"><div><h3 id="now-month">4 Weeks Stronger and 30 Days of Ten Minutes</h3><p>This month's program has three guided workouts and two walks a week. The challenge is one short task a day. Press start and the animated figure shows every move, counts the time and tells you when to switch legs. Choose easier or harder moves whenever you like.</p></div><img src="img/challenge.webp" alt="The 30-day challenge page with two days ticked and day 2 open" width="1100" height="633" loading="lazy"></div>
    <div class="club-row" data-tab="Progress"><div><h3>See what's changing</h3><p>Follow your weekly minutes, measurements and best lifts, and collect milestones as you go. Keep it on your account and it follows you to your other devices. Progress photos stay on your own device and are never sent to us.</p></div><img src="img/my-progress.webp" alt="The Progress page with weekly minutes, a bar chart and an activity form" width="1100" height="633" loading="lazy"></div>
    <div class="club-row" data-tab="Your week"><div><h3>Plan your week and keep the habit</h3><p>Pick a ready-made week for 2, 3 or 4 days, then change any day. Add reminders to your phone's calendar, tick off your habits and log your lifts.</p></div>{PH("mint-notebook-pen","A green notebook with a pen clipped to it")}</div>
    <div class="club-row" data-tab="Meals"><div><h3>Sort dinner without counting</h3><p>Get seven days of breakfasts, lunches, dinners and snacks in one tap. Choose vegetarian or vegan, leave out things you don't eat, and swap what you don't fancy. The shopping list builds itself.</p></div>{CL("slice-cucumber","Hands slicing cucumber on a wooden board")}</div>
    <div class="club-row" data-tab="Stretching"><div><h3>Stretch and recover</h3><p>Short follow-along routines for mornings, desk days and after training, with a timer and the animated figure beside it.</p></div>{PH("stretch-man-home","A man reaching for his foot in a seated stretch at home")}</div>
  </div>
</div></section>

<section class="band"><div class="wrap split top-al">
  <div>
    <h2>How your membership works</h2>
    <ol class="ticks light" style="list-style:none">
      <li>Join on Gumroad. Your receipt has a license key and a button that brings you back here.</li>
      <li>Open the <a href="members.html#key">Members area</a>, paste the key and sign in with Google or your email. You only paste it once.</li>
      <li>Your plans, challenge and Workout Club open on the site. Come back any time and just sign in. Your key stays saved on your account.</li>
    </ol>
    <p>Gumroad charges your card once a month and emails you before each renewal. If you cancel, you keep access until the end of the month you paid for. After that the old key stops working. To come back, you join again and get a new key. If a payment fails, Gumroad tries again and the site asks you to update your card, so you don't lose your progress over a card problem.</p>
  </div>
  <div class="faq" id="questions"><h2>Questions</h2>
  <details><summary>Who makes MCKS, and how do I know the facts are right?</summary><p>We're a small independent publisher. Health claims name their source so you can check them yourself. <a href="about.html">See how we make and check things</a>.</p></details>
  <details><summary>Do I need equipment or a gym?</summary><p>No. Every program is built for training at home with your body weight. Some moves use a chair, a counter or a towel.</p></details>
  <details><summary>I'm a beginner. Is this for me?</summary><p>Yes. Each exercise has an easier and a harder option, and the free 3-Day Kickstart is a good way to try it before you join.</p></details>
  <details><summary>How do I cancel?</summary><p>Open the membership in your Gumroad library or the link in your receipt and choose cancel. You keep access until the end of the period you paid for.</p></details>
  <details><summary>Can I switch between Member and All Access?</summary><p>Yes, you can change your plan on Gumroad from your library. After a change, sign in to the Members area and press “Check my plan” so the site picks it up straight away.</p></details>
  <details><summary>Can I share my membership?</summary><p>No, each membership is for one person. You can use it on your phone, tablet and computer, up to five devices in 30 days, one at a time. The site checks this by itself. Opening it on a second device stops the first. A license key works on one account. If someone else has used yours, sign in with Google using the email you bought with and paste the key again to take it back.</p></details>
  <details><summary>What do I get for free?</summary><p>A free membership opens the blog, the workout builder, 29 animated exercises and the training tools. It needs an email address or a Google account, and no card.</p></details>
  <details><summary>Where do I find my license key?</summary><p>In your Gumroad receipt email. Once you've used it, it's also in the <a href="members.html">Members area</a>, where you can show or copy it. You don't need it when you sign out and back in.</p></details>
  <details><summary>I cancelled. How do I come back?</summary><p>Join again on Gumroad. You'll get a new license key by email. Sign in to the Members area with the same account and paste the new key.</p></details>
  <details><summary>Is this medical advice?</summary><p>No. {DISCLAIMER}</p></details></div>
</div></section>
{TP.trust("band-white")}
"""
ld_offer = json.dumps({"@context": "https://schema.org", "@type": "Product", "name": "MCKS Fitness Club Membership",
                       "description": "Monthly home workout membership: a new 4-week plan and challenge every month, guide library, and the animated MCKS Workout Club with All Access.",
                       "brand": {"@type": "Brand", "name": "MCKS Fitness Club"}, "image": B + "img/og.jpg",
                       "offers": [{"@type": "Offer", "name": "MCKS Member", "price": "15.99", "priceCurrency": "USD", "url": L("qexvpe")},
                                  {"@type": "Offer", "name": "MCKS All Access", "price": "25.00", "priceCurrency": "USD", "url": L("qexvpe")}]})

# ---------------------------------------------------------------- members area
cfg = SETTINGS["firebaseConfig"]
if cfg and SETTINGS["workerUrl"]:
    members_mount = f"""<div id="members"><p>Loading the members area…</p></div>
<script type="module">
import {{ mountMembers }} from "./js/members.js?v=52";
mountMembers(document.getElementById("members"), {{
  firebaseConfig: {json.dumps(cfg)},
  workerUrl: {json.dumps(SETTINGS['workerUrl'])},
  levels: [ {{ tier: "allaccess", label: "MCKS All Access, $25 a month", buyUrl: {json.dumps(L('qexvpe'))} }},
            {{ tier: "member", label: "MCKS Member, $15.99 a month", buyUrl: {json.dumps(L('qexvpe'))} }} ],
  words: {{ title: "Sign in", intro: "Sign in the same way you joined, with Google or your email. New here? Create an account.",
           welcome: "Welcome back.", empty: "This month's plan is on its way. Check back soon.", buy: "Join" }},
}});
</script>"""
else:
    members_mount = """<div class="mbr"><h2 class="mbr-title">Opening soon</h2>
<p>The members sign-in is being connected to Gumroad and opens soon. If you've already joined, your plans and the Workout Club are in your Gumroad library in the meantime.</p>
<p><a class="mbr-btn" href="https://app.gumroad.com/library">Open my Gumroad library</a></p></div>"""

members = f"""
<section class="hero"><div class="wrap">
  <div><h1>Members area</h1>{members_mount}</div>
  <div><h2>Members get</h2><ul class="ticks light"><li>A personal 8-week plan that adjusts to you</li><li>My Training: progress, planner, habits, strength log, meals, recipes and stretches</li><li>This month's 4-week program and challenge</li><li>The Members' Library</li><li>The MCKS Workout Club (All Access)</li></ul>
  <p class="note">Not a member yet? <a href="membership.html">See the plans</a>. Your account details are used only to sign you in and check your membership. See <a href="legal.html">privacy</a>.</p></div>
</div></section>
"""

# ---------------------------------------------------------------- legal
legal = f"""
<section class="band"><div class="wrap legal-page">
  <h1>Privacy and health</h1>
  <details open><summary>Health</summary><p>{DISCLAIMER}</p></details>
  <details><summary>Payments</summary><p>All purchases and memberships are processed by Gumroad. We never see or store your card details. Gumroad's own terms and privacy policy apply to checkout.</p></details>
  <details><summary>What this site collects</summary><p>If you join, free or paid, we store your email address and a sign-in record with Google Firebase so you can sign in. If you pay for a plan, we also store your Gumroad license key and membership status, and check once a day that it's still active. To keep each paid membership to one person, we store a random code for each device you open it on and the last time you used it there. Your email address appears on plans you print. Which posts you've read is remembered in your own browser only. We don't sell this information.</p>
  <p>We count visits so we can improve the site: which pages are opened, the kind of site a visitor came from, their country, and whether it was a phone or a computer. These are totals only. We use no advertising trackers or tracking cookies, and we don't store IP addresses. If your browser asks sites not to track you, you aren't counted.</p><p>To delete your account, contact us through the Gumroad product page and we'll remove it.</p></details>
  <details><summary>Images</summary><p>Coach Max and the exercise figures are animated illustrations made for MCKS Fitness Club. The photos and clips of people training are licensed from Pexels. They show models, not our members or their results, and nobody in them is endorsing us.</p></details>
  <details><summary>Using our animations and drawings</summary><p>The exercise animations, drawings, Coach Max, plans and guides are © 2026 MCKS Fitness Club. Watch them here, train with them and share a link to any page. Please don't download, re-upload, sell or edit them, take off our name, or use them in another app, course, video or AI model without our written permission. If you find a copy somewhere, tell us and we'll ask for it to be taken down.</p></details>
  <details><summary>Your training progress, if you're a member</summary><p>My Training saves your plan, workouts, measurements, meals and food log in your own browser. If you press “Keep it on my account”, we also store a copy with Google Firebase so it follows you to your other devices. We only use it for that. Progress photos are never sent.</p><p>Press “Take it off my account” in My Training to delete the copy whenever you like. We delete it ourselves about 90 days after a membership ends.</p></details>
  <details><summary>Your workouts on this device</summary><p>The free workout builder keeps a count of your finished workouts and your streak in your own browser only. It isn't sent to us. Clearing your browser data removes it.</p><p>Ask Max works inside your browser, so what you type isn't sent to us. If you press the microphone, your browser turns your speech into text, and some browsers use their own online service to do that.</p></details>
  <details><summary>The weekly email</summary><p>If you join the weekly workout email, we store your email address in our own Google Firebase database so we can send it. You can unsubscribe at any time.</p></details>
  </div></section>
"""

notfound = """<section class="band"><div class="wrap split"><div><h1>That page isn't here.</h1><p>The link may be old or mistyped.</p>
<div class="btns"><a class="btn btn-lime" href="index.html">Go to the home page</a><a class="btn btn-line" href="programs.html">See the programs</a></div></div>
<img class="coach-side" src="img/max-think.webp" alt="Coach Max thinking" width="420" height="420"></div></section>"""


thanks = f"""<section class="band"><div class="wrap split"><div><h1>Thank you. Your plan is yours to keep.</h1>
<p class="lead">Download it from the Gumroad page you just came from. The same link is in your receipt email, so you can open it again any time.</p>
<div class="btns"><a class="btn btn-lime" href="members.html">Open your free account</a><a class="btn btn-line" href="workout.html">Start a workout now</a></div></div>
<img class="coach-side" src="img/max-thumbs.webp" alt="Coach Max giving a thumbs up" width="420" height="420"></div></section>
<section class="band"><div class="wrap"><h2>Use these with your plan</h2><div class="ty">
<article class="item"><div class="body"><h3><a href="exercises.html">See how each move looks</a></h3><p>Animated demonstrations with the muscles worked and the mistake to avoid.</p></div></article>
<article class="item"><div class="body"><h3><a href="tools.html">Time your sets</a></h3><p>An interval timer, a one-rep max calculator and heart-rate zones.</p></div></article>
<article class="item"><div class="body"><h3><a href="blog.html">Read the blog</a></h3><p>Form, food, sleep and walking, with the sources named.</p></div></article></div></div></section>
<section class="band band-dark"><div class="wrap"><h2>What comes after this plan?</h2><p>All Access opens every step-by-step plan, 353 exercise guides, the Workout Club and a plan that adjusts to you. Cancel any time.</p>
<div class="btns">{allin()}<a class="btn btn-line" href="membership.html">Look inside first</a></div></div></section>"""


# ---------------------------------------------------------------- free workout builder
workout = f"""
<section class="hero"><div class="wrap">
  <div>
    <h1>Build a free workout</h1>
  <p class="lead">Pick a time, a focus and a level, then press start. The timer shows each move and beeps when it's time to switch. Timing your own session? Use the <a href="tools.html">training tools</a>.</p></div>
  {PH("plank-follow-video","A man holding a plank while he follows a workout on a laptop","real hero-real wide-only",False)}
</div></section>
<section class="band" style="padding-top:0"><div class="wrap">
  <div id="w-history" class="callout" hidden>On this device: <strong id="h-total">0</strong> workouts done, current streak <strong id="h-streak">0</strong> days. Keep it going.</div>
  <div id="w-setup" class="w-setup">
    <form class="w-form" onsubmit="return false">
      <label>Time<select id="w-min"><option value="10">10 minutes</option><option value="20" selected>20 minutes</option><option value="30">30 minutes</option></select></label>
      <label>Focus<select id="w-focus"><option value="full">Full body</option><option value="core">Core</option><option value="legs">Legs and glutes</option><option value="upper">Upper body</option><option value="cardio">Cardio</option></select></label>
      <label>Level<select id="w-lvl"><option value="easy">Beginner</option><option value="regular" selected>Regular</option><option value="hard">Harder</option></select></label>
    </form>
    <div id="w-plan" aria-live="polite"></div>
  </div>
  <section id="w-run" class="w-run" hidden aria-label="Workout timer">
    <div class="t-bar"><b id="t-prog"></b></div>
    <div class="t-grid">
      <video id="t-video" muted loop playsinline width="640" height="640"></video>
      <div class="t-side">
        <p class="kicker" id="t-label"></p>
        <h2 id="t-name"></h2>
        <div class="t-ring" id="t-ring"><span id="t-time">0</span><small>seconds</small></div>
        <p id="t-cue"></p>
        <p class="note" id="t-next"></p>
        <div class="btns"><button class="btn btn-lime" id="t-pause" type="button">Pause</button><button class="btn btn-line" id="t-skip" type="button">Skip</button><button class="btn btn-line" id="t-stop" type="button">End workout</button></div>
      </div>
    </div>
  </section>
  <section id="w-done" class="w-done" hidden>
    <img src="img/max-thumbs.webp" alt="Coach Max giving two thumbs up" width="260" height="260">
    <div><h2>Workout done. Nice work.</h2>
    <p>Current streak: <strong id="d-streak">1</strong> days. Workouts on this device: <strong id="d-total">1</strong>.</p>
    <p>Want a plan that builds week by week instead of a new mix each day? The free 3-Day Kickstart is a good start, and members get a new 4-week program every month.</p>
    <div class="btns">{buy('kickstart','Get the free 3-day plan')}<a class="btn btn-line" href="membership.html">See the membership</a><button class="btn btn-line" id="d-again" type="button">Build another</button></div></div>
  </section>
  <div class="lkhead"><div><h2>Guided workouts in the club</h2><p>49 ready-made sessions that count your sets and time your rest.</p></div><a class="btn btn-line" href="workout-club.html#workouts">Browse them all</a></div><div class="w4" data-locked="workouts:4"></div>
  <p class="note">{DISCLAIMER}</p>
</div></section>
"""

# ---------------------------------------------------------------- exercise library
exercises = f"""
<section class="hero" id="library"><div class="wrap">
  <div>
    <h1>Exercise library</h1>
  <p class="lead">Tap a move to watch it, see the muscles it works and the mistake to avoid. No equipment needed.</p></div>
  {PH("push-up-park-man","A man at the bottom of a push-up in a park","real hero-real wide-only",False)}
</div></section>
<section class="band" style="padding-top:0"><div class="wrap">
  <article id="lib-detail" class="lib-detail" hidden></article>
  <div id="lib-chips" class="lib-chips" role="group" aria-label="Filter by body area"></div>
  <div id="lib-grid" class="lib-grid"></div>
  {UP3D}
  <noscript><ul>{"".join(f'<li>{e["name"]}: {e["cue"]}</li>' for e in EX)}</ul></noscript>
  <div class="lkhead"><div><h2>375 more in the club</h2><p>Gym, dumbbell, band and stretching moves, each with steps.</p></div><a class="btn btn-line" href="workout-club.html#demos">Browse them all</a></div><div data-locked="demos:6"></div>
</div></section>
"""
ld_ex = json.dumps({"@context": "https://schema.org", "@type": "ItemList", "name": "MCKS Fitness Club exercise library",
    "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": e["name"], "url": B + "exercises.html#" + e["id"]} for i, e in enumerate(EX)]})

# ---------------------------------------------------------------- training tools
tools_page = f"""
<section class="hero"><div class="wrap"><div>
  <h1>Training tools</h1>
  <p class="lead">Four free tools for your next session. What you type in them stays on this page.</p></div>
  {PH("check-watch-woman","A woman checking her sports watch","real hero-real wide-only",False)}
</div></section>
<section class="band" style="padding-top:0"><div class="wrap">
  <div class="tt" id="tt" role="tablist" aria-label="Tools"><button role="tab" type="button" data-k="timer" aria-controls="tp-timer">Interval timer</button><button role="tab" type="button" data-k="max" aria-controls="tp-max">One-rep max and plates</button><button role="tab" type="button" data-k="heart" aria-controls="tp-heart">Heart-rate zones</button><button role="tab" type="button" data-k="protein" aria-controls="tp-protein">Daily protein</button></div>

  <div class="tp" id="tp-timer" role="tabpanel" aria-label="Interval timer">
    <div id="i-set" class="tgrid"><div><h2>Interval timer</h2><p>Pick a set-up or make your own. It beeps for the last three seconds and keeps your screen on.</p>
      <div class="pres"><button type="button" data-pre="tabata"><b>Tabata</b>20 on, 10 off, 8 rounds</button><button type="button" data-pre="even"><b>Even</b>30 on, 30 off, 10 rounds</button><button type="button" data-pre="minute"><b>Every minute</b>40 on, 20 off, 10 rounds</button><button type="button" data-pre="long"><b>Long</b>60 on, 30 off, 6 rounds</button></div></div>
      <div><div class="tf"><label>Work (seconds)<input id="i-w" type="number" min="5" max="600" value="30" inputmode="numeric"></label><label>Rest (seconds)<input id="i-r" type="number" min="0" max="600" value="30" inputmode="numeric"></label><label>Rounds<input id="i-n" type="number" min="1" max="60" value="10" inputmode="numeric"></label></div><p id="i-sum" aria-live="polite"></p><button class="btn btn-lime" id="i-go" type="button">Start timer</button><p id="i-fin" class="callout" hidden>Done. Walk around until your breathing settles.</p></div></div>
    <div id="i-run" class="i-run" hidden><h2 id="i-lab"></h2><p id="i-rd"></p><div class="t-ring" id="i-ring"><span id="i-t">0</span></div><div class="btns"><button class="btn btn-lime" id="i-p" type="button">Pause</button><button class="btn btn-line" id="i-s" type="button">Skip</button><button class="btn btn-line" id="i-x" type="button">Stop</button></div></div>
    <p class="note">Want the moves shown on screen too? <a href="workout.html">Build a guided workout</a>.</p>
  </div>

  <div class="tp" id="tp-max" role="tabpanel" aria-label="One-rep max and plates" hidden><div class="tgrid">
    <div><h2>One-rep max</h2><p>Estimate your best single lift from a set you already did, so you never have to test it.</p><div class="tf"><label>Weight<input id="o-w" type="number" min="1" max="1500" step="0.5" value="100" inputmode="decimal"></label><label>Reps<input id="o-r" type="number" min="1" max="10" value="5" inputmode="numeric"></label><label>Unit<select id="o-u"><option>lb</option><option>kg</option></select></label></div><div id="o-out" aria-live="polite"></div></div>
    <div><h2>What to put on the bar</h2><p>Type the total. You get the plates for each side.</p><div class="tf"><label>Total<input id="b-t" type="number" min="1" max="1500" step="0.5" value="135" inputmode="decimal"></label><label>Bar<select id="b-b"></select></label><label>Unit<select id="b-u"><option>lb</option><option>kg</option></select></label></div><div id="b-out" aria-live="polite"></div></div></div>
    <p class="note">The estimate averages the Epley and Brzycki formulas. A <a href="https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf" target="_blank" rel="noopener">2006 study of 70 adults</a> advises using sets of 10 reps or fewer. Use a spotter or safety bars for heavy lifts.</p>
  </div>

  <div class="tp" id="tp-heart" role="tabpanel" aria-label="Heart-rate zones" hidden><div class="tgrid">
    <div><h2>Heart-rate zones</h2><p>See how fast your heart should beat in moderate and hard exercise.</p><div class="tf"><label>Your age<input id="h-a" type="number" min="18" max="100" value="35" inputmode="numeric"></label></div></div>
    <div id="h-out" aria-live="polite"></div></div>
    <p class="note">Uses the <a href="https://www.cdc.gov/physicalactivity/basics/measuring/heartrate.htm" target="_blank" rel="noopener">CDC's method</a>: 220 minus your age, then 64 to 76 percent for moderate and 77 to 93 percent for hard. It's an average, so go by how you feel as well. Some heart and blood pressure medicines change your heart rate. If you take one or have a heart condition, ask your doctor what's right for you.</p>
  </div>

  <div class="tp" id="tp-protein" role="tabpanel" aria-label="Daily protein" hidden><div class="tgrid">
    <div><h2>Daily protein</h2><p>A sensible range for healthy adults who train.</p><div class="tf"><label>Body weight<input id="p-w" type="number" min="30" max="700" value="160" inputmode="decimal"></label><label>Unit<select id="p-u"><option>lb</option><option>kg</option></select></label></div></div>
    <div id="p-out" aria-live="polite"></div></div>
    <p class="note">Based on 1.4 to 2.0 grams per kilogram a day from the <a href="https://pubmed.ncbi.nlm.nih.gov/28642676/" target="_blank" rel="noopener">International Society of Sports Nutrition</a> and a <a href="https://pubmed.ncbi.nlm.nih.gov/28698222/" target="_blank" rel="noopener">review of 49 studies</a>. If you have kidney disease, are pregnant or breastfeeding, or are under 18, ask your doctor or a dietitian instead.</p>
  </div>
  <div class="callout"><strong>Keep it all in one place.</strong> Members get a personal 8-week plan, a strength log, progress tracking and calendar reminders in My Training. <a href="membership.html#my-training">Look inside</a>.</div>
  <p class="note">{DISCLAIMER}</p>
</div></section>
"""

# the post that goes with each long video (from mcks-media/library/stage/blogs.py): the newest six show at the top of the blog
VIDP = [("2026-12-25", "hip-stretches-for-tight-hips"), ("2026-12-26", "how-to-lose-belly-fat"), ("2026-12-27", "first-push-up"), ("2026-12-28", "triceps"), ("2026-12-29", "five-desk-stretches"), ("2026-12-30", "walking-tall"), ("2026-12-31", "back-pain-basics"), ("2027-01-01", "ten-minute-abs-standing"), ("2027-01-02", "hip-thrust-vs-glute-bridge"), ("2027-01-03", "fitness-after-a-long-break"), ("2027-01-04", "what-is-calisthenics"), ("2027-01-05", "how-muscles-grow"), ("2027-01-06", "why-back-stiff-in-the-morning"), ("2027-01-07", "measure-progress")] + [(f"2027-01-{8 + i:02d}", x) for i, x in enumerate("quiet-apartment-workout warm-up-properly why-knees-hurt-going-downstairs twenty-minute-dumbbell-circuit movement-breaks soreness-is-lactic-acid balance-training why-grip-gives-out-first weekend-warrior seven-thousand-steps what-is-core-stability rounded-shoulders fall-asleep-faster chair-exercises-full-routine calves evening-wind-down walk-after-meals emom-workout hamstrings exercise-for-women-who-hate-cardio how-to-hip-hinge-with-a-stick muscle-confusion resistance-band-legs when-you-miss-a-week".split())]
_t = {d[0]: d for d in POSTS}; assert all(x in _t for _, x in VIDP), [x for _, x in VIDP if x not in _t]
VIDROW = f"""<section class="band vp" id="from-videos"><div class="wrap"><h2>Came from one of our videos?</h2><p>Here is the full story behind the latest ones.</p><div class="vp-l" data-v='{json.dumps([[a, x, _t[x][1]] for a, x in VIDP], ensure_ascii=False).replace("'", "&#39;")}'></div></div></section>"""
blog = f"""
<section class="band bl-top"><div class="wrap">
  <h1>The blog: straight facts about fitness</h1>
  <p class="lead">{NPOST} free posts. What do you want to know?</p>
  <form class="bl-find" role="search" onsubmit="return false"><input id="bl-q" type="search" placeholder="Try sleep or knees" aria-label="Search the blog"><button class="btn btn-lime" type="submit" id="bl-go">Search</button></form>
  <div class="topics">{TOPICS}</div>
</div></section>
<section class="band bl-main" id="posts"><div class="wrap">
  <div data-locked="" id="blog-app"><div class="bl-bar"><div class="bl-who"><b>Topic</b><div class="bl-tops" id="bl-t" role="group" aria-label="Topics"></div></div><div class="bl-who"><b>For</b><div class="bl-tops" id="bl-w" role="group" aria-label="Who it's for"></div></div></div><p class="bl-n" id="bl-n" aria-live="polite"></p><div class="bl-grid" id="bl-g"></div><button class="btn btn-line bl-more" type="button" id="bl-m">Show more posts</button></div>
  <noscript><ul>{"".join(f'<li><a href="{d[0]}.html">{html.escape(d[1])}</a></li>' for d in POSTS)}</ul></noscript>
</div></section>
{VIDROW}
<div id="blog-join" class="only-out"></div>
<section class="band band-white"><div class="wrap"><h2>Read these without signing in</h2><ul class="open-l">{"".join(f'<li><a href="{d[0]}.html">{html.escape(d[1])}</a></li>' for d in POSTS if d[0] in OPEN)}</ul></div></section>
<section class="band band-dark on-dark"><div class="wrap split">
  <div><h2>Ready to put it to work?</h2><p>Reading is free. When you want it done for you, every post leads to a step-by-step plan. Members open them, plus a new 4-week program each month and a personal plan that adjusts to them. All Access adds {PAIDN["9"]} exercise guides and the animated Workout Club.</p>
  <div class="btns">{allin()}<a class="btn btn-line" href="plans.html">See the step-by-step plans</a></div></div>
  <img class="coach-side" src="img/max-thumbs.webp" alt="Coach Max giving two thumbs up" width="420" height="420" loading="lazy">
</div></section>
"""
def promo(slug):
    if OF.quiet(slug): return ""
    x = PLANS[DF["link"][slug]]; al = x[2] == "a"
    return f"""<div class="promo"><div><p class="p-n">Your next step</p><h2>{html.escape(x[1])}</h2><p>{html.escape(x[5])}</p><p>All Access opens this and all {len(PLANS)} step-by-step plans, {PAIDN["9"]} exercise guides and the animated Workout Club.</p><div class="btns"><a class="btn btn-lime gumroad-button" data-need="{"allaccess" if al else "member"}" data-go="{PLANU}{x[0]}" href="{AAU}">Get All Access, $25 a month</a><a class="btn btn-line" href="plans.html#{x[0]}">Look inside</a></div>{"" if al else '<p class="p-m">This one also opens with Member, $15.99 a month. <a href="membership.html">Compare plans</a></p>'}</div><img src="img/lib/{x[4]}.webp" alt="" width="150" height="150" loading="lazy"></div>"""
def printfoot(slug):
    # shown only on paper and in saved PDFs: real links back to the website
    h = B.split("//")[1].rstrip("/"); x = PLANS[DF["link"][slug]] if slug in DF["link"] else None
    nxt = f'<br>Next step, {html.escape(x[1])}: <a href="{B}plans.html#{x[0]}">{h}/plans</a>' if x else ""
    return f'<p class="po"><b>MCKS Fitness Club</b><br>Read this online: <a href="{B}{slug}">{h}/{slug}</a><br>Free 3-day plan and animated exercises: <a href="{B}">{h}</a>{nxt}</p>'
def post(d):
    slug, t, _, k, s, art, v = d; pool = [x for x in POSTS if x[3] == k]; i = pool.index(d); near = [pool[(i + n) % len(pool)] for n in (1, 2, 3) if len(pool) > n] or POSTS[:3]
    card = lambda x: f'<a class="bc" href="{x[0]}.html"><i><img src="img/lib/{x[5]}.webp" alt="" loading="lazy" width="220" height="150"></i><span><b>{html.escape(x[1])}</b><small>{html.escape(x[4])}</small></span></a>'
    BODY[slug] = BODY[slug] + f'<p class="note">Checked {"23" if slug in FRESH else "22"} December 2026. {DISCLAIMER}</p>'
    return f"""
<article class="band"><div class="wrap post">
  <nav class="crumb np" aria-label="Where you are"><a class="btn btn-line" href="blog.html"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>All blog posts</a><a class="crumb-t" href="blog.html#{k}">More on {TOPN[k].lower()}</a></nav>
  <h1>{html.escape(t)}</h1>
  <div class="post-top"><img class="post-art" src="img/lib/{art}.webp" alt="" width="300" height="300"><div>{f'<p class="verdict">{html.escape(v)}</p>' if v else ""}<p class="post-a">{html.escape(s)}</p></div></div>
  <p class="rt">{max(2, round(len(re.sub("<[^>]+>", " ", BODY[slug]).split()) / 200))}-minute read{" with sources" if "<a " in BODY[slug].split('class="src"')[-1].split("</ul>")[0] and 'class="src"' in BODY[slug] else ""}</p>{'<ul class="inside">' + "".join(f"<li>{html.escape(h)}</li>" for h in DF["inside"][slug]) + '</ul>' if DF["inside"].get(slug) and slug not in OPEN else ""}
  {f'<div id="post-body" data-slug="{slug}">' + BODY[slug].replace("%IMG%", "img/lib/") + "</div>" if slug in OPEN else f'<div id="post-body" class="gated" data-slug="{slug}" aria-live="polite"></div>'}
  <div class="btns np after"{"" if slug in OPEN else " hidden"}><button class="btn btn-line" type="button" onclick="print()">Print or save as PDF</button></div>
  {OF.offers(slug, k, BODY[slug], allin)}
  {printfoot(slug)}
  {promo(slug)}
  <div class="more-p"><h2>Read next</h2><div class="bl-grid">{"".join(card(x) for x in near)}</div></div>
</div></article>
"""
def article(a):
    moves = "".join(f'<a class="mini-move" href="exercises.html#{m}"><img src="media/{m}.jpg" alt="" width="120" height="120" loading="lazy"><span>{EXN[m]}</span></a>' for m in a["moves"] if m in EXN)
    src = ("<h2>Sources</h2><ul>" + "".join(f'<li><a href="{u}" rel="noopener">{t}</a></li>' for t, u in a["sources"]) + "</ul>") if a["sources"] else ""
    more = "".join(f'<li><a href="{b["slug"]}.html">{b["h1"]}</a></li>' for b in ARTICLES if b is not a)[:2000]
    first = re.search(r"<p>.*?</p>", a["body"], re.S).group(0)
    BODY[a["slug"]] = a["body"].replace(first, "", 1).replace("—", ",") + OLDER[a["slug"]] + f'<h2>Moves to try</h2><div class="mini-moves">{moves}</div>{src}<p class="note">{DISCLAIMER}</p>'
    return f"""
<article class="band"><div class="wrap art">
  <nav class="crumb np" aria-label="Where you are"><a class="btn btn-line" href="blog.html"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>All blog posts</a></nav>
  <h1>{a["h1"]}</h1>
  <img class="art-hero" src="img/{a["img"]}" alt="" width="1200" height="800">
  {first}
  <div id="post-body" class="gated" data-slug="{a["slug"]}" aria-live="polite"></div>
  {OF.offers(a["slug"], "2", BODY[a["slug"]], allin)}
  {printfoot(a["slug"])}
  {promo(a["slug"])}
  <h2>More posts</h2><ul>{more}</ul>
</div></article>
"""

# ---------------------------------------------------------------- step-by-step plans (what each post leads to)
NM = sum(1 for x in DF["plans"] if x[2] == "m"); NA = len(DF["plans"])
KIND = {"start": ("Start and habits", "first-30-days steps-ladder progress-kit family-active stress-10-days recovery-week sleep-14-days"), "strong": ("Get stronger", "strength-foundations push-up-6-weeks pull-up-10-weeks bands-6-weeks lift-form build-your-week arms-6-weeks chest-shoulders back-lats legs-6-weeks glutes-6-weeks core-30-days lose-fat-keep-muscle"), "move": ("Posture and mobility", "desk-reset strong-back neck-shoulders hip-mobility mobility-14-days feet-calves strong-knees balance-28-days"), "fit": ("Fat loss and fitness", "fat-loss-12-weeks lose-fat-keep-muscle cardio-4-weeks run-5k steps-ladder"), "food": ("Food", "protein-week meal-prep-4-weeks plants-14-days budget-week sugar-salt-swaps training-food fat-loss-12-weeks"), "older": ("After 60", "after-60 balance-28-days steps-ladder feet-calves")}
KOF = {x: " ".join(k for k, (_, l) in KIND.items() if x[5:] in l.split()) for x in PLANS}; assert all(KOF.values()), KOF
def locked(n, what="more lines to follow and tick off"):
    return f'<div class="lkb" aria-hidden="true">{"".join(f"<i style=--w:{w}%></i>" for w in (88, 64, 77))}</div><p class="lk-n">{LK("inl")} <strong>{n} {what}</strong> open with your plan.</p>' if n else ""
def work_card(w):
    al = w[2] == "a"
    return f"""<details class="pl" id="w-{w[0]}"><summary><img src="img/lib/{w[4]}.webp" alt="" width="92" height="92" loading="lazy"><span><b>{html.escape(w[1])}</b><small>{html.escape(w[3])}</small><em>{"All Access" if al else "Member and All Access"}</em></span>{LK()}</summary><div class="pl-b"><div class="tw" data-locked="">{w[5].replace("%IMG%", "img/lib/")}</div>{locked(w[6], "more parts" if w[6] > 1 else "more part")}<div class="btns"><a class="btn btn-lime gumroad-button" data-need="{"allaccess" if al else "member"}" data-go="{PLANU}{w[0]}" href="{AAU}">Unlock it with All Access, $25 a month</a></div></div></details>"""
def plan_card(x):
    al = x[2] == "a"; n = sum(1 for v in DF["link"].values() if v == x[0])
    return f"""<details class="pl" id="{x[0]}" data-k="{KOF[x[0]]}"><summary><img src="img/lib/{x[4]}.webp" alt="" width="92" height="92" loading="lazy"><span><b>{html.escape(x[1])}</b><small>{html.escape(x[3])}</small><em>{"All Access" if al else "Member and All Access"}</em></span>{LK()}</summary><div class="pl-b"><p>{html.escape(x[5])}</p><p class="pk">Here's how it starts:</p><div class="tw" data-locked="">{x[6].replace("%IMG%", "img/lib/")}</div>{locked(x[8])}<p class="note">It remembers what you've ticked, prints on paper and names its sources.</p><div class="btns"><a class="btn btn-lime gumroad-button" data-need="{"allaccess" if al else "member"}" data-go="{PLANU}{x[0]}" href="{AAU}">Get All Access, $25 a month</a><a class="btn btn-line" href="membership.html">Compare plans</a></div>{"" if al else '<p class="note">This one also opens with Member, $15.99 a month.</p>'}</div></details>"""
plans_page = f"""
<section class="hero"><div class="wrap"><div><h1>Read it, then do it.</h1><p class="lead">{NA} step-by-step plans that pick up where the blog stops. Each one says what to do, day by day or week by week, and remembers what you've ticked off. Member opens {NM}. All Access opens every one.</p><div class="btns">{allin()}<a class="btn btn-line" href="blog.html">Read the blog free</a></div></div>{PH("mint-notebook-pen","A green notebook with a pen clipped to it","real hero-real wide-only",False)}</div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="pl-f" role="group" aria-label="Filter the plans" data-locked=""><button type="button" class="chip-l" data-k="" aria-pressed="true">All {NA}</button>{"".join(f'<button type="button" class="chip-l" data-k="{k}" aria-pressed="false">{n}</button>' for k, (n, _) in KIND.items())}</div><div class="pl-g" data-locked="">{"".join(plan_card(x) for x in DF["plans"])}</div></div></section>
<section class="band band-white" id="workouts"><div class="wrap"><h2>Workouts ready to print</h2><p>{len(DF["work"])} sessions and programs for the days you don't want to think. Tap one to see how it begins.</p><div class="pl-g" data-locked="">{"".join(work_card(w) for w in DF["work"])}</div></div></section>
<section class="band" id="guides"><div class="wrap"><h2>{DF["nx"]} exercise guides, one page each</h2><p>Steps, sets, rest, the common mistake and how to get more from it. Here's a whole one, then look for the moves you do.</p>
  <div class="gd-w" data-locked=""><article class="gd-s"><p class="tag">Free sample</p><img src="img/lib/{DF["sample"][1]}.webp" alt="" width="120" height="120" loading="lazy"><h3>{html.escape(DF["sample"][0])}</h3>{DF["sample"][2].split("<p>Stop if")[0]}</article>
  <div class="gd-f"><label for="gd-q">Find your exercise</label><input id="gd-q" type="search" placeholder="Try row, glutes, band or beginner"><div class="gd-l" id="gd-l" aria-live="polite"></div><button type="button" class="btn btn-line" id="gd-m">Show more</button></div></div></div></section>
<section class="band band-dark on-dark"><div class="wrap split"><div><h2>Open the whole lot for $25 a month</h2><ul class="ticks light"><li>All {NA} step-by-step plans, ticked off as you go</li><li>Every workout above, ready to print</li><li>All {DF["nx"]} exercise guides</li><li>The animated Workout Club, with 370+ demonstrations</li></ul><p>That's less than a dollar a day, and you can cancel any time.</p><div class="btns">{allin()}<a class="btn btn-line" href="workout-club.html">Look inside the Workout Club</a></div></div><img class="coach-side" src="img/max-point.webp" alt="Coach Max pointing" width="400" height="400" loading="lazy"></div>
<div class="wrap"><p class="note" style="margin-top:20px">{DISCLAIMER}</p></div></section>
"""

# ---------------------------------------------------------------- find your plan (programs page)
quiz = f"""
<section class="band band-white" id="find"><div class="wrap split">
  <div>
    <h2>Not sure where to start?</h2><p>Three quick questions and we'll point you to the plan that fits you now.</p>
  <img class="coach-side" src="img/max-think.webp" alt="Coach Max thinking" width="300" height="300" loading="lazy"></div>
  <form class="quiz" id="quiz" onsubmit="return false">
    <fieldset><legend>How active are you right now?</legend>
      <label><input type="radio" name="a" value="0" required> Hardly at all</label><label><input type="radio" name="a" value="1"> A little, now and then</label><label><input type="radio" name="a" value="2"> I train most weeks</label></fieldset>
    <fieldset><legend>What do you want most?</legend>
      <label><input type="radio" name="g" value="habit" required> Build a routine I stick to</label><label><input type="radio" name="g" value="core"> A stronger core and better posture</label><label><input type="radio" name="g" value="fat"> Burn fat and get fitter</label><label><input type="radio" name="g" value="food"> Eat better</label></fieldset>
    <fieldset><legend>How do you like to train?</legend>
      <label><input type="radio" name="s" value="once" required> Give me one plan to follow</label><label><input type="radio" name="s" value="all"> I want everything at once</label><label><input type="radio" name="s" value="monthly"> Something new every month</label></fieldset>
    <button class="btn btn-ink" type="submit" id="quiz-go">Show my plan</button>
    <div class="quiz-out" id="quiz-out" aria-live="polite"></div>
  </form>
</div></section>
"""
quiz_js = """<script>
{
  const P={kick:['3-Day Home Workout Kickstart','Free','A three-day start: three 20-minute sessions with a tracker.','kickstart'],
    starter:['30-Day No-Equipment Starter Plan','$9','Four weeks of full-body workouts that build up slowly.','starter-plan'],
    core:['4-Week Core Strength Program','$14','Plank, dead bug, bird dog and bridge progressions.','core-strength'],
    fat:['6-Week Home Fat Burn Program','$19','Cardio and strength circuits that build week by week.','fat-burn'],
    food:['Healthy Eating Made Simple','$12','Five simple habits, easy meals and a grocery list.','healthy-eating'],
    bundle:['Complete Home Training Bundle','$39','All four programs together, $54 if bought separately.','bundle'],
    member:['MCKS All Access','$25 a month','Every plan, every guide, the animated Workout Club and a new program each month.','qexvpe']};
  const f=document.getElementById('quiz'),o=document.getElementById('quiz-out');
  f.addEventListener('submit',()=>{
    const a=f.a.value,g=f.g.value,s=f.s.value; if(!a||!g||!s){o.textContent='Please answer all three questions.';return;}
    let k=s==='monthly'?'member':s==='all'?'bundle':g==='core'?'core':g==='fat'?(a==='0'?'starter':'fat'):g==='food'?'food':(a==='2'?'starter':'kick');
    const p=P[k],u='""" + S + """/l/'+p[3];
    o.replaceChildren();const h=document.createElement('h3');h.textContent='Your best fit: '+p[0];const t=document.createElement('p');t.textContent=p[2]+' '+p[1]+'.';
    const b=document.createElement('a');b.className='btn btn-lime gumroad-button';b.href=u;b.target='_blank';b.rel='noopener';b.textContent=k==='kick'?'Get the free plan':(k==='member'?'See the membership':'Get this plan');if(k==='member')b.href='membership.html';
    o.append(h,t,b);
  });
}
</script>"""

club_page = f"""
<section class="hero"><div class="wrap">
  <div>
    <h1>The MCKS Workout Club</h1>
    <p class="lead">Every move on an animated figure with see-through muscles, 370+ demonstrations, ready-made workouts and a coach that counts your sets and times your rest. Ask Max for a workout by typing or talking. It runs in your browser on phone, tablet or computer.</p>
    <div class="btns">{buy('qexvpe','Get All Access, $25 a month')}<a class="btn btn-line" href="members.html">Open it (members)</a></div>
  </div>
  <img class="club-shot" src="img/club-sim.webp" alt="The Workout Club simulator in Muscles view, showing a back squat with the quads and glutes glowing and labelled" width="1100" height="608">
</div></section>

<section class="band band-white"><div class="wrap">
  <h2>Look around inside</h2>
  <p>Everything in the club is listed here. A lock means it opens with a paid plan. Tap one to see which.</p>
  <div id="inside"><p>Inside: a 3D figure with 71 moves, 375 animated demonstrations, 49 guided workouts, five weekly plans and My Training.</p></div>
</div></section>

<section class="band"><div class="wrap split">
  <div>
    <h2>A preview from the 3D Studio</h2>
    <p>This is one of the MCKS 3D Studio demonstrations, in our own skin tone with the working muscles highlighted. Members get the full library inside the Workout Club.</p>
    <div class="btns">{buy('qexvpe','Join All Access')}</div>
  </div>
  <button type="button" class="lkv" data-lk="x" data-n="3D Studio demonstrations" data-w="Our own 3D demonstrations with the working muscles highlighted." aria-label="3D Studio demonstrations, locked"><img src="img/club-studio.webp" alt="A 3D figure doing an ab wheel rollout" width="960" height="540" loading="lazy">{LK("big")}</button>
</div></section>

<section class="band band-white"><div class="wrap">
  <div class="callout">Already paid? Sign in on the <a href="members.html">members page</a> and press <strong>Open the Workout Club</strong>. Member plan? You can upgrade to All Access on Gumroad at any time.</div>
</div></section>
"""

import kitpages as KP
import whopages as WP; WP.check({d[0] for d in POSTS}, PLANS)
PAGES = [
    (DP.FN, "Free 21-Day Reset: Home Workout Plan and Poster | MCKS", "Free until 10 January 2027: a 21-day home workout plan, wall poster, 10-minute audio workout and phone wallpapers. No equipment, no jumping.", DP.body(allin), dict(scripts=DP.JS)),
    ("kit.html", "The Kit: Swap Finder, Audio Workouts and Card Deck | MCKS", "Look inside the Kit: a gym swap finder, audio workouts, a printable workout card deck, lock-screen cards, a travel guide and a fitness game. Part of All Access.", KP.kit(LK, allin, buy), {}),
    ("calculators.html", "Free BMI, TDEE and Macro Calculators | MCKS Fitness Club", "Work out your BMI, the calories a day that keep your weight steady, and what your macros look like in grams. Free, private and no sign-up.", TP.calculators(allin, DISCLAIMER), dict(scripts='<script src="js/calc.js?v=52" defer></script>')),
    ("food.html", "Food Finder: Protein, Fibre and Iron in Everyday Foods | MCKS", f"See how much protein, fibre, iron, calcium and more is in {len(TP.F)} everyday foods, in normal portions. Free, with figures from the US Department of Agriculture.", TP.food(allin, DISCLAIMER), dict(scripts='<script src="js/food.js?v=52" defer></script>')),
    ("muscles.html", "Muscle Map: Tap a Muscle, Get Exercises | MCKS Fitness Club", "An interactive map of the front and back of the body. Tap a muscle to see what it does and the home exercises that train it. Free.", TP.muscles(allin, DISCLAIMER), dict(scripts='<script type="module" src="js/musclemap.js?v=52"></script>')),
    ("music.html", "Free Workout Music: No Lyrics, No Ads, No Sign-Up | MCKS", "Free workout music sorted by pace: electronic, rock, hip hop, drum and bass, epic, and calm tracks for stretching. Play it here or download it.", TP.music(allin, DISCLAIMER, *MUS), dict(scripts='<script src="js/music.js?v=52" defer></script>')),
    ("templates.html", "Free Printable Workout Log, Meal Planner and Trackers | MCKS", "Printable, fillable fitness templates: a workout log, a 7-day starter checklist, a meal planner with shopping list, habit trackers and more.", TP.templates(allin, LK), {}),
    ("explore.html", "Find Anything: Exercises, Plans, Tools and Posts | MCKS", "Search every exercise, plan, tool, food and post on MCKS Fitness Club, or browse by category.", TP.explore(), {}),
    ("try.html", "Try All Access Free: Samples and Quick Guides | MCKS", "Try a working sample of every part of MCKS All Access, with a one-minute guide to using each one. No card and no sign-up.", TP.tryit(allin, LK), dict(scripts='<script src="js/try.js?v=52" defer></script>')),
    ("about.html", "About MCKS Fitness Club and How We Check Facts", "Who we are, how our animated exercises are made, how we check health claims, and what you won't find here.", TP.about(allin, NPOST, SETTINGS["youtube"]), {}),
    ("quiz.html", "What's Holding You Back? Free Fitness Quiz | MCKS Fitness Club", "Seven quick questions to find the one thing most worth fixing in your training first, with three steps for this week. Free, no email needed.", KP.quiz(), dict(scripts=KP.QJS)),
    ("index.html", "MCKS Fitness Club: Animated Home Workouts with Coach Max",
     "Home workouts where you see every move before you do it. Free 3-day plan, printable programs and a monthly membership. No gym or equipment needed.",
     home, dict(scripts=demo_js + signup_js, extra_head=f'<script type="application/ld+json">{ld_org}</script>' + WD.alt(B))),
    ("programs.html", "Home Workout Programs and Plans | MCKS Fitness Club",
     "Printable no-equipment home workout programs: free 3-day Kickstart, 30-day starter plan, core, fat burn, healthy eating and the $39 bundle.",
     programs + quiz, dict(scripts=quiz_js)),
    ("membership.html", "All Access Home Workout Membership, $25 a Month | MCKS Fitness Club",
     "A new 4-week home workout plan every month, every guide and the animated MCKS Workout Club with All Access, $25 a month. Cancel any time.",
     membership, dict(extra_head=f'<script type="application/ld+json">{ld_offer}</script>')),
    ("videos.html", "Watch What's Inside: Every Plan and Guide | MCKS Fitness Club",
     "Short videos of everything in the MCKS memberships and home workout guides, filmed from the real product, so you can see it before you buy.",
     SV.page(allin, buy, TP.hero), dict(extra_head=SV.ld(B))),
    *[(k + ".html", x["t"] + " | MCKS Fitness Club", x["d"], WD.page(k, PH, allin), dict(lang=k, extra_head=WD.alt(B))) for k, x in WD.L.items()],
    ("workout-club.html", "Workout Club: Animated Exercise Simulator | MCKS",
     "See every exercise on an animated figure with see-through muscles: 370+ demonstrations, 49 workouts, weekly plans and a guided trainer. Included with All Access.",
     club_page, {}),
    ("for-you.html", "Workouts by Age, for Women and Men | MCKS Fitness Club",
     "Pick women or men and your age group, and get the workouts, facts and reading that fit. Free, no sign-up.",
     WP.hub(PH, POSTS, allin, TP.upsell, DISCLAIMER), dict(scripts='<script type="module" src="js/foryou.js?v=52"></script>')),
    *[(k + ".html", g["title"] + " | MCKS", g["desc"], WP.page(k, PH, LK, allin, TP.upsell, POSTS, PLANS, DISCLAIMER, OPEN), {}) for k, g in WP.G.items()],
    ("start.html", "Free Workout Plan Builder: Your First Week | MCKS Fitness Club",
     "Answer seven questions about your goal, age, time and anything sore, and get a free 7-day home workout plan with every move shown.",
     TP.start(allin, DISCLAIMER, LK), dict(scripts='<script type="module" src="js/start.js?v=52"></script>')),
    ("workout.html", "Free Home Workout Builder with Timer | MCKS Fitness Club",
     "Build a free 10, 20 or 30-minute home workout for your goal and level, then follow the guided interval timer with each move shown on screen.",
     workout, dict(scripts='<script type="module" src="js/workout.js?v=52"></script>')),
    ("exercises.html", "No-Equipment Exercise Library with Animations | MCKS Fitness Club",
     "29 bodyweight exercises with animated demonstrations, the muscles each one works and the most common mistake to avoid. Open with a free membership.",
     exercises, dict(scripts='<script type="module" src="js/library.js?v=52"></script>', extra_head=f'<script type="application/ld+json">{ld_ex}</script>')),
    ("tools.html", "Free Interval Timer, One-Rep Max and Heart Rate Tools | MCKS",
     "Free training tools: an interval and Tabata timer, a one-rep max and plate calculator, heart-rate zones by age and a daily protein guide. Open with a free membership.",
     tools_page, dict(scripts='<script type="module" src="js/tools.js?v=52"></script>')),
    ("blog.html", "Free Fitness Blog: Facts, Myths and Muscles | MCKS Fitness Club",
     "Posts on muscles, posture, food, sleep and training, with fitness myths checked against research. Read them with a free membership.", blog, dict(scripts='<script type="module" src="js/blog.js?v=52"></script>')),
    ("plans.html", "Step-by-Step Workout, Posture and Food Plans | MCKS Fitness Club", f"{NA} day-by-day plans for strength, posture, sleep, fat loss, food and training after 60. Look inside each one before you join.", plans_page, dict(scripts='<script type="module" src="js/plans.js?v=52"></script>')),
    ("learn.html", "Blog | MCKS Fitness Club", "The guides have moved to the MCKS Fitness Club blog.", '<section class="band"><div class="wrap"><h1>The guides moved to the blog.</h1><div class="btns"><a class="btn btn-lime" href="blog.html">Open the blog</a></div></div></section>', dict(noindex=True, extra_head='<meta http-equiv="refresh" content="0;url=blog">')),
    ("members.html", "Members Area | MCKS Fitness Club", "Sign in to the MCKS Fitness Club members area to open this month's home workout plan, the Members' Library and the animated MCKS Workout Club.", members, dict(noindex=True)),
    ("legal.html", "Privacy and Health Information | MCKS Fitness Club",
     "How MCKS Fitness Club handles your information, payments through Gumroad, and important health information before you exercise.", legal, {}),
    ("blank.html", "MCKS Fitness Club", "MCKS Fitness Club", '<section class="xb-start"></section>', dict(noindex=True)),
    ("thanks.html", "Thank You | MCKS Fitness Club", "Your MCKS Fitness Club plan, and what to do next.", thanks, dict(noindex=True)),
    ("404.html", "Page Not Found | MCKS Fitness Club", "This page could not be found.", notfound, dict(noindex=True)),
]
PJS = '<script type="module" src="js/plans.js?v=52"></script>'
open("js/guides.js", "w").write("// Names of the exercise guides, for the preview on the plans page. The guides themselves are on the members' server.\nexport const G = " + json.dumps(DF["guides"], ensure_ascii=False, separators=(",", ":")) + ";\n")
PAYW = {"isAccessibleForFree": False, "hasPart": {"@type": "WebPageElement", "isAccessibleForFree": False, "cssSelector": ".gated"}}
for a in ARTICLES:
    ld_a = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": a["h1"], "description": a["desc"], "image": B + "img/" + a["img"],
                       "author": {"@type": "Organization", "name": "MCKS Fitness Club"}, "publisher": {"@type": "Organization", "name": "MCKS Fitness Club", "logo": {"@type": "ImageObject", "url": B + "img/apple-touch-icon.png"}}, **PAYW})
    PAGES.append((a["slug"] + ".html", a["title"], a["desc"], article(a), dict(noindex=True, extra_head=f'<script type="application/ld+json">{ld_a}</script>', scripts=PJS)))
for d in POSTS:
    ld_p = json.dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": d[1], "description": d[4], "datePublished": "2026-12-23" if d[0] in FRESH else "2026-12-22", "image": B + "img/lib/" + d[5] + ".webp", "author": {"@type": "Organization", "name": "MCKS Fitness Club"}, "publisher": {"@type": "Organization", "name": "MCKS Fitness Club"}, **({"isAccessibleForFree": True} if d[0] in OPEN else PAYW)})
    PAGES.append((d[0] + ".html", d[1] + " | MCKS Fitness Club", d[4], post(d), dict(noindex=d[0] not in OPEN, extra_head=f'<script type="application/ld+json">{ld_p}</script>', scripts=PJS)))
assert len({p[0] for p in PAGES}) == len(PAGES)
TP.ISPOST.update([x["slug"] + ".html" for x in ARTICLES] + [d[0] + ".html" for d in POSTS])
print("search items", TP.index(POSTS, PLANS, TOPN, OPEN, EX))
for fn, t, d, body, kw in PAGES:
    out = page(fn, t, d, body, **kw)
    # store links open in a new tab, so the site stays open and visitors can come straight back
    out = re.sub(r'<a (?![^>]*target=)([^>]*href="https://[^"]*gumroad\.com[^"]*")', r'<a target="_blank" rel="noopener" \1', out)
    if fn not in ("members.html", "404.html"):
        out, n = annotate(out)  # pieces the owner can change in the website editor
    open(fn, "w").write(out)
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{B}{'' if fn=='index.html' else fn[:-5] if CLEAN else fn}</loc></url>\n" for fn in ["index.html", *[k + ".html" for k in WD.L], "for-you.html", *[k + ".html" for k in WP.G], "start.html", DP.FN, "workout-club.html", "workout.html", "exercises.html", "tools.html", "blog.html", "plans.html", "programs.html", "membership.html", "videos.html", "kit.html", "quiz.html", "calculators.html", "food.html", "muscles.html", "music.html", "templates.html", "explore.html", "try.html", "about.html", "legal.html"] + [x + ".html" for x in OPEN]) + "</urlset>\n")
open("robots.txt", "w").write(f"User-agent: *\nAllow: /\nSitemap: {B}sitemap.xml\n")
os.makedirs("../mcks-club-app/public/posts", exist_ok=True); json.dump(BODY, open("../mcks-club-app/public/posts/posts.json", "w"), ensure_ascii=False, separators=(",", ":")); assert len(BODY) == NPOST
print("built", len(PAGES), "pages,", NPOST, "posts")
import feeds; feeds.make(B, POSTS[:NOPEN], BODY, FRESH)  # full-text feed, open posts only

# the owner's website editor (its own page, not in the menu or the site map)
_n = {"index.html": "Home", "programs.html": "Programs", "membership.html": "Membership", "videos.html": "Watch what's inside", "workout-club.html": "Workout Club", "for-you.html": "Find your starting point", **{k + ".html": g["nav"] for k, g in WP.G.items()}, "start.html": "Free plan builder", "workout.html": "Free workout", "exercises.html": "Exercises", "tools.html": "Tools", "blog.html": "Blog", "plans.html": "Step-by-step plans", "kit.html": "The Kit", "quiz.html": "Quiz", "calculators.html": "Calculators", "food.html": "Food finder", "muscles.html": "Muscle map", "music.html": "Workout music", "templates.html": "Templates", "explore.html": "Find anything", "try.html": "Try it free", "about.html": "About us", "legal.html": "Privacy and health"}
_pg = [[f[:-5], n] for f, n in _n.items()] + [[a["slug"], "Post: " + a["h1"]] for a in ARTICLES] + [[d[0], "Post: " + d[1]] for d in POSTS]
_ln = [[f if f != "index.html" else "/", n] for f, n in _n.items()] + [["members.html", "Members area"]] + [[a["slug"] + ".html", a["h1"]] for a in ARTICLES] + [[d[0] + ".html", d[1]] for d in POSTS] + [[L(x), n + " (Gumroad)"] for x, n in [("kickstart", "Free 3-Day Kickstart"), ("qexvpe", "Membership"), ("starter-plan", "Starter Plan"), ("core-strength", "Core Strength"), ("fat-burn", "Fat Burn"), ("healthy-eating", "Healthy Eating"), ("bundle", "Bundle")]]
_e = open("editor.src.html").read()
for a, b in {"__V__": "33", "__FB__": json.dumps(SETTINGS["firebaseConfig"]), "__API__": SETTINGS["workerUrl"].rstrip("/"), "__PAGES__": json.dumps(_pg), "__LINKS__": json.dumps(_ln)}.items(): _e = _e.replace(a, b)
open("editor.html", "w").write(_e)
open("stats.html", "w").write(open("stats.src.html").read().replace("__FB__", json.dumps(SETTINGS["firebaseConfig"])).replace("__API__", SETTINGS["workerUrl"].rstrip("/")))
