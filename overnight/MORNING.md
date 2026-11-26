# MORNING — brief for Arsh

_Updated 2026-11-26 after hill-climb round 10. The run stalled for ~16 h on a usage limit (16:45 UTC yesterday → 12:30
today), so this is late. Evidence: `overnight/CHAMPION.md` (every match) and `overnight/verdicts/` (every judge, verbatim)._

## 1. Recommendation

**Briarwood** (working name; the prototype page says Hedgerow). The subreddit tends one living garden maze. Each day everyone races a hedgehog through it (swipe, and it
rolls until it bonks a hedge) and plants one sapling toward one shared **Garden Goal** ("tomorrow's par: exactly 11").
While you drag your sapling, today's recorded runs replay against it ("would have stopped 14 of 22"). Saplings grow
overnight, hedges wilt after three days, and the next race post reveals whether the subreddit hit its goal. The first
screen says it all: "Day 34 · 18 hedges grew overnight · Goal: par 11" and "Swipe: grab 3 apples, escape."
Prototype: `prototypes/one-hedge/index.html` (core race and plant loop; see `FINDINGS.md` there). Crowd simulation: `prototypes/one-hedge/results/crowd.md`.

## 2. Why it wins (3 independent judges per match: Reddit staff, tired phone scroller, build-risk engineer; A/B swapped)

- **Delightful UX:** swipe-to-roll is "a tactile, one-swipe hook that would actually stop my scroll" (m7). The instant
  sapling replay gives a lone judge a payoff in the same session.
- **Polish:** a deterministic grid with BFS par and no physics to tune; it "survives the shortcuts a solo 12-day build forces" (m15).
  The crowd sim shows a par cap plus a hedge cap with wilting keeps 10/10 simulated days in a 6–14 par band.
- **Reddit-y:** every player's single act shapes what everyone plays tomorrow, and the Goal turns that into "one shared
  project the subreddit wins or misses together each day" (m18). That matches Reddit staff's own jam spec, "Players must feel
  others are there … Visible actions · Persistent traces · Shared state changes · No ghosts, no parallel play" (`research/07` §2).
- **Daily Content:** the community grows it, the scheduler grows and wilts it, and the generator backfills quiet days. No uploads in judging week.

## 3. Why it beats your old five and this round's field

- Its line (One Wall → One Hedge → Topiary → Hedgerow → Thornfield → Wildwood → Briarwood; each step beat the previous holder) beat **Spin Rumble,
  Echo Deep, Paper Plane Day, Stormcraft and Shepherd's Trial 3–0 each** (m8, m9).
- The Discord field this round is solo metaphor puzzles with community bolted on (Snip, Sunsnap, Gardly, Cubebound,
  Halve It). A paid starter kit and "AI one-shots a daily game" make the solo puzzle with streaks and a share grid a commodity
  (`research/07` §3, §6). Here the community *is* the level.

## 4. Runners-up

- **Physics Parliament:** a 20-second flick-shot game where redditors vote in one law of physics a night. It has the biggest
  "wait, what?" first ten seconds and lost to the garden line only 2–1. **Prototype:** 36% of law triples broken, and
  bank shots clear only 6–17% of the time under thumb noise; a curated 7-law set has 0 broken
  (`prototypes/physics-parliament/FINDINGS.md`). Pick it if surprise matters more to you than the build risk.
- **Pollen:** breed today's target flower from flowers other redditors grew. It won Reddit-y in every match, and lost
  on UX. **Prototype:** a halfway-blend rule is legible for the next cross, but optimal play often lowers the visible match
  count, and a live garden leaves breadcrumbs that collapse the difficulty (`prototypes/pollen/FINDINGS.md`). It's weaker in the hand than on paper.

## 5. Top three risks and how the 12-day build retires them (from the red teams on this line)

1. **"A familiar ice-slide puzzle" (45%, structural, raised in every red team; no pairwise judge ever penalised it).**
   Lead with the community, not the verb: the first frame reads "Day 34 · 18 hedges grew overnight · Goal: par 11",
   with names on hedges and a "bonk #42" pop. Commit to handmade art (Gardly and Cubebound are the visual neighbours). If this
   worries you more than it worried the judges, choose Physics Parliament.
2. **"The payoff is tomorrow, and the demo sub is quiet in judging week" (40%).** Recruit 20–30 real gardeners for the last 10
   days before Dec 8 (Discord feedback forum, r/Devvit Feedback Friday) so the garden has real history, goal verdicts and recorded
   runs. The instant replay works off those recorded runs, so a solo judge still gets a payoff today.
3. **"Uncalibrated crowd mazes and a thin build" (35%).** Use the caps the sim proved (par ≤14, ~24 hedges, wilting); reject
   saplings that seal an apple or the exit. Keep the Goal an exact par number, shown on the first screen (rounds 9–10: an exact number beat a dial).
   Cut the timelapse and history browser before cutting roll feel. Show one number at a time: in the race, today's par; while planting,
   only "tomorrow: par 12 → goal 11". The red team found par, Goal and tomorrow's par read as three different targets.

Build order [judgment]: days 1–3 grid, solver, roll feel and art; 4–6 planting, replay, nightly grow/wilt/goal scheduler, Redis
atomic placement; 7–8 race posts, flair, Journeys events; 9–12 playtesters, tuning, README, demo subreddit, review hazards.

## 6. Decisions only you can make

1. **Briarwood (community) or Physics Parliament (surprise).** The judges split exactly there, again and again.
2. **Can you recruit ~25 real gardeners for Nov 28–Dec 8?** The concept's Reddit-y edge depends on visible real people.
3. **Art:** who makes the garden and hedgehog look handmade (you, a bought pack, or a commissioned artist)?
4. **Your filter:** this is one tight loop with route-puzzle depth and swipe skill. Its "build" is a single placement, not a
   Spin Rumble-style parts combination. Is that enough intricacy for you?
