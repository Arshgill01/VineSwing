# Topiary post-mortem (Dec 17, 2026)

## What the judge saw on a phone
The demo post shows a garden captioned "Built by 63 redditors" in a sub of fewer than 200 members, mostly playtester and generator hedges. They swipe, the hedgehog slides until it bonks, and they finish in 9 swipes against par 8: a tidy 30-second ice-slide maze. Then a second verb appears: drag a hedge onto a dense grid 390px wide, read "+3 swipes", watch a replay. The result card says "See how many hedgehogs bonk it tomorrow." Judges score in one sitting, so the concept's payoff never arrives.

## Reason 1: the community payoff is deferred and thin during judging (45%)
The two honours, Load-Bearing and Devious, the bonk counts and the "who pruned the gate hedge?!" drama all need a day's lag and real traffic. The demo sub has neither. Worn paths from about 10 racers look like noise. Staff want "no ghosts"; the judge meets a garden of ghosts and a promise.
**Can 12 days fix it?** Partly. Seeding real playtest traffic helps; the 24-hour gap between planting and result is structural and needs the design change below.

## Reason 2: it reads as two things judges have already seen (35%)
The verb is the Pokémon ice-cave slide. Same round: Cubebound (rolling on daily grids, praised for gamefeel) and Gardly (garden route puzzle). "Players build tomorrow's level" is the bolt-on that Snip, Daily Siege and Daily Egg already use. "The whole sub tends one shared thing" is the Hook-round family where none of the nine entries placed (The Daily Machine is the nearest match). The spec itself calls the verb its weakest point.
**Can 12 days fix it?** Mostly not; structural. Art and theme soften it only.

## Reason 3: a maze built by committee is uncalibrated, and the session overloads a first-time phone player (30%)
Forty hedges placed by people, many chasing "Devious", produce mazes that are either trivially open or tediously long. The brief asks for "legible, fair, solvable with a well-calibrated difficulty curve". A solo dev cannot hand-tune content that the crowd writes and that has to run unattended through Dec 9–16. The plant/prune switch, ghost-par preview and worn-lawn overlay crowd a small grid, so the first session needs explaining and Delightful UX (the tie-break criterion) suffers.
**Can 12 days fix it?** Largely yes. Reject plants that push par out of band, use big snap targets, drop prune from the demo, juice the bonk.

## The single best change: one persistent garden and an instant verdict
Race and plant in the **same, evolving garden**: today's race map is yesterday's garden plus today's plants and prunes. Then, when the judge drops a hedge, the game replays **today's recorded racer swipe strings** against it immediately: "Your hedge would have stopped 14 of today's 22 hedgehogs, and par goes from 8 to 11." That is an instant skill payoff built from real people's traces, retiring most of Reason 1; the garden "grows alongside a community" for weeks, as staff asked; and the idea moves into the open space of daily content born from behaviour.

## Seen-before / NOT-list flags
- Riff on an existing mechanic (ice-slide puzzles), with Cubebound as a direct comparison in the same round.
- UGC-into-puzzle (Snip, Daily Siege, BridgeDit's own player levels) and the shared-world graveyard from the Hook round.
- AI-slop risk: "Built by 63 redditors" when most hedges come from the generator or playtesters will read as inflated if a judge checks the member count. A generic top-down tile garden is exactly the "vibecoded" look this round has been criticised for.
