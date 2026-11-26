// Headless law-combination analysis for Physics Parliament.
// Usage: node analyze.js [layouts=8]
// Runs the beam-search bot on: no laws, each single law, all C(10,3)=120 triples, on N seeded layouts.
// Writes results/triples.csv, results/summary.json and prints markdown tables.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');
const fs = require('fs');
const path = require('path');
const S = require('./sim.js');
const B = require('./bot.js');

const deg = a => Math.round(a * 180 / Math.PI);

function runJob(job) {
  const lay = S.makeLayout(job.seed);
  const r = B.search(lay, job.laws);
  const rp = B.randomPlayer(lay, job.laws, 40, job.seed * 31 + 7).sort((a, b) => a - b);
  const nr = B.noisyReplay(lay, job.laws, r.plan, 24, job.seed * 17 + 3);
  // route features from the replayed best plan
  const g = B.play(lay, job.laws, r.plan);
  const route = g.log.map(c => ({ a: deg(c.angle), p: c.power, broken: c.broken, bank: c.wallsBeforeFirst > 0, bb: c.bulbBounces, sp: c.splits, down: Math.sin(c.angle) > 0.05 }));
  return {
    key: job.key, seed: job.seed, bulbs: r.bulbs, flicks: r.plan.length, sims: r.sims,
    grid: Array.from(r.grid), hitFrac: r.grid.reduce((a, v) => a + (v > 0), 0) / r.grid.length,
    rndMedian: rp[rp.length >> 1], rndClear: rp.filter(x => x >= 5).length / rp.length, rndMean: rp.reduce((a, b) => a + b, 0) / rp.length,
    noisyMean: nr.reduce((a, b) => a + b, 0) / nr.length, noisyClear: nr.filter(x => x >= 5).length / nr.length,
    route,
  };
}

if (!isMainThread) {
  parentPort.on('message', jobs => { parentPort.postMessage(jobs.map(runJob)); });
  return;
}

const L = +(process.argv[2] || 8);
const SEEDS = Array.from({ length: L }, (_, i) => i + 1);
const ids = S.LAWS.map(l => l.id);
const sets = [{ key: 'none', laws: [] }];
for (const a of ids) sets.push({ key: a, laws: [a] });
const triples = [];
for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) for (let k = j + 1; k < 10; k++) triples.push([ids[i], ids[j], ids[k]]);
for (const t of triples) sets.push({ key: t.join('+'), laws: t });
const jobs = [];
for (const s of sets) for (const seed of SEEDS) jobs.push({ key: s.key, laws: s.laws, seed });

const t0 = Date.now();
const nW = Math.max(1, os.cpus().length - 1);
const results = [];
let next = 0, done = 0;
const CH = 4;
const workers = Array.from({ length: nW }, () => new Worker(__filename));
function feed(w) {
  if (next >= jobs.length) { w.terminate(); return; }
  const batch = jobs.slice(next, next + CH); next += CH; w.postMessage(batch);
}
workers.forEach(w => {
  w.on('message', res => {
    results.push(...res); done += res.length;
    if (done % 80 < CH) process.stderr.write(`  ${done}/${jobs.length} jobs, ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
    if (done === jobs.length) finish(); else feed(w);
  });
  feed(w);
});

function mean(a) { return a.reduce((x, y) => x + y, 0) / (a.length || 1); }
function median(a) { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; }

function finish() {
  const by = {};
  for (const r of results) (by[r.key] = by[r.key] || {})[r.seed] = r;
  const base = by.none;
  const agg = {};
  for (const s of sets) {
    const rows = SEEDS.map(sd => by[s.key][sd]);
    const corrBase = mean(rows.map(r => B.corr(r.grid, base[r.seed].grid)));
    let corrSingle = null, maskedBy = null;
    if (s.laws.length === 3) {
      const cs = s.laws.map(l => mean(rows.map(r => B.corr(r.grid, by[l][r.seed].grid))));
      corrSingle = Math.max(...cs); maskedBy = s.laws[cs.indexOf(corrSingle)];
    }
    const flat = rows.flatMap(r => r.route);
    agg[s.key] = {
      laws: s.laws, clearRate: mean(rows.map(r => r.bulbs >= 5 ? 1 : 0)),
      bestMean: mean(rows.map(r => r.bulbs)), bestMin: Math.min(...rows.map(r => r.bulbs)),
      flicksToClear: mean(rows.filter(r => r.bulbs >= 5).map(r => r.flicks)),
      rndMedian: median(rows.map(r => r.rndMedian)), rndMean: mean(rows.map(r => r.rndMean)), rndClear: mean(rows.map(r => r.rndClear)),
      noisyMean: mean(rows.map(r => r.noisyMean)), noisyClear: mean(rows.map(r => r.noisyClear)),
      hitFrac: mean(rows.map(r => r.hitFrac)), corrBase, corrSingle, maskedBy,
      bulbsPerFlick: mean(flat.map(f => f.broken)), bankFrac: mean(flat.map(f => f.bank ? 1 : 0)),
      downFrac: mean(flat.map(f => f.down ? 1 : 0)), bulbBounce: mean(flat.map(f => f.bb)), splitUse: mean(flat.map(f => f.sp)),
      angles: flat.map(f => f.a),
    };
  }
  // Flags (thresholds are judgment; see FINDINGS.md)
  for (const k in agg) {
    const a = agg[k], f = [];
    if (a.clearRate < 0.5) f.push('BROKEN-hard');
    if (a.rndMedian >= 4 || a.rndClear >= 0.25) f.push('BROKEN-trivial');
    if (!f.length && a.corrBase >= 0.7) f.push('DULL-same-as-base');
    if (!f.length && a.laws.length === 3 && a.corrSingle >= 0.9) f.push('DULL-one-law-masks');
    if (!f.length && a.noisyClear < 0.1 && a.clearRate >= 0.5) f.push('KNIFE-EDGE');
    a.flags = f;
  }
  fs.mkdirSync(path.join(__dirname, 'results'), { recursive: true });
  const cols = ['key', 'clearRate', 'bestMean', 'flicksToClear', 'rndMedian', 'rndMean', 'rndClear', 'noisyMean', 'noisyClear', 'hitFrac', 'corrBase', 'corrSingle', 'maskedBy', 'bulbsPerFlick', 'bankFrac', 'downFrac', 'bulbBounce', 'flags'];
  const csv = [cols.join(',')].concat(Object.entries(agg).map(([k, a]) => cols.map(c => {
    const v = c === 'key' ? k : c === 'flags' ? a.flags.join('|') : a[c];
    return typeof v === 'number' ? (Number.isFinite(v) ? v.toFixed(3) : '') : (v == null ? '' : v);
  }).join(','))).join('\n');
  fs.writeFileSync(path.join(__dirname, 'results', 'triples.csv'), csv + '\n');
  const perLayout = results.map(r => ({ key: r.key, seed: r.seed, bulbs: r.bulbs, flicks: r.flicks, rndMedian: r.rndMedian, noisyMean: r.noisyMean, route: r.route }));
  fs.writeFileSync(path.join(__dirname, 'results', 'summary.json'), JSON.stringify({ layouts: SEEDS, agg, perLayout }, null, 1));
  console.log(`done ${jobs.length} jobs in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  process.exit(0);
}
