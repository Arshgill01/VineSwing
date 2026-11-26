// Headless phone check: 390x844 @2x with touch. Real touch events via CDP. Screenshots in shots/.
// Usage: node headless.js
const path = require('path'), fs = require('fs');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require('/home/deskline/.npm/_npx/d71ea5ed3eabc9b3/node_modules/playwright'); }
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await pw.chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  const cdp = await ctx.newCDPSession(page);
  async function swipe(dir, x = 195, y = 420) {
    const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir], L = 70;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + d[0] * L * i / 5, y: y + d[1] * L * i / 5 }] }); await sleep(12); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  async function drag(points) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [points[0]] });
    for (const p of points.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] }); await sleep(30); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const waitIdle = async () => { for (let i = 0; i < 100; i++) { if (await page.evaluate(() => !window.__hr.race.anim)) return; await sleep(30); } };
  const report = {};
  await sleep(1400);
  await page.screenshot({ path: path.join(SHOTS, '1-first-frame.png') });
  report.layout = await page.evaluate(() => ({ cs: window.__hr.cs(), scrollH: document.documentElement.scrollHeight, innerH: innerHeight, par: window.__hr.sol.par, hedges: window.__hr.g.hedges.length }));

  // a swipe into a wall direction counts nothing; then play the optimal route with one detour
  const dirs = await page.evaluate(() => window.__hr.optimalDirs());
  report.optimal = dirs.join('');
  // detour: one extra swipe in the middle (a wrong turn and back is not guaranteed, so add an extra first move that is reversible-ish)
  let registered = 0;
  for (let i = 0; i < dirs.length; i++) {
    const before = await page.evaluate(() => window.__hr.race.swipes);
    await swipe(dirs[i]);
    await sleep(40);
    const after = await page.evaluate(() => window.__hr.race.swipes);
    if (after === before + 1) registered++;
    await waitIdle(); await sleep(120);
    if (i === Math.floor(dirs.length / 2)) await page.screenshot({ path: path.join(SHOTS, '2-mid-run.png') });
    if (i === 1) { await sleep(60); await page.screenshot({ path: path.join(SHOTS, '2b-bonk-tag.png') }); }
  }
  report.swipesRegistered = registered + '/' + dirs.length;
  await sleep(1000);
  report.afterRace = await page.evaluate(() => ({ mode: window.__hr.mode, swipes: window.__hr.race.swipes, done: window.__hr.race.done, result: window.__hr.race.result }));
  await page.screenshot({ path: path.join(SHOTS, '3-race-card.png') });

  // plant: tap the card button, then drag a sapling around and settle on the best spot
  await page.tap('#c-plant');
  await sleep(400);
  await page.screenshot({ path: path.join(SHOTS, '4-plant-empty.png') });
  const best = await page.evaluate(() => window.__hr.bestCell());
  const [bx, by] = await page.evaluate(c => window.__hr.cellClient(c), best);
  const cs = await page.evaluate(() => window.__hr.cs());
  // touch is lifted ~0.9 cell above the thumb, so press below the target
  const fy = by + cs * 0.9;
  await drag([{ x: 80, y: 500 }, { x: 120, y: 470 }, { x: (bx + 120) / 2, y: (fy + 470) / 2 }, { x: bx, y: fy }]);
  await sleep(1500);
  report.preview = await page.evaluate(() => ({ ghost: window.__hr.plant.ghost, info: window.__hr.plant.info, hint: document.getElementById('hint').innerText, hud: document.getElementById('hud').innerText }));
  report.bestCell = best;
  await page.screenshot({ path: path.join(SHOTS, '5-plant-preview.png') });
  // an illegal spot for comparison: the cell right above the gate if it makes it unsolvable, else an apple
  await page.tap('#b-plant');
  await sleep(1200);
  await page.screenshot({ path: path.join(SHOTS, '6-final-card.png') });
  report.final = await page.evaluate(() => document.querySelector('.card') && document.querySelector('.card').innerText);
  await page.tap('#c-see');
  await sleep(600);
  await page.screenshot({ path: path.join(SHOTS, '7-tomorrow.png') });
  report.tomorrow = await page.evaluate(() => ({ hint: document.getElementById('hint').innerText, sub: document.getElementById('sub').innerText, hud: document.getElementById('hud').innerText }));
  // rapid swipes: fire the first 4 optimal swipes 60 ms apart without waiting for rolls to finish
  await page.goto('file://' + path.join(__dirname, 'index.html')); await sleep(1300);
  for (const d of dirs.slice(0, 4)) { await swipe(d); await sleep(60); }
  await sleep(2500);
  report.rapid = await page.evaluate(() => ({ swipes: window.__hr.race.swipes, pos: window.__hr.race.pos }));
  // an illegal sapling: right on an apple that falls tomorrow
  await page.tap('#b-skip'); await sleep(300);
  const ap = await page.evaluate(() => window.HEDGEROW.nextApples[0]);
  const [ax, ay] = await page.evaluate(c => window.__hr.cellClient(c), ap);
  await drag([{ x: ax, y: ay + cs * 0.9 }, { x: ax + 1, y: ay + cs * 0.9 }]);
  await sleep(700);
  report.illegal = await page.evaluate(() => document.getElementById('hint').innerText);
  await page.screenshot({ path: path.join(SHOTS, '8-plant-illegal.png') });
  report.errors = errors;
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})();
