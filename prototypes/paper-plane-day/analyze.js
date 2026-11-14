// Does the fold combination change the flight, and does the best combination change with the wind?
// For each wind and each of the 18 builds, search the throw (angle x speed) for the lowest expected miss,
// averaged over release timing (gust phase) and human error (±3°, ±0.5 m/s). Usage: node analyze.js
const fs = require('fs'), path = require('path');
const P = require('./flight.js').PlaneSim;
const builds = P.allBuilds();
const ANGLES = []; for (let a = -10; a <= 60; a += 5) ANGLES.push(a * Math.PI / 180);
const SPEEDS = []; for (let s = 5; s <= 15; s += 1) SPEEDS.push(s);
const T0 = [0, 0.7, 1.4, 2.1, 2.8, 3.5];
const NOISE = [[0, 0], [3, 0.5], [-3, -0.5], [3, -0.5], [-3, 0.5]];
const out = { target: P.TARGET_X, winds: [] };
for (let w = 0; w < P.WINDS.length; w++) {
  const rows = [];
  for (const b of builds) {
    let best = { miss: 1e9 };
    let reach = 0;
    for (const a of ANGLES) for (const s of SPEEDS) {
      let tot = 0, n = 0, maxX = 0;
      for (const t0 of T0) for (const [da, ds] of NOISE) {
        const r = P.fly(b, w, { angle: a + da * Math.PI / 180, speed: s + ds, t0 });
        tot += r.miss; n++; maxX = Math.max(maxX, r.x);
      }
      reach = Math.max(reach, maxX);
      if (tot / n < best.miss) best = { miss: tot / n, angle: Math.round(a * 180 / Math.PI), speed: s };
    }
    const std = P.fly(b, w, { angle: 20 * Math.PI / 180, speed: 10, t0: 0 }, true);
    rows.push({ build: P.buildName(b), bestExpectedMiss: +best.miss.toFixed(2), bestThrow: { angleDeg: best.angle, speed: best.speed },
      maxReach: +reach.toFixed(1), standardThrow: { landX: +std.x.toFixed(1), time: +std.time.toFixed(1), maxY: +std.maxY.toFixed(1), stalls: std.stalls } });
  }
  rows.sort((a, b) => a.bestExpectedMiss - b.bestExpectedMiss);
  out.winds.push({ wind: P.WINDS[w].name, ranking: rows });
  console.log('==', P.WINDS[w].name); rows.slice(0, 5).forEach(r => console.log('  ', r.build.padEnd(30), 'miss', r.bestExpectedMiss, 'throw', JSON.stringify(r.bestThrow)));
  console.log('   worst:', rows[rows.length - 1].build, rows[rows.length - 1].bestExpectedMiss);
}
fs.writeFileSync(path.join(__dirname, 'analysis.json'), JSON.stringify(out, null, 1));
