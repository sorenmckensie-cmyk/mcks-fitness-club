"""Product videos on the site. Films are made in mcks-media/store/showcase (film.py, videos.py) and copied to media/show by copy()."""
import os,shutil,subprocess,json,html
SRC="/home/claude/mcks-media/store/showcase/out/"; D="media/show/"
V={  # key: (name, one line, price, kind, gumroad slug or None)
 "all-access":("MCKS All Access","The 3D figure, 49 guided workouts, your own plan, the food log and the swap finder, filmed on screen.","$25 a month","aa",None),
 "member":("MCKS Member","Your 8-week plan, the workout player, a week of meals, the monthly challenge and your progress.","$15.99 a month","m","qexvpe"),
 "bundle":("Complete Home Training Bundle","All four guides and what's in each one.","$39","b","bundle"),
 "starter-plan":("30-Day No-Equipment Starter Plan","The month, the moves and the checklist, page by page.","$9","b","starter-plan"),
 "core-strength":("4-Week Core Strength Program","Three sessions, 15 moves and the mistakes to avoid.","$14","b","core-strength"),
 "fat-burn":("6-Week Home Fat Burn Program","Three phases, 18 moves and a swap for every jump.","$19","b","fat-burn"),
 "healthy-eating":("Healthy Eating Made Simple","Hand-size plates, the grocery list, meal prep and recipes.","$12","b","healthy-eating"),
 "audio-pack":("12 audio workouts","Hear two real clips: counted reps and an interval circuit.","$12","k","audio-workouts"),
 "card-deck":("Workout card deck","How a card works, and how to play.","$9","k","workout-cards"),
 "lock-screen":("Lock-screen cards","The eight cards on a phone.","$7","k","lock-screen-cards")}
SEC={}; SLUG={x[4]:k for k,x in V.items() if x[4]}
def copy():
    os.makedirs(D,exist_ok=True)
    for k in V:
        for e in("mp4","jpg","vtt"):
            a,b=f"{SRC}{k}.{e}",f"{D}{k}.{e}"
            if os.path.exists(a) and (not os.path.exists(b) or os.path.getmtime(a)>os.path.getmtime(b)): shutil.copy2(a,b)
        SEC[k]=round(float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{D}{k}.mp4"],capture_output=True,text=True).stdout))
PLAY='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>'
def cta(k,allin,buy):
    n,_,p,t,s=V[k]
    if t=="k": return allin("Get it with All Access, $25 a month")+buy(s,f"Buy just this, {p}","btn btn-line")
    return allin() if t=="aa" else buy(s,f"Choose Member, {p}" if t=="m" else f"Buy it, {p}")
def pill(k,label=None): return f'<a class="svp" href="{D}{k}.mp4" data-sv="{k}">{PLAY}<span>{label or "See inside"}<small>{SEC[k]} sec</small></span></a>'
def big(k,label=None):
    n=V[k][0]
    return f'<a class="svb" href="{D}{k}.mp4" data-sv="{k}" aria-label="Play video: {html.escape(n)}"><img src="{D}{k}.jpg" alt="" width="1280" height="720" loading="lazy"><i>{PLAY}</i><b>{label or n}<small>{SEC[k]} sec</small></b></a>'
def data(allin,buy): return '<script type="application/json" id="sv-d">'+json.dumps({k:[V[k][0],cta(k,allin,buy)] for k in V}).replace("</","<\\/")+"</script>"
def page(allin,buy,hero):
    c=lambda k:f'<article class="svc">{big(k,"Watch")}<div><h3>{V[k][0]}</h3><p>{V[k][1]}</p><p class="price">{V[k][2]}</p>{cta(k,allin,buy)}</div></article>'
    return hero("Watch what's inside","A short video of everything we sell, filmed from the real thing. Every one has sound and captions.","max-point","Coach Max pointing")+f"""<section class="band band-white"><div class="wrap"><h2>Memberships</h2><div class="svg two">{c("all-access")}{c("member")}</div><p class="note">The plans, meals and progress in the videos are sample data.</p></div></section>
<section class="band"><div class="wrap"><h2>Guides you buy once</h2><div class="svg">{"".join(c(k) for k in("bundle","starter-plan","core-strength","fat-burn","healthy-eating"))}</div></div></section>
<section class="band band-white"><div class="wrap"><h2>Small extras, included with All Access</h2><div class="svg">{"".join(c(k) for k in("audio-pack","card-deck","lock-screen"))}</div><p>All three come with All Access. Want to try before you pay? <a href="try.html">Use a free sample of each part</a>.</p></div></section>"""
def ld(base):
    return '<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@graph":[{"@type":"VideoObject","name":f"What's inside: {V[k][0]}","description":V[k][1],"thumbnailUrl":f"{base}{D}{k}.jpg","contentUrl":f"{base}{D}{k}.mp4","uploadDate":"2026-12-26T12:00:00-05:00","duration":f"PT{SEC[k]}S"} for k in V]})+"</script>"
