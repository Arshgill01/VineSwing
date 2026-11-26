# Physics Parliament: prototype findings

_The prototype-builder subagent wrote these findings; the main thread saved them here because the subagent couldn't write `.md`
files. Not played on a real phone. "Feel" comes from scripted touch runs in headless Chromium (390×844, DPR 2, touch) and
screenshots in `shots/`. (judgment) marks opinion._

**Files:**
- `index.html`: self-contained, with a law picker. `?laws=up,wind,magnet&layout=3` presets the laws and the cabinet.
- `sim.js`: deterministic 1/120 s physics with 10 laws as parameter modifiers.
- `bot.js`: beam search (72 angles × 8 powers) plus random and noisy players.
- `analyze.js`: no laws, 10 singles and 120 triples × 8 seeded cabinets, written to `results/`.
- `shoot.js`: Playwright touch test (set `PW_PATH`).

**Verified in the page with touch:** the bot's plans replay to the same results as in Node (5/5 twice). The page fits 390×844 with
no scroll and no errors.

## Q1. Is it readable and fun in 10 seconds?
- **Readable: yes** (judgment). Gravity Up reads with no text (the trail curves up, the g-arrow points up). Wind and Moving Bulbs read
  clearly. Magnetic reads faintly. **Bouncy Glass and Splitting Ball are invisible until they act.**
- **Aiming:** the pull-back has plenty of resolution, but 94% of the bot's best no-law flicks are bank shots needing
  1–2° precision. With the bot's plan replayed under thumb noise (2°, 4% power), it **clears only 17% of the time with no laws and 6% across
  triples**. Clearing all five would feel like luck. The 20 s timer never binds.

## Q2. Do law combinations stay playable? (120 triples)
| Flag | Triples | Share |
|---|---|---|
| Broken-hard (bot clears <50% of cabinets) | 37 | 31% |
| Broken-trivial (random player median ≥4/5) | 6 | 5% |
| Knife-edge (noisy replay clears <10%) | 41 | 34% |
| Dull (plays like no laws) | 7 | 6% |
| OK | 29 | 24% |

- **Sticky Walls breaks all 36 of its triples.** **Gravity Up causes all 6 trivial ones** (the ceiling becomes a rolling floor).
- **A curated set (drop Sticky, Up and Heavy) leaves 7 laws and 35 triples with 0 broken**: 12 OK, 16 knife-edge (11 involve Bouncy), 7 dull.

## Q3. Does a law change strategy?
Yes for Up, Magnetic, Bouncy, Wind and Heavy. Examples:
- Up turns arcs into flat sweeps along the ceiling.
- Magnets make shooting straight at the floor correct.
- Bouncy stops "plough through a row".

Small, Moving and Split mostly change numbers, not routes.

## Concept problems that only showed once it was real
1. **The tabling gate tests the wrong combination:** a bill is checked against today's laws, but it plays with tomorrow's
   survivors on tomorrow's cabinet. It needs a nightly server-side bot check of the actual next triple.
2. **A law's magnitude matters more than its type.** Free player-drafted values will find the extremes, so values must be preset.
3. A scored run that clears 6–17% of the time under realistic noise feels like luck. Untested fixes: bigger bulbs, a longer preview,
   a 4th flick, scoring by bulbs only.
4. **The crowd-pleasing laws (Sticky, Up) are exactly the ones that break.**

## What I fudged
- The ball resets to the launcher each flick, and flights are capped at 2.5 s.
- The bot's search grid is coarse, so "unclearable" is a lower bound.
- The cabinet generator isn't checked for clearability.
- Votes, authors and ranks are fake. There's no bills or voting UI and no sound.
- Magnitudes were hand-tuned in about 3 passes, and **all results depend on them**.
