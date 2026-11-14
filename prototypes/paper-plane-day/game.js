(function () {
  const P = window.PlaneSim;
  const cv = document.getElementById('c'), cx = cv.getContext('2d');
  const windsEl = document.getElementById('winds'), foldsEl = document.getElementById('folds'), hintEl = document.getElementById('hint');
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = { sky: css('--sky'), sky2: css('--sky2'), ground: css('--ground'), roof: css('--roof'), ink: css('--ink'), muted: css('--muted'),
    paper: css('--paper'), you: css('--you'), target: css('--target'), wind: css('--wind') };
  const FONT = css('--ui');

  let W = 0, H = 0, DPR = 1, PX = 20, groundY = 0;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    PX = Math.max(14, Math.min(26, H / 34)); groundY = H - 150;
  }
  addEventListener('resize', resize); resize();

  // ---------- fake community: 40 landed planes per wind ----------
  function mkRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const A = ['paper', 'sky', 'loop', 'drift', 'fold', 'crane', 'kite', 'gust', 'swift', 'pencil', 'recess', 'crease', 'glide', 'margin', 'staple', 'ink', 'notebook', 'origami'];
  const B = ['pilot', 'ace', 'kid', 'maker', 'dart', 'wing', 'runner', 'tosser', 'nerd', 'fan', 'hand', 'goose'];
  const SPREAD = [2.4, 6.5, 3.4];
  const fake = P.WINDS.map((_, w) => {
    const r = mkRng(500 + w * 31), list = [], builds = P.allBuilds();
    for (let k = 0; k < 40; k++) {
      const g = (r() + r() + r() - 1.5) * 2 * SPREAD[w];
      list.push({ x: P.TARGET_X + g + (w === 1 ? -SPREAD[w] * 0.6 : 0), name: 'u/' + A[Math.floor(r() * A.length)] + '_' + B[Math.floor(r() * B.length)] + (r() < 0.5 ? Math.floor(r() * 99) : ''),
        build: builds[Math.floor(r() * builds.length)], hue: Math.floor(r() * 360), tilt: (r() - 0.5) * 0.5 });
    }
    return list;
  });
  const mine = P.WINDS.map(() => []);

  // ---------- state ----------
  let wind = 0;
  const build = { nose: 'sharp', wings: 'delta', flaps: 'down' };
  let S = null, phase = 'aim', pull = null, tWind = 0, camX = 0, trail = [], ghosts = [], result = null, label = null, landAt = 0;
  const parts = [];
  for (let k = 0; k < 70; k++) parts.push({ x: Math.random() * 60 - 10, y: Math.random() * 30, life: Math.random() });

  function hud() {
    windsEl.innerHTML = '';
    P.WINDS.forEach((w, i) => { const b = document.createElement('button'); b.textContent = w.name; b.setAttribute('aria-pressed', i === wind);
      b.onclick = () => { wind = i; ghosts = []; resetThrow(); }; windsEl.appendChild(b); });
    foldsEl.innerHTML = '';
    [['nose', P.NOSE_KEYS, P.NOSE], ['wings', P.WING_KEYS, P.WINGS], ['flaps', P.FLAP_KEYS, P.FLAPS]].forEach(([k, keys, tbl]) => {
      const b = document.createElement('button'); b.className = 'part';
      const nm = tbl[build[k]].name.split(' ')[k === 'flaps' ? 1 : 0]; b.innerHTML = '<small>' + k + '</small>' + nm[0].toUpperCase() + nm.slice(1) + ' ▸'; b.disabled = phase === 'fly';
      b.onclick = () => { build[k] = keys[(keys.indexOf(build[k]) + 1) % keys.length]; resetThrow(); }; foldsEl.appendChild(b);
    });
  }
  function resetThrow() { phase = 'aim'; S = null; trail = []; result = null; hintEl.textContent = 'Pull back anywhere and let go to throw. Watch the wind.'; hud(); }

  // world -> screen
  const sx = (x) => (x - camX) * PX + W * 0.3;
  const sy = (y) => groundY - y * PX;

  // ---------- input ----------
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    if (phase === 'landed') { if (performance.now() - landAt > 450) { pickLabel(e.clientX, e.clientY) || resetThrow(); } return; }
    if (phase === 'aim') pull = { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, t: performance.now() };
  });
  cv.addEventListener('pointermove', (e) => { if (pull) { pull.x = e.clientX; pull.y = e.clientY; } });
  const up = () => {
    if (!pull) return;
    const p = pullVec();
    if (p.len < 14 && performance.now() - pull.t < 250) { pickLabel(pull.sx, pull.sy); pull = null; return; }
    if (p.len >= 14) {
      S = P.create(build, wind, { angle: p.angle, speed: p.speed, t0: tWind });
      phase = 'fly'; trail = []; label = null; hintEl.textContent = ''; hud();
    }
    pull = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function pullVec() {
    const dx = pull.sx - pull.x, dy = pull.y - pull.sy; // throw opposite to the drag; screen y is down
    const len = Math.hypot(dx, dy);
    let angle = Math.atan2(dy, dx); angle = Math.max(-0.6, Math.min(1.3, angle));
    return { angle, speed: Math.max(4, Math.min(15, 4 + len / 150 * 11)), len };
  }
  function pickLabel(x, y) {
    let bestD = 26, hit = null;
    for (const f of [...fake[wind], ...mine[wind]]) { const d = Math.hypot(sx(f.x) - x, sy(0) - 4 - y); if (d < bestD) { bestD = d; hit = f; } }
    label = hit ? { f: hit, at: performance.now() } : null; return !!hit;
  }

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    tWind += dt;
    if (phase === 'fly') {
      const steps = Math.round(dt / P.DT);
      for (let k = 0; k < steps && !S.done; k++) { P.step(S); if (k % 6 === 0) trail.push([S.x, S.y, S.th]); }
      tWind = S.t;
      if (S.done) land();
    }
    // camera: follow the plane, rest on the landing area
    const want = phase === 'fly' ? S.x : phase === 'landed' ? result.x - 3 : 2;
    camX += (want - camX) * Math.min(1, dt * (phase === 'fly' ? 6 : 2.5));
    // wind particles
    for (const p of parts) {
      const [wx, wy] = P.WINDS[wind].fn(p.x, p.y, tWind);
      p.x += wx * dt * 1.4; p.y += wy * dt * 1.4; p.life -= dt * 0.35;
      if (p.life <= 0 || p.x < camX - 20 || p.x > camX + 30 || p.y < 0 || p.y > 30) { p.x = camX - 12 + Math.random() * 40; p.y = Math.random() * 26; p.life = 1; }
    }
    draw(now);
    requestAnimationFrame(frame);
  }
  function land() {
    phase = 'landed'; landAt = performance.now();
    const miss = Math.abs(S.x - P.TARGET_X);
    const me = { x: S.x, name: 'you', build: { ...build }, hue: 45, tilt: (S.th % 1) * 0.3, you: true };
    mine[wind].push(me);
    const all = [...fake[wind], ...mine[wind]].map(f => Math.abs(f.x - P.TARGET_X)).sort((a, b) => a - b);
    result = { x: S.x, miss, rank: all.indexOf(miss) + 1, of: all.length, time: S.age };
    ghosts.unshift({ path: trail.slice(), name: P.buildName(build) }); ghosts = ghosts.slice(0, 3);
    hintEl.textContent = 'Tap a plane to see who threw it · tap anywhere else to throw again'; hud();
  }

  // ---------- draw ----------
  function draw(now) {
    const g = cx.createLinearGradient(0, 0, 0, groundY); g.addColorStop(0, C.sky); g.addColorStop(1, C.sky2);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // wind streaks
    cx.strokeStyle = C.wind; cx.lineWidth = 1.5;
    for (const p of parts) {
      const [wx, wy] = P.WINDS[wind].fn(p.x, p.y, tWind), m = Math.hypot(wx, wy); if (m < 0.2) continue;
      const x = sx(p.x), y = sy(p.y), l = Math.min(26, 4 + m * 4);
      cx.globalAlpha = Math.min(1, p.life * 2) * Math.min(1, m / 2); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - wx / m * l, y + wy / m * l); cx.stroke();
    }
    cx.globalAlpha = 1;
    // thermal hint: a faint column
    if (P.WINDS[wind].id === 'thermal') { cx.fillStyle = 'rgba(255,207,90,0.05)'; cx.fillRect(sx(14), 0, 6 * PX, groundY); }
    // ground, rooftop, target
    cx.fillStyle = C.ground; cx.fillRect(0, groundY, W, H - groundY);
    cx.fillStyle = C.roof; cx.fillRect(sx(-6), sy(P.ROOF.y - 0.3), 6.3 * PX, P.ROOF.y * PX);
    for (let m = 0; m <= 50; m += 5) { const x = sx(m); if (x < -20 || x > W + 20) continue; cx.fillStyle = C.muted; cx.globalAlpha = 0.5; cx.fillRect(x, groundY, 1, 6); cx.font = '10px ' + FONT; cx.textAlign = 'center'; cx.fillText(m + ' m', x, groundY + 18); cx.globalAlpha = 1; }
    const tx = sx(P.TARGET_X); cx.fillStyle = C.target; cx.fillRect(tx - 7, groundY - 22, 14, 14); cx.fillRect(tx - 1.5, groundY - 8, 3, 8);
    cx.font = '600 11px ' + FONT; cx.textAlign = 'center'; cx.fillText('mailbox', tx, groundY - 28);
    // landed planes (community + yours)
    for (const f of fake[wind]) drawLanded(f, false);
    for (const f of mine[wind]) drawLanded(f, true);
    // ghost trails of the last 3 throws, so fold combos can be compared
    ghosts.forEach((gh, i) => {
      cx.strokeStyle = ['rgba(255,207,90,0.55)', 'rgba(140,200,255,0.45)', 'rgba(255,140,200,0.4)'][i]; cx.lineWidth = 2; cx.setLineDash([5, 5]);
      cx.beginPath(); gh.path.forEach(([x, y], k) => k ? cx.lineTo(sx(x), sy(y)) : cx.moveTo(sx(x), sy(y))); cx.stroke(); cx.setLineDash([]);
      const end = gh.path[gh.path.length - 1]; if (end) { cx.fillStyle = cx.strokeStyle; cx.font = '10px ' + FONT; cx.textAlign = "left"; cx.fillText(gh.name, 16, 176 + i * 14); }
    });
    // live trail + plane
    if (phase === 'fly' || phase === 'landed') {
      cx.strokeStyle = 'rgba(247,244,236,0.5)'; cx.lineWidth = 2; cx.beginPath(); trail.forEach(([x, y], k) => k ? cx.lineTo(sx(x), sy(y)) : cx.moveTo(sx(x), sy(y))); cx.stroke();
    }
    if (phase === 'fly') drawPlane(sx(S.x), sy(S.y), S.th, build, C.paper, 1.25);
    if (phase === 'aim') {
      const ang = pull ? pullVec().angle : 0.35;
      drawPlane(sx(P.ROOF.x), sy(P.ROOF.y + 0.4), ang, build, C.paper, 1.25);
      if (pull) {
        const p = pullVec(), bx = sx(P.ROOF.x), by = sy(P.ROOF.y + 0.4), L = 20 + p.speed * 5;
        cx.strokeStyle = C.you; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(bx + Math.cos(p.angle) * L, by - Math.sin(p.angle) * L); cx.stroke();
        cx.fillStyle = C.ink; cx.font = '12px ' + FONT; cx.textAlign = 'left';
        cx.fillText(Math.round(p.angle * 180 / Math.PI) + '° · ' + p.speed.toFixed(1) + ' m/s', bx + 12, by + 30);
      }
      // gust meter at the roof
      const [wx] = P.WINDS[wind].fn(0, P.ROOF.y, tWind);
      cx.fillStyle = C.muted; cx.font = '11px ' + FONT; cx.textAlign = 'left';
      cx.fillText('wind at the roof ' + (wx >= 0 ? '→ ' : '← ') + Math.abs(wx).toFixed(1) + ' m/s', 12, sy(P.ROOF.y) - 40);
    }
    // minimap of the whole field
    drawMinimap();
    if (result) drawResult();
    if (label && now - label.at < 3500) {
      const f = label.f, x = sx(f.x), y = sy(0) - 28;
      const t1 = f.name + ' · ' + Math.abs(f.x - P.TARGET_X).toFixed(1) + ' m', t2 = P.buildName(f.build);
      cx.font = '12px ' + FONT; const w = Math.max(cx.measureText(t1).width, cx.measureText(t2).width) + 16;
      const bx = Math.max(8, Math.min(W - w - 8, x - w / 2));
      cx.fillStyle = 'rgba(20,26,38,0.92)'; cx.fillRect(bx, y - 40, w, 38);
      cx.fillStyle = C.ink; cx.textAlign = 'left'; cx.fillText(t1, bx + 8, y - 24); cx.fillStyle = C.muted; cx.fillText(t2, bx + 8, y - 9);
    }
  }
  function drawLanded(f, you) {
    const x = sx(f.x); if (x < -20 || x > W + 20) return;
    cx.save(); cx.translate(x, groundY - 3); cx.rotate(f.tilt);
    cx.fillStyle = you ? C.you : 'hsl(' + f.hue + ',45%,78%)'; cx.globalAlpha = you ? 1 : 0.8;
    cx.beginPath(); cx.moveTo(9, 0); cx.lineTo(-7, -4); cx.lineTo(-4, 0); cx.lineTo(-7, 3); cx.closePath(); cx.fill(); cx.restore(); cx.globalAlpha = 1;
  }
  function drawPlane(x, y, th, b, col, s) {
    cx.save(); cx.translate(x, y); cx.rotate(-th); cx.scale(s, s);
    const wing = { dart: [16, 3], glider: [12, 7], delta: [13, 5.5] }[b.wings];
    cx.fillStyle = col;
    cx.beginPath(); cx.moveTo(b.nose === 'blunt' ? 11 : 14, b.nose === 'blunt' ? -1 : 0); if (b.nose === 'blunt') cx.lineTo(11, 1);
    cx.lineTo(-wing[0] + 4, wing[1]); cx.lineTo(-wing[0], 0); cx.lineTo(-wing[0] + 2, -2); cx.closePath(); cx.fill();
    if (b.nose === 'weighted') { cx.fillStyle = C.you; cx.fillRect(8, -1.5, 4, 3); }
    cx.strokeStyle = col; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-wing[0], 0); cx.lineTo(-wing[0] - 3, b.flaps === 'up' ? -3 : 3); cx.stroke();
    cx.restore();
  }
  function drawMinimap() {
    const x0 = 16, x1 = W - 16, y = 62 + (window.visualViewport ? 0 : 0), m0 = -4, m1 = 50;
    const mx = (m) => x0 + (m - m0) / (m1 - m0) * (x1 - x0);
    cx.fillStyle = 'rgba(20,26,38,0.6)'; cx.fillRect(x0 - 4, y - 10, x1 - x0 + 8, 20);
    cx.fillStyle = C.target; cx.fillRect(mx(P.TARGET_X) - 1.5, y - 7, 3, 14);
    for (const f of fake[wind]) { cx.fillStyle = 'rgba(247,244,236,0.55)'; cx.fillRect(mx(f.x) - 1, y - 1, 2, 2); }
    for (const f of mine[wind]) { cx.fillStyle = C.you; cx.fillRect(mx(f.x) - 2, y - 2, 4, 4); }
    if (phase === 'fly') { cx.fillStyle = C.ink; cx.beginPath(); cx.arc(mx(S.x), y - Math.min(8, S.y * 0.6), 2.5, 0, Math.PI * 2); cx.fill(); }
  }
  function drawResult() {
    cx.fillStyle = 'rgba(20,26,38,0.85)'; cx.fillRect(0, 90, W, 66);
    cx.textAlign = 'center'; cx.fillStyle = result.miss < 1 ? C.you : C.ink; cx.font = '700 20px ' + FONT;
    cx.fillText(result.miss.toFixed(1) + ' m from the mailbox', W / 2, 118);
    cx.fillStyle = C.muted; cx.font = '13px ' + FONT;
    cx.fillText('#' + result.rank + ' of ' + result.of + ' today · ' + P.buildName(build) + ' · ' + result.time.toFixed(1) + 's aloft', W / 2, 140);
  }

  resetThrow();
  requestAnimationFrame(frame);
})();
