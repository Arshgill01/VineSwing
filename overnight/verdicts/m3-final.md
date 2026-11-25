# Verdicts — m3-final (verbatim judge output)

```json
{
 "J1": {
  "pair1": {
   "A": "one-wall",
   "B": "house-rules"
  }
 },
 "J2": {
  "pair1": {
   "A": "house-rules",
   "B": "one-wall"
  }
 },
 "J3": {
  "pair1": {
   "A": "one-wall",
   "B": "house-rules"
  }
 }
}```

---
# J1
## Pair 1: One Wall (A) vs House Rules (B)
- Delightful UX: A · low · Dragging a ghost hedge and watching a live "+6 steps" preview is a fresh, self-explaining interaction I haven't seen 500 times, whereas a 45 s comet-collects-sparks arena feels like generic arcade even with the law strip; this is low confidence only because finger-tracing a dense maze at 390px could be fiddly.
- Polish: A · high · A solvability check plus a step counter is a small, testable surface, while House Rules admits that ~40 stacking laws can produce dull or broken days that can't be fixed during the no-update judging week.
- Reddit-y: A · high · Every player leaves a named, permanent hedge in a shared object that everyone races tomorrow ("whoever put the hedge by the fountain, I hate you"), which is exactly the staff's "visible actions, persistent traces, shared state changes", whereas House Rules reduces participation to picking one of three pre-drawn cards.
- Daily Content: B · high · Stacking, repealable laws change how the game plays each day and create real "what passed overnight?" intrigue, while One Wall's daily novelty is just a differently shaped maze of the same kind.
- OVERALL: A
- Strongest reason: One Wall turns each player's single action into a credited, visible piece of tomorrow's game for the whole subreddit, so the community feels alive even with a handful of players, and House Rules' vote-on-three-cards participation can't match that.
- What would flip it: Let House Rules players author laws themselves (composing a law from predefined trigger/effect parts, credited in the ledger) and ship a hand-tested set of law combinations so no day can break, which makes it player-made and safe.

---
# J2
## Pair 1: House Rules (A) vs One Wall (B)
- Delightful UX: A · low · A comet already moving in my feed that I can steer with one thumb hooks me inside ten seconds with no reading. One Wall's hedge drag with a live "+6 steps" preview is satisfying, but finger-tracing a dense maze full of name tags at 390px is more fiddly, and its two acts take longer to make sense of.
- Polish: B · low · One Wall's failure modes are contained (solvability check, generator hedges fill gaps), whereas House Rules admits a bad law combination can leave a whole day dull or broken, possibly during the judging week when nothing can be patched.
- Reddit-y: B · high · Every player leaves a permanent, named hedge that others physically run into ("whoever put the hedge by the fountain, I hate you"), which is exactly the visible-actions, persistent-traces, BridgeDit-style UGC staff reward. A three-option law vote is a thinner contribution.
- Daily Content: A · low · "What law passed overnight, and how does it combine with the old ones?" gives me a real reason to check tomorrow and changes the strategy each day. One Wall admits its daily race may feel like a chore after a few days, and its single hedge may feel trivial.
- OVERALL: A
- Strongest reason: As the guy scrolling at 11pm, House Rules is the one I'd actually play on the spot and come back to see what the sub voted in. The criteria split 2–2 and House Rules takes the Delightful UX tie-break.
- What would flip it: Make One Wall's race act feel as good as an arcade game on a phone (for example, swipe-to-run with a moving runner instead of tracing a route through a cluttered maze), so it also wins Delightful UX and takes the overall verdict 3–1.

---
# J3
## Pair 1: One Wall (A) vs House Rules (B)
- Delightful UX: B · low · House Rules opens on a live arena with one-thumb steering and a 45 s run, while One Wall's 40 s finger-trace race through a dense maze on a 390px screen (small cells, the finger hiding the path) is the fiddliest part of either game and its own write-up admits it may feel like a chore; One Wall's hedge-drag with a live "+6 steps" preview is lovely but takes only five seconds.
- Polish: A · high · One Wall is deterministic and easy to scope (grid, BFS solvability check, a Redis transaction per placement, one hedge art set), so one developer can make it crisp in 12 days, while House Rules needs an arcade core with tuned game feel plus about 40 interacting laws to QA, and judges could vote a broken combination into force during the no-update judging week.
- Reddit-y: A · low · Every player leaves a named, permanent hedge that other people physically run into the next day (visible actions, persistent traces, shared state, "I hate whoever put the hedge by the fountain"), which matches staff's "no ghosts" brief more closely than House Rules' three-option vote, though House Rules' law ledger and comment debates are also strongly community-driven.
- Daily Content: B · low · A law passing each night that changes how tomorrow's game plays creates more anticipation and argument than a new crowd-built maze, which will look much like yesterday's, although both are self-running and House Rules carries a real risk of a badly calibrated day.
- OVERALL: B
- Strongest reason: The criteria split 2–2 and House Rules wins the Delightful UX tie-break; a simple steer-and-collect arcade core can be made to feel good with focused tuning even if only 15–20 laws ship, while One Wall's run act is a mobile-tracing chore that no shortcut fixes.
- What would flip it: Replace One Wall's finger-trace race with tap-to-move cell snapping, or a "release the gardener" auto-walk that you watch and bet on, so that both acts feel delightful on a phone.
