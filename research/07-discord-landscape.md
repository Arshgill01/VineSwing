# 07 — Landscape from the Devvit Discord (export of 2026-11-25)

**Source:** a read-only export of the official Reddit Developer Platform Discord at
`/home/deskline/work/data/discord-devvit-export/2026-11-25/` (not committed). Channels read:
- `ideas-and-feedback/`: a forum with 344 posts, Jan 13 → Nov 25 2026, read in full.
- `announcements.json`: 164 messages, 2024-05 → 2026-11-24, all 2026 messages read.
- `archived-app-ideas.json` (3,205 messages) and `archived-app-feedback.json` (1,263): searched for staff messages.
- `support-tickets/`: still copying when read; searched for staff answers about limits.
- **Not yet available when this was written:** `general.json` and `office-hours-chat.json`. See §6.

Quotes are short and attributed by Discord handle and date. **[Judgment]** marks my reasoning.

---

## 1. Who is staff, and how I identified them

| Handle | Evidence | Status |
|---|---|---|
| `rarer_air_error` | Posts official announcements (Developer Funds, Foundry, Games with a Hook launch and winners). The same name as u/Rarer_Air_Error, who carries the Admin flair in the r/Devvit winner thread (`research/04`) | **Reddit staff (Admin)** |
| `togap33` | Announced this hackathon ("our last hackathon of the year with $35,000 in prizes", 2026-11-11) and posted the halfway reminder (2026-11-24). The same name as u/Togapr33, Admin, who wrote the Daily Games winners post | **Reddit staff (Admin)** |
| `pl00h` | 108 announcements: hackathon launches, judging reminders, releases, office hours | **Reddit staff** |
| `iced_americano_26` | Posts Devvit release notes (0.13.7 Journeys GA → 0.15.3) | **Reddit staff** |
| `sir_axolotl_alot` | "From the Devvit team: tell us how we're doing" (2026-02-16), "Devvit Web and the future of Devvit" | **Reddit staff** |
| `upvote_architect` | Announced the ScoreSpace x Reddit jam and its "Reddit's Choice … favorite game among Reddit staff" prize; posts portal features | **Reddit staff** (posts on Reddit's behalf) |
| `majorparadox` | Posts official announcements (README requirement, Blocks deprecation); "I've just been suggesting it even before working here" (2026-02-14) | **Reddit staff** (joined around early 2026) |
| `xenc.` | Owns the server's forum and help structure ("Need a response from a Devvit Duck or Reddit Admin?") | Server moderator. Employment not confirmed |
| `roeku.` (inFame), `legoslaughter`, `solariahues`, `ya336` | The most frequent feedback-givers in this round. ya336: "I am not a **reddit employee**" (2026-07-15) | **Not staff.** Experienced community devs; roeku. builds Stonefall, MarbleMazes and Cubebound |

---

## 2. Every Reddit staff statement in the export about what they want, judging, or limits

| Date | Who | Statement | Bearing on our choice |
|---|---|---|---|
| **2026-08-19** | upvote_architect (staff) | ScoreSpace x Reddit jam focus, set by Reddit: "**COMMUNITY EXPERIENCES**. Games should encourage player interaction (comments, upvotes, UGC, multiplayer elements), not just solo experiences. **Players must feel others are there, even asynchronously.** ● Visible actions ● Persistent traces ● Shared state changes ● **No ghosts, no parallel play**" | **The most concrete design spec Reddit staff have written.** It rules out the "everyone plays the same puzzle alone, then sees a leaderboard" model and the "race ghosts" model as the community layer. [Judgment] Read it as Reddit's working definition of Reddit-y |
| 2026-01-30 | rarer_air_error | Developer Funds now redefine "Qualified Engagers away from clickers to better represent more meaningful interactions with a game … to discourage low-effort and copycat apps" | Reddit rewards depth of interaction, not taps |
| 2026-08-10 | upvote_architect | A jam prize for "Reddit's Choice — The favorite game among Reddit staff" | Staff judge by taste as well as by rubric |
| 2026-11-11 | togap33 | "themed around daily games with a best daily ported game sub category" | Confirms the brief |
| 2026-09-04 | iced_americano_26 | "Unapproved Devvit app versions can no longer post or comment across subreddits" | During judging the app is unapproved, so any "post to another sub" feature is dead. Keep everything inside the demo subreddit |
| 2026-07-07 | iced_americano_26 | Release 0.13.7: "Devvit Journeys (GA) & Blob Storage (Experimental)" | Journeys is generally available; blob storage exists for image artefacts |
| 2026-11-17 | pl00h | "Devvit 0.15.4: Funnel Insights and Direct Launch" | Reddit is instrumenting App Ready → Journey Start funnels, so first-screen conversion matters to them |
| 2026-11-04 | iced_americano_26 | "Release 0.15.2: Community Engagement & Media Attribution" | (Title only.) Community-engagement APIs are an active area |
| 2026-10-05 | iced_americano_26 | "Release 0.14.7: Community Highlights" | (Title only) |
| 2024-05-21 | pl00h | "A contest app for subreddits would be really fun. Winner gets cute flair" | Staff taste: contests plus flair as the reward |
| 2024-09-12 | majorparadox | Idea: "Scavenger Hunt … players have to go around and find them from clues" | Staff taste: games that send players around the subreddit |
| 2024-08-26 | pl00h | "The copycat guideline applies to functionality and design, as well" | Riffs on existing apps get scrutinised |

Community statements about **rules and limits** (not staff, but consistent with the docs):
- "inline scroll/swipes aren't allowed" (xeno9160, 2026-07-13). "disable scrolljacking on inline view … This is prohibited by reddit" (roeku., 2026-07-13). "devvit team will be removing inline scrolling all together" (nahhdog, 2026-02-12).
- "for an app to be able to post in your name, it has to be approved by reddit" (dampfnoodle, 2026-11-24). "Currently if you post the scores, it will post as the app name instead of your username … (Correct behavior will unlock after publishing)" (sanctuary1513, 2026-11-21). **During judging, "share as comment" posts as the app, not the judge.** [Judgment] Don't make the community layer depend on user-authored comments or posts.
- App-review rejections: "UGC must be reportable"; "Do not require or encourage posting or commenting as a condition of progress" (johnonym, 2026-07-14, quoting a rejection).
- "Gambling or lucky draws are a bit frowned upon" (roeku., 2026-07-15). "gun + murder + blood splatter isn't the type of game Reddit will want to put on featuring" (roeku., 2026-08-05).
- A funnel from a live daily puzzle: "Around 400 App Ready events -> 29 Journey Starts" (6–7%), versus 15% on r/GamesOnReddit (lampmilan, 2026-10-08). **Most viewers never realise a post is playable.** The inline first frame has to *show* the game and invite one tap.

---

## 3. This round (Game of the Day, from Nov 11) and likely entrants posted just before it

This is a small sample: about 16 game posts, against 1,090+ registrants (`research/00` §1). Use it to see the *shape*
of the crowd, not its full size.

| Date | Game | One-line pitch | Genre / mechanic family | Reception (other repliers · reactions · gist) |
|---|---|---|---|---|
| 11-14 | Gimme a Ballpark | Numbers trivia framed as a baseball run | trivia / number-guess | 1 · 3 · "not a big fan of the baseball theming"; leaderboard scroll bug |
| 11-16 | **Snip** | Fold, snip and unfold paper so lamps shine through holes; fewest snips vs a proven par; **your finished flake becomes a puzzle for others** | spatial puzzle + UGC-as-puzzle | 3 · 4 · "Cool idea!"; hard to learn the rules; must play inline |
| 11-18 | Cozoo | Tap-sort animals into huts, 86 levels plus a Daily Zoo | sort puzzle | 4 · 8 · "just colorswap but with animals"; "too easy … brainless"; emoji icons |
| 11-18 | (unnamed 3D day/night builder) | Construction game | sim | roeku.: inline scroll, crowded UI, "what makes this a game suited for reddit?" |
| 11-18 | Gardly | Draw one line through a daily garden; score = value × length, thorns cost life | line-drawing route puzzle | 1 · 0 · "very cute"; tile effects unclear |
| 11-20 | Cubebound | Roll a cube across daily grids (roeku.'s entry) | spatial puzzle | 2 · 4 · "super satisfying, love the gamefeel"; "very polished feeling" |
| 11-20 | Daily Egg | Flip an egg and stick the landing; campaign, daily, **level editor** | physics toy + UGC levels | 3 · 0 · cute art; hard; looks inspired by a Steam game |
| 11-20 | Sixtyfour Squares | Daily chess: get a piece to a square in the fewest moves | chess puzzle | 0 |
| 11-21 | Halve It! | Cut shapes exactly in half | precision / geometry | 2 · 2 · "simple but fun"; "UI is looking rather vibecoded"; repeats shapes; "fairly short hype" |
| 11-23 | Monster Dating | Previous HM, updated with seasons | swipe sim | 0 |
| 11-23 | (advice thread) | Vertical vs horizontal progression | — | roeku.: "Leaderboards aren't always a requirement" |
| 11-24 | Not On The List | Papers Please meets Zendo: a bouncer deduces the secret entry rule | rule deduction | 1 · 0 · "UI is obvious generic vibecoded" |
| 11-24 | Masquerade Dare | Creep close to a Nigerian masquerade and run back to safety; a different chaser each day | chase / action | 1 · 0 · "loved the animation" |
| 11-25 | **Sunsnap** | Cyanotype: lay objects on sun paper across two exposures to match the day's print; **everyone's sheets develop into one community print at 00:00 UTC** | overlay logic puzzle + collective artefact | 2 · 3 · "So unique 🙌"; "Great tutorial" |
| 11-06 | StickWobble | Unity party game, 16 minigames, track builder, weekly vote | party / UGC tracks | 0 · 30 s mobile load |
| 10-26 | **Daily Siege** | Daily tower defence; **the community-voted player map becomes tomorrow's siege** | TD + UGC map vote | 0 |
| 10-09/23 | **Hivemind** | Mark your opinion on a spectrum and predict the subreddit's middle | social guess (Wavelength-like) | 1 · 1 · results should be in-feed |
| 10-13 | Trace Race | Trace one shape a day in one stroke | tracing / precision | 3 · 2 · "over too quick" |
| 10-06 | BugHunt Daily | Spot the bug in code | trivia-ish | 0 |
| 10-09 | Rook Yea! | Chess with live matchmaking (Social Poker team) | classic board | 0 |
| 10-23 | Flip Fates | The community tosses a coin to decide your commitment | social | 0 |
| 10-13 | Infinity Orbs / Marketing Simulator / Mr Pangwin | Idle RNG / business sim / Vampire Survivors-like | idle / sim / action | Mr Pangwin: "Make use of proper artwork instead of using emojis"; "De-vibecodeify" |

**What this round's ideas have in common:**
1. **A solo daily puzzle with a novel physical metaphor is the dominant form** (Snip, Sunsnap, Gardly, Cubebound, Halve It, Cozoo, Sixtyfour Squares, Not On The List). Strong entrants differentiate by *the metaphor* (paper cutting, cyanotype) and add community as a second layer.
2. **The "my output becomes your puzzle" bolt-on has already shown up** in Snip (flakes), Daily Siege (voted maps) and Daily Egg (level editor), alongside **the "everyone's play merges into one artefact" bolt-on** (Sunsnap's community print). These are the patterns smart entrants are converging on. To stand out on Reddit-y, a concept needs more than either bolt-on.
3. **The most common critique in the round is generic, vibecoded UI** (Halve It, Not On The List, Cozoo, Mr Pangwin). Visual identity is a real differentiator in this field.

---

## 4. Earlier rounds: what was entered, and the saturation map

The full catalogue of ~190 game posts from Jan–Oct 2026 is in the appendix. Mechanic-family counts:

| Family | Daily Games (Jan–Feb) | Games with a Hook (Jun–Jul) | Unaffiliated / other | **This round so far** | **Crowding verdict** |
|---|---|---|---|---|---|
| Spatial / tile / sort puzzle | 4 | 8 | 3 | 6 (Snip, Sunsnap, Cubebound, Cozoo, Gardly, Halve It) | **CROWDED.** The mainstream this round; must win on metaphor and craft |
| Word build / word guess | 10 | 3 | 4 | 0 | Crowded historically (Hexaword, Sneakle won) |
| Reaction / timing / precision | 5 | 7 | 3 | 2 (Halve It, Trace Race) | Crowded, and seen as shallow ("over too quick") |
| RPG / roguelike | 0 | 10 | 7 | 0 | Crowded in Hook; a poor fit for daily |
| **Collective shared world** (one tower, one hole, one throne, one machine) | 1 | **9** | 5 | 0–1 (Sunsnap print) | **CROWDED in Hook, and none of them placed.** SEISMIC, DigDigDig, Minute-Long King, The Daily Machine (community Rube Goldberg), Bar for Bar, Heist, Walk Game, Subreddit Terrarium, Endless Dungeon. [Judgment] Shared-world alone doesn't win; most had no skill loop |
| Opinion / poll / social guess | 2 | 3 | 5 | 1 (Hivemind) | Moderately crowded (Dialed In, Hivemind, Triple Take, Pop Answers, Patchwords) |
| Async PvP / raid | 5 | 3 | 0 | 0 | Raid loop is taken (Raidyard, Nightfall, Trash Bandits, Siege) |
| Guess-from-image / geo | 5 | 3 | 3 | 0 | Crowded |
| Trivia / quiz | 1 | 0 | 8 | 1 | On Reddit's "NOT looking for" list |
| Physics toy / sling / golf | 2 | 2 | 3 | 1 (Daily Egg) | Moderate; minigolf done several times |
| Drawing / tracing | 1 | 4 | 1 | 1 | Winners have used it (Sketchy, Oneline); crowded as a "draw and guess" form |
| Chess / classic board | 2 | 3 | 2 | 2 | A hard sell ("chess may be a hard sell", r/Devvit) |
| Rhythm / music, creature / pet, card / deck, idle | small | small | small | 0 | Pet and card are prize-proven (krawlings, Cattack) but outside Arsh's filter |

**Open spaces (few or no entries in any round)** [Judgment, from the table and appendix]:
- **Asymmetric "one side makes, the other side solves" play** in which making *is itself a short game*, not an editor. The usual UGC form is a level editor, and nearly every editor post drew "complicated" or "no replies".
- **Deduction games fed by everyone's actions** (Cluepool tried this: a shared clue pool, 0 replies, unclear execution). This is lightly explored, and it matches "visible actions, persistent traces, shared state" directly.
- **Games whose daily content is born from yesterday's community play** rather than from a generator or an editor. Daily Siege does it with a vote on editor maps; nobody does it from *behaviour*.
- **Prediction or wagering on the community's own skill outcomes** (no money, no gambling). Nobody.
- **Topic-native "weird hobby" games** ("topics people care about, no matter how weird"). Almost none; most themes are generic (candy, animals, space).

---

## 5. Recurring complaints about existing Reddit games (gaps a winner could fill)

The counts are the number of distinct forum posts where the critique appears (the subagent's tally plus my own reading of Oct–Nov).

| Complaint | Posts | Representative quote |
|---|---|---|
| Unclear goal or how to play in the first seconds | ~20 | "No idea how to play it." (roeku., 02-07); "the actual goal isn't immediately obvious" (dampfnoodle, 10-15) |
| Vibecoded / AI-looking UI, emoji icons | ~12 | "UI is looking rather vibecoded" (legoslaughter, 11-21); "Make use of proper artwork instead of using emojis" (roeku., 10-07); "De-vibecodeify" (ya336, 10-07) |
| Inline scrolling, scrolljacking, needs expanded mode | ~10 | "inline posts are not allowed to scroll" (roeku., 11-18); "community vote games … should be done in-feed" (legoslaughter, 10-15) |
| Mobile layout broken or desktop-heavy, performance, lag | ~12 | "Lagging so hard its unplayable" (02-05); 30-second Unity loads |
| **Over too quickly / nothing to do after the daily** | 4 | "just 1 shape a day is over too quick" (sanctuary1513, 11-24); "I just played the onboarding and don't have anything left to play" (roeku., 11-16) |
| **No reason to come back / forgetting to return** | 5 | "no … 'hook' that would make me come back daily" (roeku., 08-05); "I enjoy something and then forget to actively return" (seetigerlearn, 10-15) |
| **"Why is this a Reddit game?"** | 4 | "what makes this a game suited for reddit?" (roeku., 11-18); "The best games on reddit create conversations in the comments … this will make or break your game" (roeku., 08-06) |
| **"What do others do while I…"** (passive community) | 2 | "what other people will do while i am reigning" (hookwithagame, 07-10) |
| Forced commenting backfires | 2 | "making comments mandatory … make players not come back" (roeku., 08-07) |
| Too punishing | 4 | "too discouraging to be fun" |

**Gaps a winner could fill** [Judgment]:
1. A first frame in the feed that *is* the game and shows other people's traces, which fixes the 6–7% start rate and "unclear goal" at once.
2. A reason to return that is **about other people**: "what happened to my thing overnight?" rather than "a new puzzle exists".
3. Something to do after the daily that is **someone else's content**, not more generated levels.
4. A strong handmade identity. That's rare in this field.
5. Conversation that happens *because of the game state* (a contested decision, a mystery, a rivalry), not because the game asks for comments.

---

## 6. Late channels: `general.json` (3,000 msgs, Aug 16 → Nov 25) and `office-hours-chat.json` (1,500 msgs, Jan 12 → Nov 20)

Read on 2026-11-26 (they arrived after §1–5 were written).
- **Staff:** nothing new about judging or design priorities. majorparadox's messages are support answers (direct launch
  "opens the game in expanded mode when a user opens it from Featured, Recent, or Category surfaces", 2026-11-19), plus
  platform limits ("we can't handle voting, reporting, or mod actions as the user right now", 2026-05-08).
- **Entrants on this round (56 messages since Nov 11):**
  - "Fable 5.2 can one shot a really good daily game it's crazy" (nahhdog, 11-13). Others agree it's "much quicker now
    to get to a working version".
  - A paid "starter kit … for building a daily game on Devvit Web … daily puzzle rotation, one answer per player,
    percentile, streaks and a share grid" was offered (kami_33211, 11-14/15).
  - Publishing is allowed if the game is production-ready; the admins' aim is to prevent a scramble (relayed by
    beachbrewmaster from an admin FAQ, 11-12/18).
  - A 18-year-old entrant and several others planned "Drawful-like (or Pixelary-ish)" drawing games (nan810, 11-13).
- **[Judgment]** Expect many polished, AI-built, solo "daily puzzle + percentile + streak + share grid" entries. That
  template is now a commodity, which makes visible community shared state more of a differentiator, not less.

## Appendix — catalogue of earlier game posts (Jan–Oct 2026)

Built by a subagent from the full forum export. Family vocabulary is in §4. "DG" = Daily Games, "GwH" = Games with a Hook,
"SS" = ScoreSpace jam. "?" = inferred from timing. Reception gists are paraphrased.

| # | Title | Pitch | Family | Hackathon | Reception |
|---|---|---|---|---|---|
| 3 | Donut Stacks | Sort-and-stack donut puzzle with 100 levels plus daily challenge | spatial/tile puzzle | DG? | Praise: "feel like I'm in a donut shop" |
| 6 | Archery Game (Unity WIP) | Early Unity archery game with aim controls and character stat builds | physics toy/sling | DG | No external feedback |
| 7 | Snooze or Lose | Link-only post for a reaction/alarm-style game (no description) | reaction/timing | DG | No external feedback |
| 8 | LetterFallDaily | Daily word game with falling letters, physics/water sim, badges, modifiers | word-build | DG | Concept unclear at first; tutorial needs more guidance |
| 10 | Multiplayer Escape Game (idea) | Concept: co-op real-time escape rooms with a studio editor to share rooms | collective-shared-world | none/uncle | Cool but very ambitious "basically a mini-Roblox"; location idea raise |
| 11 | Suhdokuh | First simple puzzle game (sudoku-like), link only | number/logic puzzle | DG | No external feedback |
| 13 | Circle Tap Challenge | Tap circles along a shape; instant replays, VS mode, custom map creator | reaction/timing | DG | Positive; suggest streak color/glow for skilled players |
| 14 | Spin and Spell | Shuffle letters to form crossword words; daily challenge | word-build | DG | Nice entry for the hackathon; needs juice, name misleading, mobile |
| 15 | Tower Storm | Real-time multiplayer tower defense via realtime API + Redis | async PvP/raid | DG | Matchmaking unclear: CPU or real player? |
| 16 | TapWord | Tap letter tiles to spell hidden word, two hints | word-guess | DG | Colorful, poppy inline design loved; alignment/overflow issues |
| 17 | Social Poker | Real-time play-money poker vs Redditors, bot fills seats | card/deck | DG | Well made but "has that ai look"; wants table feel |
| 19 | Test My Reaction | Tap when color changes; reaction-time leaderboard; later 7 daily variants | reaction/timing | DG | Honestly my favorite game; audio autoplay, leaderboard rendering |
| 20 | BlinkWords | Words flash briefly; pick which ones you saw | word-guess | DG | Fan praise; discussion of how to get players (GamesOnReddit) |
| 21 | ReaditGame | Daily speed-reading challenge with comprehension quiz and difficulty tiers | trivia/quiz | DG | Very positive; UGC creator suggested; tutorial overlap fixed |
| 23 | Minesweeper | Competitive minesweeper with chording, daily speed challenges | chess/board-classic | DG | Nostalgic but "i wouldn't play it"; start game instantly inline |
| 24 | Word Dial | Daily crossword puzzle via dial mechanic | word-build | DG | No external feedback |
| 25 | Artooz | Drawing game: challenge friends to draw prompts, UGC modes | drawing/tracing | DG | Slick UI but section "too 'one shot from the LLM'"; mobile joystick bu |
| 26 | Updoot Tower | Arcade tower-stacking game with sound and leaderboards | reaction/timing | DG | Detailed bug list: pixelated logo, tiny text, inline leaderboard can't |
| 27 | TerraTherma | Daily geography deduction: hot/cold feedback guides country guesses | guessing-from-image/geo | DG | Concept liked; hint display "bloated"; wants distance+direction, leade |
| 30 | Blocktide | Rising-stack match-3 (Panel de Pon style) with community puzzle builder | spatial/tile puzzle | DG | Nice learning curve; web load bug; trackpad lag |
| 31 | CrackLock (Crack the Code) | Daily code-cracking logic puzzle | number/logic puzzle | DG | Overflow bug and missing loading state, fixed quickly |
| 34 | Diced | Daily dice puzzle, link only | number/logic puzzle | DG | No replies |
| 38 | Donut Stacks (update) | Polished levels, procedural generation, one-shot daily leaderboard | spatial/tile puzzle | none/uncle | Polished and easy to get into; show avatars and move counts |
| 39 | Totalled | Swipe across number grid to hit daily target totals | number/logic puzzle | DG | really addictive; scrolling to see targets; hints too immediate |
| 40 | Guess the Breed | Guess animal breed from photos; users post own pets | guessing-from-image/geo | DG | Fun, "humbling"; add goats/horses |
| 41 | TimeFrame | Daily: guess the year of 5 historic photos | guessing-from-image/geo | DG | Brief positive replies |
| 42 | Empire of Smoke | Multi-day multiplayer strategy board game; moves resolve overnight | async PvP/raid | DG | Asked what it's about; no substantive critique |
| 43 | Soul Thieves | Race Redditors up a tower; steal souls, build own tower to trap others | async PvP/raid | DG | (continues) |
| 44 | Puck the Walls | Three.js flick-the-puck bounce game | physics toy/sling | DG | Lagging so hard its unplayable; no tutorial, "No idea how to play" |
| 45 | Sub Scan | Daily find-the-mystery-subreddit on a geo map plus world "scanner" | guessing-from-image/geo | DG | very polished... hallmarks of a good daily game; scanner feature hidde |
| 46 | Alchemy Wizard | Gather ingredients, brew potions for hourly customer posts; player economy | sim/management | DG | Really fun; questions about scheduled post lifecycle |
| 50 | Dialed In | Daily Wavelength-style social guessing game | opinion/poll/social-guess | DG | No replies |
| 51 | TimeFrame (v2) | UI/color refresh of guess-the-photo-year daily | guessing-from-image/geo | DG | No replies |
| 52 | SumWords | Daily word challenge (empty post body) | word-build | DG | No messages in export |
| 53 | Weeble (Anime Wordle) | Wordle-style daily guessing anime titles/characters | word-guess | DG | How-to-play stuck: "inline scrolling... is not allowed"; fixed |
| 54 | SerpenTiles + Mosaik | Snake-tile placement puzzle and memory/mahjong hybrid (Phaser) | spatial/tile puzzle | DG | Friendly; Mosaik featured in Phaser showcase |
| 55 | LetterPaths | Bananagrams-style daily word grid with buy-tile time penalty | word-build | DG | Polished but mechanics unclear; "+30s" hidden; added how-to |
| 58 | Neon Reflex | Follow rapid instructions (tap/freeze/don't touch) with rising speed; level editor | reaction/timing | DG | Clipping, inline scroll trap, dead buttons; difficulty curve ideas |
| 60 | Abandoned Game (Princess Elara) | Abandoned 30-chapter choice RPG where the correct choice randomizes | RPG/roguelike | none/uncle | burned yourself out by trying to make a really huge game |
| 61 | Small Skies | Spatial logic: route flights around storms before airports overflow | spatial/tile puzzle | DG | Can't figure out how to play; WebGPU renders black map |
| 62 | GeoPoll (global aura) | Geo-mapped polls with aura farming, leaderboard and stats | opinion/poll/social-guess | DG | UI well put together; splash blurry; show past polls |
| 64 | Mahjong Arena | Daily competitive mahjong solitaire arenas, coins for fastest | chess/board-classic | DG | Nice; needs a "?" how-to-play |
| 65 | Redd Conspiracy | Cork-board connect-the-dots daily conspiracies with red string | collective-shared-world | DG | stands a good chance at getting featured |
| 66 | MemeJak | Unscramble daily hot memes from r/memes | spatial/tile puzzle | DG | No replies |
| 68 | Stonks | Trade a subreddit's memes and moments like stocks | sim/management | DG | Looks fun; dev asked a mod to install it, declined |
| 69 | Sorta | Daily word-sorting puzzle (Disorderly x Connections) | word-build | DG | very satisfying; splash example tiles look clickable, Play button hidd |
| 70 | (untitled, r/RedditGames) | Link-only game post | other | DG | No replies |
| 72 | Core Override | Mech shoot-em-up RPG: classes, loot, skill tree, auction house | RPG/roguelike | none/uncle | Looks pretty awesome; dev notes players create character then quit |
| 73 | Sword 'N' Shields | Auto-battle RPG; tournament mode pits you against other Redditors' saved builds | async PvP/raid | DG | (continues) |
| 77 | Sorta (week 2) | Week-2 update of daily category sorting puzzle | word-build | DG | Title word "Sorta" mistaken for a puzzle element |
| 78 | Golfddit | Cleaned-up procedural minigolf from last year's Kiro hackathon | physics toy/sling | none/uncle | nice polish, fun; no audio; add stopped-ball indicator, ramps |
| 79 | Circus Hero | Bounce-on-trampoline arcade game | physics toy/sling | none/uncle | Lags; inline scrollbars; can't mute; support button "Dark UX pattern" |
| 80 | Sneakle | Find-the-hidden-word game; won Best Use of GameMaker | word-guess | DG (winner | No replies |
| 81 | Say 8 | Name 8 answers to one prompt in 80 seconds | trivia/quiz | none/uncle | Fun but hard to type fast; show missed answers longer |
| 83 | Subreddit Terrarium (concept) | r/place meets Stardew: flair roles co-build ecosystem grid with rate limits | collective-shared-world | none/uncle | Brief positive replies only |
| 84 | Skipper | Dart prototype ported to Reddit, posted on r/PandarGames | other | none/uncle | I liked it! |
| 85 | TimeFrame (next steps) | Asks for ideas: modes, scoring, photo themes | guessing-from-image/geo | none/uncle | Skip non-essential screens; start on guess screen like Pixelary |
| 86 | Last Word Standing | Daily timed Shiritori word chain | word-build | none/uncle | love it; show the remaining time |
| 88 | Wordframe | Daily 5x5 word-grid deduction puzzle | word-guess | none/uncle | Liked; how-to opens a separate page; word list rejected valid words |
| 96 | Boot & Glove | Penalty shootout with 211 nations, leaderboards, friend challenges | sports | none/uncle | Liked aesthetics/loading animation; dev asks how to get players |
| 97 | nursetype | Personality quiz for nurses (sharing/tagging coworkers) | trivia/quiz | none/uncle | Text issues; unbacked social-proof claim |
| 101 | Manga reverse-search game (idea) | Users upload manga panels; bot or players guess title for points | guessing-from-image/geo | none/uncle | Q on AI rules: OpenAI/Google APIs probably OK |
| 102 | Don't Tap It (unlimited) | Unlimited mode for a don't-tap reaction game | reaction/timing | none/uncle | No replies |
| 104 | Stop to Top | Stop the timer at exactly 5.000 seconds | reaction/timing | none/uncle | No replies |
| 105 | STEM Daily | Daily STEM/Euler puzzle; asks about a user bug report | number/logic puzzle | none/uncle | No replies |
| 107 | Mini Sudoku | Mini sudoku seeking users; asks about app avatar | number/logic puzzle | none/uncle | No replies |
| 109 | Stop to Top (modes) | Adds new timing modes | reaction/timing | none/uncle | No replies |
| 110 | Modfolio | Mod-themed TCG: commit mods to tug Karma/Comments/Posts tracks | card/deck | none/uncle | already out of the box and reall good |
| 126 | GradeGuessr / SlabGuessr | Guess the grade of a graded collectible card | guessing-from-image/geo | none/uncle | Too discouraging for novices; try ordering/higher-lower; themed sub po |
| 128 | TwentyClues | Guess an animal, choosing one of 3 clues per turn | trivia/quiz | none/uncle | No replies |
| 142 | QuizMaster | Mod-configured daily 5-question trivia auto-posted per subreddit | trivia/quiz | none/uncle | Kewl only |
| 145 | Dungeon of Ruin (idea) | Forward-only text roguelike, chamber events, hunger, bosses | RPG/roguelike | none/uncle | No replies |
| 149 | Bingo! | Scheduled AI-assisted community bingo cards for mods to run | collective-shared-world | none/uncle | Fun idea; text too small; time zone unclear |
| 150 | Text Adventure (idea) | Classic text adventure with avatar visual helper and loot leaderboard | RPG/roguelike | none/uncle | No replies |
| 157 | WordHop | Chain words by meaning from start word to end word | word-build | none/uncle | No replies |
| 175 | Dead Men Tell No Tales | Pirate roguelike deckbuilder | card/deck | none/uncle | No replies |
| 180 | 10tageChess | Classic PvP chess inside a post | chess/board-classic | none/uncle | No replies; thanks Devvit team for quick approval |
| 182 | Dozens | Daily 12-clue word/trivia puzzle; users publish themed Dozens | trivia/quiz | none/uncle | No replies |
| 183 | Spell Royale | Word game with battle-royale, shapes and Lexicube modes | word-build | GwH? | No replies |
| 186 | Wordy Bunch | Daily Boggle-style tracing word grid, per-community leaderboard | word-build | GwH? | No replies |
| 187 | Patchwords | Build the funniest sentence from limited words; community votes | opinion/poll/social-guess | GwH | Love the style; needs more words, daily retention strategy |
| 188 | Cyber Pong | Pong-style arcade game | reaction/timing | GwH? | Mouse leaves post window; no end score shown |
| 189 | Candy Merge | Merge candies to fulfil orders other Redditors place in your post | async PvP/raid | GwH | haven't seen such perfect animations; approval rejections on gating/UG |
| 190 | TypeVista | Typing roguelike survivors-lite | RPG/roguelike | GwH? | sound design is amazing; can get redundant |
| 191 | Reigncraft | Procedural isometric survival-builder; land claims, befriend NPCs/animals to play as | RPG/roguelike | GwH | first game ... that looks like a real game; toolbar overlap, movement  |
| 192 | Redeal | Deckbuilding roguelike with daily challenges and custom modes | card/deck | GwH? | No replies |
| 193 | PlanetFall | Lost-astronaut platformer with a level editor to share levels | platformer/runner | GwH | Add level select after win; title typo |
| 194 | fiLLR | Fill-the-grid puzzle with difficulty modes | spatial/tile puzzle | GwH? | Broken: "nothing is happeinging" on click |
| 195 | Myndrot | Phaser 4 auto-battler/roguelite: recruit and fuse enemies, shared multiplayer parts | RPG/roguelike | GwH | The best game I have given feedback to; grass visuals praised |
| 196 | Raidyard | Async base-raid: 9x9 base + squad, all raids resolve daily with replays | async PvP/raid | GwH | No replies |
| 197 | Step Hundred | Retro physics platformer: climb 100 steps; vote next day's level | platformer/runner | GwH | hella fun and addicting; gets stuck, punishing falls, needs tutorial |
| 198 | Soccer Stock | Trade World Cup teams/players like stocks; propose new assets | sim/management | GwH? | No replies |
| 199 | scrawl! | Draw lines with depleting crayons to guide a ball into a goal | drawing/tracing | GwH | Confusion over red-crayon ink |
| 200 | 1-10 opinion game | Rank an opinion on a topic from 1 to 10 | opinion/poll/social-guess | GwH? | No replies |
| 201 | Heist (concept) | Subreddit co-plans a daily vault heist by placing tools on a shared blueprint | collective-shared-world | GwH | UI digestible but looks desktop-heavy |
| 202 | DailySpeedway | Voxel time-trial racing; build tracks as posts, race ghosts as snoovatar | sports | GwH | Nice! only |
| 203 | Triple Take | Two pictures combine into three answers; rarer answers score more | opinion/poll/social-guess | GwH | No replies |
| 204 | SEISMIC | Community stacks one shared tower; random earthquakes topple it | collective-shared-world | GwH | old idea but i like to play it |
| 205 | Geodle | GeoGuessr-like 360 panoramas, solo + live multiplayer | guessing-from-image/geo | GwH? | No replies |
| 206 | SpyShot | Bounce bullets and TNT chain reactions to clear rooms; level editor posts | physics toy/sling | GwH | Emoji icons look unpolished; no hook; guns unlikely to be featured |
| 207 | Squeeze Blocks | Classic school-days pen-and-paper style game vs strong AI | chess/board-classic | GwH | You're gonna win an award for this; sub was private |
| 208 | Daily Zomble | One-control zombie survival; daily winners rewrite tomorrow's run | reaction/timing | GwH | damn hard; slow player down |
| 209 | CityPin | Daily: pin city locations and see others' guesses | guessing-from-image/geo | GwH? | No replies |
| 210 | Minute-Long King | Seize and hold a single throne; live tug-of-war to dethrone | collective-shared-world | GwH | what other people will do while i am reigning led to tug-of-war update |
| 212 | Meowcert | Cat-band rhythm game; every post is a show; host with own music and charts | rhythm/music | GwH | loving the cats; needs Android testers |
| 213 | Flicker (playtest) | First-time game dev core loop, shown via video | reaction/timing | GwH | Peer asks how splash pulls username |
| 214 | Nightfall | Async kingdom raiding; all raids resolve nightly with battle report and revenge | async PvP/raid | GwH | No replies |
| 215 | Save Pip | One-tap rescue puzzle: pick the right object for each scene | other | GwH | cute... Easy to play; some objects unclear; "Every... new round I must |
| 216 | Unlit | Steer a ball through dark mazes with timed turns; UGC level creation | reaction/timing | GwH | Perf stutters/laptop heat; "reads a bit too AI to me" |
| 217 | TaaraNight | Daily constellation ritual: connect real stars, reveal myth, share sky card | drawing/tracing | GwH | Relaxing, educational; robotic narration jarring; add user-created con |
| 218 | Dig (empty duplicate) | Empty duplicate of #221 | collective-shared-world | GwH | No messages |
| 219 | MinePath | Turn-based minesweeper roguelike | RPG/roguelike | GwH? | No replies |
| 220 | COPYCAT | Memorize and repeat emoji sequences | reaction/timing | GwH? | Solid concept; UI basic |
| 221 | DigDigDig | One shared never-resetting hole; dig runs on one air tank, canary faints if idle | collective-shared-world | GwH | No replies |
| 222 | ShadowChess | Massively multiplayer networked chess variant | chess/board-classic | GwH | Works well; UI "vibecoded" (dev); help pages overflow on mobile |
| 223 | Royal Game of Ur | Ancient race board game | chess/board-classic | GwH? | No replies |
| 224 | GOMINIGOLF | Chill daily procedural minigolf | physics toy/sling | GwH | Fun; "feels like I am playing blind"; suggest user levels |
| 225 | Ghost Rally | Physics rally vs top-3 ghost replays; date-seeded daily track; track editor | sports | GwH | Lean buttons overlap; dev shares growth stats, open-sourced |
| 226 | Rope & Nails | String-art puzzle: wrap string around nails to match pattern; puzzle maker | spatial/tile puzzle | GwH | Inline swipe scrolls feed; "avoid scroll whenever possible"; splash no |
| 227 | Minute-Long King (tug-of-war) | Update: crowd STORM vs king HOLD live tug-of-war bar | collective-shared-world | GwH | No replies |
| 228 | COPYCAT v2 | Adds PvP mode to emoji sequence memory game | reaction/timing | GwH? | No replies |
| 229 | Stringwords | Daily word board; asks about new seed difficulty | word-build | GwH? | No replies |
| 230 | Sticker Space | Draw stickers, community votes set rarity, decorate and vandal others' Spaces | drawing/tracing | GwH? | No replies |
| 231 | Flicker | Network-interaction game entry; asks for playtesters | reaction/timing | GwH | No replies |
| 232 | Detour | Maze-based puzzle strategy game | spatial/tile puzzle | GwH | tutorial is good, and I enjoyed playing it |
| 233 | Guesseddit | Guess which subreddit a real post came from; submit decoys | guessing-from-image/geo | GwH | Devvit rules: reusing others' posts may need author consent |
| 234 | Knot Solver | Drag pegs to untangle overlapping ropes; 100 levels | spatial/tile puzzle | GwH | Works on desktop; progression dead-ends after confetti |
| 235 | HexenQuest | Hex-crawl RPG: spin to fight, loot, subreddit raid bosses | RPG/roguelike | GwH | No external replies |
| 236 | FallStack (playtest call) | Asks 5 naive testers for a comprehension test | platformer/runner | GwH | No takers ("Anyone???!") |
| 237 | Wakelings | Pixel-art hackathon game, link only | other | GwH | fun game! the pixel art was really so cool |
| 239 | Commune Critter | Communal Tamagotchi per post; top comment sets creature instinct; heirs hatch | creature/pet | GwH | No replies |
| 240 | Minute-Long King (dethrone) | Reign until knocked off; dethrone pings; collectible random auras | collective-shared-world | GwH | No replies |
| 241 | Endless Dungeon | One shared hero; subreddit votes A/B/C daily; community epitaphs | RPG/roguelike | GwH | No replies |
| 242 | TinTen | Rhythm rollercoaster; users build levels from music and own art | rhythm/music | GwH | Works well but hard; wants keyboard input |
| 243 | The Dig | Short story microgame | other | GwH | No replies |
| 244 | Breachline | Lane-strategy roguelike with daily card decks | RPG/roguelike | GwH | No replies |
| 245 | Sudoku Bears | Cozy daily sudoku with bears instead of numbers; streaks | number/logic puzzle | GwH | No replies |
| 246 | Beat & Blade | Medieval rhythm combat vs weekly champion | rhythm/music | GwH? | No replies |
| 247 | Bar for Bar | Collaborative DAW: daily layers voted into evolving track | collective-shared-world | GwH | No replies |
| 248 | Karma's Realm | Kingdom that reacts to your karma | sim/management | GwH? | Can't play: "private realm belongs to owner" |
| 249 | DailyBlocks | Block puzzle with weekly and private 8-player tournaments | spatial/tile puzzle | GwH | Optional social OK, forced social off-putting |
| 250 | Maggot Miners | Lemmings-like daily dig puzzle guiding miners to portal | spatial/tile puzzle | GwH | Couldn't figure out how to stop maggots |
| 251 | Big Scratcher | Scratch-ticket survival roguelite with party members | RPG/roguelike | GwH | Absolutely awesome; full-screen reset exploit, ticket flow unclear |
| 253 | FallStack | Jump-king climber; each player's fall mutates the shared daily tower | platformer/runner | GwH | Blurry text, unclear jumping, busy UI, no music; didn't win |
| 255 | The Daily Machine | Community Rube Goldberg: place pieces to get marble to goal | collective-shared-world | GwH | No replies |
| 257 | DrawAndDrive | Draw paths to guide cars; campaign plus user challenges | drawing/tracing | GwH | No replies |
| 258 | MarbleMazes | Tilt-control trap marble platformer with level editor | platformer/runner | GwH? | No external replies |
| 259 | Fatastrophic | Feed a cat | creature/pet | GwH? | No replies |
| 260 | Mini Racer | Time-trial racing with quick restart | sports | GwH? | Fun with keyboard; mouse/mobile steering broken |
| 261 | Sword & Elixir | Proof-of-concept MMORPG: life skills, guilds per subreddit, exchange | RPG/roguelike | GwH | Mostly dev log; ya336 tested; no mobile support |
| 264 | CapThat | Caption game: turn captions into meme-image comments | opinion/poll/social-guess | none/uncle | No replies |
| 265 | Pipes Sudoku | Daily logic: build one pipe using row/column counts | number/logic puzzle | none/uncle | No replies; dev asks about growth |
| 266 | Primal Dungeon | First-person d20 dungeon crawler, permadeath; daily seed idea | RPG/roguelike | none/uncle | No replies |
| 267 | Deepspace Haul | Daily-jump space trading season leaderboard | sim/management | none/uncle | Kill all scroll, add events, chat, player contact |
| 268 | Blackout Cascade | Light a city grid: houses need N inputs, give M outputs | number/logic puzzle | none/uncle | Scrolljacking, boilerplate footer, needs comments; gradients "AI gener |
| 269 | Ice Hop | Daily puzzle: hop penguins into water, par/stars | spatial/tile puzzle | GwH (built | No replies |
| 270 | Cluepool | Collaborative daily rule-deduction: each tester adds one clue to shared pool | collective-shared-world | none/uncle | No replies |
| 271 | PI Zidan's Daily Mysteries | 1920s logic-grid case files with grades; make own puzzles | number/logic puzzle | none/uncle | Go inline; paginate; spark comment conversations |
| 272 | The Last Draft | Retro basketball draft-and-battle management (GwH honourable mention) | sports | GwH (honou | No replies |
| 273 | PrismFall | Indie studio shooter with upgrades | other | none/uncle | Fun; slow start, missing variety |
| 274 | Chantgeon | Daily dungeon crawl: type skill names to fight; permanent progress | RPG/roguelike | GwH? ("Red | No replies |
| 276 | Gravity Golf | Daily orbital golf puzzle, one scored run, replay codes | physics toy/sling | none/uncle | Joke reply only |
| 278 | grittyblocks | Falling-block puzzle | spatial/tile puzzle | SS? | Really fun; animate quick drop; hooked |
| 280 | AGAAT | ScoreSpace jam tower game, MS Paint art | other | SS | (continues) |
| 282 | Time Decay | Gothic cozy survival-crafting sim as unwanted guest | sim/management | SS | Impressive fast build; goal unclear, looping audio, inventory full on  |
| 283 | Scores | Daily: find the word with the highest score | word-build | SS? | No replies |
| 284 | stoppage | Game-jam progress thread (no content) | reaction/timing | SS | No replies |
| 285 | Secondhand | Stopwatch roguelike: stop unseen hand to hit attack/defend; others continue your run | RPG/roguelike | SS | Cool aesthetic; how to play unclear; ticking sound distracting; parts  |
| 286 | Walk Game | Revived 2025 hackathon game: walk, graffiti, faction territories planned | collective-shared-world | none/uncle | Huge fan... great to see a resurgence; ground confusing, arrow keys |
| 288 | Pocket Escape | Create custom 3D escape rooms; solve solo or live with others | spatial/tile puzzle | SS | 1 day gang; snoovatar in 3D liked |
| 289 | Letter Swapper | Swap tiles until every row is a word; custom puzzles | word-build | SS | No external replies |
| 290 | remiT | Competitive queueing joke game | other | SS | No replies |
| 291 | pixyClocks | Tap to fire ball along rotating clock hand; level generator | reaction/timing | SS | Amazing idea |
| 293 | StickWarTime (SWaT) | Stick-figure war/upgrade battler vs CPU levels | other | none/uncle | No external replies |
| 294 | Magic Football | Simultaneous-turn hex football, 1v1 | sports | none/uncle | No replies |
| 296 | MysterySort | Premium 2.5D color-sorting puzzle | spatial/tile puzzle | none/uncle | No replies |
| 299 | Scores (update) | Global score graph, share-to-challenge, subscribe button | word-build | none/uncle | No replies |
| 301 | Community Fate | Community reads creepy mystery and votes the next chapter | collective-shared-world | none/uncle | ask them yourself instead of making an AI write it |
| 302 | Pop Answers | Family-Feud style: guess most popular survey answers; user surveys | opinion/poll/social-guess | none/uncle | Fun!; asks source of answers |
| 305 | F1 Manor | F1 predictions, live quizzes, streaks, community leaderboards | trivia/quiz | none/uncle | No replies |
| 306 | Folly Puzzle | Puzzle where each post is a level; later community level editor | spatial/tile puzzle | GwH (state | Discussion of featuring form; no gameplay critique |
| 308 | 99 Nights | Solo/co-op survival: keep fire, craft, rescue kids; IAP | RPG/roguelike | none/uncle | No replies |
| 309 | Desert Thunder | Desert Strike-like attack helicopter game, 100+ upgrades, IAP | other | none/uncle | No replies |
| 311 | Mr Pangwin | Vampire-Survivors-like penguin game | RPG/roguelike | none/uncle | Not responsive, emoji icons, weak art, "why... a good fit for Reddit?" |
| 313 | BugHunt Daily | Daily spot-the-bug code puzzle with explanation | trivia/quiz | none/uncle | No replies |
| 314 | ColourMap | Daily map-coloring puzzle; asks how to signal playability | spatial/tile puzzle | none/uncle | Interactive is clear but goal isn't; featuring criteria "a mystery" |
| 315 | Kramer & Korsaren 1550 | Trading/dynasty game; seeks playtesters | sim/management | none/uncle | Pointers to r/Devvit Request App Feedback, r/playmygame |
| 316 | Trivititan | Trivia plus world boss; weekend boss rounds | trivia/quiz | none/uncle | No external replies |
| 317 | Hivemind | Mark your opinion on a spectrum, predict the crowd's middle | opinion/poll/social-guess | none/uncle | Cute; results should be in-feed, not behind opening game |
| 318 | Rook Yea! | Chess: live matchmaking, daily correspondence, bots, puzzles, 3D | chess/board-classic | none/uncle | No replies |
| 319 | Marketing Simulator | Business sim: city of marketing-channel buildings, real growth stats | sim/management | none/uncle | No replies |
| 320 | Infinity Orbs | Idle RNG orb rolling with guilds, community goals, chat | idle/clicker | none/uncle | No replies |
| 321 | Trace Race | Daily single-stroke shape trace for speed/accuracy; percentile leaderboard | drawing/tracing | none/uncle | Fun but over quickly; post-as-user glitch; trace should vanish |
| 322 | Flip Fates | Community tosses a coin to decide your two-sided commitment | opinion/poll/social-guess | none/uncle | No replies |
| 323 | Hivemind (iteration) | Daily scale topic: your take vs predicted sub average | opinion/poll/social-guess | none/uncle | No replies |
| 324 | Daily Siege | Daily tower defense; community-voted user map becomes tomorrow's siege | collective-shared-world | none/uncle | No replies |
| 326 | Howzat | Cricket batting/bowling with daily six-ball chase | sports | none/uncle | No replies; approved by Reddit team |
