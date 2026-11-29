// Headless phone pass (390x844, touch): tours every screen, plays the daily course with a bot, builds + clears + posts a course.
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/home/deskline/.npm/_npx/d71ea5ed3eabc9b3/node_modules/playwright'); }
const path = require('path'), SH = path.join(__dirname, 'shots'), step = process.argv[2] || 'all';
const T0 = Date.now();
(async () => {
  const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push('console: ' + m.text()); });
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(900);
  const shot = n => { console.log('shot', n, ((Date.now() - T0) / 1000).toFixed(1)); return p.screenshot({ path: `${SH}/${n}.png` }); }; 
  await shot('01-today');
  await p.evaluate(() => document.querySelector('#view').scrollTo(0, 600)); await p.waitForTimeout(200); await shot('02-today-scrolled');
  await p.click('[data-tab=courses]'); await p.waitForTimeout(300); await shot('03-courses');
  await p.click('[data-tab=build]'); await p.waitForTimeout(300); await shot('04-build');
  await p.click('[data-tab=you]'); await p.waitForTimeout(300); await shot('05-you');
  await p.click('[data-tab=today]'); await p.waitForTimeout(300);
  await p.click('[data-open]'); await p.waitForTimeout(700); await shot('06-post');
  await p.click('#go'); await p.waitForTimeout(600); await shot('07-run-start');
  // bot: tick-accurate autoplay of a plan through the real game loop (input logging, replay check, submit, card)
  async function botRun(planExpr) {
    await p.evaluate(planExpr => { const plan = eval(planExpr); window.__vp.autoplay(plan); }, '(' + planExpr.toString() + ')()');
    const t0 = Date.now(); let k = 0;
    while (Date.now() - t0 < 25000) { const st = await p.evaluate(() => ({ done: window.__vp.s.done, dead: window.__vp.s.dead, t: window.__vp.s.t, x: window.__vp.s.x })); if (st.done || st.dead) return st; if (k++ === 6) await shot('08-run-mid'); await p.waitForTimeout(100); }
    return null;
  }
  let r = null; console.log('errs so far', errs);
  for (let k = 0; k < 6; k++) { r = await botRun(() => window.__vp.c.builderPlan); if (r.done) break; await p.waitForTimeout(900); }
  console.log('run', JSON.stringify(r));
  await p.waitForTimeout(1500); await shot('09-finish');
  // back out to home
  await p.evaluate(() => window.VA.popAll()); await p.waitForTimeout(400);
  await shot('10-today-after');
  // build a course
  await p.click('[data-tab=build]'); await p.waitForTimeout(200); await p.click('#b-new'); await p.waitForTimeout(500);
  await shot('11-editor-empty');
  await p.evaluate(() => { const E = window.__ve; [[830, 260], [1100, 230], [1370, 260], [1640, 230]].forEach(([x, y]) => { E.setPiece('peg'); E.place(x, y); }); E.setPiece('pillar'); E.place(1240, 560); E.setPiece('mush'); E.place(1900, 720); E.setPiece('acorn'); E.place(1240, 420); E.setCam(700); });
  await p.waitForTimeout(400); await shot('12-editor-placed');
  console.log('draft', await p.evaluate(() => JSON.stringify({ n: window.__ve.d.items.length, len: window.__ve.d.len })));
  await p.fill('#tt', 'Headless Hop');
  await p.click('#test'); await p.waitForTimeout(500);
  // find a plan for the draft with the planner, then play it through real input
  for (let k = 0; k < 4; k++) { r = await botRun(() => window.VS.plan(window.__vp.C, { minR: 24, minG: 4, speedW: 0.5 }).plan); if (r.done) break; await p.waitForTimeout(900); }
  console.log('test run', JSON.stringify(r));
  await p.waitForTimeout(1200); await shot('13-cleared');
  await p.click('#tpost'); await p.waitForTimeout(500); await shot('14-post-sheet');
  await p.click('#pp'); await p.waitForTimeout(1200); await shot('15-posted');
  await p.waitForTimeout(16000); await shot('16-post-live');
  await p.evaluate(() => window.VA.popAll()); await p.waitForTimeout(300);
  await p.click('#b-bell'); await p.waitForTimeout(400); await shot('17-notes');
  await p.evaluate(() => window.VA.popAll());
  await p.click('[data-tab=you]'); await p.waitForTimeout(200); await p.click('#b-day'); await p.waitForTimeout(6000); await shot('18-next-day');
  await p.click('[data-tab=today]'); await p.waitForTimeout(400); await shot('19-today-day35');
  console.log(JSON.stringify({ errs, state: await p.evaluate(() => ({ day: VB.S.day, xp: VB.S.me.xp, lvl: VB.level(), mine: VB.S.mine.map(c => ({ t: c.title, sims: (VB.S.extraSims[c.id] || []).length, st: VB.stats(c) })), notes: VB.S.notes.slice(0, 6).map(n => n.text) })) }, null, 1));
  await b.close();
})();
