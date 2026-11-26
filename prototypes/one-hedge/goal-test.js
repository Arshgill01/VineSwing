// Main-thread experiment (2026-11-26): can a crowd steer tomorrow's par to an exact Garden Goal, and does the
// forward-forecast incentive pile saplings up at the exit chokepoint?
// Planters: a share `coop` move tomorrow's par toward the Goal (ties broken by forecast bonks); the rest maximise
// forecast bonks. Night root order: 'bonks' (best forecast first) or 'goal' (saplings that move par toward the
// Goal first, then bonks). Goal each day: an exact par drawn from 8..13 that differs from the morning's plan.
// Usage: node goal-test.js [seeds=4] [days=16]
const S = require('./sim.js');
const SEEDS = +(process.argv[2] || 4), DAYS = +(process.argv[3] || 16), WARM = 3, FR = 16;
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const bonks = (rs, c) => rs.filter(r => r.moves.some(m => m.stop === c)).length;
const forecast = (tg, seed) => { const s = S.solve(tg); return s.par < 0 ? [] : S.racers(s, FR, seed, { tries: 2, maxSw: 30 }); };
const nearExit = (g, c) => { const x = c % S.W, y = (c / S.W) | 0; return Math.abs(x - g.exitX) + y <= 2; };

function run(N, coop, order) {
  const acc = { hit: [], off: [], near: [], ties: [], dist0: [] };
  for (let seed = 1; seed <= SEEDS; seed++) {
    const L = S.livingStart(seed, {});
    for (let d = 0; d < DAYS; d++) {
      S.recordRuns(L, 10);
      const plan0 = S.solve(S.tomorrowNow(L, [])).par;
      let goal; do { goal = 8 + ((L.r() * 6) | 0); } while (goal === plan0);
      const saplings = [];
      for (let i = 0; i < N; i++) {
        const cur = S.tomorrowNow(L, saplings), curPar = S.solve(cur).par;
        const cands = []; for (let c = 0; c < S.NC; c++) if (S.legal(cur, c)) cands.push(c);
        S.shuffle(cands, L.r);
        const isCoop = L.r() < coop;
        let best = null, tried = 0;
        for (const c of cands) {
          if (tried >= 8) break;
          const tg = S.withHedge(cur, c, 'x'), s2 = S.solve(tg);
          if (s2.par < 0 || s2.par > 14) continue;
          tried++;
          const k = bonks(forecast(tg, seed * 997 + d * 31 + i), c);
          const toward = Math.abs(curPar - goal) - Math.abs(s2.par - goal);
          const key = isCoop ? toward * 100 + k : k;
          if (!best || key > best.key) best = { cell: c, key, k, toward };
        }
        if (best) saplings.push({ cell: best.cell, owner: 'p' + i, score: best.k, toward: best.toward });
      }
      if (d >= WARM && saplings.length) {
        acc.near.push(saplings.filter(s => nearExit(L.g, s.cell)).length / saplings.length);
        const top = Math.max(...saplings.map(s => s.score));
        acc.ties.push(saplings.filter(s => s.score === top).length / saplings.length);
      }
      if (order === 'goal') {
        // nightly: greedily root saplings that bring par closest to the goal; S.night roots in descending score order
        const base = S.tomorrowBase(L); let g = base; const rest = saplings.slice(); let rank = 1e6;
        while (rest.length) {
          const p0 = Math.abs(S.solve(g).par - goal);
          let bi = -1, bv = -1e9;
          rest.forEach((s, j) => { if (!S.legal(g, s.cell)) return; const p = S.solve(S.withHedge(g, s.cell, 'x')).par; if (p < 0 || p > 14) return; const v = (p0 - Math.abs(p - goal)) * 100 + s.score; if (v > bv) { bv = v; bi = j; } });
          if (bi < 0 || bv < 0) { rest.forEach(s => { s.score = -1; }); break; }
          const s = rest.splice(bi, 1)[0]; g = S.withHedge(g, s.cell, 'x'); s.score = rank--;
        }
      }
      const goalDay = d >= WARM;
      S.night(L, order === 'goal' ? saplings.filter(s => s.score >= 0) : saplings);
      if (goalDay) { const p = S.solve(L.g).par; acc.hit.push(p === goal ? 1 : 0); acc.off.push(Math.abs(p - goal)); acc.dist0.push(Math.abs(plan0 - goal)); }
    }
  }
  return { N, coop, order, days: acc.hit.length, hit: (100 * mean(acc.hit)).toFixed(0) + '%', off: mean(acc.off).toFixed(2), off0: mean(acc.dist0).toFixed(2), near: (100 * mean(acc.near)).toFixed(0) + '%', ties: (100 * mean(acc.ties)).toFixed(0) + '%' };
}
const rows = [];
for (const N of [5, 15]) for (const coop of [0, 0.5, 1]) for (const order of ['bonks', 'goal']) { rows.push(run(N, coop, order)); process.stderr.write('.'); }
let md = '| Planters/day | Share cooperative | Root order | Days | Goal hit exactly | Mean miss after night (par steps) | Mean miss of the morning plan | Saplings within 2 of exit | Tied at top score |\n|---|---|---|---|---|---|---|---|---|\n';
for (const r of rows) md += `| ${r.N} | ${r.coop} | ${r.order} | ${r.days} | ${r.hit} | ${r.off} | ${r.off0} | ${r.near} | ${r.ties} |\n`;
require('fs').writeFileSync(require('path').join(__dirname, 'results', 'goal-test.md'), md);
console.log('\n' + md);
