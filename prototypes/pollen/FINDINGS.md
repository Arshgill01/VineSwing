# Pollen: prototype findings

_The prototype-builder subagent wrote these findings, cut down here by the main thread (the subagent couldn't write `.md` files). Reduced
scope: a core loop, a community sim and a headless check. **Not played on a real phone**; feel claims are judgment from screenshots._

**Files:**
- `index.html`: self-contained.
- `sim.js`: genetics, BFS solver, simulated players, community-day sim. `node sim.js 30` writes `results/community.*`.
- `headless.js`: Playwright, 390×844, touch.
- `shots/`: screenshots.

**The rule:** 5 traits, each on a visible 5-step track (colour, petals, shape, eye, height). **The child lands halfway between you and the
donor on each track, leaning toward the donor.** There are no hidden genes. The headless run solved the day at par (3 crosses) with no errors.

## Q1. Is inheritance legible on the first cross? Yes for the next cross, no for planning.
- The preview sheet (pins for you and the donor, the child cell, the target cell) is readable at phone size. Predicting the next child is easy.
- But optimal play often goes *backwards* on the visible "n/5 match" count: in 27% of days every optimal first move leaves it the same or
  lower. A player who chases matches blooms within 6 crosses on 1% of days. A player who looks one cross ahead blooms on 0–7% of days
  with a fixed bed; one who looks two crosses ahead, 27–40%. **The rule is legible; the plan is not.**

## Q2. Community pool (30 days, 200 simulated players each)
| Variant | Par at player 1 → 200 | One-cross-ahead player blooms, player 1 → 200 |
|---|---|---|
| A. Whole live garden | 3.37 → 2.27 | 3% → 100% |
| B. Live garden; target needs ≥3 crosses | 3.33 → 3.00 | 7% → 100% (breadcrumbs; 445 optimal routes) |
| C. 16 most recent flowers | unsolvable on 21/30 days | — |
| D. Fixed daily bed of 16 sampled at day start | 3.53, steady | 0% → 7% |

**A garden that grows during the day conflicts with a fair daily puzzle:** earlier players leave a downhill trail. Only a frozen daily
bed (D) keeps choice meaningful, and then today's players only matter tomorrow.

## Q3. Do flowers look different enough?
Mostly. Colour, petal count, shape width and height read at grid size. The eye trait disappears on thin petals, and neighbouring steps blur
at ~90 px. The chips carry the information; the drawing sets the mood.

## Concept problems that only showed once it was real
1. A live garden breaks fairness; a frozen bed makes the community tomorrow's content, not today's.
2. Legible rule ≠ legible plan. The visible match counter misleads.
3. Hidden genes (needed for "who has the recessive white?" chatter) and legibility pull against each other. No rule found that gives both.

**Bearing on the champion (main thread's note):** Thornfield/Hedgerow already uses the "frozen daily bed" structure: saplings only
take effect at midnight, so the race garden is fixed all day and fair to every racer. The same lesson applies: don't let in-day
planting change the scored race.
