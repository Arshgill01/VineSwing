// Hedgerow / Briarwood page: race today's living garden, then plant one sapling toward the shared Garden Goal.
// Planting preview = FORWARD forecast: simulated racers on tomorrow's garden as it stands, plus your sapling
// (the backward "would have stopped today's runs" replay was shown to be noise; see FINDINGS.md).
(function () {
  'use strict';
  const S = window.OneHedge, D = window.HEDGEROW;
  const W = S.W, H = S.H, DX = S.DX, DY = S.DY;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
  const MAXPAR = 14, CAP_NIGHT = 8;

  // ---------- garden ----------
  const g = S.newGarden(); g.start = D.start; g.exitX = D.exitX; g.apples = D.apples.slice();
  for (const h of D.hedges) S.addHedge(g, h.cell, h.owner, { born: h.born, bonks: h.bonks, bot: h.bot });
  const sol = S.solve(g);
  const runs = D.runs.map(r => ({ done: r.done, swipes: r.swipes, moves: r.moves.map(m => ({ dir: m[0], from: m[1], to: m[2], stop: m[3] })) }));
  const others = D.saplings.slice();
  const age = h => D.dayIndex - h.born;
  let crowned = null;
  for (const h of g.hedges) if (!crowned || h.bonks > crowned.bonks) crowned = h;
  const fresh = g.hedges.filter(h => age(h) === 0);

  // ---------- layout ----------
  let dpr = 1, cs = 30, ft = 12, ox = 0, oy = 0, gx = 0, gy = 0, VW = 0, VH = 0;
  function resize() {
    dpr = Math.min(3, window.devicePixelRatio || 1);
    const r = stage.getBoundingClientRect(); VW = r.width; VH = r.height;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    cs = Math.floor(Math.min((VW - 16) / (W + 0.9), (VH - 8) / (H + 0.9)));
    ft = Math.round(cs * 0.45);
    const bw = W * cs + 2 * ft, bh = H * cs + 2 * ft;
    ox = Math.round((VW - bw) / 2); oy = Math.round((VH - bh) / 2);
    gx = ox + ft; gy = oy + ft;
  }
  const cx = c => gx + (c % W + 0.5) * cs, cy = c => gy + (((c / W) | 0) + 0.5) * cs;
  function cellAt(px, py) {
    const x = Math.floor((px - gx) / cs), y = Math.floor((py - gy) / cs);
    return x < 0 || x >= W || y < 0 || y >= H ? -1 : y * W + x;
  }

  // ---------- state ----------
  let mode = 'race';
  const t0 = performance.now();
  const race = { pos: g.start, mask: 0, swipes: 0, segs: [], anim: null, queue: -1, done: false, moves: [], bonked: new Map(), fx: [], shake: 0, gateRattle: 0, result: null, hist: [], trapped: false };
  const plant = { ghost: -1, info: null, planted: null, replayT0: 0, tomorrow: null, nightDone: false };
  let toast = null;

  // ---------- drawing ----------
  const AGE = [
    { base: '#5dbb46', top: '#86d965', dark: '#3f9331', label: 'grew overnight' },
    { base: '#2f7f36', top: '#46a046', dark: '#225f29', label: '1 day old' },
    { base: '#b9772b', top: '#d99a3d', dark: '#8c5420', label: 'wilts tonight' },
  ];
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawGrass() {
    ctx.fillStyle = '#f5edd9'; ctx.fillRect(0, 0, VW, VH);
    // fence
    ctx.fillStyle = '#a8794e'; rr(ox, oy, W * cs + 2 * ft, H * cs + 2 * ft, ft * 0.9); ctx.fill();
    ctx.fillStyle = '#c4935f'; rr(ox + 3, oy + 3, W * cs + 2 * ft - 6, H * cs + 2 * ft - 6, ft * 0.8); ctx.fill();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      ctx.fillStyle = (x + y) & 1 ? '#a9d77a' : '#b3de84';
      ctx.fillRect(gx + x * cs, gy + y * cs, cs, cs);
    }
    // little grass ticks for texture
    ctx.strokeStyle = '#97c96a'; ctx.lineWidth = 1;
    for (let i = 0; i < W * H; i++) { const x = gx + ((i * 37) % (W * cs)), y = gy + ((i * 71) % (H * cs)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 4); ctx.stroke(); }
  }
  function drawExit(open) {
    const x = gx + g.exitX * cs, y = oy;
    ctx.fillStyle = open ? '#e9dcae' : '#b3de84'; ctx.fillRect(x, y, cs, ft + 1);
    if (!open) {
      const rat = race.gateRattle > 0 ? Math.sin(race.gateRattle * 0.06) * 2 : 0;
      ctx.fillStyle = '#7b5232';
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 3 + rat + i * (cs - 6) / 3 - 2, y + 2, 4, ft - 2);
      ctx.fillRect(x + 2 + rat, y + ft * 0.35, cs - 4, 4);
    } else {
      ctx.fillStyle = '#3f8a42'; ctx.beginPath();
      ctx.moveTo(x + cs / 2, y + 1); ctx.lineTo(x + cs / 2 + ft * 0.55, y + ft - 1); ctx.lineTo(x + cs / 2 - ft * 0.55, y + ft - 1); ctx.fill();
    }
    // gate mat at the start
    const sx = gx + (g.start % W) * cs;
    ctx.fillStyle = '#e2cf9c'; ctx.fillRect(sx + 3, gy + H * cs, cs - 6, ft - 3);
  }
  function drawHedge(c, a, scale, alpha, squash) {
    const x = gx + (c % W) * cs, y = gy + ((c / W) | 0) * cs, k = AGE[a];
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.translate(x + cs / 2, y + cs / 2);
    if (squash) ctx.scale(squash[0], squash[1]);
    ctx.scale(scale, scale);
    const s = cs * 0.92, h = s / 2;
    ctx.fillStyle = 'rgba(40,60,20,.28)'; rr(-h + 1, -h + 4, s, s, s * 0.3); ctx.fill();
    ctx.fillStyle = k.dark; rr(-h, -h, s, s, s * 0.3); ctx.fill();
    ctx.fillStyle = k.base; rr(-h, -h, s, s * 0.86, s * 0.3); ctx.fill();
    ctx.fillStyle = k.top;
    for (const [bx, by, br] of [[-0.22, -0.2, 0.2], [0.18, -0.24, 0.18], [0.02, 0.02, 0.2], [-0.24, 0.16, 0.13], [0.24, 0.12, 0.14]]) { ctx.beginPath(); ctx.arc(bx * s, by * s, br * s, 0, 7); ctx.fill(); }
    if (a === 2) { ctx.fillStyle = '#8a4b1c'; for (const [bx, by] of [[-0.3, 0.3], [0.32, -0.32], [0.1, 0.34]]) { ctx.beginPath(); ctx.arc(bx * s, by * s, s * 0.06, 0, 7); ctx.fill(); } }
    if (a === 0) { ctx.fillStyle = 'rgba(255,255,220,.75)'; ctx.beginPath(); ctx.arc(-0.24 * s, -0.26 * s, s * 0.07, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawCrown(c) {
    const x = cx(c), y = gy + ((c / W) | 0) * cs + 2, w = cs * 0.42;
    ctx.fillStyle = '#f2c230'; ctx.strokeStyle = '#8a6510'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + w * 0.5); ctx.lineTo(x - w / 2, y); ctx.lineTo(x - w / 4, y + w * 0.25); ctx.lineTo(x, y - w * 0.1); ctx.lineTo(x + w / 4, y + w * 0.25); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + w * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function drawApple(c, alpha, pop) {
    const x = cx(c), y = cy(c), r = cs * 0.27 * (pop || 1);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.9, r * 0.9, r * 0.35, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8402e'; ctx.beginPath(); ctx.arc(x - r * 0.35, y, r * 0.75, 0, 7); ctx.arc(x + r * 0.35, y, r * 0.75, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(x - r * 0.45, y - r * 0.3, r * 0.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6b4024'; ctx.lineWidth = Math.max(1.5, cs * 0.05); ctx.beginPath(); ctx.moveTo(x, y - r * 0.55); ctx.lineTo(x + r * 0.1, y - r * 1.05); ctx.stroke();
    ctx.fillStyle = '#4c9a3a'; ctx.beginPath(); ctx.ellipse(x + r * 0.42, y - r * 0.95, r * 0.36, r * 0.17, -0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawSprout(c, alpha) {
    const x = cx(c), y = cy(c) + cs * 0.15;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = '#8a6a44'; ctx.beginPath(); ctx.ellipse(x, y + cs * 0.12, cs * 0.24, cs * 0.09, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3e8a35'; ctx.lineWidth = Math.max(2, cs * 0.07); ctx.beginPath(); ctx.moveTo(x, y + cs * 0.1); ctx.lineTo(x, y - cs * 0.2); ctx.stroke();
    ctx.fillStyle = '#62bf4a';
    ctx.beginPath(); ctx.ellipse(x - cs * 0.12, y - cs * 0.22, cs * 0.13, cs * 0.07, 0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + cs * 0.12, y - cs * 0.26, cs * 0.13, cs * 0.07, -0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawHog(x, y, dir, rolling, phase, sq) {
    const r = cs * 0.36;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, r * 0.85, r * 0.9, r * 0.3, 0, 0, 7); ctx.fill();
    if (sq) ctx.scale(sq[0], sq[1]);
    if (rolling) {
      ctx.rotate(phase);
      ctx.fillStyle = '#5a3a24';
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.22) * r * 0.8, Math.sin(a - 0.22) * r * 0.8); ctx.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18); ctx.lineTo(Math.cos(a + 0.22) * r * 0.8, Math.sin(a + 0.22) * r * 0.8); ctx.fill(); }
      ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8c9a0'; ctx.beginPath(); ctx.arc(r * 0.3, 0, r * 0.28, 0, 7); ctx.fill();
    } else {
      const ang = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][dir];
      ctx.rotate(ang);
      ctx.fillStyle = '#5a3a24';
      for (let i = 0; i < 9; i++) { const a = Math.PI * 0.55 + i / 8 * Math.PI * 0.9; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.25) * r * 0.75, Math.sin(a - 0.25) * r * 0.75); ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2); ctx.lineTo(Math.cos(a + 0.25) * r * 0.75, Math.sin(a + 0.25) * r * 0.75); ctx.fill(); }
      ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.ellipse(-r * 0.1, 0, r * 0.85, r * 0.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#efd6b0'; ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.55); ctx.quadraticCurveTo(r * 1.25, 0, r * 0.2, r * 0.55); ctx.fill();
      ctx.fillStyle = '#1e140c'; ctx.beginPath(); ctx.arc(r * 1.0, 0, r * 0.13, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.25, r * 0.08, 0, 7); ctx.arc(r * 0.45, r * 0.25, r * 0.08, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawTag(c, text, sub, a) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '800 13px ui-rounded, system-ui, sans-serif';
    const w1 = ctx.measureText(text).width;
    ctx.font = '700 11px ui-rounded, system-ui, sans-serif';
    const w2 = sub ? ctx.measureText(sub).width : 0;
    const w = Math.max(w1, w2) + 16, h = sub ? 36 : 22;
    let x = cx(c) - w / 2, y = gy + ((c / W) | 0) * cs - h - 6;
    if (y < 2) y = gy + ((c / W) | 0) * cs + cs + 6;
    x = Math.max(4, Math.min(VW - w - 4, x));
    ctx.fillStyle = 'rgba(30,50,30,.25)'; rr(x + 1, y + 2, w, h, 9); ctx.fill();
    ctx.fillStyle = '#fffaf0'; rr(x, y, w, h, 9); ctx.fill();
    ctx.fillStyle = '#23402a'; ctx.font = '800 13px ui-rounded, system-ui, sans-serif'; ctx.textBaseline = 'top';
    ctx.fillText(text, x + 8, y + 4);
    if (sub) { ctx.fillStyle = '#9a4a1a'; ctx.font = '700 11px ui-rounded, system-ui, sans-serif'; ctx.fillText(sub, x + 8, y + 20); }
    ctx.restore();
  }
  function drawTrail(segs, color, width, upto) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const sgm of segs) { ctx.moveTo(sgm[0], sgm[1]); ctx.lineTo(sgm[2], sgm[3]); }
    ctx.stroke();
  }

  // ---------- race ----------
  function hogXY() {
    const a = race.anim;
    if (!a) return [cx(race.pos), cy(race.pos)];
    const k = a.len * Math.min(1, a.t);
    return [cx(a.from) + DX[a.dir] * k * cs, cy(a.from) + DY[a.dir] * k * cs];
  }
  function swipe(dir) {
    if (mode !== 'race' || race.done) return;
    if (race.anim) { race.queue = dir; return; }
    const R = S.roll(g, sol.appleAt, race.pos, dir, race.mask);
    if (!R.moved) {
      if (R.stop === S.GATE) gateShut();
      race.nudge = { dir, t: 0 };
      if (R.stop !== S.GATE) SFX.nudge();
      return;
    }
    race.hist.push({ pos: race.pos, mask: race.mask, swipes: race.swipes, segs: race.segs.length, moves: race.moves.length, bonk: null });
    race.swipes++;
    race.anim = { from: race.pos, dir, len: R.len, t: 0, dur: 60 + R.len * 52, to: R.exit ? -1 : R.pos, stop: R.stop, exit: R.exit, mask: R.mask };
    race.moves.push({ dir, from: race.pos, to: R.exit ? -1 : R.pos, stop: R.stop });
    SFX.roll(race.anim.dur);
    hud(); if (!toast) $('hint').innerHTML = `Fewest swipes wins. Par is ${sol.par}.`;
  }
  function gateShut() {
    race.gateRattle = 400;
    SFX.gateShut();
    const left = 3 - popcount(race.mask);
    showToast('The exit gate is shut: ' + left + (left === 1 ? ' apple' : ' apples') + ' to go');
  }
  const popcount = m => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
  function stepRace(dt) {
    const a = race.anim;
    if (race.gateRattle > 0) race.gateRattle -= dt;
    if (race.nudge) { race.nudge.t += dt; if (race.nudge.t > 140) race.nudge = null; }
    if (race.shake > 0) race.shake = Math.max(0, race.shake - dt * 0.03);
    if (!a) return;
    a.t += dt / a.dur;
    // collect apples passed so far
    const k = Math.floor(a.len * Math.min(1, a.t) + 0.5);
    for (let i = 1; i <= k; i++) {
      const x = a.from % W + DX[a.dir] * i, y = ((a.from / W) | 0) + DY[a.dir] * i;
      if (x < 0 || x >= W || y < 0 || y >= H) break;
      const ai = sol.appleAt[y * W + x];
      if (ai >= 0 && !(race.mask & (1 << ai))) { race.mask |= 1 << ai; race.fx.push({ kind: 'apple', cell: y * W + x, t: 0 }); buzz(8); SFX.apple(popcount(race.mask)); hud(); if (race.mask === 7) { SFX.gateOpen(); showToast('All apples! The gate is open'); } }
    }
    if (a.t >= 1) {
      const [hx, hy] = [cx(a.from) + DX[a.dir] * a.len * cs, cy(a.from) + DY[a.dir] * a.len * cs];
      race.segs.push([cx(a.from), cy(a.from), hx, hy]);
      race.anim = null;
      if (a.exit) { race.done = true; race.exitT = 0; race.exitDir = a.dir; race.exitFrom = [hx, hy]; buzz(30); SFX.escape(); setTimeout(raceCard, 750); return; }
      race.pos = a.to;
      race.squash = { dir: a.dir, t: 0 };
      if (a.stop >= 0) {
        const h = g.hedges[g.cells[a.stop]];
        h.bonks++; race.hist[race.hist.length - 1].bonk = h;
        race.bonked.set(h, (race.bonked.get(h) || 0) + 1);
        race.fx.push({ kind: 'bonk', cell: a.stop, dir: a.dir, t: 0, text: h.owner + "'s hedge", sub: 'bonk #' + h.bonks });
        race.shake = 4; buzz(18); SFX.bonk();
        leaves(a.stop, a.dir, AGE[age(h)].top);
      } else if (a.stop === S.GATE) { gateShut(); race.shake = 2; }
      else { race.shake = 1.5; buzz(6); SFX.edge(); }
      checkTrap();
      if (race.queue >= 0) { const q = race.queue; race.queue = -1; swipe(q); }
    }
  }
  function leaves(c, dir, col) {
    for (let i = 0; i < 7; i++) race.fx.push({ kind: 'leaf', x: cx(c) - DX[dir] * cs * 0.45, y: cy(c) - DY[dir] * cs * 0.45, vx: (Math.random() - 0.5) * 0.12 - DX[dir] * 0.08, vy: (Math.random() - 0.5) * 0.12 - DY[dir] * 0.08 - 0.03, t: 0, col });
  }
  function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } }
  // ---------- sound: tiny WebAudio synth, no files. Unlocked on the first touch/key (browser autoplay rule). ----------
  const SFX = (() => {
    let ac = null, out = null, noiseBuf = null, muted = false;
    try { muted = localStorage.getItem('hr-muted') === '1'; } catch (e) { }
    function unlock() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const ok = () => ac && !muted && ac.state === 'running';
    function tone(f0, f1, dur, vol, type, delay) {
      const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol, freq, q, delay, sweepTo) {
      const t = ac.currentTime + (delay || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur); f.Q.value = q || 1;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
    }
    const NOTES = [523.25, 659.25, 783.99, 1046.5]; // C E G C
    const play = {
      roll: ms => noise(Math.max(0.08, ms / 1000), 0.12, 500, 0.8, 0, 1400),        // grassy whoosh, as long as the roll
      bonk: () => { tone(150, 55, 0.18, 0.7, 'sine'); noise(0.22, 0.25, 2600, 0.7, 0.01); }, // thud + leaf rustle
      edge: () => tone(220, 160, 0.07, 0.25, 'triangle'),                           // soft stop against the garden wall
      nudge: () => tone(120, 100, 0.05, 0.15, 'square'),
      apple: n => { const f = NOTES[Math.min(n, 3) - 1] || NOTES[0]; tone(f, f, 0.16, 0.3, 'triangle'); tone(f * 2, f * 2, 0.1, 0.08, 'sine', 0.02); },
      gateOpen: () => NOTES.forEach((f, i) => tone(f, f, 0.22, 0.22, 'triangle', 0.18 + i * 0.07)),
      gateShut: () => { tone(110, 90, 0.12, 0.25, 'square'); tone(110, 90, 0.12, 0.2, 'square', 0.13); },
      escape: () => [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f, i === 4 ? 0.45 : 0.14, 0.25, 'triangle', i * 0.08)),
      tick: good => tone(good ? 880 : 200, good ? 880 : 180, 0.03, good ? 0.06 : 0.08, good ? 'sine' : 'square'),
      plant: () => { tone(300, 620, 0.12, 0.35, 'sine'); noise(0.3, 0.18, 1800, 0.6, 0.05); },
      rooted: () => [523.25, 659.25, 783.99].forEach((f, i) => tone(f, f, 0.3, 0.2, 'sine', 0.1 + i * 0.12)),
      lost: () => { tone(392, 330, 0.25, 0.2, 'triangle', 0.1); tone(330, 262, 0.35, 0.2, 'triangle', 0.35); },
      ui: () => tone(660, 660, 0.04, 0.08, 'sine'),
      undo: () => tone(700, 420, 0.09, 0.15, 'sine'),
      trapped: () => { tone(300, 290, 0.18, 0.2, 'triangle'); tone(240, 200, 0.35, 0.2, 'triangle', 0.18); },
    };
    const api = { unlock, get muted() { return muted; },
      toggle() { muted = !muted; try { localStorage.setItem('hr-muted', muted ? '1' : '0'); } catch (e) { } if (out) out.gain.value = muted ? 0 : 0.5; return muted; } };
    for (const k in play) api[k] = (...a) => { try { if (ok()) play[k](...a); } catch (e) { } };
    return api;
  })();
  // dead-end detection: sol.dGoal < 0 means no sequence of swipes can ever escape from this state
  function checkTrap() {
    const was = race.trapped;
    race.trapped = sol.dGoal[race.pos * 8 + race.mask] < 0;
    if (race.trapped && !was) { SFX.trapped(); buzz([20, 60, 20]); }
    if (race.trapped !== was) setFooter();
  }
  function undo() {
    if (race.anim || race.done || !race.hist.length) return;
    const h = race.hist.pop();
    if (h.bonk) { h.bonk.bonks--; const n = race.bonked.get(h.bonk) - 1; if (n > 0) race.bonked.set(h.bonk, n); else race.bonked.delete(h.bonk); }
    Object.assign(race, { pos: h.pos, mask: h.mask, swipes: h.swipes, queue: -1, squash: null });
    race.segs.length = h.segs; race.moves.length = h.moves;
    SFX.undo(); checkTrap(); hud(); setFooter();
  }
  function restart() {
    for (const [h, n] of race.bonked) h.bonks -= n;
    Object.assign(race, { pos: g.start, mask: 0, swipes: 0, segs: [], anim: null, queue: -1, done: false, moves: [], bonked: new Map(), fx: [], exitT: 0, hist: [], trapped: false });
    hud(); setFooter();
  }
  function renderRace(now) {
    const sh = race.shake ? [(Math.random() - 0.5) * race.shake, (Math.random() - 0.5) * race.shake] : [0, 0];
    ctx.save(); ctx.translate(sh[0], sh[1]);
    drawGrass(); drawExit(race.mask === 7);
    // trail
    const segs = race.segs.slice();
    if (race.anim) { const [x, y] = hogXY(); segs.push([cx(race.anim.from), cy(race.anim.from), x, y]); }
    drawTrail(segs, 'rgba(240,228,190,.9)', cs * 0.2);
    drawTrail(segs, 'rgba(170,130,70,.45)', cs * 0.07);
    const intro = Math.min(1, (now - t0) / 1100);
    for (let c = 0; c < S.NC; c++) {
      const i = g.cells[c]; if (i < 0) continue;
      const h = g.hedges[i];
      let scale = 1;
      if (age(h) === 0 && intro < 1) { const j = fresh.indexOf(h); const p = Math.max(0, Math.min(1, intro * 1.6 - j * 0.06)); scale = p < 1 ? Math.sin(p * Math.PI / 2) * (1 + 0.15 * Math.sin(p * Math.PI)) : 1; }
      let squash = null;
      for (const f of race.fx) if (f.kind === 'bonk' && f.cell === c && f.t < 220) { const s = Math.sin(f.t / 220 * Math.PI) * 0.18; squash = DX[f.dir] ? [1 - s, 1 + s * 0.6] : [1 + s * 0.6, 1 - s]; }
      if (scale > 0.01) drawHedge(c, age(h), scale, 1, squash);
    }
    if (crowned && intro >= 1) drawCrown(crowned.cell);
    g.apples.forEach((c, i) => { if (!(race.mask & (1 << i))) drawApple(c, 1); });
    // hedgehog
    let [hx, hy] = hogXY();
    let sq = null;
    if (race.squash && race.squash.t < 160) { const s = Math.sin(race.squash.t / 160 * Math.PI) * 0.28; sq = DX[race.squash.dir] ? [1 - s, 1 + s] : [1 + s, 1 - s]; }
    if (race.nudge) { const s = Math.sin(race.nudge.t / 140 * Math.PI) * cs * 0.12; hx += DX[race.nudge.dir] * s; hy += DY[race.nudge.dir] * s; }
    if (race.done) { race.exitT += 16; hy = race.exitFrom[1] - race.exitT * 0.25; ctx.globalAlpha = Math.max(0, 1 - race.exitT / 500); }
    const dir = race.anim ? race.anim.dir : (race.moves.length ? race.moves[race.moves.length - 1].dir : 0);
    drawHog(hx, hy, dir, !!race.anim || race.done, (now / 50) % 7, sq);
    ctx.globalAlpha = 1;
    // fx
    for (const f of race.fx) {
      if (f.kind === 'apple') { const p = f.t / 350; if (p < 1) drawApple(f.cell, 1 - p, 1 + p * 0.9); }
      if (f.kind === 'leaf') { f.x += f.vx * 16; f.y += f.vy * 16; f.vy += 0.004; const p = f.t / 600; if (p < 1) { ctx.fillStyle = f.col; ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.ellipse(f.x, f.y, cs * 0.09, cs * 0.05, f.t / 90, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
    }
    for (const f of race.fx) if (f.kind === 'bonk' && f.t < 1500) { const a = f.t < 1200 ? 1 : 1 - (f.t - 1200) / 300; drawTag(f.cell, f.text, f.sub, a); }
    if (race.tapTag && now - race.tapTag.t0 < 1800) { const h = race.tapTag.h; drawTag(h.cell, h.owner, (age(h) === 0 ? 'grew overnight' : age(h) === 1 ? '1 day old' : 'wilts tonight') + ' · ' + h.bonks + ' bonks', 1); }
    ctx.restore();
  }

  // ---------- plant ----------
  // L-like object for tomorrow's garden (wilts applied, today's saplings planted as hedges, tomorrow's apples)
  const Lp = { g, day: D.dayIndex, nextApples: D.nextApples };
  const replayRuns = () => (race.done ? runs.concat([{ done: true, swipes: race.swipes, moves: race.moves }]) : runs);
  const FR = 24;
  const tomBase = S.tomorrowNow(Lp, others);
  let runPaths = null, baseRuns = null, othersScore = null;
  let basePar = S.solve(tomBase).par;
  // the subreddit's shared Garden Goal for tomorrow: an exact par (set by the scheduler; here one step harder than today's plan)
  const GOAL = D.goalPar || Math.min(MAXPAR, Math.max(6, basePar + 1));
  const forecastRuns = tg => { const s2 = S.solve(tg); return s2.par < 0 ? [] : S.racers(s2, FR, 4242, { tries: 2, maxSw: 30 }); };
  const pathsOf = rs => rs.map(r => [r.moves[0] ? r.moves[0].from : g.start].concat(S.runCells(r)));
  const bonks = (rs, c) => rs.filter(r => r.moves.some(m => m.stop === c)).length;
  function enterPlant() {
    mode = 'plant'; $('card').classList.add('hidden');
    baseRuns = forecastRuns(tomBase);
    runPaths = pathsOf(baseRuns);
    othersScore = others.map(o => bonks(baseRuns, o.cell));
    plant.replayT0 = performance.now();
    hud(); setFooter();
  }
  function setGhost(c) {
    if (plant.planted) return;
    if (c === plant.ghost) return;
    plant.ghost = c;
    if (c < 0) { plant.info = null; setFooter(); return; }
    const tom = S.tomorrowNow(Lp, others);
    let info;
    if (c === g.start) info = { ok: false, why: "That's the gate" };
    else if (tom.apples.indexOf(c) >= 0) info = { ok: false, why: 'An apple falls there tomorrow' };
    else if (others.some(s => s.cell === c)) info = { ok: false, why: 'Someone already planted there today' };
    else if (tom.cells[c] >= 0) info = { ok: false, why: 'A hedge already stands there tomorrow' };
    else {
      const s2 = S.solve(S.withHedge(tom, c, 'you'));
      if (s2.par < 0) info = { ok: false, why: 'That would wall off the exit' };
      else if (s2.par > MAXPAR) info = { ok: false, why: 'Too long: par ' + s2.par + ' (limit ' + MAXPAR + ')' };
      else info = { ok: true, par: s2.par };
    }
    if (info.ok) { const rs = forecastRuns(S.withHedge(tom, c, 'you')); info.k = bonks(rs, c); info.n = rs.length; info.runs = rs; info.paths = pathsOf(rs); }
    else { info.k = 0; info.n = baseRuns.length; info.runs = baseRuns; info.paths = runPaths; }
    plant.info = info;
    plant.replayT0 = performance.now();
    SFX.tick(info.ok);
    setFooter();
  }
  function doPlant() {
    if (!plant.info || !plant.info.ok) return;
    plant.planted = { cell: plant.ghost, owner: 'u/you', k: plant.info.k, n: plant.info.n, par: plant.info.par };
    buzz(25); SFX.plant();
    // rank against the other saplings planted today by the same forward forecast
    // ties go to whoever planted first, as in the nightly growth
    const scores = othersScore;
    plant.planted.rank = 1 + scores.filter(v => v >= plant.planted.k).length;
    plant.planted.ties = scores.filter(v => v === plant.planted.k).length;
    plant.planted.of = others.length + 1;
    setTimeout(finalCard, 500);
    setFooter();
  }
  function renderPlant(now) {
    drawGrass(); drawExit(false);
    const tomorrow = plant.tomorrow;
    const gg = tomorrow ? tomorrow.g : tomBase;
    // tomorrow's garden as it stands: wilted hedges gone, today's saplings shown as sprouts
    for (let c = 0; c < S.NC; c++) {
      const i = gg.cells[c]; if (i < 0) continue;
      const h = gg.hedges[i];
      if (!tomorrow && h.sapling) { drawSprout(c, 0.95); continue; }
      const a = Math.max(0, Math.min(2, (tomorrow ? tomorrow.day : D.dayIndex + 1) - h.born));
      drawHedge(c, a, 1, 1);
    }
    gg.apples.forEach(c => drawApple(c, 1));
    drawHog(cx(g.start), cy(g.start), 0, false, 0);
    if (tomorrow) return;
    // forecast: tomorrow's simulated hedgehogs on tomorrow's garden (with your sapling if legal)
    const gc = plant.planted ? plant.planted.cell : plant.ghost;
    const fRuns = plant.info ? plant.info.runs : baseRuns, fPaths = plant.info ? plant.info.paths : runPaths;
    const speed = 20 / 1000; // cells per ms
    const maxLen = Math.max(1, ...fPaths.map(p => p.length));
    const period = maxLen / speed + 700;
    const t = (now - plant.replayT0) % period;
    const greySegs = [], hitSegs = [], dots = [], hits = [];
    let stoppedNow = 0;
    fPaths.forEach((p, ri) => {
      const cut = p.length;
      const hit = gc >= 0 && plant.info && plant.info.ok && fRuns[ri].moves.some(m => m.stop === gc);
      const pos = Math.min(t * speed, cut - 1);
      const n = Math.floor(pos);
      const segs = hit ? hitSegs : greySegs;
      for (let i = 0; i < n; i++) segs.push([cx(p[i]), cy(p[i]), cx(p[i + 1]), cy(p[i + 1])]);
      const fr = pos - n, a = p[n], b = p[Math.min(n + 1, cut - 1)];
      const x = cx(a) + (cx(b) - cx(a)) * fr, y = cy(a) + (cy(b) - cy(a)) * fr;
      segs.push([cx(a), cy(a), x, y]);
      dots.push([x, y, hit]);
      if (hit && t * speed >= cut - 1) { stoppedNow++; hits.push(t * speed - (cut - 1)); }
    });
    drawTrail(greySegs, 'rgba(90,70,40,.16)', cs * 0.09);
    drawTrail(hitSegs, 'rgba(226,120,30,.45)', cs * 0.11);
    for (const [x, y, hit] of dots) { ctx.fillStyle = hit ? '#e07a1f' : 'rgba(110,80,50,.55)'; ctx.beginPath(); ctx.arc(x, y, cs * 0.12, 0, 7); ctx.fill(); }
    if (gc >= 0) {
      const ok = plant.info && plant.info.ok;
      if (plant.planted) drawSprout(gc, 1);
      else {
        ctx.save(); ctx.globalAlpha = 0.85; drawHedge(gc, 0, 0.9, ok ? 0.75 : 0.35); ctx.restore();
        ctx.strokeStyle = ok ? '#fffaf0' : '#b8342a'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
        rr(gx + (gc % W) * cs + 1.5, gy + ((gc / W) | 0) * cs + 1.5, cs - 3, cs - 3, cs * 0.25); ctx.stroke(); ctx.setLineDash([]);
      }
      if (hits.length) { const p = Math.min(1, Math.min(...hits) / 4); ctx.strokeStyle = 'rgba(224,122,31,' + (1 - p) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx(gc), cy(gc), cs * (0.5 + p * 0.5), 0, 7); ctx.stroke(); }
      if (plant.info && plant.info.ok) drawTag(gc, plant.info.k + ' of ' + plant.info.n + ' bonk it', plant.planted ? 'your sapling · tomorrow' : 'tomorrow', 1);
    }
  }

  // ---------- night: see it grow ----------
  function growTonight() {
    const L = { g, day: D.dayIndex, nextApples: D.nextApples, r: S.rng(99), names: S.nameGen(3), opts: {} };
    // root order: saplings that move tomorrow's par toward the Garden Goal first, then forecast bonks (goal-test.js)
    const base = S.tomorrowBase(Lp), p0 = Math.abs(S.solve(base).par - GOAL);
    const toward = c => { if (!S.legal(base, c)) return -9; const p = S.solve(S.withHedge(base, c, 'x')).par; return p < 0 ? -9 : p0 - Math.abs(p - GOAL); };
    const saps = others.map((s, i) => ({ cell: s.cell, owner: s.owner, score: toward(s.cell) * 100 + othersScore[i] }));
    const mine = { cell: plant.planted.cell, owner: 'u/you', score: toward(plant.planted.cell) * 100 + plant.planted.k };
    saps.push(mine);
    const res = S.night(L, saps);
    plant.tomorrow = { g: L.g, day: L.day, res, mine };
    if (mine.fate === 'rooted') SFX.rooted(); else SFX.lost();
    mode = 'plant'; $('card').classList.add('hidden');
    hud(); setFooter();
  }

  // ---------- UI chrome ----------
  function hud() {
    if (mode === 'race') {
      $('sub').textContent = 'Day ' + D.day + ' · ' + D.grew + ' grew overnight · Goal: par ' + GOAL;
      $('hud').innerHTML = `<span class="pill">${race.swipes} <small>swipes</small></span><span class="pill">${apIcons()} <small>${popcount(race.mask)}/3</small></span><span class="pill"><small>par</small> ${sol.par}</span>`;
    } else if (plant.tomorrow) {
      const r = plant.tomorrow.res;
      $('sub').textContent = 'Day ' + (D.day + 1) + ' · ' + r.grew + ' grew · ' + r.wilted + ' wilted';
      const tp = S.solve(plant.tomorrow.g).par;
      $('hud').innerHTML = `<span class="pill"><small>par</small> ${tp}</span><span class="pill"><small>goal ${GOAL}</small> ${tp === GOAL ? '✓ hit' : tp < GOAL ? 'too easy' : 'too hard'}</span>`;
    } else {
      $('sub').textContent = "Tomorrow's garden · " + others.length + ' saplings so far';
      const p = plant.info && plant.info.ok ? plant.info.par : basePar;
      $('hud').innerHTML = `<span class="pill"><small>tomorrow's par</small> ${p} <small>→ goal</small> ${GOAL}${p === GOAL ? ' ✓' : ''}</span>`;
    }
  }
  const apIcons = () => [0, 1, 2].map(i => `<span style="color:${race.mask & (1 << i) ? '#d4412f' : '#c9bfa6'}">●</span>`).join('');
  function setFooter() {
    const hint = $('hint'), btns = $('btns');
    if (mode === 'race') {
      hint.innerHTML = race.trapped ? '<span class="bad">Dead end: no way out from here. Undo a swipe.</span>'
        : toast ? toast.text : race.swipes ? `Fewest swipes wins. Par is ${sol.par}.` : 'Swipe: grab 3 apples, escape at the top.';
      btns.innerHTML = `<button id="b-undo" class="${race.trapped ? 'go' : ''}" style="flex:.55" ${race.hist.length ? '' : 'disabled'}>↶ Undo</button><button id="b-restart" style="flex:.7">Restart</button><button id="b-skip">Plant a sapling →</button>`;
      $('b-undo').onclick = undo; $('b-restart').onclick = restart; $('b-skip').onclick = enterPlant;
    } else if (plant.tomorrow) {
      const m = plant.tomorrow.mine;
      hint.innerHTML = m.fate === 'rooted' ? '<span class="good">Your sapling took root.</span>' : `<span class="bad">Your sapling did not root (${m.fate}).</span>`;
      btns.innerHTML = '<button id="b-back">Back to today</button>';
      $('b-back').onclick = () => location.reload();
    } else {
      const i = plant.info;
      if (plant.planted) hint.innerHTML = '<span class="good">Planted. The best ' + CAP_NIGHT + ' saplings grow tonight.</span>';
      else if (!i) hint.innerHTML = `Drag your sapling. Tomorrow’s par is ${basePar}; the goal is ${GOAL}.`;
      else if (!i.ok) hint.innerHTML = `<span class="bad">${i.why}</span>`;
      else hint.innerHTML = `<span>Right now <b>${i.k} of ${i.n}</b> of tomorrow’s hedgehogs would bonk it</span>`;
      btns.innerHTML = `<button id="b-race">← Race</button><button id="b-plant" class="go" ${i && i.ok && !plant.planted ? '' : 'disabled'}>Plant here</button>`;
      $('b-race').onclick = () => { mode = 'race'; hud(); setFooter(); };
      $('b-plant').onclick = doPlant;
    }
    hud();
  }
  function showToast(text) { toast = { text, t: performance.now() }; setFooter(); setTimeout(() => { if (toast && performance.now() - toast.t > 1900) { toast = null; setFooter(); } }, 2000); }
  function bonkSummary() {
    const list = Array.from(race.bonked.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return list.map(([h, n]) => `${h.owner} ×${n}`).join(', ');
  }
  function raceCard() {
    const mine = race.swipes;
    const better = runs.filter(r => r.done && r.swipes < mine).length;
    race.result = { swipes: mine, rank: better + 1, of: runs.length + 1 };
    const atPar = runs.filter(r => r.done && r.swipes === sol.par).length;
    mode = 'raceCard';
    $('card').innerHTML = `<div class="card"><h2>Escaped!</h2>
      <div class="big">${mine} swipes <span style="font-size:20px;color:#5d7a55">par ${sol.par}</span></div>
      <div class="line"><b>#${race.result.rank}</b> of ${race.result.of} hedgehogs today · ${atPar} hit par</div>
      <div class="line muted">You bonked: ${bonkSummary() || 'no one’s hedge'}</div>
      <div class="btns"><button id="c-again">Race again</button><button id="c-plant" class="go">Plant a sapling →</button></div></div>`;
    $('card').classList.remove('hidden');
    $('c-again').onclick = () => { $('card').classList.add('hidden'); mode = 'race'; restart(); };
    $('c-plant').onclick = enterPlant;
  }
  function finalCard() {
    const p = plant.planted, r = race.result;
    mode = 'final';
    $('card').innerHTML = `<div class="card"><h2>${p.rank <= CAP_NIGHT ? 'Your sapling grows tonight' : 'Sapling planted'}</h2>
      ${r ? `<div class="line">Escaped in <b>${r.swipes}</b> swipes (par ${sol.par}) · <b>#${r.rank}</b> today</div>` : ''}
      <div class="big">${p.k} <span style="font-size:20px">of ${p.n} hedgehogs</span></div>
      <div class="line">are forecast to bonk it tomorrow.</div>
      <div class="line">Tomorrow's par: <b>${p.par}</b> · Garden Goal: <b>${GOAL}</b> ${p.par === GOAL ? '✓ on target' : p.par < GOAL ? '(still too easy)' : '(now too hard)'}</div>
      <div class="line muted">#${p.rank} of ${p.of} saplings so far${p.ties ? ` by forecast bonks` : ''}. ${CAP_NIGHT} take root each night: saplings that move par toward the Goal first, then the best stoppers. Hedges wilt after 3 days.</div>
      <div class="btns"><button id="c-see">See it grow →</button></div></div>`;
    $('card').classList.remove('hidden');
    $('c-see').onclick = growTonight;
  }

  // ---------- input ----------
  let touch = null;
  function startGesture(x, y, isTouch) { touch = { x, y, fired: false, isTouch, t: performance.now() }; if (mode === 'plant') ghostAt(x, y, isTouch); }
  function moveGesture(x, y) {
    if (!touch) return;
    if (mode === 'plant') { ghostAt(x, y, touch.isTouch); return; }
    if (mode !== 'race' || touch.fired) return;
    const dx = x - touch.x, dy = y - touch.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 22) { touch.fired = true; swipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); }
  }
  function endGesture(x, y) {
    if (!touch) return;
    if (mode === 'race' && !touch.fired) {
      const dx = x - touch.x, dy = y - touch.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 14) swipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
      else { const r = stage.getBoundingClientRect(); const c = cellAt(x - r.left, y - r.top); if (c >= 0 && g.cells[c] >= 0) race.tapTag = { h: g.hedges[g.cells[c]], t0: performance.now() }; }
    }
    touch = null;
  }
  function ghostAt(x, y, isTouch) {
    const r = stage.getBoundingClientRect();
    const c = cellAt(x - r.left, y - r.top - (isTouch ? cs * 0.9 : 0)); // lift above the thumb
    setGhost(c);
  }
  const isUI = e => e.target.closest && (e.target.closest('button') || e.target.closest('#card'));
  let lastTouch = 0; // phones fire compatibility mouse events after a tap; ignore them
  window.addEventListener('touchstart', e => { SFX.unlock(); lastTouch = performance.now(); if (isUI(e)) return; const t = e.changedTouches[0]; startGesture(t.clientX, t.clientY, true); }, { passive: true });
  window.addEventListener('touchmove', e => { if (!isUI(e)) e.preventDefault(); const t = e.changedTouches[0]; moveGesture(t.clientX, t.clientY); }, { passive: false });
  window.addEventListener('touchend', e => { lastTouch = performance.now(); const t = e.changedTouches[0]; endGesture(t.clientX, t.clientY); }, { passive: true });
  let mouseDown = false;
  window.addEventListener('mousedown', e => { SFX.unlock(); if (isUI(e) || touch || performance.now() - lastTouch < 800) return; mouseDown = true; startGesture(e.clientX, e.clientY, false); });
  window.addEventListener('mousemove', e => { if (mouseDown) moveGesture(e.clientX, e.clientY); });
  window.addEventListener('mouseup', e => { if (mouseDown) { mouseDown = false; endGesture(e.clientX, e.clientY); } });
  window.addEventListener('keydown', e => {
    SFX.unlock();
    if (e.key === 'm') { setMute(SFX.toggle()); return; }
    const k = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[e.key];
    if (mode === 'race') { if (k != null) { swipe(k); e.preventDefault(); } if (e.key === 'r') restart(); if (e.key === 'z' || e.key === 'Backspace') undo(); }
    else if (mode === 'plant' && !plant.planted && !plant.tomorrow) {
      if (k != null) { let c = plant.ghost < 0 ? 6 * W + 4 : plant.ghost; const x = c % W + DX[k], y = ((c / W) | 0) + DY[k]; if (x >= 0 && x < W && y >= 0 && y < H) setGhost(y * W + x); e.preventDefault(); }
      if (e.key === 'Enter') doPlant();
    }
  });
  window.addEventListener('resize', resize);
  const muteBtn = $('b-mute');
  function setMute(m) { if (muteBtn) { muteBtn.textContent = m ? '🔇' : '🔊'; muteBtn.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); } }
  if (muteBtn) { setMute(SFX.muted); muteBtn.onclick = () => { SFX.unlock(); setMute(SFX.toggle()); SFX.ui(); }; }

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - last); last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const f of race.fx) f.t += dt;
    race.fx = race.fx.filter(f => f.t < 1600);
    if (race.squash) race.squash.t += dt;
    if (mode === 'race' || mode === 'raceCard') { stepRace(dt); renderRace(now); }
    else renderPlant(now);
    requestAnimationFrame(frame);
  }
  resize(); hud(); setFooter();
  requestAnimationFrame(frame);

  // test hooks (read-only views + helpers for the headless check)
  window.__hr = {
    get mode() { return mode; }, race, plant, sol, g, runs,
    optimalDirs: () => S.optimalRoute(sol).map(m => m.dir),
    cellClient: c => { const r = stage.getBoundingClientRect(); return [r.left + cx(c), r.top + cy(c)]; },
    cs: () => cs,
    bestCell: () => { let best = -1, bk = -1; const tom = S.tomorrowNow(Lp, others); for (let c = 0; c < S.NC; c++) { if (c === g.start || tom.cells[c] >= 0 || tom.apples.indexOf(c) >= 0 || others.some(s => s.cell === c)) continue; const s2 = S.solve(S.withHedge(tom, c, 'x')); if (s2.par < 0 || s2.par > MAXPAR) continue; const k = bonks(forecastRuns(S.withHedge(tom, c, 'x')), c); if (k > bk) { bk = k; best = c; } } return best; },
  };
})();
