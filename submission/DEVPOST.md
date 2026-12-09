# Vineswing — Devpost Submission Kit

---

## Elevator Pitch (Tagline — Max 200 Characters)

> **163 characters (verified):**
> Smash through today's Reddit post into yesterday's in one unbroken swing. Comments hang as rescue vines, upvotes turn them gold, and the fastest run owns the post.

---

## About the Project (Devpost Story)

### The Hook
Today's Reddit post is a physical wall at the end of the level. Hit it fast enough and it shatters mid-flight, launching you straight into yesterday's post.

**Vineswing** is a one-button daily physics game built from scratch for Reddit Interactive Posts. Hold anywhere (or hold `Space` / click on desktop) to latch onto a canopy pod, let go on the gold stretch to build speed, and chain five Perfects into Canopy Fever. Carry that momentum through the paper post wall at the finish line and keep swinging through up to four days of archive posts in one unbroken run.

### Why It Could Only Exist on Reddit

Every core Reddit feature directly shapes the level:

#### The Dive (4 Posts Deep, One Run)
Today's post chains into the previous three days (`Today → Yesterday → 2 Days Ago → Bedrock`) with no reload, carrying your exact speed and vertical arc straight into the older course. Slower runs still count and crack today's wall (84% speed needed after crack one, guaranteed breach on try three), while deeper archive walls demand full speed.

Breaches scar the archive post's left wall at the exact altitude you broke through, stamp archive flair (`🕳 N broke in from Dec 10`), and offer an opt-in verified arrival comment inside the post you landed in.

#### Thread Vines (Upvotes Change the Physics)
Today's daily course splits into three equal stretches. Fall in one and you can hang one real Reddit comment a day (or leave a top-level comment on today's post starting with `🌿` after you fall) as a rescue vine, complete with a paper luggage tag showing your quote, username, and upvote count.

Upvotes choose which comment hangs per stretch and change how long it lasts: a vine snaps after 25 grabs, turns **gold at +10 upvotes** to hold **40 grabs**, and **withers off at -2**. Normal holds ignore Thread Vines, their low hammock only catches downward falls clear of the Gold line, and releasing one grants no boost. Across 21 Gold runs, 95 community routes, and 252 simulated attempts, zero finishing runs changed and 94 falls were caught. Finish untouched for a **Pure** badge.

#### Post Ownership & Comment Ghosts
The fastest verified runner owns the post. Live post flair flips between `👑 u/name owns it · 5.13s · 🛡 3` and `💥 Breached xN`, your name sits on the physical paper wall everyone else tries to shatter, and opt-in user flair tracks your golds and streak (`🥇 N gold · 🔥 Nd`). Archive posts never lock, so anyone can walk back to Tuesday's post and steal your crown.

For head-to-head runs, drop a verified ghost in today's thread. Beating a commenter's ghost posts your run directly as a reply under theirs, or you can toggle ghosts off anytime with one tap.

### One Button, Five-Second Runs

The tutorial takes ten seconds. Shaving tenths off a five-second course takes real timing:

- **Gold releases & Flow:** Let go on the gold stretch to build Flow (1–5), lifting top speed, lighting Canopy Fever rays, and shifting the live audio filter.
- **Canopy tricks:** Wrap wooden knots to whip forward, hold mid-air over mushrooms for a super bounce, ride gust leaves, bail off snapping twigs, time bobbing pods, and fly past reachable pods (**Sky Skips**) to cut tenths.
- **Fresh every midnight UTC:** A Devvit cron job (`0 0 * * *`) publishes a new dated course every midnight UTC with its own thread, Nemesis Vine folklore (the vine claiming the most real falls), post-run route splits, and UTC streaks.
- **55 built-in courses + Builder:** The 21-day daily pool is anchored so all 8 hand-crafted courses headline judging week (Dec 9–16) with no mid-week uploads needed. Players can also browse all 55 courses across four skies, build and verify their own, or extend **Pass the Vine** (a shared community course players keep building onto).

### How It's Built

Vanilla JavaScript, TypeScript, raw `node:http`, and Redis. No game framework, no Express, and no external CDNs.

- **Shared 120 Hz Deterministic Physics:** `sim.js` runs fixed `1/120 s` ticks with no RNG or trig in the physics step on both client and server. Finishing a run or chaining a 4-layer Dive sends only the raw input tick log (`[pressTick, releaseTick, ...]`). The Devvit server replays the exact same module to verify your time, wall impact velocity, Thread Vine grabs, and ownership claims. Client times are never trusted, and Redis critical paths were compacted 3–8.6× (`/api/dive` cut from 43 round trips to 5).
- **Paper & Canopy Art Direction:** Self-hosted `Fraunces` serif headings and `Nunito` UI type over warm archival paper and four hand-tuned skies (Dawn, Day, Dusk, Night), built for both Reddit's mobile feed card (**63.7 KB gzipped** JS/CSS/HTML + **56.2 KB** preloaded `woff2` fonts) and wide desktop play.
- **Full Devvit Platform Loop:** Uses Interactive Post entrypoints (`splash.html` + `game.html`), Redis sorted sets and atomic keys, `asUser` comments, live post and user flairs, Devvit Journeys telemetry, daily cron scheduling, UGC moderation forms (two distinct reports auto-hide a player course), and `onCommentCreate` / `onCommentDelete` / `onPostDelete` / `onModAction` triggers.

### Solving Real iPhone `WKWebView` 60 fps

It ran locked at 120 fps on a MacBook, and headless Chromium reported 60 fps with zero drops the whole time. Then we opened the live post on a real iPhone inside the Reddit app and watched frames hitch whenever a popup appeared or a post wall shattered.

Hardware profiling and live 7-mode ablation on real iPhone hardware uncovered four iOS `WKWebView` bottlenecks:

1. **10 Hz WebKit `GPUProcess` audio loop stalls:** A short silent `<audio loop>` keep-alive restarted AVFoundation `MediaPlayer` 10×/sec inside WebKit's shared `GPUProcess` (the same process handling Metal Canvas2D), causing periodic 36–43 ms hitches even on an empty canvas. Replacing it with native `navigator.audioSession.type = 'playback'` on iOS 17+ (zero `<audio>` elements, skipping entirely on desktop) eliminated the stalls completely.
2. **Offscreen texture bloat:** Caching large parallax canvas strips blew past iOS backing-store limits and triggered 30–50 ms Metal compositor stalls. Splitting the renderer into two paths cleared the stalls: pre-baked strips and a single particle atlas on desktop (`!IS_IOS && W > 760`), and batched vectors with zero background strip surfaces on iOS and narrow mobile viewports.
3. **CoreText glyph-cache stalls:** Scaling stroked `<canvas>` text during a 120 ms pop-in forced CoreText to re-rasterize glyphs every frame. Keeping mobile canvas text transforms constant and drawing the clock/flow HUD straight on canvas (no per-frame DOM writes) kept frame pacing flat.
4. **1 ms timer quantization:** iOS Safari rounds `performance.now()` to whole milliseconds, causing fixed-timestep jitter unless frame deltas snap cleanly to vsync cadence.

On a real iPhone inside Reddit, the game holds 60 fps with smooth zero-reload wall shatters. **Tap the clock 5× in-game** to open the live perf HUD and inspect frame pacing yourself.

### Verified Numbers
- **14/14** server logic test scenarios (Dive chains, Thread Vines, Post Ownership, Call-outs, UGC moderation, archive isolation)
- **2,728/2,728** deterministic sim & course checks across all 55 built-in courses (756/756 150 ms Dive entry corridors survived; live swap verified byte-identical to server replay)
- **63.7 KB** gzipped cold feed splash JS/CSS/HTML (+ 56.2 KB self-hosted `woff2` fonts; 4.73 MB total webview bundle with 22 deferred CC0 audio clips across 5 sky/lobby music tracks)

### What's Next
- **Weekly Subreddit Crowns:** Roll up daily ownership into a weekly tally (`👑 Most Posts Held This Week`).
- **Mod-Curated Dives:** Let moderators pin community-built courses into their subreddit's Dive rotation.
- **Week-Long Relays:** Stretch *Pass the Vine* into a single multi-author course built one comment at a time.

---

## Built With (Devpost Tags)
`devvit`, `typescript`, `javascript`, `html5-canvas`, `redis`, `nodejs`, `reddit-api`, `web-audio-api`, `css3`

---

## Devpost Submission Form Checklist

| Field | Value |
| :--- | :--- |
| **Project Title** | `Vineswing` |
| **Elevator Pitch (<=200 chars)** | `Smash through today's Reddit post into yesterday's in one unbroken swing. Comments hang as rescue vines, upvotes turn them gold, and the fastest run owns the post.` (163 chars) |
| **App Listing Link** | `https://developers.reddit.com/apps/vineswingg` |
| **Demo Subreddit & Post Link** | `https://www.reddit.com/r/vineswingg_dev` + paste permalink to **`Vineswing · Dec 9 — Bramble Run (Course of the Day)`** (auto-posts at `00:00 UTC` = `4:00 PM PT` Dec 8 / `5:30 AM IST` Dec 9) |
| **Thumbnail (3:2 PNG)** | `docs/assets/thumbnail-3x2.png` (`1800×1200`, exact 3:2) |
| **Gallery Images** | `docs/assets/shot-shatter.png`, `docs/assets/shot-moonlit-run.png`, `docs/assets/shot-finish.png`, `docs/assets/shot-dashboard-wide.png`, `docs/assets/shot-mobile-iphone.png` |
| **Demo Video (<1 min)** | Upload `submission/vineswing-pitch.mp4` (`48.2s`, 1080p60) publicly to YouTube or Vimeo and paste the URL |
| **GitHub Repository** | `https://github.com/Arshgill01/RedditGame` *(NOTE: flip repo from **Private → Public** on GitHub before submitting so judges can view it!)* |
| **Best Ported Daily Game?** | **No** (original game built from scratch for Reddit) |
| **Devvit Publish?** | Keep `v0.4.17` uploaded privately & installed on `r/vineswingg_dev` (do NOT run `devvit publish` during hackathon judging). Verify `r/vineswingg_dev` is **Public (<200 members)** or has `dr-admin-approve` installed. |
