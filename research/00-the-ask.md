# 00 — The ask: Reddit's Game of the Day Hackathon (2026)

Sources, all read directly as of 2026-11-14:

- Overview: https://redditgameofday2026.devpost.com/
- Official rules: https://redditgameofday2026.devpost.com/rules
- Resources: https://redditgameofday2026.devpost.com/resources
- Discussion forum: https://redditgameofday2026.devpost.com/forum_topics
- Linked Devvit docs: intro-games, Devvit Journeys, Devvit Rules, Launch Guide, Feature Guide (URLs below)

Not read: the r/Devvit kickoff post. Reddit blocks this environment, see `log.md`. I could not find a
kickoff post through search either; the Devpost page links only to r/Devvit and Discord in general.

---

## 1. Dates and logistics

| Item | Value (from rules §1) |
|---|---|
| Submission period | Wed **Nov 11, 2026 12:00pm PT** – Tue **Dec 8, 2026 6:00pm PT** |
| Judging period | Dec 9, 2026 12:00am PT – Dec 16, 2026 6:00pm PT |
| Winners announced | "On or around Thursday, December 17, 2026 (3:00 pm Pacific Time)" |
| Registered participants (as of today) | 1,090 (Games with a Hook ended at 3,062 registered and 700+ submissions; registrations usually climb late) |
| Judges | "Reddit Panel". No named individuals and no partner panel this time (Daily Games had a GameMaker panel, Games with a Hook a Phaser panel). |

## 2. Prizes (rules §8)

| Prize | Amount | Qty |
|---|---|---|
| **Best Daily Game** | **$15,000** | 1 |
| Best Ported Daily Game | $6,000 | 1 |
| Honorable Mentions | $1,000 | 10 |
| Devvit Helpers (people, not projects) | $500 | 6 |
| Feedback Award (people, not projects) | $200 | 5 |

> "A project can only win one (1) prize."

So 12 project prizes in total. Unlike the last two hackathons, there are **no** sub-awards for
mobile, user contributions, retention or engine use. Every non-port entry competes for one
grand prize and ten honorable mentions.

Best Ported Daily Game, verbatim:
> "We'll be anointing one top scoring game with the "Best Ported Daily Game" award. This subcategory is for the best daily game that leverages a developer's existing IP or is ported from another platform. Note you must own the original app/IP to qualify for this category. Make sure to note your game is a port when you submit your project."

Open question on the forum (unanswered as of today): can a port also win Best Daily Game?
https://redditgameofday2026.devpost.com/forum_topics/45878-doubts-around-best-ported-daily-game-category

## 3. The four judging criteria, verbatim

Rules §6: "Entries will be judged on the following **equally weighted** criteria, and according to the sole and absolute discretion of the judges:"

> **Delightful UX**
> Experiences should be built with exciting layouts and themes. While apps do not need to be perfect, it should be easy and fun to uncover what the app has to offer.

> **Polish**
> Your submission should be as close to publishable as possible and compliant with Devvit Rules. Judges should be able to understand everything we need to know by interacting with example posts. The closer to launch quality, the higher the score here.

> **Reddit-y** (spelled "Reddity" in the rules)
> Reddit is all about community and embracing topics people care about, no matter how weird. We want apps to have their own identity, be community-minded, and bring something fresh to the platform. The best apps will bring a community together.

> **Daily Content**
> Does your app create recurring content, challenges, and intrigue? While content does not have to strictly be *daily*, it should make smart use of fresh content.

**Tie-break (rules §6):** "the tied Submission with the highest score in the first applicable criterion listed above will be considered the higher scoring Submission." The first criterion is **Delightful UX**, then Polish, then Reddit-y, then Daily Content.

These four texts match the Reddit Daily Games Hackathon (Jan–Feb 2026) word for word, except that
"Recurring Content" there is now called "Daily Content". Delightful UX, Polish and Reddit-y have kept
the same wording since Fun and Games (Aug 2025). See `03-what-wins.md` §0 for the full lineage.

### Reddit's own explanation of "Reddit-y" (from the "NOT looking for" list)

> "Reddit-y does not mean the game is about Reddit, karma, subreddits, Snoo, etc. Reddit-y means human-first, embracing community, meritocracy, creativity…it's in the spirit of the app and your use of all the things subreddits have to offer (comments/discussion, flair, feeds, community)! While making the app about the topic of Reddit itself is not forbidden, it is also not a hack for making an app "Reddit-y"."

### What "Daily Game" means, verbatim

> "**What counts as a "Daily Game":** Apps built around a bite-sized daily experience that offers enough variety and replayability to keep players coming back and wanting more. Games should be easy to get the hang of, have a satisfying daily loop, and seamlessly integrated into Reddit's ecosystem. Think: daily challenges, puzzles, prompts, or maps. Bonus points for layering in Reddit features like Devvit journeys, flair, comments, snoovatars, streaks, etc to make the experience feel both native and sticky."

> "**What to build:** Build a game on Devvit (Reddit's Developer Platform) using our Interactive Posts feature that inspires collective joy every day."

Example games Reddit names: r/hotandcold, r/colorpuzzlegame, r/syllo, r/pocketgrids.

## 4. "Things that will make your Daily Game stand out" (new in this brief, verbatim)

None of the earlier briefs had this section. It is the most specific guidance Reddit has published for any of these hackathons.

> **Intuitive Onboarding:** Get players to meaningful play quickly by minimizing setup screens and guided first-time user experiences. Rely on contextual hints rather than overwhelming wall-of-text instructions.

> **Visual Craft:** Establish a clear visual identity with accessible contrast, legible text, un-cluttered controls, and responsive feedback. Avoid distracting visuals or unstyled generic components.

> **Calibrated Daily Content:** Deliver fresh, bite-sized daily value with sufficient variety and replayability to make players want to return each day. Ensure gameplay is legible, fair, and solvable with a well-calibrated difficulty curve.

> **Focused Gameplay:** Streamline start screens to highlight essential info (game name, description, date, attribution, stats) and remove clutter or secondary actions during active play to keep players focused on the main challenge.

> **Clear End States & Re-engagement Loops:** Conclude each session with a clear result card that offers a meaningful next step. You might include: stats, streaks, a place to comment, or a subreddit subscription prompt. Don't overwhelm players with multiple end screens.

> **Journey Event Instrumentation:** Add eventing to your game with Devvit Journeys to reliably track users through game loops for proper analytics, leaderboard tracking, and streak verification.

## 5. "What we're NOT looking for", verbatim

> **AI Slop:** Did you use AI? Fantastic! But it shouldn't be obvious the moment we open your app. Fit the UI in the viewport, give your app a unique identity, make it accessible, and make sure you're thinking of your human players. You can even ask your agentic assistant to help hide their involvement!

> **On the nose Reddit theming:** *(quoted in full in §3 above)*

> **Common Ideas:** Your game might not score as well if we've seen it many times before. For example, we see a lot of: space shooters, clone apps of popular games, simple platformers, collaborative storytelling apps, and trivia apps. If you do make one of these apps (or riff on any existing game concept), make sure it's extremely unique.

> **Games not on Reddit:** Every hackathon we get submissions that aren't built with Devvit! You simply cannot place in this hackathon if your game isn't running on Reddit. If you're porting something over, don't wait until the last minute to get the game running on our systems.

Compared with Games with a Hook: "make it accessible" is new under AI Slop, and "(or riff on any existing game concept)" is new under Common Ideas. The "literal hook / fishing" item is gone.

## 6. Hard submission requirements

From the overview ("What to Submit") and rules §4 ("Submission Requirements"). Where the two differ, the rules are the contract.

1. **Built on Devvit Web** and compliant with the Devvit Rules (https://developers.reddit.com/docs/devvit_rules).
2. **Uses Interactive Posts** ("using our Interactive Posts feature").
3. **A new daily game**, or an existing project that was "significantly updated after the start of the Hackathon Submission Period". Entrants "should explain how their Project was significantly updated".
4. **"Projects that have won any of Reddit's previous Hackathons are not eligible for this hackathon."**
5. **Text description** of features and functionality.
6. **App listing link**: `developers.reddit.com/apps/{app-name}`, created when you upload.
7. **A detailed README.md in the app's root** "that describes the game and how to play".
8. **Demo post**: a link to "a) test subreddit b) a post running your game". The subreddit must be public, or must have `dr-admin-approve` installed (https://developers.reddit.com/apps/dr-admin-approve). Rules §4 Testing: "Entrants should make this post in a public subreddit with **less than 200 members**."
9. **Optional video**: under 1 minute ("Judges are not required to watch beyond one minute"), hosted publicly on YouTube, Vimeo, Facebook Video or Youku.
10. Optional public repo link. Optional feedback survey (only for the Feedback Award).
11. **Do NOT publish**:
    > "Your app does not need to be published to qualify for this event. In fact, we would prefer that you wait until after the hackathon concludes to publish your app! … Once uploaded to Devvit, the app can remain private to qualify for the hackathon. This means you should be uploading and playtesting your app, not publishing it."
12. English materials, or English translations of them.
13. Only assets you own or have licensed. Reddit trademarks (Snoo and similar) are barred by the Devvit Rules unless Reddit approves in writing.

### Practical hazards seen in past hackathons (from Devpost forums, not rules)

- **Don't update the submitted app during judging.** Daily Games 2026 judging notice (https://redditdailygames2026.devpost.com/updates/41871-a-few-reminders-as-we-start-judging-the-devvit-daily-games-hackathon):
  > "Do not update your app during the judging period. If you would like to continue tinkering, please ensure you do so in an entirely separate project … making changes or uploading updates to the Devvit app you submitted for this hackathon may disqualify you from winning."
  This bears directly on a daily game. Daily content has to keep coming from data or a scheduler during Dec 9–16, without code uploads.
- **New subreddits and app accounts get auto-banned.** During Games with a Hook, many entrants had their new subreddits banned under "Rule 2", or their app account's daily posts removed as spam, which broke their daily loops. Admins unbanned them when asked on the forum. https://redditgameswithahook.devpost.com/forum_topics/44175-anyone-else-create-a-subreddit-for-this-hackathon-and-then-it-got-banned
- **No public voting.** A Devpost manager confirmed for Daily Games 2026: "we're not doing public voting for this hackathon." https://redditdailygames2026.devpost.com/forum_topics/43124-public-voting
- **No scores or feedback are released.** Reddit, Daily Games 2026: "beyond announcing winners, we do not release our scoring for these events publicly."

## 7. How judging works in practice

**Stated in the rules (§6):**
- "Stage One) The first stage will determine via pass/fail whether the ideas meet a baseline level of viability, in that the Project reasonably fits the theme and reasonably applies the required APIs/SDKs featured in the Hackathon."
- "Stage Two) All Submissions that pass Stage One will be evaluated in Stage Two based on the following equally weighted criteria."
- "Judging may take place in one or more rounds with one or more panels of Judges."
- **"Judges are not required to test the Project and may choose to judge based solely on the text description, images, and video provided in the Submission."** This is standard Devpost boilerplate and appears in every past hackathon's rules. It still means that for some entries, in some rounds, the Devpost page alone may be all a judge sees.

**Stated on the overview page:**
- "Judging will score your game based on the demo link, so make sure to make the experience as self explanatory as possible."
- Polish: "Judges should be able to understand everything we need to know by interacting with example posts."

**Not stated this time: which device judges use.** Games and Puzzles (2024), Hack Reddit (2025) and Fun and Games (2025) all said "Our judges will be reviewing submissions on Desktop web for this contest." Daily Games 2026 and Games with a Hook dropped that line. Daily Games 2026 also gave a "Best Mobile Game Play" prize, and Games with a Hook added "(bonus points for a good mobile experience)". The Game of the Day brief names no device. *Inference:* design for mobile first and make sure desktop works. Do not assume desktop-only judging any more.

**What Reddit said after earlier rounds:**
- Kiro (Nov 2025): "After careful consideration and several rounds of judging, our multi-disciplinary panel has selected the winners … Selecting winners was difficult and scoring was close." "If you didn't win, please know it is not a reflection of the overall quality of your work. We say this every hackathon and it remains true – each judge had favorite games that didn't make it to the winners circle." https://communitygames2025.devpost.com/updates/40100-announcing-the-community-games-challenge-winners
- Games with a Hook (Aug 2026): judging was delayed a week "due to the overwhelming number of submissions". https://redditgameswithahook.devpost.com/updates/45345-game-with-a-hook-judging-has-started-winners-will-be-announced-august-4th
- *Inference:* with 500–700 entries and a one-week judging window, a judge's first contact with a game is short. Phaser's write-up of the Games with a Hook winners says the same thing in its own words: "Thirty seconds is the unit of design. These games are opened mid-scroll, on a phone, by somebody who has read nothing about them." That line is Phaser's editorial, not Reddit's.

## 8. What the linked Devvit docs add

**Guide to building games** (https://developers.reddit.com/docs/introduction/intro-games): today it is a thin landing page. The older link used in earlier briefs (`guides/best-practices/community_games`) now redirects to a "Community Engagement Playbook" about marketing to subreddits. Neither has design guidance beyond what is quoted above.

**Launch Guide** (https://developers.reddit.com/docs/guides/launch/launch-guide), the definition of "launch-ready" that the Polish criterion points to. For games, verbatim:
> "If your app is a game, ensure the experience: Works across platforms with responsive design. Includes a custom launch or first screen. Avoids inline scrolling (scrolling inside inline webviews is prohibited). Has a dedicated, non-test subreddit (e.g., r/Pixelary). Is immediately understandable to new users."
> "Launching your app signals to Reddit's algorithmic feeds that it is ready for broader distribution. Engagement — clicks, dwell time, and voting — determines your organic reach."

**Feature Guide** (https://developers.reddit.com/docs/guides/launch/feature-guide). These are the same people's quality bar for featuring:
> "To be featured at any level you must have: A compelling first screen … Cross platform support … Self-explanatory design … Responsive design … Scrolling within inline webviews is prohibited."
> "Beyond the basic featuring requirements, we want to see: Standout user experience. Fast, intuitive, and responsive gameplay across devices. Design and polish. Cohesive visuals, appealing splash screens, and optimized mobile layouts. Community engagement. Features that encourage posts, comments, and user-generated content. Innovation. Fresh mechanics or concepts that make Reddit play unique. Performance and retention. … Iteration."
> "Our team looks at CTRs, day 1 and day 3 retention, dwell time, as well as qualitative user feedback."

**Devvit Journeys** (https://developers.reddit.com/docs/capabilities/analytics/devvit-journeys): a telemetry API with the events `App.Ready`, `Journey.Start` (must be an explicit action such as pressing Play, never a page view), `Journey.Progress` (0.0–1.0), `Journey.Interaction` and `Journey.End` (`complete`, `game {win, score}`). Two lines matter here:
> "All journey maps must be reviewed and approved prior to activation to ensure they align with Reddit's platform guidelines."
> "Telemetry is restricted by a server-side allowlist. Your app will only emit journey events after it has been approved in the review process."

⚠️ **Tension in the brief:** it awards bonus points for Journeys and asks you *not* to publish, yet Journeys events only flow after app review. *Inference:* judges can probably only see that the instrumentation exists, in code and README, rather than live data. Ask in Discord or r/Devvit how Journeys will be judged for unpublished apps. I found no answer anywhere.

**Devvit Rules** (https://developers.reddit.com/docs/devvit_rules), the parts that constrain game design:
- Posting or commenting for the user must be "an explicit manual action". "For score sharing, comments must be submitted as the user, not the app account." "For generic score comments, reply to a sticky comment." "Do not require or encourage posting, commenting, or subscribing as a condition of progress, access, or core functionality. Do not merge gameplay actions with posting, commenting, or subscribing."
- In-app user content: "your app should limit the available forms of expression to prevent potential abuse. Appropriate examples of limited expression include emojis, symbols … and predefined, safe dictionaries … avoid allowing users to create new in-app content through free-form text inputs in your app."
- Content deletion: you must delete app data when the source post or comment, or the user's account, is deleted.
- Reddit trademarks: "Do not use any Reddit trademarks (e.g., REDDIT or SNOO)" without written approval.
- No gambling, and no Reddit data used to train AI. Fetching external domains needs approval.
- README requirements for app review: "written in simple terms for a non-developer audience", an overview of 1,000 words or fewer, and so on.

## 8b. What Reddit says about judging outside the brief

Reddit's developer blog, Sep 11 2025 (https://developers.reddit.com/docs/blog/hackathon-inspiration), verbatim:
> "When judging, we go beyond "fun to play." We also look for: Delightful user experiences · Polished, thoughtful UI · That unique sense of "Reddity-ness" · How well the game might work in Reddit feeds"

See `03-what-wins.md` §0b for the full set of Reddit staff statements, including "Apps that lead to more posts are the ones that win" and the mobile-first guidance.

## 9. Resources page: "Need inspiration?"

> "Our previous hackathons (including our previous daily games challenge) have great examples of games that lean on user creativity."

The two links go to the **Kiro Community Games** gallery and the **Games and Puzzles 2024** gallery, not to the Daily Games 2026 or Games with a Hook galleries. The page text is copied unchanged from the Daily Games 2026 brief. *Inference:* read it as boilerplate, not as a signal of what this panel prefers.
