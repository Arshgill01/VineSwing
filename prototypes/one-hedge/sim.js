// One Hedge: maze rules, BFS solver, simulated racers and simulated planters.
// Shared by index.html (inlined by build.js) and the Node crowd simulation (crowd-sim.js).
(function (root) {
  'use strict';
  const W = 9, H = 13, NC = W * H, NS = NC * 8, FULL = 7;
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const DNAME = ['up', 'right', 'down', 'left'];
  // Stopper codes: >=0 hedge cell, -1 garden wall, -2 closed exit gate, -3 exited.
  const WALL = -1, GATE = -2, EXIT = -3;

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0; let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- garden ----------
  function newGarden() { return { w: W, h: H, cells: new Int16Array(NC).fill(-1), hedges: [], apples: [], start: (H - 1) * W + 4, exitX: 4 }; }
  function clone(g) { return { w: W, h: H, cells: g.cells.slice(), hedges: g.hedges.slice(), apples: g.apples.slice(), start: g.start, exitX: g.exitX }; }
  function addHedge(g, c, owner) { g.cells[c] = g.hedges.length; g.hedges.push({ cell: c, owner: owner, order: g.hedges.length }); return g; }
  function removeHedge(g, idx) {
    const out = clone(g); out.cells.fill(-1); out.hedges = [];
    g.hedges.forEach((h, i) => { if (i !== idx) addHedge(out, h.cell, h.owner); });
    return out;
  }
  function withHedge(g, c, owner) { return addHedge(clone(g), c, owner || '?'); }
  function legal(g, c) { return c >= 0 && c < NC && g.cells[c] < 0 && c !== g.start && g.apples.indexOf(c) < 0; }

  // ---------- rules ----------
  // A roll: move in dir until the next cell is a hedge or the garden edge. Apples are collected when passed over.
  // The exit is a gap in the top wall at column exitX; it opens once all three apples are collected.
  const RR = { pos: 0, mask: 0, stop: 0, len: 0, moved: false, exit: false };
  function roll(g, appleAt, pos, dir, mask) {
    let x = pos % W, y = (pos / W) | 0, len = 0;
    const dx = DX[dir], dy = DY[dir];
    RR.exit = false;
    for (;;) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) {
        if (ny < 0 && x === g.exitX) {
          if (mask === FULL) { RR.exit = true; RR.stop = EXIT; len++; } else RR.stop = GATE;
        } else RR.stop = WALL;
        break;
      }
      const n = ny * W + nx;
      if (g.cells[n] >= 0) { RR.stop = n; break; }
      x = nx; y = ny; len++;
      const a = appleAt[n]; if (a >= 0) mask |= 1 << a;
    }
    RR.pos = y * W + x; RR.mask = mask; RR.len = len; RR.moved = len > 0;
    return RR;
  }
  function appleIndex(g) { const a = new Int8Array(NC).fill(-1); g.apples.forEach((c, i) => { a[c] = i; }); return a; }

  // ---------- solver ----------
  // Forward BFS over (cell, appleMask) from the gate, then backward BFS from the exit over the reachable graph.
  function solve(g) {
    const appleAt = appleIndex(g);
    const dist = new Int16Array(NS).fill(-1);
    const nxt = new Int32Array(NS * 4).fill(-1); // -1 no-op, -2 exits, else target state
    const stp = new Int16Array(NS * 4).fill(WALL);
    const order = [];
    const a0 = appleAt[g.start];
    const s0 = g.start * 8 + (a0 >= 0 ? 1 << a0 : 0);
    dist[s0] = 0; order.push(s0);
    let par = -1;
    for (let qi = 0; qi < order.length; qi++) {
      const s = order[qi], pos = s >> 3, mask = s & 7;
      for (let d = 0; d < 4; d++) {
        roll(g, appleAt, pos, d, mask);
        stp[s * 4 + d] = RR.stop;
        if (!RR.moved) continue;
        if (RR.exit) { nxt[s * 4 + d] = -2; if (par < 0) par = dist[s] + 1; continue; }
        const t = RR.pos * 8 + RR.mask;
        nxt[s * 4 + d] = t;
        if (dist[t] < 0) { dist[t] = dist[s] + 1; order.push(t); }
      }
    }
    // backward distances to goal (-1 = trapped: can never escape from here)
    const dGoal = new Int16Array(NS).fill(-1);
    const rev = new Map();
    const q = [];
    for (const s of order) for (let d = 0; d < 4; d++) {
      const t = nxt[s * 4 + d];
      if (t === -2) { if (dGoal[s] < 0) { dGoal[s] = 1; q.push(s); } }
      else if (t >= 0) { let l = rev.get(t); if (!l) rev.set(t, l = []); l.push(s); }
    }
    for (let qi = 0; qi < q.length; qi++) {
      const t = q[qi], l = rev.get(t); if (!l) continue;
      for (const s of l) if (dGoal[s] < 0) { dGoal[s] = dGoal[t] + 1; q.push(s); }
    }
    return { g, appleAt, dist, nxt, stp, order, par, dGoal, s0 };
  }

  // number of distinct optimal swipe sequences
  function countOptimal(sol) {
    if (sol.par < 0) return 0;
    const { dist, dGoal, nxt, order, par } = sol;
    const cnt = new Float64Array(NS); cnt[sol.s0] = 1; let total = 0;
    for (const s of order) {
      if (!cnt[s]) continue;
      for (let d = 0; d < 4; d++) {
        const t = nxt[s * 4 + d];
        if (t === -2) { if (dist[s] + 1 === par) total += cnt[s]; }
        else if (t >= 0 && dist[t] === dist[s] + 1 && dGoal[t] >= 0 && dist[t] + dGoal[t] === par) cnt[t] += cnt[s];
      }
    }
    return total;
  }

  // one optimal route as a list of {dir, from, to, stop}
  function optimalRoute(sol, r) {
    if (sol.par < 0) return null;
    const out = []; let s = sol.s0;
    while (true) {
      const opts = [];
      for (let d = 0; d < 4; d++) {
        const t = sol.nxt[s * 4 + d];
        if (t === -2 && sol.dGoal[s] === 1) opts.push(d);
        else if (t >= 0 && sol.dGoal[t] >= 0 && sol.dGoal[t] === sol.dGoal[s] - 1) opts.push(d);
      }
      const d = r ? opts[(r() * opts.length) | 0] : opts[0];
      const t = sol.nxt[s * 4 + d];
      out.push({ dir: d, from: s >> 3, to: t === -2 ? -1 : t >> 3, stop: sol.stp[s * 4 + d] });
      if (t === -2) return out;
      s = t;
    }
  }

  // ---------- simulated racers ----------
  // A racer is a noisy route-reader: at each stop it prefers moves that bring it closer to escaping
  // (softmax over true distance-to-goal with skill beta). Best of `tries` attempts counts.
  function runRacer(sol, r, beta, maxSw) {
    let s = sol.s0; const moves = [];
    const w = [0, 0, 0, 0];
    for (let k = 0; k < maxSw; k++) {
      let best = 1e9;
      for (let d = 0; d < 4; d++) {
        const t = sol.nxt[s * 4 + d];
        if (t === -1) { w[d] = -1; continue; }
        w[d] = t === -2 ? 0 : (sol.dGoal[t] < 0 ? 40 : sol.dGoal[t]);
        if (w[d] < best) best = w[d];
      }
      let tot = 0;
      for (let d = 0; d < 4; d++) { w[d] = w[d] < 0 ? 0 : Math.exp(-beta * (w[d] - best)); tot += w[d]; }
      let x = r() * tot, d = 0;
      for (; d < 3; d++) { x -= w[d]; if (x <= 0 && w[d] > 0) break; }
      while (w[d] === 0) d = (d + 1) & 3;
      const t = sol.nxt[s * 4 + d];
      moves.push({ dir: d, from: s >> 3, to: t === -2 ? -1 : t >> 3, stop: sol.stp[s * 4 + d] });
      if (t === -2) return { done: true, swipes: k + 1, moves };
      s = t;
    }
    return { done: false, swipes: maxSw, moves };
  }

  function racers(sol, n, seed, opts) {
    opts = opts || {};
    const tries = opts.tries || 3, maxSw = opts.maxSw || 30;
    const r = rng(seed);
    const out = [];
    for (let i = 0; i < n; i++) {
      const beta = 0.35 + 2.4 * r();
      let best = null;
      for (let k = 0; k < tries; k++) {
        const run = runRacer(sol, r, beta, maxSw);
        if (!best || (run.done && (!best.done || run.swipes < best.swipes))) best = run;
      }
      best.beta = beta;
      out.push(best);
    }
    return out;
  }
  // how many racers' best runs stopped on each hedge cell
  function loadMap(list) {
    const m = new Map();
    for (const run of list) {
      const seen = new Set();
      for (const mv of run.moves) if (mv.stop >= 0) seen.add(mv.stop);
      for (const c of seen) m.set(c, (m.get(c) || 0) + 1);
    }
    return m;
  }

  // ---------- seeded starting garden ----------
  function seedGarden(seed, opts) {
    opts = opts || {};
    const r = rng(seed * 7919 + 13);
    for (let attempt = 0; attempt < 5000; attempt++) {
      const g = newGarden();
      g.exitX = 1 + ((r() * 7) | 0);
      const nh = (opts.minSeed || 6) + ((r() * 4) | 0);
      const free = [];
      for (let c = 0; c < NC; c++) if (c !== g.start) free.push(c);
      shuffle(free, r);
      let fi = 0;
      // apples: rows 1..H-3, spread apart
      while (g.apples.length < 3 && fi < free.length) {
        const c = free[fi++]; const x = c % W, y = (c / W) | 0;
        if (y < 1 || y > H - 3) continue;
        if (g.apples.some(a => Math.abs(a % W - x) + Math.abs(((a / W) | 0) - y) < 4)) continue;
        g.apples.push(c);
      }
      for (let k = 0; k < nh && fi < free.length; fi++) {
        const c = free[fi];
        if (!legal(g, c)) continue;
        addHedge(g, c, 'the garden'); k++;
      }
      const sol = solve(g);
      if (sol.par >= (opts.minPar || 3) && sol.par <= (opts.maxPar || 7)) return g;
    }
    throw new Error('no seed garden for ' + seed);
  }

  // ---------- usernames ----------
  const A = ['mossy', 'thorny', 'sleepy', 'bramble', 'quiet', 'muddy', 'clover', 'acorn', 'drizzle', 'fern', 'pebble', 'hazel', 'tangle', 'snail', 'wren', 'puddle', 'barley', 'nettle', 'plum', 'soggy', 'velvet', 'hollow', 'crumpet', 'teasel'];
  const B = ['gardener', 'hedgehog', 'trowel', 'rake', 'badger', 'shears', 'toad', 'beetle', 'compost', 'sprout', 'mole', 'robin', 'bulb', 'turnip', 'hoe', 'gnome', 'spade', 'thistle', 'vole', 'marrow'];
  function nameGen(seed) {
    const r = rng(seed * 31 + 7); const used = new Set();
    return function () {
      for (;;) {
        const n = A[(r() * A.length) | 0] + '_' + B[(r() * B.length) | 0] + (r() < 0.45 ? ((r() * 90 + 10) | 0) : '');
        if (!used.has(n)) { used.add(n); return n; }
      }
    };
  }

  // ---------- simulated planters ----------
  // incentive: 'random' | 'devious' (max added swipes) | 'load' (max racers whose best route stops on it)
  // k: candidate cells a strategic planter previews before choosing (Infinity = perfect greedy)
  // casual: share of planters who just drop a hedge somewhere legal
  function scoreLoad(g2, cell, evalSeed, R) {
    const sol2 = solve(g2);
    if (sol2.par < 0) return null;
    const list = racers(sol2, R, evalSeed, { tries: 2, maxSw: 25 });
    let n = 0;
    for (const run of list) { for (const mv of run.moves) if (mv.stop === cell) { n++; break; } }
    return { sol: sol2, load: n };
  }

  function crowd(start, N, incentive, seed, opts) {
    opts = opts || {};
    const k = opts.k == null ? 12 : opts.k, casual = opts.casual == null ? 0.25 : opts.casual, R = opts.R || 40;
    const maxPar = opts.maxPar || 999, cap = opts.cap || 999;
    const r = rng(seed * 104729 + 3);
    const names = opts.names || nameGen(seed);
    let g = clone(start);
    const history = [];
    let sol = solve(g);
    let weeded = 0, refused = 0;
    for (let i = 0; i < N; i++) {
      const who = names();
      // hedge cap: the hedge fewest racers bonked withers overnight to make room
      if (g.hedges.length >= cap) {
        const lm = loadMap(racers(sol, R, seed * 977 + i, { tries: 2, maxSw: 25 }));
        const order = g.hedges.map((h, j) => j).sort((a, b) => (lm.get(g.hedges[a].cell) || 0) - (lm.get(g.hedges[b].cell) || 0) || a - b);
        for (const j of order) { const g2 = removeHedge(g, j); const s2 = solve(g2); if (s2.par > 0 && s2.par <= maxPar) { g = g2; sol = s2; weeded++; break; } }
      }
      const cands = [];
      for (let c = 0; c < NC; c++) if (legal(g, c)) cands.push(c);
      shuffle(cands, r);
      const isCasual = incentive === 'random' || r() < casual;
      let best = null;
      const limit = isCasual ? cands.length : Math.min(k, cands.length);
      let tried = 0;
      for (let ci = 0; ci < cands.length && tried < limit; ci++) {
        const c = cands[ci];
        const g2 = withHedge(g, c, who);
        let score, sol2;
        if (isCasual) {
          sol2 = solve(g2); if (sol2.par < 0 || sol2.par > maxPar) { refused++; continue; }
          best = { c, g2, sol2, score: 0 }; break;
        }
        if (incentive === 'devious') {
          sol2 = solve(g2); if (sol2.par < 0 || sol2.par > maxPar) { refused++; continue; }
          score = sol2.par - sol.par + r() * 0.01;
        } else {
          const s = scoreLoad(g2, c, seed * 1000 + i, R); if (!s || s.sol.par > maxPar) { refused++; continue; }
          sol2 = s.sol; score = s.load + r() * 0.01;
        }
        tried++;
        if (!best || score > best.score) best = { c, g2, sol2, score };
      }
      if (!best) continue;
      history.push({ cell: best.c, owner: who, casual: isCasual, parBefore: sol.par, parAfter: best.sol2.par });
      g = best.g2; sol = best.sol2;
    }
    return { garden: g, history, sol, weeded, refused };
  }

  // ---------- analysis ----------
  function analyze(g, opts) {
    opts = opts || {};
    const sol = solve(g);
    const res = { par: sol.par };
    if (sol.par < 0) return res;
    res.optRoutes = countOptimal(sol);
    res.hedges = g.hedges.length;
    res.density = g.hedges.length / NC;
    res.states = sol.order.length;
    let traps = 0; for (const s of sol.order) if (sol.dGoal[s] < 0) traps++;
    res.trapFrac = traps / sol.order.length;
    // cells the hedgehog can ever pass over or stop on
    const seen = new Uint8Array(NC);
    for (const s of sol.order) {
      seen[s >> 3] = 1;
      for (let d = 0; d < 4; d++) {
        if (sol.nxt[s * 4 + d] === -1) continue;
        let x = (s >> 3) % W, y = ((s >> 3) / W) | 0;
        for (;;) { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || nx >= W || ny < 0 || ny >= H || g.cells[ny * W + nx] >= 0) break; x = nx; y = ny; seen[y * W + x] = 1; }
      }
    }
    let empty = 0, reach = 0; for (let c = 0; c < NC; c++) if (g.cells[c] < 0) { empty++; if (seen[c]) reach++; }
    res.reachFrac = reach / empty;
    // pockets: reachable stop cells with only one way out
    const stopCells = new Map();
    for (const s of sol.order) {
      let m = 0; for (let d = 0; d < 4; d++) if (sol.nxt[s * 4 + d] !== -1) m++;
      const c = s >> 3; stopCells.set(c, Math.max(stopCells.get(c) || 0, m));
    }
    let pockets = 0; for (const v of stopCells.values()) if (v <= 1) pockets++;
    res.stopCells = stopCells.size; res.pockets = pockets;
    // route-reading: along one optimal route, how many moves are available and how many are optimal
    const route = optimalRoute(sol);
    let opt = 0, avail = 0, forks = 0, s = sol.s0, borderStops = 0, hedgeStops = 0;
    const routeCells = new Set();
    for (const mv of route) {
      let a = 0, o = 0;
      for (let d = 0; d < 4; d++) {
        const t = sol.nxt[s * 4 + d]; if (t === -1) continue; a++;
        if ((t === -2 && sol.dGoal[s] === 1) || (t >= 0 && sol.dGoal[t] === sol.dGoal[s] - 1)) o++;
      }
      avail += a; opt += o; if (a >= 3) forks++;
      if (mv.stop >= 0) hedgeStops++; else if (mv.stop !== EXIT) borderStops++;
      // trail cells
      let x = mv.from % W, y = (mv.from / W) | 0; routeCells.add(mv.from);
      const to = mv.to;
      while (to >= 0 && y * W + x !== to) { x += DX[mv.dir]; y += DY[mv.dir]; routeCells.add(y * W + x); }
      s = sol.nxt[s * 4 + mv.dir];
    }
    res.route = route.map(m => DNAME[m.dir][0].toUpperCase()).join('');
    res.availPerStop = avail / route.length;
    res.optPerStop = opt / route.length;
    res.hedgeStopFrac = hedgeStops / Math.max(1, route.length - 1);
    res.routeCells = Array.from(routeCells);
    // simulated racers
    const R = opts.racers || 200;
    const list = racers(sol, R, opts.seed || 99);
    let atPar = 0, fin = 0, sw = 0;
    for (const run of list) { if (run.done) { fin++; sw += run.swipes; if (run.swipes === sol.par) atPar++; } }
    res.racerParRate = atPar / R; res.racerFinish = fin / R; res.racerOver = fin ? sw / fin - sol.par : NaN;
    const lm = loadMap(list);
    let dead = 0, top = 0;
    for (const h of g.hedges) { const v = lm.get(h.cell) || 0; if (!v) dead++; if (v > top) top = v; }
    res.deadWeight = dead / Math.max(1, g.hedges.length);
    res.topLoad = top / R;
    res.load = lm;
    return res;
  }

  const api = { W, H, NC, FULL, DX, DY, DNAME, WALL, GATE, EXIT, rng, shuffle, newGarden, clone, addHedge, withHedge, removeHedge, legal, roll, appleIndex, solve, countOptimal, optimalRoute, runRacer, racers, loadMap, seedGarden, nameGen, crowd, analyze, scoreLoad };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OneHedge = api;
})(this);
