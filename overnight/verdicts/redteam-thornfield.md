# Thornfield post-mortem (Dec 17, 2026)

## 1. Why it lost

**R1. Judges read it as "ice-slide puzzle + shared world": two familiar things joined together (45%).**
On a phone, the first thing the judge does is swipe a hedgehog that slides until it hits a wall. That is the Pokémon ice-cave puzzle that every puzzle app ships. Cubebound, from this same round, is another grid-rolling puzzle with much better gamefeel ("super satisfying"), and Gardly already took the cosy-garden look. The shared-world layer is the family that was crowded in Hook with nine entries and **none placed**. The concept admits this itself: the identity "has to come from the living garden rather than the verb". But the judge meets the verb first and the garden only later.
*Can 12 days fix it?* Only partly. Craft and juice can close the gap with Cubebound. The familiar verb is built into the concept.

**R2. The community payoff happens tomorrow, and the judge only sees today (40%).**
The judge opens a demo subreddit with fewer than 200 members during a week when the app is frozen. They race (fine) and then plant a sapling against "14 of 22 recorded runs" and a "tomorrow's par vs Garden Goal 11" meter. That screen is two abstract numbers on a 390px board. The one real hook, "See it grow tomorrow", never pays off within a single judging session. The garden is also mostly playtester history plus generator saplings, because the judges are the only real players. What they actually experience is a generated slide puzzle with a counterfactual stats screen added on. The judge doesn't see other players there, which is exactly what staff warned against.
*Can 12 days fix it?* Mostly. Ghost hedgehogs from earlier runs rolling during the race, and a "your hedge was bonked N times" notification on the judge's next visit, make other players visible today.

**R3. Puzzles grown by the crowd are badly calibrated, and the build is spread across too many parts (35%).**
Hedges planted by the crowd make boards that are either trivial (a wide-open lawn) or full of dead-ends that look random. Par jumps from day to day, so the puzzle fails "legible, fair, solvable, well-calibrated". The cooperative "par exactly 11" goal is a design-committee target. Nobody actually feels it, and players can't coordinate around it in a tiny subreddit. Meanwhile one developer had to ship two acts, a replay engine, a solver, wilting, timelapses, a history browser, crowned hedges and flair. Each one came out rough, and Polish is a quarter of the score.
*Can 12 days fix it?* Yes, by cutting. Run a solver gate that rejects saplings which seal the maze or push par out of band. Drop the timelapse and the history browser.

## 2. The single change that most raises first-place odds

**Make planting adversarial and scored, not cooperative.** Gardeners compete to place the hedge that bonks the most hedgehogs. Their score is live against the recorded runs now, and against real runs tomorrow. Racers try to escape the crowd's traps. Drop the abstract Garden Goal. This turns act 2 into a game in its own right, which is the open space of "making is itself a short game". It gives the judge a number they understand ("your hedge would trap 14, today's best gardener trapped 19"). It also echoes Tower Race, a past grand-prize winner. It creates comment rivalry ("u/x's hedge is evil") without needing coordination.

## 3. "Seen before" / NOT-looking-for flags

- **Common Ideas / clone:** the slide-until-stop verb is a well-known puzzle mechanic, and Cubebound is next to it in the same round.
- **Collective shared world:** the most crowded family in Hook, with no placings. One garden for the whole subreddit reads as SEISMIC or The Daily Machine with hedges.
- **Theme:** the garden and topiary theme is generic, and Gardly already used it this round.
- **AI slop risk:** a top-down tile garden built quickly with agents tends to come out looking emoji-ish or "vibecoded", the most common criticism this round.
- **Credit:** daily content "born from yesterday's community behaviour" really is open space. The problem is that judges can't watch it happen.
