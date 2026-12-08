// Vineswing run screen (v2). Hold to grab the nearest pod, keep holding to reel in and whip faster, let go to fly.
// Letting go while travelling 10-35 deg up is a Perfect release: a chime, a boost, and +1 flow (top speed).
// Full-bleed canvas; the only HUD is the clock, the flow pips and Trackmania-style split deltas.
// mode 'play' = a posted course; 'test' = clearing your own draft before you can post it; 'tutorial' = first launch.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB, A = root.VA, SOC = root.VSOC;
  const { $, h, esc, fmt, num, I, medal, MEDAL_NAME, SFX } = A;
  const GHOST_ORDER = ['target', 'pb', 'builder', 'leader'];
  const SPLITS = [0.25, 0.5, 0.75];
  const IS_IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const VER = 'v2.0.0';
  let sessionDprScale = 1, perfHudOn = false;
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

  function open(c0, opts) {
    opts = opts || {};
    const test = opts.mode === 'test', tut = opts.mode === 'tutorial', live = !test && !tut;
    const co = opts.callout || null;
    const coBanner = co ? `⚔ Beat u/${co.by} · ${co.t.toFixed(2)}s${co.rule ? ` · ${B.ruleText(co.rule)}` : ''}` : '';
    const goldOnly = !!opts.goldOnly;
    const duelMode = !!(opts.rival || co || goldOnly);
    const diveOn = live && !duelMode && opts.dive !== false && c0.id === B.dailyId();
    const diveInfo0 = diveOn ? B.diveInfo() : null;
    const diveRaw = diveOn ? B.diveCourses() : null;
    const diveLayers = diveOn ? diveRaw.map((rc, i) => i === 0 ? rc : V.diveCourse(rc)) : null;
    const diveCompiled = diveOn ? diveLayers.map((lc, i) => i === 0 ? B.vcc(lc) : V.compile(lc)) : null;
    const diveBaseWv = diveOn ? diveRaw.map((rc, i) => V.wallThreshold(rc, i === 0 ? diveCompiled[0] : B.cc(rc))) : null;
    const diveSpine = diveOn ? diveInfo0.spine : null;
    const diveScars = diveOn ? diveSpine.map(sp => (sp.scars || []).map((n, bi) => n > 0 ? { y: 248 + bi * 16, n } : null).filter(Boolean)) : null;
    let diveCracks = diveOn ? Math.min(2, diveInfo0.cracks || 0) : 0;
    let layerIdx = 0, diveLegs = [], diveLegStats = [], diveTotalT = 0, diveClean = 0, diveBedrock = false;
    let diveWalls = [], shards = [], shardTex = null, yOffset = 0, warmedW = 0, gpuWarmed = false, wallDirty = false, shatterFlash = 0;

    let c = diveOn ? diveLayers[0] : c0;
    let C = diveOn ? diveCompiled[0] : (live ? B.vcc(c0) : V.compile(c0));
    let th = R.themeOf(c);
    const el = h(`<div class="run${th.night ? ' dark' : ''}">
      <canvas id="cv"></canvas>
      <div class="run-top">
        <button class="rb" id="x" aria-label="Close">${I(test || tut ? 'close' : 'back')}</button>
        <div class="clock cv-hud"><div class="t" id="clk">00.00</div><div class="flow" id="flow">${'<i></i>'.repeat(V.FLOWMAX)}</div>${co ? `<div class="rule" id="rule">${esc(coBanner)}</div>` : ''}<div class="split" id="split"></div></div>
        <div class="rcol"><button class="rb" id="rs" aria-label="Restart">${I('restart')}</button>${live ? `<button class="rb gh" id="gh" aria-label="Ghost runners">${I('ghost')}</button>` : ''}</div>
      </div>
      <div class="run-hint" id="hint"></div>
      ${live && !opts.practice && c0.id === B.dailyId() ? `<button class="vchip" id="vchip" hidden><span class="vc-ic">🌿</span><span class="vc-tx"><b>Hang a vine</b> where you fell</span></button>` : ''}
      <div class="perf-hud" id="perf" hidden></div>
    </div>`);
    function flushPartialDive() {
      if (!diveOn || finished || layerIdx < 1 || !diveLegs.length) return false;
      const leg0 = diveLegStats[0];
      const res0 = leg0 ? {
        done: true, t: leg0.t, plan: V.planFromLog(diveCompiled[0], leg0.log), log: leg0.log,
        acornMask: leg0.acorns || 0, fork: leg0.fork || 0, tries: attemptsSinceSubmit,
        perfects: leg0.perfects || 0, skips: leg0.skips || 0, stats: leg0.stats, tvg: leg0.tvg || [], tv: playedTv(),
      } : null;
      attemptsSinceSubmit = 0;
      const sd = B.submitDive(diveLegs.slice(), res0), ro0 = sd && sd.runOut;
      if (alive && ro0 && ro0.own && (ro0.own.took || ro0.own.improved)) rebakeWalls();
      return true;
    }
    let alive = true, started = false, covered = false, rafId = 0;
    function wakeRun() {
      if (!started || !alive || covered || document.hidden || rafId) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
    function onCover(isCov) {
      covered = isCov;
      if (covered && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      else if (!covered) wakeRun();
    }
    A.push(el, () => {
      alive = false; offOwn && offOwn(); if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } ro && ro.disconnect(); SFX.setWind(0); SFX.setFlow && SFX.setFlow(0); SFX.music('menu');
      el.removeEventListener('lostpointercapture', up);
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', liftAll); document.removeEventListener('visibilitychange', vis);
      if (!flushPartialDive() && live && attemptsSinceSubmit > 0 && !finished && s.started) B.submitRun(c0, { done: false, tries: attemptsSinceSubmit });
      if (!finished && s.started && B.H && B.H.journey) B.H.journey.end(false);
      opts.onClose && opts.onClose();
    }, onCover);
    const cv = $('#cv', el), ctx = IS_IOS ? cv.getContext('2d') : cv.getContext('2d', { alpha: false });
    let padOn = false; const startPad = () => { if (padOn) return; padOn = true; setTimeout(() => alive && SFX.music('run'), 80); };

    // ghosts: calm by default. In an explicit rival/call-out/gold duel show ONLY that 1 ghost; otherwise keep top ticks for up to 3 and draw only 1 focused rival on screen
    let GH = [];
    if (live) {
      try {
        const all = B.ghosts(c, opts.rival, co);
        if (goldOnly) GH = all.filter(g => g.kind === 'builder').slice(0, 1);
        else if (duelMode) GH = all.filter(g => g.kind === 'target').slice(0, 1);
        else GH = GHOST_ORDER.map(k => all.find(g => g.kind === k)).filter(Boolean).slice(0, 3);
      } catch (e) { console.error(e); }
    }
    if (test && opts.prevPlan) { const g = V.runPlan(C, opts.prevPlan, { path: true }); GH = [{ label: 'your last clear', hat: B.S.me.hat, path: g.path, done: g.done, t: g.t, col: '#3f8a42', kind: 'pb' }]; }
    // relay: which part kills the most people (shown on each part's marker)
    let relayKill = null;
    if (live && c.relay) { const fa = B.fallsAll(c), tot = fa.reduce((q, f) => q + f.n, 0) || 1, sg = c.relay.segs; relayKill = sg.map((g, i) => Math.round(100 * fa.filter(f => f.x >= g.x0 && (i === sg.length - 1 || f.x < sg[i + 1].x0)).reduce((q, f) => q + f.n, 0) / tot)); }
    const falls = live ? B.falls(c) : [];
    // ---------- Thread Vines (today's course only): the community's rescue vines + "hang yours where you fell" ----------
    // C is compiled WITH the vines (tvList). Both are swapped together, and only between attempts (refreshVines in reset),
    // so a run always claims exactly the vines it was played on (the server re-verifies that claim).
    const vineLive = live && !opts.practice && c0.id === B.dailyId();
    let tvList = vineLive ? B.vinesFor(c0) : [], tvDraw = null;
    const tvKeyOf = L => { const vi = B.vineInfo() || {}; return L.map(q => `${q.id}:${q.x}:${q.y}:${q.grabs | 0}:${q.score | 0}:${q.cap | 0}`).join('|') + '#' + (vi.zones || []).map(z => z.fell | 0).join(',') + '#' + (vi.stubs || []).length; }; // tags show fall counts + stubs too
    let tvKey0 = tvKeyOf(tvList), chipWant = vineLive && !!B.vineFall(c0), chipOn = false, vineSheetOpen = false;
    const playedTv = () => vineLive ? tvList.map(q => ({ id: q.id, x: q.x, y: q.y, by: q.by, text: q.text })) : [];
    function tvBuild() { tvDraw = A.vineDraw ? A.vineDraw(tvList, th.night) : null; }
    function refreshVines() {
      if (!vineLive) return;
      chipWant = !!B.vineFall(c0);
      const nl = B.vinesFor(c0), key = tvKeyOf(nl);
      if (key === tvKey0) return;
      const C2 = B.vcc(c0);
      if (diveOn) { diveCompiled[0] = C2; if (layerIdx === 0) C = C2; } else C = C2;
      tvKey0 = key; tvList = nl; tvDraw = null;
    }
    // today's real Nemesis Vine (social cue: shown only while ghost runners are on, so learners get a clean canopy)
    const nem = live ? B.nemesis(c) : null, nemHook = nem && C.hooks[nem.hk] ? C.hooks[nem.hk] : null;
    let heldHk = -1; // the vine you're on (or last held), for the Nemesis fall line
    const ghostAt = (g, t) => R.pathAt(g.path, t);
    // ghost runners can be switched off (and are off while you're still learning); explicit duels force the 1 rival ghost on
    const learning0 = live && !duelMode && A.GHOSTS.pref == null && A.GHOSTS.learning;
    let ghostsOn = !live || duelMode || A.GHOSTS.on;
    // split reference: your best if you have one, otherwise whoever you're chasing, otherwise the builder
    const ref = GH.find(g => g.kind === 'pb' && g.done) || GH.find(g => g.kind === 'target' && g.done) || GH.find(g => g.kind === 'builder' && g.done) || null;
    const refName = !ref ? '' : ref.kind === 'pb' ? 'PB' : ref.kind === 'builder' ? 'Gold' : ref.label.split(' · ')[0].slice(0, 12);
    const splitX = SPLITS.map(f => V.START.x + (C.len - V.START.x) * f);
    // when the reference run crossed each split (paths are sampled every 4 ticks = 1/30 s; interpolate between samples)
    const refT = ref ? splitX.map(x => V.pathTimeAt(ref.path, x)) : [];

    // test hook: drive the hold exactly like runPlan does (tick-accurate), through the real game loop
    let auto = null;
    function autoplay(plan) {
      let i = 0, phase = 'press', since = 0, r = 0, g = 0;
      auto = { hold: true, after(ev) {
        if (ev === 'hook') { const d0 = plan[i] || [60, 0]; r = d0[0]; g = d0[1]; phase = 'hooked'; since = 0; return; }
        since++;
        if (phase === 'hooked' && since >= r) { this.hold = false; phase = 'air'; since = 0; i++; if (i >= plan.length) phase = 'out'; }
        else if (phase === 'air' && since >= g) { this.hold = true; phase = 'press'; }
      } };
    }
    function autoplayLogs(legLogs) {
      auto = {
        get hold() {
          const lg = legLogs[layerIdx]; if (!lg) return false;
          let h0 = false;
          for (let i = 0; i < lg.length && lg[i] <= n; i++) h0 = !h0;
          return h0;
        },
        after() { },
      };
    }

    let s = V.newState(); if (opts.practice) { s.x = opts.practice.x; s.y = opts.practice.y; }
    let hold = false, lastHold = false, n = 0, log = [], tries = [], swarm = null, acc = 0, attempts = 1, attemptsSinceSubmit = 1, deadT = 0, finished = false, hitstop = 0, slow = 1;
    let pvx = s.x, pvy = s.y, rotD = 0, snapCam = true, camOff = 0, leadK = 0.12, spdS = 0, vxS = 0, W = 0, H = 0, dpr = 1, k = 0.6, camX = 0, camY = -300, parts = [], pops = [], rings = [], shake = 0, squash = {}, hookFlash = 0, vineU = 1, wob = 0, stretch = 0, splitI = 0, lastSplit = null, fade = 0, tutStep = 0;
    const TRAIL_CAP = 26, trailX = new Float32Array(TRAIL_CAP), trailY = new Float32Array(TRAIL_CAP);
    let trailHead = 0, trailLen = 0;
    const viewObj = R.view2(1, 1, 0, -300, 0.6);
    const ghostPt = { x: 0, y: 0, hk: -1, end: false };
    const worldOpts = { t: 0, simT: 0, theme: th, wind: 0, crossed: false, relayKill, me: B.S.me.name, segAuthor: B.relaySegAuthor, target: -1, hook: -1, sweet: false, hookFlash: 0, squash, acornsGot: 0, leavesUsed: 0, snapped: 0, falls: null, nemesis: null, shakeHook: 0, wallTex: null, wallGlow: 0, entryScars: null, tv: null, tvStubs: null };
    const hedgeScarf = { vx: 0, vy: 0, t: 0, col: '#d9483a', edge: '#9c2b22' };
    const hedgeOpts = { hat: B.S.me.hat, tilt: 0, stretch: 0, dir: 0, ruffle: 0, scarf: hedgeScarf, face: null, hang: null, curl: false };
    const ghostHedgeOpts = { hat: 'none', tint: null };
    const vineGlowOpts = { u: 1, wob: 0, t: 0, wraps: null, w: 2.2 };
    const vineMainOpts = { u: 1, wob: 0, t: 0, coil: 0, wraps: null };
    const sweetOpts = { near: 0, inside: false, t: 0, night: false, strength: 1 };
    let sweetFired = false, ghostWasBehind = false, ghostPassedAt = -1, postedCoId = null, skipTipUntil = -1;
    // feel state (presentation only: none of this ever reaches the engine or the log)
    // ss/ssv: a squash-stretch spring (jelly overshoot on grabs, releases, bounces). punch/punchTgt: eased camera breath. face/faceT: the
    // hedgehog's expression. fever: Canopy Fever (flow 5) glow.
    let ss = 0, ssv = 0, punch = 0, punchTgt = 0, face = null, faceT = 0, fever = 0, feverOn = false, flash = 0, finAt = 0, ribbon = null, sweet = null, nearSeen = {}, acornChain = 0, acornAt = -9, quickRel = 0, coachT = 0, coachMsg = '', coast = null, popGate = 0, cardAt = 0;
    // the release telegraph (the gold stretch of your swing) is a learning aid: on in the tutorial and until you have 5
    // clears, then completely off so a veteran's canopy stays calm
    const telegraph = tut || (live && B.clears() < 5);
    const sweetCache = { key: '', n0: -1, a: -1, b: -1, pts: null, until: -1 };
    const kick = (v0) => { ssv += v0; };
    const calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); // no flashes or zoom kicks
    const myRun = live && B.S.runs[c0.id];
    // each wall carries its post's owner: today's from the live owner (moves the moment someone takes it), older days from the spine
    function ownerAt(i) {
      if (i === 0) return B.ownerOf(diveRaw[0]);
      const o = diveSpine[i] && diveSpine[i].owner;
      return o ? Object.assign({}, o, { mine: !!o.mine || ((!B.HOSTED || B.LOGGED_IN) && o.by === B.S.me.name) }) : null;
    }
    const ownKey = o => o ? `${o.by}|${o.t}|${o.defenses || 0}|${o.mine ? 1 : 0}` : '';
    function rebakeWalls() { if (!diveOn) return; if (!s.started || finished) bakeDiveWalls(dpr); else wallDirty = true; }
    function bakeDiveWalls(curDpr) {
      if (!diveOn) return;
      // Keep iOS WKWebView offscreen wall surfaces lean (1x = ~1.2MB total across 3 walls) per PERF Invariant 4
      const wDpr = IS_IOS ? 1 : curDpr;
      diveWalls = diveRaw.map((rc, i) => i === diveRaw.length - 1 ? null : R.bakeWall({
        key: rc.id + ':' + (i === 0 ? diveCracks : 0) + ':' + ownKey(ownerAt(i)), sub: B.SUB, owner: ownerAt(i),
        dateStr: diveSpine[i].dateStr, nextDate: diveSpine[i + 1].dateStr,
        title: rc.title, breaches: diveSpine[i].breaches || 0,
        cracks: i === 0 ? diveCracks : 0, bedrock: i === diveRaw.length - 2,
      }, R.themeOf(diveLayers[i]), wDpr));
      gpuWarmed = false;
    }
    function spawnWallShards(oldWallTex, impactY) {
      shards = []; shardTex = oldWallTex;
      if (!oldWallTex) return;
      const cols = 3, rows = 4, sw = oldWallTex.w / cols, sh = oldWallTex.h / rows;
      for (let r0 = 0; r0 < rows; r0++) for (let c1 = 0; c1 < cols; c1++) {
        const wy = (V.FLOOR - oldWallTex.h) + (r0 + 0.5) * sh;
        const dy = wy - impactY;
        shards.push({
          ox: c1 * sw, oy: r0 * sh, sw, sh,
          x: 64 + c1 * 28, y: wy,
          vx: 520 + (2 - c1) * 180 + Math.random() * 340,
          vy: dy * 1.15 - 120 + (Math.random() - 0.5) * 260,
          rot: (Math.random() - 0.5) * 0.4, spin: (Math.random() - 0.5) * 11,
          t: 0, d: 0.72 + Math.random() * 0.25,
        });
      }
    }
    function reset() {
      el.classList.remove('fin-open');
      refreshVines();
      if (diveOn) {
        layerIdx = 0; diveLegs = []; diveLegStats = []; diveTotalT = 0; diveClean = 0; diveBedrock = false;
        shards = []; shardTex = null; yOffset = 0; shatterFlash = 0;
        c = diveLayers[0]; C = diveCompiled[0]; th = R.themeOf(c);
        if (wallDirty) { wallDirty = false; bakeDiveWalls(dpr); }
      }
      if (live && !duelMode) ghostsOn = A.GHOSTS.on;
      s = V.newState(); if (opts.practice) { s.x = opts.practice.x; s.y = opts.practice.y; }
      hold = false; auto = null; lastHold = false; n = 0; log = []; trailLen = 0; trailHead = 0; deadT = 0; parts.length = 0; rings.length = 0; splitI = 0; slow = 1; hitstop = 0; vineU = 1; pvx = s.x; pvy = s.y; rotD = 0; camOff = 0; leadK = 0.12; spdS = 0; vxS = 0; sweetFired = false; ghostWasBehind = false; ghostPassedAt = -1; heldHk = -1; skipTipUntil = -1; setSplit(null); fade = 1; snapCam = true; SFX.setFlow && SFX.setFlow(0); latched = false; ss = 0; ssv = 0; punch = 0; punchTgt = 0; face = null; faceT = 0; fever = 0; feverOn = false; flash = 0; finAt = 0; ribbon = null; sweet = null; sweetCache.key = ''; nearSeen = {}; acornChain = 0; acornAt = -9; coast = null; coachT = 0; popGate = 0; cardAt = 0;
      if (typeof ruleEl !== 'undefined' && ruleEl && co) { lastRule = ''; ruleEl.className = 'rule'; ruleEl.textContent = coBanner; }
    }
    let dprScale = sessionDprScale, clkRect = null, clkHit = null;
    const WIN_N = 90, winDt = new Float32Array(WIN_N), winJs = new Float32Array(WIN_N);
    let winI = 0, winCount = 0, winDrops = 0, runFrames = 0;
    function resize() {
      const r = el.getBoundingClientRect();
      const nw = Math.round(r.width), nh = Math.round(r.height);
      if (!nw || !nh) return;
      W = nw; H = nh;
      const baseDpr = Math.min(2, root.devicePixelRatio || 1);
      // Floor at 1.5x on HiDPI displays so Retina phones stay crisp even if DPR steps down once
      dpr = Math.max(Math.min(baseDpr, 1.5), +(baseDpr * dprScale).toFixed(2));
      const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      if (diveOn) {
        if (!diveWalls.length) bakeDiveWalls(dpr);
        if (W !== warmedW) { warmedW = W; R.warmThemes && R.warmThemes(diveLayers, W); }
      } else if (W !== warmedW) {
        warmedW = W; R.warmThemes && R.warmThemes([c], W);
      }
      const cb = $('.clock', el);
      if (cb) {
        const cr = cb.getBoundingClientRect();
        if (cr.width > 0) {
          clkRect = { x: cr.left - r.left, y: cr.top - r.top, w: cr.width, h: cr.height };
          clkHit = { l: cr.left, r: cr.right, t: cr.top, b: cr.bottom };
        }
      }
    }
    if (diveOn && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (alive && !s.started) bakeDiveWalls(dpr); }).catch(() => { });
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(el);

    // input: press and hold anywhere (snappy 60ms retry after thorns).
    // Every finger, the mouse and Space are tracked separately and you're holding while ANY of them is down, so tapping
    // Space while the mouse is held (or lifting one of two fingers) never drops the vine. A press that starts and ends
    // between two physics ticks is latched for one tick, so even the quickest tap registers (and starts the run).
    const holds = new Set(); let latched = false;
    function press(id) {
      SFX.unlock(); startPad();
      if (s.dead && deadT > 0.06) { attempts++; attemptsSinceSubmit++; routeArr = []; reset(); fade = 0.5; }
      if (!s.started) SFX.start();
      holds.add(id); hold = true; latched = true;
    }
    function lift(id) { holds.delete(id); hold = holds.size > 0; }
    function liftAll() { holds.clear(); hold = false; }
    const clkTaps = [];
    const down = e => {
      if (clkHit && e.clientY <= clkHit.b && e.clientY >= clkHit.t && e.clientX >= clkHit.l && e.clientX <= clkHit.r) {
        const t0 = performance.now(); clkTaps.push(t0);
        while (clkTaps.length && t0 - clkTaps[0] > 1200) clkTaps.shift();
        if (clkTaps.length >= 5) { clkTaps.length = 0; perfHudOn = !perfHudOn; lastPerfDraw = 0; if (perfEl) perfEl.hidden = !perfHudOn; }
      }
      if (finished || e.target.closest('.rb') || e.target.closest('.vchip') || e.target.closest('.shade') || e.target.closest('.modal')) return; if (e.pointerType === 'mouse' && e.button !== 0) return; try { el.setPointerCapture(e.pointerId); } catch (er) { } press('p' + e.pointerId); if (e.cancelable) e.preventDefault();
    };
    const up = e => {
      if (e && e.pointerId != null) {
        lift('p' + e.pointerId);
        // drop any stray pointer ids if the browser reports no buttons left down (e.g. second mouse button edge case)
        if (e.pointerType === 'mouse' && e.buttons === 0) { for (const k0 of [...holds]) if (k0[0] === 'p') holds.delete(k0); hold = holds.size > 0; }
      } else liftAll();
    };
    const vis = () => { if (document.hidden) { liftAll(); if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } } else wakeRun(); };
    const desk = !!(root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)').matches);
    // Space never steals a key from a text field. On the finish card Space triggers the card's primary action (#go on the
    // tutorial card so desktop players advance into today's course; Retry on regular cards), armed 450ms after it opens
    const typing = e => { const t = e.target; return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')); };
    const kd = e => {
      if (e.code === 'Space') {
        if (typing(e)) return;
        e.preventDefault(); if (e.repeat) return;
        if (finished) {
          const d = el.querySelector('.shade');
          if (d && cardAt && performance.now() - cardAt >= 450 && !el.querySelector('.modal')) {
            const goBtn = tut ? d.querySelector('#go') : null;
            if (goBtn) goBtn.click();
            else { SFX.tap(); again(d); }
          }
          return;
        }
        if (!el.querySelector('.modal')) press('key');
      }
      if (e.code === 'KeyR' && !e.repeat && !typing(e) && !el.querySelector('.modal')) restart();
    };
    const ku = e => { if (e.code === 'Space') { if (typing(e)) return; e.preventDefault(); lift('key'); } };
    el.addEventListener('pointerdown', down); el.addEventListener('lostpointercapture', up); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', liftAll); document.addEventListener('visibilitychange', vis);
    el.addEventListener('contextmenu', e => e.preventDefault());
    function restart() { if (finished) { const d = el.querySelector('.shade'); if (d) again(d); return; } flushPartialDive(); if (s.started) { attempts++; attemptsSinceSubmit++; } reset(); }
    $('#rs', el).onclick = e => { e.stopPropagation(); e.currentTarget.blur(); SFX.tap(); restart(); };
    $('#x', el).onclick = e => { e.stopPropagation(); SFX.tap(); A.pop(); };
    el.querySelectorAll('.rb').forEach(b => b.addEventListener('mousedown', e => e.preventDefault())); // clicking a HUD button doesn't take keyboard focus
    const ghBtn = $('#gh', el), ghPaint = () => ghBtn && ghBtn.classList.toggle('off', !ghostsOn); ghPaint();
    if (ghBtn) ghBtn.onclick = e => { e.stopPropagation(); e.currentTarget.blur(); SFX.tap(); ghostsOn = !ghostsOn; A.GHOSTS.set(ghostsOn); ghPaint(); A.toast(ghostsOn ? `${I('ghost')} Ghost runners on` : `${I('ghost')} Ghost runners off · their marks stay on the top line`, '', 1800); };

    const splitEl = $('#split', el), hintEl = $('#hint', el), perfEl = $('#perf', el), vchipEl = $('#vchip', el);
    if (vchipEl) vchipEl.onclick = () => { SFX.tap(); openVineSheet(); };
    if (perfEl) perfEl.hidden = !perfHudOn;
    let lastPerfDraw = 0;
    let lastFlow = -1, lastHint = '';
    // Trackmania-style split pill: lightweight GPU-promoted DOM pill (fires only 3x/run; avoids extra CoreText font-switches on canvas)
    function setSplit(d) { if (!splitEl) return; if (d == null) { splitEl.className = 'split'; return; } splitEl.innerHTML = `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(2)}${refName ? ` <small>${esc(refName)}</small>` : ''}`; splitEl.className = 'split on ' + (d < 0 ? 'ahead' : 'behind'); clearTimeout(setSplit.t); setSplit.t = setTimeout(() => splitEl.className = 'split', 1500); }
    function setBanner(html, cls, ms) { if (!splitEl) return; splitEl.innerHTML = html; splitEl.className = 'split on ' + (cls || 'ahead'); clearTimeout(setSplit.t); setSplit.t = setTimeout(() => splitEl.className = 'split', ms || 1900); }
    function hint(text) { const t = text || ''; if (lastHint === t) return; lastHint = t; hintEl.innerHTML = t; hintEl.classList.toggle('on', !!t); }
    const ruleEl = $('#rule', el); let lastRule = '';
    const ruleStats = { hooks: 0, bounces: 0, perfects: 0, whips: 0, acorns: 0, skips: 0 };
    function hud() {
      // Live clock & flow pips are drawn on <canvas> in drawClockHud() so active gameplay performs ZERO per-frame DOM mutations!
      // The vine chip only flips on state changes (idle after a fall), never in flight.
      if (vchipEl) { const want = chipWant && !s.started && !finished && deadT === 0 && !vineSheetOpen; if (want !== chipOn) { chipOn = want; vchipEl.hidden = !want; } }
      if (ruleEl && co && co.rule && s.started) {
        ruleStats.hooks = s.nHooks; ruleStats.bounces = s.nBounce; ruleStats.perfects = s.perfects;
        ruleStats.whips = s.nWhip; ruleStats.acorns = s.acorns; ruleStats.skips = s.nSkip;
        const L = B.ruleLive(co.rule, ruleStats);
        const txt = `⚔ ${L.state === 'broken' ? '✗ ' : L.state === 'ok' ? '✓ ' : ''}${L.text} · beat ${co.t.toFixed(2)}s`;
        if (txt !== lastRule) { lastRule = txt; ruleEl.textContent = txt; ruleEl.className = 'rule ' + L.state; }
      }
      if (s.flow !== lastFlow) {
        lastFlow = s.flow; SFX.setFlow && SFX.setFlow(s.flow);
      }
      if (coachT > 0 && !finished && !s.dead) hint(coachMsg);
      else if (!s.started && !finished && deadT === 0) {
        if (tut) hint(desk ? '<b>Hold</b> mouse or Space to grab the vine' : '<b>Hold</b> anywhere to grab the vine');
        else hint(attempts === 1 && !(myRun && myRun.best) ? (desk ? '<b>Hold</b> mouse or Space to swing · let go to fly' : '<b>Hold</b> to swing · let go to fly') : '');
      } else if (tut && !finished) {
        // simplified 10-second tutorial: teach ONLY hold -> swing up -> let go on gold
        if (s.hook >= 0) hint(V.grade(s.vx, s.vy) === 2 ? '<b>Let go!</b>' : 'Keep holding… let go on the <b>gold</b> stretch');
        else if (tutStep > 0) hint('<b>Hold</b> again for the next pod');
        else hint('');
      } else if (live && !finished && !s.dead) {
        // first-encounter contextual 1-line hints on real courses (zero-alloc loops, shown once per mechanic)
        const tips = B.S.seenTips || {};
        let nearKnot = null;
        if (!tips.knot) { for (let i = 0; i < C.knots.length; i++) { const k0 = C.knots[i]; if (k0.x > s.x - 40 && k0.x < s.x + 320) { nearKnot = k0; break; } } }
        let nearMush = null;
        if (!tips.mush) { for (let i = 0; i < C.mush.length; i++) { const m0 = C.mush[i]; if (m0.x > s.x - 40 && m0.x < s.x + 360) { nearMush = m0; break; } } }
        const nearFork = !tips.fork && C.fork && s.x > C.fork.x - 760 && s.x < C.fork.x - 60;
        const onTwig = !tips.twig && s.hook >= 0 && C.hooks[s.hook] && C.hooks[s.hook].tw != null;
        let nearTv = null;
        if (vineLive && !tips.tv && (!diveOn || layerIdx === 0)) { for (let i = 0; i < tvList.length; i++) { const q = tvList[i]; if (q.x > s.x - 40 && q.x < s.x + 460) { nearTv = q; break; } } }
        if (s.t < skipTipUntil) hint('<b>Sky skip!</b> Fewer grabs, faster line');
        else if (onTwig) { hint('<b>Twig!</b> Let go quick before it snaps'); B.markTip('twig'); }
        else if (nearKnot) { hint('Keep holding: the vine <b>wraps the knot</b> to whip'); if (s.x > nearKnot.x) B.markTip('knot'); }
        else if (nearMush) { hint('<b>Hold mid-air</b> to curl onto mushrooms for a super bounce'); if (s.x > nearMush.x) B.markTip('mush'); }
        else if (nearFork) { hint(`Fork ahead: <b>${esc(C.fork.hi)}</b> is faster · ${esc(C.fork.lo)} is safer`); if (s.x > C.fork.x - 120) B.markTip('fork'); }
        else if (nearTv) { hint('<b>Orange vines</b> are redditors\' comments · fall into one and it <b>catches you</b>'); if (s.x > nearTv.x) B.markTip('tv'); }
        else hint('');
      } else hint('');
    }

    function onFinish() {
      finished = true; liftAll();
      const winLog = log.slice(), finT = s.t, Cfin = C;
      const res = { done: true, t: finT, plan: null, log: winLog, acornMask: s.acorns, fork: s.fork || 0, tries: attemptsSinceSubmit, perfects: s.perfects, skips: s.nSkip, stats: { hooks: s.nHooks, bounces: s.nBounce, perfects: s.perfects, whips: s.nWhip, acorns: s.acorns, skips: s.nSkip }, tvg: s.tvg || [], tv: playedTv() };
      // Defer planFromLog + single combined runLog (used for BOTH verification and swarm) off the active finish frame!
      if (!opts.practice) {
        setTimeout(() => {
          if (!alive) return;
          res.plan = V.planFromLog(Cfin, winLog);
          const w = V.runLog(Cfin, winLog, { path: true });
          if (w && (!w.done || Math.abs(w.t - finT) > 1e-6)) console.warn('replay mismatch', w.t, finT);
          startSwarm(winLog, w);
        }, 80);
      }
      setTimeout(() => {
        if (!alive) return;
        if (!opts.practice && !res.plan) res.plan = V.planFromLog(Cfin, winLog);
        (opts.practice ? practiceCard : test ? testCard : tut ? tutCard : playCard)(res);
        if (learning0 && !opts.practice && A.GHOSTS.pref == null) setTimeout(() => alive && A.toast(`${I('ghost')} First finish! Rival ghost is on now. Switch it off any time with the ghost button.`, '', 4200), 1200);
      }, 820);
    }

    function onDiveFinish(cracked0) {
      finished = true; liftAll();
      const leg0 = diveLegStats[0];
      const res0 = leg0 ? {
        done: true, t: leg0.t, plan: V.planFromLog(diveCompiled[0], leg0.log), log: leg0.log,
        acornMask: leg0.acorns || 0, fork: leg0.fork || 0, tries: attemptsSinceSubmit,
        perfects: leg0.perfects || 0, skips: leg0.skips || 0, stats: leg0.stats, tvg: leg0.tvg || [], tv: playedTv(),
      } : null;
      const depth = diveBedrock ? diveLayers.length : layerIdx;
      const snap = {
        legs: diveLegs.slice(), stats: diveLegStats.slice(), depth, bedrock: diveBedrock,
        cleanCount: diveClean, totalT: Math.round(diveTotalT * 1000) / 1000,
        cracked: !!cracked0, res0,
      };
      const delay = depth > 0 && leg0 && diveLegStats[diveLegStats.length - 1].dead ? 460 : 720;
      setTimeout(() => {
        if (!alive) return;
        diveCard(snap);
        if (learning0 && A.GHOSTS.pref == null) setTimeout(() => alive && A.toast(`${I('ghost')} First finish! Rival ghost is on now. Switch it off any time with the ghost button.`, '', 4200), 1200);
      }, delay);
    }

    // ---------- the swarm: every attempt you made, replayed at once (Super Meat Boy style) ----------
    function startSwarm(win, preWin) {
      const all = tries.slice(-18), w = preWin || V.runLog(C, win, { path: true });
      let maxT = w.t; for (let i = 0; i < all.length; i++) if (all[i].t > maxT) maxT = all[i].t;
      swarm = { runs: all, win: w, t0: performance.now() + 820, dur: maxT + 0.6, snapped: false };
    }
    function drawSwarm(now, v) {
      const t = Math.max(0, (now - swarm.t0) / 1000);
      for (const r of swarm.runs) {
        const q = R.pathAt(r.path, t);
        if (q.end) { if (!r.done) { const a = Math.min(1, (t * 30 - r.path.length / 3) / 6); ctx.globalAlpha = 0.75 * Math.max(0, a); ctx.strokeStyle = '#c8452f'; ctx.lineWidth = 3; const X = v.X(q.x), Y = v.Y(q.y), z = 7; ctx.beginPath(); ctx.moveTo(X - z, Y - z); ctx.lineTo(X + z, Y + z); ctx.moveTo(X + z, Y - z); ctx.lineTo(X - z, Y + z); ctx.stroke(); ctx.globalAlpha = 1; } continue; }
        const rh = r.hooks || C.hooks; if (q.hk >= 0 && rh[q.hk]) { const hkR = rh[q.hk]; R.vine(ctx, v, hkR.x, V.hookPosY(hkR, t), q.x, q.y, 0.3, '#ffffff'); }
        R.hedgehog(ctx, v, q.x, q.y, q.x / V.R, 0.85, 0.45, { tint: th.night ? '#cbb7a0' : null });
      }
      const w = R.pathAt(swarm.win.path, t);
      const wh = swarm.win.hooks || C.hooks; if (w.hk >= 0 && wh[w.hk]) { const hkW = wh[w.hk]; R.vine(ctx, v, hkW.x, V.hookPosY(hkW, t), w.x, w.y, 1); }
      R.hedgehog(ctx, v, w.x, w.y, w.x / V.R, 1, 1, { hat: B.S.me.hat });
    }

    // ---------- finish cards ----------
    // cardAt: when the card appeared (Space-to-retry arms 450ms later)
    function shade(html) { el.classList.add('fin-open'); const d = h(`<div class="shade"><div class="sheet fin">${html}</div></div>`); el.appendChild(d); cardAt = performance.now(); return d; }
    function again(d) { d.remove(); el.classList.remove('fin-open'); finished = false; attempts++; attemptsSinceSubmit = 1; reset(); }
    function playCard(res) {
      const out = B.submitRun(c, res); attemptsSinceSubmit = 0;
      if (B.H && B.H.journey) B.H.journey.end(true, true, Math.round(10000 / Math.max(0.5, res.t)));
      const r = B.S.runs[c.id], ahead = B.rivalFor(c, r.best);
      const m = B.medalFor(c, res.t);
      const beat = B.beatableCallout(c, res, co);
      if (m === 3 || (beat && beat.won && co)) SFX.gold(); else SFX.finish();
      const delta = out.prev ? res.t - out.prev : null;
      const next = B.list('hot').find(x => x.id !== c.id && !(B.S.runs[x.id] && B.S.runs[x.id].best));
      const wonCallout = !!(co && beat && beat.won);
      const callTarget = beat && beat.won ? beat.target : null;
      const callDiff = callTarget ? Math.max(0.01, callTarget.t - res.t).toFixed(2) : '';
      // where this run lands in today's REAL thread: crown, rivalry round (same helper the server formats the comment with)
      const duelT = callTarget || co || null;
      const meta = B.canCallout(c) || co ? B.duelMeta(c, res.t, callTarget) : null;
      const dethrone = meta && meta.dethroned;
      const own = out.own || null;
      const headline = wonCallout ? (dethrone && dethrone.n === co.by ? `Dethroned u/${co.by} by ${callDiff}s!` : `You beat u/${co.by} by ${callDiff}s!`) : own && own.took ? (own.from ? 'You took the post!' : 'The post is yours') : out.overtook ? `Passed ${B.who(out.overtook)}!` : out.beatBuilder ? 'You beat the builder' : out.newBest && out.prev ? 'New best' : MEDAL_NAME[m];
      const fk = B.forkStats(c);
      const fkNote = fk && res.fork ? (res.fork === 1 ? fk.hiLabel : fk.loLabel) : '';
      const near = finishNearMiss(c, res, m, out, co, beat, ahead, r);
      const subBits = [
        m < 3 ? `Gold under ${fmt(c.builderT)}` : '',
        fkNote,
        B.rankText(c),
      ].filter(Boolean).join(' · ');

      // ONE chase line, strict priority (never repeats the headline): won duel > rule broken > near miss > the ghost or
      // rival you're short of > fastest on course. A near miss also relabels Retry "One more" (same plain button).
      const duelLine = wonCallout ? (duelBits(meta, co) || duelLeft(c, res)) : !co && callTarget ? duelBits(meta, callTarget) : '';
      let chaseHtml = '';
      if (duelLine) chaseHtml = duelLine;
      else if (co && beat && !beat.okRule) chaseHtml = `<div class="fin-chase">${I('skull')}<span>Rule broken: <b>${esc(B.ruleText(co.rule))}</b>. Try again.</span></div>`;
      else if (near) chaseHtml = `<div class="fin-chase fin-near">${I('target')}<span><b>${esc(near.gap)}</b> ${esc(near.what)}</span>${desk ? '<small>Space</small>' : ''}</div>`;
      else if (co && beat) chaseHtml = `<div class="fin-chase">${I('target')}<span><b>${Math.max(0.01, res.t - co.t).toFixed(2)}s</b> short of <b>u/${esc(co.by)}</b></span></div>`;
      else if (out.overtook) chaseHtml = `<div class="fin-rival won"><div class="tx">${I('crown')} Passed <b>${esc(B.who(out.overtook))}</b> by <b>${out.overtook.by < 0.01 ? 'a hair' : out.overtook.by.toFixed(2) + 's'}</b>${ahead ? ` · next: <b>${esc(B.who(ahead))}</b>` : ''}</div>${ahead ? `<button class="rb2" id="race-rv">Race</button>` : ''}</div>`;
      else if (ahead) chaseHtml = `<div class="fin-rival"><div class="tx">${I('target')} <b>${(r.best - ahead.t) < 0.01 ? 'A hair' : (r.best - ahead.t).toFixed(2) + 's'}</b> behind <b>${esc(B.who(ahead))}</b></div><button class="rb2" id="race-rv">Race</button></div>`;
      else if (!own || !(own.took || own.kept)) chaseHtml = `<div class="fin-chase">${I('crown')} Fastest on this course</div>`;

      // ONE gold button on the card: the Call-out (daily Course of the Day only, keeps today's thread focused)
      const canCallout = B.canCallout(c);
      const calloutHtml = canCallout ? `<div class="fin-callout">
        <button class="btn gold${callTarget ? ' hot' : ''}" id="b-co">${callTarget ? `${dethrone ? '👑' : '⚔'} Reply with your ghost` : `${I('comment')} Post ghost to today's thread`}</button>
        <div class="co-sub">${callTarget ? `Lands under u/${esc(callTarget.by)}'s comment · −${callDiff}s${meta && meta.rally >= 2 ? ` · round ${meta.rally}` : ''}` : meta && meta.first ? `Be the first ghost in today's thread` : `Drop your verified run in today's thread for redditors to race`}</div>
      </div>` : (B.HOSTED && !B.LOGGED_IN && c.id === B.dailyId() ? `<div class="fin-callout"><div class="co-sub">Log in on Reddit to drop your verified ghost in today's thread.</div></div>` : '');

      const d = shade(`<div class="fin-head">${medal(m, true)}<div><div class="fin-k">${esc(headline)}</div><div class="fin-sub">${esc(subBits)}</div></div></div>
        <div class="fin-time">${res.t.toFixed(2)}<small>s</small>${delta != null ? `<span class="fin-d ${delta < 0 ? 'good' : ''}">${delta < 0 ? '−' + Math.abs(delta).toFixed(2) : 'best ' + r.best.toFixed(2)}</span>` : ''}</div>
        <div class="fin-stats"><span>${res.tries} ${res.tries === 1 ? 'try' : 'tries'}</span><span>${res.perfects} perfect</span>${res.skips ? `<span>${res.skips} ${res.skips === 1 ? 'skip' : 'skips'}</span>` : ''}${C.acorns.length ? `<span>${V.bits(res.acornMask)}/${C.acorns.length} acorns</span>` : ''}</div>
        ${ownLineHtml(own)}
        ${vineLineHtml(c, res)}
        ${chaseHtml}
        ${duelT && duelT.log ? duelHtml(res, duelT) : stripHtml(res.log)}
        ${calloutHtml}
        <div class="fin-btns"><button class="btn" id="ag">${I('restart')} ${near ? 'One more' : 'Retry'}</button>${c.relay ? `<button class="btn alt" id="ext-rl">${I('plus')} Add Part ${c.relay.part + 1}</button>` : next ? `<button class="btn alt" id="nx">Next ${I('next')}</button>` : ''}</div>
        <div class="fin-links"><button id="lb">${I('people')} Board</button><button id="cp">${I('copy')} Share</button></div>`);

      ownCard = own ? d : null; ownPred = own; if (own) d.dataset.cid = c.id;
      if (own && own.took) { buzz && buzz([12, 40, 18]); }
      if (out.newHat) A.toastWhenClear(`${I('sparkle')} New hat unlocked — check You`, 'lv', 3000);
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      if ($('#race-rv', d) && ahead) $('#race-rv', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => open(c, { mode: 'play', rival: ahead.n }), 180); };
      if ($('#ext-rl', d)) $('#ext-rl', d).onclick = () => { SFX.tap(); A.pop(); const dr = B.extendRelay(c); if (dr) setTimeout(() => A.openEditor(dr), 180); else A.toast('This relay has reached its max length'); };
      if (next && $('#nx', d)) $('#nx', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => open(next, { mode: 'play' }), 200); };
      $('#lb', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => A.openCourse(c, { focus: 'board' }), 200); };
      if ($('#b-co', d)) $('#b-co', d).onclick = () => { SFX.tap(); calloutSheet(c, C, res, callTarget, $('#b-co', d)); };
      $('#cp', d).onclick = () => {
        const txt = shareText(c, C, r);
        const sharePayload = postedCoId ? { c: c.id, co: postedCoId } : { c: c.id };
        if (B.H && B.H.share) { B.H.share({ title: `Beat my ${fmt(r.best)} on ${c.title}`, text: txt, data: JSON.stringify(sharePayload) }).catch(() => { }); return; }
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => A.toast(`${I('check')} Copied!`)).catch(() => A.toast('Copy failed'));
      };
    }

    // ---------- THE DIVE: Stacked Torn-Card Receipt & Momentum Meter (0 dev-speak, sticky bottom SWING AGAIN) ----------
    function diveCard(snap) {
      attemptsSinceSubmit = 0;
      const leg0 = snap.stats[0];
      const { runOut } = B.submitDive(snap.legs, snap.res0, r2 => {
        if (!alive || !r2) return;
        if (typeof r2.cracks === 'number' && r2.cracks !== diveCracks) {
          diveCracks = r2.cracks;
          if (!s.started || finished) bakeDiveWalls(dpr);
          else wallDirty = true;
        }
        // Refresh Visit Post button if server resolved a real archive post link
        if (r2.deepestPost && (r2.deepestPost.postId || r2.deepestPost.url) && dEl && dEl.isConnected) {
          const vp = $('#dv-visit', dEl);
          if (vp) { vp.hidden = false; vp.dataset.pid = r2.deepestPost.postId || ''; vp.dataset.url = r2.deepestPost.url || ''; }
        }
      });
      if (B.H && B.H.journey) B.H.journey.end(true, true, Math.round(snap.depth * 2500 + 10000 / Math.max(0.5, snap.totalT)));
      const m0 = leg0 ? B.medalFor(diveRaw[0], leg0.t) : 1;
      if (snap.bedrock || snap.depth >= 2 || m0 === 3) SFX.gold(); else SFX.finish();

      // Update local crack wall right away ONLY offline (on Reddit, trust authoritative r2.cracks so client & server never drift!)
      const nextCracksPreview = snap.depth === 0 && snap.cracked ? Math.min(2, diveCracks + 1) : diveCracks;
      if (!B.HOSTED && snap.depth === 0 && snap.cracked) {
        diveCracks = nextCracksPreview;
        bakeDiveWalls(dpr);
      }
      const nextDate = diveSpine[1] ? diveSpine[1].dateStr : 'yesterday';
      const deepestOffset = Math.min(snap.depth, diveSpine.length - 1);
      const deepestSp = diveSpine[deepestOffset] || diveSpine[0];
      const allClean = snap.depth >= 1 && snap.cleanCount >= Math.min(snap.depth, diveSpine.length - 1);

      let bodyHtml = '';
      if (snap.depth === 0) {
        const need = Math.max(1, leg0.need || leg0.baseWv || 1200);
        const pctPow = Math.max(24, Math.min(96, Math.round(100 * (leg0.impact || 0) / need)));
        const crackTxt = nextCracksPreview >= 2
          ? `CRACK 2/2 · Wall fractured — <b>any finish shatters into ${esc(nextDate)} next!</b>`
          : `CRACK 1/2 · <b>One faster swing shatters into ${esc(nextDate)}!</b>`;
        bodyHtml = `<div class="fin-head">${medal(m0, true)}<div><div class="fin-k">Today Cleared</div><div class="fin-sub">${esc(diveRaw[0].title)} · ${esc(diveSpine[0].dateStr)}</div></div></div>
          <div class="fin-time">${leg0.t.toFixed(2)}<small>s</small></div>
          <div class="dive-meter">
            <div class="dm-top"><span>Wall impact</span><b>${pctPow}% power</b></div>
            <div class="dm-bar"><i style="width:${pctPow}%"></i><span class="dm-notch" title="Shatter threshold"></span></div>
            <div class="dm-sub">💥 ${crackTxt}</div>
          </div>`;
      } else {
        const headIcon = snap.bedrock ? '🪨' : '💥';
        const headTitle = snap.bedrock ? 'Bedrock Cleared!' : `${snap.depth}-Post Dive!`;
        const subLine = `${allClean ? '⚡ Clean Breach · ' : ''}${snap.depth >= 3 ? 'Deepest archive reached' : `Broke into ${deepestSp.dateStr}'s post`}`;
        const cards = snap.stats.map((lg, idx) => {
          const isLast = idx === snap.stats.length - 1;
          const badge = lg.dead ? '💀' : (snap.bedrock && isLast) ? '🪨🏆' : lg.breached ? (lg.clean ? '💥⚡' : '💥') : '🧱';
          const cls = lg.dead ? 'torn dead' : (snap.bedrock && isLast) ? 'torn bedrock' : lg.breached ? 'torn breached' : 'torn held';
          const heldPct = !lg.dead && !lg.breached && lg.need ? ` · ${Math.min(98, Math.round(100 * (lg.impact || 0) / lg.need))}%` : '';
          return `<div class="${cls}"><span class="td-date">${esc(lg.dateStr)}</span><span class="td-title">${esc(lg.title)}</span><span class="td-t">${lg.dead ? 'fell' : lg.t.toFixed(2) + 's' + heldPct}</span><span class="td-ic">${badge}</span></div>`;
        }).join('');
        bodyHtml = `<div class="fin-head"><span class="medal big pop dive-em">${headIcon}</span><div><div class="fin-k">${esc(headTitle)}</div><div class="fin-sub">${esc(subLine)}</div></div></div>
          <div class="fin-time">${snap.totalT.toFixed(2)}<small>s</small><span class="fin-d good">Depth ${snap.depth}</span></div>
          <div class="torn-stack">${cards}</div>`;
      }

      const br = snap.depth >= 1 && diveSpine[1] && Array.isArray(diveSpine[1].bridge) ? diveSpine[1].bridge.filter(b => b && b.by) : [];
      bodyHtml += ownLineHtml(runOut && runOut.own);
      bodyHtml += vineLineHtml(diveRaw[0], snap.res0);
      if (br.length) bodyHtml += `<div class="fin-vine bridge"><span class="fv-ic">🌉</span><span class="fv-tx">${esc(diveSpine[1].dateStr)}'s vines: ${br.slice(0, 3).map(b => `<b>u/${esc(String(b.by))}</b>`).join(' · ')}</span></div>`;
      const canCallout0 = snap.res0 && B.canCallout(diveRaw[0]);
      const canArrival = snap.depth >= 1 && B.canCallout(diveRaw[0]);
      const hasArchivePost = !!(deepestSp && (deepestSp.postId || deepestSp.url));
      const dEl = shade(`${bodyHtml}
        <div class="dive-social">
          ${canArrival ? `<button class="btn gold sm" id="dv-cmt" style="width:100%">💬 Drop arrival comment in ${esc(deepestSp.dateStr)}'s post</button>` : ''}
          ${canCallout0 ? `<button class="btn ${canArrival ? 'alt' : 'gold'} sm" id="b-co0" style="width:100%">${I('comment')} Post today's ghost to thread</button>` : (B.HOSTED && !B.LOGGED_IN ? `<div class="tiny" style="text-align:center">Log in on Reddit to drop arrival comments &amp; ghosts.</div>` : '')}
          <div class="fin-links">
            ${snap.depth >= 1 ? `<button id="dv-visit" data-pid="${esc(deepestSp.postId || '')}" data-url="${esc(deepestSp.url || '')}" ${hasArchivePost ? '' : 'hidden'}>⬇ Visit ${esc(deepestSp.dateStr)}'s post</button>` : ''}
            <button id="lb">${I('people')} Board</button>
            <button id="cp">${I('copy')} Share</button>
          </div>
        </div>
        <div class="fin-btns dive-primary"><button class="btn dive-again" id="ag">${I('restart')} Swing Again</button></div>`);

      if (runOut && runOut.own && (runOut.own.took || runOut.own.improved)) rebakeWalls();
      if (runOut && runOut.own) { ownCard = dEl; ownPred = runOut.own; dEl.dataset.cid = diveRaw[0].id; dEl.classList.add('dive'); }
      const openedAt = performance.now();
      const guarded = fn => e => { if (performance.now() - openedAt < 300) return; fn(e); };
      if (runOut && runOut.newHat) A.toastWhenClear(`${I('sparkle')} New hat unlocked — check You`, 'lv', 3000);
      $('#ag', dEl).onclick = guarded(() => { SFX.tap(); again(dEl); });
      $('#lb', dEl).onclick = guarded(() => { SFX.tap(); A.pop(); setTimeout(() => A.openCourse(diveRaw[0], { focus: 'board' }), 180); });
      if ($('#b-co0', dEl) && snap.res0) $('#b-co0', dEl).onclick = guarded(() => { SFX.tap(); calloutSheet(diveRaw[0], diveCompiled[0], snap.res0, null, $('#b-co0', dEl)); });
      if ($('#dv-visit', dEl)) $('#dv-visit', dEl).onclick = guarded(e => {
        const b = e.currentTarget;
        SFX.tap();
        if (!B.openPost(b.dataset.pid, b.dataset.url)) A.toast(`Archive post ${deepestSp.dateStr} isn't published on Reddit yet`);
      });
      if ($('#dv-cmt', dEl)) $('#dv-cmt', dEl).onclick = guarded(e => {
        const b = e.currentTarget;
        SFX.tap(); b.disabled = true; b.textContent = 'Posting…';
        B.postDiveComment(r2 => {
          if (r2 && r2.ok) {
            SFX.place();
            b.textContent = `✓ Dropped in ${r2.targetDate || deepestSp.dateStr}'s thread`;
            b.style.opacity = 0.6;
            if (B.H && B.H.journey) B.H.journey.interact('dive_comment');
            A.toast(`💬 Arrival comment posted in ${esc(r2.targetDate || deepestSp.dateStr)}'s thread!`, 'lv', 3000);
          } else {
            b.disabled = false; b.textContent = `💬 Retry arrival comment`;
            A.toast(esc((r2 && r2.error) || 'Could not post comment'), '', 2600);
          }
        });
      });
      $('#cp', dEl).onclick = guarded(() => {
        const chain = snap.stats.map(x => `${x.dateStr}${x.breached ? '💥' : x.dead ? '💀' : '🧱'}`).join(' → ');
        const txt = snap.depth >= 1
          ? `Vineswing · The Dive (${diveSpine[0].dateStr})\n${snap.bedrock ? '🪨 BEDROCK' : `💥 ${snap.depth}-Post Dive`} · ${snap.totalT.toFixed(2)}s${allClean ? ' · ⚡ Clean' : ''}\n${chain}`
          : `Vineswing · ${diveRaw[0].title} (${diveSpine[0].dateStr})\n🌿 ${leg0.t.toFixed(2)}s · Cracked the wall (${nextCracksPreview}/2)`;
        if (B.H && B.H.share) { B.H.share({ title: snap.depth >= 1 ? `I dove ${snap.depth} posts deep on Vineswing!` : `Beat my ${leg0.t.toFixed(2)}s on Vineswing`, text: txt, data: JSON.stringify({ c: diveRaw[0].id }) }).catch(() => { }); return; }
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => A.toast(`${I('check')} Copied!`)).catch(() => A.toast('Copy failed'));
      });
    }

    // head-to-head: your swings vs theirs, square by square (both straight from verified input logs). Each row is capped
    // at 12 symbols + "…" so it stays on one line on a 390px phone
    function duelHtml(res, tg) {
      const mine = V.runStrip(C, res.log), theirs = V.runStrip(B.cct(c0, tg.tv), tg.log), won = Math.round(res.t * 100) < Math.round(tg.t * 100);
      const row = (who, keys, t, me, win) => `<div class="dr${me ? ' me' : ''}${win ? ' win' : ''}"><b>${who}</b><span class="ds">${SOC.stripRow(keys, 12)}</span><span class="dt">${t.toFixed(2)}</span></div>`;
      return `<div class="duel" title="Green: perfect release · yellow: good · white: loose · 💨 sky skip">${row('You', mine, res.t, true, won)}${row('u/' + esc(tg.by), theirs, tg.t, false, !won)}</div>`;
    }
    function duelBits(meta, tg) {
      if (!meta || !tg) return '';
      const d = meta.dethroned, bits = [];
      if (d && d.n !== tg.by) bits.push(`👑 And you take #1 from <b>u/${esc(d.n)}</b>`);
      else if (d) bits.push(`👑 <b>New #1</b> in today's thread`);
      if (meta.rally >= 2) bits.push(`🔁 Round <b>${meta.rally}</b> of your rivalry`);
      return bits.length ? `<div class="fin-chase duel-note">${bits.join(' · ')}</div>` : '';
    }
    // a won duel with no crown or rally at stake: how many ghosts in today's thread are still faster (real entries only)
    function duelLeft(c, res) {
      const left = B.thread(c).entries.filter(e => e.by !== B.S.me.name && Math.round(e.t * 100) < Math.round(res.t * 100)).length;
      return `<div class="fin-chase duel-note">⚔ Duel won${left ? ` · <b>${left}</b> ${left === 1 ? 'ghost is' : 'ghosts are'} still faster today` : ''}</div>`;
    }
    // Near miss: a finish within a whisker of the next thing worth having gets named on the card, biggest stake first
    // (the Call-out you're racing, Gold, the rival right above you, your own best), so the retry is one tap away.
    function finishNearMiss(c, res, m, out, co, beat, ahead, r) {
      const nm = V.nearMiss([
        co && beat && !beat.won && beat.okRule ? { k: 'callout', t: co.t, mine: res.t, tie: true, who: 'u/' + co.by } : null,
        m < 3 && c.builderT ? { k: 'gold', t: c.builderT, mine: res.t } : null,
        !co && ahead && r && !out.overtook ? { k: 'rival', t: ahead.t, mine: r.best, tie: true, who: B.who(ahead) } : null,
        out.prev != null && !out.newBest ? { k: 'best', t: out.prev, mine: res.t } : null,
      ], 0.35);
      if (!nm) return null;
      const gap = nm.d > 0 ? nm.d.toFixed(2) + 's' : 'A hair';
      return { gap, what: nm.k === 'gold' ? 'off Gold' : nm.k === 'best' ? 'off your best' : `behind ${nm.who}` };
    }

    function calloutPreview(c, C, res, target, rule) {
      const m = B.medalFor(c, res.t), medalE = ['', '🌿', '🥈', '🥇'][m] || '🌿';
      const fk = B.forkStats(c);
      const lbl = fk && res.fork ? (res.fork === 1 ? fk.hiLabel : fk.loLabel) : '';
      const route = lbl ? (fk.total >= 2 ? `${lbl} (${res.fork === 1 ? fk.hiPct : fk.loPct}%)` : lbl) : '';
      const effRule = target && target.rule ? target.rule : rule;
      return SOC.calloutText({
        t: Math.round(res.t * 1000) / 1000, title: c.title, medal: medalE, me: B.S.me.name, meta: B.duelMeta(c, res.t, target), now: Date.now(),
        target: target ? { by: target.by, t: target.t } : null, mine: V.runStrip(C, res.log), theirs: target && target.log ? V.runStrip(B.cct(c0, target.tv), target.log) : null,
        route, acorns: C.acorns.length ? { got: V.bits(res.acornMask || 0), total: C.acorns.length } : null, perfects: res.perfects || 0,
        rule: effRule ? B.ruleText(effRule) : '',
      });
    }

    // ---------- Thread Vines UI ----------
    // in flight: one banner when a community vine catches you (an occasional event, like a split; never per frame)
    function vineCaught(hk1) {
      const m = tvList.find(q => String(q.id) === hk1.vid);
      setBanner(`🌿 Caught by ${m && m.by ? `<b>u/${esc(String(m.by).length > 15 ? String(m.by).slice(0, 14) + '…' : String(m.by))}</b>'s` : 'a community'} vine`, 'vine', 1800);
      buzz(10); SFX.place && SFX.place();
      for (let i = 0; i < 10; i++) parts.push({ x: hk1.x, y: hk1.y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, t: 0, d: 0.5, col: i % 2 ? '#ff5a1f' : '#ffb08a', r: 2.5, leaf: true });
    }
    // finish cards: a Pure clear (vines hung, none touched) or the vine that saved you. One line, never wraps.
    function vineLineHtml(cc0, res) {
      if (!vineLive || !cc0 || cc0.id !== c0.id || !res) return '';
      const hanging = Array.isArray(res.tv) ? res.tv : []; if (!hanging.length) return '';
      const used = hanging.filter(q => (res.tvg || []).indexOf(String(q.id)) >= 0);
      if (used.length) return `<div class="fin-vine saved"><span class="fv-ic">🌿</span><span class="fv-tx">Saved by <b>u/${esc(String(used[0].by || 'someone'))}</b>'s vine${used.length > 1 ? ` +${used.length - 1}` : ''}</span></div>`;
      return `<div class="fin-vine pure"><span class="fv-ic">🌅</span><span class="fv-tx"><b>Pure</b> · no community vine touched</span></div>`;
    }
    // 👑 the post's owner on the finish card: you took it, kept it, or their wall held (and you're now one of its defenses)
    function ownLineHtml(own) {
      if (!own) return '';
      const P = B.postLabel(), u = n => `<b>u/${esc(String(n))}</b>`, sh = n => `🛡 ${n}`;
      const by = g => g < 0.0005 ? 'a tie' : g < 0.01 ? 'a hair' : fmt(g); // never "0.00s
      let cls = 'kept', ic = '👑', tx = '', sub = '';
      if (own.took && own.from) { cls = 'took'; tx = `You took ${P} from ${u(own.from)}`; sub = own.broke ? `Ended a ${sh(own.broke)} reign by ${by(own.fromT - own.t)}` : `Beat their ${fmt(own.fromT)} by ${by(own.fromT - own.t)}`; }
      else if (own.took) { cls = 'took'; tx = `<b>${esc(B.postLabel(true))} is yours</b>`; sub = 'Everyone who runs it slower counts as a 🛡 defense'; }
      else if (own.improved) tx = `Still yours · tightened to <b>${fmt(own.t)}</b>`;
      else if (own.kept) tx = `Still yours · your <b>${fmt(own.t)}</b> stands`;
      else if (own.guest) { cls = 'held'; tx = `${u(own.by)} owns ${P}`; sub = 'Log in on Reddit to take it'; }
      else if (own.held) {
        cls = 'held'; ic = '🧱';
        tx = `${u(own.by)}'s post held${own.gap == null ? '' : own.gap < 0.0005 ? ' · <b>tied</b> · ties go to the owner' : ` · <b>${by(own.gap)}</b> short`}`;
        sub = own.guess ? `Beat ${fmt(own.t)} to take it` : `You're defense 🛡 #${own.defenses} of their reign · beat ${fmt(own.t)}`;
      }
      return `<div class="fin-own ${cls}"><span class="fo-ic">${ic}</span><span class="fo-tx"><span class="fo-k">${tx}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</span></div>`;
    }
    // the server's verdict replaces the prediction on whichever finish card is open
    let ownCard = null, ownPred = null;
    const offOwn = B.on(ev => {
      if (!alive || ev.kind !== 'own') return;
      if (ev.id === c0.id) rebakeWalls(); // the wall carries the owner even when the card is already gone (fast retry)
      if (!ownCard || !ownCard.isConnected || ev.id !== ownCard.dataset.cid) return;
      const line = $('.fin-own', ownCard);
      if (ev.undo) { if (line) line.remove(); if (ownPred && ownPred.took) { const k = $('.fin-k', ownCard); if (k && !ownCard.classList.contains('dive')) k.textContent = 'Finished'; } ownPred = null; return; }
      const html = ownLineHtml(ev.own);
      if (line && html) line.outerHTML = html;
      if (ownPred && ownPred.took && !(ev.own && ev.own.took)) { const k = $('.fin-k', ownCard); if (k && !ownCard.classList.contains('dive')) k.textContent = 'Beaten to it'; }
      ownPred = ev.own;
    });
    // the composer: one short line, posted as the player's own comment on today's post. Never blocks a retry.
    function openVineSheet() {
      const f = B.vineFall(c0); if (!f) { chipWant = false; return; }
      if (f.guest) { A.toast('Log in on Reddit to hang a vine where you fell', '', 2800); return; }
      const vi = B.vineInfo() || {}, pct = B.vineFallPct(c0, f), z = V.vineZoneOf(c0, f.x);
      const Z = (vi.zones || []).find(q => q.z === z), hanging = (vi.vines || []).find(q => q.z === z);
      vineSheetOpen = true; if (vchipEl) { vchipEl.hidden = true; chipOn = false; }
      const MAX = SOC.VINE_MAX || 60;
      const md = h(`<div class="modal vmodal"><div class="sheet vsheet" role="dialog" aria-labelledby="vs-h">
        <h2 id="vs-h">🌿 Hang a vine where you fell</h2>
        <div class="vs-where"><span>${pct}% in · stretch ${z + 1} of 3</span>${Z && Z.fell ? `<span>☠ ${num(Z.fell)} fell here today</span>` : ''}</div>
        <label class="vs-lab" for="vs-tx">A tip for the next person who falls here</label>
        <div class="vs-box"><textarea id="vs-tx" rows="2" placeholder="e.g. let go a beat later" enterkeyhint="send" autocomplete="off" spellcheck="true"></textarea><span class="vs-n" id="vs-n">0/${MAX}</span></div>
        <div class="vs-how">${hanging ? `<b>u/${esc(String(hanging.by))}</b>'s vine hangs here now (▲${Math.max(0, hanging.score | 0)}). Outvote it, or be next when it snaps.` : 'No vine hangs here yet: yours goes up right away.'} The top-voted comment in each stretch is the vine. One a day.</div>
        <div class="co-err" id="vs-err" role="alert" hidden></div>
        <div class="sh-btns mt"><button class="btn gold" id="vs-go" disabled>🌿 Hang it</button><button class="btn alt" id="vs-cn">Not now</button></div>
        <div class="tiny mt2 vs-foot">${B.HOSTED ? `Posted as a comment from u/${esc(B.S.me.name)}` : 'Offline mode: your vine hangs locally'}</div>
      </div></div>`);
      el.appendChild(md); liftAll(); // a finger already down (or a held key) must not launch a run behind the sheet
      const tx = $('#vs-tx', md), cnt = $('#vs-n', md), go = $('#vs-go', md), err = $('#vs-err', md);
      // keep the sheet above an on-screen keyboard: iOS shrinks only the visual viewport
      const vv = window.visualViewport, fit = () => { if (!vv || !md.isConnected) return; md.style.height = vv.height + 'px'; md.style.top = vv.offsetTop + 'px'; md.classList.toggle('short', vv.height <= 520); };
      if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
      const clean = () => SOC.cleanVineText(tx.value);
      let busy = false, locked = false; // one post at a time; a 409 (already hung) locks the sheet for good
      const paint = () => { tx.style.height = 'auto'; const sh = (window.innerHeight || 800) <= 520; const hi = sh ? 96 : 140; tx.style.height = Math.max(sh ? 64 : 88, Math.min(hi, tx.scrollHeight + 2)) + 'px'; tx.style.overflowY = tx.scrollHeight + 2 > hi ? 'auto' : 'hidden'; let cp = Array.from(tx.value); if (cp.length > MAX) { cp = cp.slice(0, MAX); tx.value = cp.join(''); } const n = cp.length; cnt.textContent = `${n}/${MAX}`; cnt.classList.toggle('hot', n >= MAX - 8); go.disabled = busy || locked || !clean(); };
      const close = dismissed => { md.remove(); vineSheetOpen = false; if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); } if (dismissed) chipWant = false; };
      tx.addEventListener('input', paint);
      tx.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!go.disabled) go.click(); } else if (e.key === 'Escape') close(true); });
      md.addEventListener('pointerdown', e => { if (e.target === md) close(true); });
      $('#vs-cn', md).onclick = () => { SFX.tap(); close(true); };
      setTimeout(() => { try { tx.focus({ preventScroll: true }); } catch (e) { } }, 60);
      go.onclick = () => {
        const t0 = clean(); if (!t0) return;
        SFX.tap(); busy = true; tx.readOnly = true; go.disabled = true; go.textContent = 'Hanging…'; err.hidden = true;
        B.hangVine(c0, t0, r => {
          busy = false; tx.readOnly = false;
          if (!md.isConnected) return;
          if (r && r.ok) {
            close(false); chipWant = false; SFX.place && SFX.place();
            if (B.H && B.H.journey) B.H.journey.interact('vine');
            refreshVines();
            const mine = r.vines && r.vines.mine && r.vines.mine.vine;
            if (r.posted === false) A.toast('🌿 Your vine hangs, but Reddit didn\'t take the comment. Comment “🌿 your tip” on the post to add your words.', '', 5200);
            else if (mine && mine.hanging) A.toast(`🌿 Your vine hangs in stretch ${z + 1}. Upvotes keep it there.`, 'lv', 3600);
            else A.toast(`🌿 Posted! ${mine && mine.ahead ? `${mine.ahead} ahead of you here.` : ''} Upvotes decide what hangs.`, 'lv', 3600);
          } else {
            err.innerHTML = `<b>Couldn't hang it</b>${r && r.error ? `<small>${esc(r.error)}</small>` : ''}`;
            err.hidden = false; go.disabled = !clean(); go.textContent = '🌿 Try again';
            if (r && r.status === 409) { locked = true; go.disabled = true; chipWant = false; }
          }
        });
      };
      paint();
    }
    // the comment as Reddit will render it: **bold**, *italic*, line and paragraph breaks
    const mdLite = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/ {2}\n/g, '<br>').replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

    function calloutSheet(c, C, res, target, triggerBtn) {
      const earned = (!target || !target.rule) ? B.rulesFor(c, res.stats).slice(0, 2) : [];
      let picked = target && target.rule ? target.rule : null;
      const md = h(`<div class="modal"><div class="sheet">
        <h2>${target ? `⚔ Reply to u/${esc(target.by)}` : `Post ghost to thread`}</h2>
        <div class="tiny mt2">Preview of your Reddit comment</div>
        <div class="share-pv" id="co-pv"></div>
        ${earned.length ? `<div class="tiny mt2">Optional style tag for anyone racing you:</div>
          <div class="chips" id="co-chips"><button data-ci="-1" class="on">None</button>${earned.map((r0, i) => `<button data-ci="${i}">${esc(B.ruleText(r0))}</button>`).join('')}</div>` : ''}
        <div class="co-err" id="co-err" role="alert" hidden></div>
        <div class="sh-btns mt"><button class="btn gold" id="co-go">${target ? `⚔ Reply to u/${esc(target.by)}` : `${I('comment')} Post to thread`}</button><button class="btn alt" id="co-cn">Cancel</button></div>
        <div class="tiny mt2" style="text-align:center">${B.HOSTED ? `Posted from u/${esc(B.S.me.name)} · verified ghost` : 'Offline mode: adds your ghost to Today\'s Thread locally'}</div>
      </div></div>`);
      el.appendChild(md);
      const paintPv = () => { $('#co-pv', md).innerHTML = mdLite(calloutPreview(c, C, res, target, picked)); };
      paintPv();
      md.querySelectorAll('[data-ci]').forEach(b => b.onclick = () => {
        SFX.pick();
        const idx = +b.dataset.ci;
        picked = idx < 0 ? null : earned[idx];
        md.querySelectorAll('[data-ci]').forEach(x => x.classList.toggle('on', x === b));
        paintPv();
      });
      $('#co-cn', md).onclick = () => md.remove();
      const goBtn = $('#co-go', md), errEl = $('#co-err', md);
      $('#co-go', md).onclick = () => {
        SFX.tap();
        goBtn.disabled = true; goBtn.textContent = 'Posting…'; errEl.hidden = true;
        B.postCallout(c, res.log, target, picked, r2 => {
          if (r2 && r2.ok) {
            md.remove();
            SFX.place();
            if (r2.entry && r2.entry.id) postedCoId = r2.entry.id;
            if (B.H && B.H.journey) B.H.journey.interact('callout');
            if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.style.opacity = 0.55; triggerBtn.innerHTML = `${I('check')} ${target ? `Replied to u/${esc(target.by)}` : 'Posted in thread'}`; }
            const de = r2 && r2.entry && r2.entry.dethroned;
            A.toast(de ? `👑 You took #1 from u/${esc(de.n)}!` : target ? `⚔ Replied to u/${esc(target.by)} with your ghost!` : `${I('check')} Your ghost is live in Today's Thread`, 'lv', 3000);
          } else {
            // the comment failed, the run did not: keep the sheet (and the picked tag) up with an honest Retry.
            // Nothing is faked locally on Reddit; offline mode never gets here.
            if (!md.isConnected) return;
            const why = r2 && r2.error && !/could not post comment/i.test(r2.error) ? r2.error : '';
            errEl.innerHTML = `<b>Couldn't post comment</b> · your time is still on today's board${why ? `<small>${esc(why)}</small>` : ''}`;
            errEl.hidden = false; goBtn.disabled = false; goBtn.innerHTML = `${I('restart')} Retry`;
          }
        }, res.tv);
      };
    }

    // the run as a row of symbols: a square per swing (green = perfect release, yellow = good, white = loose), 🍄 bounce, 🌀 whip
    const STRIP = SOC.STRIP;
    function strip(log, tv) { if (!log || !V.runStrip) return ''; const a = V.runStrip(tv === undefined ? C : B.cct(c0, tv), log).map(k => STRIP[k]); return a.length > 12 ? a.slice(0, 12).join('') + '\n' + a.slice(12, 24).join('') : a.join(''); }
    function stripHtml(log) { const t = strip(log); return t ? `<div class="fin-strip" title="Green: perfect release · yellow: good · white: loose · 💨 sky skip">${t.replace('\n', '<br>')}</div>` : ''; }
    function shareText(c, C, r) {
      const isDaily = c.id === B.dailyId(), di = B.dayInfo(), kind = B.kindOf(c), tier = B.tierOf(c);
      const head = isDaily ? `Vineswing · Course of the Day · ${di.wd}${di.tier ? ' · ' + di.tier.name : ''}\n${c.title}` : `Vineswing · ${c.title}${kind ? ' · ' + kind.name : ''}${tier ? ' · ' + tier.name : ''}`;
      const medalE = ['', '🌿', '🥈', '🥇'][r.medal] || '', nAc = C.acorns.length;
      const fk = B.forkStats(c);
      const fkTxt = fk && r.fork ? `${r.fork === 1 ? fk.hiLabel : fk.loLabel}` : '';
      const rank = B.rankText(c);
      const l2 = [`${medalE} ${fmt(r.best)}`, fkTxt, nAc && r.acorns ? `🌰 ${r.acorns}/${nAc}` : '', `${r.tries} ${r.tries === 1 ? 'try' : 'tries'}`].filter(Boolean).join(' · ');
      const ow = isDaily ? B.ownerOf(c) : null;
      const l4 = [ow && ow.mine ? `👑 I own ${B.postLabel()}` : '', rank, B.S.me.streak ? '🔥' + B.S.me.streak : ''].filter(Boolean).join(' · ');
      return [head, l2, strip(r.log, r.tv || null), l4].filter(Boolean).join('\n');
    }
    let farX = 0, tslow = 1; // farX: farthest you've fallen this session, marked on the progress line
    function testCard(res) {
      SFX.finish();
      const prev = opts.prevT, better = !prev || res.t < prev;
      const d = shade(`<div class="fin-head">${medal(3, true)}<div><div class="fin-k">Cleared</div><div class="fin-sub">${better ? 'This is your builder time' : 'Your earlier clear was faster'}</div></div></div>
        <div class="fin-time">${res.t.toFixed(2)}<small>s</small>${prev ? `<span class="fin-d ${better ? 'good' : ''}">${better ? '−' + (prev - res.t).toFixed(2) : 'clear ' + prev.toFixed(2)}</span>` : ''}</div>
        <div class="fin-chase">Players get gold only by beating this time.</div>
        <div class="fin-btns"><button class="btn" id="tpost">${I('sparkle')} Post it</button><button class="btn alt" id="ag">${I('restart')} Faster</button></div>
        <div class="fin-links"><button id="ed">${I('edit')} Keep editing</button></div>`);
      opts.onClear && opts.onClear(better ? res : null, res, routeArr.slice());
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#ed', d).onclick = () => { SFX.tap(); A.pop(); };
      $('#tpost', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => opts.onPost && opts.onPost(), 200); };
    }
    function practiceCard(res) {
      SFX.finish();
      const d = shade(`<div class="fin-head">${medal(1, true)}<div><div class="fin-k">Practice clear</div><div class="fin-sub">From the middle of the course</div></div></div>
        <div class="fin-chase">To post it, clear it from the stump.</div>
        <div class="fin-btns"><button class="btn" id="ag">${I('restart')} Again</button><button class="btn alt" id="ed">${I('edit')} Back to editing</button></div>`);
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#ed', d).onclick = () => { SFX.tap(); A.pop(); };
    }
    function tutCard(res) {
      SFX.gold();
      if (B.H && B.H.journey) B.H.journey.end(true, true, 100);
      const d = shade(`<div class="fin-head">${medal(3, true)}<div><div class="fin-k">You've got it</div><div class="fin-sub">${res.perfects} perfect releases</div></div></div>
        <div class="fin-time">${res.t.toFixed(2)}<small>s</small></div>
        <div class="fin-chase">Now swing through today's post — hit the wall fast enough to shatter straight into yesterday's!</div>
        <div class="fin-btns"><button class="btn" id="go">Play Today's Dive ${I('next')}</button><button class="btn alt" id="ag">${I('restart')} Again</button></div>`);
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#go', d).onclick = () => { SFX.tap(); A.pop(); opts.onDone && opts.onDone(); };
    }

    // ---------- feel helpers (presentation only) ----------
    function setFace(f, d) { face = f; faceT = d; }
    // stereo position of a world x on screen, -0.45..0.45 (subtle: it should feel placed, not ping-pong)
    function panOf(x) { return W ? Math.max(-1, Math.min(1, ((x - camX) * k / W) * 2 - 1)) * 0.45 : 0; }
    function feverStart() {
      feverOn = true; SFX.fever && SFX.fever(); buzz(18); punchTgt = Math.max(punchTgt, 0.045); kick(5);
      rings.push({ x: s.x, y: s.y, t: 0, d: 0.7, col: '#ffd45e', r0: 20, r1: 130 });
      pops.push({ x: s.x, y: s.y - 62, text: 'Canopy Fever!', col: '#b07b00', t: 0, small: true });
    }
    // the gold stretch of THIS swing where letting go is a Perfect, from the engine's own prediction (exact: it includes
    // reeling, knot wraps and bobbing pods). Holding is deterministic, so one look-ahead stays exact for the whole swing:
    // it's cached per (hook, wrap count, bob phase bucket) and only re-run when that key changes, the window is behind
    // you, or the look-ahead ran out. eta = ticks until the window opens (0 = you're in it).
    function predictSweet() {
      if (s.hook < 0 || s.dead || s.done || finished) return null;
      const h0 = C.hooks[s.hook], K = sweetCache;
      if (h0 && h0.tv) return null;
      // include s.nHooks so a quick re-grab of the exact same pod always recomputes a fresh telegraph
      const key = s.nHooks + ':' + s.hook + ':' + (s.wraps ? s.wraps.length : 0) + ':' + (h0 && h0.a ? Math.floor(s.t / (V.BOBP / 8)) : 0);
      if (K.key !== key || n > K.until) {
        K.key = key; K.n0 = n; K.a = -1; K.b = -1; if (K.pts) K.pts.length = 0; else K.pts = [];
        const q = V.clone(s); let i = 1, ended = false;
        if (V.grade(q.vx, q.vy) === 2) { K.a = K.b = n; K.pts.push(q.x, q.y); }
        for (; i <= 110; i++) {
          V.step(C, q, true); if (q.dead || q.done || q.hook !== s.hook) { ended = true; break; }
          if (V.grade(q.vx, q.vy) === 2) { if (K.a < 0) K.a = n + i; K.b = n + i; K.pts.push(q.x, q.y); } else if (K.a >= 0) break;
        }
        K.until = K.a >= 0 ? K.b : ended ? n + i : n + 40;
      }
      if (K.a < 0 || n > K.b) return null;
      const from = Math.max(0, n - K.a) * 2, pts = K.pts.slice(from);
      return pts.length >= 2 ? { pts: pts.length >= 4 ? pts : pts.concat(pts), eta: Math.max(0, K.a - n) } : null;
    }
    // non-critical info pops (double skips, +flow, folklore, overtakes) never pile up: at most one every 0.55s
    function info(p) { const t = performance.now(); if (t < popGate) return false; popGate = t + 550; pops.push(p); return true; }
    // thorn skim: pass a thorn by a whisker and the hedgehog notices (face, whoosh, a little kick; once per hazard per attempt)
    function thornSkim() {
      if (s.dead || s.done || !s.started) return;
      const sx = s.x, sy = s.y, pills = C.pillars, hangs = C.hangs, balls = C.balls;
      for (let i = 0; i < pills.length; i++) {
        const p = pills[i];
        if (sx + V.R > p.x - 6 && sx - V.R < p.x + V.PW + 6) {
          const g = p.y + 4 - (sy + V.R);
          if (g > 0 && g < 16 && !nearSeen['p' + i]) { nearSeen['p' + i] = 1; setFace('startle', 0.55); kick(-2.4); buzz(5); SFX.near && SFX.near(panOf(sx)); }
        }
      }
      for (let i = 0; i < hangs.length; i++) {
        const p = hangs[i];
        if (sx + V.R > p.x - 6 && sx - V.R < p.x + V.PW + 6) {
          const g = (sy - V.R) - (p.y - 4);
          if (g > 0 && g < 16 && !nearSeen['h' + i]) { nearSeen['h' + i] = 1; setFace('startle', 0.55); kick(-2.4); buzz(5); SFX.near && SFX.near(panOf(sx)); }
        }
      }
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i], dx = sx - b.x, dy = sy - b.y, lim = V.BALL + V.R + 11;
        if (dx * dx + dy * dy < lim * lim) {
          const g = Math.sqrt(dx * dx + dy * dy) - (V.BALL + V.R - 5);
          if (g > 0 && g < 16 && !nearSeen['b' + i]) { nearSeen['b' + i] = 1; setFace('startle', 0.55); kick(-2.4); buzz(5); SFX.near && SFX.near(panOf(sx)); }
        }
      }
    }
    // photo finish: the tape between the arch posts snaps at your height (two halves pinned to the posts, flung along your
    // heading, then fluttering), confetti, a flash and a
    // slow-mo flourish. All of it starts AFTER the engine has stopped the clock, so the recorded time is untouched.
    // Wall-held physical rebound (when momentum wasn't quite enough to shatter): bounce off the solid post card with crack chips!
    function wallBounce() {
      finAt = performance.now();
      coast = { x: C.len + 6, y: s.y, vx: -Math.max(260, Math.abs(s.vx) * 0.36), vy: -310 };
      punchTgt = Math.max(punchTgt, 0.04); kick(-5.5); setFace('startle', 0.8);
      const wx = C.len + 26, wy = s.y;
      const cols = ['#fbf7ee', '#ff4500', '#ffd45e', '#d9c7a8'];
      for (let i = 0; i < 24; i++) parts.push({ x: wx, y: wy + (Math.random() - 0.5) * 90, vx: -160 - Math.random() * 440, vy: -180 - Math.random() * 340, t: 0, d: 1.1, col: cols[i % cols.length], r: 3 + Math.random() * 3, fl: true, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 14, ph: Math.random() * 6 });
      rings.push({ x: wx, y: wy, t: 0, d: 0.45, col: '#ff6b2b', r0: 14, r1: 92 });
      pops.push({ x: wx - 40, y: wy - 56, text: layerIdx === 0 ? 'CRACK!' : 'WALL HELD!', col: '#c84514', t: 0, big: true });
    }
    function photoFinish() {
      finAt = performance.now(); flash = 1; coast = { x: s.x, y: s.y, vx: s.vx, vy: s.vy }; punchTgt = Math.max(punchTgt, 0.065); kick(6); setFace('joy', 99);
      const gold = tut || (live && B.medalFor(c, s.t) === 3), cy = Math.max(0, Math.min(V.FLOOR - 120, s.y));
      SFX.cross && SFX.cross(gold);
      // each half is a bit longer than post-to-middle, so it buckles and flaps instead of hanging dead straight
      const half = (x0, x1) => { const N = 8, seg = 92 / N, pts = []; for (let i = 0; i <= N; i++) { const u = i / N; pts.push({ x: x0 + (x1 - x0) * u, y: cy, vx: s.vx * 0.45 * u * u + (Math.random() - 0.5) * 80 * u, vy: s.vy * 0.35 * u * u - (140 + Math.random() * 120) * u * u }); } return { pts, seg }; };
      ribbon = { a: half(C.len, C.len + 50), b: half(C.len + 100, C.len + 50), t: 0 };
      const cols = gold ? ['#ffd45e', '#ffe9a0', '#e0a425', '#ffffff', '#f4b6c2'] : ['#ffd45e', '#f4b6c2', '#9ee07f', '#ffffff', '#e0a425', '#d4412f'];
      for (let i = 0; i < 70; i++) parts.push({ x: s.x, y: s.y, vx: s.vx * 0.3 + (Math.random() - 0.5) * 900, vy: -250 - Math.random() * 750, t: 0, d: 2.6, col: cols[i % cols.length], r: 3 + Math.random() * 2.5, fl: true, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 16, ph: Math.random() * 6 });
      for (const [px, dir] of [[C.len, -1], [C.len + 100, 1]]) for (let i = 0; i < 20; i++) parts.push({ x: px, y: 10, vx: dir * (120 + Math.random() * 420), vy: -180 - Math.random() * 420, t: 0, d: 2.4, col: cols[(i + 2) % cols.length], r: 2.6 + Math.random() * 2.2, fl: true, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 16, ph: Math.random() * 6 });
      for (let i = 0; i < 12; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 500, t: 0, d: 1.2, col: '#7fbf5a', r: 4 + Math.random() * 3, leaf: true });
      rings.push({ x: s.x, y: s.y, t: 0, d: 0.6, col: gold ? '#ffd45e' : '#ffffff', r0: 18, r1: 120 });
      pops.push({ x: s.x, y: s.y - 70, text: s.t.toFixed(2) + 's', col: gold ? '#b07b00' : '#2f6e32', t: 0, big: true });
    }
    function stepRibbon(dt) {
      if (!ribbon) return; ribbon.t += dt; if (ribbon.t > 5) { ribbon = null; return; }
      for (const h of [ribbon.a, ribbon.b]) {
        const P = h.pts, dmp = Math.exp(-dt * 1.6);
        for (let i = 1; i < P.length; i++) { const q = P[i]; q.vy += 700 * dt; q.vx = q.vx * dmp + Math.sin(ribbon.t * 7 + i) * 40 * dt; q.vy *= dmp; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > V.FLOOR - 4) { q.y = V.FLOOR - 4; q.vy *= -0.2; } }
        for (let it = 0; it < 4; it++) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - h.seg) / d; if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * 0.5; a.y += dy * f * 0.5; b.x -= dx * f * 0.5; b.y -= dy * f * 0.5; } }
      }
    }
    function drawRibbon(v) {
      if (!ribbon) return; const kk = Math.max(0.6, v.k), al = Math.max(0, Math.min(1, (5 - ribbon.t) / 1.2));
      ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let hi = 0; hi < 2; hi++) {
        const P = hi ? ribbon.b.pts : ribbon.a.pts;
        ctx.beginPath(); ctx.moveTo(v.X(P[0].x), v.Y(P[0].y));
        for (let i = 1; i < P.length; i++) ctx.lineTo(v.X(P[i].x), v.Y(P[i].y));
        ctx.strokeStyle = '#8f2a1f'; ctx.lineWidth = 6 * kk; ctx.stroke();
        ctx.strokeStyle = '#e0533d'; ctx.lineWidth = 3.6 * kk; ctx.stroke();
        ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 1 * kk; ctx.stroke();
      }
      ctx.restore();
    }

    // ---------- loop ----------
    let last = performance.now(), routeArr = [];
    const PERF = root.__vpPerf = { frames: [] };
    const placedBuf = new Float32Array(48); // flat [x, y, hw, lh] x 12 pops (zero per-frame allocations!)
    const NOOP_MARK = { phys: 0, world: 0, ghosts: 0, draw: 0, total: 0, at: 0, rx: 0, sx: 0 };
    function frame(now) {
      rafId = 0;
      if (!alive || covered || document.hidden) return;
      const pf0 = performance.now(), trackPerf = PERF.frames.length < 4000, mark = trackPerf ? {} : NOOP_MARK;
      const rawRdt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      // Snap 1ms-quantized iOS/WebKit rAF timestamps (including 14ms and 19ms jitter frames) to clean vsync periods
      // so 60Hz runs exactly 2x V.DT (and 120Hz runs 1x) with zero 1-tick/3-tick phase oscillation!
      const rdt = (rawRdt >= 0.0125 && rawRdt <= 0.0215) ? (1 / 60)
        : (rawRdt >= 0.0065 && rawRdt <= 0.0102) ? (1 / 120)
        : (rawRdt >= 0.0300 && rawRdt <= 0.0370) ? (1 / 30)
        : rawRdt;
      if (!W || !H) { resize(); if (!W || !H) { rafId = requestAnimationFrame(frame); return; } }
      // Rolling-window adaptive DPR guard (honest raw frame intervals): stays at 100% native 2x DPR on smooth devices;
      // only steps down once (2x -> 1.5x crisp floor, never back up mid-run) if >18% of the last 90 active frames miss 60Hz (>21ms).
      if (s.started && !finished && !deadT && !document.hidden) {
        runFrames++;
        if (runFrames > 20) {
          const dtMs = rawRdt * 1000;
          if (winCount === WIN_N && winDt[winI] > 21) winDrops--;
          winDt[winI] = dtMs;
          if (dtMs > 21) winDrops++;
          if (winCount < WIN_N) winCount++;
          winI = (winI + 1) % WIN_N;
          if (dprScale > 0.8 && winCount === WIN_N && winDrops / WIN_N > 0.18) {
            dprScale = 0.75;
            sessionDprScale = dprScale;
            winCount = 0; winDrops = 0; winI = 0;
            resize();
          }
        }
      }
      // tutorial: time eases down to 40% inside the Perfect window on the first swings, so a new player can see it and nail it
      if (finAt) { const u = Math.max(0, Math.min(1, (now - finAt) / 1100)); slow = 0.18 + 0.82 * u * u * (3 - 2 * u); }
      const want = tut && !finished && s.hook >= 0 && s.x < 900 && V.grade(s.vx, s.vy) === 2 ? 0.4 : 1; tslow += (want - tslow) * Math.min(1, rdt * 14);
      const dt = rdt * slow * tslow;
      if (hitstop > 0) hitstop -= rdt;
      else if (!finished) acc += rdt * tslow;
      while (acc >= V.DT) {
        acc -= V.DT;
        if (auto) hold = auto.hold;
        const hNow = hold || (latched && !auto);
        if (!s.started && !hNow) { acc = 0; break; }
        if (s.dead || s.done) { acc = 0; break; }
        if (hNow !== lastHold) { log.push(n); lastHold = hNow; }
        pvx = s.x; pvy = s.y; const hk0 = s.hook, hkT0 = s.hookT, fl0 = s.flow, sk0 = s.nSkip, ev = V.step(C, s, hNow); n++; latched = false;
        if (s.nSkip > sk0 && s.chain >= 2) {
          // Sky skip (stat only, no physics): two or more pods flown past in one flight. Singles stay silent
          SFX.skip && SFX.skip(s.chain); buzz(8);
          const ch = s.chain, txt = ch === 2 ? 'Double skip' : ch === 3 ? 'Triple skip' : `Skip ×${ch}`;
          info({ x: s.x, y: s.y - 44, text: txt, col: '#b07b00', t: 0, small: true });
          rings.push({ x: s.x, y: s.y, t: 0, d: 0.4, col: '#ffd45e', r0: 12, r1: 44 + ch * 10 });
          if (live && !(B.S.seenTips || {}).skip) { skipTipUntil = s.t + 1.8; B.markTip('skip'); }
        }
        if (n % 4 === 0) routeArr.push(Math.round(s.x), Math.round(s.y));
        thornSkim();
        if (auto) auto.after(ev);
        if (ev === 'hook') { const hp = V.hookPos(C.hooks[s.hook], s.t); SFX.hook(s.len, panOf(hp[0])); hookFlash = 1; vineU = 0; wob = 1; stretch = 0.18; kick(-3.2); sweetFired = false; buzz(6); heldHk = s.hook; const hk1 = C.hooks[s.hook]; if (hk1 && hk1.tv) vineCaught(hk1); }
        else if (ev === 'wrap') { SFX.wrap(); buzz(8); const c0 = s.wraps[s.wraps.length - 1]; rings.push({ x: c0[0], y: c0[1], t: 0, d: 0.35, col: '#ffffff', r0: 8, r1: 34 }); stretch = 0.2; }
        else if (ev === 'whip') { SFX.whip(s.flow); buzz(14); const c0 = s.wraps[s.wraps.length - 1]; rings.push({ x: c0[0], y: c0[1], t: 0, d: 0.45, col: '#ffd45e', r0: 10, r1: 60 }); for (let i = 0; i < 10; i++) parts.push({ x: c0[0], y: c0[1], vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.5) * 300, t: 0, d: 0.5, col: i % 2 ? '#ffd45e' : '#fff3c4', r: 2.5 }); pops.push({ x: c0[0], y: c0[1] - 36, text: 'Whip!', col: '#b07b00', t: 0, small: true }); stretch = 0.26; kick(4); punchTgt = Math.max(punchTgt, 0.028); setFace('focus', 0.5); if (s.flow >= V.FLOWMAX && fl0 < V.FLOWMAX) feverStart(); }
        else if (ev === 'superbounce') { SFX.superbounce(); C.mush.forEach((m, i) => { if (Math.abs(s.x - m.x) < 70) squash[i] = 1.4; }); shake = 3.5; stretch = 0.32; pops.push({ x: s.x, y: s.y - 46, text: 'Super bounce', col: '#a3392b', t: 0, small: true }); kick(6); punchTgt = Math.max(punchTgt, 0.032); setFace('joy', 0.6); for (let i = 0; i < 14; i++) parts.push({ x: s.x, y: s.y + 20, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 300, t: 0, d: 0.6, col: i % 2 ? '#d4412f' : '#ffffff', r: 3 }); }
        else if (ev === 'release') {
          const sp = Math.min(1, Math.hypot(s.vx, s.vy) / 1400);
          // a grab you let go of almost instantly is a click, not a swing: after two of those, coach once
          if (hkT0 < 0.1 && s.grade < 2) { quickRel++; if (quickRel === 2 && !finished && (tut || (telegraph && attempts <= 4))) { coachMsg = '<b>Keep holding</b> to swing · let go on the <b>gold stretch</b>'; coachT = 2.6; } }
          if (s.grade === 2) {
            SFX.perfect(s.flow, panOf(s.x)); buzz(12); kick(4.5); punchTgt = Math.max(punchTgt, 0.02 + 0.005 * s.flow); setFace('joy', 0.45);
            if (s.flow >= V.FLOWMAX && fl0 < V.FLOWMAX) feverStart();
            rings.push({ x: s.x, y: s.y, t: 0, d: 0.5, col: s.flow >= 3 ? '#ffd45e' : '#ffffff', r0: 14, r1: 70 });
            for (let i = 0; i < 10; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 260 - s.vx * 0.15, vy: (Math.random() - 0.5) * 260 - s.vy * 0.15, t: 0, d: 0.55, col: i % 2 ? '#ffd45e' : '#9ee07f', r: 2.5 + Math.random() * 2, leaf: true });
            pops.push({ x: s.x, y: s.y - 40, text: s.flow >= 2 ? `Perfect ×${s.flow}` : 'Perfect', col: s.flow >= 3 ? '#b07b00' : '#2f6e32', t: 0, small: true });

          } else {
            SFX.release(sp); kick(2.2); if (s.grade === 0 && fl0 >= 2) SFX.flowLost && SFX.flowLost();
            if (s.grade === 1) rings.push({ x: s.x, y: s.y, t: 0, d: 0.35, col: '#ffffff', r0: 10, r1: 40 });
          }
          if (tut && s.grade >= 1 && tutStep < 2) tutStep++;
          for (let i = 0; i < 5; i++) parts.push({ x: s.x, y: s.y, vx: -s.vx * 0.1 + (Math.random() - 0.5) * 80, vy: -s.vy * 0.1 + (Math.random() - 0.5) * 80, t: 0, d: 0.4, col: '#7fbf5a', r: 2.5 });
        }
        else if (ev === 'snap') { SFX.snap(); buzz(20); const hk = C.hooks[hk0]; if (hk) for (let i = 0; i < 8; i++) parts.push({ x: hk.x, y: hk.y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 150, t: 0, d: 0.9, col: '#c8a77a', r: 3 }); pops.push({ x: s.x, y: s.y - 40, text: 'snap!', col: '#8a5a36', t: 0, small: true }); setFace('startle', 0.6); kick(-2.5); }
        else if (ev === 'bounce') { SFX.bounce(); C.mush.forEach((m, i) => { if (Math.abs(s.x - m.x) < 70) squash[i] = 1; }); shake = 2; stretch = 0.25; kick(5); setFace('joy', 0.4); }
        else if (ev === 'boost') { SFX.boost(); shake = 2.5; kick(5); punchTgt = Math.max(punchTgt, 0.026); setFace('startle', 0.35); for (let i = 0; i < 16; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 300 - s.vx * 0.2, vy: (Math.random() - 0.5) * 300, t: 0, d: 0.6, col: '#8fd27e', r: 3 + Math.random() * 3 }); }
        else if (ev === 'acorn') { acornChain = s.t - acornAt < 2.2 ? acornChain + 1 : 0; acornAt = s.t; SFX.acorn(acornChain, panOf(s.x)); kick(3); if (s.flow >= V.FLOWMAX && fl0 < V.FLOWMAX) feverStart(); info({ x: s.x, y: s.y - 40, text: '+flow', col: '#9a6c10', t: 0, small: true }); for (let i = 0; i < 12; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 360, t: 0, d: 0.6, col: i % 2 ? '#e0a425' : '#f3c25a', r: 3 }); }
        else if (ev === 'thorns') {
          SFX.splat(); SFX.muffle && SFX.muffle(); shake = 9; deadT = 0.0001; hitstop = 0.09; buzz(40); flash = 0;
          for (let i = 0; i < 22; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 520, vy: -Math.random() * 520, t: 0, d: 0.7, col: i % 2 ? '#6e4528' : '#ecd1a4', r: 2.5 + Math.random() * 3 });
          if (diveOn && layerIdx >= 1) {
            // Already breached at least 1 wall! End the Dive cleanly and celebrate their depth instead of wiping progress
            if (log.length > 0) { diveLegs.push(log.slice()); diveTotalT += s.t; }
            diveLegStats.push({ layer: layerIdx, id: diveRaw[layerIdx].id, title: diveRaw[layerIdx].title, dateStr: diveSpine[layerIdx].dateStr, t: s.t, dead: true, done: false, breached: false, clean: false });
            deadT = 0; hitstop = 0; onDiveFinish(false);
          } else {
            tries.push(V.runLog(C, log.slice(), { path: true })); if (tries.length > 18) tries.shift();
            if (live) B.recordFall(c, s.x, log.slice(), s.tvg || [], (!diveOn || layerIdx === 0) ? playedTv() : []);
            if (live && c.relay && c.relay.segs) {
              const seg = V.segOf(c, s.x), killer = c.relay.segs[seg];
              if (killer) info({ x: s.x, y: s.y - 50, text: `Stopped by ${B.relaySegAuthor(killer)}'s Part ${seg + 1}`, col: '#a3392b', t: 0, small: true });
            } else {
              const near = falls.find(f => Math.abs(f.x - s.x) < 60);
              if (nemHook && ghostsOn && heldHk === nem.hk) info({ x: s.x, y: s.y - 50, text: `☠ Vine #${nem.vine} strikes again · ${nem.pct}%`, col: '#a3392b', t: 0, small: true });
              else if (near && near.n >= 2) {
                const victim = near.last && near.last !== B.S.me.name ? ` · last: u/${near.last}` : '';
                info({ x: s.x, y: s.y - 50, text: `☠ ${num(near.n + 1)} fell${victim}`, col: '#a3392b', t: 0, small: true });
              }
            }
            // a fall further than any before it this session: say how far, so a death still feels like progress
            if (!tut && !opts.practice && s.x > farX + 60 && attempts > 1) { const pc = Math.round(100 * (s.x - V.START.x) / (C.len - V.START.x)); if (pc >= 15 && pc < 100) info({ x: s.x, y: s.y - 78, text: `${pc}% · farthest yet`, col: '#2f6e32', t: 0, small: true }); }
            farX = Math.max(farX, s.x);
            opts.onFall && opts.onFall(s.x, routeArr.slice());
          }
        }
        else if (ev === 'finish') {
          if (diveOn) {
            const baseWv = diveBaseWv[layerIdx];
            const need = V.breachNeeded(baseWv, layerIdx === 0 ? diveCracks : 0, layerIdx);
            const imp = V.impactOf(s);
            const breached = (need === 0 || imp >= need);
            const isClean = imp >= baseWv && (layerIdx > 0 || diveCracks === 0);
            diveLegs.push(log.slice());
            diveLegStats.push({
              layer: layerIdx, id: diveRaw[layerIdx].id, title: diveRaw[layerIdx].title, dateStr: diveSpine[layerIdx].dateStr,
              t: s.t, impact: imp, baseWv, need, breached, clean: isClean, dead: false, done: true, log: log.slice(),
              flow: s.flow, y: s.y, acorns: s.acorns, fork: s.fork || 0, perfects: s.perfects, skips: s.nSkip, tvg: s.tvg || [],
              stats: { hooks: s.nHooks, bounces: s.nBounce, perfects: s.perfects, whips: s.nWhip, acorns: s.acorns, skips: s.nSkip },
            });
            diveTotalT += s.t;
            if (layerIdx === diveLayers.length - 1) {
              // Cleared Layer 3 (BEDROCK)!
              diveBedrock = true; if (isClean) diveClean++;
              photoFinish(); onDiveFinish(false); buzz(35);
            } else if (breached) {
              // ZERO-JANK 120Hz IN-CANVAS WALL SHATTER! Preserves acc, spawns 12 pre-baked card shards, deterministic s0 carry, ZERO DOM writes!
              if (isClean) diveClean++;
              const oldWall = diveWalls[layerIdx], prevY = s.y;
              const s0 = V.deriveCarry(s, hNow);
              layerIdx++;
              c = diveLayers[layerIdx]; C = diveCompiled[layerIdx]; th = R.themeOf(c);
              s = V.newState(s0);
              pvx = s0.x; pvy = s0.y;
              yOffset = prevY - s0.y;
              camX = s0.x - (W / k) * 0.30;
              trailLen = 0; trailHead = 0; squash = {}; nearSeen = {}; sweetCache.key = '';
              log = []; lastHold = false; n = 0;
              spawnWallShards(oldWall, prevY);
              SFX.shatter && SFX.shatter(layerIdx);
              shake = 7; shatterFlash = 0.72; punchTgt = Math.max(punchTgt, 0.055); kick(6); buzz(24);
              rings.push({ x: s0.x + 20, y: prevY, t: 0, d: 0.55, col: '#ffd45e', r0: 18, r1: 120 });
              const spNext = diveSpine[layerIdx], nextLayer = layerIdx;
              // Defer DOM split-pill update 2 frames past shatter so WebKit/Safari never pays a synchronous style/layout commit on the shatter frame!
              setTimeout(() => {
                if (!alive || finished) return;
                setBanner(nextLayer === diveLayers.length - 1
                  ? `🪨 BEDROCK · ${esc(spNext.dateStr)}`
                  : `💥 ${esc(spNext.dateStr)} · DEPTH ${nextLayer}`, 'ahead', 2100);
              }, 32);
            } else {
              // Wall held (crack on Layer 0, or stopped cleanly on deeper wall): physical rebound — never ghost through the wall!
              SFX.crack && SFX.crack(); shake = 6; flash = 0.32;
              wallBounce(); onDiveFinish(layerIdx === 0); buzz(22);
            }
          } else {
            photoFinish(); onFinish(); buzz(30);
          }
        }
        // splits (Trackmania-style) + Devvit Journeys progress milestones
        if ((!diveOn || layerIdx === 0) && splitI < splitX.length && s.x >= splitX[splitI]) {
          if (live && B.H && B.H.journey) B.H.journey.progress(SPLITS[splitI]);
          if (ref) { const rt = refT[splitI]; if (rt != null) { lastSplit = s.t - rt; setSplit(lastSplit); if (lastSplit < 0) SFX.pass(); } }
          splitI++;
        }
      }
      if (deadT > 0) { deadT += rdt; if (deadT > 0.42) { attempts++; attemptsSinceSubmit++; routeArr = []; reset(); } }
      if (!s.started && n === 0) routeArr = [];

      mark.phys = performance.now() - pf0;
      // draw between the last two physics steps, so motion is smooth whatever the display rate
      if (Math.abs(yOffset) > 0.2) yOffset *= Math.exp(-rdt * 14); else yOffset = 0;
      const al = s.started && !s.dead && !s.done && !finished ? Math.min(1, acc / V.DT) : 1; let rx = pvx + (s.x - pvx) * al, ry = pvy + (s.y - pvy) * al + yOffset;
      const gt = s.started ? s.t - (1 - al) * V.DT : 0;
      // after the line the hedgehog keeps flying (visual only: the engine has already stopped the clock)
      if (coast) { const cd = rdt * slow; coast.vy += V.G * cd; coast.x += coast.vx * cd; coast.y += coast.vy * cd; if (coast.y > V.FLOOR - V.R - 2) { coast.y = V.FLOOR - V.R - 2; coast.vy *= -0.45; coast.vx *= 0.75; } rx = coast.x; ry = coast.y; }
      // ---------- camera: lead where you're going, pull back with speed, keep the hedge in view ----------
      let sw = null; if (finished && swarm && now > swarm.t0) { const t = Math.max(0, (now - swarm.t0) / 1000); sw = R.pathAt(swarm.win.path, t); if (t > swarm.dur + 1.5) swarm.t0 = now + 400; }
      const narrow = W / 540 <= H / 860;
      const hooked = !sw && s.hook >= 0 && !s.dead && !finished;
      const spd = Math.hypot(s.vx, s.vy);
      spdS += (spd - spdS) * (1 - Math.exp(-rdt * (narrow ? 1.5 : 3.2)));
      vxS += (s.vx - vxS) * (1 - Math.exp(-rdt * (narrow ? 4.5 : 6.0)));
      const lkWant = narrow && hooked ? 0.06 : 0.12;
      leadK += (lkWant - leadK) * (1 - Math.exp(-rdt * 5));
      let offWant = 0;
      if (narrow && !sw && hooked && C.hooks[s.hook]) {
        const wLast = s.wraps && s.wraps.length ? s.wraps[s.wraps.length - 1] : null;
        const hx = wLast ? wLast[0] : C.hooks[s.hook].x;
        offWant = (hx - rx) * 0.65;
      }
      camOff += (offWant - camOff) * (1 - Math.exp(-rdt * 4.5));
      const fx = (sw ? sw.x : rx) + (sw ? 0 : camOff), fy = sw ? sw.y : ry;
      // each flow pip pulls the camera back a touch (more canopy ahead of you). Smooth speed & horizontal velocity on BOTH
      // desktop and mobile so Perfect/Acorn/Boost velocity jumps never snap zoom or lead in a single frame.
      const kBase = Math.min(H / 860, W / 540), flowZoom = 0.011 * s.flow;
      const kWant = sw ? kBase * 0.62 : kBase * (1 - 0.23 * Math.min(1, spdS / 1600) - flowZoom) * (finished ? 1.1 : 1);
      k += (kWant - k) * (1 - Math.exp(-rdt * 2.5));
      const VWk = W / k, VHk = H / k;
      const leadFloor = -40 * Math.max(0, Math.min(1, (leadK - 0.06) / 0.06));
      const lead = Math.max(leadFloor, Math.min(VWk * (0.14 + 0.012 * s.flow), vxS * leadK));
      const wantX = Math.max(-30, fx - VWk * 0.3 + (sw ? 120 : lead));
      const floorCam = sw ? V.FLOOR + 30 - VHk * 0.5 : V.FLOOR + 70 - VHk, wantY = Math.min(floorCam, fy - VHk * (sw ? 0.12 : 0.32));
      if (snapCam || (sw && !swarm.snapped)) { spdS = spd; vxS = s.vx; camOff = offWant; leadK = narrow && hooked ? 0.06 : 0.12; k = kWant; camX = Math.max(-30, fx - W / k * 0.3 + (sw ? 120 : 0)); camY = Math.min(sw ? V.FLOOR + 30 - H / k * 0.5 : V.FLOOR + 70 - H / k, fy - H / k * (sw ? 0.12 : 0.32)); snapCam = false; if (sw) swarm.snapped = true; }
      camX += (wantX - camX) * (1 - Math.exp(-rdt * 5)); camY += (wantY - camY) * (1 - Math.exp(-rdt * 3.5));
      // camera punch: smoothly eased zoom breath centred on the hedgehog (zero 1-frame snap at high speed)
      punchTgt *= Math.exp(-rdt * 10); if (punchTgt < 0.0005 || calm) punchTgt = 0;
      punch += (punchTgt - punch) * (1 - Math.exp(-rdt * 18)); if (punch < 0.0005 || calm) punch = 0;
      if (calm) flash = Math.min(flash, 0.3);
      const pAmt = narrow ? punch * 0.45 : punch * 0.65;
      const kk = k * (1 + pAmt), pcx = sw ? fx : rx, pcy = sw ? fy : ry;
      const v = pAmt ? R.setView2(viewObj, W, H, pcx - (pcx - camX) * k / kk, pcy - (pcy - camY) * k / kk, kk) : R.setView2(viewObj, W, H, camX, camY, k);

      if (s.started && !s.dead && !s.done) {
        if (trailLen < TRAIL_CAP) {
          const idx = (trailHead + trailLen) % TRAIL_CAP;
          trailX[idx] = rx; trailY[idx] = ry; trailLen++;
        } else {
          trailX[trailHead] = rx; trailY[trailHead] = ry;
          trailHead = (trailHead + 1) % TRAIL_CAP;
        }
        // Flow breakout: golden pollen/leaf sparks peel off your hedgehog at Flow 3-5 or boost!
        if ((s.flow >= 3 || s.boost > 0) && Math.random() < (s.flow >= 4 ? 0.55 : 0.3)) {
          parts.push({ x: rx + (Math.random() - 0.5) * 14, y: ry + (Math.random() - 0.5) * 14, vx: -s.vx * 0.18 + (Math.random() - 0.5) * 80, vy: -s.vy * 0.12 + (Math.random() - 0.5) * 80, t: 0, d: 0.45, col: Math.random() < 0.65 ? '#ffd45e' : '#9ee07f', r: 2.2 + Math.random() * 2, leaf: Math.random() < 0.5 });
        }
      }
      hookFlash = Math.max(0, hookFlash - rdt * 3.5); shake = Math.max(0, shake - rdt * 30); vineU = Math.min(1, vineU + rdt / 0.07); wob = Math.max(0, wob - rdt * 2.2); stretch = Math.max(0, stretch - rdt * 1.6); fade = Math.max(0, fade - rdt * 4);
      for (const i in squash) squash[i] = Math.max(0, squash[i] - rdt * 4);
      // squash-stretch spring (underdamped: a grab squashes you, then you jiggle back through a little stretch)
      { const sd = Math.min(rdt, 1 / 30); ssv += (-420 * ss - 15 * ssv) * sd; ss = Math.max(-0.4, Math.min(0.45, ss + ssv * sd)); }
      faceT -= rdt; flash = Math.max(0, flash - rdt * 2.6); shatterFlash = Math.max(0, shatterFlash - rdt * 3.4); coachT = Math.max(0, coachT - rdt);
      if (feverOn && (s.flow < V.FLOWMAX || s.dead)) feverOn = false;
      fever += ((feverOn && !finished ? 1 : 0) - fever) * Math.min(1, rdt * (feverOn ? 6 : 2.5));
      stepRibbon(dt);
      const beat = Math.exp(-((now % 500) / 500) * 4);
      SFX.setWind(s.started && !s.dead && !s.done ? Math.min(1, spd / 1500) : 0);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.save(); if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      if (!gpuWarmed && !s.started) { gpuWarmed = true; R.uploadWarm && R.uploadWarm(ctx, diveOn ? diveLayers : [c], diveOn ? diveWalls : null, W); }
      const target = s.hook < 0 && !s.dead && !s.done && !s.lock ? V.target(C, s) : -1;
      const hkObj = s.hook >= 0 ? C.hooks[s.hook] : null;
      const isSweet = s.hook >= 0 && !(hkObj && hkObj.tv) && !s.dead && !finished && V.grade(s.vx, s.vy) === 2;
      if (isSweet && !sweetFired && s.started) { sweetFired = true; SFX.sweet && SFX.sweet(); }
      const windAmt = s.started && !s.dead && !finished ? Math.max(s.flow >= 3 ? 0.35 + (s.flow - 3) * 0.25 : 0, Math.max(0, (spd - 1050) / 700)) : 0;
      let wallGlow = 0;
      const curWallTex = diveOn ? diveWalls[layerIdx] : null;
      if (curWallTex && !finished && !s.dead && s.x > C.len - 680) {
        const need = V.breachNeeded(diveBaseWv[layerIdx], layerIdx === 0 ? diveCracks : 0, layerIdx);
        if (need === 0) wallGlow = 0.65 + 0.35 * Math.sin(now / 70);
        else {
          const ratio = V.impactOf(s) / need;
          if (ratio >= 1) wallGlow = 0.65 + 0.35 * Math.sin(now / 70);
          else if (ratio >= 0.72) wallGlow = ((ratio - 0.72) / 0.28) * 0.52;
        }
      }
      worldOpts.t = now; worldOpts.simT = gt; worldOpts.theme = th; worldOpts.wind = Math.min(1, windAmt); worldOpts.crossed = s.done;
      worldOpts.target = target; worldOpts.hook = s.hook; worldOpts.sweet = isSweet; worldOpts.hookFlash = hookFlash; worldOpts.squash = squash;
      worldOpts.acornsGot = s.acorns; worldOpts.leavesUsed = s.leaves; worldOpts.snapped = s.snap;
      worldOpts.falls = (!diveOn || layerIdx === 0) ? falls : null;
      worldOpts.nemesis = ghostsOn && (!diveOn || layerIdx === 0) ? nem : null;
      worldOpts.shakeHook = hkObj && hkObj.tw != null ? Math.min(1, s.hookT / V.TWIG_T) : 0;
      worldOpts.wallTex = curWallTex; worldOpts.wallGlow = wallGlow;
      worldOpts.entryScars = diveOn && layerIdx > 0 ? diveScars[layerIdx] : null;
      if (vineLive && tvDraw === null) { if (tvList.length || ((B.vineInfo() || {}).stubs || []).length) tvBuild(); if (!tvDraw) tvDraw = false; } // false = checked, nothing to draw (no per-frame lookups)
      const tvd = vineLive && (!diveOn || layerIdx === 0) ? (tvDraw || null) : null;
      worldOpts.tv = tvd; worldOpts.tvStubs = tvd ? tvd.stubs : null;
      R.world(ctx, v, c, C, worldOpts);
      if (shards.length && shardTex) {
        for (let i = shards.length - 1; i >= 0; i--) {
          const sh = shards[i]; sh.t += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.vy += 980 * dt; sh.rot += sh.spin * dt;
          if (sh.t >= sh.d) { shards[i] = shards[shards.length - 1]; shards.pop(); }
        }
        R.drawShards(ctx, v, shards, shardTex);
      }
      if (fever > 0.01) R.flowRays(ctx, v, now, fever, fever, th, beat);
      mark.world = performance.now() - pf0;
      // calm ghost: draw ONLY your 1 primary rival on screen (all others stay quietly on the top progress hairline)
      if (ghostsOn && GH.length && (!diveOn || layerIdx === 0)) {
        const g = GH[0];
        const q = R.pathAtOut(g.path, gt, ghostPt);
        if (!q.end) {
        // Mid-flight overtake celebration when you sling past your active rival or Gold ghost!
        if (s.started && !s.dead && !finished && s.x > 520) {
          if (q.x > s.x + 20) ghostWasBehind = true;
          else if (ghostWasBehind && s.x > q.x + 28 && (ghostPassedAt < 0 || s.t - ghostPassedAt > 2.2)) {
            ghostWasBehind = false; ghostPassedAt = s.t;
            const gName = g.label.split(' · ')[0];
            SFX.overtake && SFX.overtake(); buzz(16);
            rings.push({ x: s.x, y: s.y, t: 0, d: 0.55, col: '#ffd45e', r0: 16, r1: 86 });
            info({ x: s.x, y: s.y - 54, text: gName === 'Gold ghost' ? '⚡ Ahead of Gold!' : `⚡ Passed ${gName}!`, col: '#b07b00', t: 0, small: true });
          }
        }
        const near = Math.abs(q.x - s.x) < 420, alG = s.started ? 0.42 : 0.3;
        const gh = g.hooks || C.hooks; if (q.hk >= 0 && gh[q.hk]) { const ghk = gh[q.hk], py = V.hookPosY(ghk, gt); R.vine(ctx, v, ghk.x, py, q.x, q.y, alG * 0.6, th.night ? '#cfe0c8' : '#ffffff'); }
        ghostHedgeOpts.hat = g.hat; ghostHedgeOpts.tint = th.night ? '#cbb7a0' : null;
        R.hedgehog(ctx, v, q.x, q.y, q.x / V.R, 0.9, alG, ghostHedgeOpts);
        const ty = v.Y(q.y) - 34 * Math.max(0.62, k), tx = v.X(q.x);
        if (near && s.started && Math.abs(q.x - s.x) > 30) {
          const gLbl = g._short || (g._short = g.label.split(' · ')[0]);
          R.tag(ctx, gLbl, tx, ty, g.col, 0.75);
        }
        }
      }
      mark.ghosts = performance.now() - pf0;
      // trail ribbon (gold when you're in flow; batched into 5 smooth stepped buckets from zero-alloc ring buffer)
      if (trailLen > 2) {
        const hot = s.flow >= 3, rk = V.R * Math.max(0.62, k) * (hot ? 1.3 : 0.9), maxA = hot ? 0.75 : 0.5, L = trailLen - 1;
        ctx.strokeStyle = hot ? '#ffce54' : th.night ? '#fff0c8' : '#ffffff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const B = 5;
        for (let b = 0; b < B; b++) {
          const i0 = Math.floor(b * L / B), i1 = Math.floor((b + 1) * L / B); if (i1 <= i0) continue;
          const a = (b + 0.8) / B; ctx.globalAlpha = a * maxA; ctx.lineWidth = rk * a;
          const t0 = (trailHead + i0) % TRAIL_CAP;
          ctx.beginPath(); ctx.moveTo(v.X(trailX[t0]), v.Y(trailY[t0]));
          for (let i = i0 + 1; i <= i1; i++) { const ti = (trailHead + i) % TRAIL_CAP; ctx.lineTo(v.X(trailX[ti]), v.Y(trailY[ti])); }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (sw) { drawSwarm(now, v); }
      // you
      drawRibbon(v);
      if (s.hook < 0) sweet = null;
      if (!sw && s.hook >= 0) {
        const hkC = C.hooks[s.hook], px = hkC.x, py = V.hookPosY(hkC, gt), gr = hkC.tv ? 1 : V.grade(s.vx, s.vy);
        // the release telegraph (learners only): the gold stretch of this swing where letting go is a Perfect
        sweet = telegraph ? predictSweet() : null;
        if (sweet) { sweetOpts.near = Math.max(0, Math.min(1, 1 - sweet.eta / 45)); sweetOpts.inside = sweet.eta === 0; sweetOpts.t = now; sweetOpts.night = th.night; R.sweetPath(ctx, v, sweet.pts, sweetOpts); }
        // Canopy Fever (flow 5 only): the vine itself pulses gold on the beat
        if (fever > 0.5 && gr !== 2 && vineU >= 1) { vineGlowOpts.u = vineU; vineGlowOpts.wob = wob; vineGlowOpts.t = now; vineGlowOpts.wraps = s.wraps; vineGlowOpts.w = 2.2; R.vine(ctx, v, px, py, rx, ry, 0.18 + 0.3 * beat, '#ffd45e', vineGlowOpts); }
        // in the Perfect window the whole vine glows gold, so you can time the release out of the corner of your eye
        if (gr === 2 && vineU >= 1) { vineGlowOpts.u = vineU; vineGlowOpts.wob = wob; vineGlowOpts.t = now; vineGlowOpts.wraps = s.wraps; vineGlowOpts.w = 3.6; R.vine(ctx, v, px, py, rx, ry, 0.9, '#ffd45e', vineGlowOpts); }
        vineMainOpts.u = vineU; vineMainOpts.wob = wob; vineMainOpts.t = now; vineMainOpts.coil = s.wraps ? 0 : s.len0 - s.len; vineMainOpts.wraps = s.wraps;
        R.vine(ctx, v, px, py, rx, ry, 1, hkC.tv ? '#ff5a1f' : null, vineMainOpts);
        // where you'd fly if you let go now: gold when it's a Perfect release (batched into 2 alpha tiers: 4 fills instead of 14!)
        const m = hkC.tv ? 1 : gr === 2 ? 1.10 : gr === 1 ? 1.05 : 1.02, vx = s.vx * m, vy = s.vy * m;
        if (vx > 0) {
          const rr0 = (gr === 2 ? 3.4 : 2.4) * Math.max(0.75, k), rrOut = rr0 + 1.6, baseA = gr === 2 ? 0.95 : 0.55;
          const dotCol = gr === 2 ? '#ffd45e' : '#ffffff';
          for (let tier = 0; tier < 2; tier++) {
            const i0 = tier === 0 ? 1 : 4, i1 = tier === 0 ? 3 : 7;
            ctx.globalAlpha = baseA * (tier === 0 ? 0.78 : 0.38);
            ctx.fillStyle = '#1f2b2255'; ctx.beginPath();
            for (let i = i0; i <= i1; i++) { const tt = i * 0.045, sx0 = v.X(rx + vx * tt), sy0 = v.Y(ry + vy * tt + 0.5 * V.G * tt * tt); ctx.moveTo(sx0 + rrOut, sy0); ctx.arc(sx0, sy0, rrOut, 0, Math.PI * 2); }
            ctx.fill();
            ctx.fillStyle = dotCol; ctx.beginPath();
            for (let i = i0; i <= i1; i++) { const tt = i * 0.045, sx0 = v.X(rx + vx * tt), sy0 = v.Y(ry + vy * tt + 0.5 * V.G * tt * tt); ctx.moveTo(sx0 + rr0, sy0); ctx.arc(sx0, sy0, rr0, 0, Math.PI * 2); }
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
      if (!s.dead && !sw) {
        const hot = fever > 0.5, cvx = coast ? coast.vx : s.vx, cvy = coast ? coast.vy : s.vy;
        hedgeScarf.vx = cvx; hedgeScarf.vy = cvy; hedgeScarf.t = now;
        hedgeScarf.col = hot ? '#ffce54' : '#d9483a'; hedgeScarf.edge = hot ? '#a8740a' : '#9c2b22';
        hedgeOpts.hat = B.S.me.hat;
        hedgeOpts.tilt = Math.max(-0.3, Math.min(0.3, -s.vx / 3000));
        hedgeOpts.stretch = s.curl ? 0 : Math.min(0.22, stretch + (s.hook < 0 && s.started ? Math.min(0.12, spd / 12000) : 0)) + ss;
        hedgeOpts.dir = Math.atan2(cvy, cvx);
        hedgeOpts.ruffle = s.flow >= 3 ? now / 60 : 0;
        let fc = faceT > 0 ? face : null;
        if (!fc && s.started) { if (s.hook >= 0 && sweet && sweet.eta < 40) fc = 'focus'; else if (s.hook < 0 && !finished && s.y > V.FLOOR - 150 && s.vy > 450) fc = 'startle'; }
        hedgeOpts.face = finished && !(faceT > 0 && face === 'startle') ? 'joy' : fc;
        if (s.hook >= 0) {
          const hkH = C.hooks[s.hook];
          let px = hkH.x, py = V.hookPosY(hkH, gt);
          if (s.wraps) { const w = s.wraps[s.wraps.length - 1]; px = w[0]; py = w[1]; }
          const tgt = Math.atan2(px - rx, -(py - ry)); let dA = tgt - rotD; dA -= Math.round(dA / (2 * Math.PI)) * 2 * Math.PI; rotD += dA * Math.min(1, rdt * 22);
          hedgeOpts.hang = rotD;
        } else {
          if (s.started) rotD += s.vx * rdt / V.R;
          hedgeOpts.hang = null;
        }
        hedgeOpts.curl = !!s.curl;
        R.hedgehog(ctx, v, rx, ry + (s.started ? 0 : Math.sin(now / 300) * 2), s.started ? rotD : 0, 1, 1, hedgeOpts);
      } else if (s.dead && !sw && deadT < 0.35) R.hedgehog(ctx, v, s.x, s.y, 0, 1, 1 - deadT / 0.35, { wince: true, hat: B.S.me.hat });
      const kMin = Math.max(0.62, k);
      for (let i = rings.length - 1; i >= 0; i--) {
        const q = rings[i]; q.t += dt;
        if (q.t > q.d) { rings[i] = rings[rings.length - 1]; rings.pop(); continue; }
        const u = Math.min(1, q.t / q.d), r = (q.r0 + (q.r1 - q.r0) * (1 - (1 - u) * (1 - u))) * kMin;
        ctx.globalAlpha = 1 - u; ctx.strokeStyle = q.col; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.arc(v.X(q.x), v.Y(q.y), r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (parts.length > 420) parts.splice(0, parts.length - 420);
      const usePartSpr = R.usesStrips && R.usesStrips(W);
      const flDr = Math.exp(-dt * 2.4);
      // Batch confetti quads (BOTH desktop & mobile) AND mobile circle/leaf particles into 3 alpha tiers per color!
      const pBuckets = !usePartSpr && parts.length > 0 ? (frame._pb || (frame._pb = new Map())) : null;
      if (pBuckets) { for (const b of pBuckets.values()) { b[0].length = 0; b[1].length = 0; b[2].length = 0; } }
      const flBuckets = parts.length > 0 ? (frame._flb || (frame._flb = new Map())) : null;
      let hasFl = false;
      if (flBuckets) { for (const b of flBuckets.values()) { b[0].length = 0; b[1].length = 0; b[2].length = 0; } }
      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i]; q.t += dt;
        if (q.t > q.d) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        if (q.fl) { // paper confetti: batched manual rotated quads (zero ctx.save/restore, ~6-12 fills instead of 110!)
          q.vx *= flDr; q.vy = q.vy * flDr + 520 * dt; q.x += (q.vx + Math.sin(q.t * 6 + q.ph) * 70) * dt; q.y += q.vy * dt; q.rot += q.spin * dt;
          const cx = v.X(q.x), cy = v.Y(q.y); if (cx < -20 || cx > W + 20 || cy < -20 || cy > H + 20) continue;
          const hw = q.r * 1.1 * kMin, hh = Math.max(0.4, q.r * 0.65 * kMin * Math.abs(Math.cos(q.t * 9 + q.ph)));
          const cs = Math.cos(q.rot), sn = Math.sin(q.rot), dx1 = cs * hw, dy1 = sn * hw, dx2 = -sn * hh, dy2 = cs * hh;
          const alF = Math.max(0, Math.min(1, (q.d - q.t) / 0.6));
          let fb = flBuckets.get(q.col);
          if (!fb) { fb = [[], [], []]; flBuckets.set(q.col, fb); }
          const ti = alF < 0.35 ? 0 : alF < 0.72 ? 1 : 2;
          fb[ti].push(cx - dx1 - dx2, cy - dy1 - dy2, cx + dx1 - dx2, cy + dy1 - dy2, cx + dx1 + dx2, cy + dy1 + dy2, cx - dx1 + dx2, cy - dy1 + dy2);
          hasFl = true; continue;
        }
        q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 1100 * dt;
        const cx = v.X(q.x), cy = v.Y(q.y); if (cx < -24 || cx > W + 24 || cy < -24 || cy > H + 24) continue;
        const alP = Math.max(0, 1 - q.t / q.d), pr = q.r * kMin;
        if (usePartSpr) {
          // Desktop: single unified particle sprite atlas (0 save/restore, 0 path masks!)
          ctx.globalAlpha = alP;
          if (R.drawPartSprite && R.drawPartSprite(ctx, q.col, !!q.leaf, cx, cy, pr, q.t * 8)) continue;
          ctx.fillStyle = q.col; ctx.beginPath();
          if (q.leaf) ctx.ellipse(cx, cy, pr * 1.6, pr * 0.8, q.t * 8, 0, Math.PI * 2);
          else ctx.arc(cx, cy, pr, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Mobile/iOS: bucket by color + 3 alpha tiers into flat numeric arrays
          let b = pBuckets.get(q.col);
          if (!b) { b = [[], [], []]; pBuckets.set(q.col, b); }
          const ti = alP < 0.34 ? 0 : alP < 0.68 ? 1 : 2;
          const arr = b[ti];
          arr.push(cx, cy, pr, q.leaf ? q.t * 8 : -1);
        }
      }
      if (hasFl) {
        for (const [col, fb] of flBuckets) {
          ctx.fillStyle = col;
          for (let ti = 0; ti < 3; ti++) {
            const arr = fb[ti]; if (!arr.length) continue;
            ctx.globalAlpha = ti === 0 ? 0.28 : ti === 1 ? 0.62 : 0.96; ctx.beginPath();
            for (let j = 0; j < arr.length; j += 8) {
              ctx.moveTo(arr[j], arr[j + 1]); ctx.lineTo(arr[j + 2], arr[j + 3]);
              ctx.lineTo(arr[j + 4], arr[j + 5]); ctx.lineTo(arr[j + 6], arr[j + 7]); ctx.closePath();
            }
            ctx.fill();
          }
        }
      }
      if (pBuckets) {
        const TIER_A = [0.24, 0.54, 0.88];
        for (const [col, b] of pBuckets) {
          ctx.fillStyle = col;
          for (let ti = 0; ti < 3; ti++) {
            const arr = b[ti]; if (!arr.length) continue;
            ctx.globalAlpha = TIER_A[ti]; ctx.beginPath();
            for (let j = 0; j < arr.length; j += 4) {
              const cx = arr[j], cy = arr[j + 1], pr = arr[j + 2], rot = arr[j + 3];
              if (rot >= 0) { ctx.moveTo(cx + pr * 1.6, cy); ctx.ellipse(cx, cy, pr * 1.6, pr * 0.8, rot, 0, Math.PI * 2); }
              else { ctx.moveTo(cx + pr, cy); ctx.arc(cx, cy, pr, 0, Math.PI * 2); }
            }
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      let placedN = 0;
      for (let pi = 0; pi < pops.length; pi++) {
        const q = pops[pi]; q.t += dt; const life = q.big ? 1.6 : 0.9;
        // the big finish timestamp bows out as the finish card opens, so the two never overlap
        if (q.big && cardAt && !q.out) { q.out = 1; q.t = Math.max(q.t, life - 0.3); }
        const a = Math.max(0, Math.min(1, (life - q.t) / 0.45)), sc = q.big ? Math.min(1.15, 0.5 + q.t * 5) - Math.max(0, Math.min(0.15, (q.t - 0.13) * 1.5)) : 1;
        const alphaP = q.big ? a : Math.max(0, 1 - q.t / 0.9);
        const lh = q.big ? 36 : q.small ? 17 : 24;
        if (usePartSpr && !q.big && R.popSprite) {
          const basePx = q.small ? 13 : 20, wt = 800, lw = 4;
          const sp = q._sp || (q._sp = R.popSprite(q.text, q.col, th.night, basePx, wt, lw));
          if (sp) {
            const hw = sp.hw * sc, mx = Math.max(70, hw + 10), xx = Math.max(mx, Math.min(W - mx, v.X(q.x)));
            let yy = v.Y(q.y) - q.t * 34;
            for (let g = 0; g < 6; g++) {
              let hit = false;
              for (let j = 0; j < placedN; j++) { const o = j * 4; if (Math.abs(placedBuf[o] - xx) < placedBuf[o + 2] + hw && Math.abs(placedBuf[o + 1] - yy) < (placedBuf[o + 3] + lh) * 0.5) { hit = true; break; } }
              if (!hit) break;
              yy -= lh;
            }
            if (placedN < 12) { const o = placedN * 4; placedBuf[o] = xx; placedBuf[o + 1] = yy; placedBuf[o + 2] = hw; placedBuf[o + 3] = lh; placedN++; }
            ctx.globalAlpha = alphaP;
            const dw = sp.w * sc, dh = sp.h * sc;
            ctx.drawImage(sp.cv, xx - dw * 0.5, yy - dh * 0.5 - basePx * 0.3 * sc, dw, dh);
            continue;
          }
        }
        ctx.globalAlpha = alphaP; ctx.font = `${q.big ? 900 : 800} ${Math.round((q.big ? 30 : q.small ? 13 : 20) * sc)}px ${R.FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = q.big ? 6 : 4; ctx.lineJoin = 'round'; ctx.strokeStyle = th.night ? '#1d2b45' : '#fffaf0';
        const hw = (!q.big && q._hw != null) ? q._hw : (q._hw = ctx.measureText(q.text).width / 2 + 6), mx = Math.max(70, hw + 10), xx = Math.max(mx, Math.min(W - mx, v.X(q.x)));
        let yy = v.Y(q.y) - q.t * (q.big ? 18 : 34); if (q.big) yy = Math.max(118, Math.min(H * 0.42, yy)); // under the clock, clear of the card
        // newer labels step up above older ones instead of printing on top of them
        for (let g = 0; g < 6; g++) {
          let hit = false;
          for (let j = 0; j < placedN; j++) { const o = j * 4; if (Math.abs(placedBuf[o] - xx) < placedBuf[o + 2] + hw && Math.abs(placedBuf[o + 1] - yy) < (placedBuf[o + 3] + lh) * 0.5) { hit = true; break; } }
          if (!hit) break;
          yy -= lh;
        }
        if (placedN < 12) { const o = placedN * 4; placedBuf[o] = xx; placedBuf[o + 1] = yy; placedBuf[o + 2] = hw; placedBuf[o + 3] = lh; placedN++; }
        ctx.strokeText(q.text, xx, yy); ctx.fillStyle = th.night ? '#ffe98a' : q.col; ctx.fillText(q.text, xx, yy);
      }
      ctx.globalAlpha = 1; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > (pops[i].big ? 1.6 : 0.9)) pops.splice(i, 1);
      ctx.restore();
      // progress: a hairline at the very top with everyone on it
      { const x0 = 0, x1 = W, L = C.len - V.START.x, px = q => x0 + (x1 - x0) * Math.max(0, Math.min(1, (q - V.START.x) / L));
        ctx.fillStyle = th.night ? '#ffffff22' : '#00000014'; ctx.fillRect(0, 0, W, 3);
        ctx.fillStyle = (diveOn && layerIdx > 0) ? '#ff7a33' : (s.flow >= 3 ? '#ffce54' : th.night ? '#cfe0c8' : '#3f8a42'); ctx.fillRect(0, 0, px(s.x), 3);
        if ((!diveOn || layerIdx === 0) && farX > V.START.x + 60) { const fx = px(farX); ctx.fillStyle = th.night ? '#ffffffb0' : '#1f2a1fa0'; ctx.fillRect(fx - 1, 0, 2, 7); ctx.beginPath(); ctx.moveTo(fx + 1, 1); ctx.lineTo(fx + 7, 3.5); ctx.lineTo(fx + 1, 6); ctx.fill(); }
        if (!diveOn || layerIdx === 0) for (let gi = 0; gi < GH.length; gi++) { const g = GH[gi]; R.pathAtOut(g.path, gt, ghostPt); ctx.fillStyle = g.col; ctx.fillRect(px(ghostPt.x) - 1, 0, 2, 6); } }
      if (fade > 0) { ctx.fillStyle = th.night ? `rgba(18,29,51,${fade * 0.6})` : `rgba(255,250,240,${fade * 0.6})`; ctx.fillRect(0, 0, W, H); }
      if (flash > 0) { ctx.fillStyle = th.night ? `rgba(255,236,190,${flash * 0.28})` : `rgba(255,252,238,${flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
      if (shatterFlash > 0) { ctx.fillStyle = `rgba(255,244,208,${shatterFlash * (calm ? 0.32 : 0.62)})`; ctx.fillRect(0, 0, W, H); }
      // Canvas-rendered compact clock pill + 5 flow pips (pixel-identical to .clock, ZERO per-frame DOM mutations!)
      // Always stays compact (88x50) centered at top so Call-out .rule sits cleanly below as its own chip, and hides when finish card opens.
      if (clkRect && !cardAt) {
        const cw = 88, ch = 50, cx = clkRect.x + (clkRect.w - cw) / 2, cy = clkRect.y, fv = s.flow >= V.FLOWMAX && !finished;
        const cp = usePartSpr && R.clockPillSprite ? R.clockPillSprite(th.night, fv) : null;
        if (cp) {
          ctx.drawImage(cp.cv, cx - cp.pad, cy - cp.pad, cp.w, cp.h);
        } else {
          ctx.fillStyle = th.night ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.07)';
          R.rr(ctx, cx, cy + 2, cw, ch, 18); ctx.fill();
          ctx.fillStyle = th.night ? 'rgba(19,32,56,0.82)' : 'rgba(255,255,255,0.82)';
          R.rr(ctx, cx, cy, cw, ch, 18); ctx.fill();
          if (fv) {
            ctx.strokeStyle = th.night ? '#ffd45e' : '#e8a91c'; ctx.lineWidth = 2;
            R.rr(ctx, cx, cy, cw, ch, 18); ctx.stroke();
          }
        }
        ctx.font = `900 24px ${R.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = th.night ? '#f3efe0' : '#1f2b22';
        ctx.fillText((diveOn ? (finished ? diveTotalT : diveTotalT + s.t) : s.t).toFixed(2), cx + cw / 2, cy + 21);
        ctx.textBaseline = 'alphabetic';
        const py = cy + 40, sp = 10, x0 = cx + cw / 2 - (V.FLOWMAX - 1) * sp / 2;
        const onCol = s.flow >= 3 ? '#e8a91c' : (th.night ? '#79d684' : '#327c3b');
        const offCol = th.night ? 'rgba(255,255,255,0.22)' : 'rgba(31,43,34,0.16)';
        const pr = fv ? 3.2 + 0.7 * beat : 3.2;
        if (s.flow > 0) {
          ctx.fillStyle = onCol; ctx.beginPath();
          for (let i = 0; i < Math.min(V.FLOWMAX, s.flow); i++) { const px = x0 + i * sp; ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, Math.PI * 2); }
          ctx.fill();
        }
        if (s.flow < V.FLOWMAX) {
          ctx.fillStyle = offCol; ctx.beginPath();
          for (let i = Math.max(0, s.flow); i < V.FLOWMAX; i++) { const px = x0 + i * sp; ctx.moveTo(px + 2.8, py); ctx.arc(px, py, 2.8, 0, Math.PI * 2); }
          ctx.fill();
        }
      }
      mark.draw = performance.now() - pf0;
      hud();
      mark.total = performance.now() - pf0; mark.at = now; mark.rx = rx; mark.sx = s.x; if (trackPerf) PERF.frames.push(mark);
      if (winCount > 0) winJs[(winI + WIN_N - 1) % WIN_N] = mark.total;
      // Debug 5-tap perf HUD stays in lightweight DOM (updates 4x/sec only when toggled on; avoids 60Hz CoreText font-switch stalls on iOS canvas)
      if (perfHudOn && perfEl && now - lastPerfDraw > 250) {
        lastPerfDraw = now;
        const cnt = Math.max(1, winCount);
        const dts = Array.from(winDt.subarray(0, cnt)).sort((a, b) => a - b);
        const jss = Array.from(winJs.subarray(0, cnt)).sort((a, b) => a - b);
        const p50 = dts[Math.floor(cnt * 0.5)] || 0, p95 = dts[Math.floor(cnt * 0.95)] || 0, js95 = jss[Math.floor(cnt * 0.95)] || 0;
        const fps = p50 > 0 ? Math.round(1000 / p50) : 0, dropPct = Math.round(100 * winDrops / cnt);
        const stOn = R.usesStrips ? (R.usesStrips(W) ? 1 : 0) : 0;
        perfEl.textContent = `${VER} · ${fps}fps p50:${p50.toFixed(1)} p95:${p95.toFixed(1)}ms (${dropPct}%>20)\njs95:${js95.toFixed(1)}ms · ${cv.width}x${cv.height}@${dpr}x ios:${IS_IOS ? 1 : 0} str:${stOn} ${narrow ? 'calm' : 'wide'}`;
      }
      rafId = requestAnimationFrame(frame);
    }
    // On Desktop (useStrips), pre-size & pre-warm GPU strips/sprites during open() so Frame 0 has zero texture-upload spike;
    // on Mobile/iOS (str:0, zero strips), let ResizeObserver size asynchronously so open() stays instant (<15ms).
    if (R.usesStrips && R.usesStrips(root.innerWidth || 0)) {
      resize();
      if (W && H && !gpuWarmed) { gpuWarmed = true; R.uploadWarm && R.uploadWarm(ctx, diveOn ? diveLayers : [c], diveOn ? diveWalls : null, W); }
    }
    started = true; wakeRun();
    root.__vp = { get s() { return s; }, get finished() { return finished; }, get layerIdx() { return layerIdx; }, get diveOn() { return diveOn; }, get C() { return C; }, get c() { return c; }, GH, setHold: x => { hold = x; }, autoplay, autoplayLogs };
    return el;
  }
  root.VP = { open };
})(this);
