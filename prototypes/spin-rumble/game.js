(function () {
  const S = window.SpinSim;
  const cv = document.getElementById('c'), cx = cv.getContext('2d');
  const daysEl = document.getElementById('days'), champEl = document.getElementById('champ');
  const hintEl = document.getElementById('hint'), partsEl = document.getElementById('parts');
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const COL = { bg: css('--bg'), floor: css('--floor'), rim: css('--rim'), ink: css('--ink'), muted: css('--muted'),
    you: css('--you'), champ: css('--champ'), hit: css('--hit'), bad: css('--bad'), good: css('--good') };

  let W = 0, H = 0, DPR = 1, scale = 1, ox = 0, oy = 0;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scale = Math.min(W * 0.44, (H - 220) * 0.46); ox = W / 2; oy = H / 2 + 10;
  }
  addEventListener('resize', resize); resize();
  const P = (x, y) => [ox + x * scale, oy + y * scale];

  // ---------- state ----------
  let day = 0;
  const build = { tip: 'flat', ring: 'attack', core: 'rCenter' };
  let M = null, phase = 'aim'; // aim | battle | over
  let pull = null; // {sx, sy, x, y}
  let steer = null; // {sx, sy, x, y}
  let acc = 0, last = performance.now(), hitStop = 0, shake = 0, slowmo = 0;
  const sparks = [], trails = [[], []];
  let result = null, resultAt = 0, lastLaunch = null;

  function newMatch() {
    M = S.createMatch(day, S.CHAMPION, { build: { ...build }, launch: { angle: -Math.PI / 2, power: 0.8, releaseTick: 1e9 } });
    phase = 'aim'; result = null; sparks.length = 0; trails[0].length = 0; trails[1].length = 0; slowmo = 0;
    hintEl.textContent = 'Pull back anywhere and let go to launch. Watch where the champion is.';
    renderHud();
  }

  // ---------- HUD ----------
  function renderHud() {
    daysEl.innerHTML = '';
    S.BOWLS.forEach((b, i) => {
      const el = document.createElement('button'); el.textContent = b.name; el.setAttribute('aria-pressed', i === day);
      el.onclick = () => { day = i; newMatch(); }; daysEl.appendChild(el);
    });
    const c = S.CHAMPION;
    champEl.innerHTML = 'Champion <b>' + c.user + '</b> · ' + S.buildName(c.build) + ' · reign ' + c.reign;
    partsEl.innerHTML = '';
    [['tip', S.TIP_KEYS, S.TIPS], ['ring', S.RING_KEYS, S.RINGS], ['core', S.CORE_KEYS, S.CORES]].forEach(([k, keys, tbl]) => {
      const el = document.createElement('button'); el.className = 'part';
      el.innerHTML = '<small>' + k + '</small>' + tbl[build[k]].name + ' ▸';
      el.disabled = phase === 'battle';
      el.onclick = () => { build[k] = keys[(keys.indexOf(build[k]) + 1) % keys.length]; newMatch(); };
      partsEl.appendChild(el);
    });
  }

  // ---------- input ----------
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    if (phase === 'over') { if (performance.now() - resultAt > 500) newMatch(); return; }
    if (phase === 'aim') pull = { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY };
    else if (phase === 'battle') steer = { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY };
  });
  cv.addEventListener('pointermove', (e) => {
    if (pull) { pull.x = e.clientX; pull.y = e.clientY; }
    if (steer) { steer.x = e.clientX; steer.y = e.clientY; }
  });
  const endPtr = () => {
    if (pull && phase === 'aim') {
      const p = pullVec();
      if (p.len > 0.12) {
        lastLaunch = { angle: p.angle, power: p.power };
        M.releaseTick = M.tick; M.chalLaunch = { angle: p.angle, power: p.power, releaseTick: M.tick };
        phase = 'battle'; hintEl.textContent = 'Drag to lean your top. Leaning costs spin.'; renderHud();
      }
    }
    pull = null; steer = null;
  };
  cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);

  function pullVec() {
    const dx = pull.sx - pull.x, dy = pull.sy - pull.y; // launch opposite to the drag
    const len = Math.hypot(dx, dy) / (scale * 0.95);
    return { angle: Math.atan2(dy, dx), power: Math.min(1.15, len), len };
  }
  function steerVec() {
    if (!steer) return null;
    const dx = (steer.x - steer.sx) / 55, dy = (steer.y - steer.sy) / 55, m = Math.hypot(dx, dy);
    return m > 1 ? [dx / m, dy / m] : [dx, dy];
  }

  // ---------- loop ----------
  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (hitStop > 0) { hitStop -= dt; dt = 0; }
    if (slowmo > 0) { slowmo -= dt; dt *= 0.3; }
    if (phase !== 'over') {
      acc += dt;
      while (acc >= S.DT) {
        acc -= S.DT;
        S.step(M, phase === 'battle' ? steerVec() : null);
        for (const ev of M.events) onEvent(ev);
        if (M.done) { finish(); break; }
        if (hitStop > 0) { acc = 0; break; }
      }
    }
    for (let i = 0; i < 2; i++) {
      const T = M.tops[i]; if (!T.released) continue;
      trails[i].push([T.x, T.y]); if (trails[i].length > 26) trails[i].shift();
    }
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k]; s.life -= Math.max(dt, 0.004); s.x += s.vx * Math.max(dt, 0.004); s.y += s.vy * Math.max(dt, 0.004); s.vx *= 0.92; s.vy *= 0.92;
      if (s.life <= 0) sparks.splice(k, 1);
    }
    shake *= 0.86;
    draw();
    requestAnimationFrame(frame);
  }

  function onEvent(ev) {
    if (ev.type === 'hit') {
      const m = Math.min(3, ev.mag);
      hitStop = 0.03 + 0.05 * m; shake = Math.min(14, 3 + 5 * m);
      for (let k = 0; k < 8 + m * 10; k++) {
        const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random() * 1.4) * (0.6 + m * 0.5);
        sparks.push({ x: ev.x, y: ev.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.25 + Math.random() * 0.35 });
      }
      if (navigator.vibrate) try { navigator.vibrate(Math.round(10 + m * 12)); } catch (_) {}
    } else if (ev.type === 'wall') { shake = Math.max(shake, 2 + ev.mag * 2); }
    else if (ev.type === 'ringout' || ev.type === 'topple') { slowmo = 0.9; shake = 10; }
  }

  function finish() {
    phase = 'over'; resultAt = performance.now();
    const won = M.winner === 1;
    const how = { ringout: won ? 'Knocked out of the bowl' : 'Knocked out of the bowl', topple: won ? 'Out-spun' : 'Spun out', outlast: 'Outlasted at the bell', double: 'Both fell, closest spin wins', forfeit: 'Champion fell' }[M.how] || M.how;
    result = { won, how, t: M.tAfter };
    hintEl.textContent = 'Tap to fight again · change a part below';
    renderHud();
  }

  // ---------- draw ----------
  function draw() {
    cx.save();
    cx.fillStyle = COL.bg; cx.fillRect(0, 0, W, H);
    if (shake > 0.3) cx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    const bowl = M.bowl;
    // floor with depth rings
    for (let k = 6; k >= 1; k--) {
      cx.beginPath(); cx.arc(ox, oy, scale * k / 6, 0, Math.PI * 2);
      cx.fillStyle = shadeFloor(k / 6); cx.fill();
    }
    if (bowl.ice) {
      cx.save(); cx.beginPath(); cx.arc(ox, oy, scale, 0, Math.PI * 2); cx.clip();
      cx.fillStyle = 'rgba(150,210,255,0.10)'; cx.fillRect(ox - scale, oy - scale, (bowl.ice.x1 + 1) * scale, scale * 2);
      cx.restore();
    }
    if (bowl.ridge) {
      cx.beginPath(); cx.arc(ox, oy, bowl.ridge.r * scale, 0, Math.PI * 2);
      cx.strokeStyle = COL.rim; cx.lineWidth = bowl.ridge.w * scale * 1.2; cx.globalAlpha = 0.7; cx.stroke(); cx.globalAlpha = 1;
    }
    if (bowl.tilt[0] || bowl.tilt[1]) { // downhill arrow
      cx.strokeStyle = 'rgba(233,236,245,0.18)'; cx.lineWidth = 3; cx.beginPath();
      cx.moveTo(ox - scale * 0.35, oy); cx.lineTo(ox + scale * 0.35, oy); cx.lineTo(ox + scale * 0.25, oy - scale * 0.08);
      cx.moveTo(ox + scale * 0.35, oy); cx.lineTo(ox + scale * 0.25, oy + scale * 0.08); cx.stroke();
    }
    // wall with gaps
    cx.lineWidth = 7; cx.lineCap = 'round';
    const gaps = bowl.gaps.map(([c, w]) => [c - w / 2, c + w / 2]).sort((a, b) => a[0] - b[0]);
    cx.strokeStyle = COL.rim;
    let a0 = gaps[gaps.length - 1][1] - Math.PI * 2;
    for (const [g0, g1] of gaps) { cx.beginPath(); cx.arc(ox, oy, scale, a0, g0); cx.stroke(); a0 = g1; }
    for (const [g0, g1] of gaps) { cx.beginPath(); cx.arc(ox, oy, scale * 1.04, g0, g1); cx.strokeStyle = 'rgba(255,93,108,0.55)'; cx.lineWidth = 3; cx.stroke(); }
    // trails
    for (let i = 0; i < 2; i++) {
      const tr = trails[i]; if (tr.length < 2) continue;
      cx.beginPath(); tr.forEach(([x, y], k) => { const [px, py] = P(x, y); k ? cx.lineTo(px, py) : cx.moveTo(px, py); });
      cx.strokeStyle = i ? 'rgba(255,179,64,0.25)' : 'rgba(95,199,255,0.25)'; cx.lineWidth = 3; cx.stroke();
    }
    // tops
    M.tops.forEach((T, i) => drawTop(T, i));
    // sparks
    for (const s of sparks) { const [px, py] = P(s.x, s.y); cx.fillStyle = COL.hit; cx.globalAlpha = Math.min(1, s.life * 3); cx.fillRect(px - 1.5, py - 1.5, 3, 3); }
    cx.globalAlpha = 1;
    // aiming UI
    if (phase === 'aim') drawAim();
    if (phase === 'battle' && steer) {
      cx.strokeStyle = 'rgba(255,179,64,0.5)'; cx.lineWidth = 2;
      cx.beginPath(); cx.arc(steer.sx, steer.sy, 55, 0, Math.PI * 2); cx.stroke();
      const v = steerVec(); cx.beginPath(); cx.arc(steer.sx + v[0] * 55, steer.sy + v[1] * 55, 14, 0, Math.PI * 2); cx.fillStyle = 'rgba(255,179,64,0.6)'; cx.fill();
    }
    if (phase === 'battle') drawTimer();
    cx.restore();
    if (result) drawResult();
  }
  function shadeFloor(f) { const l = 14 + (1 - f) * 10; return 'hsl(228,22%,' + l + '%)'; }

  function drawTop(T, i) {
    if (!T.released) { // challenger waiting at the launch spot
      const [px, py] = P(0, 0.86);
      cx.globalAlpha = 0.55; cx.beginPath(); cx.arc(px, py, T.rad * scale, 0, Math.PI * 2); cx.fillStyle = COL.you; cx.fill(); cx.globalAlpha = 1;
      return;
    }
    if (!T.alive && T.out) return;
    const [px, py] = P(T.x, T.y), r = T.rad * scale, col = i ? COL.you : COL.champ;
    // spin meter
    cx.beginPath(); cx.arc(px, py, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, T.w));
    cx.strokeStyle = col; cx.globalAlpha = 0.6; cx.lineWidth = 3; cx.stroke(); cx.globalAlpha = 1;
    // body: ring shape hints at the part
    cx.save(); cx.translate(px, py); cx.rotate(T.phase);
    cx.beginPath();
    if (T.build.ring === 'attack') { for (let k = 0; k < 3; k++) { const a = k * 2.094; cx.lineTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12); cx.lineTo(Math.cos(a + 1.05) * r * 0.78, Math.sin(a + 1.05) * r * 0.78); } cx.closePath(); }
    else if (T.build.ring === 'wobble') { cx.ellipse(r * 0.12, 0, r * 1.08, r * 0.82, 0, 0, Math.PI * 2); }
    else if (T.build.ring === 'defense') { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); }
    else cx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
    cx.fillStyle = col; cx.globalAlpha = T.alive ? 1 : 0.4; cx.fill();
    cx.strokeStyle = COL.bg; cx.lineWidth = 2;
    for (let k = 0; k < 3; k++) { const a = k * 2.094; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); cx.stroke(); }
    cx.beginPath(); cx.arc(0, 0, r * 0.25, 0, Math.PI * 2); cx.fillStyle = COL.bg; cx.fill();
    cx.restore(); cx.globalAlpha = 1;
  }

  function drawAim() {
    const [lx, ly] = P(0, 0.86);
    if (!pull) {
      cx.fillStyle = COL.muted; cx.font = '12px ' + css('--ui'); cx.textAlign = 'center';
      cx.fillText('your top', lx, ly + scale * 0.2);
      return;
    }
    const p = pullVec();
    const lp = S.launchParams(p.power);
    const len = 30 + p.power * scale * 0.5;
    cx.strokeStyle = COL.you; cx.lineWidth = 4; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(lx + Math.cos(p.angle) * len, ly + Math.sin(p.angle) * len); cx.stroke();
    // rip meter: 0..1.15 with sweet spot shading
    const mx = W / 2 - 110, my = oy + scale + 34, mw = 220;
    cx.fillStyle = COL.floor; cx.fillRect(mx, my, mw, 10);
    cx.fillStyle = 'rgba(123,228,149,0.35)'; cx.fillRect(mx + mw * 0.72 / 1.15, my, mw * 0.23 / 1.15, 10);
    cx.fillStyle = p.power > 0.95 ? COL.bad : COL.you; cx.fillRect(mx, my, mw * Math.min(1, p.power / 1.15), 10);
    cx.fillStyle = COL.muted; cx.font = '11px ' + css('--ui'); cx.textAlign = 'center';
    cx.fillText('rip ' + Math.round(lp.w * 100) + '% spin · ' + (p.power > 0.95 ? 'over-pulled' : p.power < 0.6 ? 'weak' : 'good'), W / 2, my + 26);
  }
  function drawTimer() {
    cx.fillStyle = COL.muted; cx.font = '12px ' + css('--ui'); cx.textAlign = 'center';
    cx.fillText(M.tAfter.toFixed(1) + 's', ox, oy - scale - 14);
  }
  function drawResult() {
    cx.fillStyle = 'rgba(18,20,27,0.78)'; cx.fillRect(0, oy - 60, W, 120);
    cx.textAlign = 'center';
    cx.fillStyle = result.won ? COL.good : COL.bad; cx.font = '700 26px ' + css('--ui');
    cx.fillText(result.won ? 'You beat ' + S.CHAMPION.user : 'Champion holds', W / 2, oy - 12);
    cx.fillStyle = COL.ink; cx.font = '14px ' + css('--ui');
    cx.fillText(result.how + ' · ' + result.t.toFixed(1) + 's' + (result.won ? ' · your top would be the new champion' : ' · reign ' + (S.CHAMPION.reign + 1)), W / 2, oy + 16);
    cx.fillStyle = COL.muted; cx.font = '12px ' + css('--ui');
    if (lastLaunch) cx.fillText('launch: power ' + lastLaunch.power.toFixed(2) + ' · angle ' + Math.round(lastLaunch.angle * 180 / Math.PI) + '°', W / 2, oy + 40);
  }

  newMatch();
  requestAnimationFrame(frame);
})();
