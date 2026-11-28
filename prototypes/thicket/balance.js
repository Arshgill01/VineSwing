// Balance check: round-robin of bot runs (final teams), win rate by style and by unit present. Usage: node balance.js [seed] [n]
const T = require('./sim.js');
const pool = T.ghostPool(+(process.argv[2] || 7), +(process.argv[3] || 140));
const byUnit = {}; let draws = 0, n = 0;
for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) {
  const a = pool[i].snaps[5], b = pool[j].snaps[5], { result } = T.battle(a, b, i * 1000 + j); n++; if (!result) draws++;
  for (const [t, res] of [[a, result], [b, -result]]) for (const id of new Set(t.map(u => u.id))) { (byUnit[id] = byUnit[id] || [0, 0]); byUnit[id][0] += res > 0; byUnit[id][1]++; }
}
console.log('battles', n, 'draws', (100 * draws / n).toFixed(1) + '%');
for (const u in byUnit) console.log(u.padEnd(9), (100 * byUnit[u][0] / byUnit[u][1]).toFixed(0) + '%', 'teams', byUnit[u][1]);
