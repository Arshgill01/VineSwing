// Headless phone run: 390x844 @2x, touch. Taps through an optimal solve and screenshots each stage.
// Usage: NODE_PATH=<dir containing playwright> node headless.js
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
(async () => {
  const shots = path.join(__dirname, 'shots'); fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => { const { P, bed, day } = window.__pollen; const r = P.rng(7);
    const plan = day.sol.pickPath(r).map(g => bed.findIndex(f => P.enc(f.g) === P.enc(g)));
    return { par: day.sol.par, routes: day.sol.routes, firstOk: day.sol.firstOk, seedling: day.seedling, target: day.target, plan,
      overflow: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth }; });
  console.log(JSON.stringify(info));
  await page.screenshot({ path: path.join(shots, '1-first-frame.png') });
  for (let k = 0; k < info.plan.length; k++) {
    await page.tap(`.plant[data-i="${info.plan[k]}"]`); await page.waitForTimeout(350);
    if (k === 0) await page.screenshot({ path: path.join(shots, '2-inspect-preview.png') });
    if (k === 1) await page.screenshot({ path: path.join(shots, '4-inspect-step2.png') });
    await page.tap('#go'); await page.waitForTimeout(k === 0 ? 200 : 900);
    if (k === 0) await page.screenshot({ path: path.join(shots, '3-mid-solve-blooming.png') });
  }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(shots, '5-result.png') });
  const end = await page.evaluate(() => ({ title: document.getElementById('oTitle').textContent, shown: document.getElementById('over').classList.contains('on') }));
  console.log(JSON.stringify(end), 'errors:', errors.length ? errors : 'none');
  // a bad pick, to see what a wrong step looks like
  await page.tap('#again'); await page.waitForTimeout(200);
  const bad = await page.evaluate(() => { const { P, bed, day } = window.__pollen; let best = 0, bs = 99; bed.forEach((f, i) => { const d = P.dist(P.cross(day.seedling, f.g), day.target); if (d < bs) { bs = d; best = i; } }); return best; });
  await page.tap(`.plant[data-i="${bad}"]`); await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(shots, '6-greedy-first-pick.png') });
  await browser.close();
})();
