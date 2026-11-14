# 06 — Shortlist: five concepts, ranked

**Standard used:** this year's four criteria (`00-the-ask.md` §3), with the Reddit staff statements in `04`
as the strongest evidence. Those statements say:
- Reddit-y is where most entries lose: "experiences that encourage communities to interact with each other,
  create conversations, contribute over time".
- "longer play sessions" are a handicap.
- Judges reward "ease AND intricacy".
- Judges "explore the rest of the subreddit".
- Judges like ideas that "grow alongside a community beyond the daily components".

**Your filter:** one tight loop; depth from combinations and skill, not unlocks; playable in seconds; no card
battlers or tower defence.

**What every one of these must do anyway** (from `03` §5, not repeated below):
- Short sessions.
- A first screen that *is* today's challenge.
- One result card with a next step.
- Daily content served by a scheduler, so nothing needs a code upload during Dec 9–16.
- A demo subreddit under 200 members, seeded with a week of real play before the deadline.
- No free-text user content (Devvit Rules). Shared results posted as comments by the user only on an explicit tap.

No numeric scores, as you asked. Ranking and close calls are at the end.

---

## 1. Spin Rumble

**Premise:** Build a spinning top from three parts and launch it into today's bowl to knock out the reigning champion, who is another redditor.

**First ten seconds:** The post opens on today's bowl with the champion's top already spinning in it, the champion's username and build shown, and one button: **Challenge**. A default build is pre-selected, so the first launch needs no menu. Pull back from your top and release (direction plus power), and it launches into the bowl. For about 12 seconds the two tops clash; drag to lean your top toward or away from the opponent. One top stops or leaves the bowl, and you get a result card: "Knocked out u/x's top in 9.2s" or "Lasted 7.1s. Try another build?"

**Ease and intricacy:**
- *Ease:* one pull-and-release gesture, and a default build so you play before you choose anything.
- *Intricacy:* three slots of four parts each, so 64 builds.
  - **Tips:** sharp (holds the centre), flat (aggressive movement), ball (balanced), rubber (grip and recoil).
  - **Rings:** attack (knockback, bleeds spin), defence (heavy), stamina (light, long-lived), and an odd-shaped one with unstable wobble.
  - **Cores:** spin direction and weight distribution. Same-direction and opposite-direction spins interact differently.
  - **Today's bowl:** steep, ridged, tilted, ice patches, a raised centre. It shifts which builds win, so **there is no single best top**, only a best top for today against this champion.
- *Skill:* launch angle (where you strike first), the power-versus-stability trade-off in the pull, and lean control during the clash (lean too much and you lose spin).
- The simulation is deterministic, so the same build and inputs always give the same result. Outcomes are fair and replayable, and the server can verify them.

**Daily content:** Each day a new bowl is generated from a seeded parameter set (shape, ridges, friction zones, slope), scheduled well past Dec 16. The champion lineage carries over: whoever holds the crown at midnight defends the new bowl. Nothing in the content needs a code change.

**Solo loop:** Trying builds against a fixed opponent on a fixed bowl is a clean experiment. You see exactly what your choice did, then adjust the build or the launch. It works with zero other players because the opponent can be a house top.

**Community layer:**
- *What players leave behind:* their winning top, which becomes the thing everyone else must beat. It shows their name, build and "reign" (defences survived).
- *Who knocked you out:* you can see it, with what build, and take the crown back.
- *Comments:* a daily meta debate. "Rubber tip with the heavy ring is busted on the ridge bowl." "Opposite spin beats the champion's stamina build."
- *Flair:* "Longest reign: 31 defences."
- *A judge exploring the subreddit finds:* one post per day with a **dynasty**, the lineage of champions and how each fell, plus a pinned Hall of Reigns. This is the "player output becomes others' input" pattern from six of the seven grand prizes. It's also the loop that won Kiro (*Tower Race*: beat the owner, become the owner), and it fits Reddit's "meritocracy".

**Empty-subreddit test:** On day one with few players, the champion is a house top with a name and personality ("The Workshop"). We'd seed a week of real champion lineage from playtesters before the deadline, so the history posts exist and the crown has changed hands at least a dozen times.

**What you have to supply:**
- **Feel:** the clash is the whole game. Impact, sparks, hit-stop, the sound-less "weight" of a heavy ring.
- **Tuning:** the part balance is the biggest job. Every part must win somewhere.
- **Art direction:** tactile, toy-like tops with readable silhouettes.
- **Playtesting:** checking that skill shows through the physics.

**The strongest argument that this loses (a judge who wasn't impressed):** "It's Beyblade. I launched twice and couldn't tell whether I lost because of my build, my launch, or physics dice. The build screen is a stat sheet. And the 'community' is a leaderboard with one name on top. I didn't feel I was interacting with anyone."

**Weakest criterion: Daily Content.** A new bowl each day is a modifier, not fresh content. The intrigue has to come from the champion lineage, which only works if people play.

---

## 2. Echo Deep

**Premise:** Fly a bat into today's pitch-black cave by sound. Every ping you make stays faintly lit for everyone, so the whole subreddit maps the cave together while racing to go deepest.

**First ten seconds:** The post opens on darkness. Faint glows show where earlier players pinged, with the cave mouth and your bat at the top. A single contextual hint: "tap to call". Tap, and a ring of light sweeps out and reveals the walls for a moment. Hold and drag to fly. Your first collision ends the run with a card: "Depth 43 m · You charted 6 new chambers".

**Ease and intricacy:**
- *Ease:* tap to see, drag to fly. The darkness explains itself.
- *Intricacy:* before a run, pick **two of five calls**:
  - **Chirp:** wide radius, brief.
  - **Beam:** long and narrow.
  - **Echo:** reveals around corners, delayed.
  - **Flare:** lingers, costs a lot of breath.
  - **Hush:** no call, but faster flight.
- Every call costs breath from a small budget, and different pairs make different players: a beam-and-hush racer and a chirp-and-flare explorer play completely different runs.
- *Skill:* flying with partial information, spending breath well, and reading the community's glow trails. Skill ceiling: high.

**Daily content:** A new cave each day from a seeded generator (branching chambers, stalactites, drips that kill, wind tunnels, deep set-piece chambers), scheduled ahead. The community map is the second kind of daily content: the cave visibly fills with light as the day goes on, then goes dark at midnight.

**Solo loop:** With zero other players you're the first explorer in a dark cave, and that's the intended experience. Sound-as-sight flight is satisfying on its own, and depth is a personal number to beat.

**Community layer:**
- *Two roles emerge naturally:*
  - **Cartographers** (early players) score for chambers they reveal first, which are labelled "charted by u/x" on the map.
  - **Divers** (later players) use the lit map to go deeper.
- This is literally "contribute over time" and "make people want to come back and see what's happening" (Reddit's words).
- *Comments:* route callouts ("left fork at 200 m is a dead end", "flare at the waterfall shows the gap").
- *Flair:* cartographer rank.
- *A judge exploring the subreddit finds:* daily cave posts, end-of-day **map images of the whole lit cave with contributors' names**, and a deepest-dive record board.

**Empty-subreddit test:** It passes better than any other concept: a dark, empty cave is the game working as designed. We'd seed the previous seven days' fully lit cave maps from playtesters, so a judge sees what a cave looks like after a day of the community.

**What you have to supply:**
- **Art direction:** darkness and glow is a cheap but demanding style. It must feel atmospheric, not murky.
- **Bat animation and flight feel:** inertia, flutter.
- **Sound:** optional for judging (audio didn't separate winners), but echolocation is the one concept here where sound is thematically central. You'd want some.
- **Tuning:** cave difficulty and call balance.
- **Playtesting:** readability in the dark.

**The strongest argument that this loses:** "It's a dark Flappy cave. I died in four seconds without understanding why. And the 'map it together' gimmick defeats itself: by afternoon the cave is lit, and the sound-as-sight idea that made it special is gone. Late players are just playing a normal cave game."

**Weakest criterion: Delightful UX.** Darkness fights "legible" and "accessible contrast", and the first death has to feel fair. The late-day fairness problem (lit caves are easier) needs a design answer, such as separate cartographer and diver boards, or pings that fade after a few hours.

**Overlap note:** *Creepy Caves* (procedural horror maze) and *Tellus Ignota* (shared reveal map; didn't place) are the nearest past entries. Neither combines skill flight, echolocation and collective lighting.

---

## 3. Paper Plane Day

**Premise:** Fold a paper plane from three folds and throw it across today's sky to land nearest the target. Your plane stays where it lands, with your name on it.

**First ten seconds:** The post opens on today's spot: a rooftop, a schoolyard, a train platform. The target is visible (a mailbox, a hat, an open window) and dozens of named paper planes are already scattered where they landed. A pre-folded plane sits in your hand. Drag back and release; the plane flies for two to four seconds (wobble, gust, glide, landing). Result card: "4.1 m from the target · #23 today · Refold?"

**Ease and intricacy:**
- *Ease:* one throw.
- *Intricacy:* pick **three of eight folds** across nose, wings, wingtip flaps and tail twist. Each changes lift, drag, stability or curve, and they interact: a delta wing with up-flaps rides updrafts, while a dart with a tail twist curves around a chimney.
- *Today's wind field* (gusts shown by flags and leaves, updrafts off buildings, crosswinds) decides which combination works. There's no universal best plane.
- *Skill:* throw angle, strength, and timing the release to the gusts. Optional bonus targets (through the window) raise the ceiling.

**Daily content:** A seeded "spot + target + wind map" each day, drawn from a palette of locations, scheduled ahead. Three scored throws per day plus unlimited practice.

**Solo loop:** Folding is a tactile experiment and the flight is a small, satisfying show. Mastery comes from reading the wind. It's fun alone, like a darts board.

**Community layer:**
- *What players leave behind:* every scored landing stays as a paper plane in the thrower's colours with their name. Tap any plane to see its fold recipe and copy it.
- *The field's look:* through the day it fills into a visible picture of the community's attempts. This is deliberately **decorative, not physical**, so landed planes don't block later throws (that would be *Knockit*).
- *Comments:* fold recipes shared through an explicit "post my fold" button on the result card (a structured comment, no free text required).
- *A judge exploring the subreddit finds:* daily throw posts and an end-of-day snapshot of each field with hundreds of planes.

**Empty-subreddit test:** A field with no planes looks unfinished. We'd seed it with a week of playtester throws and a few house planes ("the paperboy").

**What you have to supply:**
- **Art direction:** paper-craft is a strong, hand-made-feeling identity, which is the 2.6× trait among winners.
- **Flight feel:** float, wobble, the moment of stall.
- **Tuning:** folds so that each combination has a day it's best on.
- **Playtesting:** checking that the wind is readable.

**The strongest argument that this loses:** "Lovely toy, three throws and I'm done. Tomorrow is the same game with a different backdrop. The community part is wallpaper. I can see names on paper planes, but nothing I do touches anyone else and nothing anyone did touches me."

**Weakest criterion: Reddit-y.** This is the most delightful and immediate of the five, and the most solo. It's the closest shape to Sneakle and SerpenTiles, which Reddit rated highly as solo-first games, but Reddit also says Reddit-y is where most entries lose.

---

## 4. Stormcraft

**Premise:** Fly a sparrow through ten-second storms that other redditors composed. To publish your own storm, you have to survive it first.

**First ten seconds:** The post opens on today's storm, named after its author ("Tuesday Hail by u/x · 61% survive"). Tap to start and drag to fly the sparrow while rain, hail and gusts sweep in patterns for ten seconds. A near-miss sparkles (graze bonus). Result card: "Survived · 14 grazes · #8" or "Downed at 6.3 s · Retry".

**Ease and intricacy:**
- *Ease:* drag to dodge, ten seconds, instant retry.
- *Intricacy as a player:* reading patterns, plus graze scoring (risk and reward) for a high skill ceiling.
- *Intricacy as an author:* compose from **three of six weather emitters** (sheets of rain with a gap, spiralling hail, aimed gusts, lightning lanes, sweeping wind walls, delayed downbursts) with a few parameters each. Combinations make storms that are fair, fiendish or beautiful.
- **Survive-to-publish rule** (from Trackmania): every published storm is provably survivable.

**Daily content:** Players produce it. At midnight a scheduler picks "today's storm" from yesterday's submissions with completion rates in a fair band (for example 20–70%), so calibration is automatic. A house queue covers quiet days. No code changes needed.

**Solo loop:** Ten-second dodge runs with graze scoring are a pure skill loop, fun alone. The house storm queue means there is always something to play.

**Community layer:**
- *What players leave behind:* storms. Authors have their own leaderboard ("storms that downed the most sparrows", "best-rated storm").
- *Comments:* "I got 30 grazes on u/x's Cathedral", or authors taunting survivors.
- *A judge exploring the subreddit finds:* a feed of storm posts, each with its author and survival rate, plus a daily featured storm.
- This is Reddit's top-stated lever ("Apps that lead to more posts are the ones that win").

**Empty-subreddit test:** It depends heavily on authors. We'd seed 50+ house storms (you design them; they also set the style) and a week of playtester-authored storms.

**What you have to supply:**
- **Art direction:** the weather and sparrow theme has to make it read as "storm", not "bullet hell", or it lands in the space-shooter pile.
- **Feel:** sparrow movement, graze feedback.
- **Tuning:** emitter limits so storms can't be unfair, plus the house storm set.
- **Playtesting:** newcomer difficulty, and checking the authoring tool is usable on a phone.

**The strongest argument that this loses:** "It's a bullet-hell with a weather skin. Bullet hell is niche and punishing, and I died three times in a row on a storm some player made too hard. The authoring tool is a second game I didn't want to learn. Two modes, and neither is as tight as the brief asks."

**Weakest criterion: Delightful UX.** Newcomer difficulty, plus a second mode (authoring) that adds a system against your own "one tight loop" rule. The author mode is what makes it Reddit-y, so it can't simply be removed.

---

## 5. Shepherd's Trial

**Premise:** Pick two sheepdogs with different herding styles and pen today's flock as fast as you can. The flock behaves differently every day.

**First ten seconds:** The post opens on a hillside with a grazing flock, a pen with a gate, and two dogs at your feet. Hint: "drag a dog". The dog runs to the point and the flock flows away from it; you discover the herding pressure by doing it. The timer starts on first move. Result card: "Penned in 38.2 s · #12 · Today's flock: skittish".

**Ease and intricacy:**
- *Ease:* drag a dog. The flock's reaction is the tutorial.
- *Intricacy:* five breeds, so ten pairs, and each pair plays differently:
  - **Eye dog:** slow, steady pressure.
  - **Heeler:** fast, scatters.
  - **Huntaway:** pushes from range by barking.
  - **Header:** circles to the front.
  - **Collie:** balanced.
- *The flock's temperament of the day* (skittish, stubborn, curious, led by a ram, lambs that wander) changes which pair works, and flock behaviour is emergent.
- *Skill:* positioning and pressure. Real sheepdog trials are a lifelong mastery sport.

**Daily content:** A seeded field (gates, a river crossing, a split pen) plus a seeded flock temperament each day, scheduled ahead.

**Solo loop:** Moving a living flock is satisfying by itself, and the feel is the whole game. It works with zero players.

**Community layer:**
- *Leaderboards split by dog pair* show the day's meta ("Huntaway + Header owns stubborn flocks").
- *Sharing:* replays shareable as a comment.
- *A judge exploring the subreddit finds:* daily trial posts and best-run replays.
- **This is the thinnest community layer of the five.** Players don't leave anything for each other except times.

**Empty-subreddit test:** Fine to play, but there's nothing to explore; leaderboards with seeded playtester runs are all a judge sees.

**What you have to supply:**
- **Animation:** flock and dog animation is most of the charm and hard to get right.
- **Feel:** flock behaviour has to feel alive, not random.
- **Tuning:** breed balance across temperaments.
- **Playtesting:** readability of the flock's pressure.

**The strongest argument that this loses:** "Nothing about this needs Reddit. It's a herding sim with a leaderboard, and the flock felt random, so I couldn't tell whether the dogs or the sheep decided my time. Also, didn't someone already enter a dog herding game?"

**Weakest criterion: Reddit-y.** It also carries an **overlap flag**: *Herding Catz* (Daily Games 2026, didn't place) is "a dog rounding up cats into a pen". The reworked core (dog-pair combinations, a daily flock temperament, trial courses) is different, but the one-line pitch isn't.

---

## Ranking

1. **Spin Rumble**: the closest match to what you love in Clash Royale. A real build decision with no single best answer, a skill layer on top, and a meta that shifts daily. Its community layer is the one proven in a past win: your output (the champion top) is everyone's input, and it's meritocratic, which is in Reddit's own definition of Reddit-y. It's also short-session by nature.
2. **Echo Deep**: the best fit with Reddit's stated priorities (contribute over time, come back and see what's happening, explore the subreddit) and the strongest daily content. It passes the empty-subreddit test best. Combinations are lighter (two of five calls) than Spin Rumble's, and the dark-screen UX is the biggest execution risk on the list.
3. **Paper Plane Day**: the most instantly delightful and the most hand-made-looking, with good combination depth. Its community layer is decorative, though, and that's the criterion Reddit says decides most entries.
4. **Stormcraft**: the strongest community engine (player-made content as the daily feed) and a high skill ceiling. But it's two modes, it's punishing for newcomers, and it sits next to the shooter pile.
5. **Shepherd's Trial**: wonderful feel potential and real combination depth. But it has the thinnest Reddit-y layer and a one-line pitch that overlaps a past entry.

## Close calls

- **1 vs 2 was the closest call.** Spin Rumble wins on your taste (combinations, skill, Clash-like meta). Echo Deep wins on Reddit's own evidence (Reddit-y, daily content, the empty-subreddit test). If you weight the r/Devvit admin statement above your taste, swap them.
- **3 vs 4 was close.** Paper Plane is better on Delightful UX, the tie-breaker criterion; Stormcraft is better on Reddit-y, the criterion most entries fail. I put delight first because Stormcraft's second mode breaks your one-loop rule.
- **4 vs 5 was not close.** Shepherd's Trial's weakest criterion is the one Reddit says most entries lose on, and it carries an overlap flag.
- **Top three vs bottom two:** the gap is that the bottom two each need a second system (authoring) or have no community layer. The top three each have one loop with community built in.
