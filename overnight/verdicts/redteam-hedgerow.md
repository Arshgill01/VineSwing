# Hedgerow post-mortem (Dec 17, 2026)

## 1. Why it lost

**A. On a phone it read as "an ice-slide puzzle with a hedgehog": 45%.** The judge sees a top-down tile grid, a sprite at a gate, and "Swipe." It rolls until it bonks something (a Pokémon-ice-cave verb). The same batch had Cubebound (a polished rolling-grid daily) and Gardly (a cute garden route puzzle), in the crowded spatial-puzzle family. "u/x's hedge · bonk #42" is tiny text at 390px. Nothing in the first 10 seconds shows it's new.
*Can 12 days fix it?* Partly. A signature bonk (squash, sound, the planter's name shown big) helps, but the verb is structural.

**B. The living garden doesn't show up in a judging week: 35%.** The demo sub has under 200 members, and the developer is locked out Dec 9–16. Few people plant, so generator saplings fill the garden. The judge races a generated maze tagged with playtesters' names. Staff ask for "no ghosts", but every trace here belongs to one. The crowd-shaped part only pays off on days 2–4, after the judge's sapling grows, and most judges play once or twice. The Hook round's shared-world entries (Daily Machine, Terrarium, SEISMIC) promised the same thing, and none placed.
*Can 12 days fix it?* Partly. A seeded history and the instant "stopped 3 of 7" soften it. A thin demo community is structural.

**C. Act 2 is a dashboard, not a game, and it rewards griefing: 30%.** Planting lays 22 replayed paths over a small grid while a finger drags a tile. That's cluttered, and act 1's swipe fights the feed scroll. "Stopped 14 of 22" says the score is for blocking, so the best move is to wall off the exit. Then the solver has to veto placements, or par jumps around. The judge can't tell whether planting is a puzzle, a vote or a chore, so the feature that sets Hedgerow apart scores as friction.
*Can 12 days fix it?* Yes. It's a design problem (see 2).

## 2. The single change that most raises first-place odds

Turn planting into a scored mini-puzzle. Each day, post a **gardening brief** with hard limits, such as "raise par by exactly 1 without sealing an apple" or "open a second exit route". The solver checks the brief live while the player drags. The next day, planters score real bonks on hedges that kept the garden solvable. That gives Head Gardener flair a basis in skill, shuts out griefing, and fills the open space in the landscape: a game where making is itself a short game, not an editor. Two skill loops feeding each other is the BridgeDit "ease AND intricacy" that judges praised.

## 3. "Seen before" or NOT-looking-for flags

- **Common Ideas / "riff on an existing concept":** ice-slide mazes are a genre staple, so the "extremely unique" bar applies, and the verb doesn't clear it.
- **Converging bolt-ons:** "your sapling shapes tomorrow's map" looks like Daily Siege (voted maps become tomorrow's siege) and Snip (your output becomes a puzzle).
- **Crowded shared-world family:** "the subreddit keeps one living X" (chook, Terrarium, Daily Machine). Only chook won, on charm rather than skill.
- **Theme overlap:** Gardly already did a cute daily garden puzzle, so a tired judge may file the two together.
- **Not flagged:** no on-the-nose Reddit theming, no trivia, no free text. The AI-slop risk only bites if the topiary art comes out as generic tiles or emoji.
