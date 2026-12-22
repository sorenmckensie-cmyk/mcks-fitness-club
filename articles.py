"""Learn articles. Each: slug, title (page title), h1, description, related exercise ids, body HTML, sources."""
ARTICLES = [
dict(slug="how-much-exercise-per-week", title="How Much Exercise Do You Need Each Week? | MCKS Fitness Club",
 h1="How much exercise do you need each week?",
 desc="The World Health Organization's weekly activity targets for adults, explained simply, with an easy way to hit them at home without equipment.",
 moves=["airsquat", "pushup", "jog"], img="ph-walk.webp",
 body="""
<p>For most healthy adults, the World Health Organization recommends two things every week: enough movement to raise your heart rate, and some strength work.</p>
<h2>The weekly targets</h2>
<ul class="ticks light">
<li><strong>150 to 300 minutes of moderate activity</strong>, such as brisk walking, where you can talk but not sing.</li>
<li><strong>Or 75 to 150 minutes of vigorous activity</strong>, such as fast intervals, where talking is hard.</li>
<li><strong>Muscle-strengthening work on 2 or more days</strong>, covering the major muscle groups.</li>
</ul>
<p>You can mix moderate and vigorous minutes. Some activity is better than none, and doing more than the minimum brings extra health benefits.</p>
<h2>What that looks like at home</h2>
<p>Three 20-minute bodyweight circuits a week, plus a daily 20-minute walk, covers both targets for most people. The circuits count as strength work when they include moves like squats, push-ups, bridges and planks that work the legs, chest, back and core.</p>
<p>If you are just starting, build up. A short session you repeat is worth more than a hard one you never do again.</p>
<h2>Sitting less counts too</h2>
<p>The same guidelines advise limiting time spent sitting. Standing up and moving for a few minutes every half hour is an easy habit to add.</p>
""", sources=[("World Health Organization guidelines on physical activity and sedentary behaviour (2020)", "https://www.who.int/publications/i/item/9789240015128")]),

dict(slug="why-knees-cave-in-squat", title="Why Your Knees Cave In When You Squat | MCKS Fitness Club",
 h1="Why your knees cave in when you squat",
 desc="Knees caving in during a squat is common. Here is what usually causes it, the cue that helps most, and the home exercises that build the muscles involved.",
 moves=["airsquat", "bridge", "slbridge", "standkick"], img="home-squat.webp",
 body="""
<p>If your knees move toward each other as you squat, you are not alone. Coaches call it knee valgus, and in a bodyweight squat it is usually a control and strength issue rather than something wrong with your knees.</p>
<h2>What usually causes it</h2>
<ul class="ticks light">
<li><strong>The muscles on the side of your hips</strong> (mainly the gluteus medius) are not yet strong or switched on enough to hold your thighs in line.</li>
<li><strong>Stiff ankles</strong> make you collapse inward to get deeper.</li>
<li><strong>Going too deep too soon</strong>, before you can control the bottom of the squat.</li>
</ul>
<h2>The cue that helps most</h2>
<p>Think "knees out over your little toes" on the way down and on the way up. Keep your whole foot on the floor and only squat as deep as you can while your knees stay in line.</p>
<h2>Exercises that help</h2>
<p>Glute bridges, single-leg bridges and standing glute kickbacks build the hip muscles that keep your knees steady. Do them two or three times a week, then come back to slow squats with the cue above.</p>
<p>If squatting hurts, or your knee gives way, see a doctor or physiotherapist before you continue.</p>
""", sources=[]),

dict(slug="rest-between-sets", title="How Long Should You Rest Between Sets? | MCKS Fitness Club",
 h1="How long should you rest between sets?",
 desc="Rest time depends on your goal. What research says about short and long rests, and the simple rest times to use for home workouts.",
 moves=["pushup", "airsquat", "plank"], img="ph-water.webp",
 body="""
<p>How long you rest changes what a workout does. There is no single right answer, but there is a right answer for your goal.</p>
<h2>For building strength and muscle</h2>
<p>In a 2016 study, trained men who rested 3 minutes between sets gained more strength and muscle than men who rested 1 minute, mostly because they could do more total work. If you are lifting heavy or doing hard sets close to your limit, longer rests of 2 to 3 minutes help.</p>
<h2>For home circuits and fitness</h2>
<p>Bodyweight circuits use short rests on purpose to keep your heart rate up. Good starting points:</p>
<ul class="ticks light">
<li><strong>Beginner:</strong> 30 seconds of work, 30 seconds of rest.</li>
<li><strong>Regular:</strong> 40 seconds of work, 20 seconds of rest.</li>
<li><strong>Harder:</strong> 45 seconds of work, 15 seconds of rest.</li>
</ul>
<p>If your form starts to break down, rest longer. Good reps with more rest beat sloppy reps with less.</p>
""", sources=[("Schoenfeld BJ et al. Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men. J Strength Cond Res. 2016", "https://pubmed.ncbi.nlm.nih.gov/26605807/")]),

dict(slug="what-do-burpees-work", title="What Do Burpees Work? A Full-Body Breakdown | MCKS Fitness Club",
 h1="What do burpees work?",
 desc="Burpees combine a squat, a plank and a jump. Which muscles they work, why they raise your heart rate so fast, and how beginners can scale them.",
 moves=["airsquat", "plank", "pushup", "climber"], img="home-pushup.webp",
 body="""
<p>A burpee is several exercises joined together: a squat down, a jump or step back into a plank, often a push-up, then back up and into a jump. That is why one move can leave you out of breath.</p>
<h2>Muscles worked</h2>
<ul class="ticks light">
<li><strong>Legs and glutes</strong> in the squat and the jump.</li>
<li><strong>Chest, shoulders and triceps</strong> holding the plank and doing the push-up.</li>
<li><strong>Core</strong> keeping your body in a straight line as you move between positions.</li>
</ul>
<h2>Why your heart rate climbs so fast</h2>
<p>Getting your whole body down to the floor and back up again moves a lot of muscle at once, so your heart and lungs have to work hard to keep up. That makes burpees a useful cardio move with no equipment.</p>
<h2>How beginners can scale them</h2>
<p>Step back into the plank instead of jumping, skip the push-up, and stand up without the jump. Start with five slow reps and add more as they get easier.</p>
""", sources=[]),

dict(slug="should-you-plank-every-day", title="Should You Plank Every Day? | MCKS Fitness Club",
 h1="Should you plank every day?",
 desc="Planking daily is fine for most healthy people. How long to hold, how to progress, and why good form matters more than a long time on the clock.",
 moves=["plank", "deadbug", "birddog", "hollow"], img="home-bridge.webp",
 body="""
<p>A plank is a low-impact hold, so for most healthy people a short daily plank is fine. The bigger question is how you hold it.</p>
<h2>Form beats time</h2>
<p>Elbows under your shoulders, body in one straight line from head to heels, glutes and stomach squeezed, and slow, steady breathing. Once your hips sag or pike up, the set is over.</p>
<h2>How long to hold</h2>
<ul class="ticks light">
<li><strong>Starting out:</strong> 3 holds of 20 to 30 seconds with good form.</li>
<li><strong>When that feels easy:</strong> add 10 seconds, or lift one foot for a few seconds at a time.</li>
<li><strong>After that:</strong> mix in dead bugs, bird dogs and hollow holds so your core works in more than one position.</li>
</ul>
<p>Holding for several minutes is not needed for a strong core. Variety and good form get you further.</p>
<p>If planking causes back or shoulder pain, stop and get it checked.</p>
""", sources=[]),

dict(slug="how-to-breathe-during-exercise", title="How to Breathe During Exercise | MCKS Fitness Club",
 h1="How to breathe during exercise",
 desc="Simple breathing rules for strength moves, holds and cardio, and why you should avoid holding your breath during hard efforts.",
 moves=["pushup", "airsquat", "plank"], img="ph-park.webp",
 body="""
<p>Breathing well makes every workout feel more controlled. These rules cover almost everything you will do at home.</p>
<h2>Strength moves</h2>
<p>Breathe in as you lower and breathe out as you push. In a squat, breathe in on the way down and out as you stand. In a push-up, breathe in as your chest lowers and out as you press up.</p>
<h2>Holds like the plank</h2>
<p>Keep breathing slowly through your nose and mouth while your stomach stays braced. If you can't breathe, the hold is too hard for now.</p>
<h2>Cardio</h2>
<p>Find a steady rhythm. If you can still speak in short sentences, you are working at a moderate level. If you can only say a word or two, you are working hard.</p>
<h2>Don't hold your breath</h2>
<p>Holding your breath while straining briefly pushes your blood pressure up. For home workouts there is no need to do it: keep the air moving, especially if you have high blood pressure or a heart condition, and check with your doctor first if you do.</p>
""", sources=[]),
]
