// Hedgerow living-garden simulation: one garden, N planters per day, 3-day wilt, 24-hedge cap,
// 8 saplings root per night (best "would have stopped" first), par kept <= 14, generator tops up below 6.
// Usage: node living-sim.js [seeds=6] [days=30]   Writes results/living.json and results/living.md
const fs = require('fs'), path = require('path');
const S = require('./sim.js');
const SEEDS = +(process.argv[2] || 6), DAYS = +(process.argv[3] || 30), WARM = 5;
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
function jacc(A, B) { A = new Set(A); B = new Set(B); let i = 0; for (const x of A) if (B.has(x)) i++; return (A.size + B.size - i) ? i / (A.size + B.size - i) : 1; }
function corr(xs, ys) { const mx = mean(xs), my = mean(ys); let a = 0, b = 0, c = 0; xs.forEach((x, i) => { a += (x - mx) * (ys[i] - my); b += (x - mx) ** 2; c += (ys[i] - my) ** 2; }); return a / Math.sqrt(b * c); }
const rows = [];
for (const N of [3, 10, 30, 100]) {
  const acc = { par: [], band: [], hedges: [], gen: [], rep: [], rootedShare: [], routeJ: [], hedgeJ: [], pred: [], act: [], felt: [], routes: new Set(), days: 0, ages: [0, 0, 0] };
  for (let seed = 1; seed <= SEEDS; seed++) {
    const { log } = S.living(seed, DAYS, N, { R: 40 });
    for (let d = WARM; d < log.length; d++) {
      const day = log[d], prev = log[d - 1];
      const a = S.analyze(day.g, { racers: 60, seed: d });
      acc.days++;
      acc.par.push(a.par); acc.band.push(a.par >= 6 && a.par <= 14 ? 1 : 0); acc.hedges.push(day.g.hedges.length);
      for (const h of day.g.hedges) { const age = Math.min(2, day.day - h.born); if (age >= 0) acc.ages[age]++; }
      acc.gen.push(prev.night.gen); acc.rep.push(prev.night.reprieve);
      acc.rootedShare.push(N ? prev.night.rooted / N : 0);
      acc.routes.add(a.route);
      const pa = S.analyze(prev.g, { racers: 10, seed: d });
      acc.routeJ.push(jacc(a.routeCells, pa.routeCells));
      acc.hedgeJ.push(jacc(day.g.hedges.map(h => h.cell), prev.g.hedges.map(h => h.cell)));
      // preview honesty: yesterday's "would have stopped" share vs share of today's runs that actually stop on it
      let felt = 0;
      for (const sp of prev.saplings) {
        if (sp.fate !== 'rooted') continue;
        const actual = day.runs.filter(r => r.moves.some(m => m.stop === sp.cell)).length / day.runs.length;
        acc.pred.push(sp.score / prev.runs.length); acc.act.push(actual);
        if (actual >= 0.05) felt++;
      }
      acc.felt.push(N ? felt / N : 0);
    }
  }
  const ageTot = acc.ages[0] + acc.ages[1] + acc.ages[2];
  rows.push({
    N, days: acc.days,
    par: mean(acc.par).toFixed(1) + ' (' + Math.min(...acc.par) + '–' + Math.max(...acc.par) + ')',
    inBand: (100 * mean(acc.band)).toFixed(0) + '%',
    hedges: mean(acc.hedges).toFixed(1),
    ages: acc.ages.map(x => (100 * x / ageTot).toFixed(0)).join('/'),
    gen: mean(acc.gen).toFixed(1), reprieve: mean(acc.rep).toFixed(1),
    rooted: (100 * mean(acc.rootedShare)).toFixed(0) + '%',
    felt: (100 * mean(acc.felt)).toFixed(0) + '%',
    routeJ: mean(acc.routeJ).toFixed(2), hedgeJ: mean(acc.hedgeJ).toFixed(2),
    distinct: acc.routes.size + '/' + acc.days,
    pred: (100 * mean(acc.pred)).toFixed(0) + '%', act: (100 * mean(acc.act)).toFixed(0) + '%', corr: corr(acc.pred, acc.act).toFixed(2),
  });
  process.stderr.write('N=' + N + ' done\n');
}
const cols = [['N', 'Planters/day'], ['days', 'Days measured'], ['par', 'Par mean (min–max)'], ['inBand', 'Days par 6–14'], ['hedges', 'Hedges'], ['ages', 'Age 0/1/2 %'], ['gen', 'Bot saplings/night'], ['reprieve', 'Reprieves/night'], ['rooted', 'Saplings that root'], ['felt', 'Planters whose hedge stops >=5% next day'], ['routeJ', 'Route overlap vs yesterday'], ['hedgeJ', 'Hedge overlap vs yesterday'], ['distinct', 'Distinct optimal routes'], ['pred', 'Preview "would have stopped"'], ['act', 'Actually stopped next day'], ['corr', 'Preview/actual corr']];
let md = '| ' + cols.map(c => c[1]).join(' | ') + ' |\n|' + cols.map(() => '---').join('|') + '|\n';
for (const r of rows) md += '| ' + cols.map(c => r[c[0]]).join(' | ') + ' |\n';
fs.writeFileSync(path.join(__dirname, 'results', 'living.md'), md);
fs.writeFileSync(path.join(__dirname, 'results', 'living.json'), JSON.stringify(rows, null, 1));
console.log(md);
