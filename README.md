# Vineswing

**Smash through today's Reddit post into yesterday's in one unbroken swing. Comments hang as rescue vines, upvotes turn them gold, and the fastest run owns the post.**

<p align="center">
  <img src="docs/assets/thumbnail-3x2.png" alt="Vineswing — Moonlit Hollow daily dashboard" width="100%" />
</p>

| Smash Into Yesterday | Midnight Canopy Fever | Thread Vines & Ownership | iPhone (60 fps) |
| :---: | :---: | :---: | :---: |
| ![Wall shatter into yesterday](docs/assets/shot-shatter.png) | ![Moonlit Hollow canopy fever](docs/assets/shot-moonlit-run.png) | ![Finish card with hanging Thread Vine](docs/assets/shot-finish.png) | ![iPhone WKWebView gameplay](docs/assets/shot-mobile-iphone.png) |

- **Demo Subreddit:** [r/vineswingg_dev](https://www.reddit.com/r/vineswingg_dev)
- **Devvit App Listing:** [developers.reddit.com/apps/vineswingg](https://developers.reddit.com/apps/vineswingg)

---

## Core Systems

- **The Dive:** Today's Reddit post stands as a physical paper wall at the finish line. Hit it at full speed and it shatters mid-flight, carrying your exact arc straight into yesterday's post, up to four posts deep (Bedrock) with no reload.
- **Wall Cracks & Archive Scars:** Slower finishes crack today's wall (84% speed needed after crack one, guaranteed breach on try three); older archive walls always demand full speed. Breaches scar the archive post's left wall at your impact height and offer an opt-in arrival comment inside the post you broke into.
- **Thread Vines:** Today's daily course splits into three equal stretches. Fall in one and you can hang a real Reddit comment inside the level (or leave a top-level comment on today's post starting with `🌿` after you fall), printed on a paper luggage tag with your quote and score.
- **Upvote Physics:** Upvotes pick which comment hangs per stretch. A vine snaps after 25 grabs, turns gold at +10 upvotes (40 grabs), and withers off at -2.
- **Rescue-Only Guarantee:** Normal holds ignore Thread Vines, their low hammock catches downward falls clear of the Gold line, and releasing one grants no boost. Across 21 Gold runs, 95 community routes, and 252 simulated attempts, zero finishing runs changed and 94 falls were caught. Finish untouched for a **Pure** badge.
- **Post Ownership & Ghosts:** The fastest verified runner owns the post, and old archive posts stay contestable forever. Live post flair flips between `👑 u/name owns it · 5.13s · 🛡 3` and `💥 Breached xN` (with `🕳 N broke in from Dec 10` on archive posts), while opt-in user flair tracks `🥇 N gold · 🔥 Nd`. Comment ghosts are optional: post your verified run in today's thread and beat a commenter's ghost to reply directly under theirs.

---

## Controls & Daily Loop

One input on touch or desktop (`Space` or left click):

1. **Hold** to latch onto the nearest canopy pod.
2. **Let go on the gold stretch** for a Perfect launch. Chain five Perfects into Canopy Fever.
3. Wrap **knots** to whip forward, hold mid-air over **mushrooms** for a super bounce, ride **gust leaves**, bail off **snap twigs**, and fly past reachable pods (**Sky Skips**) to cut tenths.

- **00:00 UTC Rollover:** Built-in Devvit cron (`0 0 * * *`) posts a fresh dated course every midnight UTC with its own daily thread, Dive and daily leaderboards, Nemesis Vine folklore, post-run route splits, and UTC streaks.
- **55 Built-In Courses + Builder:** Rotates across a 21-day pool and four skies (Dawn, Day, Dusk, Night), led by 8 hand-crafted courses. Players can also sketch and verify custom courses or extend **Pass the Vine** (a shared community course players keep building onto).
- **Server-Replayed Verification:** Every run, Dive chain, fall, Thread Vine grab, and ownership steal replays deterministically from raw input tick logs (`[pressTick, releaseTick, ...]`) on the server. Client times are never trusted; Reddit leaderboards hold real players only.

---

## Local Development & Tests

Requires **Node.js 24+** ([`devvit/package.json`](devvit/package.json)) and the Devvit CLI (`npx devvit`) for Reddit playtesting.

```bash
# Build standalone prototype (prototypes/vineswing/index.html)
node prototypes/vineswing/build.js

# Build Devvit client + server bundle
npm --prefix devvit run build

# Typecheck server TypeScript
npm --prefix devvit run typecheck

# Run full test suite (14 server logic scenarios + 2,728 deterministic sim & course checks)
npm --prefix devvit test

# Playtest live on a Reddit dev subreddit
cd devvit && npx devvit playtest r/<your-test-subreddit>
```

---

## Architecture & Performance

Vanilla JS Canvas2D client (**63.7 KB gzipped** JS/CSS/HTML cold splash + **56.2 KB** self-hosted `woff2` fonts; 4.73 MB total with 22 deferred CC0 audio clips) paired with a zero-framework TypeScript `node:http` + Redis Devvit server sharing the exact same physics module:

| Layer | File | Role |
| :--- | :--- | :--- |
| 120 Hz Deterministic Sim | [`prototypes/vineswing/sim.js`](prototypes/vineswing/sim.js) | Fixed `DT = 1/120` physics shared client + server (no RNG or trig in the physics step; tick-log replay + Dive carry checks) |
| Dual-Path Renderer | [`prototypes/vineswing/render.js`](prototypes/vineswing/render.js) | Pre-baked strips + particle atlas on desktop (`!IS_IOS && W > 760`); batched zero-strip vectors on iOS & narrow mobile |
| Gameplay Loop | [`prototypes/vineswing/play.js`](prototypes/vineswing/play.js) | Canvas-drawn clock/flow HUD (zero per-frame DOM writes), spring camera, live wall shatter, 5-tap perf HUD |
| Devvit Server & Rules | [`devvit/src/server/server.ts`](devvit/src/server/server.ts), [`devvit/src/server/logic.ts`](devvit/src/server/logic.ts) | Raw `node:http` router on `@devvit/web/server`, replay verification, Dive scars, Thread Vines, Ownership, UGC mod tools, 00:00 UTC cron |
| Build Pipeline | [`devvit/build.mjs`](devvit/build.mjs) | Bundles client, shared sim, fonts, and audio into `devvit/public` and server into `devvit/dist/server/index.cjs` |

Hardware profiling rules live in [`PERF_INVARIANTS.md`](PERF_INVARIANTS.md):
- **Zero-strip mobile pipeline + 3–8.6× fewer Redis round trips** (`/api/dive` cut from 43 to 5).
- **Live verification in-game:** Holds 60 fps on real iPhone hardware inside Reddit and smooth 60/120 Hz on desktop Chrome and Firefox. **Tap the clock 5× in-game** to toggle the live frame-time HUD yourself.

---

## Moderator Tools

- **Automatic daily posts:** Installing Vineswing creates today's Dive post and schedules new posts daily at `00:00 UTC`.
- **Subreddit & post menus:** `New Vineswing post`, `Start today's thread`, `Remove a player course`, and `Review reported UGC` (two distinct reports auto-hide a player course pending review).
- **Triggers:** `onCommentDelete` and `onModAction` clean up deleted ghosts and Thread Vines automatically; `onPostDelete` clears post creation state; `onCommentCreate` adopts eligible top-level `🌿` comments.

---

## Credits

All 22 sound effects and sky-matched music loops (Lobby + Dawn, Day, Dusk, and Night) are CC0 assets documented in [`prototypes/vineswing/audio/CREDITS.md`](prototypes/vineswing/audio/CREDITS.md). Typography uses self-hosted **Fraunces** and **Nunito**.
