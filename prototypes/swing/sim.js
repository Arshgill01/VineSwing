// Swing — physics + today's course + ghost bots (UMD). Fixed timestep, deterministic.
(function (root) {
  'use strict';
  const DT = 1 / 120, G = 1700, RANGE = 330, VMAX = 1500, FLOOR = 720, R = 20, PUMP = 420;
  // Today's course (hand-built "by u/fern_rake55"): pegs to hook, mushrooms that bounce, bramble pillars that kill.
  const COURSE = {
    name: 'Bramble Run', by: 'fern_rake55', day: 34,
    start: { x: 110, y: 455 }, finish: 3880,
    pegs: [[290, 250], [560, 215], [830, 280], [1100, 210], [1370, 250], [1650, 190], [1930, 255], [2200, 200], [2470, 285], [2750, 215], [3030, 250], [3300, 190], [3580, 240]],
    mushrooms: [[1240, FLOOR], [2600, FLOOR]],
    pillars: [[1500, 560], [2330, 540], [3160, 550]], // [x, topY]; width 70
  };
  const PW = 70;

  function newState(c) { return { x: c.start.x, y: c.start.y, vx: 0, vy: 0, hook: -1, len: 0, started: false, dead: false, done: false, t: 0, rot: 0 }; }
  // nearest peg in range, preferring pegs ahead of the player
  function target(c, s) {
    let best = -1, bd = 1e9;
    c.pegs.forEach(([px, py], i) => { const d = Math.hypot(px - s.x, py - s.y); if (d > RANGE) return; const score = d + (px < s.x - 40 ? 400 : 0); if (score < bd) { bd = score; best = i; } });
    return best;
  }
  function step(c, s, hold) {
    if (s.dead || s.done) return null;
    let ev = null;
    if (!s.started) { if (!hold) return null; s.started = true; s.vx = 260; s.vy = -120; }
    if (hold && s.hook < 0) { const t = target(c, s); if (t >= 0) { s.hook = t; s.len = Math.hypot(c.pegs[t][0] - s.x, c.pegs[t][1] - s.y); ev = 'hook'; } }
    if (!hold && s.hook >= 0) { s.hook = -1; ev = 'release'; s.vx *= 1.08; s.vy *= 1.08; }
    s.vy += G * DT;
    s.x += s.vx * DT; s.y += s.vy * DT;
    if (s.hook >= 0) { // rope constraint: project onto the circle, drop radial velocity
      const [px, py] = c.pegs[s.hook], dx = s.x - px, dy = s.y - py, d = Math.hypot(dx, dy) || 1;
      if (d > s.len) {
        const nx = dx / d, ny = dy / d; s.x = px + nx * s.len; s.y = py + ny * s.len;
        const vr = s.vx * nx + s.vy * ny; if (vr > 0) { s.vx -= vr * nx; s.vy -= vr * ny; }
        // a little pump so swings don't bleed out
        // swinging pumps: speed builds along the arc (feels like Stickman-style momentum)
        const sp = Math.hypot(s.vx, s.vy); if (sp > 1) { const k = 1 + PUMP * DT / sp; s.vx *= k; s.vy *= k; }
      }
    }
    const sp = Math.hypot(s.vx, s.vy); if (sp > VMAX) { s.vx *= VMAX / sp; s.vy *= VMAX / sp; }
    s.rot += s.vx * DT / R;
    for (const [mx] of c.mushrooms) if (Math.abs(s.x - mx) < 55 && s.y > FLOOR - 40 && s.vy > 0) { s.vy = -1250; s.y = FLOOR - 41; ev = 'bounce'; }
    for (const [px, top] of c.pillars) if (s.x + R > px && s.x - R < px + PW && s.y + R > top) { s.dead = true; return 'thorns'; }
    if (s.y + R > FLOOR) { s.dead = true; return 'thorns'; }
    if (s.y < -400) s.vy = Math.max(s.vy, 0);
    if (s.x > c.finish) { s.done = true; return 'finish'; }
    s.t += DT;
    return ev;
  }
  function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  // bot: grab the nearest peg when it's ahead and above; let go when moving up-and-forward at about its preferred angle
  function botRun(c, seed, skill) {
    const r = rng(seed), s = newState(c), path = [];
    const relAng = 0.55 + (r() - 0.5) * 0.9 * (1.2 - skill), grabLag = (1 - skill) * 0.9;
    let hold = false, wantGrabAt = -1, n = 0;
    while (!s.dead && !s.done && n < 120 * 60) {
      if (!s.started) hold = true;
      else if (s.hook < 0) {
        const t = target(c, s);
        if (t >= 0 && c.pegs[t][0] > s.x + 30 && s.vy > -200) { if (wantGrabAt < 0) wantGrabAt = s.t + grabLag * r(); if (s.t >= wantGrabAt) { hold = true; wantGrabAt = -1; } }
        else hold = false;
        // grab anyway when about to hit trouble
        if (t >= 0 && s.y > 560) hold = true;
      } else {
        const ang = Math.atan2(-s.vy, s.vx); // upward-forward angle of travel
        const near = c.pegs[s.hook][0];
        if (s.vx > 150 && ang > relAng + (r() - 0.5) * 0.3 * (1.1 - skill) && s.x > near - 10) hold = false; else hold = true;
      }
      const ev = step(c, s, hold);
      if (n % 4 === 0) path.push([Math.round(s.x), Math.round(s.y), s.hook]);
      n++;
    }
    path.push([Math.round(s.x), Math.round(s.y), -1]);
    return { path, done: s.done, dead: s.dead, t: s.t, x: s.x };
  }
  const A1 = ['fern', 'moss', 'hollow', 'thistle', 'clover', 'bramble', 'nettle', 'acorn', 'puddle', 'barley', 'sorrel', 'willow', 'pebble', 'mallow'];
  const A2 = ['rake', 'mole', 'vole', 'wren', 'spade', 'finch', 'toad', 'trowel', 'badger', 'hare', 'gnome', 'beetle'];
  function ghosts(c, n, seed) {
    const r = rng(seed), out = [];
    for (let i = 0; i < n; i++) { const name = A1[(r() * A1.length) | 0] + '_' + A2[(r() * A2.length) | 0] + (10 + ((r() * 89) | 0)); const g = botRun(c, seed * 100 + i, 0.05 + r() * 0.95); g.name = name; out.push(g); }
    return out;
  }
  const api = { DT, G, RANGE, FLOOR, R, PW, COURSE, newState, target, step, botRun, ghosts, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Swing = api;
})(this);
