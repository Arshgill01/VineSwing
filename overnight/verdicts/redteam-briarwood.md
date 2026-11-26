# Briarwood post-mortem (Dec 17, 2026)

## 1. Why it lost

**R1 (45%): The judge never saw the hook; they played an ice-slide maze.** The judge taps the demo post on a phone, presses Play and swipes a hedgehog around a grid until it bonks hedges. That is an ice-slide puzzle, the verb from Pokemon gyms, in the round's most crowded family (Cubebound, Snip, Gardly, Halve It). Everything that makes Briarwood different happens overnight: saplings grow, hedges wilt, a verdict is posted. A judge working through about 600 entries in one sitting never comes back at 00:00 UTC. The "would have stopped 3 of 7" payoff is a number on a card, not something they feel. Cubebound looked more polished doing the same kind of thing in a single session.

**R2 (35%): Too much scope for 12 days, so it lost on Polish and Delightful UX (the tie-break).** The concept asks for a solver with par, roll physics, recorded-run replay against a sapling you are dragging, a par meter, a Garden Goal, a scheduler that handles growth and wilting, generator saplings, a growth timelapse, a day-by-day history browser, flair ranks and hedge crowning. One developer built it, and every surface ended up 70% done. On a 390px screen the planting act was the worst of it: a finger covers the tile, 22 ghost hedgehogs replay over it, and a meter shows a number. Many judges read "par", "Garden Goal" and "tomorrow's par" as three different targets. In a field where "vibecoded UI" is the most common complaint, the generic panels gave it away.

**R3 (30%): It belongs to the shared-world family, and the community part was parallel play.** "The subreddit keeps one garden" sits in the family that was crowded in Hook, where none of them placed. Its nightly reveal echoes Sunsnap's 00:00 community print, and "your output shapes tomorrow" echoes Daily Siege and Snip. A cooperative target like "make tomorrow's par exactly 11" is abstract. No single player can steer it, so nobody posts "stop planting by the gate." In a sub of fewer than 200 members, hedges named after five playtesters looked like ghosts, which is the opposite of "players must feel others are there."

## 2. Can 12 days fix it?

- **R1: Partly.** Move the payoff into the session. After planting, show tonight's garden right away with every sapling planted so far, and show your hedgehog-catch count updating live. Pin the history scrubber and the crowned hedge on the start screen so a judge sees the garden's life in five seconds. The ice-slide verb is structural. Identity can only come from the garden: hedge age tints, bonk counters, the squash. That has to be shown, not described.
- **R2: Yes, by cutting.** Ship the race, the plant step with replay, the overnight grow and the crowned hedge. Drop the timelapse, the history browser, flair and the Garden Goal. Spend the time saved on art, the bonk feel, and a plant interaction where the tile is offset above the finger.
- **R3: Mostly structural,** but it can be reduced. Show visible traces during the race: today's trails, and named hedges with counts. Replace the collective target with a personal stake (see 3).

## 3. The single change that most raises its chance of first place

**Replace the cooperative Garden Goal with an adversarial gardener score.** Every bonk on your hedge tomorrow is a point for you, the top gardener is crowned in the next race post, and the solver rejects any sapling that makes the garden unsolvable. Planting becomes a short game against the crowd ("trap the most hedgehogs"), not an editor or an abstract meter. That fills the open space for asymmetric make-versus-solve play. It also gives every player a concrete reason to come back tomorrow, and it makes comments personal ("u/x's hedge got me 4 times").

## 4. Why judges would call it "seen before"

- The roll-until-stop verb is a known puzzle mechanic, close to "clone apps of popular games."
- One shared persistent world is the Hook-era family where nothing placed.
- A collective reveal at 00:00 UTC is Sunsnap's move this round, and "today's output becomes tomorrow's level" is Daily Siege and Snip.
- The cosy garden theme with a cute animal overlaps Gardly and Cozoo. If it shipped with emoji or stock tiles, it would also land on the AI-slop list.
