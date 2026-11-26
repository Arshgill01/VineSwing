// Main-thread experiment (2026-11-26): is a FORWARD preview honest where the backward replay is not?
// Backward (Hedgerow as written): "would have stopped K of today's N runs" — replays TODAY's runs on today's garden.
// Forward (proposed fix): simulate racers on TOMORROW's garden as it stands now (wilts applied, saplings so far,
// plus yours) and count how many stop on your sapling.
// Both previews are recorded for every sapling; planters choose by the forward forecast in mode 'fwd', or by the
// backward score in mode 'back' (the original). Rooting order follows the chosen score.
// Usage: node preview-test.js [seeds=4] [days=20]
const S = require('./sim.js');
const SEEDS = +(process.argv[2] || 4), DAYS = +(process.argv[3] || 20), WARM = 4, R = 40, FR = 24;
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
function corr(xs, ys) { const mx = mean(xs), my = mean(ys); let a = 0, b = 0, c = 0; xs.forEach((x, i) => { a += (x - mx) * (ys[i] - my); b += (x - mx) ** 2; c += (ys[i] - my) ** 2; }); return a / Math.sqrt(b * c); }
const stopsOn = (runs, cell) => runs.filter(r => r.moves.some(m => m.stop === cell)).length;

function forecast(cur, cell, seed) {
  const g2 = S.withHedge(cur, cell, 'x');
  const sol = S.solve(g2);
  if (sol.par < 0 || sol.par > 14) return null;
  const runs = S.racers(sol, FR, seed, { tries: 2, maxSw: 30 });
  return { k: stopsOn(runs, cell), n: runs.length, onRoute: (S.optimalRoute ? 0 : 0) };
}

function run(mode, N) {
  const out = { back: [], fwd: [], act: [], ties: [] };
  for (let seed = 1; seed <= SEEDS; seed++) {
    const L = S.livingStart(seed, {});
    let prev = null;
    for (let d = 0; d < DAYS; d++) {
      const rec = S.recordRuns(L, R);
      // honesty check on yesterday's rooted saplings
      if (prev && d >= WARM) for (const sp of prev) if (sp.fate === 'rooted') {
        out.back.push(sp.back / R); out.fwd.push(sp.fwd / FR); out.act.push(stopsOn(rec.runs, sp.cell) / rec.runs.length);
      }
      const saplings = [];
      for (let i = 0; i < N; i++) {
        const cur = S.tomorrowNow(L, saplings);
        const cands = []; for (let c = 0; c < S.NC; c++) if (S.legal(cur, c)) cands.push(c);
        S.shuffle(cands, L.r);
        const casual = L.r() < 0.25;
        let best = null, tried = 0;
        for (const c of cands) {
          if (tried >= (casual ? 1 : 8)) break;
          const f = forecast(cur, c, seed * 1000 + d * 10 + i);
          if (!f) continue;
          tried++;
          const back = rec.cross.get(c) || 0;
          const cand = { cell: c, owner: 'p' + i, back, fwd: f.k };
          cand.score = (mode === 'fwd' ? f.k : back) + L.r() * 0.01;
          if (!best || cand.score > best.score) best = cand;
        }
        if (best) { best.score = Math.floor(best.score); saplings.push(best); }
      }
      if (d >= WARM) {
        const top = Math.max(...saplings.map(s => s.score), 0);
        out.ties.push(saplings.length ? saplings.filter(s => s.score === top).length / saplings.length : 0);
      }
      S.night(L, saplings);
      prev = saplings;
    }
  }
  return {
    mode, N, n: out.act.length,
    back: (100 * mean(out.back)).toFixed(0) + '%', fwd: (100 * mean(out.fwd)).toFixed(0) + '%', act: (100 * mean(out.act)).toFixed(0) + '%',
    corrBack: corr(out.back, out.act).toFixed(2), corrFwd: corr(out.fwd, out.act).toFixed(2),
    tiedAtTop: (100 * mean(out.ties)).toFixed(0) + '%',
  };
}
const rows = [];
for (const N of [3, 10, 30]) for (const mode of ['back', 'fwd']) { rows.push(run(mode, N)); process.stderr.write(mode + ' N=' + N + '\n'); }
let md = '| Planters choose by | Planters/day | Rooted saplings measured | Backward preview (mean) | Forward preview (mean) | Actual next-day stops (mean) | corr(backward, actual) | corr(forward, actual) | Planters tied at top score |\n|---|---|---|---|---|---|---|---|---|\n';
for (const r of rows) md += `| ${r.mode} | ${r.N} | ${r.n} | ${r.back} | ${r.fwd} | ${r.act} | ${r.corrBack} | ${r.corrFwd} | ${r.tiedAtTop} |\n`;
require('fs').writeFileSync(require('path').join(__dirname, 'results', 'preview-test.md'), md);
console.log(md);
