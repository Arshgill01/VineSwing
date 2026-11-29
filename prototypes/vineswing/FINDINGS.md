# Vineswing v2

Open `index.html`. It's one self-contained file and works offline on a phone or desktop.
- Controls: hold (touch, mouse or Space) to grab, let go to fly; R restarts.
- First launch runs a 20-second tutorial. Add `?notut` to skip it.

v1, the first full loop, is commit a6c7427. v2 is a redesign driven by three rating rounds: mine plus Neon's. The reviews are in `/home/deskline/work/RedditGame/research/10-*.md` and `11-*.md`.

## The swing (sim.js)

Deterministic at 120 Hz, using only `+ − × ÷ √`, so a server can replay any run and verify its time.

- **Reel in.** While you hold, the taut vine shortens at 95 px/s, down to a minimum of 96. Angular momentum is conserved, so a long hold whips you faster. The cost is that your release window narrows.
- **Release grading.** Grading uses your direction of travel when you let go:
  - **Perfect** is 10–35° up and forward: ×1.10 speed, a chime and +1 flow.
  - **Good** is −5–50°: ×1.05.
  - A **sloppy** release resets flow.

  Flow (0–5 pips) raises your top speed by 110 per pip. The fastest planner lines naturally chain Perfects, so the reward and the speed line agree.
- **Knot whip.** The vine wraps around knots Worms-rope style: the pivot jumps to the knot, the radius shrinks, and you get whipped around it, at most ×1.32 plus +1 flow. The whip pays out once per knot per hold, so swinging back and forth can't farm it. The vine unwraps when you swing back past straight. A well-placed knot cuts a planner lap from 5.4s to 3.0s, so the course's builder decides how much risk is on offer.
- **Curl.** Hold in mid-air with nothing in reach while you're past the top of your arc, and you curl into a ball: 1.65× gravity. Landing curled on a mushroom is a super bounce.
- **More pieces.** Snap twigs break after 0.55 s. Acorns give +1 flow and a short surge. Hook magnetism adds +40 px of range toward pods you're flying at.
- **Runs are raw input logs.** A run is the ticks where hold flipped. Bots use plans (`[hold, wait]` pairs) instead.

## The run (play.js)

- **Screen and HUD.** The run is full-bleed. The only HUD is the clock, the flow pips, and Trackmania-style split deltas (−0.12 / +0.30) at 25/50/75% against your best or your rival.
- **Camera.** It leads where you're going, zooms out with speed, and keeps the bramble hedge in view.
- **Release arc.** A dotted preview shows where you'd fly if you let go now. It turns gold inside the Perfect window.
- **Feel.**
  - The vine shoots out and wobbles; the hedgehog hangs by its paws or curls into a ball.
  - Hitstop on death, whips, super bounces and Perfect chains.
  - A pentatonic chime climbs with your flow, plus speed streaks, haptics, and birds or crickets.
- **Retry and finish.** Tap to retry instantly after a fall. At the finish, a Super Meat Boy swarm replays every failed attempt alongside the winning run, behind a three-block card: medal, time, and who you're chasing.
- **Ghosts.** At most three: who you're chasing, your best, and the builder. Tap anyone on a leaderboard to race their ghost instead.

## Look and UI

- **Skies.** Four skies (dawn, day, dusk, night), chosen by the builder. Each has parallax ridges, trees, motes or fireflies, and a forest canopy that every pod and knot hangs from.
- **Today.** One big hero shows today's course with the real crowd of runners swarming through it. Under it is a single Play button, then quiet lists.
- **Navigation.** Three tabs; your avatar opens You.
- **Post page.** A hero, then a segmented Leaderboard / Signs / Comments.

## Reddit layer

- **Course of the Day.** Every course is a post, and the daily course is picked from community courses. A builder's clear is the gold time, and that time is calibrated to the top ~12% of players.
- **Pass the Vine (relay).** Each part is a post holding the whole vine so far plus one redditor's segment.
  - Only people who clear a part can add the next one, and the earlier parts are locked in the editor.
  - Several people can extend the same part, so it branches like a reply thread.
  - Each part is signed in-world ("part 4 · u/sedge_robin33").
  - Overnight, a simulated redditor picks up your part and adds the next one.
- **Signs.** These are Dark-Souls-style tips planted at a spot from a phrase kit ("Trust the mushroom", "Wrap the knot"). Upvoted signs stand in everyone's run. On Reddit, each sign would be a comment.
- **Challenges ("hold my acorn").** A challenge is a verified run with a rule, posted as a comment:
  - the rules are no mushrooms, N grabs or fewer, N+ perfects, N+ knot whips, or all acorns;
  - "Take it" races that ghost under that rule;
  - beat the time and keep the rule, and your reply takes the crown in the thread.
- **Editor.**
  - Every piece is unlocked from day one; levels give hats only.
  - Four starter templates: Blank, Whip slingshot, Canopy climb, Mushroom bounce.
  - A sky picker, a reach ring, your test falls and route, and you must clear your own course to post it.

## What's simulated

Everyone else is simulated, but none of the runs are faked:
- **Generated content.** There are 50 generated courses, including 7 hand-made showcase courses and a 6-part relay. A planner bot solved each one before it was allowed in.
- **Simulated players.** Each course has 50–300 simulated players who retry with timing noise that shrinks over attempts.
- **Your posts.** They get played by bots using jittered copies of your clearing run.
- **Text.** Comments, sign texts and challenge rules come from templates keyed to what's actually on the course.

## Devvit port (designed, not built)

- **Posts.** The Course of the Day is a scheduled post. Each player course and relay part is a custom post carrying the course JSON.
- **Redis.**
  - `course:{id}`, `lb:{id}` (a zset), `log:{id}:{user}` (the best run's input log);
  - `signs:{id}` (sign id → x, text; votes come from the linked comment's score);
  - `chal:{id}`, `relay:{id}:kids`, `falls:{id}` (a histogram).
- **Verification.** The server re-simulates every submitted log, so leaderboards resist cheating. The same logs draw the ghosts.
- **Inline vs expanded.** Inline is the hero with the crowd preview plus Play, tap-only. The run and the editor open in expanded mode.

## Caveats

- **Feel is tuned by reasoning and bots, not by human hands.** The reel rate, the Perfect window, the whip strength and the curl gravity all need a human playtest.
- **The whip is very strong** on courses built around it. That's deliberate, but it could dominate.
- **Building on a phone** is still the open question.
