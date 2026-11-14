# 03 — What wins: synthesis

**Evidence tags used throughout**
- **[Reddit]** said by Reddit or its judges, with URL.
- **[Partner]** said by a partner judge panel's own publication (Phaser), with URL.
- **[Dev]** said by the winning developer, with URL.
- **[Data]** my own count over Devpost galleries and project pages (method in §2).
- **[Inference]** my reasoning. Treat these as hypotheses.

**The biggest gap in this file:** I could not read Reddit's own winner posts on r/Devvit or the comment
threads under them (Reddit blocks this environment; see `log.md`). Reddit's published reasons in this file come
from Devpost updates and Reddit's developer blog (developers.reddit.com/docs/blog), quoted in §0b. **If you
paste the r/Devvit winner posts for Daily Games 2026 and Games with a Hook, the [Reddit] evidence below gets much
stronger.**

## 0b. Everything Reddit has said about what it rewards (outside the briefs)

| Quote | Who / where | Context |
|---|---|---|
| "When judging, we go beyond "fun to play." We also look for: Delightful user experiences · Polished, thoughtful UI · That unique sense of "Reddity-ness" · **How well the game might work in Reddit feeds**" | Reddit Developer Platform blog, Sep 11 2025. https://developers.reddit.com/docs/blog/hackathon-inspiration | Written *about hackathon judging*. The only direct statement of judging priorities outside the criteria. **[Reddit]** |
| "The winning demos stood out for their ingenuity in bringing redditors together, unique concepts, and delightful gameplay." | Kiro winners announcement, Nov 2025. https://communitygames2025.devpost.com/updates/40100-announcing-the-community-games-challenge-winners | About the actual winners. **[Reddit]** |
| "this was one of our most competitive hackathons yet … The level of polish across the board was inspiring, and the scoring was razor-close." | Fun and Games winners blog, Oct 2025. https://developers.reddit.com/docs/blog/fun-and-game-hackathon-winners | **[Reddit]** |
| "**Apps that lead to more posts are the ones that win.**" "Build tools, not just toys … The most magical moments happen when users do the unexpected." "Avoid overly complex or unorthodox implementations." "Focus on apps that drive new content (user generated content is a great way to achieve this)" | Marcus Wood, Staff Engineer, Developer Platform. https://developers.reddit.com/docs/blog/mobile-first-development | About **platform success**, not hackathon judging, but from the team that judges. **[Reddit]** |
| "A majority of Reddit's logged-in user base accesses the platform via mobile … prioritize touch-first UX … 'thumb zones' … Larger tap targets (44x44px) … key buttons near the bottom … Use in-game overlays and tutorials" | Same post | **[Reddit]** |
| "cautioned against spammy tactics like flooding comment threads with … auto-progress updates … prompting subreddit subscriptions within the game or encouraging comments only after an 'aha' moment like completing a game level." | Same post | Matches the new "Clear End States" item. **[Reddit]** |
| Testing: "Platform and device light mode/dark mode settings … Responsiveness on mobile devices … Text and component sizes based on device and accessibility settings" | Same post | **[Reddit]** |
| chook's developer on Honk (300K+ subscribers): "once I added the level builder, things really took off … That fresh content kept pulling in new users through Reddit's feed algorithm." Advice: "User Generated Content is your friend." "Think mobile-first: Most players will be on phones." | Reddit blog profile, Oct 2025. https://developers.reddit.com/docs/blog/honk | **[Dev, published by Reddit]** |
| Games with a Hook brief lists **r/bridgedit** and **r/kraw** (Daily Games' 1st and UGC winners) as "Examples of games on Reddit that bring users back day over day" | https://redditgameswithahook.devpost.com/ | Reddit still endorsing its own winners four months later. **[Reddit]** |

*[Inference]* Read together, Reddit's staff keep coming back to one idea: **a game whose play generates new posts and content for the feed**, is touch-first, and isn't spammy. That matches the grand-prize pattern in §1.

---

## 0. How the brief has changed, and what's new this year

| Criterion | GP 2024 | Hack Reddit 2025 | Fun & Games 2025 | Kiro 2025 | Daily Games 2026 | Hook 2026 | **Game of the Day 2026** |
|---|---|---|---|---|---|---|---|
| Delightful UX | ✓ (tested on desktop) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (**first in tie-break**) |
| Polish | — | "not ready for launch, but self-explanatory" | "as close to publishable" | + "custom first screen required for full score" | "as close to publishable" | same | same |
| Reddit-y | "Uniquely suited to Reddit" | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 4th criterion | Relevance + Original | Built for the Feed | UGC *or* Recurring Content | Community Play | Recurring Content | Hook-y | **Daily Content** (= Recurring Content text) |
| "NOT looking for" list | — | — | — | — | — | first appears | expanded ("make it accessible", "or riff on any existing game concept") |
| Judge device stated | Desktop | Desktop | Desktop | — | — (but a Mobile prize) | — ("bonus points for a good mobile experience") | **not stated** |
| Sub-prizes that rewarded UGC / mobile / retention | UGC $10k | — | UGC category | — | Mobile, UGC | Retention, UGC | **none** |

**New this year. Past winners can't teach us these:**
1. **"Things that will make your Daily Game stand out"** (verbatim in `00-the-ask.md` §4). This is the first time Reddit has said what UX it wants: minimal setup screens, contextual hints instead of instruction walls, clear visual identity with accessible contrast, a start screen limited to "game name, description, date, attribution, stats", **"a clear result card that offers a meaningful next step"**, "Don't overwhelm players with multiple end screens", and Journeys instrumentation. *[Inference]* This list reads like a reaction to what judges kept seeing in Daily Games and Games with a Hook entries: cluttered menus, text-wall tutorials, multiple end screens. Several honorable mentions had busy multi-button hubs.
2. **Devvit Journeys** as a named bonus. No past winner could have used it, because the API is new. Caveat: events only flow after app review, yet the brief says not to publish (see `00-the-ask.md` §8).
3. **"make it accessible"** in the AI-slop clause, and "accessible contrast, legible text" under Visual Craft.
4. **No UGC or mobile sub-prizes.** In the last two hackathons the most UGC-heavy and mobile-polished games had their own $3k prizes. Now they compete head-on for the $15k and the ten HMs. *[Inference]* This slightly raises the bar for HMs.
5. **"Best Ported Daily Game"**, a separate $6k track for owned IP. Whether a port can also win the main prize is unanswered (forum, 2026-11-13).
6. The 4th criterion's wording is unchanged from Daily Games 2026 ("Recurring Content" → "Daily Content"). **So Daily Games 2026 is the closest precedent by far.**

---

## 1. Testing the hypothesis: "simple, tight games beat big or flashy ones"

**Verdict: not supported as stated.** The evidence points to a different variable. "Simple vs. big" doesn't separate the winners. **"One-sentence premise + a loop that turns play into new Reddit content + a strong, coherent look"** does, and both simple and big games can have those.

The seven grand-prize winners (§A of `02-games.md`):

| Winner | Scope / tech | Premise fits in one sentence? | Players' actions create new posts / visible community artifacts? | Distinct visual identity? |
|---|---|---|---|---|
| Sketchy Solutions (Hook) | **Small**: one canvas, one board | ✓ "invent a fix for a silly problem" | ✓ user prompt posts, drawings pinned to a board | ✓ cosy pegboard room |
| BridgeDit (Daily) | **Big**: 3D physics sim + editor | ✓ "build a bridge under budget" | ✓ user-made levels as posts | ✓ polished 3D |
| Tower Race (Kiro) | Medium, rough, "full of bugs" | ✓ "race up a tower, steal it" | ✓ each stolen core → a new tower post | ✓ pixel art |
| Hexaword (F&G daily) | **Small**: one screen, 6 tiles | ✓ | ✗ (curated daily pool) | ✓ minimal but deliberate |
| Oneline (F&G UGC) | Small | ✓ "draw it in one line" | ✓ drawings for others to guess | ✓ hand-drawn UI |
| chook (Hack Reddit) | Medium, 3D | ✓ "how long can Reddit keep a chicken alive?" | ✓ (death → hiscore post) | ✓ low-poly 3D |
| Emoji Charades (GP 2024) | Small | ✓ | ✓ user clues as posts | ✓ clean |

- Size varies from tiny (Sketchy, Hexaword) to large (BridgeDit). **[Data]**
- All seven have a premise you can say in one breath. **[Inference]** from the write-ups.
- Six of seven turn players' actions into **new posts or a visible shared artifact**. Hexaword is the exception, and it won a category that scored curated daily content. **[Data]**
- The developers themselves argue *against* scope: chook's dev "tried to pick a super simple concept so that I wouldn't overscope" **[Dev]** (https://devpost.com/software/hivemind-l0vmfr). Hearthvale (HM) "cut two finished features" and concluded "every retention hook worked better shown than explained" **[Partner]** (https://phaser.io/news/2026/08/games-with-a-hook-hackathon-phaser-winners). Cattack! pivoted because "the core loop just was not delivering that addictive itch" **[Dev]** (https://phaser.io/news/2026/08/cattack-phaser-reddit-hackathon-interview).
- **Counter-evidence to "simple wins":** the Daily Games grand prize, the closest precedent to ours, went to the *most technically ambitious* game in that winner list (BridgeDit), and its HMs were mostly simple daily puzzles. **[Data]**
- **Counter-evidence to "big or flashy wins":** in Games with a Hook, participants publicly complained that winners were "very basic" next to more elaborate entries (forum thread, `01-hackathons/2026-06-games-with-a-hook.md`). Many elaborate entries (an extraction ARPG, an MMO-ish village, collectible sports) got HMs or nothing, while the grand prize went to a drawing board. **[Data]**

**A refinement of your hypothesis that the evidence does support [Inference]:** *tight beats sprawling.* Each winner does **one thing** and has **one obvious action on the first screen**. Some of them then execute that one thing with a lot of craft (BridgeDit's 3D, chook's 3D, Cattack's hand-drawn art). "Simple" is right about the **concept and the first interaction**. It is wrong if it means "low production value".

---

## 2. Quantitative comparison: winners vs. everyone else (last two hackathons)

**Method [Data]:** I scraped every project page in the Daily Games 2026 (522) and Games with a Hook (706)
galleries, 1,228 pages in all, and flagged traits with keyword regexes over title, tagline, write-up and
"built with" tags. Winners = 28 (2 grand, 6 category, 20 HM); non-winners = 1,200. **Caveats:** keyword
flags are crude (a game can have a leaderboard and never use the word), n=28 is small, and write-ups are
self-descriptions. Treat a difference of under about 1.5× as noise.

| Trait (keyword flag) | Grand (2) | Category (6) | HM (20) | **All winners (28)** | **Non-winners (1,200)** | Ratio |
|---|---|---|---|---|---|---|
| mentions daily content | 50% | 67% | 75% | 71% | 72% | 1.0 |
| leaderboard | 0% | 67% | 60% | 57% | 65% | 0.9 |
| streak | 0% | 17% | 25% | 21% | 35% | 0.6 |
| comments | 50% | 50% | 30% | 36% | 36% | 1.0 |
| community voting | 0% | 17% | 20% | 18% | 23% | 0.8 |
| "multiplayer / together / real-time" | 0% | 17% | 50% | 39% | 64% | 0.6 |
| **user creation (editor / create your own / UGC)** | **100%** | 33% | 35% | **39%** | **27%** | **1.4** |
| **flair** | 0% | 17% | 25% | **21%** | **11%** | **1.9** |
| **hand-made art (hand-drawn / pixel art / I drew / artist)** | 0% | 33% | 40% | **36%** | **14%** | **2.6** |
| **puzzle** | 50% | 33% | 55% | **50%** | **35%** | **1.4** |
| drawing as mechanic | 50% | 50% | 25% | 32% | 18% | 1.8 |
| audio / music / sound | 0% | 50% | 15% | 21% | 28% | 0.8 |
| 3D (three.js / babylon / "3d") | 50% | 17% | 5% | 11% | 9% | 1.2 |
| mentions AI dev tools | 0% | 0% | 30% | 21% | 29% | 0.7 |
| uses an LLM in-game | 0% | 0% | 5% | 4% | 8% | 0.4 |
| trivia / quiz | 0% | 0% | 0% | **0%** | 10% | 0 |
| idle / clicker | 0% | 0% | 0% | **0%** | 3% | 0 |
| **Reddit/karma/subreddit/snoo/upvote in title or tagline** | | | | **21%** | **41%** | **0.5** |
| links a playable reddit.com/r/ post | | | | **93%** | **73%** | 1.3 |
| emoji per 1k chars of write-up (mean) | | | | 0.11 | 0.28 | 0.4 |
| AI-ish buzzwords per 1k chars ("seamless", "immersive", "leverage", "elevate", "vibrant"…) (mean) | | | | 0.10 | 0.17 | 0.6 |
| median write-up length | 1,845 chars | 2,114 | 3,056 | **2,253** | **3,237** | 0.7 |
| demo video attached | 50% | 50% | 70% | 64% | 56% | 1.1 |

What this says **[Inference]**:
- **Daily content, leaderboards, streaks, comments and voting are table stakes.** Non-winners have them at the same rate or higher. Having them won't lift you out of the pile.
- **The positive differentiators are craft and identity signals**: hand-made art (2.6×), flair (1.9×, small n), drawing and creating mechanics, and puzzle cores.
- **The negative signals match the "NOT looking for" list**: Reddit-themed titles (half the rate), trivia (zero winners), idle/clicker (zero), in-game LLMs, and write-ups that read as AI-generated (more emoji, more buzzwords, longer). That list is not decorative. It describes the pile that loses.
- "Multiplayer/real-time" claims are *less* common among winners. Ambitious live-multiplayer pitches don't convert.

### Repeat entrants win at about 5× the base rate [Data]

| Hackathon | Winners who had entered an earlier Reddit hackathon | Non-winners who had |
|---|---|---|
| Hack Reddit 2025 | 27% (3/11) | 16% |
| Fun & Games 2025 | 27% (4/15) | 14% |
| Kiro 2025 | 38% (6/16) | 23% |
| **Daily Games 2026** | **50% (6/12)** | **12%** |
| **Games with a Hook 2026** | **62% (8/13)** | **11%** |

(Only counts entries whose Devpost team members are public.) Individuals with repeat wins: johnnyrainbow (chook 1st → TinTen), michaelrpauley (KarmaCrunch → Reddictionary), AMACAFELLA (Oneline → Guess By, Rabbit Hole), tlpythonuse (Tankdit HM → **BridgeDit 1st**), HammertimeStudio, Drewls, viktor-snaer23, herman-ptacnik.

Two readings, and I can't tell them apart from here:
- (a) **Platform skill and calibration.** Repeat entrants know what Devvit can do, what loads fast inline, and what this panel rewards. They also have time to polish, because they aren't learning the platform. **[Inference]**
- (b) **Familiarity with the panel** via Discord. A Games with a Hook participant alleged exactly this; Reddit did not respond. **[Data: the allegation exists; its truth is unverified]**

Either way, a first-time entrant is the underdog, and the gap is large. **[Inference]** The part of (a) you can control is getting your game in front of the Devvit community (Discord, r/Devvit "Feedback Friday", r/GamesOnReddit) *during* the hackathon. Reddit's launch guide recommends that anyway.

---

## 3. Criterion by criterion

### Delightful UX (also the tie-breaker)
- **Top winners:** one *visually dominant* action on the first screen. Sketchy: a board of others' drawings plus "Submit an Invention". Emoji Charades: two giant Play / Create buttons. Hexaword: the board *is* the screen. chook: two buttons. Tower Race: tap left or right. Oneline still has a five-button menu, but "Start Game" is the one green button. **[Data: developer screenshots; I could not open live posts]**
- **Category winners and HMs:** several are multi-mode games whose write-ups describe hubs and many systems (XO Math's five games, Miirps' collect/care/upgrade/battle, Cattack's five-planet hub, Left for Loot's town). **[Data: write-ups, plus one screenshot (Cattack). Weak evidence; I didn't see most HM first screens]**
- **Gap [Inference]:** the grand prizes seem to get to meaningful play in one tap, while the multi-system games make you choose first. Reddit's new "stand out" list pushes the same way ("minimizing setup screens", "remove clutter or secondary actions during active play").
- **Implication:** a first screen that *is* today's challenge, with a single primary action. ⚠️ *Depends on game feel and playtesting with real people.*

### Polish
- **Top winners:** polish was uneven. Tower Race shipped "full of bugs" with an unreadable light-mode splash **[Dev]**, and BridgeDit was built "in just 2 weeks" **[Dev]**. What every top winner had was a **working demo post on Reddit**. **[Data]**
- **Non-winners:** the most-liked Daily Games entry wasn't on Reddit at all (Netlify links). 27% of non-winners link no playable Reddit post, against 7% of winners. **[Data]**
- **Gap [Inference]:** Polish works as a *threshold*. You must be live on Reddit, responsive, readable, with no dead ends. Above that line it differentiates less than the loop does. The 2025 splash-screen notice shows the panel "focus[ing] … on the core functionality and user experience" **[Reddit]** (https://redditfunandgames.devpost.com/updates/38236-reddit-hackathon-update-expectations-around-splash-screens).
- **Implication:** meet the Launch Guide bar for games (custom first screen, cross-platform, no inline scrolling, immediately understandable) and test light **and** dark mode. Don't spend agent-hours past that bar at the expense of the core loop.

### Reddit-y
- **Top winners:** Reddit is the *mechanism*, not the *topic*. Player-created content becomes posts (BridgeDit, Tower Race, Emoji Charades, Oneline), one shared post collects everyone's entries (Sketchy), or the whole subreddit is one team (chook, Daily Dungeon). Reddit's one stated reason (Kiro): "ingenuity in bringing redditors together, unique concepts, and delightful gameplay" **[Reddit]** (https://communitygames2025.devpost.com/updates/40100-announcing-the-community-games-challenge-winners).
- **HMs and non-winners:** many HMs are single-player daily puzzles with a leaderboard attached (Quipit, Totalled, Spectrum 6, Just Golf It, Iso Chess). Non-winners put Reddit in the *title* at twice the winners' rate. **[Data]**
- **Gap [Inference]:** the jump from HM to first looks like the jump from "a good game posted on Reddit" to "a game that only works because it's on Reddit".
- **Implication:** the strongest documented pattern for the $15k is **player actions that create content other redditors then play, judge or react to inside the feed**. It's present in 6 of 7 grand prizes (hand-checked). By the cruder keyword flag for user-creation features, it shows up in 39% of all winners and 27% of non-winners. It is necessary-looking but **not sufficient**: Lickety-Split, Trap Makers, Trash Bandits and Mahjong Arena all had UGC-to-post loops and placed nowhere.

### Daily Content
- **Top winners:** freshness comes from **players** (BridgeDit's user levels "refreshing new puzzles every day" **[Dev]**; Sketchy's user prompts) or from **deep curated generation** (Hexaword's 30M-layout solver **[Dev]**).
- **HMs:** a daily seed or daily puzzle plus a leaderboard and streak. This is the most common pattern in the whole gallery (72% of non-winners mention daily). **[Data]**
- **Gap [Inference]:** "has a daily puzzle" doesn't separate anyone. What scores is that the daily thing is **calibrated** (Reddit's new wording: "legible, fair, and solvable with a well-calibrated difficulty curve") and **surprising**: "challenges, and intrigue".
- **Implication:** plan where the content comes from (generator + solver, or players) as a first-class part of the design. A content pipeline is something agents do well. *Calibration needs real human playtesting.*

---

## 4. Table stakes vs. differentiators

**Table stakes: everyone who placed had these, and so did most of the people who didn't [Data]**
- Running on Reddit in a public test subreddit, with a working post link.
- Some daily or recurring content.
- A leaderboard or stats; often streaks.
- Works on mobile and desktop; no inline scrolling; a custom first screen.
- A Devpost write-up describing the game.

**Differentiators: winners have them, the pile mostly doesn't**
1. **A one-sentence premise with an obvious first action.** [Inference from all 7 grand prizes]
2. **Players create content that becomes the next player's content inside Reddit** (6/7 grand prizes; 39% of winners vs. 27% of non-winners). [Data]
3. **A distinct, coherent, human-made-feeling visual identity** (hand-made art flag 2.6×; every grand prize has a recognisable look). ⚠️ *Depends on art direction.*
4. **Not on the "NOT looking for" list**: not about Reddit, not trivia, not an idle game, not a clone, no visibly AI write-up. [Data]
5. **Fun the developer can feel**: "I couldn't stop playing my own game" (Tower Race) **[Dev]**; "Many hours spent tweaking the invention editor to make it low friction" (Sketchy) **[Dev]**. ⚠️ *Depends on game feel and playtesting.*
6. **Experience with the platform and its community** (repeat entrants win at about 5× the base rate). [Data]

**Not a differentiator, despite expectations [Data]**
- **Audio.** No grand prize mentions sound design; Tower Race had none. 21% of winners vs. 28% of non-winners mention it.
- **Technical depth or 3D.** BridgeDit and chook used it; Sketchy, Hexaword and Emoji Charades didn't.
- **Feature count / retention systems.** Wordy Bunch, Lickety-Split and Mahjong Arena had extensive streaks, leagues and economies and didn't place.
- **Devpost likes.** The median non-winner has 0; winners range from 0 to 10; the most-liked entry was disqualifiable.

---

## 5. What this means for an entry to be in contention for first

Constraints the evidence supports, not game ideas:

1. **Pass the threshold early**: live on Reddit, public sub under 200 members, works on phone and desktop, light and dark mode, custom first screen, no inline scroll. Have it running weeks before the deadline, and **expect the new subreddit or app account to be auto-banned**. Watch for that and get it fixed through the forum or Discord.
2. **The first screen is today's challenge plus one primary action**, with no hub menu. (UX is the tie-breaker.)
3. **Design the loop so a player's output becomes another player's input in the feed.** This is the most consistent grand-prize trait. But keep the *creation* step low-friction; the TinTen, Oneline and Sketchy developers all said this is where they spent their effort.
4. **Daily content has a source you can sustain through Dec 9–16 without code uploads** (a scheduler plus a pre-built queue, a generator, or player content). The judging period forbids touching the submitted app.
5. **Stay off the list**: don't theme it on Reddit; no trivia, idle, space shooter, simple platformer, collaborative storytelling or clone; nothing that reads as AI.
6. **One cohesive art direction a human chose.** ⚠️ This is a human bottleneck for you.
7. **Implement the new "stand out" items literally**: contextual hints, a start screen with name, description, date, attribution and stats, **one** result card with a next step (stats, streak, comment prompt, subscribe), and Journeys events. Past winners can't have been scored on these, so they're cheap points nobody has a precedent for.
8. **Write the Devpost entry short and human.** Winners' write-ups were about 30% shorter than non-winners', with fewer emoji and fewer buzzwords. "Judges … may choose to judge based solely on the text description, images, and video" **[Reddit, rules §4]**.
9. **Show it to the Devvit community during the hackathon** (r/Devvit Feedback Friday, r/GamesOnReddit Feedback flair, Discord). This tests the game on real people, and it's the controllable part of the repeat-entrant advantage.

### Findings that depend on what agents do badly (flagged)
| Finding | Bottleneck |
|---|---|
| Distinct visual identity; hand-made art 2.6× among winners | **Art** |
| Tight first screen, one obvious action, "fun to uncover" | **Game feel + playtesting** |
| Calibrated difficulty ("legible, fair, and solvable") | **Playtesting with real people** |
| Low-friction creation step for UGC | **Game feel + playtesting** |
| Developer-felt fun ("couldn't stop playing") | **Game feel** |
| Audio | **Not a differentiator.** Deprioritise. |

---

## 6. What I'm least sure about

1. **Reddit's own reasons for specific games.** I have Reddit's general statements (§0b) but nothing that says *why* BridgeDit or Sketchy Solutions beat the rest. The r/Devvit winner posts and their comment threads are the missing primary source.
2. **Which device judges use this time.** It's not stated anywhere in the brief. The trend has moved from "Desktop web" (2024–25) to a mobile prize and mobile bonus (2026), and Reddit staff say "A majority of Reddit's logged-in user base accesses the platform via mobile." Best guess: mobile-first, but test desktop too.
3. **How Journeys is scored for unpublished apps.** Events only flow after review.
4. **Whether a port can win Best Daily Game.** This matters only if you have existing IP.
5. **Whether real player traction in the demo post matters.** Sketchy Solutions' screenshot shows 18 inventions by other redditors, and Oneline's shows a level-140 player. Winners seem to have had real people in their demo posts by judging time, but I couldn't check any post or subreddit, so this stays a hypothesis.
6. **The repeat-entrant effect: skill or familiarity?** Unresolved, see §2.
7. **Keyword-flag precision.** The trait table is directional only; n=28 winners.
