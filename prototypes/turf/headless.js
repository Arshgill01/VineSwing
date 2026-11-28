// Headless phone check (390x844, touch): taps 5 legal plots (preferring big cuts), then skips to midnight. Screenshots in shots/.
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/home/deskline/.npm/_npx/d71ea5ed3eabc9b3/node_modules/playwright'); }
const path = require('path'), SH = path.join(__dirname, 'shots');
(async () => {
  const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(800);
  await p.screenshot({ path: SH + '/1-start.png' });
  const cuts = [];
  for (let m = 0; m < 5; m++) {
    const i = await p.evaluate(() => { const T = window.Turf, w = window.__tf.w; let best = -1, bs = -1; for (let i = 0; i < T.N; i++) { if (!T.canAct(w, 1, i) || w.cells[i].own === 1) continue; const save = w.cells.map(x => ({ ...x })), L = w.log.length; const ev = T.act(w, 1, i, 'probe'); const sc = (ev ? ev.cut.length * 10 + (w.cells[i].own === 1 ? 1 : 0) : -1); w.cells = save; w.log.length = L; if (sc > bs) { bs = sc; best = i; } } return best; });
    const [x, y] = await p.evaluate(i => window.__tf.tapCell(i), i);
    await p.touchscreen.tap(x, y); await p.waitForTimeout(m === 0 ? 300 : 900);
    if (m === 0) await p.screenshot({ path: SH + '/2-first-move.png' });
    cuts.push(await p.evaluate(() => window.__tf.w.log.slice(-1)[0] && window.__tf.w.log.slice(-1)[0].cut.length));
  }
  await p.waitForTimeout(1200); await p.screenshot({ path: SH + '/3-out-of-seeds.png' });
  await p.tap('#b-ff'); await p.waitForSelector('#c-again', { timeout: 20000 }); await p.waitForTimeout(400);
  await p.screenshot({ path: SH + '/4-midnight.png' });
  console.log(JSON.stringify({ cuts, errs }));
  await b.close();
})();
