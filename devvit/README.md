# Vineswing

**Smash through today's Reddit post into yesterday's in one unbroken swing. Comments hang as rescue vines, upvotes turn them gold, and the fastest run owns the post.**

- **Live Demo:** [r/vineswingg_dev](https://www.reddit.com/r/vineswingg_dev) · **Build:** `v0.4.17` (`v2.4.0`)

![Vineswing — Moonlit Hollow daily dashboard, Dive Trail, Thread Vines, and comment ghosts](https://i.redd.it/zkiachj9ff6i1.png)

| Smash Into Yesterday | Midnight Canopy Fever |
| :---: | :---: |
| ![Wall shatter into yesterday's post](https://i.redd.it/eq45qiu9ff6i1.png) | ![Moonlit Hollow canopy fever](https://i.redd.it/q166kez9ff6i1.png) |

| Thread Vines & Ownership | iPhone Native 60 fps |
| :---: | :---: |
| ![Finish card with hanging Thread Vine](https://i.redd.it/6e2eur6aff6i1.png) | ![iPhone WKWebView gameplay](https://i.redd.it/0czjazaaff6i1.png) |

---

## How to Play

1. **Hold** anywhere on screen (or hold `Space` / click on desktop) to latch onto the nearest canopy pod.
2. **Let go on the gold stretch** for a Perfect launch. Chain five Perfects to build Flow and enter Canopy Fever.
3. **Smash the post wall:** Today's Reddit post stands as a physical wall at the finish line. Hit it fast enough and it shatters mid-flight, carrying your speed straight into yesterday's post, up to four posts deep (Bedrock) in one run.
4. **Three tries to break in:** Even slower runs crack today's wall (84% speed needed after crack one, guaranteed breach on try three). Older archive walls stay solid until you hit them at full speed.
5. **Canopy tricks:** Wrap knots to whip forward, hold mid-air over mushrooms for a super bounce, ride gust leaves, bail off snapping twigs, and fly past reachable pods (**Sky Skips**) to cut tenths.

A 10-second tutorial teaches the swing on first open and drops you straight into today's course.

---

## How It Uses Your Subreddit

- **The Dive:** Every daily post connects straight back through the previous three days (`Today → Yesterday → 2 Days Ago → Bedrock`) with zero reload. Breaking through scars the archive post's left wall at your impact height and offers an opt-in verified arrival comment inside the post you landed in.
- **Thread Vines:** Today's daily course splits into three stretches. Fall in one and you can hang a real Reddit comment inside the level as a rescue vine (or leave a top-level comment on today's post starting with `🌿` after you fall), printed on a paper tag with your quote and upvotes. Upvotes choose which comment hangs per stretch: vines snap after 25 grabs, turn gold at +10 upvotes (40 grabs), and wither off at -2. Normal holds ignore Thread Vines, releasing one grants no boost, and clearing untouched awards a **Pure** badge.
- **Post Ownership:** The fastest verified runner owns the post, and older archive posts stay contestable forever. Live post flair flips between `👑 u/name owns it · 5.13s · 🛡 3` and `💥 Breached xN` (with `🕳 N broke in from Dec 10` on archive posts), while opt-in user flair tracks your record (`🥇 N gold · 🔥 Nd`).
- **Optional Comment Ghosts:** Drop your verified ghost in today's thread and race any commenter. Beat their time to reply directly under their comment, or toggle ghosts off anytime with one tap.
- **Real Scores Only:** Every run, Dive chain, Thread Vine grab, and ownership claim replays your raw input tick log (`[pressTick, releaseTick, ...]`) on the server using the shared 120 Hz deterministic sim, so leaderboards stay cheat-free.

---

## Daily Courses, Music & Builder

- **Fresh course at 00:00 UTC:** A 21-course daily rotation posts a new dated course every midnight UTC with its own Dive leaderboard, daily board, Nemesis Vine folklore, route splits, and UTC streaks.
- **55 Built-In Courses + Builder:** Play 55 built-in courses across four skies (Dawn, Day, Dusk, Night), remix layouts, extend **Pass the Vine** (a shared community course players keep building onto), or sketch and publish your own verified courses.
- **5 Sky-Matched CC0 Music Tracks:** Original CC0 loops for the Lobby and every sky (Dawn, Day, Dusk, Night) that crossfade live as you shatter through posts into earlier days, alongside 17 reactive sound effects.

---

## Performance & Verification (`v0.4.17`)

- **Real iPhone & Desktop 60 fps:** Dual-path Canvas2D renderer (zero offscreen strip textures on iOS/mobile), canvas-drawn HUD with zero per-frame DOM writes, and native iOS `audioSession` playback eliminating background `<audio>` loop stalls in WebKit `GPUProcess`. **Tap the clock 5× in-game** to inspect live frame pacing.
- **Compact cold load:** **63.7 KB gzipped** JS/CSS/HTML feed splash (+ **56.2 KB** self-hosted `Fraunces` & `Nunito` `woff2` fonts; 22 CC0 audio clips deferred until play).
- **Verified server & physics:** **14/14** server logic scenarios and **2,728/2,728** deterministic sim & 55-course checks pass (including `756/756` 150 ms Dive entry corridors and `0` finishing runs altered by Thread Vines across 21 Gold + 95 community routes). Redis critical paths compacted 3–8.6× (`/api/dive` cut from 43 round trips to 5).

---

## For Moderators

- **Automatic daily posts:** Installing Vineswing creates today's dated Dive post with a stickied daily thread underneath and schedules the next day's post at `00:00 UTC`.
- **Manual controls:** Use **New Vineswing post** (subreddit menu) or **Start today's thread** (post menu) anytime.
- **Moderation & safety:** `onCommentDelete`, `onModAction`, and `onPostDelete` triggers clean up deleted ghosts, Thread Vines, and post state automatically. Player courses can be reported (two distinct reports auto-hide) and resolved via **Review reported UGC** or **Remove a player course**.
