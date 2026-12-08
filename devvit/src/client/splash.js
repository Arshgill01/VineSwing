// Ultra-lean inline feed card for Reddit's splash.html (~3.5 KB vs 80 KB full app shell).
// Shares the browser-cached engine.min.js + app.min.css + local fonts with game.html so Play taps open instantly.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, D = root.VS_DATA, H = root.VS_HOST || {};
  const app = document.getElementById('app');
  if (!app || !V || !R || !D) return;

  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = t => t == null ? '—' : Number(t).toFixed(2) + 's';
  const num = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  const PLAY_ICO = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

  const LOGGED_IN = !!H.username;
  const COURSES = D.courses || [];
  const EPOCH_DAY = Math.floor(Date.UTC(2026, 11, 9) / 86_400_000);
  const PLAYTEST_C1_DAY = Math.floor(Date.UTC(2026, 11, 2) / 86_400_000);
  const HAND_ORDER = ['c1', 'c6', 'bonus_night', 'c5', 'c3', 'c2', 'c7', 'c4'];
  const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const curDay = typeof H.utcDay === 'number' ? H.utcDay : Math.floor(Date.now() / 86_400_000);

  function scheduleId(d) {
    const gen = COURSES.map(x => x.id).filter(id => /^g\d+$/.test(id)).sort((a, b) => +a.slice(1) - +b.slice(1));
    const pool = [], seen = new Set(), has = id => COURSES.some(x => x.id === id);
    const push = id => { if (has(id) && !seen.has(id)) { seen.add(id); pool.push(id); } };
    for (const id of HAND_ORDER) push(id);
    for (let i = 0; i < gen.length && pool.length < 21; i++) push(gen[i]);
    if (!pool.length) return 'c1';
    if (d === PLAYTEST_C1_DAY && has('c1')) return 'c1';
    return pool[((d - EPOCH_DAY) % pool.length + pool.length) % pool.length];
  }
  function dayInfo(d) {
    const dt = new Date(d * 86_400_000);
    return { wd: WEEK[dt.getUTCDay()], dateStr: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) };
  }

  const dailyId = H.dailyId || scheduleId(curDay);
  const c = COURSES.find(x => x.id === dailyId) || COURSES[0];
  if (!c) return;
  const di = dayInfo(curDay);
  const dv = H.dive || null;
  const prevDate = (dv && dv.prevDateStr) || dayInfo(curDay - 1).dateStr;
  const isArch = !!H.isArchive;

  let localBest = null;
  try {
    const key = 'vs-save-v4' + (LOGGED_IN ? ':' + H.username : ':guest');
    const raw = localStorage.getItem(key) || (LOGGED_IN ? localStorage.getItem('vs-save-v3:' + H.username) : null);
    if (raw) {
      const sv = JSON.parse(raw);
      const r = sv && sv.runs && sv.runs[c.id];
      if (r && typeof r.best === 'number') localBest = r.best;
    }
  } catch (e) { }

  // Single-line Core Hook byline on the soil band (lost post > beaten ghost > owner > vine > dive > unclaimed)
  function inlineByline() {
    const lost = Array.isArray(H.lost) && H.lost[0] ? H.lost[0] : null;
    if (lost && LOGGED_IN) {
      return `<div class="stage-by mine">👑 u/${esc(lost.by)} took your ${esc(lost.dateStr)} post <span class="dim">· ${fmt(lost.t)}</span></div>`;
    }
    if (H.calledOut && LOGGED_IN && H.calledOut.by && H.calledOut.by !== H.username) {
      const tb = H.calledOut;
      return `<div class="stage-by mine">⚔ u/${esc(tb.by)} beat your ghost by ${Number(tb.beatBy || 0.01).toFixed(2)}s</div>`;
    }
    const vi = H.vines && H.vines.cid === c.id ? H.vines : null;
    const hv = vi && Array.isArray(vi.vines) ? vi.vines : [];
    const ow = H.owner && H.owner.by ? H.owner : null;
    if (ow) {
      const def = ow.defenses || 0, vn = hv.length && !isArch ? ` · 🌿 ${hv.length} ${hv.length === 1 ? 'vine' : 'vines'}` : '';
      const defTxt = def ? ` · ${num(def)} held off` : '';
      const isMe = !!(ow.mine || (LOGGED_IN && ow.by === H.username));
      return isMe
        ? `<div class="stage-by mine">👑 You own this post <span class="dim">· ${fmt(ow.t)}${defTxt}${vn}</span></div>`
        : `<div class="stage-by">👑 u/${esc(ow.by)} owns this post <span class="dim">· ${fmt(ow.t)}${defTxt}${vn}</span></div>`;
    }
    if (hv.length && !isArch) {
      const top = hv.slice().sort((a, b) => (b.score | 0) - (a.score | 0))[0];
      return `<div class="stage-by">🌿 u/${esc(String(top.by))}'s vine hangs today${hv.length > 1 ? ` <span class="dim">· +${hv.length - 1} more</span>` : ''}</div>`;
    }
    if (isArch && dv && dv.inBreaches > 0) {
      return `<div class="stage-by">${num(dv.inBreaches)} broke through from the next day</div>`;
    }
    if (dv && dv.breaches > 0) {
      const ld = dv.leader;
      return `<div class="stage-by">${num(dv.breaches)} broke through to ${esc(prevDate)}${ld ? ` <span class="dim">· u/${esc(ld.n)}</span>` : ''}</div>`;
    }
    if (H.holder) {
      const ld = H.holder, isMe = LOGGED_IN && ld.n === H.username;
      return isMe
        ? `<div class="stage-by mine">👑 You lead today <span class="dim">· ${fmt(ld.t)}</span></div>`
        : `<div class="stage-by">👑 u/${esc(ld.n)} leads <span class="dim">· ${fmt(ld.t)}</span></div>`;
    }
    return `<div class="stage-by"><span class="dim">Unclaimed · the first finish takes it</span></div>`;
  }

  const d0 = document.createElement('div');
  d0.innerHTML = `<div class="layer inline" data-sky="${esc(c.sky || 'dawn')}">
    <div class="stage" id="hero">
      <canvas class="cv" id="hero-cv"></canvas>
      <div class="stage-top"><div class="top">
        <div class="brand"><canvas id="sp-logo" width="52" height="52"></canvas><span class="brand-t">Vineswing</span></div>
        <div class="sp"></div>
        <span class="nav-stats">${esc(di.wd)} · ${esc(di.dateStr)}</span>
      </div></div>
      <div class="stage-soil"><div class="stage-soil-in">
        <div class="stage-tx">
          <div class="stage-kick">${isArch ? 'Archive' : "Today's course"}</div>
          <h1 class="stage-h1">${esc(c.title)}</h1>
          ${inlineByline()}
        </div>
        <div class="stage-cta">
          <button class="cta-paper" id="b-play">${PLAY_ICO} ${localBest != null ? `Swing again<span class="dock-sub">Best: ${fmt(localBest)}</span>` : 'Swing'}</button>
        </div>
      </div></div>
    </div>
  </div>`;
  const el = d0.firstChild;
  app.appendChild(el);

  // Paint brand emblem using real hedgehog art
  const lgCv = el.querySelector('#sp-logo');
  if (lgCv && R.hedgehogAt) {
    const lctx = lgCv.getContext('2d');
    lctx.setTransform(2, 0, 0, 2, 0, 0);
    R.hedgehogAt(lctx, 13, 15.6, 7.0, 0, 1, { hat: 'sprig' });
  }

  const go = ev => { try { H.expand ? H.expand(ev) : location.reload(); } catch (e) { console.error(e); } };
  const playBtn = el.querySelector('#b-play'), heroEl = el.querySelector('#hero');
  playBtn.onclick = e => { e.stopPropagation(); go(e); };
  heroEl.onclick = go;

  // Intent prefetch: 0 bytes wasted while scrolling the feed, 100-300ms head start on Play tap
  let prefetched = false;
  const warmGame = () => {
    if (prefetched) return; prefetched = true;
    const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = 'js/game-app.min.js';
    document.head.appendChild(l);
    const f = document.createElement('link'); f.rel = 'prefetch'; f.as = 'font'; f.type = 'font/woff2'; f.crossOrigin = 'anonymous'; f.href = 'fonts/fraunces-italic-latin.woff2';
    document.head.appendChild(f);
  };
  playBtn.addEventListener('pointerenter', warmGame, { passive: true, once: true });
  playBtn.addEventListener('touchstart', warmGame, { passive: true, once: true });
  heroEl.addEventListener('pointerenter', warmGame, { passive: true, once: true });
  heroEl.addEventListener('touchstart', warmGame, { passive: true, once: true });

  // Animated course preview — single rAF, pauses when hidden, zero per-frame allocations
  const cv = el.querySelector('#hero-cv');
  const IS_IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const ctx = IS_IOS ? cv.getContext('2d') : cv.getContext('2d', { alpha: false });
  const vi0 = H.vines && H.vines.cid === c.id ? H.vines : null;
  const tvL = vi0 && Array.isArray(vi0.vines) ? vi0.vines : [];
  const C = V.compile(tvL.length && V.withVines ? V.withVines(c, tvL) : c);
  const th = R.themeOf(c);
  const res = c.builderLog ? V.runLog(C, c.builderLog, { path: true }) : c.builderPlan ? V.runPlan(C, c.builderPlan, { path: true }) : null;
  const path = res && res.path ? res.path : null;
  const dur = path ? path.length / 3 / 30 + 0.5 : 8;
  const dpr0 = IS_IOS ? 1 : Math.min(2, root.devicePixelRatio || 1);
  const makeWall = () => R.bakeWall ? R.bakeWall({
    key: c.id + ':pv', sub: H.sub ? 'r/' + H.sub : 'r/Vineswing', dateStr: di.dateStr, nextDate: prevDate,
    title: c.title, breaches: (dv && dv.breaches) || 0, cracks: (dv && dv.cracks) || 0, bedrock: false,
    owner: H.owner && H.owner.by ? H.owner : null,
  }, th, dpr0) : null;
  let wallTex = makeWall();
  if (wallTex && document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready) {
    document.fonts.ready.then(() => { if (cv.isConnected) { wallTex = makeWall(); wOpts.wallTex = wallTex; } });
  }
  let tvDraw = null;
  if (tvL.length || (vi0 && Array.isArray(vi0.stubs) && vi0.stubs.length)) {
    const meta = new Map();
    for (const q of tvL) {
      const cap = q.cap || V.VINE_CAP;
      meta.set(String(q.id), { by: q.by, text: q.text, score: q.score || 0, gold: !!q.gold, left: Math.max(0, cap - (q.grabs || 0)), cap, fell: 0, mine: LOGGED_IN && q.by === H.username });
    }
    tvDraw = { meta, tags: new Map(), stubs: vi0 && Array.isArray(vi0.stubs) && vi0.stubs.length ? vi0.stubs : null };
  }

  // Start preview solidly mid-swing (never detached on frame 1)
  let startPhase = 0;
  if (path) {
    for (let i = 15; (i + 3) * 3 + 2 < path.length; i++) {
      if (path[i * 3 + 2] >= 0 && path[(i + 3) * 3 + 2] >= 0) { startPhase = (i + 1) / 30; break; }
    }
  }
  let w = 0, h0 = 0, camX = 0, camY = null, raf = 0, t0 = performance.now() - startPhase * 1000;
  const measure = () => { const r = cv.getBoundingClientRect(); w = r.width; h0 = r.height; };
  measure();
  let ro = null;
  if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(measure); ro.observe(cv); }

  const vObj = R.view2(1, 1, 0, 0, 1);
  const pt = { x: V.START.x, y: V.START.y, hk: -1, end: false };
  const wOpts = { t: 0, simT: 0, theme: th, falls: null, nemesis: null, wallTex, wallGlow: 0, tv: tvDraw, tvStubs: tvDraw ? tvDraw.stubs : null, noFork: true, hero: true };
  const hOpts = { hat: 'sprig' };

  function draw(now) {
    raf = 0;
    if (document.hidden || !cv.isConnected) { if (!cv.isConnected && ro) ro.disconnect(); return; }
    if (!w || !h0) measure();
    if (w && h0) {
      const dpr = Math.min(2, root.devicePixelRatio || 1), pw = Math.round(w * dpr), ph = Math.round(h0 * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Pause ~650ms with the Paper Wall Nameplate framed in view before looping
      const t = ((now - t0) / 1000) % (dur + 1.35), tt = Math.min(t, dur);
      if (path) R.pathAtOut(path, tt, pt);
      else { pt.x = V.START.x; pt.y = V.START.y; pt.hk = -1; }
      const k = Math.min(h0 / 680, w / 560), vw = w / k, vh = h0 / k;
      const holdWall = wallTex && t > dur - 0.15;
      const wantX = holdWall ? Math.max(-40, C.len + 170 - vw * 0.78) : Math.max(-40, pt.x - vw * 0.36);
      const wantY = Math.min(V.FLOOR + 42 - vh, pt.y - vh * 0.44);
      if (t < 0.05 || camY == null) { camX = wantX; camY = wantY; }
      camX += (wantX - camX) * 0.08; camY += (wantY - camY) * 0.06;
      const v = R.setView2(vObj, w, h0, camX, camY, k);
      wOpts.t = now; wOpts.simT = tt; wOpts.wallGlow = wallTex && pt.x > C.len - 650 ? 0.65 : 0;
      R.world(ctx, v, c, C, wOpts);
      if (path) {
        if (pt.hk >= 0 && C.hooks[pt.hk]) {
          const hk = C.hooks[pt.hk];
          R.vine(ctx, v, hk.x, V.hookPosY(hk, tt), pt.x, pt.y, 1);
        }
        R.hedgehog(ctx, v, pt.x, pt.y, pt.x / V.R, 1, 1, hOpts);
      }
    }
    raf = requestAnimationFrame(draw);
  }
  function wake() { if (!raf && !document.hidden && cv.isConnected) raf = requestAnimationFrame(draw); }
  document.addEventListener('visibilitychange', wake);
  wake();
  if (H.journey) H.journey.ready();
})(this);
