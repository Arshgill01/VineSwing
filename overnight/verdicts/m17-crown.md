# Verdicts — m17-crown (verbatim judge output)

```json
{
 "J1": {
  "pair1": {
   "A": "greenhaven",
   "B": "hedgerow"
  }
 },
 "J2": {
  "pair1": {
   "A": "hedgerow",
   "B": "greenhaven"
  }
 },
 "J3": {
  "pair1": {
   "A": "greenhaven",
   "B": "hedgerow"
  }
 }
}```

---
# J1
## Pair 1: Greenhaven (A) vs Hedgerow (B)
- Delightful UX: B · low · Same garden and same swipe, but B says the goal outright in the first ten seconds ("Collect apples, reach the exit") and keeps the session to two clean acts, while A adds a third optional rule-puzzle that I'd have to parse on my phone in a one-minute play.
- Polish: B · low · B is the smaller, tighter scope, so it is likelier to ship launch-quality on Dec 8; A's Gardener's Brief needs its own UI, validation and scoring that could easily feel half-finished.
- Reddit-y: B · low · Both have identical community bones (named hedges, bonk counts, crowned hedge, credited timelapse, RIP comments), but A's brief pulls planting toward personal point-chasing on a goal ("raise par by exactly 1") that the crowd's combined saplings make illegible, while B keeps planting about reading the crowd and tomorrow's racers.
- Daily Content: A · low · A's daily Gardener's Brief is a genuinely fresh, authored daily prompt on top of the player-grown maze, which beats B's daily apple shuffle as a source of intrigue.
- OVERALL: B
- Strongest reason: These are nearly the same game, and the one real difference, A's Gardener's Brief, adds cognitive load and build risk in exchange for a daily twist the player-grown garden already provides.
- What would flip it: Make A's brief a collective, subreddit-wide goal ("together, raise tomorrow's par by exactly 1"), shown as a single banner at the end of a session and resolved in the next race post, so it becomes a shared community talking point instead of a solo side puzzle.

---
# J2
## Pair 1: Hedgerow (A) vs Greenhaven (B)
- Delightful UX: A · low · Same garden and swipe, but A spells out the goal in the first ten seconds ("collect apples, reach the exit") and puts glowing fresh hedges up front, while B adds a rules-heavy optional brief that a scroller at 11pm won't read and that clutters the planting act.
- Polish: A · low · A is the smaller surface, with one race and one plant and nothing else to explain or break, so it is more likely to feel launch-tight in the demo post than B with its extra brief system and scoring.
- Reddit-y: B · low · The daily Gardener's Brief gives the whole subreddit one shared prompt to argue about in the comments ("how did you get exactly +1 without sealing an apple?"); otherwise the two have identical community features.
- Daily Content: B · low · B adds a fresh daily challenge on top of the player-grown maze, which counts directly as "recurring challenges and intrigue"; A's daily apple shuffle is a smaller lever.
- OVERALL: A
- Strongest reason: With identical cores, the cleaner and more immediately readable first session wins on a phone at a glance, and on a 2–2 split the Delightful UX winner takes the verdict.
- What would flip it: Make B's brief invisible until after the first race and plant (shown as a one-line bonus on the result card), so it adds daily intrigue without costing first-session clarity.

---
# J3
## Pair 1: Greenhaven (A) vs Hedgerow (B)
- Delightful UX: B · low · Hedgerow states the goal in the first ten seconds ("Collect apples, reach the exit") and keeps the planting act to one clear question, while Greenhaven's Gardener's Brief adds a second rule set to explain on a 390px planting screen that is already showing replays and a live par readout.
- Polish: B · high · The two concepts share the same engine (solver, replay, scheduler), but Greenhaven also has to generate a brief every day, check that it can be met, and detect "sealing an apple" during drag, which means more edge cases and more UI to tune in 12 days, all on the riskiest screen.
- Reddit-y: B · low · In Hedgerow, planting is purely about reading the crowd's routes, while the Brief scores each sapling as a solo puzzle against today's garden even though all saplings grow together overnight, so "double points" rewards individual optimisation more than a shared outcome.
- Daily Content: A · low · A fresh Gardener's Brief every day adds a real second daily challenge on top of the player-grown maze, which counts for more than Hedgerow's daily apple reshuffle, though both get most of their freshness from growth and wilting.
- OVERALL: B
- Strongest reason: The two games are the same apart from the Brief, and the Brief adds the most build and UX risk exactly where the design is most fragile (the drag-to-plant screen), while its daily-content gain is small next to the player-grown maze both already have.
- What would flip it: Ship the Brief as a single fixed template (for example "stop the most runs without sealing an apple") that the existing par solver already checks, shown only after the sapling is placed, so it adds daily intrigue without making the planting screen harder to read or adding a new generation pipeline.
