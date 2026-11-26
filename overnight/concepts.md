# Phase 2 — Wide, diverse generation (44 concepts) and hard gates

Written 2026-11-25, ~16:25–17:00 UTC. None of these is a polish of, or variant on, the old five (Spin Rumble, Echo Deep,
Paper Plane Day, Stormcraft, Shepherd's Trial). Concepts that drift toward them say so and are cut.

**Design targets from evidence (`research/07` §2, `research/03` §0b):**
- "Players must feel others are there, even asynchronously. Visible actions · Persistent traces · Shared state changes
  · **No ghosts, no parallel play**" (Reddit staff, jam spec).
- "communities … interact with each other, create conversations, contribute over time … come back and see what's
  happening" (Admin).
- "Apps that lead to more posts are the ones that win" (Staff Engineer).
- Crowded this round: solo physical-metaphor puzzles, plus "your output becomes a puzzle" and "merged community print" bolt-ons.
  Crowded earlier: one-shared-object worlds (none placed), raid loops, social-guess spectrums, trivia.
- During judging the app is **unapproved**, so it can't post or comment *as the user* or cross-post. Community has to
  live inside the app and in app-made posts in the demo subreddit.

## Axes and the values used (each value used by at most ~5 concepts)

| Axis | Values (code) |
|---|---|
| **Social structure** | S1 solo + others' traces · S2 setter/solver asymmetry · S3 everyone-vs-everyone simultaneous (game theory) · S4 co-op relay · S5 crowd vs champion · S6 flair factions · S7 democracy (votes change the game) · S8 market/economy · S9 the crowd *is* the board |
| **What the community builds or decides** | B1 tomorrow's puzzle · B2 a shared map/structure · B3 a gene pool or collection · B4 the rules · B5 a canon/ranking · B6 a language · B7 nothing persistent (control) |
| **How today's challenge is born** | P1 generator · P2 yesterday's *behaviour* · P3 explicit player creation · P4 vote · P5 calendar/real world · P6 the reigning champion |
| **Core verb** | place · cut/prune · draw · route · allocate · cross/breed · spot · deduce · aim/time · compose · dig · pack |
| **Shareable artefact** | result card · named object in a shared place · replay/timelapse · law/record · image |
| **Reddit-native hook** | votes · flair · app-made posts · usernames on shared things · snoovatars · comment-worthy contested state |

Each entry gives the premise, the first ten seconds, the daily content source, why it's Reddit-y beyond a leaderboard, and ease vs intricacy.
The gate results (G1 overlap, G2 content and session, G3 buildable, G4 empty sub, G5 Arsh's taste, G6 rules) are in the table at the end.

---

### A. Democracy and rules (S7, B4)

**1. House Rules** (S7 · B4 · P4 · place/aim · law · votes). A 45-second arcade score attack (a small orb
gathering sparks in an arena). Every day the subreddit votes **one new law** into the game from three proposals ("sparks
flee you", "walls bounce", "gravity points to the last spark"). Laws stack and can be repealed. First 10 s: the arena
is already running in the feed, with today's laws printed like a parliament ledger. Tap to play. Daily: the vote is the
content, so the game is literally different every day *because of the community*. Reddit-y: votes change the shared
game; "Law #14, passed 61–40, proposed by u/x" is a persistent trace; comments argue about laws. Ease: one thumb, instantly
readable. Intricacy: combinations of laws produce new strategies.

**2. Nomic Board** (S7 · B4 · P3 · compose · law · votes). A turn-based grid puzzle whose rules players *propose* from
a rule grammar ("when X, Y"). Same democracy hook as #1, but on a puzzle rather than an arcade core. The grammar UI is
heavy.

**3. Constitution** (S6+S7 · B4 · P4 · allocate). Flair factions each hold a seat block. The daily game is a quick bargaining
round to pass a law that favours your faction's playstyle in tomorrow's game. Political overtones.

### B. The community authors tomorrow, cheaply (B1, P2/P3)

**4. One Wall** (S9 · B1/B2 · P3 · place → route · usernames on walls). "Everyone adds one wall. Tomorrow, everyone
runs the maze." Placing a wall is a 10-second optimisation: where does one wall add the most detour while keeping the
maze solvable? A live counter shows "+9 steps". Tomorrow's post is the maze all of today's redditors built, raced for
time, with a timelapse of it being built. First 10 s: today's half-built maze in the feed, with "Your wall" glowing under your thumb.
Reddit-y: authoring costs one tap; every wall carries a name ("who blocked the east hall?!"). Ease: tap. Intricacy:
graph reasoning plus the race.

**5. Trampled** (S9 · B1 · P2 · route · heatmap). Cross a meadow to collect today's flowers. Tomorrow, wherever the
most people walked turns to mud. The crowd's habits become the hazards; out-think the herd.

**6. Desire Paths** (S9/S4 · B2 · P2 · route · named paths). A cooperative mirror of #5: ground hardens where people walk,
so trails emerge over the week. "u/x blazed the river trail."

**7. Saboteur's Course** (S2 · B1 · P3 · place). Everyone places one trap on tomorrow's obstacle course. You score
when runners hit your trap; runners score by dodging. Close to Tower Race and Ghost Rally.

**8. Crowd Crossword-Shape** (S9 · B1 · P3 · place). Each player places one black square in tomorrow's crossword grid.
Needs a word fill. Free-text clues are banned.

### C. Setter vs solver, where setting is itself a short game (S2)

**9. Forgery** (S2 · B5 · P3 · spot / alter · image · usernames). Spot the difference, made by redditors. Today's
painting (a dense illustrated scene) is the "original". **Forge**: make exactly three subtle alterations from a kit
(move, recolour, remove, swap) and try to fool people. **Inspect**: find the three changes in someone's forgery within
30 s. Forgers earn for every inspector they fool; inspectors climb an "eagle eye" rank. First 10 s: two paintings side
by side, "find 3", and a tap. Reddit-y: r/FindTheSniper-style comment struggles; flair for master forgers; each daily
painting post lists its forgers. Ease: the most universal casual mechanic. Intricacy: forgers learn what people overlook.

**10. Contraband** (S2 · B7 · P3 · pack / deduce). Smugglers pack a suitcase grid to hide one contraband shape.
Inspectors get three X-ray scans (row/column density readouts) and must tap the contraband. Tomography deduction on both
sides. Hard to read in 10 seconds.

**11. Strata** (S2+S4 · B2 · P2/P3 · dig / bury · artefact with name and date). Today you dig yesterday's layer
(deduction with ground-radar readings), then bury one artefact for tomorrow's diggers. Each day is a geological layer of the
subreddit's history. Shares the excavation theme with *DigDigDig* and *The Dig*.

**12. Pinstack** (S5 · B7 · P6 · pick · flair belts). Lockpicking: single-pin pick today's lock; open it and you
design tomorrow's lock from pin types. r/lockpicking-style belt ranks as flair. A niche-hobby identity.

**13. Warden** (S5 · B1 · P6 · route · crown). Turn-based stealth: today's prison was designed by yesterday's best escapee
(five guards with patrols, verified solvable). Escape, then design. The Tower Race structure in puzzle form.

**14. Pointer** (S2 · B7 · P3 · compose · pictures). Codenames meets Dixit: pick one picture from your hand to steer
others to your secret three on today's 16-picture board. Needs a large art library. Party-game riff.

**15. Camouflage** (S2 · B7 · P3 · paint / spot). Paint a chameleon's pattern to hide it in today's scene; others find it.
Freehand painting is effectively free expression, which needs moderation.

### D. Everyone vs everyone, simultaneously (S3)

**16. Field Marshal** (S3 · B5 · P1/P2 · allocate · meta chart). Colonel Blotto, daily: split 100 soldiers across
today's five castles (each worth different points), then fight **every other player's army** at once. Your score is
your record against the whole subreddit. Yesterday's meta is published ("the crowd stacked the 9-point castle"), so today is
a guessing war about the crowd. 10-second play, deep second-guessing. Reddit-y: every allocation changes every other
player's score; the comments are strategy talk. Weakness: no execution skill, and close to the "Lowest Unique" mind
game Arsh cut.

**17. Sealed Bids** (S3 · B3 · P1 · allocate). Daily sealed-bid auction for set pieces; resolves at midnight. A Blotto
variant with collection overtones.

**18. Garbage Day** (S3 · B1 · P2 · place). Async puzzle-battle: clear lines on your board to send junk to random other
players' boards for tomorrow. A Tetris riff.

**19. Market Morning** (S8 · B2 · P2 · compose). Craft goods (combinations) to sell into real demand created by other
players' orders. Candy Merge did order-filling between redditors.

### E. The gene pool and the collection (B3)

**20. Pollen** (S1+S9 · B3 · P1 + community pool · cross/breed · flowers with names). Breed today's target bloom
(for example "striped, violet, double-petal") by crossing your seedling with flowers **other redditors grew**. Traits
follow simple visible rules (each trait comes from one parent; some dominate). Every flower you grow joins the
community garden as a possible donor, with your name on it. First 10 s: the garden in the feed, today's target in a
frame, and "tap a flower to cross it". Daily: a new target from a generator, checked as reachable from the current pool.
Reddit-y: the gene pool is literally everyone's work; rare genes make people famous ("who has the double-petal?!"); the
garden changes all day. Ease: tap two flowers. Intricacy: inheritance planning over 3–5 generations.

**21. Menagerie** (S1 · B3 · P1 · cross). Creature breeding like #20, but animals. Pet territory (krawlings) without the care loop.

**22. Grove** (S1 · B2 · P1 · cut/prune · tree). Bonsai: prune three branches so that after an overnight growth
simulation the tree matches today's silhouette. Everyone's trees stand in the subreddit's grove. Planning a growth
sim is fresh; the community layer is a display.

**23. Seed Vault** (S8 · B3 · P1 · trade). Trade seeds between redditors to complete a collection. The trading UI is heavy, and it's an economy.

### F. The crowd as the board (S9)

**24. Crowd** (S9 · B2 · P2 · spot · snoovatars). Today's crowd scene (a beach, stadium or parade) is made of the
**snoovatars of everyone who played yesterday**. Find three named redditors in the crowd. Tomorrow you are in it. A
"find yourself" moment, and the brief names snoovatars. Where's-Waldo riff; visual search on a 390px phone is
fiddly.

**25. Choir** (S9 · B2 · P2 · compose). Each player adds one note to the subreddit's nightly chord progression. A toy.

**26. Murmuration** (S9 · B2 · P2 · aim). Fly your bird. Everyone's recorded flights are replayed together as a flock that
spells out a shape. That's ghost play, which the staff spec rejects.

**27. Sandpile** (S9 · B2 · P2 · place). Add grains to one shared sandpile; you take credit for the avalanches you trigger.
Another one-shared-object game, a crowded family.

### G. Co-op relay (S4)

**28. Relay Heist** (S4 · B2 · P1 · time). Each player clears one stage of today's heist; the vault opens when the
community clears all the stages. Overlaps the *Heist* concept post.

**29. Expedition** (S4 · B2 · P1 · route). The subreddit's caravan crosses a continent over a week, one route puzzle
per player per tile. A shared-world journey.

**30. Bucket Brigade** (S4 · B2 · P1 · time). Pass water along a chain to save the village; your throw has to land in
the next player's bucket. Ghost-ish.

### H. Crowd vs champion (S5)

**31. Codebreak** (S5+S9 · B7 · P6 · deduce). The reigning champion sets a code. Every guess anyone makes, and its feedback, is
public; whoever cracks it sets the next code. Shared-evidence Mastermind. *Cluepool* tried the shared-clue idea.

**32. The Hill** (S5 · B7 · P6 · aim). King of the hill in physics. That's Spin Rumble's structure, so it's **cut as a
variant**.

### I. Factions (S6)

**33. Tide Wars** (S6 · B2 · P1 · any). Flair teams turn daily puzzle results into territory on a shared map. A layer,
not a game.

**34. Two Kitchens** (S6 · B1 · P3 · compose). Each flair team builds tomorrow's puzzle for the other team.

### J. Calendar and real world (P5)

**35. Almanac** (S1 · B7 · P5 · aim). Today's real moon phase and sunrise set the physics of a daily sky puzzle.
Gimmicky.

**36. Weathervane** (S3 · B7 · P5 · predict). Predict tomorrow's weather. Needs an external API, and approval.

### K. Discovery and knowledge (B5, B6)

**37. Lexicon** (S2+S7 · B6 · P3/P4 · compose glyph · language). The subreddit invents its own written language:
each day, compose a glyph for today's concept from stroke primitives; others guess the meaning; the best-guessed glyph becomes canon.
Draw-and-guess family.

**38. Skip Hunters** (S1+S9 · B5 · P1 · route · named skips). Speedrun culture: each daily course hides shortcuts.
The first redditor to find a skip names it, and after that everyone can see it. Handmade secrets every day are a
heavy content load.

**39. Field Guide** (S1 · B5 · P1 · spot). Spot and log today's creatures; the community completes the field guide.
A collection checklist.

**40. Cartographer's Guild** (S4 · B2 · P1 · draw). Survey an island together. Close to Echo Deep's "map the cave
together", so it's **cut as a variant**.

### L. Others and controls

**41. Tierlist Duel** (S3 · B5 · P1 · sort). Rank today's ten items; score by matching the crowd. A social-guess family.

**42. Fuse** (S9 · B2 · P2 · place). Everyone places one firework charge on tonight's shared fuse board; the midnight show
is a chain reaction, and your charge scores by how many others it ignites. Toy-like.

**43. Mobile** (S1 · B7 · P1 · place). A Calder balance sculpture: hang today's shapes so the mobile balances.
A statics puzzle with a thin community layer.

**44. Pass the Parcel** (S4 · B7 · P1 · time). Keep a hot parcel alive across a chain of players' turns. That
needs concurrency.

---

## Hard gates

✓ = pass, ✗ = fail (the first failing gate is the reason given), ~ = marginal with a note.

| # | Concept | G1 overlap | G2 content/session | G3 build | G4 empty sub | G5 taste | G6 rules | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | House Rules | ✓ no rule-voting skill game found in 07 or 02 | ✓ | ✓ one arcade engine plus modular laws | ✓ seeded law history; votes work with 3 voters | ✓ | ✓ | **PASS** |
| 2 | Nomic Board | ✓ | ✓ | ✗ rule grammar plus solver plus UI in 12 days | ~ | ~ | ✓ | CUT (G3) |
| 3 | Constitution | ✓ | ✓ | ~ | ✗ factions need numbers | ✗ two loops | ~ political | CUT (G4) |
| 4 | One Wall | ~ mazes exist (Detour, MarbleMazes); community-built maze not found | ✓ | ✓ | ✓ seeded walls; a judge's wall applies instantly | ✓ | ✓ | **PASS** |
| 5 | Trampled | ✓ | ✓ | ✓ | ✗ needs volume for heatmap signal; a lone judge sees noise | ~ mind game | ✓ | CUT (G4) |
| 6 | Desire Paths | ✓ | ✓ | ✓ | ✗ same, trails need traffic | ~ | ✓ | CUT (G4) |
| 7 | Saboteur's Course | ✗ Tower Race / Trap Makers / Ghost Rally | | | | | | CUT (G1) |
| 8 | Crowd Crossword | ✓ | ✗ clues need free text | | | | | CUT (G2) |
| 9 | Forgery | ~ spot-the-difference is a known genre; player-made forgeries not found in 07 | ✓ | ~ needs a scene and art kit (G3 risk: art) | ✓ seeded forgeries by dev and playtesters | ✓ | ✓ alteration kit, no free text | **PASS** |
| 10 | Contraband | ~ Papers Please feel (Not On The List, ModDesk) | ✓ | ✓ | ✓ | ✗ fails "playable in seconds" | ✓ | CUT (G5) |
| 11 | Strata | ✗ excavation done twice (DigDigDig, The Dig); deduction-dig reads as Minesweeper | | | | | | CUT (G1) |
| 12 | Pinstack | ✓ | ✓ | ~ feel-heavy | ✓ | ~ learn time > 10 s | ✓ | PASS (marginal) |
| 13 | Warden | ~ Tower Race structure | ✓ | ~ solver plus stealth AI | ✓ | ✓ | ✓ | PASS (marginal) |
| 14 | Pointer | ✗ Codenames/Dixit riff | | ✗ art library | | | | CUT (G1) |
| 15 | Camouflage | ✓ | ✗ free-form painting needs moderation | | | | | CUT (G2) |
| 16 | Field Marshal | ✓ (no Blotto in 07 or 02) | ✓ | ✓ trivial | ✓ bots plus few players still interact | ✗ no execution skill; Arsh cut Lowest Unique for this | ✓ | CUT (G5). Kept as a **layer** idea |
| 17 | Sealed Bids | ✓ | ✓ | ✓ | ~ | ✗ same as 16, plus collection grind | ~ | CUT (G5) |
| 18 | Garbage Day | ✗ Tetris riff | | | | | | CUT (G1) |
| 19 | Market Morning | ✗ Candy Merge (orders between redditors) | | | | | | CUT (G1) |
| 20 | Pollen | ✓ no breeding game in 07 or 02 | ✓ | ✓ 2D flower renderer from trait params; Redis pool | ✓ founder flowers seeded; a judge's flowers join instantly | ✓ | ✓ | **PASS** |
| 21 | Menagerie | ~ pet family | ✓ | ✗ creature art per trait combination | | | | CUT (G3) |
| 22 | Grove | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | PASS (weak community layer) |
| 23 | Seed Vault | ✓ | ✓ | ✗ trading UI and economy balance | | ✗ grind | | CUT (G3) |
| 24 | Crowd | ~ Where's Waldo riff | ✓ | ~ snoovatar fetch + scene compositing | ✗ "yesterday's players" is tiny on day one; padding with NPCs fakes it | ✓ | ✓ | CUT (G4) |
| 25 | Choir | ✓ | ✓ | ✓ | ✓ | ✗ toy | | CUT (G5) |
| 26 | Murmuration | ✗ ghost play (staff: "no ghosts") | | | | | | CUT (G1, staff spec) |
| 27 | Sandpile | ✗ one-shared-object family (SEISMIC, DigDigDig) | | | | | | CUT (G1) |
| 28 | Relay Heist | ✗ Heist concept post | | | | | | CUT (G1) |
| 29 | Expedition | ~ AGAAT, shared world | ✓ | ✓ | ✗ needs a chain of players | | | CUT (G4) |
| 30 | Bucket Brigade | ✗ ghost-ish | | | | | | CUT (G1) |
| 31 | Codebreak | ~ Cluepool | ✓ | ✓ | ✗ the round ends when cracked; a lone judge sees a solved or empty board | ~ | ✓ | CUT (G4) |
| 32 | The Hill | ✗ variant of Spin Rumble | | | | | | CUT (rule: no variants) |
| 33 | Tide Wars | ✗ layer, not a game | | | | | | CUT |
| 34 | Two Kitchens | ✓ | ✓ | ✓ | ✗ needs two populated teams | | | CUT (G4) |
| 35 | Almanac | ✓ | ✓ | ✓ | ✓ | ✗ gimmick, no community | | CUT (G5 / Reddit-y) |
| 36 | Weathervane | ✓ | ✓ | ✗ external API approval | | | | CUT (G3) |
| 37 | Lexicon | ✗ draw-and-guess family (Oneline, Sketchy, Artooz) | | | | | | CUT (G1) |
| 38 | Skip Hunters | ✓ | ✓ | ✗ handmade secret-laden level daily | | | | CUT (G3) |
| 39 | Field Guide | ✓ | ✓ | ✓ | ✓ | ✗ checklist / collection grind | | CUT (G5) |
| 40 | Cartographer's Guild | ✗ variant of Echo Deep | | | | | | CUT (rule) |
| 41 | Tierlist Duel | ✗ social-guess family (Hivemind etc.) | | | | | | CUT (G1) |
| 42 | Fuse | ✓ | ✓ | ✓ | ✓ | ✗ toy (Firework Shell was cut for this) | | CUT (G5) |
| 43 | Mobile | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | PASS (thin community layer) |
| 44 | Pass the Parcel | ✓ | ✓ | ✗ needs concurrency | ✗ | | | CUT (G3) |

**Survivors (8):** House Rules, One Wall, Forgery, Pollen, Pinstack, Warden, Grove, Mobile.

**Seeding for the bracket (my judgment, marked as such):** the four survivors with a community mechanism *built into
the loop* go first: House Rules, Pollen, One Wall, Forgery. Pinstack, Warden, Grove and Mobile have their community
layer bolted on, which is exactly the weakness Reddit names. I won't send all eight to three judges each (that would
be 21 judge calls for a bracket whose bottom half I already expect to lose). Instead the bottom four go through one
batched gauntlet against the top four. A bottom-four concept that wins its gauntlet pair enters the bracket.

---

## Round 11 broadening (2026-11-26, main thread): new core verbs inside the winning structure
The structure is fixed: every player adds one piece to tomorrow's shared level, plus a shared daily goal, plus a forward forecast.
Only the verb changes, to attack the recurring "familiar ice-slide" risk (all six red teams).

| # | Verb / concept | Gate result |
|---|---|---|
| B1 | **Night Garden**: tap-step stealth past owls whose gaze cones turn each step; each player perches one owl for tomorrow | PASS. Deterministic, legible (lit cells), not ice-slide. Risk: slower than a swipe |
| B2 | Hex roll: Briarwood on a hex grid, 6 swipe directions | CUT (G2 UX): diagonal swipes are unreliable on phones; the novelty is cosmetic |
| B3 | Breakable hedges: each bonk trims a hedge, so your run edits the maze | CUT (G1): breakable-block slide puzzles are a genre staple, and it makes the scored race state-dependent |
| B4 | Arrow tiles: each player places one conveyor arrow; tomorrow's hedgehog follows arrows and you choose only the start | CUT (G5): almost no execution skill |
| B5 | Flick golf through community-placed bumpers | CUT (G1 / evidence): minigolf is crowded, and PP's prototype showed physics flicks feel like luck under thumb noise |
| B6 | Lantern mirrors: each player places one mirror; race to light the lamps in fewest rotations | CUT (G5): a rotation puzzle with no race feel; mirror/laser puzzles are common |

Only B1 survives. Write-up: `writeups/night-garden.md`.
