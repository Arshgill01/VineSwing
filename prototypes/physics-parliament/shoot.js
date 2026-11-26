// Headless phone test: node shoot.js  (needs the `playwright` package resolvable; set PW_PATH to its dir if not)
const path = require('path');
const { chromium } = require(process.env.PW_PATH || 'playwright');
const J = require('./results/summary.json');
const OUT = path.join(__dirname, 'shots');
const url = q => 'file://' + path.join(__dirname, 'index.html') + q;
const planFor = (key, seed) => J.perLayout.find(r => r.key === key && r.seed === seed);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const wait = ms => page.waitForTimeout(ms);
  // Real touch drag: start mid-cabinet, pull opposite to the aim, release.
  async function flick(angDeg, power, { hold, shotAt, shotName } = {}) {
    const a = angDeg * Math.PI / 180, L = power * (await page.evaluate(() => PP.maxPull));
    const x0 = 195, y0 = 520, x1 = x0 - Math.cos(a) * L, y1 = y0 - Math.sin(a) * L;
    await touch('touchStart', x0, y0);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await wait(16); }
    if (hold) { await wait(80); await page.screenshot({ path: path.join(OUT, hold) }); }
    await touch('touchEnd');
    if (shotAt) { await wait(shotAt); await page.screenshot({ path: path.join(OUT, shotName) }); }
    await page.waitForFunction(() => PP.state.phase !== 'flight', null, { timeout: 8000 });
  }
  const report = {};

  // 1. First frame, then play the bot's plan for Gravity Up + Bouncy Glass + Small Ball on cabinet 1
  await page.goto(url('?laws=up,bouncy,small&layout=1')); await wait(300);
  await page.screenshot({ path: path.join(OUT, '01-first-frame.png') });
  report.noScroll = await page.evaluate(() => ({ sh: document.scrollingElement.scrollHeight, sw: document.scrollingElement.scrollWidth, cab: document.getElementById('cab').getBoundingClientRect().toJSON() }));
  let p = planFor('up+bouncy+small', 1);
  report.plan1 = p.route.map(f => [f.a, f.p]); report.bot1 = p.bulbs;
  for (let i = 0; i < p.route.length; i++) {
    const f = p.route[i];
    await flick(f.a, f.p, i === 0 ? { hold: '02-aiming.png', shotAt: 380, shotName: '03-mid-flight.png' } : {});
  }
  await wait(700);
  report.page1 = await page.evaluate(() => PP.state);
  await page.screenshot({ path: path.join(OUT, '05-result-card.png') });

  // 2. A law visibly acting: Magnetic Bulbs + East Wind + Moving Bulbs, cabinet 2, bot plan
  await page.goto(url('?laws=wind,magnet,moving&layout=2')); await wait(300);
  p = planFor('magnet+wind+moving', 2);
  report.plan2 = p.route.map(f => [f.a, f.p]); report.bot2 = p.bulbs;
  await flick(p.route[0].a, p.route[0].p, { hold: '04a-aim-wind-magnet.png', shotAt: 650, shotName: '04b-law-acting-wind-magnet.png' });
  for (let i = 1; i < p.route.length; i++) await flick(p.route[i].a, p.route[i].p);
  await wait(700);
  report.page2 = await page.evaluate(() => PP.state);

  // 3. Gravity Up acting, and Sticky Walls stopping the ball
  await page.goto(url('?laws=up,slick,split&layout=4')); await wait(300);
  await flick(-150, 0.7, { shotAt: 700, shotName: '06-gravity-up-acting.png' });
  await page.goto(url('?laws=sticky,heavy,small&layout=3')); await wait(300);
  await flick(-100, 0.9, { shotAt: 600, shotName: '07-sticky-walls.png' });

  // 4. Law picker open
  await page.goto(url('?laws=up,bouncy,small&layout=1')); await wait(200);
  await page.tap('.plaque[data-slot="1"]'); await wait(150);
  await page.screenshot({ path: path.join(OUT, '08-law-picker.png') });
  await page.tap('.pick[data-id="magnet"]'); await wait(150);
  report.afterPick = await page.evaluate(() => PP.state.laws);

  report.errors = errors;
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})();
