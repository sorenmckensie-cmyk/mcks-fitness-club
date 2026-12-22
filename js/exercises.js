// Exercise library data (from the MCKS Workout Club simulator).
export const EXERCISES = [
{
"id": "airsquat",
"name": "Bodyweight squat",
"cat": "Legs",
"lvl": 1,
"mus": [
[
"Quads",
1.0
],
[
"Glutes",
0.85
],
[
"Hamstrings",
0.4
],
[
"Calves",
0.3
],
[
"Abs",
0.3
]
],
"cue": "Arms forward for balance, sit the hips back and down below the knees, stand up tall.",
"mistake": "Heels lifting",
"fix": "Keep the whole foot down and sit the hips back",
"xray": true
},
{
"id": "pushup",
"name": "Push-up",
"cat": "Upper body",
"lvl": 2,
"mus": [
[
"Chest",
1
],
[
"Triceps",
0.85
],
[
"Shoulders",
0.7
],
[
"Abs",
0.55
],
[
"Quads",
0.2
]
],
"cue": "Hands under the shoulders, body in one straight line, lower the chest to the floor, then press the floor away.",
"mistake": "Hips sagging",
"fix": "Squeeze glutes and abs to hold a straight line",
"xray": true
},
{
"id": "plank",
"name": "Forearm plank",
"cat": "Core",
"lvl": 1,
"mus": [
[
"Abs",
1.0
],
[
"Shoulders",
0.5
],
[
"Glutes",
0.5
],
[
"Quads",
0.4
],
[
"Chest",
0.3
]
],
"cue": "Elbows under the shoulders, body in one straight line, squeeze glutes and abs and breathe. Each rep is one slow breath.",
"mistake": "Hips sagging",
"fix": "Squeeze glutes and abs to hold a straight line",
"xray": true
},
{
"id": "bridge",
"name": "Glute bridge",
"cat": "Glutes",
"lvl": 1,
"mus": [
[
"Glutes",
1
],
[
"Hamstrings",
0.7
],
[
"Lower back",
0.4
],
[
"Abs",
0.3
]
],
"cue": "Feet flat, drive through the heels, squeeze the glutes hard at the top, keep the ribs down.",
"mistake": "Hips not fully up",
"fix": "Drive through the heels and squeeze glutes at the top",
"xray": true
},
{
"id": "bwlunge",
"name": "Lunge",
"cat": "Legs",
"lvl": 2,
"mus": [
[
"Quads",
1.0
],
[
"Glutes",
0.85
],
[
"Hamstrings",
0.4
],
[
"Calves",
0.4
],
[
"Abs",
0.3
]
],
"cue": "Stand tall, step one foot back and lower until both knees are at about 90 degrees. Push through the front foot to stand, then change legs.",
"mistake": "Front knee caving",
"fix": "Push the front knee out over the middle toes",
"xray": true
},
{
"id": "birddog",
"name": "Bird dog",
"cat": "Back",
"lvl": 1,
"mus": [
[
"Lower back",
0.9
],
[
"Glutes",
0.8
],
[
"Abs",
0.7
],
[
"Shoulders",
0.5
],
[
"Hamstrings",
0.4
]
],
"cue": "On hands and knees, reach one arm forward and the opposite leg back until both are level, hips square.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "deadbug",
"name": "Dead bug",
"cat": "Core",
"lvl": 1,
"mus": [
[
"Abs",
1.0
],
[
"Quads",
0.3
]
],
"cue": "Arms up, knees over hips, slowly reach one arm overhead and the opposite leg long, keeping the back flat.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "climber",
"name": "Mountain climber",
"cat": "Cardio",
"lvl": 2,
"mus": [
[
"Abs",
0.9
],
[
"Quads",
0.7
],
[
"Shoulders",
0.6
],
[
"Chest",
0.4
],
[
"Glutes",
0.4
]
],
"cue": "From a high plank, drive one knee toward the chest, put that foot back, then drive the other. Hips level, shoulders over the hands.",
"mistake": "Hips too high",
"fix": "Keep the hips level with the shoulders",
"xray": true
},
{
"id": "kneepush",
"name": "Knee push-up",
"cat": "Upper body",
"lvl": 1,
"mus": [
[
"Chest",
1.0
],
[
"Triceps",
0.8
],
[
"Shoulders",
0.65
],
[
"Abs",
0.4
]
],
"cue": "Knees down, hips in line with the shoulders, lower the chest between the hands, press back up.",
"mistake": "Hips piking up",
"fix": "Keep a straight line from knees to shoulders",
"xray": false
},
{
"id": "crunch",
"name": "Crunch",
"cat": "Core",
"lvl": 1,
"mus": [
[
"Abs",
1.0
]
],
"cue": "Knees bent, hands lightly at the head, curl the shoulder blades off the floor, lower slowly.",
"mistake": "Pulling on the neck",
"fix": "Hands light, curl the ribs, not the head",
"xray": false
},
{
"id": "reversecrunch",
"name": "Reverse crunch",
"cat": "Core",
"lvl": 1,
"mus": [
[
"Abs",
1.0
]
],
"cue": "Lie flat with knees bent at 90 degrees, curl the hips off the floor toward your chest, lower slowly.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "legraise",
"name": "Lying leg raise",
"cat": "Core",
"lvl": 2,
"mus": [
[
"Abs",
1.0
],
[
"Quads",
0.4
]
],
"cue": "Lower back pressed down, raise straight legs to vertical, lower them slowly without touching the floor.",
"mistake": "Lower back arching",
"fix": "Press the lower back into the floor, lower only as far as you can keep it there",
"xray": false
},
{
"id": "hollow",
"name": "Hollow body hold",
"cat": "Core",
"lvl": 2,
"mus": [
[
"Abs",
1.0
],
[
"Quads",
0.4
],
[
"Shoulders",
0.3
]
],
"cue": "Lower back pressed down, shoulders and legs lifted, arms reaching past the head. Each rep is one slow breath.",
"mistake": "Lower back lifting",
"fix": "Press the lower back into the floor; raise legs higher if needed",
"xray": true
},
{
"id": "superman",
"name": "Superman",
"cat": "Back",
"lvl": 1,
"mus": [
[
"Lower back",
1.0
],
[
"Glutes",
0.7
],
[
"Hamstrings",
0.5
],
[
"Shoulders",
0.3
]
],
"cue": "Lie face down, lift the chest, arms and legs off the floor together, hold a second, lower with control.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "cobra",
"name": "Cobra",
"cat": "Back",
"lvl": 1,
"mus": [
[
"Lower back",
1.0
],
[
"Glutes",
0.4
],
[
"Abs",
0.2
]
],
"cue": "Lie face down with hands under the shoulders, press the chest up while the hips stay down, lower slowly.",
"mistake": "Shrugging the shoulders",
"fix": "Draw the shoulders down away from the ears",
"xray": false
},
{
"id": "swimmers",
"name": "Swimmers",
"cat": "Back",
"lvl": 1,
"mus": [
[
"Lower back",
1.0
],
[
"Glutes",
0.7
],
[
"Shoulders",
0.5
],
[
"Hamstrings",
0.4
]
],
"cue": "Lie face down with chest, arms and legs lifted, flutter opposite arm and leg up and down like swimming.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "slbridge",
"name": "Single-leg glute bridge",
"cat": "Glutes",
"lvl": 2,
"mus": [
[
"Glutes",
1.0
],
[
"Hamstrings",
0.8
],
[
"Lower back",
0.4
],
[
"Abs",
0.4
]
],
"cue": "One foot flat, the other leg straight, drive through the heel and lift the hips level.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "donkeykick",
"name": "Donkey kick",
"cat": "Glutes",
"lvl": 1,
"mus": [
[
"Glutes",
1.0
],
[
"Hamstrings",
0.6
],
[
"Abs",
0.4
]
],
"cue": "On hands and knees, keep the knee bent and press the foot up toward the ceiling, squeeze the glute, lower.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "standkick",
"name": "Standing glute kickback",
"cat": "Glutes",
"lvl": 1,
"mus": [
[
"Glutes",
1.0
],
[
"Hamstrings",
0.6
],
[
"Abs",
0.3
]
],
"cue": "Hands on hips, stand tall on one leg and press the other leg straight back, squeeze the glute, return without arching.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "bwgoodmorning",
"name": "Bodyweight good morning",
"cat": "Legs",
"lvl": 1,
"mus": [
[
"Hamstrings",
1.0
],
[
"Lower back",
0.85
],
[
"Glutes",
0.75
]
],
"cue": "Hands behind the head, soft knees, push the hips back until you feel the hamstrings, then stand tall.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "slcalf",
"name": "Single-leg calf raise",
"cat": "Legs",
"lvl": 2,
"mus": [
[
"Calves",
1.0
],
[
"Abs",
0.2
]
],
"cue": "Stand on one foot, hold a wall for balance if you need it, rise as high as you can, lower slowly.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "invrow",
"name": "Inverted row",
"cat": "Back",
"lvl": 2,
"mus": [
[
"Lats",
1.0
],
[
"Upper back",
0.8
],
[
"Biceps",
0.6
],
[
"Shoulders",
0.5
],
[
"Abs",
0.5
]
],
"cue": "Hang under a low bar with the body straight, pull your chest to the bar, lower until the arms are straight.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "pikepush",
"name": "Pike push-up",
"cat": "Upper body",
"lvl": 3,
"mus": [
[
"Shoulders",
1.0
],
[
"Triceps",
0.85
],
[
"Upper back",
0.5
],
[
"Chest",
0.4
],
[
"Abs",
0.3
]
],
"cue": "Hips high in an upside-down V, bend the elbows to lower the top of the head toward the floor, press back up.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "bearcrawl",
"name": "Bear crawl",
"cat": "Cardio",
"lvl": 2,
"mus": [
[
"Abs",
0.9
],
[
"Shoulders",
0.8
],
[
"Quads",
0.7
],
[
"Triceps",
0.4
],
[
"Glutes",
0.4
]
],
"cue": "On hands and toes with knees just off the floor, step one hand and the opposite foot together, then the other pair. Small steps forward, then back, hips level.",
"mistake": "",
"fix": "",
"xray": true
},
{
"id": "armcircles",
"name": "Arm circles",
"cat": "Upper body",
"lvl": 1,
"mus": [
[
"Shoulders",
1.0
],
[
"Upper back",
0.4
]
],
"cue": "Arms long, draw big slow circles forward, then switch direction. Keep the ribs down.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "jog",
"name": "Jog in place",
"cat": "Cardio",
"lvl": 1,
"mus": [
[
"Calves",
0.8
],
[
"Quads",
0.6
],
[
"Hamstrings",
0.5
],
[
"Abs",
0.3
]
],
"cue": "Light, quick steps, one foot then the other, landing on the balls of the feet. The arm swings with the opposite leg, shoulders relaxed.",
"mistake": "",
"fix": "",
"xray": false
},
{
"id": "march",
"name": "March in place",
"cat": "Cardio",
"lvl": 1,
"mus": [
[
"Quads",
0.7
],
[
"Abs",
0.5
],
[
"Calves",
0.4
],
[
"Glutes",
0.4
]
],
"cue": "Stand tall and lift one knee to about hip height, put it down, then lift the other. One foot always stays on the floor. Swing the opposite arm.",
"mistake": "Leaning back as the knee lifts",
"fix": "Stand tall and lift only as high as you can without leaning",
"xray": true
},
{
"id": "highknees",
"name": "High knees",
"cat": "Cardio",
"lvl": 2,
"mus": [
[
"Quads",
0.8
],
[
"Calves",
0.7
],
[
"Abs",
0.6
],
[
"Glutes",
0.5
]
],
"cue": "Run in place and drive one knee to hip height, then the other. Land softly on the balls of the feet and swing the opposite arm.",
"mistake": "Leaning back",
"fix": "Stay tall with your chest over your hips",
"xray": true
},
{
"id": "calfraise",
"name": "Calf raise",
"cat": "Legs",
"lvl": 1,
"mus": [
[
"Calves",
1
],
[
"Quads",
0.15
]
],
"cue": "Stand with your feet hip-width apart, rise as high as you can onto the balls of both feet, pause, then lower the heels slowly.",
"mistake": "Dropping fast",
"fix": "Take two seconds to lower the heels",
"xray": true
}
];
