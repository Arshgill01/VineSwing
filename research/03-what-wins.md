# 03 — What wins: synthesis

**Evidence tags used throughout**
- **[Reddit]** said by Reddit or its judges, with URL.
- **[Partner]** said by a partner judge panel's own publication (Phaser), with URL.
- **[Dev]** said by the winning developer, with URL.
- **[Entrant]** said by a hackathon participant in the r/Devvit results threads (opinion, not evidence of judging).
- **[Data]** my own count over Devpost galleries and project pages (method in §2).
- **[Inference]** my reasoning. Treat these as hypotheses.

**Update (r/Devvit winner posts).** The user pasted Reddit's winner posts for Daily Games 2026 and Games with a
Hook, with every comment. Extracted quotes are in `04-reddit-winner-posts.md`. §0c below checks every finding
in this file against those posts. Claims Reddit has now stated directly are retagged from **[Inference]**
to **[Reddit]** in place, marked "↑retagged". **Remaining gap:** Reddit still hasn't said why Sketchy
Solutions won specifically, and staff ignored every request in the threads for scores, judge counts or time per game.

## 0b. Everything Reddit has said about what it rewards (outside the briefs)

| Quote | Who / where | Context |
|---|---|---|
| "**The area that most submissions struggle on is the "Reddit-y" category.** … experiences that encourage communities to interact with each other, create conversations, contribute over time, or make people want to come back and see what's happening tend to score well here. **More traditional games with longer play sessions can absolutely be great experiences, but they often have a harder time demonstrating those community qualities.** … **we try to evaluate the potential of an idea as well.**" | u/Rarer_Air_Error (Admin), Games with a Hook winners thread, Aug 2026. https://www.reddit.com/r/Devvit/comments/1vfog10/games_with_a_hook_hackathon_winners/p1xlatp/ | **The most direct statement of judging priorities Reddit has made.** Written in response to complaints about the results. **[Reddit]** |
| "The submissions that stood out were the ones that **made judges curious enough to explore the rest of the subreddit** or left them feeling like they'd miss something if they didn't come back. We were especially excited by **concepts that felt like they could grow alongside a community beyond the daily components.**" | Same comment | **[Reddit]** |
| "Our judging process is multi-round, with multiple judges evaluating submissions. Every judge brings their own perspective, so we use several rounds of review…" | Same comment | Process. **[Reddit]** |
| "The winning games stood out for their **ingenuity, unique concepts, delightful designs, and recurring gameplay mechanics.**" | u/Togapr33 (Admin), Daily Games 2026 winners post, Feb 2026. https://www.reddit.com/r/Devvit/comments/1rffubl/announcing_the_reddit_daily_games_hackathon/ | **[Reddit]** |
| BridgeDit: "**We were blown away by the thoughtful user experience, original take on daily gameplay, ease AND intricacy, and the potential to build community through bridges (and the other way around).**" | Same post | **The only per-game reason Reddit has given for a $15k winner.** **[Reddit]** |
| "we crowned three of our **highest scoring games** for superlative use of GameMaker, UGC, and Mobile gameplay." Sneakle: "brings together many mechanics users love into a unique daily challenge." SerpenTiles: "a deeper, **solo-first experience** … drag-and-drop gameplay and simple tapping, which made mobile play delightful and easy." krawlings: "post it for the community. Other users can treat it or even give it a cheeky eye-poke." | Same post | Reveals that the top four scorers were BridgeDit, Sneakle, krawlings and SerpenTiles. **[Reddit]** |
| "When judging, we go beyond "fun to play." We also look for: Delightful user experiences · Polished, thoughtful UI · That unique sense of "Reddity-ness" · **How well the game might work in Reddit feeds**" | Reddit Developer Platform blog, Sep 11 2025. https://developers.reddit.com/docs/blog/hackathon-inspiration | Written about hackathon judging. **[Reddit]** |
| "The winning demos stood out for their ingenuity in bringing redditors together, unique concepts, and delightful gameplay." | Kiro winners announcement, Nov 2025. https://communitygames2025.devpost.com/updates/40100-announcing-the-community-games-challenge-winners | **[Reddit]** |
| "this was one of our most competitive hackathons yet … The level of polish across the board was inspiring, and the scoring was razor-close." | Fun and Games winners blog, Oct 2025. https://developers.reddit.com/docs/blog/fun-and-game-hackathon-winners | **[Reddit]** |
| "**Apps that lead to more posts are the ones that win.**" "Build tools, not just toys …" "Avoid overly complex or unorthodox implementations." "Focus on apps that drive new content (user generated content is a great way to achieve this)" | Marcus Wood, Staff Engineer, Developer Platform. https://developers.reddit.com/docs/blog/mobile-first-development | About platform success, not hackathon judging, but from the team that judges. **[Reddit]** |
| "A majority of Reddit's logged-in user base accesses the platform via mobile … prioritize touch-first UX … 'thumb zones' … Larger tap targets (44x44px) … key buttons near the bottom … Use in-game overlays and tutorials" | Same post | **[Reddit]** |
| "cautioned against spammy tactics like flooding comment threads with … auto-progress updates … prompting subreddit subscriptions within the game or encouraging comments only after an 'aha' moment like completing a game level." | Same post | **[Reddit]** |
| Testing: "Platform and device light mode/dark mode settings … Responsiveness on mobile devices … Text and component sizes based on device and accessibility settings" | Same post | **[Reddit]** |
| chook's developer on Honk (300K+ subscribers): "once I added the level builder, things really took off … That fresh content kept pulling in new users through Reddit's feed algorithm." "User Generated Content is your friend." "Think mobile-first" | Reddit blog profile, Oct 2025. https://developers.reddit.com/docs/blog/honk | **[Dev, published by Reddit]** |
| Games with a Hook brief lists **r/bridgedit** and **r/kraw** as "Examples of games on Reddit that bring users back day over day" | https://redditgameswithahook.devpost.com/ | **[Reddit]** |

**Reddit's position, summarised from the quotes above (↑retagged, previously [Inference]):** what Reddit rewards most is a game that gets *the community* interacting and creating, that is easy to start but has depth, that pulls the judge into the subreddit, and that looks like it could grow beyond its daily puzzle. Reddit itself says Reddit-y is where most entries fall short.

---

## 0c. Check: what the r/Devvit posts say about each finding in this file

| # | Finding (section) | Posts say | Evidence |
|---|---|---|---|
| 1 | "Simple vs. big" doesn't separate winners; your hypothesis "not supported as stated" (§1) | **Partly contradicts it.** Reddit's own words lean toward your hypothesis | Admin: "More traditional games with longer play sessions … often have a harder time demonstrating those community qualities." The also-rans who said they'd built long or complex games (a 40-minute mystery game, "technically ambitious 2D or 3D games") didn't place. **But** the Daily Games winner is big, and Reddit praised its "ease AND intricacy". Verdict revised in §1 |
| 2 | Refinement: "tight beats sprawling"; simple first interaction, crafted execution (§1) | **Supports**, ↑retagged | "ease AND intricacy" (BridgeDit); "deceptively deep" (krawlings); "brings together many mechanics users love into a unique daily challenge" (Sneakle) |
| 3 | One-sentence premise (§1, §4) | **Doesn't address** | — |
| 4 | Players' output becomes others' content inside Reddit (§1, §3, §4) | **Supports**, ↑retagged. Now Reddit's top stated value | "encourage communities to interact with each other, create conversations, contribute over time"; BridgeDit "Build your own levels to challenge others … potential to build community"; krawlings "post it for the community. Other users can treat it…" |
| 5 | UGC loop is "necessary-looking" for first (§3 Reddit-y) | **Contradicts** that part | Reddit says its three category winners were "highest scoring games". Two of the top-four scorers, **Sneakle** (daily word puzzle) and **SerpenTiles** ("solo-first"), have no UGC loop. Community interaction is the top *Reddit-y* signal, but a tight solo daily puzzle with superb UX still scored near the top. Revised to "strongest lever, not a requirement" |
| 6 | Distinct, coherent visual identity is a differentiator (§2, §4) | **Supports** (Reddit, plus an entrant complaint) | "delightful designs" [Reddit]; Sneakle "a gorgeous showcase" [Reddit]; u/technowise: "Catchy UI is all that these judges are looking for" [Entrant] |
| 7 | Daily/leaderboard/streak are table stakes, not differentiators (§2, §4) | **Supports**, ↑retagged | Admin: excited by "concepts that felt like they could grow alongside a community **beyond the daily components**" |
| 8 | Polish is a threshold; the loop matters more (§3 Polish) | **Supports**, ↑retagged | "with the hackathon, time is limited, and not every app can fully build out those systems, so **we try to evaluate the potential of an idea as well**." Entrants' complaints that polished, presentation-heavy entries lost are consistent with it [Entrant] |
| 9 | Delightful UX: one obvious action, easy to start (§3 UX) | **Supports**, ↑retagged for the "easy" part | BridgeDit "thoughtful user experience … ease AND intricacy"; SerpenTiles "drag-and-drop … simple tapping … delightful and easy" |
| 10 | Reddit-y: "a game that only works because it's on Reddit" is the HM→first jump (§3) | **Supports and strengthens**, ↑retagged | "The area that most submissions struggle on is the "Reddit-y" category" |
| 11 | Daily content must be calibrated and surprising (§3) | **Partly supports** | "recurring gameplay mechanics", "original take on daily gameplay". Calibration isn't mentioned |
| 12 | Write-ups: winners' are shorter and plainer (§2) | **Consistent; Reddit silent** | u/zombizzle: "Some winners consist of only a brief description and a few screenshots"; their video had one view [Entrant] |
| 13 | Reddit-themed titles, trivia, idle, AI-sounding text lose (§2) | **Doesn't address** | — |
| 14 | Repeat entrants win about 5× more often (§2) | **Doesn't address** directly; one confirmation, one counterexample | BridgeDit is credited to u/theoleecj_n, the same account as *Tankdit!* (a Fun and Games HM). That confirms the repeat-winner link. Counterexample: u/Gowdamn (a prior HM) placed nothing with *shadowchess*. The "Discord insiders" allegation did **not** reappear on r/Devvit |
| 15 | Participants complained that GwaH winners were "basic" (`01-hackathons/…hook.md`) | **Confirmed** at larger scale | Top comment (29 points): "a one-time "drop a shitty drawing and never think about it again" *game*" [Entrant]. Also "the winners have consistently been sketching or word-guessing games" [Entrant] |
| 16 | Audio not a differentiator (§4) | **Doesn't address** | — |
| 17 | Judges' first contact is the demo post (`00-the-ask.md` §7) | **Supports, and adds something new** | Judges "explore the rest of the subreddit" [Reddit]. New finding §3a below |
| 18 | Journeys can't be scored live for unpublished apps (`00-the-ask.md` §8) | **Consistent** | Several entrants saw no judge activity in Journeys [Entrant]. The docs explain why: unreviewed apps' events are dropped. So this is **not** evidence that judges skipped games |

---

## 0. How the brief has changed, and what's new this year

*(Unchanged by the r/Devvit posts.)*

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
1. **"Things that will make your Daily Game stand out"** (verbatim in `00-the-ask.md` §4): minimal setup screens, contextual hints, clear visual identity with accessible contrast, a start screen with "game name, description, date, attribution, stats", "a clear result card that offers a meaningful next step", "Don't overwhelm players with multiple end screens", Journeys instrumentation. *[Inference]* This reads like a reaction to what judges kept seeing in earlier entries.
2. **Devvit Journeys** as a named bonus. Events only flow after app review, yet the brief says not to publish.
3. **"make it accessible"** in the AI-slop clause; "accessible contrast, legible text" under Visual Craft.
4. **No UGC or mobile sub-prizes.** Those games now compete for the $15k and the HMs directly. Note: Reddit said its Daily Games category winners were also among its "highest scoring games" overall, so without sub-prizes they would probably have been in the top places anyway. **[Reddit]**
5. **"Best Ported Daily Game"**, a $6k track for owned IP. Whether a port can also win the main prize is unanswered.
6. The 4th criterion's wording is unchanged from Daily Games 2026. **Daily Games 2026 is the closest precedent.** Its admin wrote the only per-winner reasons Reddit has published (§0b).
7. *(Added)* Reddit says the **Reddit-y description is still being refined**: "We've been refining this category each event … it continues to be a friction point. We want to continue improving on these description" **[Reddit]**. So the criterion's published text is an imperfect guide. Read it together with the admin's description in §0b.

---

## 1. Testing the hypothesis: "simple, tight games beat big or flashy ones"

**Revised verdict (after the r/Devvit posts): partly supported. Reddit's own words lean your way more than the winner list does.**
- **Supports your hypothesis [Reddit]:** "More traditional games with longer play sessions can absolutely be great experiences, but they often have a harder time demonstrating those community qualities." Entrants who said they'd built long or ambitious games (a 40–45-minute mystery game, "technically ambitious 2D or 3D games", "a really ambitious project") did not place. **[Entrant]**
- **Against the strong form [Data + Reddit]:** the closest precedent's grand prize went to BridgeDit, a 3D physics sim with a level editor, and Reddit praised it for "**ease AND intricacy**". Big is fine if it's easy to start and the depth is optional.
- **So the variable is session shape and community pull, not size [Reddit, ↑retagged]:** short sessions, easy entry, depth for those who want it, and a reason for the community to interact. "Simple" is right about the **concept, the first interaction and the session length**. It's wrong if it means "low production value" (BridgeDit, Sneakle "a gorgeous showcase").

The seven grand-prize winners (§A of `02-games.md`):

| Winner | Scope / tech | Premise fits in one sentence? | Players' actions create new posts / visible community artifacts? | Distinct visual identity? | Reddit's stated reason |
|---|---|---|---|---|---|
| Sketchy Solutions (Hook) | **Small**: one canvas, one board | ✓ | ✓ user prompt posts, pinned drawings | ✓ cosy pegboard room | None given for the game itself |
| BridgeDit (Daily) | **Big**: 3D physics + editor | ✓ | ✓ user-made levels as posts | ✓ polished 3D | "thoughtful user experience, original take on daily gameplay, ease AND intricacy, and the potential to build community" |
| Tower Race (Kiro) | Medium, rough | ✓ | ✓ each stolen core → a new tower post | ✓ pixel art | General: "ingenuity in bringing redditors together, unique concepts, and delightful gameplay" |
| Hexaword (F&G daily) | **Small** | ✓ | ✗ | ✓ minimal | — |
| Oneline (F&G UGC) | Small | ✓ | ✓ | ✓ hand-drawn UI | — |
| chook (Hack Reddit) | Medium, 3D | ✓ | ✓ (death → hiscore post) | ✓ low-poly 3D | — |
| Emoji Charades (GP 2024) | Small | ✓ | ✓ | ✓ clean | — |

- Size varies from tiny to large. **[Data]**
- All seven have a one-breath premise. **[Inference]** (Reddit doesn't address this.)
- Six of seven turn players' actions into new posts or a shared artifact. **[Data]** Reddit now names community interaction as what scores well on Reddit-y. **[Reddit, ↑retagged]**
- Developers argue against scope: chook ("tried to pick a super simple concept so that I wouldn't overscope") **[Dev]**; Hearthvale ("every retention hook worked better shown than explained") **[Partner]**; Cattack! pivoted because the loop lacked "that addictive itch" **[Dev]**.
- Participants' "too basic" complaint about Games with a Hook is confirmed on r/Devvit. The top comment (29 points) called the winner a "one-time "drop a shitty drawing and never think about it again" *game*" **[Entrant]**. Reddit's answer was Reddit-y and community potential, not depth of play. **[Reddit]**

---

## 2. Quantitative comparison: winners vs. everyone else (last two hackathons)

*(Data unchanged. The posts don't address keyword traits; see §0c rows 12–13.)*

**Method [Data]:** every project page in the Daily Games 2026 (522) and Games with a Hook (706) galleries, 1,228 pages in all, flagged with keyword regexes over title, tagline, write-up and "built with" tags. Winners = 28 (2 grand, 6 category, 20 HM); non-winners = 1,200. Keyword flags are crude and n=28 is small, so treat differences under about 1.5× as noise.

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
| AI-ish buzzwords per 1k chars (mean) | | | | 0.10 | 0.17 | 0.6 |
| median write-up length | 1,845 chars | 2,114 | 3,056 | **2,253** | **3,237** | 0.7 |
| demo video attached | 50% | 50% | 70% | 64% | 56% | 1.1 |

What this says:
- **Daily content, leaderboards, streaks, comments and voting are table stakes.** **[Data]** Reddit's "beyond the daily components" says the same. **[Reddit, ↑retagged]**
- **Positive differentiators are craft and identity signals**: hand-made art, flair, drawing and creating mechanics, puzzle cores. **[Data]** These are consistent with "delightful designs". **[Reddit]**
- **Negative signals match the "NOT looking for" list**: Reddit-themed titles, trivia, idle, in-game LLMs, AI-sounding write-ups. **[Data]** Reddit didn't comment.
- Live-multiplayer claims are less common among winners. **[Data]**

### Repeat entrants win at about 5× the base rate [Data]

| Hackathon | Winners who had entered an earlier Reddit hackathon | Non-winners who had |
|---|---|---|
| Hack Reddit 2025 | 27% (3/11) | 16% |
| Fun & Games 2025 | 27% (4/15) | 14% |
| Kiro 2025 | 38% (6/16) | 23% |
| **Daily Games 2026** | **50% (6/12)** | **12%** |
| **Games with a Hook 2026** | **62% (8/13)** | **11%** |

Repeat winners: johnnyrainbow (chook 1st → TinTen), michaelrpauley (KarmaCrunch → Reddictionary, which Reddit's post calls "Dictionary Fills"), AMACAFELLA (Oneline → Guess By, Rabbit Hole), **u/theoleecj_n / tlpythonuse (Tankdit! HM → BridgeDit 1st; confirmed by Reddit's own credits)**, HammertimeStudio, Drewls, viktor-snaer23, herman-ptacnik. Counterexample: u/Gowdamn (an HM in Daily Games) placed nothing in Games with a Hook. **[Entrant]**

Two readings, still unresolved: (a) platform skill and calibration **[Inference]**; (b) familiarity with the panel, alleged once on Devpost. That allegation did not reappear in the r/Devvit thread, and Reddit hasn't addressed it. Either way, a first-time entrant is the underdog. The part you can control is getting the game in front of the Devvit community during the hackathon.

---

## 3. Criterion by criterion

### 3a. NEW: judges explore the subreddit, not just the post [Reddit]
"The submissions that stood out were the ones that made judges curious enough to **explore the rest of the subreddit**" (u/Rarer_Air_Error, Admin). **Implication [Inference]:** the demo subreddit is part of the submission. Its other posts, pinned post, flair and visible activity (player-made content, past days) are what a curious judge sees next. The rules cap it at under 200 members, so this is about *content*, not size. This also matches what the Sketchy Solutions and Oneline screenshots show (18 inventions by other users; a level-140 player).

### Delightful UX (also the tie-breaker)
- **Top winners:** one visually dominant action on the first screen (Sketchy, Emoji Charades, Hexaword, chook, Tower Race; Oneline's one green button). **[Data: developer screenshots]**
- **Reddit's words:** BridgeDit "thoughtful user experience … **ease** AND intricacy"; SerpenTiles "drag-and-drop gameplay and simple tapping, which made mobile play delightful and easy". **[Reddit, ↑retagged for "easy to start"]**
- **Category winners and HMs:** several multi-mode hubs (XO Math, Miirps, Cattack, Left for Loot). **[Data: write-ups; weak]**
- **Entrant view:** "Catchy UI is all that these judges are looking for." **[Entrant]** Read it as evidence that UI quality is visibly weighted, not that it's the only thing.
- **Implication:** the first screen is today's challenge with one primary action. Easy first, depth optional. ⚠️ *Depends on game feel and playtesting.*

### Polish
- **Top winners:** polish was uneven (Tower Race "full of bugs" **[Dev]**; BridgeDit "in just 2 weeks" **[Dev]**). All had a working demo post. **[Data]**
- **Non-winners:** the most-liked Daily Games entry wasn't on Reddit; 27% of non-winners link no playable Reddit post vs. 7% of winners. **[Data]**
- **Polish is a threshold, and idea potential counts too [Reddit, ↑retagged]:** "with the hackathon, time is limited, and not every app can fully build out those systems, so we try to evaluate the potential of an idea as well." Entrants who invested in presentation (logo, banner, README, video) felt it went unrewarded. **[Entrant]**
- **Implication:** meet the Launch Guide bar (custom first screen, cross-platform, no inline scroll, immediately understandable, light **and** dark mode). Beyond that, spend on the loop and on making its *future* visible.

### Reddit-y (Reddit's own weakest-link criterion)
- **Reddit says this is where most entries lose [Reddit]:** "The area that most submissions struggle on is the "Reddit-y" category." What scores: "experiences that encourage communities to interact with each other, create conversations, contribute over time, or make people want to come back and see what's happening." **[Reddit, ↑retagged; previously "Gap [Inference]"]**
- **Top winners:** Reddit is the mechanism, not the topic. Player content becomes posts (BridgeDit, Tower Race, Emoji Charades, Oneline), one shared post collects everyone's entries (Sketchy), the subreddit is one team (chook). **[Data]**
- **HMs:** many are single-player daily puzzles with a leaderboard. **[Data]**
- **Revised implication:** player actions that create content other redditors react to are the **strongest lever** on Reddit-y. But they're **not a requirement for a top score**. Reddit named Sneakle and SerpenTiles (a "solo-first" game) among its four "highest scoring games". **[Reddit; this contradicts my earlier "necessary-looking"]** They're also not sufficient: Lickety-Split, Trap Makers, Trash Bandits and Mahjong Arena had UGC loops and placed nowhere. **[Data]** *[Inference]* For a solo-core game, the Reddit-y points have to come from lighter community hooks: sharing a result as a comment or post, flair, today's shared board, a reason to see what others did.

### Daily Content
- **Top winners:** freshness from players (BridgeDit) or from deep generation (Hexaword). **[Dev]**
- **Reddit's words:** "recurring gameplay mechanics", "original take on daily gameplay" (Daily Games); "concepts that felt like they could grow alongside a community **beyond the daily components**" (Games with a Hook). **[Reddit]**
- **Gap (↑retagged):** a daily puzzle alone doesn't separate anyone. Reddit wants the daily loop to hint at something larger that grows with the community. *Calibration ("legible, fair, solvable") comes from the brief; the posts don't mention it.*
- **Implication:** plan the content source (generator + solver, or players) and a visible longer arc (archive, community records, things that accumulate). *Calibration needs real human playtesting.*

---

## 4. Table stakes vs. differentiators

**Table stakes [Data; Reddit agrees on daily]**
- Running on Reddit in a public test subreddit, with a working post link.
- Some daily or recurring content. Reddit says it needs to go "beyond the daily components".
- A leaderboard or stats; often streaks.
- Works on mobile and desktop; no inline scrolling; a custom first screen.

**Differentiators**
1. **Community interaction and contribution**: the criterion where most entries fail. **[Reddit]** Strongest when player output becomes others' content (6/7 grand prizes **[Data]**). Not strictly required (Sneakle and SerpenTiles were top scorers). **[Reddit]**
2. **Easy to start, depth for those who want it** ("ease AND intricacy"). **[Reddit]**
3. **Short-session shape.** Long, traditional play sessions are disadvantaged. **[Reddit]**
4. **Visible potential to grow**: a subreddit and loop that make a judge want to explore and come back. **[Reddit]**
5. **A distinct, delightful visual identity** ("delightful designs" **[Reddit]**; hand-made art 2.6× **[Data]**). ⚠️ *Art.*
6. **A one-sentence premise.** **[Inference]**
7. **Not on the "NOT looking for" list.** **[Data]**
8. **Fun the developer can feel.** **[Dev]** ⚠️ *Game feel.*
9. **Experience with the platform and community.** **[Data]**

**Not a differentiator [Data]:** audio; technical depth or 3D on its own; feature count and retention systems; Devpost likes; presentation extras such as a long write-up, logo or video (**[Entrant]** reports point the same way).

---

## 5. What this means for an entry to be in contention for first

Constraints the evidence supports, not game ideas:

1. **Pass the threshold early**: live on Reddit, public sub under 200 members, phone and desktop, light and dark mode, custom first screen, no inline scroll. Expect auto-bans on new subreddits and app accounts.
2. **The first screen is today's challenge plus one primary action.** Easy first, depth optional. (UX is the tie-breaker.)
3. **Make Reddit-y the design centre, not an add-on.** Reddit says that's where most entries lose. The strongest form: a player's output becomes another player's input in the feed. **[Reddit + Data]**
4. **Keep sessions short.** Reddit flagged "longer play sessions" as a handicap. **[Reddit]**
5. **Curate the demo subreddit as part of the submission**: pinned post, past days, player-made content, flair. Judges "explore the rest of the subreddit". **[Reddit]**
6. **Show the future**: something that visibly "could grow alongside a community beyond the daily components". **[Reddit]**
7. **Daily content you can sustain Dec 9–16 without code uploads.**
8. **Stay off the "NOT looking for" list.**
9. **One cohesive art direction a human chose.** ⚠️
10. **Implement the new "stand out" items literally** (contextual hints, start-screen essentials, one result card with a next step, Journeys events).
11. **Keep the Devpost write-up short and human.** Don't count on the video being watched (one entrant's had a single view). **[Entrant]**
12. **Show it to the Devvit community during the hackathon.**

### Findings that depend on what agents do badly (flagged)
| Finding | Bottleneck |
|---|---|
| "Delightful designs"; hand-made art 2.6× among winners | **Art** |
| "ease AND intricacy"; one obvious action | **Game feel + playtesting** |
| Calibrated difficulty | **Playtesting with real people** |
| Low-friction creation step | **Game feel + playtesting** |
| A demo subreddit with real activity for judges to explore | **Real people** (recruit playtesters to create content) |
| Developer-felt fun | **Game feel** |
| Audio | **Not a differentiator.** Deprioritise. |

---

## 6. What I'm least sure about

1. **Why Sketchy Solutions specifically won.** Reddit gave per-game reasons for Daily Games winners but none for Games with a Hook's. The admin's general reply (community interaction, curiosity to explore the subreddit, growth potential) is the best available proxy.
2. **Whether every entry was actually played.** Entrants doubt it. Journeys data can't settle it (events are dropped for unreviewed apps), and Reddit didn't say how many judges or how long each spent. With 700+ entries, assume a short first look.
3. **Which device judges use.** Not stated; mobile-first is the best guess.
4. **How Journeys is scored for unpublished apps.**
5. **Whether a port can win Best Daily Game.**
6. **The repeat-entrant effect: skill or familiarity?** Still unresolved.
7. **Keyword-flag precision.** The trait table is directional only.
8. **Reddit-y is a moving target.** Reddit says it's still refining the description. Expect the panel's idea of it to follow the admin's August 2026 wording more than the criterion text.
