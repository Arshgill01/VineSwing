// Ultra-lean inline feed card for Reddit's splash.html (~3 KB vs 80 KB full app shell).
// Shares the browser-cached engine.min.js + app.min.css with game.html so Play taps open instantly.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, D = root.VS_DATA, SOC = root.VSOC, H = root.VS_HOST || {};
  const app = document.getElementById('app');
  if (!app || !V || !R || !D) return;

  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = t => t == null ? '—' : Number(t).toFixed(2) + 's';
  const num = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  const PLAY_ICO = '<svg class="i " viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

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

  function postLabel() {
    return H.isArchive ? `${di.dateStr}'s post` : "today's post";
  }
  function inlineHolder() {
    const nem = H.nemesis || null;
    const folk = nem && SOC ? `<div class="folk in"><span class="nem">☠ ${esc(SOC.nemesisLine(nem))}</span></div>` : '';
    const wrap = (big, small) => `<div class="flb"><div class="holder">${big}<small>${small}</small></div>${folk}</div>`;
    const lost = Array.isArray(H.lost) && H.lost[0] ? H.lost[0] : null;
    if (lost && LOGGED_IN) {
      return wrap(`👑 <b>u/${esc(lost.by)}</b> took your <b>${esc(lost.dateStr)}</b> post`, `Their ${fmt(lost.t)} stands · take it back`);
    }
    if (H.calledOut && LOGGED_IN && H.calledOut.by && H.calledOut.by !== H.username) {
      const tb = H.calledOut;
      return wrap(`⚔ <b>u/${esc(tb.by)}</b> beat your <b>${tb.myT != null ? fmt(tb.myT) : 'ghost'}</b> by <b>${Number(tb.beatBy || 0.01).toFixed(2)}s</b>`, `Take it back · beat ${fmt(tb.t)} to reply in today's thread`);
    }
    const vi = H.vines && H.vines.cid === c.id ? H.vines : null;
    const hv = vi && Array.isArray(vi.vines) ? vi.vines : [];
    const ow = H.owner && H.owner.by ? H.owner : null;
    if (ow) {
      const P = postLabel(), def = ow.defenses || 0, vn = hv.length && !H.isArchive ? ` · 🌿 ${hv.length}` : '';
      const isMe = !!(ow.mine || (LOGGED_IN && ow.by === H.username));
      return isMe
        ? wrap(`👑 <b>You</b> own ${P}`, `${fmt(ow.t)} · 🛡 ${num(def)} held off${vn} · defend it`)
        : wrap(`👑 <b>u/${esc(ow.by)}</b> owns ${P}`, `🛡 ${num(def)} held off${vn} · beat ${fmt(ow.t)} to take it`);
    }
    if (hv.length && !H.isArchive) {
      const top = hv.slice().sort((a, b) => (b.score | 0) - (a.score | 0))[0];
      const fell = (vi.zones || []).reduce((a, z) => a + (z.fell || 0), 0);
      const tArr = top.text ? Array.from(top.text) : [];
      const snippet = tArr.length ? `“${esc(tArr.length > 34 ? tArr.slice(0, 33).join('').trimEnd() + '…' : top.text)}” · ` : '';
      return wrap(`🌿 <b>u/${esc(String(top.by))}</b>'s vine${hv.length > 1 ? ` + ${hv.length - 1} more` : ''} hang${hv.length > 1 ? '' : 's'} today`, `${snippet}${fell ? `${num(fell)} fell · ` : ''}fall, comment, become the vine`);
    }
    if (H.isArchive && dv && dv.inBreaches > 0) {
      return wrap(`🕳 <b>${num(dv.inBreaches)}</b> ${dv.inBreaches === 1 ? 'redditor' : 'redditors'} crashed into this post`, `Broken through from the next day's Dive`);
    }
    if (dv && dv.breaches > 0) {
      const ld = dv.leader;
      const sub = ld ? `Deepest: u/${esc(ld.n)} · ${ld.bedrock ? '🪨 Bedrock' : 'Depth ' + ld.depth} (${fmt(ld.t)})` : `Build momentum to shatter into ${esc(dv.prevDateStr || 'yesterday')}'s post`;
      return wrap(`💥 <b>${num(dv.breaches)}</b> ${dv.breaches === 1 ? 'redditor' : 'redditors'} shattered into <b>${esc(dv.prevDateStr || 'yesterday')}</b>`, sub);
    }
    if (H.holder) {
      const ld = H.holder, isMe = LOGGED_IN && ld.n === H.username;
      const nTh = H.threadCount || 0, nB = H.dailyCount || 0, nAll = H.allTimeCount || nB;
      if (isMe) return wrap(`You hold ${ld.allTime ? 'the record' : 'today'} at <b>${fmt(ld.t)}</b>`, ld.fromThread ? `${nTh} ${nTh === 1 ? 'ghost' : 'ghosts'} in today's thread · defend your crown` : `Swing fast to shatter into ${esc(prevDate)}'s post`);
      return ld.fromThread
        ? wrap(`Beat <b>u/${esc(ld.n)}</b>'s <b>${fmt(ld.t)}</b> Call-out`, `👑 #1 of ${nTh} ${nTh === 1 ? 'ghost' : 'ghosts'} · or shatter the wall into ${esc(prevDate)}`)
        : wrap(`Beat <b>u/${esc(ld.n)}</b>'s <b>${fmt(ld.t)}</b>`, `${nAll || nB} ${(nAll || nB) === 1 ? 'redditor' : 'redditors'} played · shatter the wall into ${esc(prevDate)}`);
    }
    return wrap(`Fall. Comment. <b>Become the vine.</b>`, `Your fall comment can hang as a rescue vine · or shatter into ${esc(prevDate)}'s post`);
  }

  const d0 = document.createElement('div');
  d0.innerHTML = `<div class="layer inline"><div class="hero" id="hero"><canvas class="cv" id="hero-cv"></canvas><span class="chip">${di.wd} · ${di.dateStr}</span>
      <div class="over"><div class="kick">The Dive · Vineswing</div><h1>${esc(c.title)}</h1><div class="by">Swing through today's post into ${esc(prevDate)}'s</div></div></div>
    ${inlineHolder()}
    <div class="pad"><button class="btn" id="b-play">${PLAY_ICO} ${localBest != null ? `Dive again · best ${fmt(localBest)}` : "Play Today's Dive"}</button><div class="tiny hint">Hold to swing · let go to fly · grab orange vines if you fall</div></div></div>`;
  const el = d0.firstChild;
  app.appendChild(el);

  const go = ev => { try { H.expand ? H.expand(ev) : location.reload(); } catch (e) { console.error(e); } };
  const playBtn = el.querySelector('#b-play'), heroEl = el.querySelector('#hero');
  playBtn.onclick = go; heroEl.onclick = go;
  // Intent prefetch: 0 bytes wasted while scrolling the feed, 100-300ms head start on Play tap
  let prefetched = false;
  const warmGame = () => {
    if (prefetched) return; prefetched = true;
    const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = 'js/game-app.min.js';
    document.head.appendChild(l);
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
  const dur = path ? path.length / 3 / 30 + 0.8 : 8;
  const dpr0 = IS_IOS ? 1 : Math.min(2, root.devicePixelRatio || 1);
  const wallTex = R.bakeWall ? R.bakeWall({
    key: c.id + ':pv', sub: H.sub ? 'r/' + H.sub : 'r/Vineswing', dateStr: di.dateStr, nextDate: prevDate,
    title: c.title, breaches: (dv && dv.breaches) || 0, cracks: (dv && dv.cracks) || 0, bedrock: false,
    owner: H.owner && H.owner.by ? H.owner : null,
  }, th, dpr0) : null;
  let tvDraw = null;
  if (tvL.length || (vi0 && Array.isArray(vi0.stubs) && vi0.stubs.length)) {
    const meta = new Map();
    for (const q of tvL) {
      const cap = q.cap || V.VINE_CAP;
      meta.set(String(q.id), { by: q.by, text: q.text, score: q.score || 0, gold: !!q.gold, left: Math.max(0, cap - (q.grabs || 0)), cap, fell: 0, mine: LOGGED_IN && q.by === H.username });
    }
    tvDraw = { meta, tags: new Map(), stubs: vi0 && Array.isArray(vi0.stubs) && vi0.stubs.length ? vi0.stubs : null };
  }

  let w = 0, h0 = 0, camX = 0, camY = null, raf = 0, t0 = performance.now();
  const measure = () => { const r = cv.getBoundingClientRect(); w = r.width; h0 = r.height; };
  measure();
  let ro = null;
  if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(measure); ro.observe(cv); }

  const vObj = R.view2(1, 1, 0, 0, 1);
  const pt = { x: V.START.x, y: V.START.y, hk: -1, end: false };
  const wOpts = { t: 0, simT: 0, theme: th, falls: null, nemesis: H.nemesis || null, wallTex, wallGlow: 0, tv: tvDraw, tvStubs: tvDraw ? tvDraw.stubs : null };
  const hOpts = { hat: 'sprig' };

  function draw(now) {
    raf = 0;
    if (document.hidden || !cv.isConnected) { if (!cv.isConnected && ro) ro.disconnect(); return; }
    if (!w || !h0) measure();
    if (w && h0) {
      const dpr = Math.min(2, root.devicePixelRatio || 1), pw = Math.round(w * dpr), ph = Math.round(h0 * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = ((now - t0) / 1000) % (dur + 1.6), tt = Math.min(t, dur);
      if (path) R.pathAtOut(path, tt, pt);
      else { pt.x = V.START.x; pt.y = V.START.y; pt.hk = -1; }
      const k = Math.min(h0 / 700, w / 560), vw = w / k, vh = h0 / k;
      const wantX = Math.max(-40, pt.x - vw * 0.42), wantY = Math.min(V.FLOOR + 50 - vh, pt.y - vh * 0.38);
      if (t < 0.05 || camY == null) { camX = wantX; camY = wantY; }
      camX += (wantX - camX) * 0.08; camY += (wantY - camY) * 0.06;
      const v = R.setView2(vObj, w, h0, camX, camY, k);
      wOpts.t = now; wOpts.simT = tt; wOpts.wallGlow = wallTex && pt.x > C.len - 650 ? 0.72 : 0;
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
