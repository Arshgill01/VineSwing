(function () {
  const E = window.EchoCave;
  const cv = document.getElementById('c'), cx = cv.getContext('2d');
  const statsEl = document.getElementById('stats');
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const COL = { bg: css('--bg'), ink: css('--ink'), muted: css('--muted'), echo: css('--echo'), memory: css('--memory'), map: css('--map'), bat: css('--bat'), bad: css('--bad') };
  const FONT = css('--ui');

  const cave = E.generate(20261214);
  const N = cave.COLS * cave.ROWS;
  let community = null; // computed lazily
  let mode = 0;

  let W = 0, H = 0, DPR = 1, cell = 10;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cell = W / cave.COLS;
  }
  addEventListener('resize', resize); resize();

  // ---------- run state ----------
  const own = new Float32Array(N);       // brightness of what *you* have heard this run
  const mine = new Uint8Array(N);        // cells you have charted this run
  let bat, camY, state, breath, waves, pending, charted, best = 0, crashAt = 0, shake = 0, hintAlpha = 1, flash = 0;
  function reset() {
    own.fill(0); mine.fill(0);
    bat = { x: cave.center[6], y: 6, vx: 0, vy: 0, t: 0 };
    camY = bat.y - (H * 0.38) / cell; state = 'ready'; breath = 100; waves = []; pending = []; charted = 0; flash = 0;
  }
  reset();

  function setMode(m) {
    mode = m;
    if (m === 1 && !community) community = E.fakeCommunity(cave, 200, 99);
    document.getElementById('m0').setAttribute('aria-pressed', m === 0);
    document.getElementById('m1').setAttribute('aria-pressed', m === 1);
    reset();
  }
  document.getElementById('m0').onclick = () => setMode(0);
  document.getElementById('m1').onclick = () => setMode(1);

  // ---------- input ----------
  // drag = fly (virtual stick from where your finger lands); quick tap = call; second finger = call
  const ptrs = new Map(); let stick = null;
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    if (state === 'dead') { if (performance.now() - crashAt > 450) reset(); return; }
    ptrs.set(e.pointerId, { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 });
    if (ptrs.size === 1) stick = e.pointerId; else call();
    if (state === 'ready') state = 'fly';
  });
  cv.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    p.x = e.clientX; p.y = e.clientY; p.moved = Math.max(p.moved, Math.hypot(p.x - p.sx, p.y - p.sy));
  });
  const up = (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    if (p.moved < 14 && performance.now() - p.t < 230 && state === 'fly') call();
    ptrs.delete(e.pointerId); if (stick === e.pointerId) stick = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  function call() {
    if (state !== 'fly') return;
    if (breath < 25) { waves.push({ x: bat.x, y: bat.y, r: 0, max: 2.5, fizzle: true }); return; }
    breath -= 25; hintAlpha = Math.max(0, hintAlpha - 0.5);
    const hits = E.ping(cave, bat.x, bat.y, 150, 13, null);
    const now = performance.now();
    for (const h of hits) pending.push({ i: h.i, at: now + (h.d / 45) * 1000 });
    waves.push({ x: bat.x, y: bat.y, r: 0, max: 13 });
  }

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    // reveals arrive as the sound wave reaches them
    for (let k = pending.length - 1; k >= 0; k--) {
      const p = pending[k];
      if (now >= p.at) {
        own[p.i] = 1;
        if (!mine[p.i]) { mine[p.i] = 1; if (!(mode === 1 && community.lit[p.i])) charted++; }
        pending.splice(k, 1);
      }
    }
    // own light fades to a faint memory
    for (let y = Math.max(0, Math.floor(camY) - 2), ye = Math.min(cave.ROWS, Math.ceil(camY + H / cell) + 30); y < ye; y++) {
      const o = y * cave.COLS; for (let x = 0; x < cave.COLS; x++) { const v = own[o + x]; if (v > 0.16) own[o + x] = Math.max(0.16, v - dt * 0.30); }
    }
    for (let k = waves.length - 1; k >= 0; k--) { waves[k].r += dt * 45; if (waves[k].r > waves[k].max) waves.splice(k, 1); }
    if (state === 'fly') updateBat(dt);
    breath = Math.min(100, breath + dt * 14);
    const targetCam = bat.y - (H * 0.38) / cell;
    camY += (targetCam - camY) * Math.min(1, dt * 6);
    shake *= 0.88; flash = Math.max(0, flash - dt * 2);
    draw(now);
    requestAnimationFrame(frame);
  }

  function updateBat(dt) {
    let tx = 0, ty = 3.2; // no input: drift down
    const p = stick != null ? ptrs.get(stick) : null;
    if (p && p.moved >= 8) {
      const dx = p.x - p.sx, dy = p.y - p.sy, m = Math.hypot(dx, dy), k = Math.min(1, m / 70);
      tx = dx / m * 12 * k; ty = dy / m * 12 * k;
    }
    bat.t += dt;
    bat.vx += (tx - bat.vx) * Math.min(1, dt * 6.5);
    bat.vy += (ty - bat.vy) * Math.min(1, dt * 6.5);
    bat.vy += Math.sin(bat.t * 13) * 0.6 * dt * 10 * 0.1; // wingbeat bob
    bat.x += bat.vx * dt; bat.y += bat.vy * dt;
    bat.y = Math.max(1, bat.y);
    const R = 0.3;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      if (E.isSolid(cave, bat.x + Math.cos(a) * R, bat.y + Math.sin(a) * R)) { crash(); break; }
    }
  }
  function crash() {
    state = 'dead'; crashAt = performance.now(); shake = 12; flash = 1;
    best = Math.max(best, bat.y * 0.5);
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (_) {}
    // what you hit lights up so the death reads
    for (const h of E.ping(cave, bat.x, bat.y, 60, 3, null)) own[h.i] = 1;
  }

  // ---------- draw ----------
  function draw(now) {
    cx.save();
    cx.fillStyle = COL.bg; cx.fillRect(0, 0, W, H);
    if (shake > 0.3) cx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    const y0 = Math.max(0, Math.floor(camY)), y1 = Math.min(cave.ROWS, Math.ceil(camY + H / cell) + 1);
    const sy = (y) => (y - camY) * cell;
    // daylight at the cave mouth
    if (sy(0) > -H) {
      const g = cx.createLinearGradient(0, sy(-2), 0, sy(16));
      g.addColorStop(0, 'rgba(160,190,230,0.30)'); g.addColorStop(1, 'rgba(160,190,230,0)');
      cx.fillStyle = g; cx.fillRect(0, sy(-2), W, cell * 18);
      for (let y = 0; y < 12; y++) for (let x = 0; x < cave.COLS; x++) if (cave.solid[y * cave.COLS + x]) {
        cx.fillStyle = 'rgba(160,190,230,' + (0.35 * (1 - y / 12)).toFixed(3) + ')'; cx.fillRect(x * cell, sy(y), cell - 1, cell - 1);
      }
    }
    // community map (faint)
    if (mode === 1) {
      cx.fillStyle = COL.map; cx.globalAlpha = 0.24;
      for (let y = y0; y < y1; y++) { const o = y * cave.COLS; for (let x = 0; x < cave.COLS; x++) if (community.lit[o + x] && own[o + x] < 0.2) cx.fillRect(x * cell, sy(y), cell - 1, cell - 1); }
      cx.globalAlpha = 1;
    }
    // what you heard
    for (let y = y0; y < y1; y++) {
      const o = y * cave.COLS;
      for (let x = 0; x < cave.COLS; x++) {
        const v = own[o + x]; if (v <= 0) continue;
        cx.fillStyle = v > 0.17 ? COL.echo : COL.memory; cx.globalAlpha = v > 0.17 ? v : 0.55;
        cx.fillRect(x * cell, sy(y), cell - 1, cell - 1);
      }
    }
    cx.globalAlpha = 1;
    // community labels: who charted each chamber, and where people fell
    if (mode === 1) {
      cx.font = '11px ' + FONT; cx.textAlign = 'center';
      for (const ch of cave.chambers) {
        if (ch.y < y0 - 5 || ch.y > y1 + 5) continue;
        const c = Math.round(cave.center[ch.y]); let who = -1;
        for (let dx = -8; dx <= 8 && who < 0; dx++) for (let dy = -6; dy <= 6 && who < 0; dy++) { const i = (ch.y + dy) * cave.COLS + c + dx; if (i >= 0 && i < N && community.by[i] >= 0) who = community.by[i]; }
        if (who >= 0) { cx.fillStyle = COL.map; cx.globalAlpha = 0.7; cx.fillText('charted by ' + community.names[who], W / 2, sy(ch.y)); cx.globalAlpha = 1; }
      }
      for (let di = 0; di < community.deaths.length; di += 4) {
        const d = community.deaths[di];
        if (d.y < y0 || d.y > y1) continue;
        cx.strokeStyle = 'rgba(255,93,108,0.5)'; cx.lineWidth = 1.5; const px = d.x * cell, py = sy(d.y);
        cx.beginPath(); cx.moveTo(px - 3, py - 3); cx.lineTo(px + 3, py + 3); cx.moveTo(px + 3, py - 3); cx.lineTo(px - 3, py + 3); cx.stroke();
      }
    }
    // sound waves
    for (const w of waves) {
      cx.beginPath(); cx.arc(w.x * cell, sy(w.y), w.r * cell, 0, Math.PI * 2);
      cx.strokeStyle = w.fizzle ? COL.bad : COL.echo; cx.globalAlpha = Math.max(0, 1 - w.r / w.max) * (w.fizzle ? 0.6 : 0.35); cx.lineWidth = 2; cx.stroke();
    }
    cx.globalAlpha = 1;
    drawBat(now);
    cx.restore();
    if (flash > 0) { cx.fillStyle = 'rgba(255,93,108,' + (flash * 0.25).toFixed(3) + ')'; cx.fillRect(0, 0, W, H); }
    drawOverlay();
    statsEl.innerHTML = '<b>' + Math.round(bat.y * 0.5) + ' m</b> · best ' + Math.round(best) + ' m · charted <b>' + charted + '</b> new' + (mode === 1 ? ' · 200 dove earlier today' : '');
  }

  function drawBat(now) {
    const px = bat.x * cell, py = (bat.y - camY) * cell, s = cell * 0.55;
    const flap = Math.sin(now / 55) * 0.6;
    cx.save(); cx.translate(px, py);
    const g = cx.createRadialGradient(0, 0, 0, 0, 0, s * 3); g.addColorStop(0, 'rgba(255,216,107,0.25)'); g.addColorStop(1, 'rgba(255,216,107,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, s * 3, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = state === 'dead' ? COL.bad : COL.bat;
    cx.beginPath(); cx.moveTo(0, -s * 0.3); cx.lineTo(-s * 1.4, -s * flap); cx.lineTo(-s * 0.5, s * 0.4); cx.lineTo(0, s * 0.2);
    cx.lineTo(s * 0.5, s * 0.4); cx.lineTo(s * 1.4, -s * flap); cx.closePath(); cx.fill();
    cx.restore();
    // breath ring
    cx.beginPath(); cx.arc(px, py, s * 2.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * breath / 100);
    cx.strokeStyle = breath >= 25 ? 'rgba(223,244,255,0.35)' : 'rgba(255,93,108,0.5)'; cx.lineWidth = 2; cx.stroke();
  }

  function drawOverlay() {
    cx.textAlign = 'center';
    if (state !== 'dead' && hintAlpha > 0.01) {
      cx.globalAlpha = hintAlpha; cx.fillStyle = COL.ink; cx.font = '600 16px ' + FONT;
      cx.fillText('Tap to call. Your voice lights the walls.', W / 2, H - 90);
      cx.font = '14px ' + FONT; cx.fillStyle = COL.muted; cx.fillText('Hold and drag to fly. Go deep.', W / 2, H - 66);
      cx.globalAlpha = 1;
    }
    if (state === 'dead') {
      cx.fillStyle = 'rgba(5,6,10,0.8)'; cx.fillRect(0, H / 2 - 56, W, 112);
      cx.fillStyle = COL.ink; cx.font = '700 24px ' + FONT; cx.fillText('Crashed at ' + Math.round(bat.y * 0.5) + ' m', W / 2, H / 2 - 12);
      cx.font = '14px ' + FONT; cx.fillStyle = COL.muted;
      cx.fillText('You charted ' + charted + ' new wall cells' + (mode === 1 ? ' the other 200 missed' : '') + ' · best ' + Math.round(best) + ' m', W / 2, H / 2 + 14);
      cx.fillText('Tap to dive again', W / 2, H / 2 + 38);
    }
  }

  requestAnimationFrame(frame);
})();
