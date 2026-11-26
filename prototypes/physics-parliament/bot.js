// Flick-search bot for Physics Parliament. Node only.
const S = require('./sim.js');

const N_ANG = 72;                                  // 5-degree steps, full circle
const POWERS = [0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1.0];
const SHOTS = [];
for (let i = 0; i < N_ANG; i++) for (const p of POWERS) SHOTS.push({ a: -Math.PI + (i / N_ANG) * 2 * Math.PI, p });

const pop = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };

// Beam search over 3 flicks; states deduped by which bulbs are broken.
function search(layout, laws, beam = 6) {
  const g0 = S.newGame(layout, laws);
  let level = [{ st: g0, plan: [] }];
  let grid = null, best = { bulbs: 0, plan: [], log: [] }, sims = 0;
  for (let f = 0; f < S.FLICKS; f++) {
    const next = new Map();
    for (const e of level) {
      const counts = f === 0 ? new Int8Array(SHOTS.length) : null;
      for (let k = 0; k < SHOTS.length; k++) {
        const c = S.clone(e.st);
        S.flick(c, SHOTS[k].a, SHOTS[k].p); sims++;
        if (counts) counts[k] = c.broken;
        const m = S.mask(c);
        if (c.broken > best.bulbs) best = { bulbs: c.broken, plan: e.plan.concat([SHOTS[k]]), log: c.log };
        if (best.bulbs >= S.BULBS && f > 0) return { ...best, grid, sims };
        if (!next.has(m)) next.set(m, { st: c, plan: e.plan.concat([SHOTS[k]]) });
      }
      if (counts) grid = counts;
    }
    if (best.bulbs >= S.BULBS) return { ...best, grid, sims };
    level = [...next.entries()].sort((x, y) => pop(y[0]) - pop(x[0])).slice(0, beam).map(x => x[1]);
  }
  return { ...best, grid, sims };
}

function play(layout, laws, plan) {
  const g = S.newGame(layout, laws);
  for (const s of plan) { if (g.broken >= S.BULBS) break; S.flick(g, s.a, s.p); }
  return g;
}

// A flailing player: three random upward-ish flicks.
function randomPlayer(layout, laws, trials, seed) {
  const r = S.rng(seed), out = [];
  for (let t = 0; t < trials; t++) {
    const g = S.newGame(layout, laws);
    for (let f = 0; f < 3 && g.broken < S.BULBS; f++) S.flick(g, -Math.PI + r() * Math.PI, 0.35 + r() * 0.65);
    out.push(g.broken);
  }
  return out;
}

// Replays the bot's plan with thumb noise (angle sd 2 deg, power sd 4%).
function noisyReplay(layout, laws, plan, trials, seed) {
  const r = S.rng(seed), out = [];
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / Math.sqrt(0.5); };
  for (let t = 0; t < trials; t++) {
    const g = S.newGame(layout, laws);
    for (const s of plan) { if (g.broken >= S.BULBS) break; S.flick(g, s.a + gauss() * 2 * Math.PI / 180, Math.min(1, s.p + gauss() * 0.04)); }
    out.push(g.broken);
  }
  return out;
}

function corr(a, b) {
  const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n;
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; sab += x * y; saa += x * x; sbb += y * y; }
  if (saa === 0 || sbb === 0) return saa === sbb ? 1 : 0;
  return sab / Math.sqrt(saa * sbb);
}

module.exports = { SHOTS, POWERS, N_ANG, search, play, randomPlayer, noisyReplay, corr, pop };
