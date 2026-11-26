# Verdicts — m15-crown (verbatim judge output)

```json
{
 "J1": {
  "pair1": {
   "A": "hedgerow",
   "B": "physics-parliament"
  }
 },
 "J2": {
  "pair1": {
   "A": "physics-parliament",
   "B": "hedgerow"
  }
 },
 "J3": {
  "pair1": {
   "A": "hedgerow",
   "B": "physics-parliament"
  }
 }
}```

---
# J1
## Pair 1: Hedgerow (A) vs Physics Parliament (B)
- Delightful UX: B · low · A ball falling upward under a plaque crediting u/x is a surprise I haven't seen before in the first ten seconds, and test-driving someone's bill straight from the result card makes the rest of the app fun to find; Hedgerow's sapling-replay moment is charming, but its first act is an ice-slide maze I've played hundreds of times.
- Polish: A · high · A grid roll puzzle with a solver par and generator backfill is far easier to ship near launch quality than flick physics under arbitrary combinations of player-drafted laws, and B's end card (three bills, Try, Aye/Nay, Draft) is close to overwhelming.
- Reddit-y: B · low · Both leave visible, persistent traces, but drafting a law you must clear to table it, then voting and arguing about it in comments ("Bill 14 breaks the left shelf, vote no") produces conversation, authorship and meritocracy in a way that bumping into named hedges doesn't quite match.
- Daily Content: A · low · The garden changes in many places every night from everyone's plantings and wiltings and stays calibrated against a solver par, while B changes one law slot a day and admits that some combinations will make a dull day.
- OVERALL: B
- Strongest reason: Physics Parliament's community-written law changes how you play in the very first flick, so its originality and community hook show up on the phone right away, while Hedgerow's freshness only comes through after the familiar slide-maze act.
- What would flip it: Let Hedgerow players choose what kind of sapling they plant (bouncy, thorny, one-way), so the race verb itself feels new each day and planting becomes a creative, debatable act rather than just a placement.

---
# J2
## Pair 1: Physics Parliament (A) vs Hedgerow (B)
- Delightful UX: A · low · A ball that falls *upwards* and shatters glass is a ten-second scroll-stopper and a flick feels great on a phone, while a hedgehog sliding on a grid looks like a puzzle I have played before, though A's law-drafting composer is the kind of screen I'd skip.
- Polish: B · high · A grid with a solver par is small enough to ship near launch quality by Dec 8, while composable physics laws stacked three deep make jank, broken layouts and unfair runs much more likely when a judge plays.
- Reddit-y: B · low · Both are community-built, but in B every player's sapling is a named hedge everyone else bonks into tomorrow ("RIP u/x's gate hedge, 212 bonks" is a comment I'd actually write), whereas in A most drafters and voters lose and a handful of votes in a sub under 200 members decides the law.
- Daily Content: B · high · B's maze visibly reshapes every morning from planting and wilting, with par kept in band by generator saplings, while A changes one law a day on a seeded layout and admits some days may be dull.
- OVERALL: B
- Strongest reason: Hedgerow gives every casual player a one-tap contribution that pays off right away ("would have stopped 14 hedgehogs") and a reason to open tomorrow's post to see their hedge grow, which is the "come back and see what happened" pull staff reward.
- What would flip it: Give every Physics Parliament player a visible stake in tomorrow without drafting, for example by having the top few bills each run as that day's mini-cabinets with author credit and a solver-checked layout, so voting matters and no day is dull.

---
# J3
## Pair 1: Hedgerow (A) vs Physics Parliament (B)
- Delightful UX: A · low · Upward gravity is the bigger wow in a pitch, but a 12-day flick-physics build has to feel good under every combination of player-drafted laws, and in practice that tuning slips; Hedgerow's grid swipe-to-roll, "bonk #42" counters and live replay of 22 real runs while you drag a sapling are deterministic and cheap to make feel great on a phone.
- Polish: A · high · Hedgerow is a grid with a BFS par solver, exact deterministic replays and a single tile-art set aging green to brown, so it can get close to launch quality; Parliament stacks physics feel, a law-composition UI, a solvability check for arbitrary three-law combinations and brass/glass/shatter art volume into the same 12 days.
- Reddit-y: A · low · Both credit authors and spark comment debate, but every Hedgerow planter leaves a named, persistent hedge in the shared garden each day ("visible actions, persistent traces, shared state changes"), while in Parliament most players only vote and one law a night wins; a judging-week vote by a handful of people can't be undone.
- Daily Content: B · low · "Session 23: Gravity Pulls Up repealed" gives each day a more intriguing headline than a reshuffled maze, though the developer will likely clamp law values to keep generated layouts solvable, and that dulls the variety that's the main appeal.
- OVERALL: A
- Strongest reason: Hedgerow's whole design is deterministic and grid-based, so it survives the shortcuts a solo 12-day build forces and ships polished, while Parliament's appeal depends on physics feel and law-combination tuning that are the hardest things to finish in time.
- What would flip it: Cut Parliament's law space to a small curated set of discrete, pre-tuned modifiers (e.g. 6–8 laws with fixed values, every three-law combination pre-verified by simulation) so the physics feel and daily solvability can actually be polished by Dec 8.
