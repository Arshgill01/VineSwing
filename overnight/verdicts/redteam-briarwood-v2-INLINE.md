# Red team — Briarwood v2 (INLINE, main thread; weaker than the five independent red teams before it)

Inputs: `writeups/briarwood-v2.md`, the five earlier red teams on this line (`redteam-one-hedge`, `-topiary`, `-hedgerow`,
`-thornfield`, `-briarwood`), and all the prototype evidence in `prototypes/one-hedge/` (crowd, living-garden, preview and goal
simulations; the updated page). Framing as before: it is Dec 17 and Briarwood didn't place. Why?

1. **"A Cubebound-style ice-slide puzzle in a garden skin" (40%, structural).**
   - Every independent red team put this at 35–45%. No pairwise judge (21 matches) ever voted on it, so I discount it slightly.
   - The updated first frame leads with "Day 34 · 7 grew overnight · Goal: par 11", which helps. But the first *touch* is still a slide.
   - *Not retirable by the build.* It is the price of a verb that is legible and cheap to polish. Mitigation: art identity and a
     community-first frame.
2. **"In a <200-member demo sub during Dec 9–16 the Goal verdicts are made by bots" (35%).**
   - The forward forecast works solo: it runs simulated "test hedgehogs", so a lone judge still sees their sapling bend tomorrow's route.
   - But the *goal verdict* and the named hedges need real planters, or the history is mostly `u/gardenbot`.
   - *Retirable only by people:* 20–30 recruited gardeners for the 10 days before Dec 8, and a pinned "how the garden grew" post. A risk
     the build can't fix.
3. **"Too many nouns for a first visit: race, sapling, goal, forecast, wilt, root order" (30%).**
   - The page keeps it to two screens, with one number per screen. But a judge who never taps "Plant a sapling →" sees only a slide puzzle.
   - *Retirable:* the race card's main button goes to planting (already so), and the Goal appears in both HUDs.
4. **"The sims model hedgehogs, not humans" (25%).** Every Goal and forecast number comes from simulated racers and planters (`racers()`
   with random skill). Real players may cluster on different routes, which would change both the forecast's honesty and the goal hit rate.
   *Retirable:* compare the sim with 2–3 days of real playtest data in week 2 and retune the forecast's racer model.

**Single highest-leverage change:** recruit the first 25 gardeners before writing the timelapse or flair. Risk 2 is the only one that
decides Reddit-y, and code can't fix it.

**Verdict:** no new ≥35% risk without a mitigation path, apart from the two structural ones every red team has named (1, 2). Under RUBRIC §4
those two are recorded as accepted risks with mitigations in MORNING §5, and Arsh decides on them (MORNING §6).
