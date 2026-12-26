import showpages as SV
# The Kit preview page and the "what's holding you back" quiz.
def kit(LK, allin, buy):
    pic = lambda n, a, w=700, h=700: f'<img src="img/kit/{n}.webp" alt="{a}" width="{w}" height="{h}" loading="lazy">'
    lock = lambda n, w, inner: f'<button type="button" class="lkv kitlk" data-lk="x" data-n="{n}" data-w="{w}" aria-label="{n}, locked">{inner}{LK("big")}</button>'
    return f"""
<section class="hero"><div class="wrap">
  <div><h1>The Kit</h1><p class="lead">Six things for the moments a workout plan forgets: the bench is taken, you've got fifteen minutes, you're in a hotel, or you just can't look at a screen. It all comes with All Access.</p>
  <div class="btns">{allin()}<a class="btn btn-line" href="quiz.html">Take the free quiz</a></div></div>
  <img class="club-shot" src="img/kit/deck.webp" alt="Five workout cards fanned out on a wooden floor beside an exercise mat" width="700" height="700">
</div></section>
<section class="band band-white"><div class="wrap split">
  <div><h2>Someone's on your bench</h2><p>Tell the swap finder what you were about to do. Turn off whatever's busy, and it shows three moves for the same muscles with what's left. Each one plays on screen, with steps and the mistake to watch for.</p><p>Short on time instead? Pick 15, 25 or 40 minutes and it builds the whole session, with a rest timer.</p></div>
  {lock("Swap finder", "Pick a move and see three that train the same muscles with the kit that's free.", pic("swap", "The swap finder showing three moves to do instead of a barbell bench press", 1000, 443))}
</div></section>
<section class="band"><div class="wrap split flip">
  <div><h2>Audio workouts for your pocket</h2><p>Twelve tracks. Some count your lifts out loud at a steady speed. Others run your intervals, or take you through 20, 30 or 40 minutes on any cardio machine. There's a calm one for bedtime too.</p><p>{SV.pill('audio-pack','Watch and listen')}</p>
  <p><strong>Try a minute of one:</strong></p><audio controls preload="none" src="media/kit-sample.mp3" style="width:100%"></audio></div>
  <img class="kitp" src="img/kit/audio.webp" alt="Black earbuds and their case on a folded grey towel" width="700" height="700" loading="lazy">
</div></section>
<section class="band band-white"><div class="wrap"><h2>A deck of 52 workouts, more or less</h2><p>Print it, cut it, shuffle it and draw five. Every card shows the start and finish of the move, an easier version, and easy, steady and hard numbers. No equipment.</p><p>{SV.pill('card-deck','See how it works')}</p>
  <div class="kit3">{pic("card1", "Squat card", 500, 700)}{pic("card2", "Dead bug card", 500, 700)}{pic("card3", "March card", 500, 700)}</div></div></section>
<section class="band"><div class="wrap split">
  <div><h2>Lock-screen cards</h2><p>Warm-ups, an effort scale, plate math in pounds and kilos, reps and rest, a desk reset and a workout with no kit. You see them without unlocking your phone.</p><p>{SV.pill('lock-screen','See all eight')}</p><p><strong>This one's free.</strong> Save it and set it as your lock screen before leg day.</p><div class="btns"><a class="btn btn-line" href="img/kit/free-lock-screen-leg-warm-up.jpg" download>Save the free one</a></div></div>
  <img class="kitp" src="img/kit/lock.webp" alt="A hand holding a phone with a leg day warm-up on the lock screen, in a home gym" width="700" height="700" loading="lazy">
</div></section>
<section class="band band-white"><div class="wrap split flip">
  <div><h2>Level Up</h2><p>Your week, turned into a game. Workouts, walks, stretching, sleep and rest days all score points. Each week there's a new opponent to beat, like The Sofa or The Snooze Button. Everything counts once a day and rest scores too, so you can't win by overdoing it.</p><p>There's a paper version for the fridge.</p></div>
  {lock("Level Up", "Score points for workouts, walks, sleep and rest days, and beat a new opponent each week.", pic("level", "The Level Up page, with this week's opponent, The Sofa", 1000, 819))}
</div></section>
<section class="band"><div class="wrap split">
  <div><h2>Travel and desk guide</h2><p>Workouts for a bare room, one dumbbell or a small hotel gym. Something to do before a flight, in your seat, and when you land stiff. Then ten 90-second resets for your desk.</p><p>It's made for your phone and works without wifi.</p></div>
  <img class="kitp" src="img/kit/travel.webp" alt="A small hotel room at dawn with a suitcase on the bed and a towel on the floor" width="700" height="700" loading="lazy">
</div></section>
<section class="band band-dark on-dark"><div class="wrap split"><div><h2>All of it, for $25 a month</h2><ul class="ticks light"><li>The whole Kit</li><li>The Workout Club, with every move animated</li><li>All the step-by-step plans and exercise guides</li><li>A new program and challenge every month</li></ul><div class="btns">{allin()}</div><p>Cancel any time on Gumroad. Already a member? <a href="members.html">Sign in</a> and look for The Kit.</p></div><img class="coach-side" src="img/max-thumbs.webp" alt="Coach Max giving two thumbs up" width="420" height="420" loading="lazy"></div></section>
"""
Q = [("Think about the last month. What happened most weeks?", [("I trained about as often as I planned", ""), ("I started well, then missed a few and stopped", "habit"), ("I never really got going", "habit"), ("I went when I could, with no plan", "plan")]),
     ("What do you do when you start a workout?", [("Follow a plan I've written down", ""), ("Do whatever I feel like", "plan"), ("The same thing I did last month, same weights", "effort"), ("Look for a video and lose ten minutes", "plan")]),
     ("How do your last few reps feel?", [("Hard, but still tidy", ""), ("I could do another ten", "effort"), ("I'm not sure I'm doing them right", "form"), ("My form falls apart", "form")]),
     ("How much do you sleep on a normal night?", [("Seven hours or more", ""), ("Six or so", "sleep"), ("Five or less", "sleep2"), ("Enough hours, but it's broken", "sleep")]),
     ("What does food look like on a busy day?", [("Regular meals, mostly cooked", ""), ("I skip meals, then eat whatever's there", "food"), ("Not much protein, not many vegetables", "food"), ("Good in the week, chaos at weekends", "")]),
     ("What stops you most often?", [("Time", "time"), ("Energy", "sleep"), ("Boredom", "effort"), ("Not knowing what to do", "form")]),
     ("Does anything hurt when you train?", [("No, just normal tired muscles", ""), ("Yes, something hurts", "pain")])]
def quiz():
    f = "".join(f'<fieldset><legend>{i + 1}. {q}</legend>' + "".join(f'<label><input type="radio" name="q{i}" value="{v}"{" required" if k == 0 else ""}> {t}</label>' for k, (t, v) in enumerate(a)) + "</fieldset>" for i, (q, a) in enumerate(Q))
    return f"""
<section class="hero"><div class="wrap"><div><h1>What's holding you back?</h1><p class="lead">Seven quick questions. You'll get the one thing most worth fixing first, and three steps for this week. No email needed.</p></div><img class="coach-side" src="img/max-think.webp" alt="Coach Max thinking" width="300" height="300"></div></section>
<section class="band band-white"><div class="wrap"><form class="quiz" id="bq" onsubmit="return false">{f}<button class="btn btn-ink" type="submit">Show my answer</button></form><div id="bq-out" class="bq-out" aria-live="polite" tabindex="-1" hidden></div>
<p class="note">Your answers stay on this page. This is general fitness education, not a diagnosis or medical advice.</p></div></section>"""
QJS = '<script src="js/quiz.js?v=1" defer></script>'
