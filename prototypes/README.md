# Prototypes: Spin Rumble, Echo Deep, Paper Plane Day

Three bare, playable prototypes. Core loop only: plain shapes, no sound, no menus beyond the build or fold picker,
no tutorial, no Devvit. Each `index.html` is self-contained and works by touch on a phone.

| Prototype | Open | Source |
|---|---|---|
| Spin Rumble | `spin-rumble/index.html` | `sim.js` (deterministic physics), `game.js` (input and feel), `headless.js` + `skill.js` (tests), `results/` |
| Echo Deep | `echo-deep/index.html` | `cave.js` (generator, raycasts, 200 fake players), `game.js` |
| Paper Plane Day | `paper-plane-day/index.html` | `flight.js` (flight model), `game.js`, `analyze.js` + `analysis.json` |

`node prototypes/build.js` rebuilds each `index.html` from `index.src.html` plus its scripts.

Everything below comes from the code as written, the headless runs, and scripted play in a phone-sized
headless browser. **I have not played these with my thumbs on a phone.** Anything about feel is my judgment
from scripted runs and screenshots, and the prototypes exist so you can check it.

---

## 1. Spin Rumble

**How it plays:**
1. Pick tip, ring and core with the three buttons (4 × 4 × 4 = 64 builds).
2. Pull back anywhere and let go: the pull direction aims and its length sets power.
3. The rip meter shows spin quality. There's a sweet spot, and over-pulling slips the rip.
4. The champion (`u/gearhead_mo`, Ball / Defense / L·Outer, reign 14) idles in the bowl until you release, so *when* you let go matters.
5. During the clash, drag anywhere to lean your top. Leaning costs spin.
6. Hits get hit-stop, screen shake, sparks and a phone buzz.
7. Three bowls are the three "days": Classic (3 gaps), Ridgeback (a ridge ring, 2 wide gaps), Tilted Ice (slope toward one big gap, an icy half).

### Question: does skill decide the outcome?

**Win matrix:** all 64 builds against all 64, on all 3 bowls, 24 matches per ordered pair with randomised
"ordinary" launches for both sides (295,000 matches). Full matrices are in `results/matrix-<bowl>.csv`;
the summary is in `results/summary.json`.

| | Classic | Ridgeback | Tilted Ice |
|---|---|---|---|
| Best build's average win rate | 73% (Sharp/Defense/L·Outer) | 74% (Sharp/Defense/L·Outer) | 67% (Ball/Defense/R·Outer) |
| Median build | 50% | 49% | 51% |
| Worst build | 26% | 23% | 34% |
| Builds that beat **all** 63 others | none | none | none |
| Best counter to the #1 build | wins 50% | wins 67% | wins 62% |
| Matches ending in a knockout (rest are spin-outs) | 27% | 18% | 47% |
| Hardcoded champion's rank | 4 / 64 | 19 / 64 | 2 / 64 |

Average win rate by part (0.50 = neutral):

| | Classic | Ridgeback | Tilted Ice |
|---|---|---|---|
| Tips: sharp / flat / ball / rubber | .57 / .41 / .58 / .44 | .63 / .40 / .58 / .40 | **.45** / .48 / .57 / .50 |
| Rings: attack / defense / stamina / wobble | .50 / .51 / .52 / .47 | .49 / .46 / **.58** / .47 | .51 / .51 / .50 / .47 |
| Cores: outer / centre | .56 / .44 | .56 / .44 | .54 / .46 |

**Is any build dominant? No single build is unbeatable, but the balance isn't there yet.**
- The **first-pass** physics had a truly dominant build: Sharp / Defense / Outer won 86% on average and was #1 on all three bowls (`results/summary-pass1.json`).
- Two balance passes fixed the worst of it:
  - Sharp tips get shoved harder (low grip) and rubber tips resist knockback.
  - Centre cores steer better.
  - The stamina ring is lighter and loses its anti-decay edge.
- What's still wrong:
  - Sharp/Defense/Outer is still #1 on two of the three bowls.
  - **Outer cores beat centre cores 56–44 on every bowl.** Centre cores were meant to pay off through steering, which these random-launch matches don't use.
  - **Flat tips are weak everywhere (.40–.48).**
  - Left versus right spin is a mirror image, so the 64 builds are really about 32 distinct ones. Spin direction only matters relative to your opponent's (same-direction hits repel harder, opposite ones grind spin).
- The good news: **the bowl changes the order.** Sharp tips go from best (.63) on Ridgeback to worst (.45) on Tilted Ice, and the champion goes from #2 to #19 depending on the day. "The best top for today" is real.

**Good launch vs. bad launch, same matchup** (`results/skill.json`): 24 challenger builds against the champion's fixed launch, 1,500 launches each (15 aim angles × 10 pull lengths × 10 release moments), then each launch re-run with human error (±4° aim, ±6% pull, ±75 ms timing):

| | Average win rate vs. the champion |
|---|---|
| Random launch (no skill) | **11%** |
| Best launch, executed with human error | **89%** |
| Worst launch | **0%** |
| Matchups with no winning launch at all | 0 of 24 |
| Random launch + my simple steering bot | 11% (no change on average; −39 to +27 points per matchup) |

**My answer: skill decides the outcome, too much and in the wrong way.**
- The launch outweighs the build. Even the weakest builds have winning launches.
- For weak builds, *every* win is a knockout within about 3 seconds: you hit the champion through a gap on first contact. Those winning launches are 1.5–3% of the launch space, but they exist at most release times. Strong builds win mostly by out-spinning, from many launches.
- So there are two games in one: a forgiving stamina game for good builds, and a precise trick-shot game for bad ones.
- The real problem is determinism. The champion's launch is fixed, so **the winning shot against today's champion is the same for everyone**. Someone will post "release when it passes the left gap, aim at 1 o'clock" in the comments, and the day is solved.
- **Fix I'd test next:** randomise the champion's opening launch per attempt from a seed the server stores, still replayable and verifiable. Then a snipe means reading the live bowl, not memorising a solution.
- Steering clearly changes results (−39 to +27 points) but needs judgment: my naive bot hurt stamina builds by attacking when it should have held. Whether *human* steering is a skill here is exactly what you should feel when you play.

### Fifty people beat the champion in the same minute

The physics is deterministic, so every attempt can be checked by replaying it on the server. That makes this a bookkeeping problem, not a physics one.

1. Each champion has a version number (v17). The client fetches it with the post and fights that exact snapshot.
2. On a win, the client sends `{championVersion: 17, build, launch, release tick, steering inputs}`, a few hundred bytes.
3. The server re-simulates the fight (well under 1 ms of compute). If it really is a win, it does an atomic compare-and-set: "replace the champion only if it's still v17". Devvit's Redis supports `watch`/`multi`/`exec` for this.
4. **The first verified win takes the crown.** The other 49 are still recorded as *"also beat v17"*: they show on the post's tally and count on their personal record, so a win is never wasted. Each gets an immediate prompt: "u/x took the crown 3 s before you. Your top is ready: challenge v18."
5. To stop the crown churning every few seconds at peak traffic, set a minimum reign (e.g. the crown can't change more than once a minute, or a new champion must survive the first few challenges). Wins inside that window queue up and are checked against the new champion in order.

### What felt bad, what I fudged, what didn't survive contact

- **Felt bad (scripted play):**
  - Battles that end in spin-outs are slow and samey: two tops drifting while their meters drain. Knockouts are the exciting part, and they're only 18–47% of matches.
  - The pull distance for a good rip was too short for a thumb on the first build. I lengthened it, but it still needs tuning by hand.
- **Fudged:**
  - The champion doesn't steer. Only its build and launch are replayed. Replaying its recorded steering against a different opponent would look broken, so the challenger has the agency and the champion is a fixed launch. That's a design decision hiding inside the prototype.
  - The champion "idles" without losing spin until you release, so waiting isn't an exploit.
  - The physics is invented. It's tuned to produce variety, not realism.
- **Concept problems that only showed once it was real:**
  - The deterministic champion becomes a solvable puzzle (above).
  - The 64 builds are really about 32 because spin direction mirrors.
  - Balance needs many more passes than "pick three parts" suggests: my first pass produced a 86%-win build.
  - The steering skill can't be tested headlessly with a dumb bot.

---

## 2. Echo Deep

**How it plays:**
1. **Tap** to call. A sound wave sweeps out at 45 cells/s and lights the walls as it reaches them; your light fades to a faint memory over ~3 s.
2. **Hold and drag** to fly (the stick is relative to where your finger lands). Let go and the bat drifts downward.
3. A second finger also calls. Calls cost breath (the ring around the bat), so you can't spam them.
4. Touching a wall ends the run. Tap to dive again.
5. Toggle between **Unlit** (you're first) and **Half-mapped** (200 fake players flew earlier today). The half-mapped cave shows their charted walls faintly in teal, "charted by u/…" labels at chambers, and red × marks where some of them crashed.
6. One fixed cave (1,400 rows ≈ 700 m) with chambers, pillars and dead-end side branches. It's guaranteed passable top to bottom.

### Question: is it readable and fun in the first ten seconds, with no sound, in both cave states?

**My answer: readable in the unlit cave, mostly. In the half-mapped cave it's readable for the wrong reason: the map does the work.**
- **Unlit:**
  - The cave mouth is lit like daylight, so you see where to go.
  - Your first call shows a wall outline about 13 cells (~4 cm on a phone) in every direction, drawn as the wave reaches it. That timing is what makes "sound as sight" read without sound.
  - Fragments, not complete walls, come back. That's the intended tension and also the readability risk.
  - A new player who just holds "down" crashes after 5.4 s at 36 m. Ten seconds is enough to die once, understand why, and dive again.
  - Whether that loop is *fun* depends on feel I can't judge from screenshots: the flight inertia (I picked a 6.5/s response), call range, and breath rate.
- **Half-mapped:**
  - The concept's central problem is visible in the first second. The community map outlines the tunnel ahead, so you can fly without calling at all and the core idea switches off.
  - That's at only 44% coverage. **With 200 players calling at a normal rate, my first simulation charted 85% of the cave.** I had to cut the fake players' range and rate to get "half". Real traffic would light the upper cave within hours.
  - The crash marks pile up at the top (most players die early), which adds noise rather than information.

### What felt bad, what I fudged, what didn't survive contact

- **Felt bad (scripted play):**
  - Walls appear as square cells, which reads as "grid game" more than "cave".
  - Flying fast, you outrun your own knowledge in under a second. That's either tension or frustration, and you need to feel it to tell.
  - Your fading memory (blue) and the community map (teal) are too close in colour.
- **Fudged:**
  - Only one call type. The concept's "two of five calls" loadout isn't in, so this prototype doesn't test combination depth at all.
  - The 200 players are scripted paths, not recorded flights.
  - The cave is the same every run (one seed). Daily caves would be one seed per day.
- **Concept problems that only showed once it was real:**
  - **The collective map defeats the core mechanic** at realistic traffic, as predicted, but it's worse than I expected because coverage builds so fast.
  - Real fixes change the concept:
    1. Community light fades over a few hours.
    2. Community light shows only *hazards*, not walls.
    3. Cartographers' charted walls show only on the day's end-of-day map post, not in play.
  - The third one is the cleanest: you dive blind, and the map becomes the subreddit artifact. But then the community layer is a picture rather than a thing you play inside.
  - A deep run takes up to ~2 minutes for a good player, longer than the short-session ideal.

---

## 3. Paper Plane Day

**How it plays:**
1. Pick nose (sharp, blunt, weighted), wings (dart, glider, delta) and flaps (up, down): 8 folds, 18 planes.
2. Pull back anywhere and let go: the pull angle is the throw angle, and its length is the speed (4–15 m/s).
3. You throw from an 8.5 m rooftop toward a mailbox 32 m away. There's no input in flight.
4. The flight model is real 2D aerodynamics: lift and drag from angle of attack, a stall (sharp for glider wings, gentle for delta), and pitch stability set by the nose and flaps. Folds change the physics, not a stat.
5. 40 fake named planes lie around the mailbox (tap one to see who threw it and with which folds). You get a rank, and your last three throws stay as dashed ghost trails so you can compare folds.
6. Wind streaks show the wind. Three settings: **Calm**, **Gusty headwind**, **Tailwind + thermal** (a rising column at 14–20 m, sinking air past it).

### Question: do different fold combinations produce clearly different flights, and does the best combination change with the wind?

**Flights are clearly different.** With the same 20°, 10 m/s throw:
- In calm air, landing distance ranges from 13 m (sharp glider, flaps up: it stalls) to 37 m (sharp delta, flaps up).
- In the headwind, from −2 m (blown back over the thrower) to 19 m.
- Flaps up makes a nose-high, floaty, stall-prone flight; flaps down a flat, fast one. The ghost trails show it immediately.

**Does the best combination change with the wind?** For each wind and each of the 18 planes, I searched the best throw (15 angles × 11 speeds), averaged over release timing and human error (±3°, ±0.5 m/s). Full table in `analysis.json`:

| Wind | Best plane (average miss) | Spread across all 18 | Verdict |
|---|---|---|---|
| Calm | Blunt · Delta · up (0.59 m) | 0.59 – 4.5 m; top 5 within 0.15 m | weak: many planes tie |
| Gusty headwind | **Weighted · Dart · up (2.8 m)** | 2.8 – 25.6 m | **strong**: darts and weight win, gliders are hopeless |
| Tailwind + thermal | Blunt · Dart · down (0.78 m) | 0.78 – 2.0 m; top 5 within 0.15 m | weak |

**My answer: yes, but only when the wind is hostile.**
- Because you choose throw speed and angle freely, almost any plane can be thrown to land at a fixed target in kind weather. The fold barely matters for the score in calm or thermal air.
- Release timing is a real skill only in gusty wind: the same throw misses by 0.01 m or 4.5 m depending on the gust. In calm air the timing spread is 0.15 m, and only throw speed matters (+1 m/s → a 0.1 m miss becomes 1.8 m).
- **"Closest to a mailbox" is the wrong scoring rule for this concept.** To make the fold a real decision every day, the goal has to require flight shapes, not just distance:
  - targets the plane can only reach by riding the thermal,
  - an open window above roof height,
  - an obstacle to clear,
  - or scoring on time aloft as well as accuracy.

### What felt bad, what I fudged, what didn't survive contact

- **Felt bad (scripted play):**
  - In portrait, most of the screen is empty sky, and the plane is small during flight.
  - With no input in flight, there's 3–7 seconds of watching. It's pleasant, but you're a spectator.
  - In calm air most throws land within 1–2 m, so the 40 fake planes bunch into one pile and ranks feel arbitrary.
- **Fudged:**
  - The fake planes' landing spots are drawn from a spread around the target, not simulated throws.
  - Your landed planes are kept only for the session.
  - The thermal didn't end up favouring gliders as I'd planned. The thermal is at 17 m and the target at 32 m, so it acts as a disturbance rather than a route.
- **Concept problems that only showed once it was real:**
  - The scoring problem above is the big one.
  - The first version of glider wings stalled on any upward throw. One small tweak fixed most of it, but it's a sign the folds need careful tuning.
  - The landed-plane field is pretty, and it's still decoration: nothing you do touches anyone else, as the shortlist predicted.

---

## How to open them on your phone

**Easiest:** use the three private links in Claude's reply. They open in the Claude app or any phone browser
while you're signed in to claude.ai.

**From the repo:** each `index.html` is one self-contained file on branch `claude/keen-cray-ctmkso`.
- On a phone, GitHub shows the source rather than running it.
- Instead, download the file (GitHub → file → `…` → Download), then open it from your phone's Files app in Safari or Chrome.
- On a computer, double-click it and use the browser's device mode at phone width.
