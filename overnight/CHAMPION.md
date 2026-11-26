# CHAMPION

## Standing (after Phase 3, 2026-11-25 16:28 UTC)

**No clean champion yet.** The first bracket produced a cycle:

| Match | Result | Votes | Verdict file |
|---|---|---|---|
| m1 gauntlet | House Rules > Pinstack · One Wall > Warden · Pollen > Grove · **Mobile > Forgery** | 3–0 · 3–0 · 3–0 · 2–1 | `verdicts/m1-gauntlet.md` |
| m2 semis | House Rules > Mobile · One Wall > Pollen | 3–0 · 3–0 | `verdicts/m2-semis.md` |
| m3 final | **House Rules > One Wall** | 2–1 (J1 dissent: "One Wall turns each player's single action into a credited, visible piece of tomorrow's game") | `verdicts/m3-final.md` |
| m4 old five | House Rules > Spin Rumble, Echo Deep, Paper Plane (3–0 each), > Shepherd's Trial (2–1); **Stormcraft > House Rules (2–1)** | | `verdicts/m4-oldfive.md` |
| red team | House Rules: "looks like generic space dodge-and-collect" 40% · "ghost poll" 35% · "illegible stacked laws" 30% | | `verdicts/redteam-house-rules.md` |

**Provisional holder: Stormcraft** (old shortlist #4), by head-to-head win over the bracket winner. It hasn't
faced One Wall or Pollen. Arsh rejected it as a direction, so it holds the crown only until a new concept beats it
under the procedure.

**What the judges consistently reward (from 21 verdicts):**
- Player-made content that other players play, credited and posted (Stormcraft and One Wall won Reddit-y every time).
- A snappy, instantly readable first 10 s (short runs, instant retry). Fiddly phone interactions lose UX (finger-tracing, small spot-the-difference).
- A shared state that changes overnight ("what passed tonight?"). House Rules won Daily Content every time.
- Scope that can't break during the no-update judging week (combinatorial laws and art volume lose Polish).

## Challenger log

### Round 1 (Phase 5): Physics Parliament (House Rules + Stormcraft's survive-to-publish + One Wall's light authoring)
| Match | Result | Votes |
|---|---|---|
| m5 crown vs Stormcraft (holder) | **Physics Parliament** | 3–0 |
| m6 check | PP > House Rules 3–0 · PP > Pollen 2–1 · **One Wall > PP 3–0** | |
Every judge: One Wall's "every player's single action changes what everyone plays tomorrow" beats PP on Reddit-y,
Daily Content and Polish, while PP wins UX ("flick-and-shatter is fun the moment I touch it"). One Wall's weak spot is
its finger-traced run. → The crown passes to One Wall (beat the new holder 3–0).

### Round 2: One Hedge (One Wall's structure + a snappy swipe-to-roll run)
| Match | Result | Votes |
|---|---|---|
| m7 crown vs One Wall (holder) | **One Hedge** | 3–0 |
| m8 check | One Hedge > Physics Parliament 2–1 (J2 dissent: PP's flick is the more delightful first 10 s) · > House Rules 3–0 · > Stormcraft 3–0 | |
| m9 gauntlet | One Hedge > Spin Rumble, Echo Deep, Paper Plane, Shepherd's Trial, Pollen, all 3–0 | |
| red team | R1 "reads as an ice-slide maze plus bolt-ons" 45% (structural) · R2 "the payoff is a day late and the judge never sees it" 40% (fixable) · R3 "cluttered, adversarial mazes" 35% (partly fixable) | `verdicts/redteam-one-hedge.md` |

**Current champion: One Hedge**, 23–1 across matches 7–9. It beat all five old concepts 3–0. **It has not passed the red team**
(R1 at 45% has no retirement plan), so per RUBRIC §4 it goes back for a mutation: score planters by how many racers'
routes actually stop on their hedge ("load-bearing"), and pay that off in the same session.

### Round 3: Lilypad (frog leaps to the nearest pad; cooperative pads; instant best-route replay)
| m10 crown vs One Hedge | **One Hedge holds** | 3–0 |
|---|---|---|
Lilypad won Reddit-y with 2 of 3 judges ("warm, collective-joy traces") but lost UX and Polish: "nearest pad in that
direction" is hard to predict. Lesson: keep the roll verb and graft the positive, immediate payoff onto it. No new champion.

### Round 4: Topiary (One Hedge + worn-lawn traces + instant load-bearing replay + pruning at 40 hedges)
| Match | Result | Votes |
|---|---|---|
| m11 crown vs One Hedge | **Topiary** | 3–0 (won UX, Reddit-y, Daily for all three judges) |
| m12 check | Topiary > Pollen 3–0 · > Stormcraft 3–0 · **Physics Parliament > Topiary 2–1** (both PP votes via the UX tie-break: "falling upwards is a bigger 'wait, what?'") | |
| red team | R1 "payoff a day late, low traffic during judging" 45% (fixable: race and plant in one garden, replay today's runs) · R2 "seen before: ice-slide plus bolt-ons" 35% (structural) · R3 "untuned crowd mazes, two verbs overload" 30% (fixable) | `verdicts/redteam-topiary.md` |

### Round 5: Hedgerow (one living garden: race and plant in the same garden; real recorded runs replay against your sapling; saplings grow overnight; hedges wilt after 3 days)
Three-way round robin, all separate crown calls (rerun after the stall):
| Match | Result | Votes |
|---|---|---|
| m13 Topiary vs Physics Parliament | **Topiary** | 2–1 (J2 dissent: PP wins UX, Reddit-y, Daily) |
| m14 Topiary vs Hedgerow | **Hedgerow** | 3–0 |
| m15 Physics Parliament vs Hedgerow | **Hedgerow** | 2–1 (J1 dissent: "PP's community-written law changes how you play in the very first flick") |

**Champion: Hedgerow.** Lineage: One Wall → One Hedge → Topiary → Hedgerow, each beating its predecessor 3–0, and the
line has beaten every old-five concept 3–0 (via One Hedge, m8/m9). Red team on Hedgerow: see below.

### Prototype evidence (Phase 4, partial; see `prototypes/*/`)
- **One Hedge / Hedgerow crowd sim** (`prototypes/one-hedge/results/crowd.md`, 10 seeds, N = 10/30/100 planters).
  Uncapped crowds wreck the maze under any incentive (N=30: devious par 29, load-bearing par 19; 0–2/10 days in the
  6–14 band). **Par cap ≤14 plus a 24-hedge cap with weeding (≈ Hedgerow's wilting) keeps 10/10 days in band** at
  N=30 and N=100 with 21% density. 72–92% of planters' hedges change par by 0, so "+N swipes" feedback is usually dead
  and the "would have stopped K of N" replay is the right feedback. Days differ (route Jaccard 0.17–0.28). Usually there
  is only one optimal route. This supports Hedgerow's design over One Hedge/Topiary.
- **Physics Parliament law triples** (`prototypes/physics-parliament/results/triples.csv`, 120 triples × 8 layouts, bot
  search): 45 broken, 41 knife-edge, 14 dull, 31 OK; 27 can't be cleared on any layout. **Worse in the hand than on
  paper:** the judges' Polish worry is real. PP needs a small curated law set, not player drafting.

### Red team on Hedgerow (`verdicts/redteam-hedgerow.md`)
R1 "reads as a familiar ice-slide puzzle next to Cubebound and Gardly" 45% (structural) · R2 "the living garden barely
shows in a <200-member sub during judging week" 35% (partly structural) · R3 "planting is a cluttered dashboard; the
'would have stopped' score rewards walling the exit" 30% (fixable). Its top change: make planting a scored
mini-puzzle (a daily Gardener's Brief).
**Note:** R1 (the familiar verb) has come up at 35–45% in all four red teams on this line (One Hedge, Topiary, Hedgerow),
yet no pairwise judge, including the staff persona, has ever voted it down for it. I mark it as an open, structural
risk that is mitigated by identity (see MORNING §5), not retired.

### Round 6: Bramblewood (Hedgerow + a mandatory daily Gardener's Brief for planting)
| m16 crown vs Hedgerow | **Hedgerow holds** | 3–0 (Bramblewood won only Daily Content) |
|---|---|---|
Judges: a brief that rejects your sapling adds a fail state to the friendliest act. "Make the brief an optional bonus"
(J3). Confound: my trim also dropped the crowned hedge and the garden history from the challenger. **No new champion**
(rounds without a new champion: 1).

### Round 7: Greenhaven (Hedgerow + an *optional* Gardener's Brief bonus; crowned hedge and history kept)
| m17 crown vs Hedgerow | **Hedgerow holds** | 3–0 (Greenhaven won Daily Content with all three judges, Reddit-y with one) |
|---|---|---|
Even optional, the brief reads as extra complexity and build risk. J1's suggestion: "make the brief one shared goal for the
whole subreddit, resolved in the next day's race post". **No new champion (count 2).** Hedgerow looks like a local
optimum on this line; if round 8 doesn't beat it, broaden (RUBRIC Phase 5 rule).

### Round 8: Thornfield (Hedgerow + one shared daily **Garden Goal**, e.g. "tomorrow's par: exactly 11", verdict revealed in the next race post)
| m18 crown vs Hedgerow | **Thornfield** | 2–1 (all three judges gave it Reddit-y and Daily; J2 dissent on the UX tie-break: "a collective par target that needs explaining") |
|---|---|---|
J1: "one cheap, high-leverage system … gives planting a reason and the subreddit a shared stake, at almost no extra build
risk." J2's flip: show the goal as a visual "too easy / just right / too hard" dial, not a number.

**CHAMPION: Thornfield.** Lineage: One Wall → One Hedge → Topiary → Hedgerow → Thornfield.

### Red team on Thornfield (`verdicts/redteam-thornfield.md`)
R1 "seen before: ice-slide plus collective shared world" 45% · R2 "the payoff is tomorrow; a frozen demo sub" 40% ·
R3 "uncalibrated crowd mazes, a thinly spread build" 35%. Its fix (planting as a trapping contest) reverses what
judges just rewarded (cooperation), so I didn't adopt it. **R1 and R2 have recurred in all five red teams on this line.** They
are the structural cost of this direction. See MORNING §5 for mitigations; they're not retired.

### Phase 4 status
- `prototypes/physics-parliament/`: done, `index.html` plus `FINDINGS.md` (36% of triples broken; a curated set of 7 laws has 0
  broken; aiming clears only 6–17% under thumb noise, so it feels like luck).
- `prototypes/one-hedge/`: crowd sim done (`results/crowd.md`), Hedgerow page in progress.
- `prototypes/pollen/`: reduced scope, in progress.
- `prototypes/pollen/`: done (`FINDINGS.md`). The halfway-blend genetics is legible for one cross but not for planning; a live garden
  collapses difficulty and only a frozen daily bed is fair. **Worse in the hand than on paper.** Pollen stays a distant third.

### Round 9: Wildwood (Thornfield, with the Goal as a visual "too easy / just right / too hard" dial plus an explicit first-screen objective)
| m19 crown vs Thornfield | **Wildwood** | 3–0, every judge via the UX tie-break (Thornfield kept Reddit-y and Daily with all three) |
|---|---|---|
The judges credited the first-screen line ("Swipe: grab 3 apples, escape" plus the visible goal), not the dial. The exact par
"gives livelier comments and more suspense in each day's reveal".

### Round 10: Briarwood (Thornfield's exact-par Garden Goal + Wildwood's first-screen objective and goal)
| m20 crown vs Wildwood | **Briarwood** | 3–0 (won Reddit-y and Daily with all three; UX split) |
|---|---|---|

**CHAMPION: Briarwood.** Lineage: One Wall → One Hedge → Topiary → Hedgerow → Thornfield → Wildwood → Briarwood. Each step
beat the holder; 7 consecutive crown matches won by the challenger or held 3–0/2–1 as logged.

### Red team on Briarwood (`verdicts/redteam-briarwood.md`)
R1 "the judge never sees the overnight hook; an ice-slide in a crowded genre" 45% · R2 "too much scope for 12 days; par, Garden Goal
and tomorrow's par read as three targets; the planting screen is cluttered" 35% · R3 "the crowded shared-world family; a shared par
target feels abstract" 30%. Its fix (drop the Goal and score gardeners on bonks) reverses round 8's judge verdict, so it's recorded as
dissent, not adopted. **R2 is new and actionable:** one number on screen at a time, and a scope cut list (MORNING §5).

### Final gauntlet m21 (independent judges): Briarwood vs the old five
Briarwood beat Spin Rumble, Echo Deep, Paper Plane Day, Stormcraft and Shepherd's Trial, **3–0 each (15/15)**. It lost the UX
criterion 3 times (to Spin Rumble, Echo Deep and Shepherd's Trial, J1); Stormcraft was the closest on Reddit-y.

### Prototype feedback (RUBRIC §5)
- The Hedgerow prototype showed the "would have stopped K of today's N" replay is noise (80–99% forecast vs 26% actual, corr ≈ 0).
  A main-thread experiment (`prototypes/one-hedge/preview-test.js`) showed a **forward** forecast (simulated racers on tomorrow's
  garden as it stands) is honest at 3–10 planters/day (corr 0.56–0.85), and choosing by it nearly doubles real next-day stops
  (46–58% vs 26%). → `writeups/briarwood-v2.md`.
- Physics Parliament's prototype forced a curated law set, which removes Gravity Up (its "wait, what?") → `writeups/physics-parliament-v2.md`.

### m22 rejudge, INLINE (main thread; weaker evidence, see RUBRIC §7): Briarwood v2 vs Physics Parliament v2
**Briarwood v2, 3–0.** Physics Parliament kept Daily Content in 2 of 3. `verdicts/m22-rejudge-INLINE.md`.

**CHAMPION: Briarwood (v2: forward forecast in planting).**

### Post-prototype checks on Briarwood v2 (main thread)
- `goal-test.js`: Goal-first rooting → exact goal hit on 53–69% of days (≥half cooperative), and no exit pile-up. The page updated to match.
- Inline red team (`verdicts/redteam-briarwood-v2-INLINE.md`): seen-before 40% (structural), bot-made goal verdicts in a quiet demo
  sub 35% (needs recruited people), too many nouns 30%, simulated ≠ human racers 25%. Risks 1 and 2 are accepted, mitigated and handed to
  Arsh (MORNING §5–6).

**FINAL STANDING (2026-11-26): Briarwood v2.** Runners-up: Physics Parliament (lost ground after prototyping) and Pollen.

### Round 11 (broadening, INLINE): Night Garden (stealth past community-perched owls; catch-rate goal)
| m23 vs Briarwood v2 | **Briarwood v2 holds** | 3–0 inline (Night Garden won Reddit-y 3/3 and Daily 2/3; it lost UX and Polish) |
|---|---|---|
Night Garden is the strongest answer to the familiar-verb risk and is the backup if Arsh rates that risk above build risk.
