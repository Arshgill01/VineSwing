# MORNING — brief for Arsh

_Interim version, 2026-11-25 16:35 UTC, after hill-climb round 2. Rewritten at the end of every round. Prototypes are in progress._

## 1. Recommendation (current)

**One Hedge:** everyone plants one hedge in today's garden maze, and tomorrow everyone races a hedgehog that rolls until
it bonks a hedge through the maze the whole subreddit built. It has won 23 of 24 independent judge verdicts,
including 3–0 against each of your five old concepts. It still has an open red-team issue that round 3 is working on.
Prototype: _building_ (`prototypes/one-hedge/`).

## 2. Why it wins (judge evidence: `overnight/verdicts/`)

- **Delightful UX:** swipe-to-roll is "a tactile, one-swipe hook that would actually stop my scroll" (m7, J2). It
  replaced One Wall's finger-traced run, the one thing every judge disliked.
- **Polish:** grid, BFS par, one placement per player. "Deterministic, no physics feel to tune" (m6, J3). It can't
  break during the no-update judging week the way stacked rules or physics can.
- **Reddit-y:** every player's single act changes what everyone plays tomorrow, which is Reddit staff's own jam spec:
  "Players must feel others are there … Visible actions · Persistent traces · Shared state changes · No ghosts, no
  parallel play" (`research/07` §2).
- **Daily Content:** the community builds each day's level; the generator backfills quiet days; no code upload needed.

## 3. Why it beats your old five and this round's field

- It beat Spin Rumble, Echo Deep, Paper Plane Day, Stormcraft and Shepherd's Trial 3–0 each, winning 3 or 4 criteria per judge (m8, m9).
- This round's strongest Discord entrants (Snip, Sunsnap, Cubebound, Halve It) are solo metaphor puzzles with community
  bolted on afterwards. Here, community *is* the level (`research/07` §3).

## 4. Runners-up

- **Physics Parliament:** the subreddit writes and votes the laws of physics for a 20-second flick-shot game. It won
  UX against everything it faced, beat Stormcraft and House Rules 3–0, and lost only to the One Wall/One Hedge structure. Pick it if
  the One Hedge prototype feels samey.
- **Pollen:** breed today's target flower from flowers other redditors grew. It won Reddit-y in every match, and lost
  on UX because the genetics have to read on the first cross. Pick it if the prototype shows inheritance is legible.

## 5. Top risks (open)

1. "Reads as an ice-slide maze plus bolt-ons" (red team, 45%). Round 3 mutation in progress.
2. The judge never sees their hedge matter (40%). Fix: same-session payoff.
3. Cluttered, adversarial mazes (35%). Fix: cooperative "load-bearing" scoring, a hedge cap, a par band.

## 6. Decisions only you can make

_(Filled in at the end of the run.)_
