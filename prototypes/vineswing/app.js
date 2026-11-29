// Vineswing app shell: sound, icons, layers, tabs (Today / Courses / Build / You), course posts, notifications.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = t => t == null ? '—' : t.toFixed(2) + 's';
  const num = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  const pct = r => Math.round(r * 100) + '%';

  // ---------- icons ----------
  const P = {
    today: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    courses: '<rect x="3.5" y="4" width="17" height="6" rx="2"/><rect x="3.5" y="14" width="17" height="6" rx="2"/>',
    build: '<path d="M14.5 5.5l4 4M4 20l7.5-7.5M13 4l7 7-2.5 2.5-7-7z"/>',
    you: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4.2-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1112 0v5.5l1.5 2H4.5zM10 20.5a2.2 2.2 0 004 0"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5"/>',
    back: '<path d="M14.5 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', people: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M15.5 6.2a3 3 0 010 5.6M17.5 14.8c1.6.6 2.6 2 3 4.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0112 7.2a4.2 4.2 0 017.5 2.6c0 5.3-7.5 9.7-7.5 9.7z"/>',
    comment: '<path d="M4.5 6.5a2 2 0 012-2h11a2 2 0 012 2v8a2 2 0 01-2 2H10l-4.5 3.5V16.5h0a2 2 0 01-1-1.7z"/>',
    undo: '<path d="M9 7.5L4.5 12 9 16.5M5 12h9.5a5 5 0 010 10H12"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/>',
    zin: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>', zout: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/>',
    flame: '<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.7 3-5.6 3.6-9.3 2.3 1.4 3.4 3.4 3.4 5.2.8-.7 1.3-1.8 1.4-3 2.6 2.2 4.6 4.6 4.6 7.4 0 3.4-2.6 5.9-6.5 5.9z"/>',
    crown: '<path d="M4 17.5L3 8l5 4 4-6.5 4 6.5 5-4-1 9.5z"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>',
    restart: '<path d="M4.5 12a7.5 7.5 0 102.2-5.3M4.5 4.5v4h4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>',
    next: '<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>', remix: '<path d="M4 7h4.5c3 0 4 2 5.5 5s2.5 5 5.5 5H20M4 17h4.5c1.3 0 2.2-.4 3-1.1M13 8.1c.8-.7 1.7-1.1 3-1.1H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>', skull: '<path d="M12 3.5c-4.4 0-7.5 3-7.5 7 0 2.4 1.1 4 2.5 5v3h10v-3c1.4-1 2.5-2.6 2.5-5 0-4-3.1-7-7.5-7z"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/>',
    leaf: '<path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14zM5 19l7-7"/>', edit: '<path d="M4.5 19.5l1-4.5L15 5.5l3.5 3.5L9 18.5zM13 7.5l3.5 3.5"/>', sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2-5.2-1.8 5.2-1.8z"/>',
    flag: '<path d="M6 21V4M6 4.5h11l-2.5 4 2.5 4H6"/>', star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
  };
  const I = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
  const medal = (m, big) => `<span class="medal m${m} ${big ? 'big pop' : ''}">${m ? I(m === 3 ? 'crown' : 'leaf') : ''}</span>`;
  const acornRow = (n, total) => `<span class="acorns">${Array.from({ length: total || 3 }, (_, i) => `<span class="${i < n ? '' : 'off'}">🌰</span>`).join('')}</span>`;
  const MEDAL_NAME = ['', 'Finished', 'Silver', 'Gold'];

  // ---------- sound (WebAudio synth) ----------
  const SFX = (() => {
    let ac = null, out = null, nb = null, wind = null, windG = null, muted = false;
    try { muted = localStorage.getItem('vs-muted') === '1'; } catch (e) { }
    function unlock() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      wind = ac.createBufferSource(); wind.buffer = nb; wind.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6;
      windG = ac.createGain(); windG.gain.value = 0; wind.connect(f); f.connect(windG); windG.connect(out); wind.start(); wind._f = f;
    }
    const ok = () => ac && !muted && ac.state === 'running';
    function tone(f0, f1, dur, vol, type, delay) { const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); }
    function noise(dur, vol, freq, q, delay, to) { const t = ac.currentTime + (delay || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = nb; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q || 1; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random()); n.stop(t + dur + 0.02); }
    const arp = (fs, gap, vol, type) => fs.forEach((f, i) => tone(f, f, i === fs.length - 1 ? 0.5 : 0.14, vol, type || 'triangle', i * gap));
    const play = {
      hook: () => { tone(520, 880, 0.07, 0.22, 'triangle'); noise(0.05, 0.12, 3000, 2); },
      release: sp => { noise(0.22, 0.08 + sp * 0.12, 500, 0.7, 0, 1800 + sp * 1600); tone(300 + sp * 300, 500 + sp * 500, 0.12, 0.06, 'sine'); },
      bounce: () => { tone(180, 640, 0.18, 0.3, 'sine'); tone(360, 1100, 0.12, 0.1, 'triangle', 0.02); },
      boost: () => { noise(0.4, 0.22, 600, 0.8, 0, 3800); tone(400, 1200, 0.25, 0.12, 'sawtooth'); },
      acorn: () => { tone(1320, 1320, 0.07, 0.16, 'square'); tone(1760, 1760, 0.14, 0.14, 'square', 0.06); },
      splat: () => { noise(0.35, 0.35, 900, 0.6, 0, 200); tone(260, 70, 0.3, 0.3, 'sine'); },
      start: () => tone(660, 990, 0.1, 0.15, 'triangle'),
      finish: () => arp([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.08, 0.24),
      gold: () => { arp([783.99, 987.77, 1174.66, 1567.98], 0.09, 0.22); noise(0.6, 0.06, 6000, 1, 0.3); },
      pass: () => { tone(880, 880, 0.08, 0.12, 'sine'); tone(1175, 1175, 0.12, 0.1, 'sine', 0.07); },
      tap: () => tone(900, 700, 0.05, 0.08, 'triangle'),
      place: () => { tone(320, 200, 0.09, 0.22, 'triangle'); noise(0.05, 0.1, 1600, 2); },
      pick: () => tone(500, 760, 0.06, 0.1, 'triangle'),
      del: () => noise(0.18, 0.16, 2400, 0.8, 0, 500),
      ping: () => { tone(1046.5, 1046.5, 0.12, 0.12, 'sine'); tone(1568, 1568, 0.25, 0.1, 'sine', 0.09); },
      level: () => arp([523.25, 659.25, 783.99, 1046.5, 1318.5, 1568], 0.07, 0.2),
      xp: () => tone(1200, 1500, 0.05, 0.06, 'square'),
    };
    const api = { unlock, setWind(v) { if (!windG || !ok()) { if (windG) windG.gain.value = 0; return; } windG.gain.setTargetAtTime(v * 0.22, ac.currentTime, 0.08); wind._f.frequency.setTargetAtTime(400 + v * 1400, ac.currentTime, 0.1); },
      get muted() { return muted; }, toggle() { muted = !muted; try { localStorage.setItem('vs-muted', muted ? '1' : '0'); } catch (e) { } if (out) out.gain.value = muted ? 0 : 0.5; return muted; } };
    for (const k in play) api[k] = (...a) => { try { if (ok()) play[k](...a); } catch (e) { } };
    return api;
  })();
  document.addEventListener('pointerdown', () => SFX.unlock(), { capture: true });

  // ---------- layers ----------
  const app = $('#app'); const stack = [];
  function push(el, onClose) { el.classList.add('layer', 'slide'); app.appendChild(el); stack.push({ el, onClose }); return el; }
  function pop() { const L = stack.pop(); if (!L) return; L.onClose && L.onClose(); L.el.classList.add('out'); setTimeout(() => L.el.remove(), 180); refresh(); }
  function popAll() { while (stack.length) { const L = stack.pop(); L.onClose && L.onClose(); L.el.remove(); } refresh(); }
  const h = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };

  function toast(html, cls, ms) {
    const box = $('#toasts') || app.appendChild(h('<div id="toasts"></div>'));
    const t = h(`<div class="toast ${cls || ''}">${html}</div>`); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, ms || 2600);
    return t;
  }
  function busy(text) { const b = h(`<div class="busy"><div class="spin"></div><div>${esc(text)}</div></div>`); app.appendChild(b); return () => b.remove(); }

  // little hedgehog avatar canvases
  function avatar(canvas, hat, size) {
    const dpr = Math.min(2, root.devicePixelRatio || 1), s = size || 26; canvas.width = s * dpr; canvas.height = s * dpr; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R.hedgehogAt(ctx, s / 2, s * 0.6, s * 0.27, 0, 1, { hat });
  }
  function hydrate(el) {
    el.querySelectorAll('canvas[data-av]').forEach(c => avatar(c, c.dataset.av, +c.dataset.s || 26));
    el.querySelectorAll('canvas[data-strip]').forEach(cv => { const c = B.byId(cv.dataset.strip); if (!c) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, root.devicePixelRatio || 1), w = r.width || 340, hh = r.height || 62; cv.width = w * dpr; cv.height = hh * dpr; const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); R.strip(ctx, w, hh, c, B.cc(c)); });
  }

  // ---------- animated course preview (a ghost replaying the course) ----------
  const previews = new Set();
  function preview(cv, c) {
    const C = B.cc(c); let gh = null;
    try { const gs = B.ghosts(c); gh = gs.find(g => g.kind === 'leader' && g.done) || gs.find(g => g.done) || gs[0]; } catch (e) { }
    const P0 = { cv, c, C, gh, t0: performance.now(), camX: 0, alive: true };
    previews.add(P0); return P0;
  }
  function drawPreviews(now) {
    for (const P0 of previews) {
      if (!P0.cv.isConnected) { previews.delete(P0); continue; }
      const r = P0.cv.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const dpr = Math.min(2, root.devicePixelRatio || 1); if (P0.cv.width !== Math.round(r.width * dpr)) { P0.cv.width = Math.round(r.width * dpr); P0.cv.height = Math.round(r.height * dpr); }
      const ctx = P0.cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = P0.gh, dur = g ? g.path.length / 3 / 30 : 8, t = ((now - P0.t0) / 1000) % (dur + 1.2), tt = Math.min(t, dur);
      let x = V.START.x, y = V.START.y, hk = -1;
      if (g) { const i = Math.min(g.path.length / 3 - 1, Math.floor(tt * 30)) * 3; x = g.path[i]; y = g.path[i + 1]; hk = g.path[i + 2]; }
      const k = r.height / 330, vw = r.width / k, want = Math.max(-20, x - vw * 0.35), cy = Math.max(y + 60 - 330, Math.min(y - 60, (y + 240) / 2 - 165)), wantY = Math.max(-70, Math.min(V.FLOOR + 40 - 330, cy));
      if (t < 0.05 || P0.camY == null) { P0.camX = want; P0.camY = wantY; } P0.camX += (want - P0.camX) * 0.12; P0.camY += (wantY - P0.camY) * 0.1; P0.camY = Math.max(y - (r.height - 30) / k, Math.min(y - 46 / k, P0.camY)); P0.camX = Math.max(x - (r.width - 40) / k, Math.min(x - 40 / k, P0.camX));
      const v = R.view(r.width, r.height, P0.camX, 1, k, P0.camY);
      R.world(ctx, v, P0.c, P0.C, { t: now, simT: tt });
      if (hk >= 0) { const [px, py] = V.hookPos(P0.C.hooks[hk], tt); R.vine(ctx, v, px, py, x, y, 1); }
      R.hedgehog(ctx, v, x, y, x / V.R, 1, 1, { hat: g ? g.hat : 'none' });
      if (g) R.tag(ctx, g.label, v.X(x), v.Y(y) - 34 * v.k - 4, '#d0721e', 0.9);
    }
    requestAnimationFrame(drawPreviews);
  }
  requestAnimationFrame(drawPreviews);

  // ---------- shared bits ----------
  function myMedal(c) { const r = B.S.runs[c.id]; return r && r.best ? r.medal : 0; }
  function feedCard(c, opts) {
    const st = B.stats(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId();
    const tag = isDaily ? `<span class="pill daily">${I('sparkle')} Today</span>` : c.mine ? `<span class="pill mine">Yours</span>` : (B.S.day === c.day && !r ? '<span class="pill new">New</span>' : '');
    return `<button class="fc card" data-open="${c.id}"><canvas class="strip" data-strip="${c.id}"></canvas><div class="b">
      <div class="t1"><span class="nm">${esc(c.title)}</span>${tag}${r && r.best ? medal(r.medal) : ''}</div>
      <div class="meta"><span>u/${esc(c.by)}</span><span>${B.ageText(c)}</span><span>${I('people')} ${num(st.plays)}</span><span>${I('flag')} ${pct(st.rate)}</span><span>${I('heart')} ${num(st.likes)}</span>${c.remixOf ? `<span>${I('remix')} remix</span>` : ''}</div></div></button>`;
  }
  function wireOpen(el) { el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { SFX.tap(); openCourse(B.byId(b.dataset.open)); }); }
  function untilMidnight() { const d = new Date(), m = new Date(d); m.setHours(24, 0, 0, 0); const s = (m - d) / 1000; return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`; }

  // ---------- tabs ----------
  let tab = 'today';
  const root0 = h(`<div class="layer" id="home"><div class="top"><div class="brand"><canvas id="logo"></canvas><div>Vineswing<small>r/Vineswing</small></div></div><div class="sp"></div>
    <button class="ib" id="b-bell" aria-label="Notifications">${I('bell')}<span class="badge" id="bell-n" hidden></span></button><button class="ib" id="b-mute" aria-label="Sound"></button></div>
    <div class="scroll" id="view"></div>
    <nav id="tabs">${[['today', 'Today'], ['courses', 'Courses'], ['build', 'Build'], ['you', 'You']].map(([k, n]) => `<button data-tab="${k}">${I(k)}${n}</button>`).join('')}</nav></div>`);
  app.appendChild(root0); app.appendChild(h('<div id="toasts"></div>'));
  avatar($('#logo'), 'sprig', 30);
  const muteBtn = $('#b-mute'); const setMute = () => { muteBtn.innerHTML = I(SFX.muted ? 'mute' : 'sound'); }; setMute(); muteBtn.onclick = () => { SFX.toggle(); setMute(); };
  $('#b-bell').onclick = () => { SFX.tap(); openNotes(); };
  root0.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SFX.tap(); tab = b.dataset.tab; $('#view').scrollTop = 0; refresh(); });
  let feedKind = 'hot';

  function refresh() {
    root0.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const n = B.unread(), bn = $('#bell-n'); bn.hidden = !n; bn.textContent = n;
    const view = $('#view'), keep = view.scrollTop;
    view.innerHTML = ({ today: viewToday, courses: viewCourses, build: viewBuild, you: viewYou })[tab]();
    hydrate(view); wireOpen(view); (wire[tab] || (() => { }))(view);
    view.scrollTop = keep;
  }
  function viewToday() {
    const c = B.daily(), st = B.stats(c), r = B.S.runs[c.id], me = B.S.me, bd = B.board(c);
    const hot = B.list('hot').filter(x => x.id !== c.id).slice(0, 3);
    const res = r && r.best ? `<div class="you-res">${medal(r.medal)}<div style="flex:1">Your best <span class="t">${fmt(r.best)}</span><div class="tiny">#${bd.mine.rank} of ${num(st.finishes)} finishers · ${acornRow(r.acorns, B.cc(c).acorns.length)}</div></div></div>` : '';
    const posts = B.S.mine.slice(0, 2);
    return `<div class="pad row" style="justify-content:space-between;margin-top:2px"><span class="muted">Day ${B.S.day} · next in ${untilMidnight()}</span><span class="pill" style="background:${me.streak ? '#e0a42530' : '#e6dcc3'};color:${me.streak ? '#8a5d08' : 'var(--soft)'}">${I('flame')} ${me.streak ? me.streak + ' day streak' : 'Start a streak'}</span></div>
      <div class="hero card"><canvas class="cv" id="hero-cv"></canvas><div class="body">
        <span class="kicker">${I('sparkle')} Course of the Day</span>
        <h1>${esc(c.title)}</h1><div class="by">by <b>u/${esc(c.by)}</b> · top of yesterday's ${B.postsOn(B.S.day - 1)} new courses</div>
        <div class="stats"><span>${I('people')} ${num(st.plays)} runners</span><span>${I('flag')} ${pct(st.rate)} finish</span><span>${I('crown')} builder ${fmt(c.builderT)}</span></div>
        ${res}<button class="btn mt" id="b-daily">${I('play')} ${r && r.best ? 'Beat your time' : 'Play today\'s course'}</button>
        <button class="btn alt mt2" data-open="${c.id}">Leaderboard &amp; comments</button></div></div>
      ${yesterday()}
      <div class="h2">Hot on r/Vineswing <button id="b-all">See all ${I('next')}</button></div>
      <div class="feed">${hot.map(x => feedCard(x)).join('')}</div>
      <div class="h2">Make your own</div>
      <button class="card tile" id="b-mk" style="margin:0 16px;width:calc(100% - 32px);text-align:left"><div class="ic">${I('build')}</div><div class="tx"><b>Build a course</b><span>It becomes a post. Redditors race your ghost, and the best ones become Course of the Day.</span></div></button>
      ${posts.length ? `<div class="h2">Your posts</div><div class="feed">${posts.map(x => feedCard(x)).join('')}</div>` : ''}
      <div style="height:24px"></div>`;
  }
  // yesterday's course: how it ended (continuity between days)
  function yesterday() {
    const id = B.dailyId(B.S.day - 1); const y = id && B.byId(id); if (!y || B.S.day <= 34) return '';
    const bd = B.board(y), st = B.stats(y), w = bd.rows[0], r = B.S.runs[y.id];
    return `<div class="h2">Yesterday</div><button class="card tile" data-open="${y.id}" style="margin:0 16px;width:calc(100% - 32px);text-align:left"><div class="ic">${I('flag')}</div><div class="tx"><b>${esc(y.title)}</b><span>${num(st.plays)} runners · fastest u/${esc(w ? w.n : '?')} ${fmt(w && w.t)}${r && r.best ? ` · you #${bd.mine.rank}` : ' · you sat this one out'}</span></div>${r && r.best ? medal(r.medal) : ''}</button>`;
  }
  function viewCourses() {
    const L = B.list(feedKind);
    return `<div class="seg">${[['hot', 'Hot'], ['new', 'New'], ['top', 'Top'], ['hard', 'Hardest']].map(([k, n]) => `<button data-k="${k}" class="${feedKind === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="feed">${L.map(c => feedCard(c)).join('')}</div><div style="height:24px"></div>`;
  }
  function viewBuild() {
    const lv = B.level(), D0 = B.S.drafts, mine = B.S.mine;
    return `<div class="card" style="margin:6px 16px 0"><div class="steps">
        <div><i>1</i>Place pegs, mushrooms and brambles</div><div><i>2</i>Clear it yourself. Your run is the builder time</div><div><i>3</i>Post it. Redditors race your ghost, and the best courses become Course of the Day</div></div>
        <div style="padding:0 14px 14px"><button class="btn" id="b-new">${I('plus')} New course</button></div></div>
      ${D0.length ? `<div class="h2">Drafts</div><div class="feed">${D0.map(d => `<div class="card tile"><div class="ic">${I('edit')}</div><div class="tx"><b>${esc(d.title || 'Untitled draft')}</b><span>${d.items.length} pieces · ${d.cleared ? 'cleared in ' + fmt(d.cleared.t) + ', ready to post' : 'not cleared yet'}${d.remixOf ? ' · remix' : ''}</span></div><button class="ib" data-ed="${d.id}">${I('next')}</button></div>`).join('')}</div>` : ''}
      <div class="h2">Your posts</div>
      ${mine.length ? `<div class="feed">${mine.map(c => feedCard(c)).join('')}</div>` : '<div class="empty">Nothing posted yet. Your first course is one clear away.</div>'}
      <div class="h2">Pieces</div><div class="card" style="margin:0 16px">${V.PIECES.map(p => `<div class="row" style="padding:8px 14px;gap:12px;${p.lvl > lv ? 'opacity:.5' : ''}"><canvas data-icon="${p.t}" width="72" height="72" style="width:36px;height:36px"></canvas><div style="flex:1"><b style="font-size:14.5px">${p.name}</b><div class="tiny">${p.tip}</div></div>${p.lvl > lv ? `<span class="pill">${I('lock')} Lv ${p.lvl}</span>` : `<span class="pill" style="background:#3f8a421a;color:var(--leaf2)">${I('check')}</span>`}</div>`).join('')}</div>
      <div style="height:24px"></div>`;
  }
  function viewYou() {
    const me = B.S.me, li = B.levelInfo(), runs = Object.values(B.S.runs).filter(r => !r.builder);
    const golds = runs.filter(r => r.medal === 3).length, fin = runs.filter(r => r.best).length, ac = runs.reduce((a, r) => a + (r.acorns || 0), 0);
    const hatReq = h => h === 'none' ? 'Bare' : h === 'crown' ? 'Get featured' : 'Lv ' + B.HAT_AT[h];
    const hatName = { none: 'None', sprig: 'Sprig', acorn: 'Acorn cap', daisy: 'Daisy', beanie: 'Beanie', bow: 'Bow', shroom: 'Toadstool', crown: 'Crown' };
    return `<div class="card" style="margin:6px 16px 0;padding:16px;display:flex;gap:14px;align-items:center"><canvas data-av="${me.hat}" data-s="76" style="width:76px;height:76px"></canvas>
        <div style="flex:1"><div style="font-size:20px;font-weight:900">u/${esc(me.name)}</div><div class="muted">Level ${li.l} · ${me.xp} XP${li.hi ? ` · ${li.hi - me.xp} to next` : ''}</div><div class="xpbar"><i style="width:${Math.round(li.frac * 100)}%"></i></div></div></div>
      <div class="h2">Stats</div><div class="grid"><div class="st"><b>${fin}</b><span>finished</span></div><div class="st"><b>${golds}</b><span>gold</span></div><div class="st"><b>${ac}</b><span>acorns</span></div><div class="st"><b>${me.bestStreak}</b><span>top streak</span></div></div>
      <div class="h2">Hats <span class="tiny" style="text-transform:none;letter-spacing:0">others see it on your ghost</span></div>
      <div class="hats">${['none', 'sprig', 'acorn', 'daisy', 'beanie', 'bow', 'shroom', 'crown'].map(hh => { const own = me.hats.includes(hh); return `<button data-hat="${hh}" class="${me.hat === hh ? 'on' : ''} ${own ? '' : 'lock'}"><canvas data-av="${hh}" data-s="56"></canvas>${own ? hatName[hh] : hatReq(hh)}</button>`; }).join('')}</div>
      <div class="h2">Your posts</div>${B.S.mine.length ? `<div class="feed">${B.S.mine.map(c => feedCard(c)).join('')}</div>` : '<div class="empty">No posts yet.</div>'}
      <div class="proto"><p><b>Prototype controls.</b> Everyone else here is simulated on this device: generated courses, and bots that really play them (including your posts). Nothing is sent anywhere.</p>
        <div class="row"><button class="btn alt" id="b-day">${I('next')} Skip to tomorrow</button><button class="btn red" id="b-reset" style="flex:0 0 auto;width:auto;padding:14px 16px">Reset</button></div></div>`;
  }
  const wire = {
    today(v) {
      const hc = $('#hero-cv', v); if (hc) preview(hc, B.daily());
      $('#b-daily', v).onclick = () => { SFX.tap(); startRun(B.daily()); };
      $('#b-all', v).onclick = () => { tab = 'courses'; refresh(); };
      $('#b-mk', v).onclick = () => { tab = 'build'; refresh(); };
    },
    courses(v) { v.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { SFX.tap(); feedKind = b.dataset.k; refresh(); $('#view').scrollTop = 0; }); },
    build(v) {
      v.querySelectorAll('canvas[data-icon]').forEach(c => R.icon(c.getContext('2d'), c.dataset.icon, 72));
      $('#b-new', v).onclick = () => { SFX.tap(); root.VE.open(B.newDraft()); };
      v.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { SFX.tap(); root.VE.open(B.S.drafts.find(d => d.id === b.dataset.ed)); });
    },
    you(v) {
      v.querySelectorAll('[data-hat]').forEach(b => b.onclick = () => { if (!B.S.me.hats.includes(b.dataset.hat)) { toast(`${I('lock')} ${b.textContent.trim()} to unlock`); return; } SFX.pick(); B.setHat(b.dataset.hat); refresh(); });
      $('#b-day', v).onclick = () => { const done = busy('The subreddit plays overnight…'); setTimeout(() => { B.nextDay(); done(); refresh(); toast(`${I('sparkle')} Day ${B.S.day}: “${esc(B.daily().title)}” is the new Course of the Day`, '', 3200); }, 60); };
      $('#b-reset', v).onclick = () => { if (confirm('Reset all progress, drafts and posts?')) { B.reset(); popAll(); tab = 'today'; refresh(); } };
    },
  };

  // ---------- course page (= the post) ----------
  function openCourse(c) {
    if (!c) return;
    const el = h('<div></div>'); let pv = null;
    function render() {
      const st = B.stats(c), bd = B.board(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId(), C = B.cc(c), base = c.remixOf ? B.byId(c.remixOf) : null;
      const rows = bd.rows.slice(0, 8).map(x => `<div class="r"><span class="k">#${x.rank}</span><canvas class="av" data-av="${x.h}"></canvas><span class="n">u/${esc(x.n)}</span>${x.ac ? `<span class="tiny">${'🌰'.repeat(x.ac)}</span>` : ''}<span class="tm">${fmt(x.t)}</span></div>`);
      if (bd.mine) { const inTop = bd.rows.slice(0, 8).some(x => x.t > bd.mine.t); const mr = `<div class="r me"><span class="k">#${bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span>${medal(r.medal)}<span class="tm">${fmt(bd.mine.t)}</span></div>`; if (inTop) { const i = bd.rows.slice(0, 8).findIndex(x => x.t > bd.mine.t); rows.splice(i, 0, mr); rows.length = Math.min(rows.length, 9); } else rows.push('<div class="gap">···</div>', mr); }
      el.innerHTML = `<div class="top"><button class="ib back" id="x">${I('back')}</button><div class="ttl">r/Vineswing<small>${isDaily ? 'Course of the Day · ' : ''}u/${esc(c.by)} · ${B.ageText(c)}</small></div><div class="sp"></div><button class="ib" id="rmx" aria-label="Remix">${I('remix')}</button></div>
        <div class="scroll"><div class="hero card" style="margin-top:0"><canvas class="cv" id="pv"></canvas><div class="body">
          ${isDaily ? `<span class="kicker">${I('sparkle')} Course of the Day</span>` : c.mine ? '<span class="pill mine">Your post</span>' : ''}
          <h1>${esc(c.title)}</h1><div class="by">by <b>u/${esc(c.by)}</b>${base ? ` · remix of <b data-open="${base.id}" style="text-decoration:underline">${esc(base.title)}</b>` : ''}</div>
          <div class="stats"><span>${I('people')} ${num(st.plays)} played</span><span>${I('flag')} ${pct(st.rate)} finish</span><span>${I('heart')} ${num(st.likes)}</span><span>${I('restart')} ${st.tries.toFixed(1)} tries avg</span></div>
          <div class="stats" style="margin-top:6px"><span>${I('crown')} builder ${fmt(c.builderT)}</span><span>🌰 ${C.acorns.length} acorn${C.acorns.length === 1 ? '' : 's'}</span><span>${(c.len / 100).toFixed(0)}m long</span></div>
          ${r && r.best ? `<div class="you-res">${medal(r.medal)}<div style="flex:1">${MEDAL_NAME[r.medal]} · <span class="t">${fmt(r.best)}</span><div class="tiny">${c.mine ? 'your builder time' : r.medal < 3 ? `gold = beat the builder's ${fmt(c.builderT)}` : 'you beat the builder'} · ${acornRow(r.acorns, C.acorns.length)}</div></div></div>` : ''}
          <button class="btn mt" id="go">${I('play')} ${r && r.best ? 'Race again' : 'Play'}</button></div></div>
        <div class="h2">Leaderboard <span class="tiny" style="text-transform:none;letter-spacing:0">${num(bd.total)} finishers</span></div>
        <div class="card lb" style="margin:0 16px">${rows.join('') || '<div class="empty">Nobody has finished yet. Be first.</div>'}</div>
        <div class="h2">Top comments <span class="tiny" style="text-transform:none;letter-spacing:0">${I('comment')} ${st.comments} on the post</span></div>
        <div class="card" style="margin:0 16px">${B.comments(c).map(x => `<div class="cm"><div class="u">${esc(x.by)}</div><div class="x">${esc(x.text)}</div><div class="up">▲ ${x.up}</div></div>`).join('')}</div>
        <div style="padding:16px"><button class="btn alt" id="rmx2">${I('remix')} Remix this course</button><div class="tiny" style="text-align:center;margin-top:8px">Copies it into a new draft; your post will credit u/${esc(c.by)}.</div></div></div>`;
      hydrate(el); wireOpen(el);
      pv = preview($('#pv', el), c);
      $('#x', el).onclick = () => { SFX.tap(); pop(); };
      $('#go', el).onclick = () => { SFX.tap(); startRun(c); };
      $('#rmx', el).onclick = $('#rmx2', el).onclick = () => { SFX.tap(); root.VE.open(B.newDraft(c)); };
    }
    push(el); render(); el._render = render;
    const off = ev => { if (el.isConnected && (ev.kind === 'sim' && ev.id === c.id || ev.kind === 'me')) { const sc = $('.scroll', el), k = sc ? sc.scrollTop : 0; render(); const sc2 = $('.scroll', el); if (sc2) sc2.scrollTop = k; } };
    B.on(off);
  }

  // ---------- notifications ----------
  function openNotes() {
    const el = h('<div></div>');
    const ic = { play: 'people', finish: 'flag', rival: 'target', quit: 'skull', milestone: 'star', featured: 'crown', daily: 'sparkle' };
    const ago = ts => { const s = (Date.now() - ts) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + 'm ago' : Math.round(s / 3600) + 'h ago'; };
    el.innerHTML = `<div class="top"><button class="ib back" id="x">${I('back')}</button><div class="ttl">Notifications</div></div><div class="scroll"><div class="card" style="margin:4px 16px 20px">${B.S.notes.length ? B.S.notes.map(n => `<button class="note ${n.read ? '' : 'unread'}" data-open="${n.courseId || ''}"><span class="ic ${n.kind}">${I(ic[n.kind] || 'bell')}</span><span class="tx">${esc(n.text)}<small>${ago(n.ts)}</small></span></button>`).join('') : '<div class="empty">Nothing yet. Post a course and redditors will start showing up here.</div>'}</div></div>`;
    push(el, () => B.readAll()); wireOpen(el); $('#x', el).onclick = () => pop();
  }

  // live events → toasts (the subreddit reacting to you)
  B.on(ev => {
    if (ev.kind === 'note') { SFX.ping(); const t = toast(`${I(ev.nkind === 'rival' ? 'target' : ev.nkind === 'featured' ? 'crown' : 'bell')} ${esc(ev.text)}`, ev.nkind === 'featured' ? 'lv' : '', 3600); if (ev.courseId) { t.style.cursor = 'pointer'; t.onclick = () => openCourse(B.byId(ev.courseId)); } }
    if (!stack.length || ev.kind === 'note') { const n = B.unread(), bn = $('#bell-n'); if (bn) { bn.hidden = !n; bn.textContent = n; } }
  });
  B.on(ev => { if ((ev.kind === 'sim' || ev.kind === 'me') && !stack.length && tab !== 'today') refresh(); });

  // ---------- run flow ----------
  function startRun(c) { root.VP.open(c, { mode: 'play' }); }
  function xpToasts(out) {
    let d = 0; for (const [n, why] of out.xp || []) { setTimeout(() => { SFX.xp(); toast(`<b>+${n} XP</b> ${esc(why)}`, '', 2000); }, d); d += 380; }
    if (out.levelUp) setTimeout(() => { SFX.level(); const u = out.levelUp; toast(`${I('star')} Level ${u.l}!${u.pieces.length ? ' New piece: ' + u.pieces.join(', ') : ''}${u.hats.length ? ' · New hat' : ''}`, 'lv', 3800); }, d + 200);
  }

  root.VA = { get depth() { return stack.length; }, $, h, esc, fmt, num, pct, I, medal, acornRow, MEDAL_NAME, SFX, push, pop, popAll, toast, busy, avatar, hydrate, refresh, openCourse, startRun, xpToasts, feedCard, wireOpen, preview };
  B.startSim();
  refresh();
})(this);
