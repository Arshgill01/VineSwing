// Physics Parliament: deterministic flick-and-shatter sim.
// Shared by index.html (browser) and the Node analysis (analyze.js).
// World: 360 x 600 cabinet, y points down. Fixed timestep 1/120 s.
(function (root) {
  'use strict';
  const W = 360, H = 600;
  const LX = 180, LY = 540;           // launcher
  const DT = 1 / 120;
  const MAX_STEPS = 300;              // 2.5 s of flight per flick
  const BULB_R = 19;
  const SHELF_T = 3;                  // shelf half-thickness
  const FLICKS = 3, BULBS = 5;

  // ---- Laws: each is a composable modifier on the parameter block. ----
  // `on` says which objects wear the law's seal in the page.
  const LAWS = [
    { id: 'up',     code: 'UP', name: 'Gravity Pulls Up', on: 'ball',  color: '#7c5cff', mod: p => { p.g = -p.g; } },
    { id: 'bouncy', code: 'BG', name: 'Bouncy Glass',     on: 'bulbs', color: '#14b8a6', mod: p => { p.bulbBounce = true; } },
    { id: 'small',  code: 'SB', name: 'Small Ball',       on: 'ball',  color: '#f59e0b', mod: p => { p.ballR *= 0.5; } },
    { id: 'sticky', code: 'SW', name: 'Sticky Walls',     on: 'walls', color: '#84cc16', mod: p => { p.sticky = true; } },
    { id: 'magnet', code: 'MG', name: 'Magnetic Bulbs',   on: 'bulbs', color: '#ef4444', mod: p => { p.magnet = 1.6e6; } },
    { id: 'wind',   code: 'WD', name: 'East Wind',        on: 'air',   color: '#38bdf8', mod: p => { p.wind += 420; } },
    { id: 'slick',  code: 'LF', name: 'Low Friction',     on: 'walls', color: '#e879f9', mod: p => { p.drag = 0; p.wallE = 0.93; p.wallFric = 1; } },
    { id: 'split',  code: 'SP', name: 'Splitting Ball',   on: 'ball',  color: '#fb7185', mod: p => { p.split = true; } },
    { id: 'heavy',  code: 'HV', name: 'Heavy Ball',       on: 'ball',  color: '#a3a3a3', mod: p => { p.gScale *= 1.35; p.bulbSlow = 1; p.wallE *= 0.55; } },
    { id: 'moving', code: 'MV', name: 'Moving Bulbs',     on: 'bulbs', color: '#facc15', mod: p => { p.moveAmp = 46; } },
  ];
  const LAW_INDEX = Object.fromEntries(LAWS.map((l, i) => [l.id, i]));

  function baseParams() {
    return {
      g: 1000, gScale: 1, wind: 0, drag: 0.2, wallE: 0.75, wallFric: 0.95,
      sticky: false, ballR: 11, vmax: 1300, bulbBounce: false, bulbSlow: 0.78,
      magnet: 0, split: false, moveAmp: 0, movePeriod: 2.6,
    };
  }
  function params(lawIds) {
    const p = baseParams();
    for (const id of lawIds) { const l = LAWS[typeof id === 'number' ? id : LAW_INDEX[id]]; if (l) l.mod(p); }
    return p;
  }

  // ---- Seeded layout generator ----
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function makeLayout(seed) {
    const r = rng(seed * 2654435761 + 17);
    const shelves = [];
    const nShelves = 2 + Math.floor(r() * 2);
    for (let i = 0; i < nShelves; i++) {
      for (let tries = 0; tries < 40; tries++) {
        const len = 70 + r() * 60;
        const x1 = 10 + r() * (W - 20 - len);
        const y = 110 + r() * 300;
        const s = { x1, x2: x1 + len, y };
        if (shelves.every(o => Math.abs(o.y - y) > 60 || o.x2 < x1 - 30 || x1 + len < o.x1 - 30)) { shelves.push(s); break; }
      }
    }
    const bulbs = [];
    const ok = (x, y) => Math.hypot(x - LX, y - LY) > 150 && bulbs.every(b => Math.hypot(b.x - x, b.y - y) > 48) &&
      shelves.every(s => !(x > s.x1 - BULB_R && x < s.x2 + BULB_R && Math.abs(y - s.y) < BULB_R + 6));
    // about half the bulbs sit on shelves, the rest hang free
    for (const s of shelves) {
      if (bulbs.length >= 3) break;
      const x = s.x1 + 18 + r() * (s.x2 - s.x1 - 36), y = s.y - SHELF_T - BULB_R - 1;
      if (Math.hypot(x - LX, y - LY) > 150 && bulbs.every(b => Math.hypot(b.x - x, b.y - y) > 48)) bulbs.push({ x, y, shelf: true });
    }
    let guard = 0;
    while (bulbs.length < BULBS && guard++ < 2000) {
      const x = 30 + r() * (W - 60), y = 50 + r() * 430;
      if (ok(x, y)) bulbs.push({ x, y, shelf: false });
    }
    return { seed, shelves, bulbs };
  }

  // ---- Game state ----
  function newGame(layout, lawIds) {
    const p = params(lawIds);
    return {
      p, lawIds: lawIds.slice(), shelves: layout.shelves,
      bulbs: layout.bulbs.map((b, i) => ({ x0: b.x, x: b.x, y: b.y, alive: true, phase: i * 1.7 + b.y * 0.01 })),
      clock: 0, flick: 0, broken: 0, balls: [], steps: 0, inFlight: false, events: [], log: [],
    };
  }
  function clone(s) {
    return {
      p: s.p, lawIds: s.lawIds, shelves: s.shelves,
      bulbs: s.bulbs.map(b => ({ x0: b.x0, x: b.x, y: b.y, alive: b.alive, phase: b.phase })),
      clock: s.clock, flick: s.flick, broken: s.broken, balls: s.balls.map(b => Object.assign({}, b)),
      steps: s.steps, inFlight: s.inFlight, events: [], log: s.log.slice(),
    };
  }
  function mask(s) { let m = 0; s.bulbs.forEach((b, i) => { if (!b.alive) m |= 1 << i; }); return m; }

  function placeBulbs(s) {
    const p = s.p;
    if (!p.moveAmp) return;
    for (const b of s.bulbs) {
      b.x = Math.min(W - BULB_R, Math.max(BULB_R, b.x0 + p.moveAmp * Math.sin(2 * Math.PI * s.clock / p.movePeriod + b.phase)));
    }
  }

  function launch(s, angle, power) {
    const p = s.p;
    power = Math.max(0, Math.min(1, power));
    const v = p.vmax * power;
    s.balls = [{ x: LX, y: LY, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, r: p.ballR, split: false, dead: false, slow: 0, walls: 0, hits: 0 }];
    s.steps = 0; s.inFlight = true; s.flick++; s.events = [];
    s.cur = { angle, power, broken: 0, wallsBeforeFirst: -1, bulbBounces: 0, splits: 0, minY: LY, maxY: LY };
  }

  function wallContact(s, ball, nx, ny) {
    // ball is pushed out already; reflect along normal (nx, ny) which points away from the surface
    const p = s.p;
    ball.walls++;
    if (p.sticky) { ball.vx = 0; ball.vy = 0; ball.dead = true; s.events.push({ t: 'stick', x: ball.x, y: ball.y }); return; }
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      const tx = ball.vx - vn * nx, ty = ball.vy - vn * ny;
      ball.vx = tx * p.wallFric - vn * p.wallE * nx;
      ball.vy = ty * p.wallFric - vn * p.wallE * ny;
      if (-vn > 120) s.events.push({ t: 'wall', x: ball.x, y: ball.y });
    }
  }

  function step(s) {
    if (!s.inFlight) return false;
    const p = s.p;
    s.clock += DT; s.steps++;
    placeBulbs(s);
    const g = p.g * p.gScale;
    const born = [];
    for (const ball of s.balls) {
      if (ball.dead) continue;
      let ax = p.wind, ay = g;
      if (p.magnet) {
        for (const b of s.bulbs) {
          if (!b.alive) continue;
          const dx = b.x - ball.x, dy = b.y - ball.y, d2 = dx * dx + dy * dy;
          if (d2 > 160 * 160) continue;
          const d = Math.sqrt(d2), k = p.magnet / Math.max(d2, 900);
          ax += k * dx / d; ay += k * dy / d;
        }
      }
      ball.vx += ax * DT; ball.vy += ay * DT;
      if (p.drag) { const f = 1 - p.drag * DT; ball.vx *= f; ball.vy *= f; }
      ball.x += ball.vx * DT; ball.y += ball.vy * DT;
      const r = ball.r;
      // cabinet walls
      if (ball.x < r) { ball.x = r; wallContact(s, ball, 1, 0); }
      else if (ball.x > W - r) { ball.x = W - r; wallContact(s, ball, -1, 0); }
      if (!ball.dead) {
        if (ball.y < r) { ball.y = r; wallContact(s, ball, 0, 1); }
        else if (ball.y > H - r) { ball.y = H - r; wallContact(s, ball, 0, -1); }
      }
      // shelves (capsules)
      if (!ball.dead) for (const sh of s.shelves) {
        const cx = Math.max(sh.x1, Math.min(sh.x2, ball.x));
        const dx = ball.x - cx, dy = ball.y - sh.y, d2 = dx * dx + dy * dy, rr = r + SHELF_T;
        if (d2 < rr * rr) {
          const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d;
          ball.x = cx + nx * rr; ball.y = sh.y + ny * rr;
          wallContact(s, ball, nx, ny);
          if (ball.dead) break;
        }
      }
      // bulbs
      for (let i = 0; i < s.bulbs.length; i++) {
        const b = s.bulbs[i];
        if (!b.alive) continue;
        const dx = ball.x - b.x, dy = ball.y - b.y, d2 = dx * dx + dy * dy, rr = r + BULB_R;
        if (d2 < rr * rr) {
          b.alive = false; s.broken++; ball.hits++;
          if (s.cur.wallsBeforeFirst < 0) s.cur.wallsBeforeFirst = ball.walls;
          s.cur.broken++;
          s.events.push({ t: 'break', i, x: b.x, y: b.y });
          if (p.bulbBounce) {
            const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d;
            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) { ball.vx -= 2 * vn * nx; ball.vy -= 2 * vn * ny; s.cur.bulbBounces++; }
          } else { ball.vx *= p.bulbSlow; ball.vy *= p.bulbSlow; }
          if (p.split && !ball.split && s.balls.length + born.length < 3) {
            ball.split = true;
            const c = Math.cos(0.42), sn = Math.sin(0.42);
            const vx = ball.vx, vy = ball.vy;
            ball.vx = vx * c - vy * sn; ball.vy = vx * sn + vy * c;
            born.push({ x: ball.x, y: ball.y, vx: vx * c + vy * sn, vy: -vx * sn + vy * c, r: ball.r, split: true, dead: false, slow: 0, walls: ball.walls, hits: 0 });
            s.cur.splits++;
            s.events.push({ t: 'split', x: ball.x, y: ball.y });
          }
        }
      }
      if (ball.y < s.cur.minY) s.cur.minY = ball.y;
      if (ball.y > s.cur.maxY) s.cur.maxY = ball.y;
      // rest detection
      const sp2 = ball.vx * ball.vx + ball.vy * ball.vy;
      if (sp2 < 35 * 35) { if (++ball.slow > 30) ball.dead = true; } else ball.slow = 0;
    }
    for (const b of born) s.balls.push(b);
    const anyLive = s.balls.some(b => !b.dead);
    if (!anyLive || s.steps >= MAX_STEPS || s.broken >= s.bulbs.length) {
      s.inFlight = false;
      s.log.push(s.cur);
      return false;
    }
    return true;
  }

  function flick(s, angle, power) {
    launch(s, angle, power);
    while (step(s)) {}
    return s.cur;
  }

  // Path recorder (for previews and route drawings)
  function tracePath(s, angle, power, steps, every) {
    const c = clone(s); launch(c, angle, power);
    const pts = [];
    for (let i = 0; i < steps && step(c); i++) if (i % every === 0) pts.push([c.balls[0].x, c.balls[0].y]);
    return pts;
  }

  const api = { W, H, LX, LY, DT, MAX_STEPS, BULB_R, SHELF_T, FLICKS, BULBS, LAWS, LAW_INDEX,
    baseParams, params, rng, makeLayout, newGame, clone, mask, launch, step, flick, tracePath };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PPSim = api;
})(typeof self !== 'undefined' ? self : this);
