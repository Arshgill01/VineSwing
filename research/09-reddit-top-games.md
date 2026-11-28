# 09 — Top Games on Reddit’s Games Surfaces (Snapshot: 2026-11-28)

## Access & Methodology Notes
- **Direct HTTP limits (read-only):** `reddit.com` returns `HTTP 403` to non-browser requests from this VM (matching `research/00-the-ask.md`), and `https://developers.reddit.com/apps` is a client-rendered SPA that does not expose a public static ranking table in raw HTML.
- **Sources used (all read-only, no login/actions):**
  - Search-indexed Reddit subreddit pages (`reddit.com/r/*`), `r/GamesOnReddit`, and `r/Devvit` discussions (indexed through Nov 2026).
  - Official Reddit Developer Platform blog case studies fetched directly (`https://developers.reddit.com/docs/blog/honk`, `/pixelary`, `/sword-and-supper`, `/riddonkulous`, `/2025/12/18/november-payouts`, `/2026/11/23/hg-point`).
  - Official Reddit hackathon briefs naming top retention/daily exemplars (`https://redditgameofday2026.devpost.com/`, `https://redditgameswithahook.devpost.com/`).
  - Local read-only Devvit Discord export (`2026-11-28`, `general.json`) for context on Reddit’s new `reddit.com/games` hub (Daily Games top-4 strip, Featured, and Category tabs).
- **Strictness rule:** Popularity signals are reported **exactly as surfaced** in cited sources (subscriber counts, DAU, or player counts where publicly cited). Where a live games-hub counter or exact inline-vs-expanded behavior is not publicly visible, it is written explicitly as `not visible`. Subjective takeaways are tagged `[judgment]`.

---

## Surface Landscape (How Discovery Works Right Now)
- **Centralized Games Tab (`https://www.reddit.com/games`)**: Rolled out across 2026 with a top **Daily Games** strip (4 featured daily games), **Featured**, **Recent**, and **Discover by category** tabs (Arcade, Puzzles, Word, Strategy, etc.), plus automatic `Direct Launch` into expanded mode from discovery surfaces ([Devvit 0.15.4](https://developers.reddit.com/docs/blog), [r/Devvit](https://www.reddit.com/r/Devvit/)).
- **`r/GamesOnReddit` (`https://www.reddit.com/r/GamesOnReddit/`)**: ~111,000+ subscribers; serves as the community discovery feed and developer showcase hub, though developers on Discord note Reddit removed it from the default sidenav on most platforms in favor of the Games tab.
- **`developers.reddit.com/apps` (`https://developers.reddit.com/apps`)**: App directory for Devvit apps/games; public ranked player-count lists are `not visible` in static HTML.
- **Studio ports alongside indies**: Legacy HTML5 studios (CoolGames/Zynga’s *Farm Merge Valley*, HG POINT’s *Piece of Cake* & *Auto Forge*, Cabbage Systems’ *Sword & Supper*) now compete directly on the Featured tab against solo Devvit hits (*Honk*, *Pixelary*, *Bunny Trials*) ([HG POINT spotlight](https://developers.reddit.com/docs/blog/2026/11/23/hg-point)).

---

## Top 16 Games on Reddit (Ordered by Largest Verified Visible Signal)

### 1. Bunny Trials — `r/BunnyTrials`
- **URL:** https://www.reddit.com/r/BunnyTrials/ (also cited in https://redditgameswithahook.devpost.com/)
- **Popularity signal:** ~933,000 members (as shown in search-indexed subreddit metadata); featured retention exemplar in Reddit’s Games with a Hook brief.
- **Core loop & session length:** Vote on a 2-option "trolley problem" dilemma judged by a cartoon bunny, see the community split, and optionally compose your own Trial from ~1,000 icons + captions. ~15–45 seconds per post (multi-post scrolling).
- **Inline vs. expanded:** Inline tap-only voting in the feed (`Choose` button); expanded webview for the custom Trial editor.
- **Retention hooks:** Progression/economy (carrots), collection (hatching/collecting bunnies), heavy UGC (player-created Trial posts).
- **Community mechanism:** Every post is a user-authored dilemma; immediately after tapping, you see the live vote percentage split and comment debate, and Trial authors earn carrots when others vote on their posts.
- **Why it’s sticky `[judgment]`:** Zero learning curve (literally one tap inline), instant social curiosity ("am I in the majority?"), and a frictionless meme-like UGC creator that floods feeds with fresh, un-repetitive posts.

### 2. Honk *(formerly Flappy Goose)* — `r/honk`
- **URL:** https://www.reddit.com/r/honk/ · https://developers.reddit.com/docs/blog/honk
- **Popularity signal:** 600,000+ members (indexed subreddit); 300,000+ subscribers cited in Reddit’s Oct 10, 2025 official blog spotlight; Featured on Reddit Games hub.
- **Core loop & session length:** Tap-to-flap a goose through player-built obstacle courses (from casual to "Near Impossible" bullet/distortion courses), earn loot/gems, and build your own courses. ~10–30 seconds per attempt; multi-minute retry binges.
- **Inline vs. expanded:** Launches from interactive feed post into expanded gameplay/editor webview (exact inline playability `not visible`).
- **Retention hooks:** Ladders (fastest millisecond clears + daily/all-time leaderboards), progression/missions/quests, collection (goose cosmetics/loot), heavy UGC (level builder producing ~1 level/min per the developer’s blog interview).
- **Community mechanism:** Every custom level is its own Reddit post displaying plays, completion %, auto-calculated difficulty tier, first-ever clearer credit, and a tipping system for creators.
- **Why it’s sticky `[judgment]`:** Adding the level builder turned a 10-second arcade verb into Mario Maker for Reddit—infinite feed-native posts, speedrun bragging rights, and creator status via tips and difficulty ratings.

### 3. Alignment Chart Fills — `r/AlignmentChartFills`
- **URL:** https://www.reddit.com/r/AlignmentChartFills/ (cited in https://redditgameswithahook.devpost.com/)
- **Popularity signal:** ~441K–443K subscribers (indexed subreddit); cited in Games with a Hook brief as a top day-over-day retention example.
- **Core loop & session length:** Vote/comment to fill one highlighted square per day on a community-created alignment grid (e.g., 3×3 axes), then return tomorrow as the chart fills in. ~30–90 seconds.
- **Inline vs. expanded:** Interactive chart post inline with Reddit comments/upvotes driving the vote; expanded app UI for creating/configuring custom grids.
- **Retention hooks:** Multi-day recurring arcs (9+ day charts), UGC (anyone launches their own themed chart).
- **Community mechanism:** Native Reddit comments and upvotes are the game state; the whole subreddit debates and crowns one entry per square daily.
- **Why it’s sticky `[judgment]`:** Exploits Reddit’s #1 native instinct—arguing over pop-culture taxonomy—and creates an automatic multi-day cliffhanger ("who won Chaotic Neutral?").

### 4. Hot and Cold — `r/HotAndCold`
- **URL:** https://www.reddit.com/r/HotAndCold/ (cited in https://redditgameofday2026.devpost.com/ and https://redditgameswithahook.devpost.com/)
- **Popularity signal:** ~396,000 members (indexed subreddit); named as a flagship Daily Game on Reddit’s Game of the Day 2026 brief.
- **Core loop & session length:** Guess today’s secret single word by typing guesses and reading semantic closeness ranks (`#15,000` cold → `#15` hot → `#1` win). ~2–5 minutes.
- **Inline vs. expanded:** Interactive post widget (requires keyboard typing; exact inline vs. expanded split `not visible`, typically played in expanded/post view for mobile keyboard comfort).
- **Retention hooks:** Daily puzzle cadence, guess-count optimization/streaks, hint penalties.
- **Community mechanism:** Everyone solves the same daily secret word; comment threads fill with spoiler-free hints, shared solve counts, and collective venting over weird AI semantic leaps.
- **Why it’s sticky `[judgment]`:** Classic *Semantle* "one more guess" spiral where a jump from `#8,000` to `#90` triggers a dopamine hit, paired with shared daily frustration that fuels comment threads.

### 5. Farm Merge Valley — `r/FarmMergeValley`
- **URL:** https://www.reddit.com/r/FarmMergeValley/ · https://www.coolgames.com/ (CoolGames × Zynga)
- **Popularity signal:** ~176,000 subscribers; ~130K–150K+ active players cited in Reddit Games-tab tracking posts.
- **Core loop & session length:** Spend regenerating energy to clear land, open crates, merge identical crops/animals in sets of 5, fulfill orders, and expand an isometric farm. ~3–15 minutes per check-in.
- **Inline vs. expanded:** Expanded full-screen webview launched from the Games tab or subreddit posts.
- **Retention hooks:** Deep progression (land expansion, levels, coins/gems), timed chests/keys, energy cooldowns, collection/discoveries, cooperative social visits.
- **Community mechanism:** Players share farm invite posts on `r/FarmMergeValley` and spend train tickets to visit neighbors’ farms, help clear obstacles, and earn reciprocal bonuses.
- **Why it’s sticky `[judgment]`:** Proven F2P mobile merge-progression loop (5-merge optimization + energy timers + chests) fused with Reddit-native neighbor-visit threads that keep players returning multiple times a day.

### 6. DailyGuess — `r/DailyGuess`
- **URL:** https://www.reddit.com/r/DailyGuess/ (cited in https://redditgameswithahook.devpost.com/ and https://developers.reddit.com/docs/blog/2025/12/18/november-payouts)
- **Popularity signal:** ~168,000 members (indexed subreddit); cited in Games with a Hook brief and Nov 2025 Developer Funds payout spotlight.
- **Core loop & session length:** Wordle-style 5-letter word guessing in 6 attempts using color-coded tile feedback. ~1–3 minutes.
- **Inline vs. expanded:** Renders inline in feed cards, with tap-to-expand for the full on-screen keyboard and leaderboards.
- **Retention hooks:** Daily streaks, accuracy/speed points, daily and all-time global leaderboards.
- **Community mechanism:** Shared daily puzzles, global ranked leaderboards, and comment discussions.
- **Why it’s sticky `[judgment]`:** Zero-friction Wordle familiarity brought directly inside Reddit, amplified by competitive daily/all-time leaderboards that pure Wordle lacks.

### 7. Pixelary — `r/Pixelary`
- **URL:** https://www.reddit.com/r/Pixelary/ · https://developers.reddit.com/docs/blog/pixelary
- **Popularity signal:** ~65,000–147,000+ members across indexed pages; **60,000+ daily active users (DAU)** cited in Reddit’s official design spotlight.
- **Core loop & session length:** Guess what another redditor drew on a 16×16 pixel canvas right in the feed, or draw a prompted word yourself to generate a new post. ~10–60 seconds.
- **Inline vs. expanded:** Inline viewing and guessing directly in the feed; expanded canvas to draw a 16×16 pixel submission.
- **Retention hooks:** Points/XP/levels, leaderboards, pure UGC content flywheel (every drawing becomes a new feed post).
- **Community mechanism:** Asynchronous MMO Pictionary: every post’s first frame is a unique player drawing (preventing feed blindness), and guesses/comment stats show how everyone else misread the drawing.
- **Why it’s sticky `[judgment]`:** Every post looks visually distinct in a feed, takes 5 seconds to guess inline, and turns bad/clever human drawings into automatic comedy.

### 8. Pocket Grids — `r/pocketgrids`
- **URL:** https://www.reddit.com/r/pocketgrids/ (cited in https://redditgameofday2026.devpost.com/ and https://developers.reddit.com/docs/blog/2025/12/18/november-payouts)
- **Popularity signal:** ~140K–141K subscribers (~140K–150K players cited in Games-tab discussions); featured exemplar in the Game of the Day 2026 brief.
- **Core loop & session length:** Solve a bite-sized 5×5 mini crossword (official daily drop at 1 PM UTC) or author and publish your own 5×5 puzzle for others. ~1–3 minutes.
- **Inline vs. expanded:** Expanded post webview for square tapping and keyboard entry.
- **Retention hooks:** Daily official puzzle, solve-time tracking, UGC puzzle builder (unlimited community crosswords after the daily).
- **Community mechanism:** Players publish custom 5×5 crosswords as standalone posts and critique clues/times in the comments.
- **Why it’s sticky `[judgment]`:** NYT Mini habit paired with UGC so players never hit a dead end after finishing the daily grid.

### 9. Riddonkulous — `r/riddonkulous`
- **URL:** https://www.reddit.com/r/riddonkulous/ · https://developers.reddit.com/docs/blog/riddonkulous
- **Popularity signal:** ~122K–123K subscribers (indexed subreddit; grew from 33K+ at Reddit’s June 17, 2025 case study).
- **Core loop & session length:** Read a stylized pixel-art detective riddle post, type guesses to crack it, earn credits, and author custom (or AI-assisted) riddles as new posts. ~30–90 seconds.
- **Inline vs. expanded:** Embedded interactive post app (inline display + input; expanded creation tools).
- **Retention hooks:** Progression/credits economy, solve-rate/time stats, AI hints, paid Devvit payments integration, heavy UGC riddle posts.
- **Community mechanism:** Player-authored riddles become posts; each post tracks community solve rates and uses spoiler-tagged comments for hints and banter.
- **Why it’s sticky `[judgment]`:** Infinite UGC feed volume combined with creator pride ("only 12% solved my riddle") and an RPG-flavored progression wrapper.

### 10. Meowi — `r/Meowi`
- **URL:** https://www.reddit.com/r/Meowi/ (also referenced in Nov 2026 Devvit Discord)
- **Popularity signal:** ~112K–142K+ subscribers (indexed subreddit/analytics); heavily featured/promoted on `r/GamesOnReddit`.
- **Core loop & session length:** Answer quick community prompts/trivia/matchups inside feed posts to earn XP and fish, complete up to 3 active missions, enter timed raffles/discos, and customize a cat avatar. ~30 seconds–3 minutes.
- **Inline vs. expanded:** Inline interactive prompt/answer cards in the feed; expanded webview for avatar customization, crates, and global leaderboards.
- **Retention hooks:** XP/leveling, currency ("fish"), cosmetic collection/crates, 3-slot mission system, timed raffles/events, leaderboards, UGC prompts.
- **Community mechanism:** Community-authored prompt posts, shared timed raffles/discos, and visible cat avatar identity across leaderboards.
- **Why it’s sticky `[judgment]`:** Aggressive meta-progression wrapper (missions + crates + cosmetics + timed events) wrapped around ultra-low-friction inline interactions.

### 11. Jump Cat — `r/JumpCat`
- **URL:** https://www.reddit.com/r/JumpCat/
- **Popularity signal:** ~101K–102K subscribers (indexed subreddit); featured on Reddit’s Games Launchpad / `r/GamesOnReddit`.
- **Core loop & session length:** Hold-and-release rhythm platformer where a pixel cat leaps across increasingly tight, fast platforms for a high score. ~15–60 seconds per run.
- **Inline vs. expanded:** Embedded post widget that taps into an expanded React/Canvas webview.
- **Retention hooks:** High-score ladders, escalating physics difficulty, instant-retry arcade flow.
- **Community mechanism:** Integrated subreddit leaderboards and score-sharing threads.
- **Why it’s sticky `[judgment]`:** One-thumb "hold to charge jump" timing is understood in 2 seconds and creates classic *Flappy Bird* / *Doodle Jump* "just one more run" tilt.

### 12. Sword & Supper — `r/SwordAndSupperGame`
- **URL:** https://www.reddit.com/r/SwordAndSupperGame/ · https://developers.reddit.com/docs/blog/sword-and-supper
- **Popularity signal:** Passed 100,000 members milestone; ~47K–120K+ active players cited in Reddit Games-tab tracking posts; featured in Reddit’s Aug 11, 2025 studio spotlight.
- **Core loop & session length:** Send a persistent sword-fighting gourmet frog through bite-sized user-posted dungeon missions to fight monsters, farm blueprints/gear, allocate HP/ATK/DEF/Speed stats, and craft synergy builds. ~1–3 minutes per mission; long multi-mission farming sessions.
- **Inline vs. expanded:** Interactive Phaser/React webview inside each mission post (playable in feed/expanded post view).
- **Retention hooks:** Deep persistent RPG progression (levels, stats, speed breakpoints), gear collection & build synergies (lifesteal, on-kill, elemental chains), Boss Rushes, UGC mission posts with custom intros/taunts.
- **Community mechanism:** **Every dungeon mission is a user-created Reddit post**, flaired by level bracket and drop type (Boss Rush, Weapon Market); players farm each other’s maps, read creators’ custom enemy taunts, and maintain external wikis/gear inspectors.
- **Why it’s sticky `[judgment]`:** The deepest progression + build-crafting game on Reddit—turning the subreddit feed itself into a loot-farming mission board where other players’ posts literally fuel your character’s power.

### 13. Color Puzzle — `r/ColorPuzzleGame`
- **URL:** https://www.reddit.com/r/ColorPuzzleGame/ (cited in https://redditgameofday2026.devpost.com/)
- **Popularity signal:** ~90,000 members (indexed subreddit); named as a flagship Daily Game in the Game of the Day 2026 brief.
- **Core loop & session length:** Tap-to-pour color-sorting puzzle—move matching color blocks between tubes until every tube holds a single color, with move count, undo, and daily boards. ~1–3 minutes.
- **Inline vs. expanded:** Tap-only interactive puzzle (inline-friendly tap mechanic; exact inline vs. expanded default `not visible`).
- **Retention hooks:** Daily puzzle rotation, move-count efficiency tracking.
- **Community mechanism:** Shared daily board and move-score comparison in comments.
- **Why it’s sticky `[judgment]`:** Proven hyper-casual mobile sorting comfort loop (zero text rules, pure tap-only ergonomics, satisfying visual order).

### 14. Syllo — `r/syllo`
- **URL:** https://www.reddit.com/r/syllo/ (cited in https://redditgameofday2026.devpost.com/)
- **Popularity signal:** ~84K–85K subscribers (indexed subreddit); named as a flagship Daily Game in the Game of the Day 2026 brief.
- **Core loop & session length:** Combine scrambled syllable tiles to answer a set of daily clues, with difficulty escalating from Monday to Sunday. ~2–4 minutes.
- **Inline vs. expanded:** Tap-tile daily interactive post (inline/expanded play supported).
- **Retention hooks:** Daily cadence, Mon→Sun difficulty escalation, streaks, archive lookbacks, spoiler-free share blocks.
- **Community mechanism:** Shared daily board, solve-time comparisons, and spoiler-free result sharing in comments.
- **Why it’s sticky `[judgment]`:** Clean NYT-style daily ritual with a smart weekly difficulty ramp that keeps weekday solves breezy and weekend solves brag-worthy.

### 15. Fit The Word — `r/FitTheWord`
- **URL:** https://www.reddit.com/r/FitTheWord/ (referenced in Nov 2026 Devvit Discord)
- **Popularity signal:** ~61,000 subscribers (indexed subreddit).
- **Core loop & session length:** One-tap word-fitting puzzles with ranked ladders plus a build-your-own puzzle creator. ~1–2 minutes.
- **Inline vs. expanded:** One-tap interactive post app (`exact default mode not visible`).
- **Retention hooks:** Daily/ranked ladders, rankings, UGC build-your-own puzzles.
- **Community mechanism:** Player-built puzzles posted to the subreddit + competitive ladders.
- **Why it’s sticky `[judgment]`:** Combines ultra-fast one-tap word play with both competitive ranking and UGC puzzle creation.

### 16. BattleBirds — `r/BattleBirds`
- **URL:** https://www.reddit.com/r/BattleBirds/ (cited in https://redditgameswithahook.devpost.com/)
- **Popularity signal:** ~53,000 members (indexed subreddit); named as a top retention example in Reddit’s Games with a Hook brief.
- **Core loop & session length:** Place and upgrade distinct bird towers (shrapnel cannons, spike rows, ninjas) with custom targeting modes (*Strong/Weak/First/Last*) to stop enemy waves across story, advanced, and endless maps. ~3–10 minutes.
- **Inline vs. expanded:** Expanded interactive game view (`exact inline behavior not visible`).
- **Retention hooks:** Hero/tower upgrades, story/advanced progression, endless mode high-wave chasing, build/targeting optimization.
- **Community mechanism:** Strategy/meta discussion threads and wave-score sharing on `r/BattleBirds`.
- **Why it’s sticky `[judgment]`:** Classic *Bloons TD* tactical combo & upgrade loop; proves Reddit players will stay for multi-minute strategy sessions when progression and tower synergies feel rewarding.

> **Notable adjacent signals:** `r/Tofubi` (~1.2M subscribers; multi-game studio hub for *Flappy Goose*, *Grillionaire*, *ZOOMIES!*), `r/WordGrind` (~45K), `r/LETTERSET` (~31K), `r/Syllacrostic` (~17.3K members / 100K+ unique solvers), and **HG POINT**’s *Piece of Cake* & *Auto Forge* (featured in Reddit’s Nov 23, 2026 blog spotlight: https://developers.reddit.com/docs/blog/2026/11/23/hg-point).

---

## Mapping Reddit’s Top Hooks to Arsh’s Clash Royale Addiction Drivers

| Clash Royale Hook | What Exists in Reddit’s Top 16 | Gap & Opportunity `[judgment]` |
|---|---|---|
| **Short real-time 1v1** | **None of the top 16 are live 1v1 PvP.** Reddit’s Pixelary Design Lead explicitly advises *"Build for N players — asynchronous mechanics reduce the commitment threshold"* ([blog](https://developers.reddit.com/docs/blog/pixelary)). Closest cousins are 10–30s high-tension arcade runs (*Honk*, *Jump Cat*). | Live matchmaking dies in small subs; the Reddit-native equivalent is **short, tense, 20–45s async clashes against another redditor’s posted setup/build/ghost** with instant retry. |
| **8-card deck with counters & combos** | **Sword & Supper** (gear/stat synergy builds, speed breakpoints, on-kill chains) and **BattleBirds** (tower combos + targeting priorities). Almost all other top games are single-mechanic word/tap loops. | **Massive white space** in the daily-game field: players *love* theorycrafting builds on Reddit (wikis, calculators, meta posts in `r/SwordAndSupperGame`), yet almost no daily hackathon game offers real counter-play combos. |
| **Elixir timing (real-time pacing)** | Only **BattleBirds** (in-wave placement/economy), **Farm Merge Valley** (energy pacing), and timing-based **Honk / Jump Cat**. | Real-time resource/cooldown timing inside a 30–60s bite-sized clash is almost untouched on Devvit—high skill ceiling if controls stay simple tap-only. |
| **Trophy ladder** | **Honk**, **Jump Cat**, **DailyGuess**, **Fit The Word**, **Meowi** all run competitive daily + all-time ladders. | Proven hook—strongest when tied to **repeatable skill/build optimization** (shaving milliseconds, climbing tiers) rather than one-and-done daily guesses. |
| **Chests & card progression** | **5 of the top 12 games** lean on persistent loot/progression across posts: **Farm Merge Valley** (timed chests/keys), **Sword & Supper** (mission loot/blueprints/stats), **Honk** (loot/gems/quests), **Meowi** (crates/missions/fish), **Bunny Trials** (carrots/hatching). | Huge signal: Reddit’s biggest breakout hits **don’t reset your identity to zero every day**—even daily/UGC games carry persistent loot, rank, or unlocks across posts (keeping Arsh’s filter in mind: keep skill/combos deciding wins, not pay-to-win grind). |
| **Emotes (quick social expression)** | **Sword & Supper** (player-written boss taunts/intros on mission posts), **Honk** (tipping creators + first-clear credit), **Bunny Trials** (bunny judge reactions + vote splits). | Preset reactions/taunts, creator tips, and "beat u/x" stamps deliver Clash-style social sting while staying 100% compliant with Devvit’s anti-abuse/no-free-text rules. |
| **Clans (shared group & mutual fuel)** | **Subreddits ARE clans.** The biggest winners turn every player’s post into playable fuel for the clan: **Honk** (levels), **Sword & Supper** (loot-farming maps), **Farm Merge Valley** (train-ticket neighbor visits), **Pixelary** (drawings), **Bunny Trials** (dilemmas), **Pocket Grids** (crosswords). | **Strongest pattern across all 16 games:** 10 of the top 16 let players **create posts that other players directly play or visit**, feeding both Reddit’s feed algorithm and clan-like mutual dependency. |
