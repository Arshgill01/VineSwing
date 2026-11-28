# One Hedge → Hedgerow: prototype findings

_Built by a prototype subagent. This file was written by the main thread from the subagent's report and its result files
(`results/crowd.md`, `results/living.md`, `results/headless.json`), because the subagent couldn't write `.md` files.
**Not played on a real phone.** Feel claims come from scripted touch runs in headless Chromium (390×844, DPR 2, touch) and
screenshots. (judgment) marks opinion._

**Files:**
- `index.html`: self-contained. It covers the race, the sapling planting with the "would have stopped" replay, the age colours, the result card, and a "tomorrow" view.
- `sim.js`: grid and roll rules, BFS solver.
- `crowd-sim.js`: one-day crowd-building experiment (`results/crowd.md`).
- `living-sim.js`: 150-day living-garden simulation (`results/living.md`).
- `headless.js`: Playwright touch test (`results/headless.json`, `shots/`).

The page implements Hedgerow (`overnight/writeups/hedgerow.md`), not the round 8–10 Garden Goal. The Goal meter isn't built.

## Q1. Is it readable and fun within 10 seconds at 390×844?
**Readable: yes.**
- Cells are 37 px; hedges, apples, trails and the age colours (fresh / 1 day / wilts tonight) read clearly; there's no scroll.
- 11 of 11 touch swipes registered, plus a rapid 4-swipe burst. The headless run solved the day at par (11).
- Hedge names on every hedge would be unreadable, so names appear only on a bonk ("muddy_shears's hedge · bonk #32") or a tap.
  **That bonk pop is the best moment** (judgment).

## Q2. Do crowd-built mazes stay good? Only with caps.
- **Uncapped:** par climbs with N (at N=30, devious averages 29 and load-bearing 19), and at N=100 the grid is about 75% hedges.
- **Capped (par ≤14, hedges ≤24, least-bonked weeded):** par stays 6–14 on 10/10 seeds at every N, and the planters' incentive
  barely matters.
- **Living garden over 150 days** (grow overnight, 3-day wilt, caps): par stays in band on **96–99% of days** for 3–100
  planters per day.

## Q3. Do days differ?
Yes: 141–149 distinct optimal routes in 150 days, and route overlap with the day before is 0.30–0.36. But the routes share a
zigzag up toward the top exit (judgment: vary the exit side per day).

## The most important finding: the "would have stopped K of N" preview is broken
| Planters/day | Preview "would have stopped" | Actually stopped next day | Correlation |
|---|---|---|---|
| 3 | 81% | 39% | 0.14 |
| 10 | 91% | 28% | −0.02 |
| 30 | 96% | 26% | 0.00 |
| 100 | 96% | 25% | 0.04 |

- Today's recorded runs funnel through a few corridors, so **42 of 117 cells "stop" every run**.
- In the headless run, 10 of 11 planters tied at the maximum, so the root order fell back to "first planted wins": the test sapling
  tied for the top score, came 11th of 12, and didn't root.
- **The preview flatters everyone and predicts nothing.**
- With many planters, most saplings never root (23% root at 30 planters a day, 7% at 100), so most players' act leaves no trace.

**Fix direction (main thread, judgment; untested):**
- Replace the replay number with a forward-looking, discriminating signal: show **tomorrow's solver route redrawn through
  your sapling**, plus the change to tomorrow's par against the Garden Goal (Briarwood).
- Root saplings by a fair rule (vote, or the best move toward the Goal) rather than planting order.
- Make "didn't root" still visible, e.g. as a seedling in the garden history.

## What I fudged
- Recorded runs are simulated racers, not humans.
- Usernames are generated.
- There's no Devvit, Redis concurrency or scheduler.
- Root order is a simple rule (8 root a night, best stoppers first, earlier planters win ties).

## Follow-up experiment (main thread, 2026-11-26): a forward preview fixes it
`preview-test.js` → `results/preview-test.md` (4 seeds × 16 days, 139–350 rooted saplings per row). For every sapling it records the
**backward** preview (today's recorded runs, as built) and a **forward** forecast: 24 simulated racers on *tomorrow's* garden as
it stands now (wilts applied, saplings planted so far, plus yours). It then compares both with the actual next-day stops.

| Planters choose by | Planters/day | Backward preview | Forward preview | Actual next day | corr(back, actual) | corr(fwd, actual) | Tied at top |
|---|---|---|---|---|---|---|---|
| backward | 3 | 80% | 28% | 26% | −0.19 | 0.85 | 75% |
| forward | 3 | 43% | 68% | 58% | −0.02 | 0.56 | 59% |
| backward | 10 | 83% | 27% | 26% | 0.04 | 0.75 | 56% |
| forward | 10 | 38% | 64% | 46% | 0.06 | 0.56 | 35% |
| backward | 30 | 99% | 27% | 26% | 0.03 | 0.72 | 58% |
| forward | 30 | 36% | 88% | 47% | 0.11 | 0.25 | 20% |

- **The forward forecast is honest at realistic traffic** (3–10 planters/day: corr 0.56–0.85). At 30 planters/day it overstates
  (88% vs 47%) because later saplings reroute; show it as live ("right now: 14 of 24") and let it update as others plant.
- **Choosing by the forward forecast nearly doubles real impact:** saplings actually stop 46–58% of next-day racers instead of 26%,
  and fewer planters tie at the top.
- Design change: the planting preview becomes "tomorrow's hedgehogs, as the garden stands now", drawn as tomorrow's
  route bending around your sapling, and roots go to the best forward forecasts.

## Page update to the champion design (main thread, 2026-11-26, no subagent)
`game.js` now matches **Briarwood v2**. `node build.js && node headless.js` passes at 390×844 with touch (11/11 swipes, no page errors
apart from the expected "vibrate before first tap" notice).
- The first frame reads "Day 34 · 7 grew overnight · Goal: par 11" and "Swipe: grab 3 apples, escape at the top." (`shots/1-first-frame.png`)
- Planting shows *tomorrow's* garden as it stands (wilted hedges gone, today's saplings as sprouts). While you drag, 24 simulated
  racers run on that garden with your sapling, and their routes are drawn. The HUD reads "tomorrow's par 10 → goal 11", and the tag
  "24 of 24 bonk it · tomorrow" (`shots/5-plant-preview.png`).
- The final card reads "Tomorrow's par: 10 · Garden Goal: 11 (still too easy)". The "tomorrow" view shows the goal verdict
  ("goal 11 too easy").
- Saplings now root by the forward forecast.

**New caveat (honest):**
- The auto-picked best cell is a chokepoint next to the exit, where the forecast saturates (24/24), and 3 other saplings tied with
  it. So "plant by the exit" could become a degenerate strategy.
- Untested mitigations: block saplings within 1–2 cells of the exit; score bonks only on the first half of routes; or let the
  Goal dominate root order (saplings that move par toward the Goal root first).

## Can a crowd hit an exact Garden Goal? (main thread, `goal-test.js` → `results/goal-test.md`)
6 seeds × 20 days, 102 goal days per row. The goal is an exact par from 8 to 13, different from the morning's plan. Planters are
cooperative (they move tomorrow's par toward the goal) or bonk-maximisers. Two night root orders are compared: bonks first, or
Goal first (greedy).

| Planters/day | Cooperative share | Root order | Goal hit exactly | Mean miss after night | Morning plan's miss | Within 2 of exit | Tied at top |
|---|---|---|---|---|---|---|---|
| 5 | 0 | bonks | 14% | 2.12 | 3.65 | 5% | 58% |
| 5 | 0 | goal | 37% | 1.27 | 3.79 | 7% | 64% |
| 5 | 0.5 | bonks | 28% | 1.54 | 3.26 | 5% | 52% |
| 5 | 0.5 | goal | 53% | 0.77 | 3.30 | 6% | 53% |
| 5 | 1 | goal | 69% | 0.46 | 3.13 | 7% | 39% |
| 15 | 0 | goal | 57% | 0.80 | 3.29 | 5% | 39% |
| 15 | 0.5 | bonks | 13% | 2.48 | 4.50 | 6% | 35% |
| 15 | 0.5 | goal | 62% | 0.86 | 3.58 | 5% | 35% |
| 15 | 1 | goal | 69% | 1.25 | 3.91 | 5% | 21% |

- **The Goal is reachable, if the night roots Goal-moving saplings first.** That gives exact hits on 53–69% of days when at least half
  the planters cooperate, 37–57% when none do, and misses of about one par step otherwise. That's the suspenseful "so close" reveal.
  With bonks-first order it's only 13–28%.
- **No exit pile-up:** 5–7% of saplings land within 2 cells of the exit, about the random rate. The page's 24/24 best cell was one
  chokepoint, not a pattern.
- **Ties are common (20–64%),** so "first planted wins" is a bad tie-break. Goal-first ordering resolves them meaningfully.
- **The page now roots Goal-first.** In the headless run the night grew par 10 → 11 and the "tomorrow" view reads "goal 11 ✓ hit".

## Dead ends (found by Arsh playing it, 2026-11-28)
- Today's page garden (day 34, par 11) has **24 of its 118 reachable states as dead ends**: places where no sequence of swipes can ever
  escape. The worst is the top-left pocket by the exit: you can reach it in 3 swipes with no apples, and once you're in it you can only
  cycle between (0,1), (1,1), (1,0), (0,3) and (0,12). The real route *finishes* through that same pocket, which is why it is tempting.
- The page gave no signal at all, so a player just looped forever. **Fixed:** when the solver says the state can't escape (`sol.dGoal < 0`),
  the hint turns red ("Dead end: no way out from here. Undo a swipe."), Undo turns green, and a low two-note sound plays. **Undo**
  (button, `z` or Backspace) takes back one swipe, including its swipe count and bonk.
- Across simulated living gardens (6 seeds × 17 days, 10 planters/day): dead ends on **29 of 102 days**, ~10% of reachable states on average,
  and reachable within 3 swipes on 17 days (`trapstat`, main thread, not committed as a script). So day 34 is a bad day but not a rare one.
- Design call [judgment]: keep dead ends (they're part of the puzzle) but always warn and always allow Undo. Optionally make the nightly
  rooting reject saplings that create a dead end within 3 swipes of the start.
- Full playthrough recording (trap → warning → undo → par-11 solve → planting → next morning, goal hit): `shots/playthrough.webm`.
