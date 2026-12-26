// Coach Max on the website: a guide that points at things on this page, and Ask Max for workouts, moves and questions.
// Everything runs in the browser. Nothing you type is sent to us.
import { EXERCISES } from "./exercises.js";
const ST = "https://sorenmckensie.gumroad.com/l/";
const $ = (s, r = document) => r.querySelector(s), esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = () => innerWidth <= 820;
const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") + ".html";
document.documentElement.classList.add("js");

/* ---------- pointing guide, one short list per page ---------- */
const GUIDES = {
  "index.html": [
    { sel: '.chip[data-move="pushup"]', say: "{Tap} a move to see it done properly.", tap: 1, hold: 1400 },
    { sel: ".stage .xray", say: "{Tap} Show muscles to see what's working.", tap: 1, hold: 1600, act: () => $("#xray").click() },
    { sel: '.tools .tool[href="workout.html"]', say: "Start here, free. Pick a time and a focus, and I'll run the timer." },
    { sel: ".band-dark .btns .btn-lime", say: "Want a new plan every month? Join here. You can cancel any time.", pose: "thumbs" },
    { sel: "#askB", say: "And {tap} my face whenever you want a workout or an answer.", tag: "Ask me" },
  ],
  "workout.html": [
    { sel: "#w-min", say: "Choose how long you have.", tag: "Choose here" },
    { sel: "#w-focus", say: "Then what you want to train." , tag: "Choose here" },
    { sel: "#w-again", say: "Don't like a move? {Tap} Shuffle moves.", tap: 1 },
    { sel: "#w-go", say: "Press Start workout. I show every move, count the time and tell you when to switch legs.", pose: "thumbs" },
  ],
  "exercises.html": [
    { sel: "#lib-chips button:nth-child(3)", say: "{Tap} a body area.", tap: 1 },
    { sel: "#lib-grid .lib-card", say: "{Tap} a move.", tap: 1, after: 500 },
    { sel: ".lib-d-media .xray", say: "Turn on the working muscles. The steps and the usual mistake are right here too." },
  ],
  "tools.html": [
    { sel: "#tt button:first-child", say: "{Tap} to pick a tool.", tap: 1 },
    { sel: '[data-pre="tabata"]', say: "{Tap} a set-up, or type your own times.", tap: 1 },
    { sel: "#i-go", say: "Press Start. It beeps when it's time to switch, so you can put the phone down.", pose: "thumbs" },
  ],
  "programs.html": [
    { sel: ".item.feature .btn", say: "Start with the free three days. It costs nothing." },
    { sel: "#quiz", say: "Not sure which plan? Answer three questions and I'll pick one for you.", pose: "think" },
  ],
  "membership.html": [
    { sel: ".plan:first-child .btn", say: "Start free. The blog, workout builder, exercises and tools all open with it." },
    { sel: ".plan:nth-child(2) .btn", say: "Member gives you the new plan each month and My Training." },
    { sel: ".plan.best .btn", say: "All Access adds the Workout Club, with every move in 3D." },
    { sel: ".fold summary", say: "{Tap} to compare them line by line.", tap: 1, hold: 900 },
    { sel: "#questions summary", say: "How to cancel, switch plans or find your key is all here.", pose: "think" },
  ],
  "workout-club.html": [
    { sel: ".ctabs button:nth-child(2)", say: "{Tap} to see each part of the club.", tap: 1, hold: 900 },
    { sel: "#xp .lkc", say: "A lock means it needs a paid plan. {Tap} one to see which plan opens it.", tag: "Locked" },
    { sel: ".hero .btn-lime", say: "Get All Access here to use it yourself." },
    { sel: ".hero .btn-line", say: "Already a member? Open it here." },
  ],
  "members.html": [
    { sel: ".mbr", say: "Sign in with Google or your email. If you've paid for a plan, paste the license key from your Gumroad receipt here, once." },
  ],
  "blog.html": [{ sel: "#bl-t", say: "{Tap} a topic, or type a word like knees or sleep." }, { sel: ".bc", say: "{Tap} a post to read it. All of them open with a free membership." }],
  "plans.html": [{ sel: ".pl-f", say: "{Tap} what you want to work on.", tag: "Choose here" }, { sel: ".pl summary", say: "{Tap} a plan to see how it starts.", tap: 1, hold: 900 }, { sel: ".pl[open] .btn-lime, .hero .btn-lime", say: "Join to open the whole plan and tick off each day.", pose: "thumbs" }],
};
const MORE = { "How do I build a workout?": "workout.html", "How do I look up a move?": "exercises.html", "Where are the step-by-step plans?": "plans.html", "Which plan should I get?": "programs.html", "How does membership work?": "membership.html", "What's in the Workout Club?": "workout-club.html" };
function guide() {
  close(); const g = $(".gate"), post = $("#post-body"); let steps = GUIDES[page] || GUIDES["index.html"].slice(-1);
  if (g && g.offsetHeight) steps = [{ sel: ".g-g", say: "Join free here with Google, or with your email. No card needed." }, { sel: ".g-sw", say: "Joined before? {Tap} here to sign in." }];
  else if (post) steps = [{ sel: ".post-top, .art-hero", say: "The short answer is up here. The details and sources are below it." }, { sel: ".promo .btn-lime", say: "Ready to do it? This plan carries on from the post.", pose: "thumbs" }];
  MaxGuide.run({ title: "How to use this page", steps, again: () => { open(false); say("What do you want to do? I'll take you there and point."); chips(Object.keys(MORE).filter((k) => MORE[k] !== page)); } });
}
function goGuide(p) { if (p === page) return guide(); try { sessionStorage.setItem("mcks-guide", p); } catch (e) {} location.href = p; }

/* ---------- Ask Max ---------- */
const KEY = { Quads: "quads", Glutes: "glutes", Hamstrings: "hams", Calves: "calves", Abs: "abs", Chest: "pecs", Lats: "lats", Traps: "traps", "Lower back": "erectors", Shoulders: "delts", Biceps: "biceps", Triceps: "triceps", Forearms: "forearms" };
const NAMES = Object.fromEntries(Object.entries(KEY).map(([a, b]) => [b, a]));
const SIM = EXERCISES.map((e) => ({ id: e.id, name: e.name, eq: "Bodyweight", cat: e.cat, cue: e.cue, mus: Object.fromEntries(e.mus.map(([m, w]) => [KEY[m] || m, w])) }));
const ctx = { clips: [], guide: {}, workouts: [], sim: SIM, names: NAMES, facts: window.MaxFacts };
const A = (href, t) => `<a class="go" href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
const SITE = [
  [/\b(21.?day|reset pack|new year|poster|wallpapers?|limited|countdown|free (pack|download|offer))\b/, Date.now() < 1799643599000 ? "The 21-Day Reset pack is free until 10 January 2027: a plan, a wall poster, a ten-minute audio workout and five wallpapers. You just need a free account. What you download is yours to keep." : "The 21-Day Reset pack is part of the Kit now, which comes with All Access. For something free right away, the plan builder makes you a week with no email needed.", [["new-year-pack.html", "The 21-Day Reset"], ["start.html", "Free plan builder"]]],
  [/\b(i'?m|i am|my (son|daughter|kid|child|teen\w*) is|age[ds]?) (only )?(1[0-7]|[5-9])\b(?!\s*(kg|lb|st|stone|min|week|month|day|percent|%))|\b(teen(ager)?s?|under 18|kids?|children|my (son|daughter))\b.*\b(train|work ?out|exercise|lift|join|safe|weights?)\b/, "Moving is great at any age, but our workouts and membership are made for adults. If you're under 18, ask a parent, PE teacher or coach to set up strength training with you. These posts are written for young people and families.", [["for-you.html#young", "Children and teenagers"], ["exercise-for-teenagers.html", "Read: Exercise for teenagers"]]],
  [/\b(spanish|french|portuguese|german|italian|dutch|hindi|arabic|indonesian|japanese|chinese|korean|russian|turkish|swahili|languages?|translat\w*|espa[nñ]ol|fran[cç]ais|deutsch|portugu[eê]s)\b/, "Yes. Press the globe at the top of the page, or “Language and country” at the bottom, and pick your language. Google translates the pages. The videos, PDFs and my voice are in English, but every move is shown.", [["es.html", "Español"], ["fr.html", "Français"], ["pt.html", "Português"]]],
  [/\b(kg|kilos?|lbs?|pounds?|metric|imperial|units?|cm|inches)\b.*\b(or|and|to|change|switch|use|show|instead)\b|\b(change|switch|use|show)\b.*\b(kg|kilos?|lbs?|metric|imperial|units?)\b/, "The site picks kilos or pounds from your country. To change it, press the globe at the top of the page and choose your units.", [["calculators.html", "Open the calculators"]]],
  [/\b(pay|price|cost|prices)\b.*\b(pounds?|sterling|euros?|rupees?|naira|pesos?|reais|yen|my (own )?(currency|money)|local|other countr\w*|dollars?)\b|\bcurrenc(y|ies)\b/, "You pay in US dollars on Gumroad, and your bank converts it. Next to each price we show about what that is in your money today. Tax may be added at checkout.", [["membership.html", "See prices"]]],
  [/\b(my )?progress\b.*\b(save[ds]?|saving|lose|lost|sync|move|follow|keep|stay)\b|\b(lose|save|keep|move|transfer)\b.*\b(my )?(progress|data|history|plan)\b|\bnew (phone|computer|tablet|laptop)\b/, "In My Training, press “Keep it on my account” and your plan, workouts, measurements and food log follow you to your other devices. Photos stay on the device you took them on. Until you turn that on, it's saved in that one browser.", [["members.html", "Members area"], ["membership.html#my-training", "See My Training"]]],
  [/\baudio\b|\blisten\b.*\b(work ?out|train)/, "There are 12 audio workouts that count your reps, time your rest or take you through cardio. They're $12 to keep, or included in All Access at $25 a month.", [["videos.html", "Watch and listen"], ["programs.html", "See the extras"]]],
  [/\bcard deck\b|\bworkout cards?\b|\bdeck\b/, "The card deck has 52 bodyweight moves to print, cut and shuffle, each with three levels. It's $9 to keep, or included in All Access.", [["videos.html", "See how it works"], ["programs.html", "See the extras"], ["deck-of-cards-workout.html", "Free: do it with playing cards"]]],
  [/\block[- ]?screen\b|\bwallpapers?\b/, "There are eight lock-screen cards: warm-ups, reps and rest, plates and more. They're $7, or included in All Access. One is free to save.", [["kit.html", "Get the free one"], ["programs.html", "See the extras"]]],
  [/\b(video|tour|preview|look inside|see inside|what'?s inside|sample|try (it|before))\b/, "Here's a short video of everything we make, filmed from the real thing. You can also try a free sample of each part.", [["videos.html", "Watch what's inside"], ["try.html", "Try it free"]]],
  [/\bdifference\b.*\b(member|all access|plans?)\b|\b(member|all access)\b.*\b(vs|versus|or)\b|\bwhich (plan|membership)\b/, "All Access is $25 and nothing is locked: the 3D Workout Club, food log, stiffness routines, dumbbell plans, the Kit and every guide. Member is $15.99: your 8-week plan, meals, progress, the four guides and a new program each month. All Access is $9 more and opens the rest.", [["membership.html", "Compare plans"], ["videos.html", "Watch both"]]],
  [/\b(women|woman|ladies|female)\b(?!.*\b(abs|arms?|legs?|glutes?|back|chest)\b)/, "The same training works for women. What changes is what's worth knowing: periods, pregnancy, menopause and bones. Your page has the facts, a sample week and five moves.", [["women.html", "Fitness for women"], ["start.html?who=women", "Build my free week"]]],
  [/\b(for|as a) (men|man|male|guys?)\b(?!.*\b(abs|arms?|legs?|glutes?|back|chest)\b)/, "Your page has the facts, a sample week and five moves to start with. Then I can plan your first week around your age, level and time.", [["men.html", "Fitness for men"], ["start.html?who=men", "Build my free week"]]],
  [/\b(i'?m|i am|over|past|aged?|in my) (the )?(6\d|7\d|8\d|9\d|sixties|seventies|eighties)s?\b(?!\s*(kg|lb|kilos|pounds|percent|%|min|sec))/, "It's never too late to get stronger. Do some strength twice a week, some balance most days, and walk. Your page has a gentle week and five moves to start with.", [["age-60-plus.html", "Ages 60 and over"], ["start.html?age=c", "Build my free week"]]],
  [/\b(over|past|aged?|in my) (the )?(4\d|5\d|forties|fifties)s?\b(?!\s*(kg|lb|kilos|pounds|percent|%|min|sec))/, "Strength work matters most now, with a longer warm-up. Your page has the facts, a sample week and five moves.", [["age-40-59.html", "Ages 40 to 59"], ["start.html?age=b", "Build my free week"]]],
  [/\bwhat (do|should|can) i do (today|now|first)\b|\bwhere (do|should) i (start|begin)\b|\b(don'?t|not) know where to start\b/, "Answer seven quick questions and you'll get your first week, planned day by day. It's free, with no sign-up. Only got ten minutes? Say “10 minute workout”.", [["start.html", "Build my free week"], ["workout.html", "Work out now"]]],
  [/\b(calories|kcal)\b.*\b(should|need|eat|day)\b|\bhow many calories\b/, "It depends on your size, age and how active you are. The calculator gives you an estimate for staying the same weight. If you have a health condition, or food is a worry for you, talk to a doctor or dietitian first.", [["calculators.html#energy", "Estimate my daily energy"], ["calories-vs-quality.html", "Read: Calories or food quality?"]]],
  [/\b(lose|burn|get rid of|shift)\b.*\b(belly|stomach|tummy|love handles)\b|\bbelly fat\b/, "You can't choose where fat comes off, and ab exercises alone won't do it. Strength work, walking and steady eating habits bring it down over time.", [["how-to-lose-belly-fat.html", "Read: Belly fat"], ["start.html", "Build my free week"]]],
  [/\b(who|company|people)\b.*\b(made|make|makes|behind|runs?|owns?)\b.*\b(this|site|website|mcks|you)\b|\b(are you|is (coach )?max) (a )?(real|human|person|ai|robot|bot)\b|\bwho are you\b/, "I'm Coach Max, an illustrated guide, not a real person. I answer from checked facts and MCKS Fitness Club's own plans. The About page shows how we check what we write.", [["about.html", "About us"]]],
  [/\b(find|lost|lose|forgot|where|need|paste|enter|long|new)\b.*\b(licen[sc]e|key)\b/, "Your key is in your Gumroad receipt email. You paste it once in the Members area, and it's saved on your account. After that you just sign in. You can also see and copy it there.", [["members.html#key", "Enter my key"]]],
  [/\b(come back|rejoin|re-?join|re-?subscribe|start again|expired|ended|renew)\b.*\b(member\w*|subscription|plan|cancel\w*)?\b(?=.*(member|subscri|cancel|key|rejoin|renew))|\bcancel+ed\b|\b(member\w*|subscription|plan)\b.*\b(expired|ended|stopped|ran out)\b/, "If you cancelled, you keep access until the end of the month you paid for. To come back after that, join again on Gumroad. You'll get a new key to paste in the Members area.", [["membership.html", "Join again"], ["members.html#key", "Enter my new key"]]],
  [/^(?!.*(show|watch|demo|which muscles|what muscles)).*\b(pull|chin)[ -]?ups?\b/, "Build up to it: hang from the bar, row, then lower yourself slowly from the top. The 10-week plan takes you from hanging to your first rep, two sessions a week.", [["plans.html#plan-pull-up-10-weeks", "Plan: 10-week pull-up programme"], ["workout-club.html#demos", "See it in the Workout Club"]]],
  [/^what('s| is| are| does)? ?(a |an |the )?(reps?|sets?|amrap|emom|superset|rpe|1rm)( mean)?\??$/, "A rep is one full movement, such as one squat. A set is a group of reps done without stopping. “3 x 10” means three sets of ten reps. More terms are in our list of fitness words.", [["fitness-words.html", "Read: Fitness words"]]],
  [/\b(use|open|work)\b.*\b(phone|laptop|tablet|ipad|computer)\b/, "Yes. Everything runs in the browser on your phone, tablet or computer. A paid membership works on up to five of your devices, one at a time.", [["membership.html#questions", "Read how it works"]]],
  [/\b(privacy|personal (data|info\w*)|my (data|info\w*)|sell .*(data|email))\b/, "We don't sell your information. We keep your email address so you can sign in, and what you type to me stays in your browser.", [["legal.html", "Read the privacy page"]]],
  [/\b(print|download|save)\b.*\b(plan|post|page|guide|it)\b/, "Every blog post and every plan has a “Print or save as PDF” button at the bottom once it's open.", [["blog.html", "Open the blog"], ["plans.html", "See the plans"]]],
  [/\b(best|right|what) time\b.*\b(work ?out|train|exercise)\b|(?=.*\bbetter\b)(?=.*\b(morning|evening|night)\b).*\b(work ?out|train|exercise)/, "The best time is the one you can keep. Pick the same time most days, and move hard sessions earlier if late ones keep you awake.", [["plans.html#plan-first-30-days", "Plan: 30-day start"]]],
  [/\b(cardio|weights?|lifting|strength)\b.*\b(first|before|after)\b.*\b(cardio|weights?|lifting|strength)?\b(?=.*\b(or|before|after|first)\b)(?=.*cardio)(?=.*(weight|lift|strength))/, "Do the one that matters most to you first, while you're fresh. If you want both equally, put them on different days.", [["cardio-kills-gains.html", "Read: Does cardio kill muscle gains?"]]],
  [/\b(intermittent )?fasting\b/, "Fasting is one for a doctor or dietitian, because it isn't safe for everyone. I can help with ordinary meals and training.", [["plans.html#plan-meal-prep-4-weeks", "Plan: 4 Sundays of meal prep"]]],
  [/\b(another|different|other|new) device\b|\b(opened|stopped|kicked)\b.*\b(device|out)\b/, "Your membership runs on one device at a time. Open it from the Members area on the one you want to use now. If that wasn't you, change your password.", [["members.html", "Members area"]]],
  [/\b(share|sharing|lend|lending)\b.*\b(account|membership|subscription|login|log ?in|password|key|plan)\b|\bgive (my )?(friend|wife|husband|partner|brother|sister|mom|dad|someone)\b.*\b(account|membership|login|password|key)\b|\b(two|2|both|another|multiple|how many) (people|devices?|phones?|accounts?)\b|\bfamily (plan|account|membership)\b/, "Each paid membership is for one person. You can use it on up to five of your own devices, one at a time. Opening it on another device stops the first.", [["membership.html#questions", "Read how it works"]]],
  [/\b(sign ?up|register|create (an |my )?account|join)\b.*\bfree\b|\bfree\b.*\b(account|member(ship)?|sign ?up|join)\b|\bwhat('s| is| do i get)?.{0,20}\bfree\b|\bis (it|this|the (site|blog|website)) free\b/, "A free membership opens the whole blog, the workout builder, 29 animated exercises and the training tools. Use your Google account or an email address. No card.", [["blog.html", "Join free"], ["membership.html", "Free and paid compared"]]],
  [/\bblog\b|\barticles?\b|\bposts?\b(?!ure)/, "The blog has 726 posts on training, muscles, posture, food, sleep and myths. Fifty are open to everyone and the rest open with a free membership. Tell me a subject and I'll find one.", [["blog.html", "Open the blog"]]],
  [/\bstep[- ]by[- ]step plans?\b|\b(what|which|show|see|all|list)\b.*\bplans\b/, "There are 38 step-by-step plans, from sleep and posture to strength and running. Member opens 27 and All Access opens all of them. Tell me your goal and I'll pick one.", [["plans.html", "See the plans"]]],
  [/\b(tabata|interval|hiit|emom)\b.*\b(timer|clock)\b|\b(set|start|open|need|use|have) (a |an |the )?(interval |tabata |workout )?timer\b|^timer$/, "Here's the free interval timer. Pick Tabata or set your own work, rest and rounds.", [["tools.html#timer", "Open the timer"], ["workout.html", "Workout with moves"]]],
  [/\b(1 ?rm|one[- ]rep|rep max|plates?\b.*\bbar|plate (calculator|loader|math))\b/, "Type in a set you've done and I'll estimate your best single. It works out the plates for each side too.", [["tools.html#max", "One-rep max and plates"]]],
  [/\b(heart ?rate|bpm|pulse|cardio) (zones?|calculator|should|target)\b|\bmy (heart rate )?zones?\b/, "Put your age in and you'll see your moderate and hard zones, using the CDC's method.", [["tools.html#heart", "Heart-rate zones"]]],
  [/\bprotein (calculator|target|do i need|per day)|how much protein (should|do) i\b/, "For healthy adults who train, the usual range is 1.4 to 2.0 grams per kilogram of body weight a day (International Society of Sports Nutrition). The tool works yours out.", [["tools.html#protein", "Work out my protein"]]],
  [/\b(personal(ised|ized)?|custom|own) (plan|program)\b|\bplan (for|just for) me\b/, "Members get a personal 8-week plan. You choose the goal, days, time and level, and it adjusts to how each session felt. I can also build you a free one-off workout right now.", [["membership.html#my-training", "See My plan"], ["workout.html", "Build a free workout"]]],
  [/\b(track|log|record|see)\b.*\b(progress|weight|measurements?|photos?|lifts?)\b|\bprogress (photos?|tracker|tracking)\b/, "My Training tracks your minutes, measurements, lifts and milestones. Progress photos stay on your own device. It comes with either plan.", [["membership.html#my-training", "Look inside"]]],
  [/\bremind(er|ers| me)\b/, "In My Training, plan your week and add it to your phone's calendar. You get a reminder 15 minutes before each session.", [["membership.html#my-training", "Look inside"]]],
  [/\b(price|cost|how much (is|does|are)|pay|expensive|cheap)\b(?!.*(protein|sleep|water))/, "The free 3-day plan, the blog and the tools on this site cost nothing. All Access is $25 a month and opens everything, including the Workout Club. Member is $15.99 a month. Things you keep start at $7.", [["membership.html", "Compare plans"], ["programs.html", "See programs"]]],
  [/\b(cancel|unsubscribe|stop my (membership|subscription))\b/, "Open the membership in your Gumroad library, or the link in your receipt, and choose cancel. You keep access until the end of the month you paid for.", [["https://app.gumroad.com/library", "My Gumroad library"]]],
  [/\b(refund|money back|charged twice|billing)\b/, "Payments go through Gumroad. Reply to your Gumroad receipt or use the contact link on the product page and we'll look at it.", [["https://app.gumroad.com/library", "My Gumroad library"]]],
  [/\b(sign ?in|log ?in|sign ?up|register|licen[sc]e|my key|account|password|gmail|google)\b/, "Sign in or join from the Members area, with Google or your email. If you've paid for a plan, paste the license key from your Gumroad receipt there once. Please don't type a password or key to me.", [["members.html", "Members area"]]],
  [/\b(join|member(ship)?|subscribe|subscription|all access)\b/, "Free membership opens the blog and tools. All Access is $25 a month and opens everything: all 38 step-by-step plans, 353 exercise guides and every move in 3D. Member is $15.99 with 27 plans, My Training and a new program every month.", [["membership.html", "See the plans"]]],
  [/\b(simulator|workout club|skeleton|x-?ray|3d)\b/, "The Workout Club shows 71 exercises on a 3D figure you can turn, with see-through muscles and a skeleton, plus 370+ demonstrations. It comes with All Access.", [["workout-club.html", "Look inside"]]],
  [/\b(free|kickstart)\b.*\b(plan|program|week|stuff|trial)\b|\bfree\b$/, "Yes. The 3-Day Kickstart, the workout builder, the exercise library, the tools and the blog are all free. You need a free account to open them.", [[ST + "kickstart", "Get the free plan"], ["workout.html", "Build a workout"]]],
  [/\bmeals?\b(?! prep)|meal ?plan|recipes?|grocer/, "Healthy Eating Made Simple is $12 to keep: five habits, easy meals and a grocery list. Members also get a week of meals in one click, recipes and a shopping list by aisle.", [["programs.html", "See the eating guide"], ["membership.html", "See membership"]]],
  [/\b(program|weekly plan|week plan|pdf|bundle)s?\b/, "The free 3-Day Kickstart is a good way to start. After that, answer three quick questions and I'll match you to a plan.", [["programs.html#find", "Find my plan"], [ST + "kickstart", "Get the free plan"]]],
];
let mem = {}, L, voiced = false, B = null;
import("./blogdata.js").then((m) => (B = m)).catch(() => {});
const SW = new Set("mean means mom mum dad she he her his someone am always work works working safe keep start stay fix better bad ok okay cause causes today im a an the is are was be do does did can could should would will i im my me you your we it its this that these those to of in on for with and or at by from how what when why which who where much many more most best good bad really need want get make have has help tell about give show find explain some any there please than then so if up out just like know think true into right way ways really actually".split(" ")), SY = { "5k": "5k", hydrated: "hydration", slouching: "slouching posture", stiff: "stiff", detox: "detox", detoxes: "detox", kidneys: "kidneys", women: "women", woman: "women", female: "women", senior: "60", 61: "60", 65: "60", 70: "60", 75: "60", 80: "60", 85: "60", grandma: "60", grandpa: "60", lose: "loss",  older: "60", lunch: "meal", recovery: "recovery", rest: "rest",  tired: "sleep iron", insomnia: "sleep", cramp: "water hydration", cramps: "water hydration", knee: "knees", spine: "back", slouch: "posture slouching", hunch: "posture shoulders", hunched: "posture shoulders", stomach: "abs fat", belly: "fat", tummy: "fat", booty: "glutes", bum: "glutes", stress: "stress calm", anxious: "stress mood", anxiety: "stress mood", sore: "soreness sore", ache: "soreness", water: "water hydration", coffee: "coffee caffeine", caffeine: "coffee caffeine", desk: "desk sitting", sitting: "sitting desk", wake: "sleep", waking: "sleep", run: "running run jogging", running: "running jogging", jog: "jogging running", jogging: "jogging running", old: "60 old", seniors: "60", elderly: "60", kids: "children", child: "children", children: "children", cheap: "budget", budget: "budget", money: "budget", veg: "vegetables", vegan: "plants", vegetarian: "plants", phone: "phone", motivated: "stick", motivation: "stick start", habit: "stick habit", lazy: "stick start", steps: "steps step", walking: "walk walking", walk: "walk walking", weight: "weight fat", fat: "fat", slim: "fat weight", pushups: "push-up", pushup: "push-up", pullups: "pull-up", pullup: "pull-up", chinup: "pull-up", myth: "myth", bones: "bones", drinking: "water drink", alcohol: "drink alcohol", beer: "alcohol", wine: "alcohol", supplements: "supplements", supplement: "supplements", snacks: "snacks", snack: "snacks", breakfast: "breakfast", carbs: "carbs", bread: "whole grains", toned: "tone" };
const wd = (t) => " " + t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ", stem = (w) => (w.length > 4 ? w.replace(/(ing|ers|er|est|es|s)$/, "") : w);
let DF = null; const freq = () => { DF = new Map(); const R = [...B.POSTS.map((p) => p[1] + " " + p[3]), ...B.PLANS.map((p) => p[1] + " " + p[2])]; for (const x of R) for (const w of new Set(wd(x).trim().split(" ").map(stem))) DF.set(w, (DF.get(w) || 0) + 1); DF.n = R.length; };
function look(q, rows, ti, di) {
  if (!DF) freq();
  const T = [...new Set(wd(q.replace(/push[- ]ups?/gi, "pushup").replace(/pull[- ]ups?|chin[- ]ups?/gi, "pullup").replace(/\b5 ?k\b/gi, "5k")).trim().split(" ").filter((w) => w && !SW.has(w)))]; if (!T.length) return [];
  const idf = (w) => { const f = [w, ...(SY[w] || "").split(" ").filter(Boolean)].flatMap((x) => wd(x).trim().split(" ")).map((x) => DF.get(stem(x)) || 0).filter(Boolean); return Math.log(DF.n / (1 + (f.length ? Math.min(...f) : 3))); }, all = T.reduce((a, w) => a + idf(w), 0), rare = T.slice().sort((a, b) => idf(b) - idf(a))[0];
  return rows.map((p) => { const a = wd(p[ti]), d = wd(p[di]), as = " " + a.trim().split(" ").map(stem).join(" ") + " ", ds = " " + d.trim().split(" ").map(stem).join(" ") + " "; let s = 0, got = 0, miss = 0; for (const w of T) { let b = 0; [w, ...(SY[w] || "").split(" ").filter(Boolean)].forEach((x, i) => { const k = wd(x).trim(), st = " " + k.split(" ").map(stem).join(" ") + " ", v = a.includes(" " + k + " ") ? 4 : as.includes(st) ? 3.6 : ds.includes(st) ? 1.6 : 0; b = Math.max(b, i ? v * 0.9 : v); }); s += b * idf(w); if (b) got += idf(w); else if (w === rare && T.length > 1) miss = 1; } const c = all ? got / all : 0; return [c >= 0.5 && !miss ? s * c - a.length / 100 : 0, p]; }).filter((x) => x[0] > 4.5).sort((x, y) => y[0] - x[0]).map((x) => Object.assign([...x[1]], { score: x[0] }));
}
const postsOn = (q) => (B ? look(q, B.POSTS, 1, 3) : []), plansOn = (q) => { if (!B) return []; const l = look(q, B.PLANS, 1, 2); if (/\b(los(e|ing)|loss|drop|burn)\b/i.test(q) && /weight|fat|belly|pounds|kilos/i.test(q) && !/muscle/i.test(q)) l.unshift(B.PLANS.find((x) => x[0] === "plan-fat-loss-12-weeks")); return l; };
const planCard = (p) => ({ type: "links", items: [["plans.html#" + p[0], "Plan: " + p[1]]] });
const ic = { mic: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>', up: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/></svg>', x: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, TTS = "speechSynthesis" in window;
document.body.insertAdjacentHTML("beforeend", `<div class="helpers"><button id="howB" type="button" aria-label="How to use this page" title="How to use this page">?</button><button id="askB" type="button"><img src="img/max-face.webp" alt="" width="46" height="46"><span>Ask Max</span></button></div>
<section id="ask" role="dialog" aria-label="Ask Max" hidden><div class="askh"><div class="hd"><img src="img/max-explain.webp" alt=""></div><b>Ask Max</b><button type="button" id="askX" aria-label="Close">${ic.x}</button></div><div id="askL" role="log" aria-live="polite"></div>
<form class="askf" id="askF"><input id="askI" type="text" maxlength="200" placeholder="e.g. 20 minute ab workout" aria-label="Ask Max" autocomplete="off" enterkeyhint="send">${SR ? `<button type="button" id="askMic" aria-label="Speak to Max">${ic.mic}</button>` : ""}<button type="submit" aria-label="Send">${ic.up}</button></form>
<p class="askn">General fitness help, not medical advice.${SR ? " If you use the microphone, your browser turns your speech into text, and some browsers send it to their own service to do that." : ""}</p></section>`);
L = $("#askL");
const add = (h, c) => { const d = document.createElement("div"); d.className = c; d.innerHTML = h; L.append(d); return d; };
const say = (t) => add(esc(t), "ma");
const chips = (a) => a && a.length && add(a.map((x) => `<button type="button">${esc(x)}</button>`).join(""), "mchips");
function open(greet = true) {
  $("#ask").hidden = false; $(".helpers").hidden = true;
  if (greet && !L.children.length) { say("Hey, I'm Max. Tell me what you want to train and how long you've got, or ask me a fitness question."); chips(["20 minute leg workout", "Show me all ab exercises", "How much protein do I need?", "Show me around this page"]); }
  if (!("ontouchstart" in window)) $("#askI").focus({ preventScroll: true });
}
function close() { if (!$("#ask") || $("#ask").hidden) return; stopMic(); if (TTS) speechSynthesis.cancel(); $("#ask").hidden = true; $(".helpers").hidden = false; }
function card(c) {
  if (c.type === "built3d") { const w = c.w, ids = w.steps.slice(1).map((s) => s.ex), n = (i) => EXERCISES.find((e) => e.id === i).name; return `<div class="mw lead"><b>${esc(w.n)}</b><small>No equipment, with a timer</small><ol>${ids.map((i) => `<li>${esc(n(i))}</li>`).join("")}</ol><div class="row">${A(`workout.html?moves=${ids.join(",")}&min=${w.min <= 13 ? 10 : w.min <= 24 ? 20 : 30}`, "Start this workout")}</div></div>`; }
  if (c.type === "sim") return `<div class="mx">${c.items.slice(0, 9).map((i) => `<a href="exercises.html#${i}"><i style="background-image:url(media/${i}.jpg)"></i>${esc(EXERCISES.find((e) => e.id === i).name)}</a>`).join("")}</div>`;
  if (c.type === "src") return `<div class="mlab">Source: ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</div>`;
  if (c.type === "links") return `<div class="ms">${c.items.map(([h, t]) => A(h, t)).join("")}</div>`;
  return "";
}
const NAME = [[/\b(air |body ?weight )?squats?\b(?! thrust)/, "airsquat", /jump|goblet|back squat|front squat|barbell|dumbbell|split|sissy|bulgarian/], [/\blunges?\b/, "bwlunge", /side|walking|jump/], [/\b(glute |hip )?(bridge|thrust)s?\b/, "bridge", /single|squat/]];
function reply(q) {
  const t = q.toLowerCase().replace(/[’]/g, "'"), club = { type: "links", items: [["workout-club.html", "See the Workout Club"]] };
  if (MORE[q]) { goGuide(MORE[q]); return null; }
  if (/show me around|how (do|to) .*(use|work).*(page|site|website)|^help$|^how to use/.test(t)) { setTimeout(guide, 500); return { site: 1, cards: [], say: "Sure. Follow the arrow." }; }
  const hurt = /pain|hurt|faint|\bnumb(ness)?\b|(tight|heavy|pressure).*chest|chest.*(tight|heavy|pressure|crushing)|breath|pass(ing|ed) out|blacked out|dizzy|pregnan|injur|suicid|kill|starv|purg|steroid|breathe|skip\w* (all |my )?(meals?|breakfast|lunch|dinner|eating|food)|not eat|stop eating(?! (so much |too much )?(sugar|junk|sweets|snacks|chocolate|salt|late|at night|meat))|laxative|vomit|throw\w* up/.test(t);
  if (!hurt) for (const [re, s, l] of SITE) if (re.test(t)) return { site: 1, say: s, cards: [{ type: "links", items: l }] };
  const kit = /dumb ?bells?|barbells?|kettle ?bells?|\bbands?\b|cables?|machines?|\bgym\b/.test(t) && !/no gym|without/.test(t);
  if (!hurt && /^(can you |please )?(show|watch|see|demo)|^how (do|to|should)|^what does a|^(a |the )?[a-z ]{0,12}(squats?|lunges?|bridges?)$/.test(t.replace(/^(hey |ok )?max,? /, "")) && !/work ?out|exercises|routine|muscles? view|many|often|week/.test(t)) for (const [re, id, not] of NAME) if (re.test(t) && !not.test(t)) { const e = EXERCISES.find((x) => x.id === id); if (e) return { cards: [{ type: "sim", items: [id] }], chips: ["20 minute leg workout"], say: `${e.name}. ${e.cue} It mostly works your ${e.mus.slice().sort((a, b) => b[1] - a[1]).slice(0, 2).map((m) => m[0].toLowerCase()).join(" and ")}.` }; }
  if (/how many (squats|push ?-?ups|sit ?-?ups|reps|sets|crunches|lunges)/.test(t)) q = "how many sets and reps";
  let r = MaxBrain.answer(kit || /equipment/.test(t) ? t.replace(/(with |using |and )?(a |my |the )?(resistance )?(dumb ?bells?|barbells?|kettle ?bells?|bands?|cables?|machines?|gym)/g, " ") + " no equipment" : /work ?out|routine|exercises|session/.test(t) || (mem.p && /another|harder|easier|shorter|longer/.test(t)) ? q + " no equipment" : q, ctx, mem);
  if (!(r.cards || []).length && r.p && r.p.mus && r.p.mus.length && !r.urgent && !r.fact && !hurt && /can't make|No dumbbells|with dumbbells|I don't have/i.test(r.say) || (r.cards || []).every((c) => c.type !== "built3d" && c.type !== "sim") && (r.cards || []).some((c) => c.type === "built" || c.type === "ready")) { const x = MaxBrain.answer(q + " workout no equipment", ctx, mem); if ((x.cards || []).some((c) => c.type === "built3d")) r = x; }
  if (r.p && r.p.mus && r.p.mus.length && (r.cards || []).length) mem = { p: r.p };
  r.cards = (r.cards || []).filter((c) => ["built3d", "sim", "src"].includes(c.type)); r.say = r.say.replace(" I do every rep with you.", "").replace(" The simulator shows the timing on screen.", "").replace(/ Tap “No equipment”\.?/, "").replace(/, about \d+ minutes/, "");
  r.chips = (r.chips || []).filter((x) => !/dumbbells|band|barbell|No equipment|skeleton|muscles\?|skin|Show the|Slow|From the|weekly plan|Tabata|stretch/i.test(x));
  if (r.act) { const [k, v] = r.act; if (k === "move" && v && EXERCISES.some((e) => e.id === v)) r.cards.unshift({ type: "sim", items: [v] }); else if (k === "move" && v) { r.cards.push(club); } else if (k === "guide" || k === "go" || k === "timer" || k === "quiz" || k === "play" || k === "slow") { r.say = "That's a Workout Club feature. Here on the site I can build you a timed workout or show you a move."; r.cards = [club]; r.chips = ["20 minute full body workout", "Show me a squat"]; } }
  if (kit && r.cards.some((c) => c.type === "built3d" || c.type === "sim")) { r.say = "The free moves here need no equipment, so here's that version. Gym, dumbbell and band moves are in the Workout Club."; r.cards.push(club); }
  if (/^I didn't catch/.test(r.say) && /^(can you )?(show|how|watch|see|what does)/.test(t)) { r.say = "I don't have that one in the free library. The Workout Club has 370+ demonstrations, so look there, or try one of these."; r.cards = [club]; r.weak = 1; r.chips = ["Show me a squat", "Show me all ab exercises"]; }
  if (/stretch/.test(t) && !r.cards.length && !r.fact) { r.say = "Guided stretch routines are in My Training, which comes with membership."; r.cards = [{ type: "links", items: [["membership.html", "See membership"]] }]; r.weak = 1; r.chips = ["Should I stretch before training?"]; }
  if (!r.cards.length && !r.fact && !r.urgent && /can't make|couldn't find|no .* exercises/i.test(r.say)) { r.say = "That one needs some equipment. The Workout Club covers it, or I can give you a full body workout with none."; r.cards = [club]; r.weak = 1; r.chips = ["Full body, no equipment"]; }
  return r;
}
// adds what the blog and the plans have on the subject
function more(q, r) {
  const t = q.toLowerCase(), mine = /\b(my|i|i'm|im|me|i've|ive)\b/.test(t); if (!B || !r || r.urgent || r.site || /pregnan|dizzy|faint|suicid|starv|purg|steroid|skip|laxative/.test(t)) return r;
  const sick = /^I'm not a doctor/.test(r.say); if ((sick || /pain|hurt|injur/.test(t)) && mine) return r;
  const missed = r.weak || sick || /^I didn't catch|^Which part do you want/.test(r.say), wantPlan = /\b(plan|program|course|\d+ weeks?)\b/.test(t), P = postsOn(q.replace(/stop eating/gi, "").replace(/\b(plan|program|weeks?|challenge)\b/gi, " ")), S = plansOn(q.replace(/\b(plans?|program|exercises?|course)\b/gi, " ")), kind = r.cards.some((c) => c.type === "built3d" || c.type === "sim");
  if (!/^(is|are|do|does|did|can|will|should)\b/.test(t) && P[1]) { const i = P.findIndex((x) => !/^(No|Yes|Mostly)\b/.test(x[3])); if (i > 0 && P[i].score > P[0].score * 0.6) P.unshift(P.splice(i, 1)[0]); }
  const links = (l) => ({ type: "links", items: l.map((p) => [p[0] + ".html", "Read: " + p[1]]) }), whatIs = /^(what('s| is| are)|where|which|why|does|do|is|are|can|will)\b/.test(t) && !/show|give me|exercises|work ?out/.test(t);
  if (wantPlan && S[0]) { r.say = `There's a step-by-step plan for that: ${S[0][1]}. ${S[0][2]}`; r.cards = [planCard(S[0])]; r.chips = []; return r; }
  if (S[0] && P[0] && missed && (S[0].score || 0) > P[0].score * 1.15) { r.say = `There's a step-by-step plan for that: ${S[0][1]}. ${S[0][2]}`; r.cards = [planCard(S[0]), links(P.slice(0, 1))]; r.chips = []; return r; }
  const own = r.fact && P[0] && P[0].score > 7 && !wd(q).trim().split(" ").filter((w) => w.length > 3 && !SW.has(w)).some((w) => wd(r.say).includes(" " + stem(w))), stray = kind && P[0] && P[0].score > 9 && !/work ?out|routine|exercises|session|minutes?|\bmin\b|show|make me|give me|want|build|bigger|stronger|how (do|to)|squat|lunge|push|plank|bridge/.test(t);
  if (P[0] && (missed || own || stray || (whatIs && !r.fact))) { const p = P[0], pl = S[0] || B.PLANS.find((x) => x[0] === B.LINK[p[0]]); r.say = p[3]; r.cards = [links(P.slice(0, 2)), ...(pl ? [planCard(pl)] : [])]; r.chips = []; return r; }
  if (missed && S[0]) { r.say = `There's a step-by-step plan for that: ${S[0][1]}. ${S[0][2]}`; r.cards = [planCard(S[0])]; r.chips = []; return r; }
  if (r.fact && P[0]) r.cards.push(links(P.slice(0, 1)));
  if (kind && S[0]) r.cards.push(planCard(S[0]));
  if ((missed || !kind) && /^I didn't catch/.test(r.say) && /\b(squat|deadlift|press|row|curl|raise|pull ?-?(up|down)|chin ?-?up|swing|fly|flye|dip|extension|thrust|kickback|crunch|lunge)s?\b/.test(t)) { r.say = "That move isn't in the free library. The Workout Club has it, or something close, with steps and an animated demonstration."; r.cards = [{ type: "links", items: [["workout-club.html#demos", "Look in the Workout Club"]] }]; r.chips = ["Show me a squat", "Show me a push-up"]; return r; }
  if (/^I didn't catch/.test(r.say)) { r.say = "I didn't catch that one. I'm good with workouts, moves, food, sleep, posture and how this site works. Try one of these."; r.chips = ["20 minute leg workout", "Show me all ab exercises", "How much sleep do I need?", "Show me around this page"]; }
  return r;
}
function ask(q) {
  q = q.trim(); if (!q) return; add(esc(q), "mq"); $("#askI").value = ""; let r = reply(q); if (!r) return; r = more(q, r);
  setTimeout(() => {
    const m = say(r.say); if (r.urgent) m.classList.add("urgent"); for (const c of r.cards || []) { const h = card(c); if (h) add(h, "mc"); } chips(r.chips);
    if (voiced && TTS) { voiced = false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(r.say); u.pitch = 0.85; u.onstart = () => $("#ask").classList.add("talk"); u.onend = u.onerror = () => $("#ask").classList.remove("talk"); speechSynthesis.speak(u); }
    L.scrollTo({ top: Math.max(0, m.offsetTop - L.offsetTop - 64), behavior: still ? "auto" : "smooth" });
  }, still ? 0 : 240);
}
L.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) ask(b.textContent); if (e.target.closest(".mx a") && page === "exercises.html") close(); });
$("#askF").addEventListener("submit", (e) => { e.preventDefault(); ask($("#askI").value); });
$("#askB").onclick = () => open(); $("#howB").onclick = guide; $("#askX").onclick = () => { close(); $("#askB").focus(); };
$("#ask").addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); $("#askB").focus(); } });
document.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => { open(false); ask(b.dataset.ask); }));
document.querySelectorAll("[data-guide]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); guide(); }));
let rec = null; function stopMic() { if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) {} } const m = $("#askMic"); if (m) m.classList.remove("rec"); }
const noMic = () => { stopMic(); say("I can't use the microphone here. Allow it in your browser, or just type to me."); };
if (SR) $("#askMic").onclick = () => { if (rec) return stopMic(); let r; try { r = new SR(); } catch (e) { return noMic(); } rec = r; r.lang = "en-US"; r.interimResults = true; $("#askMic").classList.add("rec"); $("#askI").value = "";
  r.onresult = (e) => { let t = ""; for (const x of e.results) t += x[0].transcript; $("#askI").value = t; }; r.onerror = (e) => { if (/not-allowed|service|audio/.test(e.error)) noMic(); };
  r.onend = () => { const t = $("#askI").value; stopMic(); if (t.trim()) { voiced = true; ask(t); } }; try { r.start(); } catch (e) { stopMic(); } };
let want; try { want = sessionStorage.getItem("mcks-guide"); sessionStorage.removeItem("mcks-guide"); } catch (e) {} if (want === page) setTimeout(guide, 700);
window.MaxTest = { reply: (q) => more(q, reply(q)), forget: () => (mem = {}) };
