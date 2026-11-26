# Verdicts — m14-crown (verbatim judge output)

```json
{
 "J1": {
  "pair1": {
   "A": "one-hedge-v2",
   "B": "hedgerow"
  }
 },
 "J2": {
  "pair1": {
   "A": "hedgerow",
   "B": "one-hedge-v2"
  }
 },
 "J3": {
  "pair1": {
   "A": "one-hedge-v2",
   "B": "hedgerow"
  }
 }
}```

---
# J1
## Pair 1: Topiary (A) vs Hedgerow (B)
- Delightful UX: B · low · One garden to race and plant in reads instantly on a phone, and the "u/x's hedge · bonk #42" pop on your very first swipe plus "would have stopped 14 of 22 real hedgehogs" while dragging puts other players in your hands right away; A's yesterday-race/today-plot split takes a moment to parse, though its immediate "Load-Bearing!" replay is a strong answer.
- Polish: A · low · A has fewer moving state systems (no growth, wilt, aging palette or day-by-day history browser), and its planting feedback is concrete and immediate, so a judge understands everything from one example post; B needs weeks of seeded history to look right on day one and has more rules to explain.
- Reddit-y: B · low · A persistent garden the subreddit keeps alive, with named hedges that have lifetimes, crowned bonk records and "RIP u/x's gate hedge" obituaries, is exactly the chook-style "grow alongside a community" shape staff praise; A's pruning conflict and worn-lawn traces are real, but each garden is thrown away daily.
- Daily Content: B · low · Overnight growth and wilting change the maze every morning while keeping continuity ("Day 35: 22 grew, 15 wilted"), so there is always a reason to come back and see what happened; A's fresh plot each day gives more variety but less intrigue.
- OVERALL: B
- Strongest reason: B makes the community feel present from the first swipe and turns the garden into a shared, long-lived thing with history, which is what this panel rewards on Reddit-y and on coming back daily.
- What would flip it: Make Topiary's garden persist across days (frozen gardens accumulate, old hedges get pruned or age out) so the worn-lawn traces and pruning fights build into a living, credited history instead of resetting every day.

---
# J2
## Pair 1: Hedgerow (A) vs Topiary (B)
- Delightful UX: A · low · Both acts happen in one garden I can read at a glance, the "u/x's hedge · bonk #42" pop turns every bonk into a small human moment mid-race, and dragging a sapling while real runs replay against it ("would have stopped 14 of 22") is the most satisfying toy in either pitch; Topiary makes me race one garden and then plant in a different one, which costs a beat of confusion on a phone.
- Polish: A · low · Hedgerow's single persistent garden with colour-aged hedges and a squash-bonk reads as one finished, coherent thing, while Topiary's two gardens plus a plant-to-prune mode switch at 40 hedges give a first-time judge more states to stumble over (although Hedgerow's live replay of every run while dragging is the heavier piece to build well).
- Reddit-y: B · low · Topiary leaves a trace from every racer, not just every planter (the worn-lawn paths, "Built by 63 redditors"), and pruning creates real comment-thread drama ("who pruned the gate hedge?!") along with two planter honours to fight over, so it matches staff's "visible actions, persistent traces, no ghosts" more closely.
- Daily Content: A · low · A garden that keeps living, where saplings grow and three-day-old hedges wilt so routes open and close every morning, gives me a reason to come back ("did my hedge survive? did it get crowned?") as well as fresh variety; Topiary's frozen garden each day is fresh but has less carry-over to make me curious.
- OVERALL: A
- Strongest reason: Hedgerow puts community presence inside the 30-second race itself (named bonk counters, aging hedges) and keeps one coherent, evolving garden, so it feels both delightful and alive in the first ten seconds without the two-garden split.
- What would flip it: Make Topiary race and plant in one visually continuous garden (for example, plant directly into the garden you just raced, which becomes tomorrow's) so its worn-lawn traces and pruning drama come without the context switch.

---
# J3
## Pair 1: Topiary (A) vs Hedgerow (B)
- Delightful UX: B · low · Dragging a sapling while today's real recorded runs replay against it ("would have stopped 14 of 22") is the most legible, instant payoff in either pitch, and B keeps one plant verb all day where A switches to a prune mode at 40 hedges.
- Polish: B · high · B's append-only saplings with a nightly batch avoid A's live shared plot, where every plant and prune must re-check solvability and par on the server against a garden that keeps changing under each player's ghost preview, so B is much more likely to reach launch quality in 12 days.
- Reddit-y: B · low · A persistent world where named hedges are born, crowned and wilt ("RIP u/x's gate hedge, 3 days, 212 bonks"), with browsable history, gives judges more reason to explore and return than A's daily rebuild, though A's prune drama and worn-lawn traces are strong too.
- Daily Content: B · low · A gives a fully fresh maze each day, but its "Devious" honour pushes par up with no cap, while B's nightly growth step can enforce the par band and the three-day wilt keeps the garden a bounded size, which makes difficulty easier to calibrate safely during the no-update judging week.
- OVERALL: B
- Strongest reason: B has the same core verb and look as A but replaces A's live mutable plot and pruning with an append-only, batch-grown garden, which is both simpler to ship well and gives a better planting moment by replaying real runs.
- What would flip it: Have A's planting replay real recorded runs ("would have stopped X of yesterday's racers") and drop live pruning in favour of a nightly batch that keeps par in band, so A keeps its fully fresh daily garden without the concurrency and calibration risk.
