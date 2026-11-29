// Vineswing engine (UMD): course format, deterministic physics, run plans (input logs), planner bot, simulated players.
// Determinism: only + - * / and sqrt in the physics path, so a run replays identically in any JS engine.
// That is what lets a real server re-simulate a submitted run to verify its time.
(function (root) {
  'use strict';
  const DT = 1 / 120, G = 1700, RANGE = 330, VMAX = 1500, VBOOST = 1850, FLOOR = 720, CEIL = -420, R = 20, PUMP = 420;
  const PW = 70, BALL = 26, LEAF = 40, ACORN = 24, MUSH = 55;
  const START = { x: 110, y: 455 };
  const MINLEN = 1400, MAXLEN = 6400, MAXITEMS = 90;
  // piece catalogue: what the builder offers. lvl = player level that unlocks it.
  const PIECES = [
    { t: 'peg', name: 'Peg', lvl: 1, tip: 'Hold to hook on' },
    { t: 'mush', name: 'Mushroom', lvl: 1, tip: 'Bounces you up' },
    { t: 'pillar', name: 'Bramble', lvl: 1, tip: 'Thorny pillar' },
    { t: 'acorn', name: 'Acorn', lvl: 1, tip: 'Optional pickup' },
    { t: 'hang', name: 'Hanging', lvl: 2, tip: 'Bramble from above' },
    { t: 'ball', name: 'Thorn ball', lvl: 3, tip: 'Floating hazard' },
    { t: 'leaf', name: 'Gust leaf', lvl: 4, tip: 'Speed boost' },
    { t: 'bob', name: 'Bob peg', lvl: 5, tip: 'Peg that moves' },
  ];

  function rng(seed) { let x = (Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ 0xc2b2ae35) >>> 0 || 1; for (let i = 0; i < 4; i++) { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; } return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  const sq = v => v * v;

  // ---------- course compile ----------
  // course = { id, title, by, len, items:[{t,x,y,a?}] }
  function compile(c) {
    const cc = { len: c.len, hooks: [], mush: [], pillars: [], hangs: [], balls: [], leaves: [], acorns: [] };
    for (const it of c.items) {
      if (it.t === 'peg') cc.hooks.push({ x: it.x, y: it.y, a: 0 });
      else if (it.t === 'bob') cc.hooks.push({ x: it.x, y: it.y, a: it.a || 70 });
      else if (it.t === 'mush') cc.mush.push({ x: it.x });
      else if (it.t === 'pillar') cc.pillars.push({ x: it.x, y: it.y });
      else if (it.t === 'hang') cc.hangs.push({ x: it.x, y: it.y });
      else if (it.t === 'ball') cc.balls.push({ x: it.x, y: it.y });
      else if (it.t === 'leaf') cc.leaves.push({ x: it.x, y: it.y });
      else if (it.t === 'acorn') cc.acorns.push({ x: it.x, y: it.y });
    }
    return cc;
  }
  // bob pegs: smooth up-down on a 2.4 s cycle (smoothstep of a triangle wave: no trig, so it's deterministic)
  const BOBP = 2.4;
  function bobOff(t, a) { if (!a) return 0; let ph = t / BOBP; ph -= Math.floor(ph); const u = ph < 0.5 ? ph * 2 : 2 - ph * 2, sm = u * u * (3 - 2 * u); return (sm * 2 - 1) * a; }
  function hookPos(h, t) { return h.a ? [h.x, h.y + bobOff(t, h.a)] : [h.x, h.y]; }

  function newState() { return { x: START.x, y: START.y, vx: 0, vy: 0, hook: -1, len: 0, started: false, dead: false, done: false, t: 0, tick: 0, rot: 0, boost: 0, leaves: 0, acorns: 0, deathBy: null }; }
  function clone(s) { return { ...s }; }
  // nearest hook in range, preferring hooks ahead of the player
  function target(cc, s) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < cc.hooks.length; i++) {
      const [px, py] = hookPos(cc.hooks[i], s.t), d2 = sq(px - s.x) + sq(py - s.y);
      if (d2 > RANGE * RANGE) continue;
      const score = Math.sqrt(d2) + (px < s.x - 40 ? 400 : 0);
      if (score < bd) { bd = score; best = i; }
    }
    return best;
  }
  // one fixed step. returns an event string or null ('hook','release','bounce','boost','acorn','thorns','finish')
  function step(cc, s, hold) {
    if (s.dead || s.done) return null;
    let ev = null;
    if (!s.started) { if (!hold) return null; s.started = true; s.vx = 260; s.vy = -120; }
    if (hold && s.hook < 0) { const t = target(cc, s); if (t >= 0) { const [px, py] = hookPos(cc.hooks[t], s.t); s.hook = t; s.len = Math.sqrt(sq(px - s.x) + sq(py - s.y)); ev = 'hook'; } }
    if (!hold && s.hook >= 0) { s.hook = -1; ev = 'release'; s.vx *= 1.08; s.vy *= 1.08; }
    s.vy += G * DT;
    s.x += s.vx * DT; s.y += s.vy * DT;
    if (s.hook >= 0) {
      const [px, py] = hookPos(cc.hooks[s.hook], s.t), dx = s.x - px, dy = s.y - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > s.len) {
        const nx = dx / d, ny = dy / d; s.x = px + nx * s.len; s.y = py + ny * s.len;
        const vr = s.vx * nx + s.vy * ny; if (vr > 0) { s.vx -= vr * nx; s.vy -= vr * ny; }
        const sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy); if (sp > 1) { const k = 1 + PUMP * DT / sp; s.vx *= k; s.vy *= k; }
      }
    }
    // gust leaves: a shove forward along your heading (each leaf once per run)
    for (let i = 0; i < cc.leaves.length; i++) {
      if (s.leaves & (1 << i)) continue; const L = cc.leaves[i];
      if (sq(s.x - L.x) + sq(s.y - L.y) < sq(LEAF + R)) {
        s.leaves |= 1 << i; const sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1, want = Math.max(sp * 1.35, 1150);
        s.vx = s.vx / sp * want; s.vy = s.vy / sp * want; if (s.vx < 300) s.vx = 300; s.boost = 0.7; ev = 'boost';
      }
    }
    if (s.boost > 0) s.boost -= DT;
    const cap = s.boost > 0 ? VBOOST : VMAX, sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
    if (sp > cap) { const k = cap / sp; s.vx *= k; s.vy *= k; }
    s.rot += s.vx * DT / R;
    for (let i = 0; i < cc.acorns.length; i++) { if (s.acorns & (1 << i)) continue; const A = cc.acorns[i]; if (sq(s.x - A.x) + sq(s.y - A.y) < sq(ACORN + R)) { s.acorns |= 1 << i; ev = 'acorn'; } }
    for (const m of cc.mush) if (s.x > m.x - MUSH && s.x < m.x + MUSH && s.y > FLOOR - 40 && s.vy > 0) { s.vy = -1250; s.y = FLOOR - 41; ev = 'bounce'; }
    for (const p of cc.pillars) if (s.x + R > p.x && s.x - R < p.x + PW && s.y + R > p.y + 4) { s.dead = true; s.deathBy = 'pillar'; return 'thorns'; }
    for (const p of cc.hangs) if (s.x + R > p.x && s.x - R < p.x + PW && s.y - R < p.y - 4) { s.dead = true; s.deathBy = 'hang'; return 'thorns'; }
    for (const b of cc.balls) if (sq(s.x - b.x) + sq(s.y - b.y) < sq(BALL + R - 5)) { s.dead = true; s.deathBy = 'ball'; return 'thorns'; }
    if (s.y + R > FLOOR) { s.dead = true; s.deathBy = 'floor'; return 'thorns'; }
    if (s.y < CEIL) s.vy = Math.max(s.vy, 0);
    if (s.x > cc.len) { s.done = true; return 'finish'; }
    s.t += DT; s.tick++;
    return ev;
  }

  // ---------- plans: a run as decisions ----------
  // plan = [[r0,g0],[r1,g1],...]: after the i-th hook, hold r ticks then let go; then wait g ticks and press again
  // (the press turns into the next hook as soon as a peg is in range). The first press starts the run.
  // Any human run reduces to exactly this, because holding with no peg in reach changes nothing.
  function runPlan(cc, plan, opt) {
    opt = opt || {};
    const jit = opt.jitter || null, path = opt.path ? [] : null, s = newState();
    let i = 0, hold = true, since = 0, phase = 'press', r = 0, g = 0, hooks = 0;
    const maxT = opt.maxTicks || 120 * 70;
    const evs = opt.events ? [] : null;
    for (let n = 0; n < maxT && !s.dead && !s.done; n++) {
      const ev = step(cc, s, hold);
      if (ev && evs) evs.push([n, ev]);
      if (path && n % 4 === 0) path.push(Math.round(s.x), Math.round(s.y), s.hook);
      if (ev === 'hook') {
        hooks++; const d = plan[i] || [60, 0]; r = d[0]; g = d[1];
        if (jit) { r = Math.max(1, Math.round(r + jit())); g = Math.max(0, Math.round(g + jit() * 0.8)); }
        phase = 'hooked'; since = 0; continue;
      }
      since++;
      if (phase === 'hooked' && since >= r) { hold = false; phase = 'air'; since = 0; i++; if (i >= plan.length) phase = 'out'; }
      else if (phase === 'air' && since >= g) { hold = true; phase = 'press'; }
    }
    if (path) path.push(Math.round(s.x), Math.round(s.y), -1);
    return { done: s.done, dead: s.dead, t: s.t, x: s.x, y: s.y, acorns: s.acorns, deathBy: s.deathBy, path, hooks, evs };
  }
  // convert a recorded human input log (ticks where hold flipped) into a plan
  function planFromLog(cc, log) {
    // log: array of ticks at which hold toggled, starting with a press at tick 0 (start)
    const s = newState(), plan = []; let hold = false, li = 0, hookTick = -1, relTick = -1, pressTick = 0, cur = null;
    for (let n = 0; n < 120 * 90 && !s.dead && !s.done; n++) {
      while (li < log.length && log[li] <= n) { hold = !hold; if (hold) pressTick = n; li++; }
      const ev = step(cc, s, hold);
      if (ev === 'hook') { if (cur) { cur[1] = Math.max(0, pressTick - relTick); plan.push(cur); } cur = [1, 0]; hookTick = n; }
      if (ev === 'release' && cur) { cur[0] = Math.max(1, n - hookTick - 1); relTick = n; }
    }
    if (cur) { cur[1] = 0; plan.push(cur); }
    return plan;
  }

  // ---------- planner: beam search over (hold r, wait g) per hook ----------
  const RS = []; for (let r = 4; r <= 168; r += 4) RS.push(r);
  const GS = [0, 3, 6, 10, 15, 21, 28, 36, 46, 58, 72, 90];
  function rollout(cc, s0, r, g, bestT) {
    const s = clone(s0); let hold = true, since = 0, phase = 'hooked';
    for (let n = 0; n < 1400; n++) {
      const ev = step(cc, s, hold);
      if (s.dead) return { kind: 'dead', s };
      if (s.done) return { kind: 'done', s };
      if (bestT && s.t > bestT) return { kind: 'dead', s };
      if (ev === 'hook' && phase === 'press') return { kind: 'hook', s };
      since++;
      if (phase === 'hooked' && since >= r) { hold = false; phase = 'air'; since = 0; }
      else if (phase === 'air' && since >= g) { hold = true; phase = 'press'; }
    }
    return { kind: 'dead', s };
  }
  function plan(c, opt) {
    opt = opt || {}; const cc = c.hooks ? c : compile(c), B = opt.beam || 4, deadline = opt.budget || 1e9, minR = opt.minR || 0, minG = opt.minG || 0, sw = opt.speedW == null ? 1 : opt.speedW, rw = opt.robW || 45;
    // first: hold from tick 0 until the first hook
    const s0 = newState(); let n = 0; while (n++ < 600) { const ev = step(cc, s0, true); if (ev === 'hook' || s0.dead) break; }
    if (s0.hook < 0) return null;
    let beam = [{ s: s0, plan: [] }], best = null, depth = 0, work = 0;
    while (beam.length && depth < 60) {
      depth++; const cand = new Map();
      for (const node of beam) {
        const grid = []; // grid[ri][gi] = result
        for (let ri = 0; ri < RS.length; ri++) {
          grid.push([]);
          for (let gi = 0; gi < GS.length; gi++) {
            if (RS[ri] < minR || GS[gi] < minG) { grid[ri].push({ kind: 'dead' }); continue; }
            const res = rollout(cc, node.s, RS[ri], GS[gi], best && best.t); work++;
            grid[ri].push(res);
          }
        }
        for (let ri = 0; ri < RS.length; ri++) for (let gi = 0; gi < GS.length; gi++) {
          const res = grid[ri][gi]; if (res.kind === 'dead') continue;
          const p = node.plan.concat([[RS[ri], GS[gi]]]);
          // robustness: neighbours (timing +-1 step) that also succeed the same way
          let rob = 0; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0]]) { const q = grid[ri + a] && grid[ri + a][gi + b]; if (q && q.kind === res.kind && (res.kind === 'done' || q.s.hook === res.s.hook)) rob++; }
          if (res.kind === 'done') { const sc = res.s.t * sw - rob * 0.06; if (rob >= (opt.minRob || 2) && (!best || sc < best.sc)) best = { t: res.s.t, sc, plan: p, rob }; continue; }
          const h = cc.hooks[res.s.hook]; if (h.x <= cc.hooks[node.s.hook].x + 20) continue; // must make progress
          const sc = h.x + res.s.vx * 0.12 - res.s.t * 60 * sw + rob * rw;
          const key = res.s.hook; const prev = cand.get(key); if (!prev || sc > prev.sc) cand.set(key, { s: res.s, plan: p, sc });
        }
        if (work > deadline) break;
      }
      beam = [...cand.values()].sort((a, b) => b.sc - a.sc).slice(0, B);
      if (best) beam = beam.filter(nd => nd.s.t < best.t - 0.3);
      if (work > deadline) break;
    }
    return best;
  }

  // ---------- simulated players ----------
  const A1 = ['fern', 'moss', 'hollow', 'thistle', 'clover', 'bramble', 'nettle', 'acorn', 'puddle', 'barley', 'sorrel', 'willow', 'pebble', 'mallow', 'juniper', 'tansy', 'bracken', 'hazel', 'rowan', 'sedge', 'burdock', 'quince', 'yarrow', 'birch'];
  const A2 = ['rake', 'mole', 'vole', 'wren', 'spade', 'finch', 'toad', 'trowel', 'badger', 'hare', 'gnome', 'beetle', 'otter', 'newt', 'stoat', 'moth', 'snail', 'shrew', 'robin', 'heron'];
  const HATS = ['none', 'sprig', 'acorn', 'daisy', 'beanie', 'shroom', 'crown', 'bow'];
  function name(r) { return A1[(r() * A1.length) | 0] + '_' + A2[(r() * A2.length) | 0] + (10 + ((r() * 89) | 0)); }
  function gauss(r) { return (r() + r() + r() + r() - 2) * 1.2247; }
  // one simulated redditor tries a course: jittered copies of a good run, getting steadier each try, until they finish or give up
  function simPlayer(cc, basePlan, seed, skill) {
    const r = rng(seed), patience = 2 + Math.floor(r() * 26 * (0.35 + skill));
    let tries = 0, best = null, bestTry = -1, falls = [];
    for (; tries < patience; tries++) {
      const sigma = (0.6 + (1 - skill) * 9) * Math.pow(0.95, tries);
      const tr = rng(seed * 31 + tries * 7 + 1);
      const res = runPlan(cc, basePlan, { jitter: () => gauss(tr) * sigma, maxTicks: 120 * 40 });
      if (res.done) { if (!best || res.t < best.t) { best = res; bestTry = tries; } if (r() < 0.55 + skill * 0.2) { tries++; break; } }
      else falls.push(Math.round(res.x));
    }
    return { seed, skill, tries, t: best ? best.t : null, acorns: best ? best.acorns : 0, bestTry, falls };
  }
  // replay the exact attempt a sim player made (for drawing their ghost)
  function simAttempt(cc, basePlan, sp, tryIdx) {
    const sigma = (0.6 + (1 - sp.skill) * 9) * Math.pow(0.95, tryIdx);
    const tr = rng(sp.seed * 31 + tryIdx * 7 + 1);
    return runPlan(cc, basePlan, { jitter: () => gauss(tr) * sigma, path: true, maxTicks: 120 * 40 });
  }
  function bits(n) { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }

  const api = { DT, G, RANGE, VMAX, FLOOR, CEIL, R, PW, BALL, LEAF, ACORN, MUSH, START, MINLEN, MAXLEN, MAXITEMS, PIECES, HATS, BOBP,
    rng, compile, hookPos, bobOff, newState, clone, target, step, runPlan, planFromLog, plan, simPlayer, simAttempt, name, gauss, bits, A1, A2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VS = api;
})(this);
