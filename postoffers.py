"""Offers inside the blog posts (owner's request, 27 Dec 2026: every post free with a free account, and the posts sell the club).
Each post gets one free thing (after two sections) and one All Access feature (further down) that fit its subject. js/gate.js puts them in place.
No offers at all on posts for children, pregnancy, health conditions, low mood or injury: a reader there needs help, not a sale."""
import re, html
FREE = {  # key: heading, one line, link, button, picture
 "plan": ("Get your first week planned, free", "Answer seven questions and get seven days of workouts and walks that fit you.", "start.html", "Build my free week", "img/max-point.webp"),
 "map": ("See the muscle you're reading about", "Tap it on the free muscle map to see what it does and the home moves that train it.", "muscles.html", "Open the muscle map", "img/up3d.webp"),
 "food": ("What's in the food you already buy?", "The free food finder shows the protein, fibre and iron in 124 everyday foods.", "food.html", "Open the food finder", "img/real/chop-tomato-pepper-s.webp"),
 "quiz": ("What's holding you back?", "Seven quick questions, one thing to fix first and three steps for this week. It's free.", "quiz.html", "Take the quiz", "img/max-explain.webp"),
 "workout": ("Ready to move now?", "Your free account opens the workout builder. Pick your time and follow the timer.", "workout.html", "Start a free workout", "img/home-squat.webp"),
 "moves": ("Copy the moves", "Your free account opens 29 animated exercises. Press “Show the muscles” to see what's working.", "exercises.html", "Watch the exercises", "media/bwlunge_xray.jpg"),
 "music": ("Need something to move to?", "Free workout music sorted by pace. No lyrics and no ads.", "music.html", "Play free music", "img/kit/audio.webp")}
PAID = {  # key: heading, one line, sample on the try page, picture, alt
 "sim": ("Not sure your form is right?", "Turn the 3D figure to any side, slow it down and see the real muscles work, on 370+ moves.", "sim", "img/up3d.webp", "The 3D figure squatting with its muscles showing"),
 "muscle": ("Want to see it working?", "Turn the 3D figure to any side and watch the real muscles move, on 370+ exercises.", "sim", "img/up3d.webp", "The 3D figure squatting with its muscles showing"),
 "plan": ("You've read it. Now have it planned.", "My Training builds your 8 weeks from your goal, days and equipment, and adjusts after each check-in.", "plan", "img/my-plan.webp", "A day in My Training"),
 "stiff": ("Stiff right now?", "Tap the spot, pick five or ten minutes, and follow the figure and the voice. Ten areas, neck to ankles.", "stiff", "img/my-stiff.webp", "The Stiff today screen with a hip routine"),
 "foodlog": ("Make it a habit, not homework", "Log a meal in a tap and see your protein and fibre for the day. You can hide the calories.", "foodlog", "img/my-food.webp", "The food log with protein and fibre bars"),
 "meals": ("What's for dinner this week?", "Get a week of meals in one click, with recipes and a shopping list sorted by aisle.", None, "img/my-meals.webp", "A week of planned meals"),
 "audio": ("Leave your phone in your pocket", "Twelve audio workouts count, pace and coach you, for lifting, walking or the machines.", "audio", "img/kit/audio.webp", "Earphones on a gym towel"),
 "swap": ("Someone's on your machine?", "The swap finder shows what to do instead, with the steps and the mistake to watch for.", "swap", "img/kit/swap.webp", "Three swaps for the bench press"),
 "club": ("Want someone to count for you?", "Pick one of 49 guided workouts and press start. The sets and the rest are timed for you.", None, "img/club-workouts.webp", "The guided workouts list")}
QUIET = """exercise-for-teenagers weights-stunt-growth kids-and-exercise exercise-for-ages-6-to-12 exercise-for-kids-under-five tech-neck-children
exercise-in-pregnancy-basics first-trimester-exercise third-trimester-exercise exercise-after-birth pelvic-floor leaking-when-you-exercise new-mum-dad-back-pain
exercise-with-type-2-diabetes exercise-with-high-blood-pressure exercise-with-arthritis exercise-with-asthma exercise-with-osteoporosis exercise-and-weight-loss-medicines exercise-with-knee-replacement-questions
exercise-for-anxiety exercise-and-low-mood prepare-for-surgery-fitness eating-when-stressed exercise-with-back-pain how-to-choose-a-physio sleeping-after-shoulder-injury returning-after-ankle-sprain
what-to-eat-when-ill why-dizzy-when-standing-up what-is-overtraining how-to-restart-after-injury-mentally why-hands-tingle-when-cycling exercise-after-a-cold-or-flu smoking-and-fitness holiday-eating-without-guilt""".split()
HURT = r"^why-.*(hurt|ache|numb|sick|breathless|tired|clicks|knees-crack|cramp)|back-pain|knee-replacement"  # someone in pain or feeling unwell
EAT = "eating disorder"  # a post that mentions one never gets the food log
P_RULE = [(r"equipment-shortage|leg-press|cable|pulldown|machine|bench-press|free-weights|home-gym|first-week-at-the-gym|gym-etiquette|thirty-minute-gym", "swap"),
 (r"stretch|mobility|stiff|posture|desk|neck|tight|sofa-|shoulders|pelvic-tilt|sitting|driv|standing-all|hip-hinge|touch-your-toes|splits|floor-", "stiff"),
 (r"^how-to-(?!(set|stay|choose|nap|take|build|write|exercise|increase|track|deal|eat|get-30|freeze|store|read|stop|cook|breathe|learn|train|stand|carry|lift|get-up|relax|spot))|form|push-up|squat|deadlift|glute|bridge|dips|curl|hang", "sim"),
 (r"walk|\brun|jog|cardio|cycl|hiit|zone-2|vo2|steps|stairs|12-3-30|race|marathon|triathlon|music|jump", "audio"),
 (r"workout|minute|tabata|emom|busy|snacks-|bored|motivation|circuit", "club")]
F_RULE = [(r"^how-to-.*crunch", "moves"), (r"music\b|bored|walk|\brun|\bjog", "music"), (r"^how-to-.*(squat|push-up|lunge|plank|bridge|crunch|raise|dog|bug)|\bform\b", "moves"), (r"week|start|beginner|habit|plan|routine|motivation|consistent|goals", "plan")]
BYTOP = {"1": (("quiz", "plan"), ("plan",)), "2": (("plan", "workout"), ("sim", "plan", "club")), "3": (("map",), ("muscle",)), "4": (("plan", "workout"), ("stiff",)), "5": (("plan", "quiz", "workout"), ("plan", "club")), "6": (("food",), ("meals", "foodlog")), "7": (("workout",), ("club", "plan")), "8": (("map",), ("muscle",))}
def quiet(slug): return slug in QUIET or bool(re.search(HURT, slug))
def pick(slug, top, body):
    if quiet(slug): return None, None
    h = sum(map(ord, slug)); f, p = BYTOP[top]; fr, pa = f[h % len(f)], p[h % len(p)]
    if top != "6":
        pa = next((k for r, k in P_RULE if re.search(r, slug)), pa)
        if top not in "38": fr = next((k for r, k in F_RULE if re.search(r, slug)), fr)
    if EAT in body.lower() and pa == "foodlog": pa = "meals"
    if EAT in body.lower() and fr == "food" and re.search("fasting|calorie|diet|eating", slug): fr = "plan"
    return fr, pa
def offers(slug, top, body, allin):
    """the two offers, waiting in <template> tags: nothing shows until the post itself is open"""
    fr, pa = pick(slug, top, body)
    if not fr: return ""
    t, s, u, b, i = FREE[fr]; T, S, K, I, A = PAID[pa]; e = html.escape
    return (f'<template id="of-f"><aside class="of" aria-label="Free from MCKS"><img src="{i}" alt="" width="120" height="120" loading="lazy"><div><p class="of-t">{e(t)}</p><p>{e(s)}</p><a class="btn btn-ink" href="{u}">{b}</a></div></aside></template>'
            f'<template id="of-p"><aside class="of of-p" aria-label="From MCKS All Access"><img src="{I}" alt="{e(A)}" width="280" height="180" loading="lazy"><div><p class="of-t">{e(T)}</p><p>{e(S)}</p><div class="btns">{allin()}{f"""<a class="btn btn-line" href="try.html#{K}">{"Try a sample" if K in ("sim", "swap", "audio") else "See inside"}</a>""" if K else """<a class="btn btn-line" href="videos.html">Watch it first</a>"""}</div></div></aside></template>')
