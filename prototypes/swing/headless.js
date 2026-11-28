// Headless phone check (390x844, touch): a bot holds/releases via the page's own policy-free inputs; screenshots in shots/.
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/home/deskline/.npm/_npx/d71ea5ed3eabc9b3/node_modules/playwright'); }
const path = require('path'), SH = path.join(__dirname, 'shots');
(async () => {
  const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(500);
  await p.screenshot({ path: SH + '/1-start.png' });
  // drive input like a player: hold when a peg is targeted ahead, release when moving up-forward
  const box = await (await p.$('#main')).boundingBox(); const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  let down = false, shots = 0, t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    const st = await p.evaluate(() => { const s = window.__vs.s; return { x: s.x, y: s.y, vx: s.vx, vy: s.vy, hook: s.hook, started: s.started, dead: s.dead, done: s.done }; });
    if (st.done) break;
    let want = down;
    if (!st.started) want = true;
    else if (st.hook < 0) want = st.vy > -150;
    else want = !(st.vx > 150 && Math.atan2(-st.vy, st.vx) > 0.55);
    if (want !== down) { if (want) await p.mouse.move(cx, cy), await p.mouse.down(); else await p.mouse.up(); down = want; }
    if ([60, 140].includes(shots)) await p.screenshot({ path: SH + `/2-swing-${shots}.png` });
    shots++; await p.waitForTimeout(16);
  }
  if (down) await p.mouse.up();
  await p.waitForTimeout(1200); await p.screenshot({ path: SH + '/3-finish.png' });
  console.log(JSON.stringify({ state: await p.evaluate(() => ({ done: window.__vs.s.done, t: window.__vs.s.t })), errs }));
  await b.close();
})();
