# Post-mortem: One Hedge (no placement, Dec 17 2026)

## 1. Why it lost

**R1. It read as an ice-slide maze with a crowd-sourcing bolt-on (45%).** "Roll until you hit a wall, fewest moves, grab the items" is the Pokémon ice-path / mobile "roll maze" puzzle. In the same round Cubebound (a cube rolled across daily grids, praised for its "game feel") had already set the bar for polish on grid-rolling puzzles. The community layer is also familiar: "my output becomes your puzzle" (Snip, Daily Siege, Daily Egg) and "the subreddit builds one shared thing" (the shared-world family from the Hook round, where none of the entries placed). The judges scored a riff on a known genre plus two patterns they already knew. Nothing in it was extremely unique.

**R2. The Reddit-y payoff came a day late and the judge never saw it (40%).** On a phone in a demo subreddit of fewer than 200 members, the judge races a maze built from playtesters' hedges and generator filler. Nothing says "a community built this". The tags are too small to read at 390px. The judge then drags one hedge onto a crowded grid, sees "+3 swipes", and that's the end. The hedge only matters tomorrow, and most judges play once. During judging week (Dec 9–16) the subreddit had almost no planters, so the daily mazes were mostly generator hedges: technically "daily", but not visibly human. In-session the shared state never changed in front of the judge, so they saw no "visible actions" and had no reason to feel they'd miss something.

**R3. The community mazes were cluttered and adversarial, which hurt UX and Polish (35%).** Rewarding "most devious planter" meant every hedge pushed toward frustration, held back only by the solvability check. By day three the garden was a dense field of small sprites with name tags. Routes were hard to read on a phone, and the run felt like brute-force swiping rather than route-reading. Dragging a hedge onto an exact cell was fiddly on touch. A solo 12-day build also landed at the round's most common criticism: a green grid with generic UI that looked "vibecoded".

## 2. Can a 12-day build retire them?

- **R1: Mostly structural.** Art (topiary, hedgehog squash and dust) can win on look, but the core verb is still ice-sliding. Retiring it means changing the rules, not the polish. One option is hedge types the planter chooses (bouncy, thorny, gap), but that adds rules, and Snip has already shown that hard-to-learn rules cost entries.
- **R2: Retirable.** (a) Put the growing garden first: open on a 5-second timelapse of yesterday's hedges going in, with names. (b) Let the judge race the live garden straight after planting. (c) Before judging, recruit 20–30 real planters and keep several days of crowned "devious hedge" archive posts so the subreddit looks inhabited. The weak spot is that daily content during judging week still depends on real people turning up.
- **R3: Partly retirable.** Cap hedges per garden, keep par inside a band, snap placement to a large touch target, and hide tags until tapped. Fixing the incentive (see §3) is the real cure.

## 3. Single highest-leverage change

**Score planters on how load-bearing their hedge is, and pay that off in the same session.** A hedge scores when other racers use it as a stopping point on their best routes ("your hedge stopped 41 hedgehogs"), not when it adds swipes. After planting, the judge races the live garden right away and sees ghost trails bonk off their hedge as others play. This gives the judge a visible shared-state change in one session. Mazes get built cooperatively from clever stops instead of junk walls. And it creates a mechanic the field hasn't seen: placing one piece that the whole crowd's routes depend on.

## 4. "Seen before" / NOT-looking-for flags

- "Clone apps of popular games / riff on any existing game concept": ice-sliding puzzle.
- Spatial/tile puzzle is the most crowded family this round. Cubebound is the direct neighbour.
- The collective-shared-world family was crowded in the Hook round and none of it placed.
- "Output becomes puzzle" and "everyone builds one artefact" are both bolt-ons the landscape already lists as convergent.
- AI slop risk: a top-down grid with tiny text labels on a 390px viewport fails "fit the UI in the viewport, accessible".
- It is not on-the-nose Reddit theming, trivia, a platformer or storytelling, so it is clear of those.
