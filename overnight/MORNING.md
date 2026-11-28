# MORNING — brief for Arsh

> **Superseded 2026-11-28 by `overnight/REASSESSMENT.md`.** Correction: the 53–69% Goal hit rate below is mostly produced by the server's root order (57% even with zero cooperative planters), not by the community. Arsh's playtest and the new Discord posts also changed the recommendation.

_Updated 2026-11-26 after round 10, the final gauntlet (m21) and the prototype rejudge (m22). The run stalled for ~16 h on a usage limit (16:45 UTC yesterday → 12:30
today), so this is late. Evidence: `overnight/CHAMPION.md` (every match) and `overnight/verdicts/` (every judge, verbatim)._

## 1. Recommendation

**Briarwood** (working name; the prototype page says Hedgerow). The subreddit tends one living garden maze. Each day everyone races a hedgehog through it (swipe, and it
rolls until it bonks a hedge) and plants one sapling toward one shared **Garden Goal** ("tomorrow's par: exactly 11").
While you drag your sapling, tomorrow's route redraws around it ("right now, 14 of 24 test hedgehogs would bonk it tomorrow"). Saplings grow
overnight, hedges wilt after three days, and the next race post reveals whether the subreddit hit its goal. The first
screen says it all: "Day 34 · 18 hedges grew overnight · Goal: par 11" and "Swipe: grab 3 apples, escape."
Prototype: `prototypes/one-hedge/index.html` (open it in a phone browser). It covers the race, the Garden Goal on the first screen,
planting with the live forward forecast, the goal verdict and the "tomorrow" view, checked headlessly at 390×844 with touch. Findings and
simulations: `prototypes/one-hedge/FINDINGS.md`.

## 2. Why it wins (3 independent judges per match: Reddit staff, tired phone scroller, build-risk engineer; A/B swapped.
## m22 was judged inline after you asked me to stop using parallel subagents, so treat it as weaker evidence.)

- **Delightful UX:** swipe-to-roll is "a tactile, one-swipe hook that would actually stop my scroll" (m7). The live forecast gives a
  lone judge a payoff in the same session. The prototype page reads clearly at 390px, and 11/11 touch swipes registered.
- **Polish:** a deterministic grid with BFS par and no physics to tune; it "survives the shortcuts a solo 12-day build forces" (m15).
  Simulated over 150 days, caps plus wilting keep par in a 6–14 band on 96–99% of days.
- **Reddit-y:** every player's single act shapes what everyone plays tomorrow, and the Goal turns that into "one shared
  project the subreddit wins or misses together each day" (m18). That matches Reddit staff's own jam spec, "Players must feel
  others are there … Visible actions · Persistent traces · Shared state changes · No ghosts, no parallel play" (`research/07` §2).
- **Daily Content:** the community grows it, the scheduler grows and wilts it, and the generator backfills quiet days. No uploads in judging week.
  The Goal works in simulation: if the night roots goal-moving saplings first, the subreddit hits its exact par on 53–69% of days and
  misses by about one step otherwise, which is the suspenseful reveal (`prototypes/one-hedge/results/goal-test.md`).

## 3. Why it beats your old five and this round's field

- Its line (One Wall → One Hedge → Topiary → Hedgerow → Thornfield → Wildwood → Briarwood; each step beat the previous holder) beat **Spin Rumble,
  Echo Deep, Paper Plane Day, Stormcraft and Shepherd's Trial 3–0 each**. Briarwood itself, re-tested directly in the final
  gauntlet: **15 of 15 verdicts** (m21).
- The Discord field this round is solo metaphor puzzles with community bolted on (Snip, Sunsnap, Gardly, Cubebound,
  Halve It). A paid starter kit and "AI one-shots a daily game" make the solo puzzle with streaks and a share grid a commodity
  (`research/07` §3, §6). Here the community *is* the level.

## 4. Runners-up

- **Physics Parliament:** a 20-second flick-shot game where redditors vote in one law of physics a night. It had the biggest
  "wait, what?" first ten seconds and lost to the garden line only 2–1 on paper. **Prototype:** 36% of law triples broken, and
  bank shots clear only 6–17% of the time under thumb noise. The fix (a curated 7-law set, 0 broken) cuts Gravity Up, its
  surprise moment (`prototypes/physics-parliament/FINDINGS.md`). After that it lost the inline rejudge 3–0 (m22). Pick it only if
  you'd rather fight physics tuning than the familiar-verb risk.
- **Pollen:** breed today's target flower from flowers other redditors grew. It won Reddit-y in every match, and lost
  on UX. **Prototype:** a halfway-blend rule is legible for the next cross, but optimal play often lowers the visible match
  count, and a live garden leaves breadcrumbs that collapse the difficulty (`prototypes/pollen/FINDINGS.md`). It's weaker in the hand than on paper.

- **Night Garden (backup for risk 1 below):** the same structure, but you sneak a hedgehog past owls that redditors perched, one each,
  and the goal is a catch rate ("4 in 10 caught"). It won Reddit-y against Briarwood with all three personas but lost UX and Polish
  (round 11, inline). Pick it if the "familiar ice-slide" worry outweighs redoing the simulations (`overnight/writeups/night-garden.md`).

## 5. Top three risks and how the 12-day build retires them (from the red teams on this line)

1. **"A familiar ice-slide puzzle" (45%, structural, raised in every red team; no pairwise judge ever penalised it).**
   Lead with the community, not the verb: the first frame reads "Day 34 · 18 hedges grew overnight · Goal: par 11",
   with names on hedges and a "bonk #42" pop. Commit to handmade art (Gardly and Cubebound are the visual neighbours). If this
   worries you more than it worried the judges, choose Night Garden (same structure, fresher verb), not Physics Parliament.
2. **"The payoff is tomorrow, and the demo sub is quiet in judging week" (40%).** Recruit 20–30 real gardeners for the last 10
   days before Dec 8 (Discord feedback forum, r/Devvit Feedback Friday) so the garden has real history, goal verdicts and recorded
   runs. The live forecast
   (tomorrow's route through your sapling) works even in an empty sub, so a solo judge still gets a payoff today. Use 2–3 days
   of real playtest data to check the sim's racer model against humans (all forecast and Goal numbers so far are simulated). The prototype
   proved the original "would have stopped K of today's runs" replay was noise (80–99% vs 26% actual); don't build that.
3. **"Uncalibrated crowd mazes and a thin build" (35%).** Use the caps the sim proved (par ≤14, ~24 hedges, wilting); reject
   saplings that seal an apple or the exit. Root Goal-moving saplings first (it also breaks the frequent ties); the feared
   "plant by the exit" pile-up didn't happen in simulation (5–7% of saplings). Keep the Goal an exact par number, shown on the first screen (rounds 9–10: an exact number beat a dial).
   Cut the timelapse and history browser before cutting roll feel. Show one number at a time: in the race, today's par; while planting,
   only "tomorrow: par 12 → goal 11". The red team found par, Goal and tomorrow's par read as three different targets.

Build order [judgment]: days 1–3 grid, solver, roll feel and art; 4–6 planting, forward forecast, nightly grow/wilt/goal scheduler, Redis
atomic placement; 7–8 race posts, flair, Journeys events; 9–12 playtesters, tuning, README, demo subreddit, review hazards.

## 6. Decisions only you can make

1. **Briarwood (community) or Physics Parliament (surprise).** The judges split exactly there, again and again.
2. **Can you recruit ~25 real gardeners for Nov 28–Dec 8?** The concept's Reddit-y edge depends on visible real people.
3. **Art:** who makes the garden and hedgehog look handmade (you, a bought pack, or a commissioned artist)?
4. **Your filter:** this is one tight loop with route-puzzle depth and swipe skill. Its "build" is a single placement, not a
   Spin Rumble-style parts combination. Is that enough intricacy for you?
