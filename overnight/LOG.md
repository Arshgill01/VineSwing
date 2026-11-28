# Overnight LOG — append-only

Times are UTC. The last entry always names the exact next step.

## 2026-11-25 16:02 — start
- Read `research/00`, `02`–`06` and `prototypes/README.md`.
- Branch `overnight/idea-hunt`, worktree `/home/deskline/.t3/worktrees/RedditGame/overnight-idea-hunt`.
- Discord export is still copying (no `_index.json` yet; 224 forum files so far).

## 2026-11-25 16:08 — rubric and judge kit written (before any scoring)
- `overnight/RUBRIC.md`: gates G1–G6, three-judge pairwise procedure with A/B swap, red team, prototype feedback.
- `overnight/judge-kit/`: `brief.md` (verbatim official text, my analysis stripped out), `staff.md` (verbatim staff
  quotes only), `personas.md`, `TEMPLATE.md` (≤420-word write-up with a mandatory weakest point).
- **Next:** wait for `ideas-and-feedback/_index.json`, then start Phase 1 (`research/07-discord-landscape.md`).

## 2026-11-25 16:15 — Phase 1 written (`research/07-discord-landscape.md`)
- The forum (344 posts) is complete; announcements and the archived channels are read. `general.json` and `office-hours-chat.json`
  are still copying.
- The catalogue subagent was stopped by a session restart and couldn't be resumed. Its partial notes (200 rows)
  covered every post up to Oct 31, so I built the appendix from them.
- **Key new evidence:** Reddit staff's ScoreSpace jam spec (Aug 2026): "Players must feel others are there, even
  asynchronously … Visible actions · Persistent traces · Shared state changes · No ghosts, no parallel play".
- Saturation: solo daily puzzles with a physical metaphor are the mainstream this round (Snip, Sunsnap, Gardly, Cubebound,
  Halve It). "Your output becomes a puzzle" and "everyone's play merges into one print" bolt-ons have already
  appeared. Shared-world one-object games were crowded in Hook, and none of them placed.
- RUBRIC revision: `judge-kit/staff.md` gains a Discord section (the jam spec and the funds quote). Reason: these are
  verbatim Reddit staff statements; RUBRIC §7 was updated to match.
- **Next:** Phase 2, writing `overnight/concepts.md` (≥40 concepts, diverse axes, gates with recorded reasons).

## 2026-11-25 16:28 — Phases 2–3 done: 44 concepts, 8 survivors, bracket, gauntlet, red team
- `overnight/concepts.md`: 44 concepts across 6 axes. 36 cut with recorded gate reasons; 8 pass.
- Write-ups in `overnight/writeups/` (template, ≤420 words). Note: the four bottom seeds' write-ups are shorter
  (200–320 words). Mobile still beat Forgery with the shorter write-up, so length bias isn't dominant.
- Judge packets: `judge-kit/make_packets.py` (A/B swap per RUBRIC §3); verdicts are saved verbatim in `overnight/verdicts/`.
- Result: a cycle (Stormcraft > House Rules > One Wall). See `CHAMPION.md`. House Rules also failed the red team
  (two reasons ≥35%).
- **Next:** Phase 5 round 1. Write a challenger combining House Rules' daily intrigue + Stormcraft's survive-to-publish
  UGC + One Wall's light authoring, fixing the red-team issues (distinct non-space core, capped law slots,
  test-drive). Judge it against Stormcraft (crown match), and batch it against House Rules, One Wall and Pollen.

## 2026-11-25 16:35 — Rounds 1–2 done; One Hedge is champion (red team open)
- Round 1: Physics Parliament (combination). It beat Stormcraft 3–0 but lost to One Wall 3–0. The crown passed to One Wall.
- Round 2: One Hedge (One Wall + swipe-to-roll run). It beat One Wall 3–0, PP 2–1, HR 3–0, Stormcraft 3–0, and all of
  Spin Rumble, Echo Deep, Paper Plane, Shepherd's Trial and Pollen 3–0.
- Red team on One Hedge: R1 45% (ice-slide plus bolt-ons, structural), R2 40%, R3 35%. Mutation needed before it is final.
- Tooling: `judge-kit/tally.py` tallies a match from its manifest; `save.sh` copies verdicts into `verdicts/`.
- Interim MORNING.md written.
- **Next:** (a) launch three background prototype builders: one-hedge, physics-parliament, pollen. (b) Round 3:
  a load-bearing / same-session-payoff mutation of One Hedge, judged against One Hedge.

## 2026-11-26 12:35 — resumed after a ~16 h stall (usage limit)
- Done before the stall but not logged: round 3 (Lilypad vs One Hedge: One Hedge 3–0), round 4 (Topiary, i.e. One Hedge v2
  with worn-lawn traces, an instant load-bearing replay and pruning: beat One Hedge 3–0, then in a check beat Pollen and
  Stormcraft 3–0 but **lost to Physics Parliament 2–1**), and the red team on Topiary. Verdicts are in `overnight/verdicts/`.
- Lost in the stall: the round 5 round robin (Topiary / Physics Parliament / Hedgerow; 8 of 9 judges died) and the three
  prototype builders (partial work is on disk). The scratchpad judging folders were wiped too.
- **Next:** rerun the round 5 round robin, salvage the prototypes, rewrite MORNING.md, commit and push.

## 2026-11-26 — rounds 5–6 complete; MORNING rewritten
- Round 5 round robin (rerun): Hedgerow > Topiary 3–0, Hedgerow > Physics Parliament 2–1, Topiary > PP 2–1. **Champion: Hedgerow.**
- Red team on Hedgerow: R1 familiar verb 45% (structural, recurring), R2 low traffic 35%, R3 planting clutter 30%.
- Round 6: Bramblewood (mandatory Gardener's Brief) lost 3–0 to Hedgerow. No new champion (count 1).
- Prototype evidence folded into CHAMPION.md: the One Hedge crowd sim supports caps plus wilting; the PP law-triple sim
  found 45/120 broken.
- Late Discord channels read (`research/07` §6).
- Prototype builders were resumed (one-hedge → Hedgerow page, physics-parliament findings, pollen reduced scope).
- **Next:** fold the prototype FINDINGS into MORNING when the builders report. Round 7: Hedgerow with an *optional* brief
  bonus (restoring the crowned hedge and history), or broaden if rounds 7–8 also fail.

## 2026-11-26 12:40 — rounds 7–8; Thornfield is champion; MORNING rewritten
- Round 7: Greenhaven (optional brief) lost 3–0 to Hedgerow (no new champion, count 2).
- Round 8: **Thornfield** (shared daily Garden Goal) beat Hedgerow 2–1, winning Reddit-y and Daily with all three judges.
- Red team on Thornfield: R1 seen-before 45%, R2 payoff-tomorrow 40%, R3 calibration and build 35%. R1 and R2 recur
  in all five red teams on this line; they're recorded as structural and mitigated in MORNING §5, not retired.
- `prototypes/physics-parliament/FINDINGS.md` saved (the subagent couldn't write .md files).
- **Next:** fold the one-hedge and pollen FINDINGS into MORNING when the builders finish; then round 9 (try J2's visual Goal
  dial, or broaden on a new verb within the community-builds-the-level structure).

## 2026-11-26 — rounds 9–10; Briarwood is champion
- Round 9: Wildwood (goal dial plus explicit first-screen objective) beat Thornfield 3–0 on the UX tie-break.
- Round 10: Briarwood (exact par goal plus first-screen objective) beat Wildwood 3–0.
- Pollen FINDINGS saved. The Hedgerow page is built (`prototypes/one-hedge/index.html`, shots in `shots/`).
- **Next:** red team on Briarwood (running); fold the one-hedge FINDINGS into MORNING; then round 11 or broaden.

## 2026-11-26 12:57 — Arsh: stop running parallel subagents (plan limits). Final gauntlet, prototype rejudge
- **Instruction from Arsh:** limit subagents; do the work in the main thread. RUBRIC §7 revised: from m22 on, judging and red teams
  are inline (main thread, fixed format, A/B order recorded, files marked INLINE) and are weaker evidence.
- m21 (independent, before the instruction): Briarwood beat all five old concepts 15/15.
- The Hedgerow prototype found the backward "would have stopped" preview is noise. My own experiment (`preview-test.js`) shows a
  forward forecast is honest at 3–10 planters/day and nearly doubles real impact. → `writeups/briarwood-v2.md`.
- m22 (INLINE rejudge, RUBRIC §5): Briarwood v2 beat Physics Parliament v2 (curated laws) 3–0. Champion: **Briarwood v2**.
- MORNING updated (forward forecast, the 15/15 gauntlet, PP's prototype downgrade, inline caveat).
- **Next (no subagents):** update the prototype page to the champion design (Goal meter, forward forecast) myself, verify it with
  Playwright, then refresh MORNING §1.

## 2026-11-26 — prototype page updated to Briarwood v2 (main thread)
- `prototypes/one-hedge/game.js`: Goal on the first screen; forward-forecast planting; goal verdict; rooting by forecast. The headless
  run passes. New caveat: the forecast saturates at exit chokepoints (24/24, ties). MORNING §1 points to the updated page.
- **Next:** test the chokepoint mitigation (Goal-first root order, or an exit buffer) in `preview-test.js` style, then refresh
  MORNING §5 risk 3.

## 2026-11-26 — Garden Goal test (main thread)
- `goal-test.js`: with Goal-first rooting the crowd hits the exact goal on 53–69% of days (37–57% with no cooperative planters);
  bonks-first gives 13–28%. No exit pile-up (5–7%). The page now roots Goal-first, and its headless run shows "goal 11 ✓ hit".
- MORNING §2 (Daily Content) and §5 risk 3 updated with this evidence.
- **Next:** inline red-team pass on Briarwood v2 with all prototype evidence; then decide between broadening and stopping rounds.

## 2026-11-26 — inline red team; standing final for this session
- `verdicts/redteam-briarwood-v2-INLINE.md`: no new unmitigated ≥35% risk; the two structural risks are accepted and handed to Arsh.
- MORNING reflects everything through the Goal test. Champion: **Briarwood v2**.
- **Next (if the run continues):** a broadening round on a new verb within the "every player adds one piece to tomorrow's level + shared
  goal" structure (the one judges keep rewarding), judged inline against Briarwood v2. Or stop here: the remaining risks need
  real people (recruitment, playtest data), not more paper rounds.

## 2026-11-26 13:20 — round 11 (broadening, inline); RUN COMPLETE
- 6 new verbs inside the winning structure; 5 cut (see `concepts.md` § Round 11). Night Garden lost to Briarwood v2, 3–0 inline,
  but won Reddit-y 3/3. Recorded as the backup in MORNING §4.
- **Decision (logged because Arsh is away):** stop the paper hill-climb here. Reasons: (1) Arsh asked to conserve plan limits;
  (2) the champion has survived 4 rounds since its line took the lead, plus a re-judge with prototype evidence; (3) the remaining risks
  (familiar verb, quiet demo sub, simulated vs human players) can only be retired by real people and Arsh's choices, not more rounds.
- **STATUS: COMPLETE.** MORNING.md is final. Next step: none for the agent. Arsh's decisions are in MORNING §6. If the watchdog
  re-prompts, reply with a one-line no-op; don't start new rounds or subagents unless Arsh asks.

## 2026-11-28 — sound pass on the prototype (Arsh asked "it doesnt have sounds?")
Added a tiny WebAudio synth to `prototypes/one-hedge/game.js` (no audio files): roll whoosh sized to the roll, bonk thud + leaf rustle,
wall tap, rising apple notes, gate-open arpeggio, gate-shut buzz, escape fanfare, planting ticks (high = legal, low = illegal), plant pop,
rooted / didn't-root jingles. 🔊 toggle in the header (or `m`), remembered per browser. Headless check: unchanged results; oscillators fire on every
swipe and stop when muted; no page errors. Next step: none for the agent; Arsh's decisions in MORNING §6.

## 2026-11-28 — dead ends + undo (Arsh got stuck in the top-left pocket)
The prototype had no dead-end feedback; today's garden has 24/118 trapped states. Added solver-backed dead-end warning and Undo; headless check
passes; recorded `prototypes/one-hedge/shots/playthrough.webm`. Dead ends occur on 29/102 simulated days (FINDINGS). Next step: none; MORNING §6.

## 2026-11-28 — reassessment after Arsh's playtest, Neon's audit and the Nov 28 Discord snapshot
Checked Neon's claims (the inline-gesture ban, the server-made Goal, the 82/102 single-route days are all true; the conversion stat is misapplied; the decimal scores are false precision).
Diffed Discord (81 new msgs: Lumen, Fetch!, Yestermate, ThreadShift; ban wave; winners Dec 18). Wrote `overnight/REASSESSMENT.md`;
MORNING marked superseded. Next step: Arsh decides on the plan in REASSESSMENT §5 (concept sweep → toys → pick → build).
