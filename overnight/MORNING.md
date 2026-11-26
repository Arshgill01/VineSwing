# MORNING — brief for Arsh

_Updated 2026-11-26, after hill-climb round 6 (round 6 produced no new champion). (The run stalled for ~16 h on a usage limit from 16:45 UTC
yesterday, so this is later than 09:00 IST. Sorry.) Evidence: `overnight/CHAMPION.md`, `overnight/verdicts/`._

## 1. Recommendation

**Hedgerow.** The subreddit keeps one living garden maze. Each day everyone races a hedgehog through it (swipe, and it
rolls until it bonks a hedge) and plants one sapling. While you drag your sapling, today's real recorded runs replay
against it ("would have stopped 14 of 22 hedgehogs"). Saplings grow overnight and hedges wilt after three days, so the
maze is new every morning and built entirely by the community.
Prototype: `prototypes/one-hedge/` (see that folder's `FINDINGS.md` for status; the crowd simulation is done).

## 2. Why it wins (pairwise judges: staff, phone scroller, engineer; A/B order swapped)

- **Delightful UX:** swipe-to-roll is "a tactile, one-swipe hook that would actually stop my scroll" (m7). The instant
  sapling replay gives a solo judge a payoff in the same session, which every earlier version lacked (red team, m12).
- **Polish:** a deterministic grid with BFS par and nothing physical to tune. "Survives the shortcuts a solo 12-day build
  forces" (m15). The crowd sim shows par caps plus wilting keep every simulated day in a 6–14 par band.
- **Reddit-y:** every player's single act shapes what everyone plays tomorrow, with named hedges, bonk counts, a crowned
  hedge and a day-by-day garden history. That is Reddit staff's own spec: "Players must feel others are there … Visible
  actions · Persistent traces · Shared state changes · No ghosts, no parallel play" (`research/07` §2).
- **Daily Content:** the community grows it, the scheduler grows and wilts it, and the generator backfills quiet days. No upload
  needed during judging week.

## 3. Why it beats your old five and this round's field

- Its line (One Hedge → Topiary → Hedgerow, each winning 3–0 over the last) beat **Spin Rumble, Echo Deep, Paper Plane Day,
  Stormcraft and Shepherd's Trial 3–0 each** (m8/m9).
- This round's Discord field is solo metaphor puzzles with community bolted on (Snip, Sunsnap, Gardly, Cubebound,
  Halve It), and a paid starter kit is turning "daily puzzle + percentile + streak + share grid" into a commodity
  (`research/07` §3, §6). In Hedgerow the community *is* the level.

## 4. Runners-up

- **Physics Parliament:** a 20-second flick-shot game where redditors write the laws of physics, and one passes each
  night. It wins UX against almost everything ("falling upwards is a bigger 'wait, what?'") and lost to Hedgerow only 2–1.
  **But its prototype found 45 of 120 law triples broken and 27 unclearable**, so it only works with a small,
  pre-tested law set (no free drafting). Pick it if you want the more surprising first 10 seconds and accept the
  physics-tuning risk.
- **Pollen:** breed today's target flower from flowers other redditors grew. It won Reddit-y in every match it played,
  and lost on UX (genetics must read on the first cross) and Polish. Pick it if you'd rather build something gentler and
  more art-led, and the prototype shows inheritance is legible.

## 5. Top risks and how the 12-day build retires them

From the red team on Hedgerow (`verdicts/redteam-hedgerow.md`), each one a Dec 17 post-mortem with a probability:

1. **"A familiar ice-slide puzzle with a hedgehog on it" (45%, structural).** This has come up in every red team on this
   line, though no pairwise judge has voted it down. *Mitigation, not a cure:* make the first frame about the
   community, not the verb: "Day 34 · 18 hedges grew overnight", names on hedges, the "bonk #42" pop on a named hedge.
   Commit to a handmade art direction, not generic tiles (Gardly and Cubebound are the visual neighbours). If this risk
   worries you more than it worries the judges, it's the reason to pick Physics Parliament.
2. **"The living garden barely shows in a <200-member sub during judging week" (35%).** *Retire it:* recruit 20–30 real
   gardeners (Discord feedback forum, r/Devvit Feedback Friday) for the last 10 days before Dec 8 so the garden has real
   history, crowned hedges and recorded runs. The instant "would have stopped K of N" replay works off those recorded
   runs, so a solo judge still gets a payoff. Generator saplings backfill quiet days.
3. **"Planting is a cluttered dashboard, and griefing pays" (30%).** *Retire it:* the crowd sim shows par ≤14 plus a
   ~24-hedge cap with wilting keeps 10/10 simulated days in a 6–14 par band (`prototypes/one-hedge/results/crowd.md`).
   Reject saplings that seal an apple or the exit, use big snap-to-cell touch targets, and show one number while
   dragging. An optional daily "Gardener's Brief" bonus can add a second puzzle; round 6 showed it must not be a gate.

Build order for 12 days [judgment]: days 1–3 grid, solver, roll feel and art direction; days 4–6 planting, replay, nightly
grow/wilt scheduler, Redis atomic placement; days 7–8 race posts, timelapse, flair, Journeys events; days 9–12
playtesters, tuning, Devvit review hazards (new-sub auto-bans), README and demo subreddit.

## 6. Decisions only you can make

1. **Hedgerow, or Physics Parliament for more surprise.** The judges split on whether delight or community matters more.
2. **Recruiting real planters before Dec 8.** Hedgerow's payoff depends on a few dozen real people having planted and
   raced. Can you get 20–30 playtesters through the Discord feedback forum in week 2?
3. **Art direction.** The red teams' repeated "vibecoded" warning: who draws the garden and hedgehog (you, a bought
   asset pack, or a commissioned artist)?
4. **Your taste filter.** Hedgerow is one tight loop with depth from routes (combinations) and swiping skill, so it is
   within your filter. Its build act is a single placement, not a combination build like Spin Rumble's parts.
