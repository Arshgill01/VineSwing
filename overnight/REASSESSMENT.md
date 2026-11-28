# Reassessment — 2026-11-28 (after Arsh's playtest, Neon's audit, Discord snapshot of Nov 28)

## 1. Neon's audit: which claims hold up (checked against the export and the code)

| Claim | Check | Verdict |
|---|---|---|
| Inline posts can't use swipes | Devvit support bot quoting the docs (2026-10-23): inline "allows only tap/click input and rejects apps that capture wheel or gesture input"; roeku. and xeno9160 said the same in July/Aug | **True.** Briarwood's swipe has to live in expanded mode. Partial relief: `_direct_launch` (staff, Nov 19) opens a game directly in expanded mode from the Featured, Recent and Category surfaces. |
| Garden Goal is mostly the server's doing | Our own `results/goal-test.md`: at 15 planters, Goal-first rooting hits the exact goal on **57% of days with zero cooperative planters**; with full cooperation, 69% | **True.** MORNING presented 53–69% as the community's achievement. That was misleading on my part. |
| 75% of days have one optimal route | `countOptimal` over 102 living-garden days: **82 of 102** have exactly one, and 99 have at most three | **True, slightly worse than claimed.** One comment can spoil the whole day. |
| 20.7% of states are soft-locks with no undo | Our check: dead ends on 29 of 102 days, about 10% of reachable states on average | **Directionally true.** Undo and a warning now exist (commit 1c29842). |
| "400 App Ready → 29 Journey Starts" shows a splash screen loses 93% of players | lampmilan (Oct 8) was describing **cross-posts in other puzzle subs**, not a splash screen | **Misapplied.** The number is real but measures something else. |
| My tournament optimised for "safe to finish" | m15, m21 and m22 were won mostly on Polish and UX; m22 and m23 were judged by me, the author | **Fair.** Judges read pitches, not prototypes, and each pitch absorbed their "what would flip it" notes. |
| Scores like "5.4/10" and "Switchyard 8.1/10" | No method behind the decimals; Switchyard's 8.1 is a score for a pitch | **False precision.** It repeats the mistake it criticises. |

## 2. What Arsh's own playtest says (the most important evidence so far)
- Briarwood's look, feel and UI/UX are the best of everything built so far, including Neon's rebuilt demos.
- The concept is "alright, nothing mind-bending", and he **didn't feel the Reddit-y part at all**. That fits the facts: in one session, every other player is simulated and the payoff arrives tomorrow.
- **None of the candidates feels addictive enough to win first place.** Switchyard shows some potential. Night Garden wasn't understood, which is a flaw in itself.

## 3. New Discord, Nov 25–28 (81 messages; analysis only)
- **"Your action shapes tomorrow's level" is now crowded:**
  - Fetch!: "Make it home and you bury a biscuit in tomorrow's walk for everyone else."
  - Yestermate: "your own moves become someone else's challenge the next day".
  - ThreadShift (a railway puzzle): "Your repair carries into the next shift."
  - Briarwood's structure is no longer distinctive, and Switchyard's railway theme now overlaps ThreadShift.
- **Strongest new competitor: Lumen** (maulikgg).
  - The pitch: "everyone who solves the island lights the same night sky (realtime lanterns with snoovatars)".
  - Players can build their own islands; the server's solver proves each one and sets its par, and the best-voted island becomes Sunday's puzzle.
  - That combines everyone visible in the same session with player-made levels. It's the bar to beat.
- **Ban wave:** at least six threads report new accounts banned automatically after creating a subreddit, connecting the CLI or posting while testing. Ship from an aged account and keep test activity low.
- **Schedule:** winners announced Dec 18 (sampleofnone, citing Devpost). No updates allowed during judging (beachbrewmaster).
- **Players:** roeku. suggests sharing on r/GamesOnReddit before judging, and says the README must be short and human (admins have asked people to stop sending long AI-written READMEs).

## 4. Where we stand [judgment]
- **Don't build Briarwood as specified.** Its Reddit-y layer can't be felt in one session, its goal is mostly made by the server, its days are spoilable, its swipe forces expanded mode, and its structure is now shared by three other entries.
- **Keep Briarwood's craft:** the look, the feel, the sound and the one-number-at-a-time UI. That's the part Arsh responded to, and it carries over to whatever we build next.
- **Don't adopt Switchyard or Night Garden from a pitch either.** Both are pitches with demos Arsh rejected on craft.
- **The real gap is the core loop.** Nothing we have produces "one more try". First place needs three layers at once:
  1. a 10-second verb that's fun alone;
  2. other real people visible **in the same session** (their names, their creations, their results);
  3. a daily reason to come back.
- **Change the method.** Stop judging pitches. Judge **playable toys**, and treat Arsh's thumb as the gate.

## 5. Next steps
1. **Nov 28–29, concept sweep under the new gates:**
   - addictive solo core (Arsh replays it unprompted);
   - same-session Reddit-y layer (player-made content or a live shared board, not "tomorrow");
   - tap-friendly inline preview plus an expanded game;
   - depth from combinations;
   - distinct from Lumen, Fetch!, Yestermate and ThreadShift.
2. **Nov 29–30, toys:** 3–4 core-loop toys built to Briarwood's craft standard, including Switchyard reskinned to that standard, each about 60 seconds of play with no Reddit layer yet. Kill rule: if Arsh doesn't replay one at least three times on his own, it's out.
3. **Dec 1:** pick one and design its same-session social layer.
4. **Dec 1–6:** Devvit build (`_direct_launch` expanded game, tap-only inline card, Redis, scheduler, player-made posts).
5. **From Dec 1, in parallel:** demo subreddit on an aged account, playtesters (r/GamesOnReddit, a Discord feedback thread around Dec 3–4), a short human README.
6. **Dec 7–8:** freeze and submit.
