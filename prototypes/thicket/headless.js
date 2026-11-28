// Headless phone check at 390x844 with touch: plays a full 6-round run by tapping, saves screenshots to shots/.
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/home/deskline/.npm/_npx/d71ea5ed3eabc9b3/node_modules/playwright'); }
const path = require('path'), S = path.join(__dirname, 'shots');
(async () => {
  const b = await pw.chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(400);
  await p.screenshot({ path: S + '/1-first-frame.png' });
  const log = [];
  for (let round = 1; round <= 6; round++) {
    // buy greedily: tap a shop card, then tap first empty slot (or quick-place with a second tap)
    for (let k = 0; k < 4; k++) {
      const n = await p.$$eval('.sc[data-shop]', a => a.length); const gold = await p.evaluate(() => window.__tq.st.gold);
      if (!n || gold < 3) break;
      await p.tap('.sc[data-shop]'); await p.waitForTimeout(120);
      if (round === 1 && k === 0) await p.screenshot({ path: S + '/2-selected.png' });
      const empty = await p.$('.slot.ok');
      if (k % 2 === 0 && empty) await empty.tap(); else await p.tap('.sc.sel');
      await p.waitForTimeout(250);
    }
    if (round === 3) await p.screenshot({ path: S + '/3-shop-round3.png' });
    await p.tap('#b-fight'); await p.waitForTimeout(1600);
    if (round === 1) await p.screenshot({ path: S + '/4-battle.png' });
    await p.waitForSelector('#c-next', { timeout: 30000 });
    if (round === 1) await p.screenshot({ path: S + '/5-round-card.png' });
    log.push(await p.evaluate(() => window.__tq.st.rec.slice(-1)[0]));
    await p.tap('#c-next'); await p.waitForTimeout(400);
  }
  await p.screenshot({ path: S + '/6-end.png' });
  console.log(JSON.stringify({ results: log, errs }, null, 1));
  await b.close();
})();
