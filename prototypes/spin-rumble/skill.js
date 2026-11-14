// How much does skill change the outcome of a fixed matchup?
// For each sampled matchup vs the hardcoded champion's fixed launch, sweep the challenger's launch space
// (angle x power x release timing). Report:
//   random      = win rate of a random launch (no skill)
//   bestNoisy   = win rate of the best launch when executed with human error (skilled player)
//   worstNoisy  = win rate of the worst launch with the same error (bad launch)
//   steerGain   = change in win rate when a simple steering bot drives the challenger after release
// Usage: node skill.js
const fs = require('fs');
const path = require('path');
const S = require('./sim.js').SpinSim;
function mkRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const builds = S.allBuilds();
const champ = S.CHAMPION;
const ANG = 15, POW = 10, REL = 10; // 1,500 launches per matchup
const angles = Array.from({ length: ANG }, (_, i) => -Math.PI / 2 + (i / (ANG - 1) - 0.5) * 1.8);
const powers = Array.from({ length: POW }, (_, i) => 0.35 + i * (0.8 / (POW - 1)));
const rels = Array.from({ length: REL }, (_, i) => Math.round(i * 36));
const NOISE = { angle: 0.07, power: 0.06, rel: 9 }; // ~4°, 6% pull length, 75 ms

function steerBot(M) {
  const [A, B] = M.tops; if (!B.released) return null;
  const r = Math.hypot(B.x, B.y);
  // keep out of the gaps when near the rim
  if (r > 0.72 && S.inGap(M.bowl, B.x * 1.3, B.y * 1.3)) return [-B.x / r, -B.y / r];
  const myHit = S.ringHit(B) * B.w, theirHit = S.ringHit(A) * A.w;
  const dx = A.x - B.x, dy = A.y - B.y, d = Math.hypot(dx, dy) || 1;
  const ar = Math.hypot(A.x, A.y);
  if (myHit >= theirHit * 0.9 || ar > 0.7) return [dx / d, dy / d]; // press when stronger or when they are near the edge
  return [-B.x / (r || 1) * 0.6, -B.y / (r || 1) * 0.6];             // otherwise hold the centre
}

function play(b, chalBuild, L, steer) {
  return S.run(b, champ, { build: chalBuild, launch: { angle: L.angle, power: L.power, releaseTick: L.rel } }, steer ? steerBot : null).winner === 1;
}

const rng = mkRng(42);
const sample = [];
for (let b = 0; b < S.BOWLS.length; b++) {
  // 8 challenger builds per bowl: spread across the space
  const picks = new Set(); while (picks.size < 8) picks.add(Math.floor(rng() * builds.length));
  for (const i of picks) sample.push([b, i]);
}

const rows = [];
for (const [b, i] of sample) {
  const B = builds[i];
  const grid = [];
  for (const a of angles) for (const p of powers) for (const r of rels) grid.push({ angle: a, power: p, rel: r, win: play(b, B, { angle: a, power: p, rel: r }, false) });
  const random = grid.filter(g => g.win).length / grid.length;
  // noisy execution around each grid point (sampled subset for speed)
  const nr = mkRng(1000 + i * 7 + b);
  const noisy = grid.filter((_, k) => k % 3 === 0).map(g => {
    let w = 0; const K = 10;
    for (let k = 0; k < K; k++) w += play(b, B, { angle: g.angle + (nr() - 0.5) * 2 * NOISE.angle, power: g.power + (nr() - 0.5) * 2 * NOISE.power, rel: Math.max(0, Math.round(g.rel + (nr() - 0.5) * 2 * NOISE.rel)) }, false) ? 1 : 0;
    return w / K;
  });
  const bestNoisy = Math.max(...noisy), worstNoisy = Math.min(...noisy);
  // steering gain on random launches
  const sr = mkRng(77 + i + 1000 * b); let s0 = 0, s1 = 0; const SN = 200;
  for (let k = 0; k < SN; k++) {
    const L = { angle: angles[0] + sr() * (angles[ANG - 1] - angles[0]), power: 0.35 + sr() * 0.8, rel: Math.floor(sr() * 360) };
    s0 += play(b, B, L, false) ? 1 : 0; s1 += play(b, B, L, true) ? 1 : 0;
  }
  rows.push({ bowl: S.BOWLS[b].name, build: S.buildName(B), random: +random.toFixed(3), bestNoisy: +bestNoisy.toFixed(3), worstNoisy: +worstNoisy.toFixed(3),
    noSteer: +(s0 / SN).toFixed(3), withSteerBot: +(s1 / SN).toFixed(3) });
  console.log(rows[rows.length - 1]);
}
const avg = (k) => +(rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(3);
const out = { champion: champ, noise: NOISE, launchesPerMatchup: ANG * POW * REL, rows,
  averages: { random: avg('random'), bestNoisy: avg('bestNoisy'), worstNoisy: avg('worstNoisy'), noSteer: avg('noSteer'), withSteerBot: avg('withSteerBot') },
  matchupsWithNoWinningLaunch: rows.filter(r => r.bestNoisy === 0).length };
fs.mkdirSync(path.join(__dirname, 'results'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'results', 'skill.json'), JSON.stringify(out, null, 1));
console.log('averages', out.averages, 'no-win matchups', out.matchupsWithNoWinningLaunch);
