# Fun and Games with Devvit Web (Aug 28 – Sep 17/19, 2025)

- Devpost: https://redditfunandgames.devpost.com/
- Judges: "Reddit Staff Panel". 2,611 registered; **262 projects** in the gallery.
- Prize pool $49,000. Two top categories: **UGC Challenge** and **Daily Challenge**.
- Reddit winners post, on Reddit's blog (read): https://developers.reddit.com/docs/blog/fun-and-game-hackathon-winners. It names the winners and says "this was one of our most competitive hackathons yet … The level of polish across the board was inspiring, and the scoring was razor-close." It gives no reasons for individual games.

## Brief

> "Daily Games: guessing games, word games, drawing games, scrollers, puzzlers, pets, and more. While content doesn't have to strictly be daily, it should make smart use of fresh, recurring content. Note that we're still looking for something that is unique to Reddit and will drive redditor discussion here."
> Examples: r/hotandcold, r/syllacrostic ("which we recently acquired!"), r/ninigrams.
> "UGC (user-generated content) Games: anything incredibly Reddit-y, fun, and community-driven that features user-generated content." Examples: r/flappygoose, r/pixelary, r/riddonkulous, r/leapcraft, r/Spottit.
> "Our judges will be reviewing submissions on **Desktop web** for this contest."

Mid-contest update (verbatim): "**We will not judge splash screens as part of the judging criteria.** … We encourage you to focus your efforts on the core functionality and user experience of your games!" https://redditfunandgames.devpost.com/updates/38236-reddit-hackathon-update-expectations-around-splash-screens

## Judging criteria (equally weighted)

Delightful UX, Polish, Reddit-y (current wording, with "are community-minded"), plus:
- [UGC] **Quality User Contributions:** "Does your app enable users to create unique custom content? … The more central UGC is to the post creation or game, the higher this score will be."
- [Daily] **Recurring Content:** "Does your app create recurring content, challenges, and intrigue? While content does not have to strictly be *daily*, it should make smart use of fresh content." This is the same text as today's "Daily Content".

## Winners

| Prize | Game | Dev | Core |
|---|---|---|---|
| **Best App – Daily Challenge ($15k)** | **Hexaword** (r/hexaword) | Oisin Carroll (oisincar), solo | Daily: 6 syllable tiles plus a target polyhex shape; place them so every adjacent pair forms a word. Timer, stats, ranking against other solvers. |
| **Best App – UGC Challenge ($15k)** | **Oneline** (r/OnelineGame) | Angus Macapella (AMACAFELLA), solo; later won 2 HMs in Games with a Hook | Draw a word in a single continuous stroke; others guess; XP and levels; community word submissions |
| HM | Tankdit!, Exquisite Deck, BlockJam, Training Data Microgames, Colorwar, Wordpaths, Out Floop, MiceMazeRace, Wreflecto, Snoo's Crown, "Game" (reddiverse), Word Soro, Space Tournament, Split Sketch, Blokkit | — | 15 HMs. Mostly daily word or logic puzzles and build-and-share level games |

Prize amounts (rules §8): Best App – UGC Challenge **$15,000**; Best App – Daily Challenge **$15,000**; Honorable Mentions $1,000 × 15.

## What was said about why

- **Stated by Reddit:** nothing reached.
- **Stated by the developer (Hexaword):** "The first and hardest step was building/finding puzzles, this took a lot of effort." He generated "30 million unique puzzle layouts (about 4GB) - which I narrowed down to a set of puzzles for the game, posted daily". He also playtested on paper with his girlfriend. https://devpost.com/software/hexaword
- **Stated by the developer (Oneline):** "almost anyone can draw one line, and if it looks great, that's awesome - but if it looks terrible, that's part of the fun too … with the one-line constraint, everyone starts on equal footing." The biggest technical challenge was the mobile handoff between inline and immersive modes. https://devpost.com/software/oneline-nr4l1c

## Observations (inference)

- **The Daily Challenge winner is the cleanest example of "simple and tight" winning**: one screen, six tiles, one rule. Its depth came from *content engineering* (a solver and generator pipeline), not from features. That fits our setup well, since agents can build a generator and solver.
- The UGC winner is also a **single-constraint mechanic** ("one line"). Its constraint lowers the bar to creating, which is the same thing the TinTen and Sketchy Solutions developers later said about lowering friction for creators.
