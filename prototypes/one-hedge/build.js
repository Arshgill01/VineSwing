// Builds index.html: grows a living garden for a few simulated days (sim.js), embeds today's state
// as JSON, and inlines sim.js + game.js into index.src.html.   Usage: node build.js
const fs = require('fs'), path = require('path');
const S = require('./sim.js');
const DIR = __dirname;

const SEED = 7, WARM_DAYS = 6, PLANTERS = 18, TODAY_RUNS = 22, DAY_LABEL_OFFSET = 28;
const { L, log } = S.living(SEED, WARM_DAYS, PLANTERS, { R: TODAY_RUNS });
const lastNight = log[log.length - 1].night;
const rec = S.recordRuns(L, TODAY_RUNS); // today's recorded runs (also add today's bonks so far)
// 11 other planters have already planted today
const saplings = [];
for (let i = 0; i < 11; i++) {
  const who = L.names();
  const p = S.simPlanter(L, S.tomorrowNow(L, saplings), rec.cross, L.r, {});
  if (p) saplings.push({ cell: p.cell, owner: who, score: p.score });
}
const data = {
  day: L.day + DAY_LABEL_OFFSET,
  dayIndex: L.day,
  start: L.g.start, exitX: L.g.exitX, apples: L.g.apples, nextApples: L.nextApples,
  hedges: L.g.hedges.map(h => ({ cell: h.cell, owner: h.owner, born: h.born, bonks: h.bonks, bot: !!h.bot })),
  grew: lastNight.grew, wilted: lastNight.wilted,
  runs: rec.runs.map(r => ({ done: r.done, swipes: r.swipes, moves: r.moves.map(m => [m.dir, m.from, m.to, m.stop]) })),
  saplings: saplings.map(s => ({ cell: s.cell, owner: s.owner })),
  par: rec.sol.par,
};
console.log('day', data.day, 'par', data.par, 'hedges', data.hedges.length, 'ages', data.hedges.map(h => L.day - h.born).join(''), 'grew', data.grew, 'wilted', data.wilted, 'runs', data.runs.length, 'saplings', saplings.length);
const html = fs.readFileSync(path.join(DIR, 'index.src.html'), 'utf8')
  .replace('<!--DATA-->', '<script>window.HEDGEROW = ' + JSON.stringify(data) + ';</script>')
  .replace(/<!--INLINE:([\w.-]+)-->/g, (_, f) => '<script>\n' + fs.readFileSync(path.join(DIR, f), 'utf8') + '\n</script>');
fs.writeFileSync(path.join(DIR, 'index.html'), html);
console.log('built index.html', (html.length / 1024).toFixed(1) + ' KB');
