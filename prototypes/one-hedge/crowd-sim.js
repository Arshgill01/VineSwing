// Headless crowd simulation for One Hedge.
// Usage: node crowd-sim.js [seeds=10]
// N simulated planters each add one hedge to a seeded 9x13 garden under different incentives,
// then the final maze is measured. Writes results/crowd.json and results/crowd.md.
const fs = require('fs');
const path = require('path');
const S = require('./sim.js');

const SEEDS = +(process.argv[2] || 10);
const OUT = path.join(__dirname, 'results');
fs.mkdirSync(OUT, { recursive: true });

const VARIANTS = [
  { id: 'random', label: 'random (everyone casual)', inc: 'random', opts: {} },
  { id: 'devious', label: 'devious (max +swipes)', inc: 'devious', opts: {} },
  { id: 'load', label: 'load-bearing (max racers stopped)', inc: 'load', opts: {} },
  { id: 'devious-band', label: 'devious, par capped at 14', inc: 'devious', opts: { maxPar: 14 } },
  { id: 'load-band', label: 'load-bearing, par capped at 14', inc: 'load', opts: { maxPar: 14 } },
  { id: 'load-band-cap', label: 'load-bearing, par<=14, 24-hedge cap + weeding', inc: 'load', opts: { maxPar: 14, cap: 24 } },
  { id: 'devious-band-cap', label: 'devious, par<=14, 24-hedge cap + weeding', inc: 'devious', opts: { maxPar: 14, cap: 24 } },
];
const NS = [10, 30, 100];

const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const fmt = (a, d = 1) => { const m = mean(a); return m.toFixed(d) + ' (' + Math.min(...a).toFixed(d) + '–' + Math.max(...a).toFixed(d) + ')'; };
const pct = a => (100 * mean(a)).toFixed(0) + '%';

const rows = [];
const raw = [];
const t0 = Date.now();
// baseline: the seed gardens themselves
const seeds = Array.from({ length: SEEDS }, (_, i) => i + 1);
const seedGardens = seeds.map(s => S.seedGarden(s));
const base = seedGardens.map((g, i) => S.analyze(g, { seed: 500 + i }));
rows.push(summarise('seed garden only', 0, base, seedGardens.map(() => ({ weeded: 0, refused: 0, planted: 0, felt: 0, zeroGain: 0, gain: 0 }))));

for (const v of VARIANTS) for (const N of NS) {
  const res = [], meta = [];
  seeds.forEach((s, i) => {
    const c = S.crowd(seedGardens[i], N, v.inc, s, v.opts);
    const a = S.analyze(c.garden, { seed: 500 + i });
    let felt = 0;
    for (const h of c.garden.hedges) if (h.owner !== 'the garden' && (a.load.get(h.cell) || 0) >= 10) felt++;
    const gains = c.history.map(h => h.parAfter - h.parBefore);
    res.push(a); meta.push({ weeded: c.weeded, refused: c.refused, planted: c.history.length, felt: felt / N, zeroGain: gains.filter(x => x <= 0).length / Math.max(1, gains.length), gain: gains.length ? mean(gains) : 0 });
    raw.push({ variant: v.id, N, seed: s, par: a.par, route: a.route, hedges: a.hedges, routeCells: a.routeCells, cells: Array.from(c.garden.cells).map(x => x >= 0 ? 1 : 0).join(''), metrics: strip(a), meta: meta[meta.length - 1] });
  });
  rows.push(summarise(v.label, N, res, meta, v.id));
  process.stderr.write(v.id + ' N=' + N + ' ' + ((Date.now() - t0) / 1000).toFixed(1) + 's\n');
}

function strip(a) { const o = Object.assign({}, a); delete o.load; delete o.routeCells; return o; }
function summarise(label, N, res, meta, id) {
  const inBand = res.filter(a => a.par >= 6 && a.par <= 14).length;
  return {
    id, label, N,
    planted: mean(meta.map(m => m.planted)).toFixed(0),
    par: fmt(res.map(a => a.par)),
    inBand: inBand + '/' + res.length,
    optRoutes: fmt(res.map(a => a.optRoutes)),
    density: pct(res.map(a => a.density)),
    reach: pct(res.map(a => a.reachFrac)),
    traps: pct(res.map(a => a.trapFrac)),
    pockets: fmt(res.map(a => a.pockets)),
    avail: fmt(res.map(a => a.availPerStop), 2),
    hedgeStops: pct(res.map(a => a.hedgeStopFrac)),
    racerPar: pct(res.map(a => a.racerParRate)),
    racerFinish: pct(res.map(a => a.racerFinish)),
    deadWeight: pct(res.map(a => a.deadWeight)),
    weeded: mean(meta.map(m => m.weeded)).toFixed(0),
    felt: pct(meta.map(m => m.felt)),
    zeroGain: pct(meta.map(m => m.zeroGain)),
  };
}

// ---- day-to-day difference ----
function jacc(a, b) { const A = new Set(a), B = new Set(b); let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); }
function cellJ(a, b) { let i = 0, u = 0; for (let k = 0; k < a.length; k++) { const x = a[k] === '1', y = b[k] === '1'; if (x && y) i++; if (x || y) u++; } return u ? i / u : 0; }
function pairs(list, f) { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push(f(list[i], list[j])); return out; }
const days = {};
for (const id of ['devious', 'load', 'load-band', 'load-band-cap']) {
  const list = raw.filter(r => r.variant === id && r.N === 30);
  days[id] = {
    routes: list.map(r => r.seed + ':' + r.route + ' (par ' + r.par + ')'),
    routeCellJaccard: mean(pairs(list, (a, b) => jacc(a.routeCells, b.routeCells))),
    hedgeJaccard: mean(pairs(list, (a, b) => cellJ(a.cells, b.cells))),
    distinctRoutes: new Set(list.map(r => r.route)).size,
    firstMoves: list.map(r => r.route[0]).join(''),
    upShare: mean(list.map(r => (r.route.match(/U/g) || []).length / r.route.length)),
  };
}
// same starting garden, different crowds: does the crowd converge to the same maze?
const conv = {};
for (const id of ['devious', 'load-band', 'load-band-cap']) {
  const v = VARIANTS.find(x => x.id === id);
  const list = [];
  for (let k = 1; k <= 6; k++) {
    const c = S.crowd(seedGardens[0], 30, v.inc, 1000 + k, v.opts);
    const a = S.analyze(c.garden, { seed: 9 });
    list.push({ cells: Array.from(c.garden.cells).map(x => x >= 0 ? 1 : 0).join(''), routeCells: a.routeCells, route: a.route, par: a.par });
  }
  conv[id] = { routes: list.map(r => r.route + ' (par ' + r.par + ')'), hedgeJaccard: mean(pairs(list, (a, b) => cellJ(a.cells, b.cells))), routeCellJaccard: mean(pairs(list, (a, b) => jacc(a.routeCells, b.routeCells))) };
}

fs.writeFileSync(path.join(OUT, 'crowd.json'), JSON.stringify({ seeds: SEEDS, rows, days, conv, raw: raw.map(r => Object.assign({}, r, { routeCells: undefined })) }, null, 1));

const cols = [['label', 'Incentive'], ['N', 'N'], ['planted', 'Hedges planted'], ['par', 'Par mean (min–max)'], ['inBand', 'Par 6–14'], ['optRoutes', 'Optimal routes'], ['density', 'Hedge density'], ['reach', 'Cells reachable'], ['traps', 'Trap states'], ['pockets', 'Pockets'], ['avail', 'Moves per stop on route'], ['hedgeStops', 'Route stops on hedges'], ['racerPar', 'Racers hit par'], ['racerFinish', 'Racers escape'], ['deadWeight', 'Hedges nobody bonks'], ['weeded', 'Weeded'], ['felt', 'Planters whose hedge stops >=5% of racers'], ['zeroGain', 'Planters seeing +0 swipes']];
let md = '| ' + cols.map(c => c[1]).join(' | ') + ' |\n|' + cols.map(() => '---').join('|') + '|\n';
for (const r of rows) md += '| ' + cols.map(c => r[c[0]]).join(' | ') + ' |\n';
md += '\n## Day-to-day (N=30, ' + SEEDS + ' seeds)\n\n';
for (const id in days) { const d = days[id]; md += `**${id}**: route-cell Jaccard between days ${d.routeCellJaccard.toFixed(2)}, hedge-layout Jaccard ${d.hedgeJaccard.toFixed(2)}, distinct optimal routes ${d.distinctRoutes}/${SEEDS}, first moves ${d.firstMoves}, share of 'up' swipes ${(d.upShare * 100).toFixed(0)}%\n\n  ${d.routes.join('  \n  ')}\n\n`; }
md += '## Same seed garden, six different crowds (N=30)\n\n';
for (const id in conv) { const d = conv[id]; md += `**${id}**: hedge-layout Jaccard ${d.hedgeJaccard.toFixed(2)}, route-cell Jaccard ${d.routeCellJaccard.toFixed(2)}  \n  ${d.routes.join('  \n  ')}\n\n`; }
fs.writeFileSync(path.join(OUT, 'crowd.md'), md);
console.log(md);
console.log('total', ((Date.now() - t0) / 1000).toFixed(1) + 's');
