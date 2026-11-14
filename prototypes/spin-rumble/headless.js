// Headless balance + skill test for Spin Rumble.
// Usage: node headless.js [trialsPerPair=24]
// Writes results/matrix-<bowl>.csv and results/summary.json
const fs = require('fs');
const path = require('path');
const S = require('./sim.js').SpinSim;

const TRIALS = +(process.argv[2] || 24);
const OUT = path.join(__dirname, 'results');
fs.mkdirSync(OUT, { recursive: true });

function mkRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const builds = S.allBuilds();
const names = builds.map(S.buildName);
const N = builds.length;

// "Ordinary" launches: what a mix of players would do.
function defLaunch(r) { return { angle: Math.PI / 2 + (r() - 0.5) * 1.2, power: 0.6 + r() * 0.4 }; }
function chalLaunch(r) { return { angle: -Math.PI / 2 + (r() - 0.5) * 1.8, power: 0.35 + r() * 0.75, releaseTick: Math.floor(r() * 360) }; }

const summary = { trials: TRIALS, bowls: [] };
const t0 = Date.now();
for (let b = 0; b < S.BOWLS.length; b++) {
  // wins[i][j] = times build i beat build j (counting both roles)
  const wins = Array.from({ length: N }, () => new Float64Array(N));
  const games = Array.from({ length: N }, () => new Float64Array(N));
  const hows = {};
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const r = mkRng(1000003 * b + 7919 * i + 104729 * j + 1);
    for (let k = 0; k < TRIALS; k++) {
      const res = S.run(b, { build: builds[i], launch: defLaunch(r) }, { build: builds[j], launch: chalLaunch(r) });
      hows[res.how] = (hows[res.how] || 0) + 1;
      // i defends, j challenges
      if (res.winner === 0) wins[i][j]++; else wins[j][i]++;
      games[i][j]++; games[j][i]++;
    }
  }
  const rate = wins.map((row, i) => Array.from(row, (w, j) => games[i][j] ? w / games[i][j] : 0.5));
  const mean = rate.map((row, i) => row.reduce((a, v, j) => a + (j === i ? 0 : v), 0) / (N - 1));
  const beatsAll = rate.map((row, i) => row.every((v, j) => j === i || v > 0.5));
  const worst = rate.map((row, i) => Math.min(...row.filter((_, j) => j !== i)));
  const order = mean.map((m, i) => i).sort((a, c) => mean[c] - mean[a]);
  // best counter to each of the top 5
  const counters = order.slice(0, 5).map(i => {
    let best = -1, bv = -1; for (let j = 0; j < N; j++) if (j !== i && rate[j][i] > bv) { bv = rate[j][i]; best = j; }
    return { build: names[i], mean: mean[i], counter: names[best], counterWinRate: bv };
  });
  // part-level marginals
  const part = {};
  for (const key of ['tip', 'ring', 'core']) {
    part[key] = {};
    for (const v of [...new Set(builds.map(x => x[key]))]) {
      const idx = builds.map((x, i) => x[key] === v ? i : -1).filter(i => i >= 0);
      part[key][v] = idx.reduce((a, i) => a + mean[i], 0) / idx.length;
    }
  }
  // CSV
  let csv = 'build,' + names.map(n => '"' + n + '"').join(',') + ',mean\n';
  for (let i = 0; i < N; i++) csv += '"' + names[i] + '",' + rate[i].map(v => v.toFixed(3)).join(',') + ',' + mean[i].toFixed(3) + '\n';
  fs.writeFileSync(path.join(OUT, 'matrix-' + S.BOWLS[b].id + '.csv'), csv);
  const spread = { best: mean[order[0]], median: mean[order[N >> 1]], worst: mean[order[N - 1]] };
  summary.bowls.push({
    bowl: S.BOWLS[b].name, hows, spread,
    top: order.slice(0, 8).map(i => ({ build: names[i], mean: +mean[i].toFixed(3), worstMatchup: +worst[i].toFixed(3) })),
    bottom: order.slice(-5).map(i => ({ build: names[i], mean: +mean[i].toFixed(3) })),
    dominant: order.filter(i => beatsAll[i]).map(i => names[i]),
    counters, part, rank: order.map(i => names[i]),
  });
  console.log(S.BOWLS[b].name, 'done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
// Same build tops the board on every bowl?
const topSets = summary.bowls.map(B => B.rank.slice(0, 5));
summary.crossBowl = {
  top5PerBowl: topSets,
  inTop5Everywhere: topSets[0].filter(n => topSets.every(s => s.includes(n))),
  rankOfDay1BestOnOtherDays: summary.bowls.map(B => B.rank.indexOf(topSets[0][0]) + 1),
};
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));
console.log('matrix done in', ((Date.now() - t0) / 1000).toFixed(0) + 's');
