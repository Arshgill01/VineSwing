(() => {
  'use strict';
  const S = window.Swing, C = S.COURSE, $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d'), main = $('main');

  // ---------- ghosts: other redditors' runs of today's course ----------
  const ALL = S.ghosts(C, 60, C.day);
  const finishers = ALL.filter(g => g.done).sort((a, b) => a.t - b.t);
  const pick = [finishers[0], finishers[Math.floor(finishers.length * 0.3)], finishers[Math.floor(finishers.length * 0.6)], finishers[finishers.length - 1], ...ALL.filter(g => g.dead).slice(0, 1)].filter(Boolean);
  const GH = pick.map((g, i) => ({ ...g, hue: ['#7d5bd6', '#d0721e', '#2c8fb8', '#b8467a', '#6b6b6b'][i % 5] }));

  // ---------- sound ----------
  const SFX = (() => {
    let ac = null, out = null, nb = null, wind = null, windG = null, muted = false;
    try { muted = localStorage.getItem('vs-muted') === '1'; } catch (e) { }
    function unlock() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      wind = ac.createBufferSource(); wind.buffer = nb; wind.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6;
      windG = ac.createGain(); windG.gain.value = 0; wind.connect(f); f.connect(windG); windG.connect(out); wind.start(); wind._f = f;
    }
    const ok = () => ac && !muted && ac.state === 'running';
    function tone(f0, f1, dur, vol, type, delay) { const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); }
    function noise(dur, vol, freq, q, delay, to) { const t = ac.currentTime + (delay || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = nb; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q || 1; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random()); n.stop(t + dur + 0.02); }
    const play = {
      hook: () => { tone(520, 880, 0.07, 0.22, 'triangle'); noise(0.05, 0.12, 3000, 2); },
      release: sp => { noise(0.22, 0.08 + sp * 0.12, 500, 0.7, 0, 1800 + sp * 1600); tone(300 + sp * 300, 500 + sp * 500, 0.12, 0.06, 'sine'); },
      bounce: () => { tone(180, 640, 0.18, 0.3, 'sine'); tone(360, 1100, 0.12, 0.1, 'triangle', 0.02); },
      splat: () => { noise(0.35, 0.35, 900, 0.6, 0, 200); tone(260, 70, 0.3, 0.3, 'sine'); },
      start: () => tone(660, 990, 0.1, 0.15, 'triangle'),
      finish: () => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, f, i === 4 ? 0.6 : 0.16, 0.24, 'triangle', i * 0.08)),
      pass: () => { tone(880, 880, 0.08, 0.12, 'sine'); tone(1175, 1175, 0.12, 0.1, 'sine', 0.07); },
    };
    const api = { unlock, setWind(v) { if (!windG || !ok()) { if (windG) windG.gain.value = 0; return; } windG.gain.setTargetAtTime(v * 0.22, ac.currentTime, 0.08); wind._f.frequency.setTargetAtTime(400 + v * 1400, ac.currentTime, 0.1); },
      get muted() { return muted; }, toggle() { muted = !muted; try { localStorage.setItem('vs-muted', muted ? '1' : '0'); } catch (e) { } if (out) out.gain.value = muted ? 0 : 0.5; return muted; } };
    for (const k in play) api[k] = (...a) => { try { if (ok()) play[k](...a); } catch (e) { } };
    return api;
  })();
  const muteBtn = $('b-mute'); const setMute = m => { muteBtn.textContent = m ? '🔇' : '🔊'; }; setMute(SFX.muted);
  muteBtn.onclick = e => { e.stopPropagation(); setMute(SFX.toggle()); };

  // ---------- state ----------
  let s = S.newState(C), hold = false, acc = 0, attempts = 1, best = null, deadT = 0, doneShown = false, passed = new Set();
  let camX = 0, k = 1, W = 0, H = 0, dpr = 1, VW = 0;
  const TOP = -70, VH = 830; // visible world band
  const trail = [], parts = [], pops = [];
  let shake = 0, mushSquash = {}, hookFlash = 0, introT = 0;
  function reset() { s = S.newState(C); hold = false; trail.length = 0; deadT = 0; doneShown = false; passed.clear(); camX = 0; }
  function resize() { const r = main.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; k = H / VH; VW = W / k; }
  window.addEventListener('resize', resize);
  const X = x => (x - camX) * k, Y = y => (y - TOP) * k;

  // ---------- input: press and hold anywhere on the field ----------
  const down = e => { if (e.target.closest && (e.target.closest('#card') || e.target.closest('button'))) return; SFX.unlock(); hold = true; if (!s.started) SFX.start(); e.preventDefault && e.cancelable && e.preventDefault(); };
  const up = () => { hold = false; };
  main.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  window.addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat) { SFX.unlock(); hold = true; e.preventDefault(); } });
  window.addEventListener('keyup', e => { if (e.code === 'Space') hold = false; });

  // ---------- HUD ----------
  const fmt = t => t.toFixed(2) + 's';
  function hud() {
    $('sub').textContent = `Today's course: ${C.name} · by u/${C.by}`;
    $('hud').innerHTML = `<span class="pill">${fmt(s.t)}</span><span class="pill"><small>Try</small> ${attempts}</span>${best ? `<span class="pill"><small>Best</small> ${fmt(best)}</span>` : ''}`;
  }

  // ---------- drawing ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function backdrop() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eef6df'); g.addColorStop(1, '#f7f0dc'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // parallax hedges and trees
    const layer = (par, y, r, col, gap) => { ctx.fillStyle = col; const off = (camX * par) % gap; for (let x = -gap - off; x < VW + gap; x += gap) { ctx.beginPath(); ctx.arc((x) * k, Y(y), r * k, Math.PI, 0); ctx.fill(); ctx.fillRect(x * k - r * k, Y(y), 2 * r * k, H); } };
    layer(0.15, 520, 120, '#dcebc4', 210);
    layer(0.3, 590, 80, '#cfe3b0', 150);
    ctx.fillStyle = '#c3dc9f'; ctx.fillRect(0, Y(640), W, H);
  }
  function ground() {
    const y0 = Y(S.FLOOR);
    ctx.fillStyle = '#4b7a3a'; ctx.fillRect(0, y0, W, H - y0);
    ctx.fillStyle = '#3c6630'; for (let x = -((camX * k) % 26) - 26; x < W + 26; x += 26) { ctx.beginPath(); ctx.arc(x, y0 + 4, 15, Math.PI, 0); ctx.fill(); }
    // thorns
    ctx.fillStyle = '#8a3b2a'; for (let x = -((camX * k) % 18) - 18; x < W + 18; x += 18) { ctx.beginPath(); ctx.moveTo(x, y0 - 6); ctx.lineTo(x + 4, y0 - 15); ctx.lineTo(x + 8, y0 - 6); ctx.fill(); }
  }
  function pillar(px, top) {
    const x = X(px), w = S.PW * k, y = Y(top);
    if (x > W + 40 || x + w < -40) return;
    ctx.fillStyle = '#3c6630'; rr(x, y, w, H - y + 20, 14 * k); ctx.fill();
    ctx.fillStyle = '#4b7a3a'; rr(x + 4 * k, y + 3 * k, w - 8 * k, H - y, 12 * k); ctx.fill();
    ctx.fillStyle = '#8a3b2a';
    for (let yy = y + 10; yy < H; yy += 22 * k) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 8 * k, yy + 5 * k); ctx.lineTo(x, yy + 10 * k); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + w, yy + 8 * k); ctx.lineTo(x + w + 8 * k, yy + 13 * k); ctx.lineTo(x + w, yy + 18 * k); ctx.fill(); }
    for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += 14 * k) { ctx.beginPath(); ctx.moveTo(xx, y + 2); ctx.lineTo(xx + 5 * k, y - 9 * k); ctx.lineTo(xx + 10 * k, y + 2); ctx.fill(); }
  }
  function mushroom(mx, i) {
    const x = X(mx), y = Y(S.FLOOR), sq = mushSquash[i] || 0, w = 56 * k * (1 + sq * 0.3), h = 34 * k * (1 - sq * 0.4);
    if (x < -80 || x > W + 80) return;
    ctx.fillStyle = '#f1e4c2'; rr(x - 12 * k, y - 34 * k, 24 * k, 34 * k, 8 * k); ctx.fill();
    ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(x, y - 30 * k, w, h, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; [[-28, -42], [0, -54], [26, -40], [-10, -36]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * k * (1 + sq * 0.3), y + dy * k * (1 - sq * 0.3) + 6 * k, 5 * k, 0, Math.PI * 2); ctx.fill(); });
  }
  function peg(i, px, py, t) {
    const x = X(px), y = Y(py); if (x < -60 || x > W + 60) return;
    const isTarget = s.hook < 0 && S.target(C, s) === i && !s.dead, isHook = s.hook === i;
    ctx.fillStyle = '#6e8f4a'; ctx.beginPath(); ctx.ellipse(x + 9 * k, y - 10 * k, 9 * k, 4 * k, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a36'; ctx.beginPath(); ctx.arc(x, y, 11 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b4855a'; ctx.beginPath(); ctx.arc(x, y - 1.5 * k, 8 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff55'; ctx.beginPath(); ctx.arc(x - 3 * k, y - 4 * k, 3 * k, 0, Math.PI * 2); ctx.fill();
    if (isTarget) { ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t / 30; ctx.beginPath(); ctx.arc(x, y, (19 + Math.sin(t / 150) * 2) * k, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    if (isHook) { ctx.strokeStyle = `rgba(63,138,66,${0.5 + hookFlash * 0.5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (16 + hookFlash * 10) * k, 0, Math.PI * 2); ctx.stroke(); }
  }
  function finish() {
    const x = X(C.finish); if (x > W + 100) return;
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(x - 6 * k, Y(250), 12 * k, Y(S.FLOOR) - Y(250));
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 90 * k, Y(250), 12 * k, Y(S.FLOOR) - Y(250));
    ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 14 * k; ctx.beginPath(); ctx.arc(x + 48 * k, Y(255), 52 * k, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e0a425'; rr(x + 8 * k, Y(205), 82 * k, 26 * k, 8 * k); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${14 * k}px ui-rounded, system-ui`; ctx.textAlign = 'center'; ctx.fillText('FINISH', x + 49 * k, Y(223));
  }
  function startStump() { const x = X(C.start.x), y = Y(C.start.y + S.R); if (x < -100) return; ctx.fillStyle = '#8a5a36'; rr(x - 34 * k, y, 68 * k, Y(S.FLOOR) - y, 8 * k); ctx.fill(); ctx.fillStyle = '#c9a06f'; ctx.beginPath(); ctx.ellipse(x, y, 34 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a77f52'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 20 * k, 5 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  function vine(px, py, x, y, alpha, col) {
    const sx = X(px), sy = Y(py), ex = X(x), ey = Y(y), mx = (sx + ex) / 2 + (ey - sy) * 0.06, my = (sy + ey) / 2 + 6 * k;
    ctx.globalAlpha = alpha; ctx.strokeStyle = col || '#3f8a42'; ctx.lineWidth = 4 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
    if (!col) { ctx.fillStyle = '#5aa64a'; for (const q of [0.3, 0.6]) { const lx = sx + (ex - sx) * q, ly = sy + (ey - sy) * q + 4 * k; ctx.beginPath(); ctx.ellipse(lx + 5 * k, ly, 6 * k, 3 * k, 0.6, 0, Math.PI * 2); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }
  function hedgehog(x, y, rot, scale, alpha, tint, squash) {
    const r = S.R * k * scale; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(X(x), Y(y)); ctx.rotate(rot); if (squash) ctx.scale(1 + squash, 1 - squash);
    ctx.fillStyle = tint || '#6e4528'; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, a2 = a + Math.PI / 14; ctx.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); ctx.lineTo(Math.cos(a2) * r * 0.95, Math.sin(a2) * r * 0.95); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = tint ? tint : '#8a5a36'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ecd1a4'; ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.18, r * 0.62, r * 0.55, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#23180f'; ctx.beginPath(); ctx.arc(r * 0.95, r * 0.28, r * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.05, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e98f8f88'; ctx.beginPath(); ctx.ellipse(r * 0.4, r * 0.38, r * 0.15, r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function tag(text, x, y, col, alpha) { ctx.globalAlpha = alpha; ctx.font = '800 11px ui-rounded, system-ui'; const w = ctx.measureText(text).width + 12; ctx.fillStyle = '#fffaf0dd'; rr(X(x) - w / 2, Y(y) - 9, w, 17, 8); ctx.fill(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(text, X(x), Y(y) + 3.5); ctx.globalAlpha = 1; }
  function ghostAt(g, t) { const i = Math.min(g.path.length - 1, Math.floor(t * 30)); return { p: g.path[i], end: i >= g.path.length - 1 }; }
  function progress() {
    const x0 = 14, x1 = W - 14, y = 12, L = C.finish - C.start.x, px = v => x0 + (x1 - x0) * Math.max(0, Math.min(1, (v - C.start.x) / L));
    ctx.fillStyle = '#ffffffaa'; rr(x0, y - 3, x1 - x0, 6, 3); ctx.fill();
    for (const g of GH) { const { p } = ghostAt(g, s.t); ctx.fillStyle = g.hue; ctx.beginPath(); ctx.arc(px(p[0]), y, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#3f8a42'; ctx.beginPath(); ctx.arc(px(s.x), y, 6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
    while (acc >= S.DT) {
      acc -= S.DT;
      const wasHook = s.hook;
      const ev = S.step(C, s, hold);
      if (ev === 'hook') { SFX.hook(); hookFlash = 1; }
      if (ev === 'release') { const sp = Math.min(1, Math.hypot(s.vx, s.vy) / 1300); SFX.release(sp); for (let i = 0; i < 6; i++) parts.push({ x: s.x, y: s.y, vx: -s.vx * 0.1 + (Math.random() - 0.5) * 80, vy: -s.vy * 0.1 + (Math.random() - 0.5) * 80, t: 0, d: 0.4, col: '#7fbf5a', r: 3 }); }
      if (ev === 'bounce') { SFX.bounce(); C.mushrooms.forEach(([mx], i) => { if (Math.abs(s.x - mx) < 60) mushSquash[i] = 1; }); shake = 4; }
      if (ev === 'thorns') { SFX.splat(); shake = 10; deadT = 0.0001; for (let i = 0; i < 22; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 500, t: 0, d: 0.7, col: i % 2 ? '#8a5a36' : '#ecd1a4', r: 3 + Math.random() * 3 }); pops.push({ x: s.x, y: s.y - 50, text: ['Ouch!', 'Prickled!', 'Oof!'][attempts % 3], col: '#a3392b', t: 0 }); }
      if (ev === 'finish') { SFX.finish(); for (let i = 0; i < 50; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 700, vy: -200 - Math.random() * 600, t: 0, d: 1.4, col: ['#e0a425', '#d4412f', '#3f8a42', '#2c8fb8'][i % 4], r: 3 + Math.random() * 2 }); }
      if (s.started && !s.dead && !s.done) {
        // passing a ghost
        for (const g of GH) { if (passed.has(g.name)) continue; const { p, end } = ghostAt(g, s.t); if (!end && s.x > p[0] + 30 && s.t > 0.5) { passed.add(g.name); SFX.pass(); pops.push({ x: s.x, y: s.y - 46, text: 'passed u/' + g.name, col: '#2d6b33', t: 0, small: true }); } }
      }
    }
    if (deadT > 0) { deadT += dt; if (deadT > 0.75) { attempts++; reset(); } }
    if (s.done && !doneShown) { doneShown = true; setTimeout(showFinish, 700); }
    // camera
    const look = Math.max(-60, Math.min(140, s.vx * 0.12));
    const want = Math.max(0, s.x - VW * 0.32 + look); camX += (want - camX) * Math.min(1, dt * 6);
    if (s.started && !s.dead && !s.done) { trail.push({ x: s.x, y: s.y }); if (trail.length > 16) trail.shift(); }
    hookFlash = Math.max(0, hookFlash - dt * 4); shake = Math.max(0, shake - dt * 30);
    for (const i in mushSquash) mushSquash[i] = Math.max(0, mushSquash[i] - dt * 4);
    SFX.setWind(s.started && !s.dead && !s.done ? Math.min(1, Math.hypot(s.vx, s.vy) / 1400) : 0);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save(); if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    backdrop(); startStump();
    C.pillars.forEach(([px, top]) => pillar(px, top));
    C.mushrooms.forEach(([mx], i) => mushroom(mx, i));
    C.pegs.forEach(([px, py], i) => peg(i, px, py, now));
    finish(); ground();
    // ghosts (other redditors' runs, in sync with your clock)
    const tagged = [{ x: s.x }];
    const gs = GH.map(g => ({ g, ...ghostAt(g, s.started ? s.t : 0) })).sort((a, b) => b.p[0] - a.p[0]);
    for (const { g, p, end } of gs) {
      const free = tagged.every(q => Math.abs(q.x - p[0]) > 95);
      if (end && g.dead) { if (free) { tag('u/' + g.name + ' fell here', p[0], p[1] - 34, g.hue, 0.6); tagged.push({ x: p[0] }); } continue; }
      if (end && g.done) continue;
      if (p[2] >= 0) vine(C.pegs[p[2]][0], C.pegs[p[2]][1], p[0], p[1], 0.3, g.hue);
      hedgehog(p[0], p[1], p[0] / S.R, 0.9, 0.38, null);
      if (free && s.started) { tag('u/' + g.name, p[0], p[1] - 34, g.hue, 0.85); tagged.push({ x: p[0] }); }
    }
    // you
    trail.forEach((q, i) => { ctx.globalAlpha = (i / trail.length) * 0.35; ctx.fillStyle = '#8a5a36'; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), S.R * k * (i / trail.length) * 0.8, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (s.hook >= 0) vine(C.pegs[s.hook][0], C.pegs[s.hook][1], s.x, s.y, 1);
    if (!s.dead) hedgehog(s.x, s.y + (s.started ? 0 : Math.sin(now / 300) * 2), s.started ? s.rot : 0, 1, 1, null, 0);
    // particles & popups
    for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 1200 * dt; ctx.globalAlpha = Math.max(0, 1 - q.t / q.d); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), q.r * k, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1; for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].d) parts.splice(i, 1);
    for (const q of pops) { q.t += dt; const a = Math.max(0, 1 - q.t / 1.1); ctx.globalAlpha = a; ctx.font = `900 ${q.small ? 13 : 22}px ui-rounded, system-ui`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fffaf0'; const yy = Y(q.y) - q.t * 30; ctx.strokeText(q.text, X(q.x), yy); ctx.fillStyle = q.col; ctx.fillText(q.text, X(q.x), yy); }
    ctx.globalAlpha = 1; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > 1.1) pops.splice(i, 1);
    progress();
    if (!s.started && deadT === 0) {
      const a = 0.75 + Math.sin(now / 300) * 0.25; ctx.globalAlpha = a; ctx.font = '900 20px ui-rounded, system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#fffaf0';
      const t1 = 'Hold to grab a vine', t2 = 'let go to fly'; ctx.strokeText(t1, W / 2, H * 0.2); ctx.fillStyle = '#23402a'; ctx.fillText(t1, W / 2, H * 0.2);
      ctx.font = '800 15px ui-rounded, system-ui'; ctx.strokeText(t2, W / 2, H * 0.2 + 24); ctx.fillStyle = '#5d7a55'; ctx.fillText(t2, W / 2, H * 0.2 + 24); ctx.globalAlpha = 1;
    }
    ctx.restore();
    hud();
    requestAnimationFrame(frame);
  }

  // ---------- finish card ----------
  function showFinish() {
    const t = s.t; if (!best || t < best) best = t;
    const times = finishers.map(g => g.t).concat([t]).sort((a, b) => a - b), rank = times.indexOf(t) + 1;
    const beat = GH.filter(g => g.done && g.t > t).map(g => g.name);
    const rows = finishers.slice(0, 4).map(g => ({ n: 'u/' + g.name, t: g.t })).concat([{ n: 'You', t, me: true }]).sort((a, b) => a.t - b.t).slice(0, 5);
    if (!rows.some(r => r.me)) rows.push({ n: 'You', t, me: true });
    $('card').innerHTML = `<div class="card"><h2>Through the gate!</h2><div class="big">${fmt(t)}</div>
      <div class="line">#${rank} of ${ALL.length + 1} runners today · ${attempts} ${attempts === 1 ? 'try' : 'tries'}</div>
      <div class="line muted">Only ${Math.round(100 * (finishers.length + 1) / (ALL.length + 1))}% of redditors made it through today.</div>
      ${beat.length ? `<div class="line muted">You beat ${beat.map(n => 'u/' + n).join(', ')}</div>` : ''}
      <div class="lb">${rows.map(r => `<div class="${r.me ? 'me' : ''}"><span>${r.n}</span><span>${fmt(r.t)}</span></div>`).join('')}</div>
      <div class="line muted" style="font-size:12px">Prototype: the other runners are simulated.</div>
      <button id="c-again">Run it again</button></div>`;
    $('card').classList.remove('hidden');
    $('c-again').onclick = () => { $('card').classList.add('hidden'); attempts = 1; reset(); };
  }

  resize(); requestAnimationFrame(frame);
  window.__vs = { get s() { return s; }, setHold: v => { hold = v; }, C, GH, ALL };
})();
