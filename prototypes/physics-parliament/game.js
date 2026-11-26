// Physics Parliament: page layer (input, rendering, HUD). Physics lives in sim.js (PPSim).
(function () {
  'use strict';
  const S = window.PPSim;
  const DESC = {
    up: 'The ball falls toward the ceiling.',
    bouncy: 'Glass still breaks, but the ball rebounds off it.',
    small: 'Ball is half size. Harder to hit anything.',
    sticky: 'Ball stops dead on any wall or shelf.',
    magnet: 'Unbroken bulbs pull the ball in.',
    wind: 'A steady wind pushes everything right.',
    slick: 'No air drag; walls barely slow the ball.',
    split: 'First bulb hit splits the ball in two.',
    heavy: 'Ball falls harder and ploughs through glass.',
    moving: 'Bulbs sway while the ball is in flight.',
  };
  const VOTES = { up: '41–12', bouncy: '33–20', small: '28–19', sticky: '25–24', magnet: '52–9', wind: '30–11', slick: '37–16', split: '44–8', heavy: '22–21', moving: '35–18' };
  const AUTHORS = { up: 'u/apple_falls_up', bouncy: 'u/glasshouse', small: 'u/marble_dad', sticky: 'u/tarpit', magnet: 'u/lodestone', wind: 'u/eastwind', slick: 'u/ice_rink', split: 'u/mitosis', heavy: 'u/leadfoot', moving: 'u/pendulum' };

  const qs = new URLSearchParams(location.search);
  let laws = (qs.get('laws') || 'up,bouncy,small').split(',').filter(id => id in S.LAW_INDEX).slice(0, 3);
  while (laws.length < 3) { const f = S.LAWS.find(l => !laws.includes(l.id)); laws.push(f.id); }
  let layoutSeed = +(qs.get('layout') || 23);

  const $ = id => document.getElementById(id);
  const cv = $('cab'), ctx = cv.getContext('2d');
  let scale = 1, dpr = 1;

  let game, layout, phase, timeLeft, timerOn, drag, trails, paths, fx, shake, acc, lastT;

  function lawObj(id) { return S.LAWS[S.LAW_INDEX[id]]; }
  function reset() {
    layout = S.makeLayout(layoutSeed);
    game = S.newGame(layout, laws);
    phase = 'aim'; timeLeft = 20; timerOn = false; drag = null; trails = []; paths = []; fx = []; shake = 0; acc = 0;
    $('result').hidden = true;
    renderStrip(); hud();
  }

  // ---------- Law strip and picker ----------
  function seal(l, big) { return `<span class="seal${big ? ' big' : ''}" style="--c:${l.color}">${l.code}</span>`; }
  function renderStrip() {
    $('strip').innerHTML = laws.map((id, i) => {
      const l = lawObj(id);
      return `<button class="plaque" data-slot="${i}">${seal(l)}<span class="pl-t"><b>${l.name}</b><i>passed ${VOTES[id]}</i></span></button>`;
    }).join('');
    $('layoutNo').textContent = '#' + layoutSeed;
  }
  let pickSlot = 0;
  $('strip').addEventListener('click', e => {
    const b = e.target.closest('.plaque'); if (!b || phase === 'flight') return;
    pickSlot = +b.dataset.slot; openPicker();
  });
  function openPicker() {
    $('pickTitle').textContent = 'Replace “' + lawObj(laws[pickSlot]).name + '”';
    $('pickGrid').innerHTML = S.LAWS.map(l => {
      const inUse = laws.includes(l.id) && laws[pickSlot] !== l.id;
      return `<button class="pick${laws[pickSlot] === l.id ? ' cur' : ''}" data-id="${l.id}" ${inUse ? 'disabled' : ''}>${seal(l, true)}<span><b>${l.name}</b><i>${DESC[l.id]}</i></span></button>`;
    }).join('');
    $('picker').hidden = false;
  }
  $('pickGrid').addEventListener('click', e => {
    const b = e.target.closest('.pick'); if (!b || b.disabled) return;
    laws[pickSlot] = b.dataset.id; $('picker').hidden = true; reset();
  });
  $('pickClose').onclick = () => { $('picker').hidden = true; };
  $('prev').onclick = () => { layoutSeed = Math.max(1, layoutSeed - 1); reset(); };
  $('next').onclick = () => { layoutSeed++; reset(); };
  $('again').onclick = () => reset();
  $('nextCab').onclick = () => { layoutSeed++; reset(); };
  $('resetBtn').onclick = () => reset();

  // ---------- HUD ----------
  function hud() {
    const left = S.FLICKS - game.flick + (phase === 'flight' ? 0 : 0);
    $('flicks').innerHTML = Array.from({ length: S.FLICKS }, (_, i) => `<span class="dot${i < left ? ' on' : ''}"></span>`).join('');
    $('bulbs').textContent = `${game.broken}/${S.BULBS}`;
    $('timer').textContent = timeLeft.toFixed(1) + 's';
    $('timer').classList.toggle('low', timeLeft < 5);
  }

  // ---------- Sizing ----------
  function fit() {
    const st = $('stage'), w = st.clientWidth, h = st.clientHeight;
    scale = Math.min(w / S.W, h / S.H);
    dpr = window.devicePixelRatio || 1;
    cv.style.width = S.W * scale + 'px'; cv.style.height = S.H * scale + 'px';
    cv.width = Math.round(S.W * scale * dpr); cv.height = Math.round(S.H * scale * dpr);
  }
  window.addEventListener('resize', fit);

  // ---------- Input: pull back anywhere, release to flick ----------
  const MAX_PULL = () => Math.min(190, S.H * scale * 0.3);
  function aimFrom(d) {
    const dx = d.x0 - d.x, dy = d.y0 - d.y, len = Math.hypot(dx, dy);
    return { angle: Math.atan2(dy, dx), power: Math.min(1, len / MAX_PULL()), len };
  }
  cv.addEventListener('pointerdown', e => {
    if (phase !== 'aim') return;
    cv.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
    if (!timerOn) timerOn = true;
  });
  cv.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY; } });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX; drag.y = e.clientY;
    const a = aimFrom(drag); drag = null;
    if (a.power < 0.12) return;            // too short: treat as cancel
    fire(a.angle, a.power);
  };
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', () => { drag = null; });

  function fire(angle, power) {
    if (phase !== 'aim') return;
    timerOn = true;
    S.launch(game, angle, power);
    trails = game.balls.map(() => []);
    paths.push([]);
    phase = 'flight';
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    hud();
  }

  function endFlight() {
    if (game.broken >= S.BULBS || game.flick >= S.FLICKS || timeLeft <= 0) finish();
    else phase = 'aim';
    hud();
  }
  function finish() {
    phase = 'done'; timerOn = false;
    const cleared = game.broken >= S.BULBS;
    const score = game.broken * 100 + (cleared ? Math.ceil(timeLeft * 10) : 0);
    $('rBulbs').textContent = `${game.broken}/5 bulbs`;
    $('rScore').textContent = `${score} pts` + (cleared ? ` · ${timeLeft.toFixed(1)}s left` : '');
    $('rLaws').innerHTML = laws.map(id => seal(lawObj(id)) + ' ' + lawObj(id).name).join('<br>');
    $('rRank').textContent = cleared ? '#9 today under these laws (fake rank)' : 'Not cleared. Practice runs are unlimited.';
    $('rFlicks').textContent = game.log.map((c, i) => `F${i + 1}: ${c.broken} bulb${c.broken === 1 ? '' : 's'}`).join(' · ');
    setTimeout(() => { $('result').hidden = false; }, 450);
  }

  // ---------- Loop ----------
  function tick(t) {
    const dt = Math.min(0.05, ((t - (lastT || t)) / 1000)); lastT = t;
    if (timerOn && phase !== 'done') {
      timeLeft = Math.max(0, timeLeft - dt);
      if (timeLeft <= 0 && phase === 'aim') { drag = null; finish(); }
    }
    if (phase === 'flight') {
      acc += dt;
      while (acc >= S.DT && phase === 'flight') {
        acc -= S.DT;
        const nBefore = game.balls.length;
        const live = S.step(game);
        while (trails.length < game.balls.length) trails.push([]);
        game.balls.forEach((b, i) => { if (!b.dead || live) { trails[i].push([b.x, b.y]); if (trails[i].length > 46) trails[i].shift(); } });
        if (game.steps % 2 === 0) paths[paths.length - 1].push([game.balls[0].x, game.balls[0].y]);
        for (const ev of game.events) spawnFx(ev);
        game.events.length = 0;
        if (!live) { acc = 0; endFlight(); }
        else if (game.balls.length > nBefore) shake = 4;
      }
    }
    updFx(dt);
    draw();
    hud();
    requestAnimationFrame(tick);
  }

  function spawnFx(ev) {
    if (ev.t === 'break') {
      shake = 6;
      if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
      fx.push({ k: 'ring', x: ev.x, y: ev.y, t: 0, life: 0.35 });
      const r = S.rng((ev.x * 13 + ev.y * 7) | 0);
      for (let i = 0; i < 14; i++) {
        const a = r() * Math.PI * 2, v = 80 + r() * 240;
        fx.push({ k: 'shard', x: ev.x, y: ev.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: r() * 6, t: 0, life: 0.6 + r() * 0.5, s: 3 + r() * 5 });
      }
    } else if (ev.t === 'stick') {
      fx.push({ k: 'stick', x: ev.x, y: ev.y, t: 0, life: 0.6 });
    } else if (ev.t === 'split') {
      fx.push({ k: 'ring', x: ev.x, y: ev.y, t: 0, life: 0.3, c: lawObj('split').color });
    }
  }
  function updFx(dt) {
    for (const f of fx) {
      f.t += dt;
      if (f.k === 'shard') { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 8; }
    }
    fx = fx.filter(f => f.t < f.life);
    shake = Math.max(0, shake - dt * 30);
  }

  // ---------- Drawing ----------
  const BRASS = '#c9a25a', BRASS_D = '#8a6a2e';
  function lawsOn(kind) { return laws.map(lawObj).filter(l => l.on === kind); }
  function drawSeal(x, y, l, r) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = l.color; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
    ctx.fillStyle = '#111'; ctx.font = `800 ${Math.round(r * 1.05)}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l.code, x, y + 0.5);
  }

  function draw() {
    const p = game.p;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    // chalkboard cabinet
    ctx.fillStyle = '#16261f'; ctx.fillRect(-10, -10, S.W + 20, S.H + 20);
    ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1;
    for (let x = 0; x <= S.W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S.H); ctx.stroke(); }
    for (let y = 0; y <= S.H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S.W, y); ctx.stroke(); }

    // gravity indicator (chalk arrow, bottom-left)
    const gUp = p.g < 0, gl = laws.map(lawObj).find(l => l.id === 'up' || l.id === 'heavy');
    ctx.save(); ctx.translate(26, gUp ? 520 : 470); ctx.strokeStyle = gl ? gl.color : 'rgba(255,255,255,.35)'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3;
    const len = 34 * (p.gScale);
    ctx.beginPath(); ctx.moveTo(0, gUp ? 0 : 0); ctx.lineTo(0, gUp ? -len : len); ctx.stroke();
    ctx.beginPath(); const tip = gUp ? -len - 6 : len + 6; ctx.moveTo(0, tip); ctx.lineTo(-7, gUp ? tip + 10 : tip - 10); ctx.lineTo(7, gUp ? tip + 10 : tip - 10); ctx.fill();
    ctx.font = 'italic 700 14px Georgia, serif'; ctx.fillText('g', 10, gUp ? -8 : 14);
    ctx.restore();

    // wind streaks
    const wl = lawsOn('air')[0];
    if (wl) {
      const t = performance.now() / 1000;
      ctx.strokeStyle = wl.color + '55'; ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const y = 40 + i * 40 + (i % 3) * 7, x = ((t * 160 + i * 97) % (S.W + 80)) - 60;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y); ctx.stroke();
      }
      drawSeal(22, 26, wl, 11);
      ctx.fillStyle = wl.color; ctx.font = '700 12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('wind →', 38, 27);
    }

    // walls (frame) and shelves
    const wallLaws = lawsOn('walls');
    const wallCol = wallLaws.length ? wallLaws[0].color : BRASS;
    ctx.lineWidth = 6; ctx.strokeStyle = wallCol; ctx.strokeRect(3, 3, S.W - 6, S.H - 6);
    for (const sh of game.shelves) {
      ctx.lineCap = 'round'; ctx.lineWidth = S.SHELF_T * 2 + 1; ctx.strokeStyle = wallLaws.length ? wallCol : BRASS;
      ctx.beginPath(); ctx.moveTo(sh.x1, sh.y); ctx.lineTo(sh.x2, sh.y); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.moveTo(sh.x1, sh.y - 1.5); ctx.lineTo(sh.x2, sh.y - 1.5); ctx.stroke();
      wallLaws.forEach((l, i) => drawSeal(sh.x2 - 4 - i * 18, sh.y + 12, l, 7));
    }
    wallLaws.forEach((l, i) => { drawSeal(10, 300 + i * 26, l, 9); drawSeal(S.W - 10, 300 + i * 26, l, 9); });

    // bulbs
    const bl = lawsOn('bulbs');
    const magnet = bl.find(l => l.id === 'magnet'), moving = bl.find(l => l.id === 'moving');
    for (const b of game.bulbs) {
      if (moving && b.alive) {
        ctx.strokeStyle = moving.color + '55'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(Math.max(S.BULB_R, b.x0 - p.moveAmp), b.y); ctx.lineTo(Math.min(S.W - S.BULB_R, b.x0 + p.moveAmp), b.y); ctx.stroke(); ctx.setLineDash([]);
      }
      if (!b.alive) {
        ctx.fillStyle = 'rgba(200,230,255,.10)'; ctx.beginPath(); ctx.arc(b.x, b.y + S.BULB_R - 3, 6, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      if (magnet) {
        const ph = (performance.now() / 700) % 1;
        ctx.strokeStyle = magnet.color + '66'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, S.BULB_R + 10 + ph * 40, 0, Math.PI * 2); ctx.stroke();
      }
      const gr = ctx.createRadialGradient(b.x - 6, b.y - 7, 2, b.x, b.y, S.BULB_R);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.35, 'rgba(190,235,255,.55)'); gr.addColorStop(1, 'rgba(120,190,230,.25)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y, S.BULB_R, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(220,245,255,.9)'; ctx.stroke();
      // filament
      ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(b.x - 5, b.y + 6); ctx.lineTo(b.x - 3, b.y - 2); ctx.lineTo(b.x, b.y + 2); ctx.lineTo(b.x + 3, b.y - 2); ctx.lineTo(b.x + 5, b.y + 6); ctx.stroke();
      ctx.fillStyle = BRASS_D; ctx.fillRect(b.x - 6, b.y + S.BULB_R - 4, 12, 5);
      bl.forEach((l, i) => drawSeal(b.x + S.BULB_R - 2 - i * 13, b.y - S.BULB_R + 2, l, 7));
    }

    // previous flick paths (faint chalk)
    ctx.lineWidth = 1.5;
    paths.forEach((pth, i) => {
      if (i === paths.length - 1 && phase === 'flight') return;
      ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.setLineDash([3, 4]);
      ctx.beginPath(); pth.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
    });

    // launcher
    ctx.fillStyle = BRASS_D; ctx.fillRect(S.LX - 26, S.LY + 14, 52, 8);
    ctx.strokeStyle = BRASS; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(S.LX - 22, S.LY + 16); ctx.lineTo(S.LX - 18, S.LY - 14); ctx.moveTo(S.LX + 22, S.LY + 16); ctx.lineTo(S.LX + 18, S.LY - 14); ctx.stroke();

    const ballLaws = lawsOn('ball');
    // aiming
    if (phase === 'aim') {
      let bx = S.LX, by = S.LY;
      if (drag) {
        const a = aimFrom(drag);
        if (a.power >= 0.12) {
          bx = S.LX - Math.cos(a.angle) * a.power * 26; by = S.LY - Math.sin(a.angle) * a.power * 26;
          const pts = S.tracePath(game, a.angle, a.power, 34, 3);
          ctx.fillStyle = 'rgba(255,255,255,.8)';
          pts.forEach(([x, y], i) => { ctx.globalAlpha = 1 - i / pts.length; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill(); });
          ctx.globalAlpha = 1;
          // power arc
          ctx.strokeStyle = a.power > 0.9 ? '#ff7a59' : '#ffd27a'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(S.LX, S.LY, 34, -Math.PI / 2, -Math.PI / 2 + a.power * Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center';
          ctx.fillText(Math.round(a.power * 100) + '%', S.LX, S.LY + 52);
        }
        ctx.strokeStyle = '#6b4a1e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(S.LX - 18, S.LY - 14); ctx.lineTo(bx, by); ctx.lineTo(S.LX + 18, S.LY - 14); ctx.stroke();
      }
      drawBall(bx, by, p.ballR, ballLaws, true);
    }

    // trails + balls in flight
    if (phase === 'flight' || phase === 'done') {
      trails.forEach((tr, i) => {
        for (let j = 1; j < tr.length; j++) {
          ctx.strokeStyle = `rgba(255,214,130,${(j / tr.length) * 0.55})`; ctx.lineWidth = p.ballR * 0.9 * (j / tr.length);
          ctx.beginPath(); ctx.moveTo(tr[j - 1][0], tr[j - 1][1]); ctx.lineTo(tr[j][0], tr[j][1]); ctx.stroke();
        }
      });
      game.balls.forEach(b => drawBall(b.x, b.y, b.r, ballLaws, false, b.dead));
    }

    // fx
    for (const f of fx) {
      const k = f.t / f.life;
      if (f.k === 'ring') { ctx.strokeStyle = f.c || `rgba(220,245,255,${1 - k})`; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, S.BULB_R + k * 30, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
      else if (f.k === 'shard') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.globalAlpha = 1 - k;
        ctx.fillStyle = 'rgba(210,240,255,.9)'; ctx.beginPath(); ctx.moveTo(0, -f.s); ctx.lineTo(f.s * 0.6, f.s * 0.5); ctx.lineTo(-f.s * 0.5, f.s * 0.4); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.k === 'stick') {
        const l = lawObj('sticky'); ctx.fillStyle = l.color; ctx.globalAlpha = 1 - k;
        ctx.beginPath(); ctx.arc(f.x, f.y, 14 + k * 8, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
    }

    // pre-start hint
    if (phase === 'aim' && !timerOn && !drag) {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(60, 400, 240, 52);
      ctx.fillStyle = '#fff'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('Pull back anywhere, let go', S.W / 2, 422);
      ctx.font = '13px system-ui'; ctx.fillStyle = '#ddd'; ctx.fillText('5 bulbs · 3 flicks · 20 s', S.W / 2, 440);
    }
  }

  function drawBall(x, y, r, ballLaws, atRest, dead) {
    // a coloured ring per ball-law, so the ball visibly "wears" its laws
    ballLaws.forEach((l, i) => { ctx.strokeStyle = l.color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 3 + i * 3.5, 0, Math.PI * 2); ctx.stroke(); });
    const gr = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
    gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.4, BRASS); gr.addColorStop(1, '#6b4a1e');
    ctx.globalAlpha = dead ? 0.6 : 1;
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (atRest) ballLaws.forEach((l, i) => drawSeal(x + 30 + i * 20, y + 4, l, 8.5));
  }

  // test hooks
  window.PP = {
    get state() { return { phase, broken: game.broken, flick: game.flick, timeLeft, laws: laws.slice(), layout: layoutSeed }; },
    get maxPull() { return MAX_PULL(); },
    fire, reset, setLaws(l) { laws = l.slice(); reset(); }, setLayout(n) { layoutSeed = n; reset(); },
    worldToClient(x, y) { const r = cv.getBoundingClientRect(); return { x: r.left + x * scale, y: r.top + y * scale }; },
  };

  fit(); reset();
  requestAnimationFrame(tick);
})();
