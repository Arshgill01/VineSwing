# RUBRIC — how a concept becomes champion

Written 2026-11-25 ~16:20 UTC, before any concept was scored. Any change gets a dated entry in §7 with a
reason, and the same note goes into `LOG.md`.

The rubric covers the four official criteria, which are equally weighted with Delightful UX as the tie-break
(`research/00-the-ask.md` §3). It reads them through Reddit staff's own statements (`overnight/judge-kit/staff.md`).
The aim is to predict what a Reddit panel will pick on Dec 9–16. It does not measure what I like.

---

## 1. Hard gates (I check these first; a fail means the concept is cut, and the reason is written down)

| Gate | Fails if… | Evidence used |
|---|---|---|
| **G1 Overlap** | The one-line pitch overlaps closely with any of these: a past winner or HM; a strong past entry (`research/02-games.md`, `research/05-ideas-cut.md`); an idea already posted in Discord for this round (`research/07-discord-landscape.md`); a mechanic family the saturation map marks **crowded** for Nov 2026; or the brief's "Common Ideas" list (space shooter, clone of a popular game, simple platformer, collaborative storytelling, trivia). The test is: would a judge who has seen 500 entries say "seen it"? | 02, 05, 07 |
| **G2 Content & session** | Needs free-text user content, needs a code upload during Dec 9–16 to stay fresh, or a normal session runs over ~3 minutes. | Devvit Rules; brief; admin's "longer play sessions" |
| **G3 Buildable** | One developer with AI agents can't build it to near-launch quality in ~12 days on Devvit Web (web view + Redis + scheduler + realtime). Automatic fail: needs external APIs or LLM calls in the loop, a hand-animated character set, 3D asset production, server-side physics at scale, or live multiplayer matchmaking with a minimum player count. | Engineering judgment, Devvit capability notes in 07 |
| **G4 Empty subreddit** | A judge arriving alone at a <200-member sub on day one gets a thin or broken experience (for example "waiting for players", an empty board, or community features with nothing in them). Seeded content the developer can honestly produce before the deadline counts. Fake activity doesn't. | Rules §4 (<200 members); admin's "explore the rest of the subreddit" |
| **G5 Taste filter (Arsh)** | It isn't one tight loop. Its depth comes from unlocks or grind rather than combinations and skill. It isn't playable within seconds. Or it's a card battler or tower defence. **This gate may be overridden only with an explicit note**, because it's Arsh's preference and not Reddit's. | `research/05-ideas-cut.md` header |
| **G6 Rules** | It's gambling, uses Reddit trademarks, makes posting or commenting a condition of play, or makes its Reddit-y claim mostly "it's about Reddit". | Devvit Rules; brief §5 |

---

## 2. The write-up both sides get (fairness)

I write every concept, so writing quality is the main source of bias. Before any match, both concepts are
rewritten into `judge-kit/TEMPLATE.md` format:
- Same sections, same order, and **≤ 420 words** each, counted.
- No evaluative adjectives about the concept itself ("delightful", "addictive", "stunning", "unique").
  Judges decide those things.
- A mandatory **"Weakest point"** line, written as honestly for the champion as for the challenger.
- A **"Prototype evidence"** section (≤ 80 words) only if a prototype exists. It reports bad findings
  alongside good ones. If only one side has a prototype, that side's section must lead with what felt bad.

---

## 3. Pairwise match procedure

A match is **challenger vs champion**. There are no absolute scores.

**Panel:** three independent judge subagents. Each receives only:
`judge-kit/brief.md` (the official criteria, the "stand out" list, the NOT-looking-for list, the daily-game definition),
`judge-kit/staff.md` (Reddit staff statements, verbatim, with sources),
`judge-kit/persona-<x>.md` (one persona), and the two concept write-ups labelled **A** and **B**.
Judges never see my reasoning, the rest of the shortlist, earlier verdicts or which concept is the champion.

| Judge | Persona | What they're anchored on |
|---|---|---|
| **J1 Staff** | A Reddit Developer Platform staff member on the judging panel, in round 2 of multi-round judging, with 500+ entries in the pile. Opens the demo post on a phone, then looks around the subreddit. | The staff statements; "seen it before"; Reddit-y as community interaction |
| **J2 Scroller** | A tired redditor scrolling r/all on a phone at 11pm, who has never heard of the game. | The first 10 seconds; whether they'd come back tomorrow; whether they'd comment or vote |
| **J3 Engineer** | A senior game engineer estimating what one developer with AI agents actually ships in 12 days on Devvit. | Which concept reaches higher *realised* Polish and UX; where the build risk eats the design |

**Position bias:** in odd-numbered matches, J1 and J3 get the champion as **A** and J2 gets it as **B**.
In even-numbered matches it's the other way round. Every verdict file records the order.

**Each judge returns** (a fixed format, saved verbatim in `verdicts/`):
1. For each of the four criteria, in the official order (UX, Polish, Reddit-y, Daily Content): **A or B**, a
   confidence (low/high), and one sentence of reasoning. No ties.
2. **Overall: A or B.** The criteria are equally weighted. If the criteria split 2–2, the UX winner takes it,
   because that's the official tie-break.
3. **The single strongest reason** for the overall verdict.
4. **What would flip it**: the one change to the loser that would most likely reverse the verdict.

**Result:** whichever concept wins at least 2 of the 3 overall verdicts. Dissent is recorded in `CHAMPION.md`
together with the dissenting judge's strongest reason. If the challenger wins, the new champion must pass the
red team (§4) before `MORNING.md` names it.

**Batched gauntlet** (cost control, used only for the "beat all five old concepts" check and for screening
brackets): a judge may receive up to five independent pairs in one call. Each pair is labelled and judged
separately, and the A/B order alternates between pairs. A champion-vs-challenger match for the crown always
gets its own calls.

**Screening bracket** (Phase 2 → 3): when more than 6 concepts pass the gates, they're seeded by my own
judgment (marked as such) into a single-elimination bracket. Every bracket match uses the full three-judge
procedure, batched where possible. The bracket winner then challenges the standing champion.

---

## 4. Red team (every new champion)

One subagent receives the brief, the staff statements, `research/07-discord-landscape.md` §saturation and the
champion write-up. Its only task is: *"It is Dec 17 and this game did not win; it didn't even get an HM.
Write the post-mortem. Give the three most likely reasons, each with a probability, and say which ones a
12-day build could retire."* Any reason rated ≥ 35% likely with no retirement plan means the champion goes
back to Phase 5 for a mutation before `MORNING.md` names it.

---

## 5. Prototype feedback

When a finalist's prototype answers its question, the result is written into that concept's
**Prototype evidence** section. If play in the hand was worse than on paper (unreadable, not fun in
10 seconds, skill didn't matter, days felt the same), the concept is re-judged against whoever it last beat,
using the updated write-up. A prototype that fails its question can cost a concept its crown.

---

## 6. What the judges' verdict does *not* cover (my call, marked as judgment)

- Whether Arsh will enjoy building it for 12 days (G5 covers part of this).
- Art direction feasibility beyond G3. Flagged separately in `MORNING.md` risks.

---

## 7. Revisions

| Date (UTC) | Change | Reason |
|---|---|---|
| 2026-11-25 16:08 | Initial version | — |
| 2026-11-25 16:15 | `judge-kit/staff.md` gains Discord staff quotes (ScoreSpace jam spec; funds redefinition) | New verbatim staff evidence from Phase 1; procedure unchanged |
| 2026-11-26 13:00 | **Judging mode from match 22 on: main-thread judgment, not independent subagents.** I still write a verdict per criterion for each of the three personas, in fixed format, with A/B order recorded, and verdict files are marked `INLINE`. Red teams are also written inline. | Arsh's instruction (13:00 UTC): running many subagents at once is exhausting his plan's usage limits ("do everything on your own"). **Consequence:** inline verdicts aren't independent of the concepts' author, so they're weaker evidence than matches 1–21, and MORNING says so wherever it relies on them. |

