# Vineswing — Architecture, Daily Loop & Performance Invariants

> **Baseline:** `v2.0.3` ("The Dive" + Deep Systems Perf Pass Loops 1–14, Devvit `0.15.6`)  
> **Hardware Status:** Verified **0.00% dropped frames** across Firefox 161.0 (zero `setLineDash` `DrawTargetWebgl` fallback, `fbF: -1`, `cold_bake: 49→39ms`), Chrome 158.0 Desktop (`3300×1900@2x`: `wMax: 2.0ms` dive / `7.5ms` night, `physMax: 1.0–1.4ms`, desktop Canvas2D API calls **-50.4%** `1,079→535`, `beginPath: -82.0%`, `fill: -87.6%`, `fillText: -81.0%`), 4× CPU Mobile (`780×1688@2x`, `str:0` `0.00` `drawImage` / 0 MB IOSurfaces preserved: total Canvas2D calls **-51.4%** `2,190→1,065`, `lineTo: -62.5%`, `save/restore: -33.9%`), and covered-`.run` zombie `rAF` eliminated (`setTransform: 2.02→1.01`). Devvit server Redis critical-path RTT waves reduced **3.0×–8.6×** (`/api/splash`: `8→1`, `/api/init`: `18→2–3`, `/api/board`: `6→2`, `/api/run`: `21→4`, `/api/dive`: `43→5`, `/api/fall`: `12→3`); `sim.js` `verifyDive` **3.84× faster** (`runLog_all55` **2.06× faster**, 2,176/2,176 bit-exact); dedicated `splash.js` + packed `VS_DATA` + merged `boot-*.js` cut cold `splash.html` **-36.5% raw / -33.0% gz** (`splash-app.min.js`: `80.4→6.7 KB`), warm `splash → game` Play tap **-27.2% raw** (+ intent prefetch + lazy `editor.min.js`), and smart audio defers `1.5–2.6 MB` until needed.  
> **Purpose:** Complete architectural and performance context so new features **never** re-introduce regressions we already fought through and solved.

---

## 1. Current File & State Architecture

### Single Source of Truth
All gameplay, physics, rendering, and UI live in `prototypes/vineswing/`. **Never edit generated files under `devvit/public/`, `prototypes/vineswing/index.html`, or `prototypes/vineswing/dist/` directly** — rebuild them from source.

| File | Responsibility |
| :--- | :--- |
| `prototypes/vineswing/sim.js` | Deterministic fixed-timestep (`DT = 1/120`s) physics, course compilation (`V.compile`), replay verifier (`V.runLog`), input logs, Sky Skips, acorn surges, splits. Uses only `+ - * / sqrt` so client & server verify identically. |
| `prototypes/vineswing/render.js` | Shared Canvas2D renderer (`VR`): themes, pre-baked desktop seamless strips (`stripsOf`), `64×256` GPU sunbeam sprite (`raySprite`), trimmed mobile vectors, world/hedgehog/vines/ghosts/thumbnails. |
| `prototypes/vineswing/play.js` | Active run screen (`VP`): fixed-timestep accumulator, vsync `rdt` snapping, $C^1$ camera (`camOff`/`leadK`/`spdS`/`vxS`/`punchTgt`), canvas clock/flow HUD, promoted DOM split pill, 5-tap perf HUD (`VER`), adaptive DPR guard, finish cards & swarm replay. |
| `prototypes/vineswing/app.js` | App shell (`VA`), screen stack (`push`/`pop`), Today/Feed/Archive/You/Leaderboard screens, inline splash card, WebAudio CC0 SFX & music (`SFX`), Call-out composer, ghost toggle. |
| `prototypes/vineswing/backend.js` | Client state store (`VB.S`, localStorage `v4` with seamless `v3 → v4` migration), offline/Devvit host bridge (`B.H`), `/api/*` sync, course cache, live rule evaluator (`B.ruleLive`). |
| `prototypes/vineswing/social.js` | Shared Call-out comment formatter & duel strip metadata (`VSOC`), imported by **both** browser client and Devvit server (`logic.ts`) so preview & posted Reddit comments stay identical. |
| `prototypes/vineswing/editor.js` | Course builder & Pass-the-Vine relay extender (loaded only in `game.html`, never in `splash.html`). |
| `prototypes/vineswing/data.js` | 55 built-in courses (8 hand-crafted showcases + generated daily pool) + offline-only simulated players (stripped during Devvit build). |
| `prototypes/vineswing/index.src.html` | HTML/CSS shell (dark mode cascade, promoted `.split`, `.run-hint`, `.perf-hud`, `.fin-open` finish card rules). |
| `devvit/build.mjs` | Builds `devvit/public/` + `devvit/src/server/courses.json` + `devvit/dist/server/index.cjs` via `esbuild`. |
| `devvit/src/client/splash.js` | Dedicated ultra-lean inline feed card (`~6.7 KB` minified / `3.3 KB` gzip) for `splash.html`, sharing cached `engine.min.js` + `app.min.css` and intent-prefetching `game-app.min.js` on pointerenter/touchstart. |
| `devvit/src/client/boot.js` | Fires `/api/init` (or `/api/splash`) immediately in parallel while `engine.min.js` + app bundle download/parse. |
| `devvit/src/client/host.ts` | Devvit Web client bridge (`window.VS_HOST`): `requestExpandedMode`, `/api/*` fetch helpers, Devvit Journeys telemetry. |
| `devvit/src/server/logic.ts` | Pure, Redis-abstracted game server logic (testable against fake in-memory Redis in `devvit/test/logic.test.mjs`). |
| `devvit/src/server/server.ts` | HTTP router wiring `/api/*`, `/internal/scheduler/*`, `/internal/menu/*`, `/internal/on/*`, `/internal/form/*` to `logic.ts` and `@devvit/reddit`. |
| `devvit/devvit.json` | App manifest (`vineswingg`), entrypoints (`splash.html` tall feed card, `game.html` expanded), permissions (`SUBMIT_COMMENT` asUser, `redis`, `journeys`), daily `0 0 * * *` cron, mod menu & triggers. |

### Build & Test Commands
```bash
# 1. Rebuild standalone prototype HTML (when prototypes/vineswing/* changes)
cd prototypes/vineswing && node build.js

# 2. Rebuild Devvit client bundles + server + courses.json, typecheck, and run full test suite
cd devvit && npm run build && npm run typecheck && npm test
# Expected: tsc clean, 11/11 server logic tests + 1,367/1,367 sim/course checks
```

### Client Bundle Split (`devvit/build.mjs`)
- **`public/app.min.css` (~38 KB raw / ~8.5 KB gzip):** Minified shared stylesheet — browser-cached across `splash.html` → `game.html` (`0 B` CSS downloaded on warm Play tap; `splash.html` & `game.html` are `< 0.86 KB` each).
- **`public/boot-inline.js` / `public/boot-game.js` (~1.2 KB raw / ~0.64 KB gzip):** Merged config + parallel boot loader per page (eliminates 1 synchronous render-blocking HTTP request on cold boot while staying 100% CSP `script-src 'self'` compliant).
- **`public/js/engine.min.js` (~100 KB raw / ~38.5 KB gzip):** `sim.js + social.js + kinds.js + packed VS_DATA (flat integer items + delta builderLogs, hydrates exact schema in <0.3ms) + render.js` — shared and browser-cached across `splash.html` → `game.html`.
- **`public/js/splash-app.min.js` (~6.7 KB raw / ~3.3 KB gzip):** Dedicated `devvit/src/client/splash.js` inline feed card only (cuts `~74 KB` raw / `~26 KB` gzip off every Reddit feed impression; intent-prefetches `game-app.min.js` on pointerenter/touchstart).
- **`public/js/game-app.min.js` (~143 KB raw / ~52.4 KB gzip):** `backend.js + app.js + play.js` (expanded view — `editor.js` is excluded from cold load!).
- **`public/js/editor.min.js` (~15 KB raw / ~6.5 KB gzip):** Course Builder & Pass-the-Vine extender — lazy-loaded on demand via `VA.openEditor()` only when Build/Edit/Remix/Extend is tapped.
- **`public/fonts/nunito-latin.woff2` + `public/audio/*` (22 CC0 clips):** Local assets, zero external network requests; audio prefetch respects `muted`/`musicOff`, defers sky music tracks (`music_run`, `music_day`, `music_dusk`, `music_night`) until course open (warmed on idle before first swing), and defers editor SFX until `VA.openEditor()`.
- Cold `splash.html` total is **`161.7 KB` raw (`56.7 KB` gz)** (-36.5% raw / -33.0% gz vs baseline); warm `splash → game` Play tap downloads only **`144.8 KB` raw (`53.5 KB` gz)** (`app.min.css`, `engine.min.js`, and font are already cached).

### Server Endpoints (`devvit/src/server/server.ts`)
- **Player APIs:** `GET/POST /api/splash`, `/api/init`, `/api/board`, `/api/save`, `/api/run`, `/api/callout`, `/api/fall`, `/api/course`, `/api/flair`
- **Devvit Journeys:** `/api/telemetry/journey/{app-ready,start,progress,interaction,end}`
- **Scheduler / Triggers / Mod Menu:** `/internal/scheduler/daily-thread` (`0 0 * * *` UTC), `/internal/on/app/install`, `/internal/on/{post,comment}/delete`, `/internal/on/mod/action`, `/internal/menu/{new-post,daily-thread,remove-course}`, `/internal/form/remove-course`

### Redis Key Schema (`devvit/src/server/logic.ts`)
| Key Pattern | Type / Purpose |
| :--- | :--- |
| `postday:{postId}` | Binds a dated daily post permanently to its UTC day `d` (archive posts always serve their own day's course, board, and thread). |
| `lb:d:{d}` / `log:d:{d}` | Per-day UTC leaderboard (score = hundredths of a second `r2(t)`) + verified input logs for day `d`. |
| `lb:{cid}` / `log:{cid}` | All-time course leaderboard + verified logs (`mergedDailyBoard` merges `lb:d:{d}` + `lb:{cid}` so earlier real players never vanish). |
| `rnr:{d}` / `rnrn:{d}` | Daily runner counts & unique runner set for day `d`. |
| `co:{postKey}:{d}` / `cosc:{postKey}:{d}` | Post-scoped Call-out comments for day `d` + 60s cached Reddit upvote scores (`collectScores` handles Devvit `Listing.children`). |
| `sticky:{postKey}:{d}` | On-demand stickied daily thread comment ID for `(postKey, d)`. |
| `fldv:{d}`, `fldc:{d}`, `fldn:{d}`, `fldu:{d}` | **O(1) Nemesis Vine** daily counters (vine hit tally, total falls, top victim, unique fallers — always 3 key reads whether 5 or 400 fallers). |
| `flc:{cid}` / `fll:{cid}` | Per-course fall heat map x-buckets & latest victim name. |
| `fk:{cid}` | High Road vs Low Road fork split counts. |
| `save:{uid}`, `bst:{uid}`, `dly:{uid}`, `gold:{uid}`, `fl:{uid}`, `flopt:{uid}` | User save blob, personal bests, UTC streak/daily history, gold medals, flair state, opt-in official flair flag. |
| `uc` | Hash of player-created courses & Pass-the-Vine relays (verified solvable by `sim.js` on submit). |
| `cmn:{uid}:{d}`, `fln:{uid}:{d}`, `ucn:{uid}:{d}` | Per-user daily rate limits (6 comments, 160 falls, 12 courses/day; comment quota refunded on failure). |

---

## 2. How the Daily Loop Works

1. **UTC Daily Rotation (`dailyIdFor(d)` in `devvit/src/server/logic.ts`):**
   - `utcDay() = Math.floor(Date.now() / 86_400_000)`.
   - `DAILY_POOL` has **21 distinct courses** — zero code uploads needed during judging.
   - **Judging Week Lock (Dec 9–16, 2026 UTC):** `EPOCH_DAY` is anchored to `2026-12-09 UTC` so index `0..7` serves all **8 hand-crafted showcases** in order:
     `c1` (Bramble Run) → `c6` (The Canopy) → `bonus_night` (Moonlit Hollow) → `c5` (Whip It) → `c3` (Trust the Mushroom) → `c2` (Low Ceiling) → `c7` (Twig Panic) → `c4` (Gust Bust).
   - **Do not shift `EPOCH_DAY` or `HAND_ORDER`** unless intentionally rescheduling judging week.
2. **Splash Card (`splash.html` → `/api/splash`):**
   - Tall inline feed card loads in parallel with `/api/splash`, showing today's real course preview, real player count / leader (100% real Redis data only — zero fake bots on Reddit), Nemesis Vine stat (once threshold reached), yesterday's real winner recap, and any pending **"Take it back"** dethrone challenge against the current user.
   - Tapping Play calls `requestExpandedMode` into `game.html` (reusing cached `engine.min.js`).
3. **Play & Server-Side Replay Verification (`/api/run`):**
   - Client runs deterministic `VS.step()` at `120Hz` (`V.DT = 1/120`), recording hold/release tick transitions in `log`.
   - On finish, client submits `{ courseId, log, ... }` to `/api/run`. Server compiles the course and re-simulates `VS.runLog(C, log)` — **server time is authoritative** (impossible to spoof times, medals, Sky Skips, or Call-out rule tags).
   - Updates `lb:d:{d}`, `lb:{cid}`, `log:d:{d}`, `log:{cid}`, UTC streak (`dly:{uid}`), gold count (`gold:{uid}`), and opt-in flair (`flopt:{uid}` — never sets flair unless the user opted in).
4. **Call-outs, Dethrones & Rivalry Threads (`/api/callout`):**
   - A player can post their verified run (optionally with an earned self-imposed rule like `no mushrooms`, `≤N grabs`, `N+ perfects`, `N+ whips`, `all acorns`, `N+ sky skips`) as a real Reddit comment under today's stickied daily thread (created on demand if needed; `asUser: SUBMIT_COMMENT`).
   - Every Call-out comment IS a playable verified ghost in-game. Beating someone's Call-out (and honoring its rule, verified server-side) posts a **reply** directly to their Reddit comment with the dethrone margin + rivalry round counter, and surfaces a **"Take it back"** prompt for the dethroned player on both the feed splash and Today screen until answered.
5. **Verified Falls & Nemesis Vine (`/api/fall`):**
   - On thorns death, client submits the fall log; server replays once (`VS.runLog`) to verify the actual fall `x` and hooked vine, updates O(1) Nemesis Vine counters (`fldv:{d}`, `fldc:{d}`, `fldn:{d}`, `fldu:{d}`), and renders the single highest-kill vine tag (`☠ #N pct%`) on the course once enough real falls accumulate.
6. **Reddit Account Safety (`AGENTS.md` — MANDATORY):**
   - **Never** post, comment, upload, publish, or install to Reddit/Discord unless Arsh explicitly requests that exact action in the current turn.
   - Test only on `r/vineswingg_dev`; no bursts of automated app posts/comments; finalize upload days before the **Dec 8, 2026 6pm PT** deadline.

---

## 3. Hard "Do Not Break" Performance & Smoothness Invariants

Every rule below was proven through **real-hardware profiling and A/B ablation** on Arsh's Apple M1 MacBook (Firefox 161.0, Safari 26.2, Chrome 158) and real iPhone (`WKWebView`). **Headless Linux Chromium missed almost every one of these** — it reported `60fps / 0% / 0.7ms JS` even while real Firefox fell back to 20fps CPU rendering and real iPhone hit 40ms CoreText stalls.

### Invariant 1 — Zero Per-Frame DOM Mutations During Active Flight
- **Rule:** The live clock (`3.27`) and 5 flow dots MUST stay drawn on `<canvas>` ([play.js](prototypes/vineswing/play.js)). Never put a 60Hz-updating element in HTML/CSS over the canvas.
- **Why (v1.1.3 postmortem):** Updating an HTML clock 60×/sec on top of `<canvas>` forced synchronous cross-process Core Animation commits inside iOS `WKWebView`, driving iPhone to **`p95: 34–43ms` (`8–10% >20ms`)** and forcing `1.25×` resolution downscaling. Moving the clock + flow dots to `<canvas>` cut iPhone `p95` in half (`43ms → 18ms`) at full `@2x` Retina.
- **Also keep:** Cached `clkHit` rect from `resize()` (never call `getBoundingClientRect()` inside `pointerdown` on every vine grab) and pure-JS `lastHint` guard (never read `hintEl.dataset.t` at 60Hz).

### Invariant 2 — NEVER Add Extra Font-Switching `ctx.fillText()` Calls on `<canvas>` (Keep `.split` & `#perf` in DOM!)
- **Rule:** Keep the Trackmania-style `.split` pill (`+0.44 Gold`) as a **GPU-promoted DOM element** (`will-change: opacity, transform; contain: layout style;` in `index.src.html`) and keep the 5-tap debug `#perf` HUD in **DOM updating at 4Hz** (`250ms`). Do **NOT** move either one onto `<canvas>`.
- **Why (v1.2.1 & v1.2.2 postmortems):**
  - **v1.2.1 (`#perf` on canvas):** Drawing ~95 `ui-monospace` characters on `<canvas>` 60×/sec forced iOS's GPU Process (`CoreText` + Metal) to switch font contexts (`ui-rounded` ↔ `ui-monospace`) and re-rasterize glyphs every frame. `js95` stayed `1.0ms` (async IPC!) while real iPhone `p95` doubled from **`18ms → 37–40ms` (`8–10% >20ms`)**.
  - **v1.2.2 (`.split` on canvas):** Increased `ctx.fillText` calls by **+27–35%** with two extra font sizes (`13.5px`/`10.5px`), raising Safari `fillText` CPU time by **+56%**, `measureText` by **7×**, and tripping Firefox's `DrawTargetWebgl` fallback cliff **26 frames earlier**.
- **Takeaway for new "reddit-y" HUD elements:** Any rare/occasional toast, call-out banner, badge, or duel pill that only changes a few times per run belongs in **GPU-promoted DOM (`transform`/`opacity` + `contain: layout style`)**, NOT extra per-frame `ctx.fillText` calls on `<canvas>`. Only **60Hz-changing** numbers (the clock) belong on `<canvas>`.

### Invariant 3 — NEVER Draw Large Animated Multi-Path Vector Polygons or `setLineDash` Strokes on Desktop Canvas (Firefox `DrawTargetWebgl` Cliff)
- **Rule:** `R.flowRays()` on desktop (`useStrips(W)`) MUST render Canopy Fever sunbeams from the pre-baked **`64×256` offscreen sprite (`raySprite(th.night)`)** via `ctx.drawImage()` (with incremental rotation inside 1 `save/restore`), `windRibbons()` MUST use pure **`ctx.fillRect()`**, active world rendering MUST contain **ZERO `ctx.setLineDash()` calls** (`leaf()` uses pre-baked `leafRing`/`leafBody` sprites on desktop & batched solid arc dashes on mobile; `finish()`/`relayMark()` use `fillRect` dashes), desktop props (`pod`, `bob`, `acorn`, `ball`, `firefly`) and non-confetti particles MUST render from pre-baked sprites + the unified `144×272` `PART_ATLAS` (pre-uploaded via `uploadWarm()` on frame 1), and Dive walls/shards MUST render from `bakeWall` + `uploadWarm()`.
- **Why (v1.2.0–v2.0.1 postmortems):**
  - On real macOS Firefox 161.0 (`3320×1838 @2x`), animated sunbeam polygons (v1.2.0), sustained Flow 5 `windRibbons` rounded-cap strokes (v2.0.0), **AND `leaf()`'s animated `setLineDash`/`lineDashOffset` circle stroke (v2.0.1 — triggered permanent CPU Skia fallback around frame 47–64 on `c1_dive`: `291` slow frames, `worldMax: 42–60ms`)** all overflowed Firefox `DrawTargetWebgl`'s path-mask cache. Eliminating `setLineDash` + moving desktop props/particles/static tags/pops to pre-baked GPU sprites locked Firefox to **`fbF: -1`**, `worldMax: 2–6ms`, and cut total desktop Canvas2D calls by **-25.9%** (`beginPath: -61.6%`, `fill: -66.1%`, `strokeText: -98.6%`).
  - On real macOS Safari 26.2, switching strips across a Dive shatter without `R.uploadWarm()` triggered a `97ms` lazy Metal `IOSurface` upload stall, and mutating `setBanner()` synchronously on the shatter frame caused a `36ms` DOM commit spike. Pre-blitting `1×1px` of all strips, walls, props & `PART_ATLAS` on frame 1 (`!s.started`), deferring `setBanner()` by `32ms`, and deferring `onFinish()` replay verification by `80ms` eliminated both spikes.
- **Takeaway for new visual effects:** Any large screen-spanning or animated dashed/stroked effect on desktop (`W > 760`) MUST use pre-baked sprites (`drawImage`) or simple axis-aligned `fillRect` gradients, never `setLineDash()` or large animated `beginPath()/fill()` polygons. On mobile/iOS (`!useStrips(W)`), keep `0 MB` offscreen IOSurfaces and use batched vector passes (`drawBrambleBars`, batched stems/pegs/falls/particles/confetti, 3-tier alpha stars/fireflies).

### Invariant 4 — Preserve the Desktop vs. iOS/Mobile Renderer Split (`useStrips(W)`)
- **Rule:** Keep `useStrips(W) = !IS_IOS && W > 760` in `render.js`, and keep `IS_IOS ? cv.getContext('2d') : cv.getContext('2d', { alpha: false })` in `play.js`.
  - **Wide Desktop (`str:1`):** Pre-baked `2.0×` seamless strips (`far`, `mid`, `near`, `can`, `gnd`, `sky`) tiled with viewport-cropped `tileStrip()` and **hardware bilinear filtering enabled** (`imageSmoothingEnabled = true` — 0ms GPU cost on M1, eliminates nearest-neighbor scroll shimmer).
  - **iOS & Narrow Mobile (`str:0`):** Trimmed-overdraw batched vectors (0 MB offscreen `IOSurface` textures, zero texture upload stalls, opaque in-canvas sky). Do **not** enable `{ alpha: false }` or large offscreen strip canvases on iOS `WKWebView`.

### Invariant 5 — Single Active `requestAnimationFrame` Loop
- **Rule:** Whenever an active run screen (`.run`) is open, ALL background feed/card preview `rAF` loops (`drawPreviews` in `app.js`) AND any covered `.run` layer underneath (`onCover` callback in `push()`/`syncLayers()` + `document.hidden` handler in `play.js`) MUST cancel their `rafId` completely (not merely returning early inside a still-running `rAF`!).
- **Why:** Two simultaneous `rAF` callbacks (`rafRatio = 2.0`, e.g. when a run was pushed on top of the auto-opened tutorial `.run`) doubled WebKit scheduling overhead on iPhone and literally doubled per-frame canvas work (`setTransform: 2.02/frame` → `1.01/frame` once fixed).

### Invariant 6 — Fixed-Timestep Pacing & Widened WebKit `rdt` Snap Band (60Hz / 120Hz / 160Hz Safe)
- **Rule:** Physics runs at fixed `V.DT = 1/120`s with sub-tick visual interpolation (`al = Math.min(1, acc / V.DT)`, interpolating hedgehog `rx/ry` AND bobbing pod/vine anchors via `gt`). Keep the widened vsync snap band in `play.js`:
  ```js
  const rdt = (rawRdt >= 0.0125 && rawRdt <= 0.0215) ? (1 / 60)
    : (rawRdt >= 0.0065 && rawRdt <= 0.0102) ? (1 / 120)
    : (rawRdt >= 0.0300 && rawRdt <= 0.0370) ? (1 / 30)
    : rawRdt;
  ```
- **Why (v1.2.2 Safari postmortem):** Apple WebKit rounds `performance.now()` / `rAF` timestamps to whole `1.0ms` integers (Spectre mitigation). Our earlier narrower band `(0.0145, 0.0190)` let `14ms` and `19ms` frames escape, causing **1-tick (`8.3ms`) / 3-tick (`25ms`) physics oscillation** (`4.46px` scroll lurches while the HUD still showed `0%>20`). Widening to `[0.0125, 0.0215]` reduced snap escapes on Safari 26.2 from **20 → `0 / 1,713` frames**.
- **High-refresh (120Hz / 144Hz / 160Hz) behavior:** `120Hz` (`8.33ms`) snaps cleanly to `1× V.DT`; `144Hz–160Hz` (`6.25–6.94ms`) falls through smoothly to `rawRdt` + `al = acc / V.DT` linear interpolation with zero stalls. **Do not** hardcode `1/60` outside those tight snap windows or break `al` interpolation.

### Invariant 7 — $C^1$-Continuous Camera & Zero Mid-Flight `hitstop`
- **Rule:**
  - **No `hitstop` freezes during live flight** (keep `hitstop = 0.09` ONLY on `ev === 'thorns'` death). Earlier `0.022s`/`0.026s` `hitstop` on whips & super-bounces froze physics for 2 frames (`33ms`) at 1600 px/s, looking identical to dropped frames while the HUD read `60fps 0%>20`.
  - **Keep `camOff` + `leadK` continuous** on portrait (`narrow`): never branch `if (narrow && hooked)` directly on `fx` or `lead` — that caused a +100–200 world-unit camera teleport (`dhMax = 13.7–19.3`) on every vine release and a `dhMax = 7.53` spike on quick vine grabs. Continuous `camOff` dropped `dhMax` to **`0.49–2.20`** (6–10× smoother).
  - **Keep smoothed `spdS`, `vxS` (`4.5` narrow / `6.0` desktop), and two-stage eased `punchTgt → punch`** — never let velocity bursts or Perfect releases snap zoom `kk` in 1 frame.

### Invariant 8 — Cold-Load Budget, Server RTT Parallelism & Adaptive DPR Guard
- **Rule:**
  - Keep `VS_DATA` stripped of offline simulated players & redundant `builderPlan` in `devvit/build.mjs`, extract minified CSS to shared browser-cached `app.min.css`, and keep `editor.min.js` lazy-loaded on demand via `VA.openEditor()`.
  - Keep `engine.min.js` + app bundle parallel-preloaded with `/api/init` in `boot.js`, local `.woff2` font, and audio prefetch deferred past first paint. Do **not** add heavy npm libraries (React, charting libs, giant icon packs) into the client bundles.
  - Keep independent Redis reads/writes in `devvit/src/server/logic.ts` parallelized with `Promise.all` + instance-local immutable `postday`/`post:day` caches (`/api/splash` ≤ 1 warm wave, `/api/init` ≤ 2–3, `/api/board` ≤ 2, `/api/run` ≤ 4, `/api/dive` ≤ 5, `/api/fall` ≤ 3) and preserve `sim.js`'s x-sorted spatial sweeps + `WeakMap` `wallThreshold`/`compile` caches so `verifyDive` stays sub-35µs.
  - Keep the rolling 90-frame adaptive DPR guard (`2.0× → 1.5×` crisp floor only if `>18%` of active frames exceed `21ms`), protecting mid-range Androids without ever blurring smooth iPhones or desktops.

### Invariant 10 — NEVER Loop a Short `<audio>` Keepalive Tag Inside WebKit `GPUProcess`
- **Rule:** In `SFX.keepAlive()` (`prototypes/vineswing/app.js`), do **nothing** on desktop (`!IS_IOS_A`), and on iOS 17+ use native `navigator.audioSession.type = 'playback'` **without** spawning an `<audio loop>` element. Only pre-iOS-17 devices without `navigator.audioSession` may fall back to a 10-second (`80,000` sample) silent WAV.
- **Why (v2.4.0 real-iPhone ablation postmortem):** Live ablation on real iPhone (`M4:BARE` vs `M5:NO-AUD`) proved that even an empty 2-`fillRect` canvas (`js95: 0.0ms`) spiked to **`p95: 39–40ms (8%>20)`** while the legacy **`0.10s` (`800` samples @ `8 kHz`) `silentWav()` `<audio loop>`** was playing — restarting an AVFoundation `MediaPlayer` loop **10×/sec inside `WebKit GPUProcess`**, the same process executing Metal Canvas2D! Eliminating that `<audio loop>` + throttling the hidden debug `#perf` DOM HUD to `1 Hz` (`1000ms`) resolved the periodic `39–40ms` spikes on both iPhone and desktop.

### Invariant 9 — Real-Hardware Verification Gate (Before Every Devvit Upload!)
- **Rule:** **Never trust headless Linux Chromium alone for smoothness sign-off.** Whenever a change touches `play.js`, `render.js`, `index.src.html` overlays, or hot-loop logic:
  1. Run `npm run build && npm run typecheck && npm test` (11/11 logic + 1,367/1,367 sim/course checks).
  2. Verify on **real macOS headed Firefox** (`3218×1830 @2x`, cold launch, `c1` through Flow 5 Canopy Fever → confirm **`fbF = -1`**, **`js95 ≤ 2ms`**, **`worldMax ≤ 5ms`**, native `3218×1830` held) AND **real macOS headed Safari** (`780×1688 @2x`, `IS_IOS = true` → confirm `0` snap escapes in `[13..21ms]`, low `dhAcc`, no `fillText` inflation).
  3. Remember the **5-tap clock Perf HUD** is built in (`5` taps on the top clock within `1.2s`) to verify `VER`, `p95`, `%>20`, `js95`, and canvas `@2x` live on real iPhone & Desktop.
