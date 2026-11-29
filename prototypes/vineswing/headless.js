// Headless phone pass (390x844, touch): tutorial, every screen, the daily course (two falls then a clear, so the
// swarm replay has something to show), a sign, then build + clear + post a course and skip a day.
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/home/deskline/.npm/_npx/d71ea5ed3eabc9b3/node_modules/playwright'); }
const path = require('path'), SH = process.env.SHOTS || path.join(__dirname, 'shots'), only = process.argv[2] || 'all';
const VW = +(process.env.VW || 390), VH = +(process.env.VH || 844);
const T0 = Date.now();
(async () => {
  const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push('console: ' + m.text()); });
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1200);
  const shot = n => { console.log('shot', n, ((Date.now() - T0) / 1000).toFixed(1)); return p.screenshot({ path: `${SH}/${n}.png` }); };
  // bot: tick-accurate autoplay of a plan through the real game loop (input logging, replay check, submit, card)
  async function botRun(planExpr, shots) {
    await p.evaluate(planExpr => { const plan = eval(planExpr); window.__vp.autoplay(plan); }, '(' + planExpr.toString() + ')()');
    const t0 = Date.now(); let k = 0;
    while (Date.now() - t0 < 25000) {
      const st = await p.evaluate(() => ({ done: window.__vp.s.done, dead: window.__vp.s.dead, t: window.__vp.s.t, x: window.__vp.s.x, hook: window.__vp.s.hook }));
      if (st.done || st.dead) return st;
      if (shots && shots[k]) await shot(shots[k]); k++;
      await p.waitForTimeout(shots ? 230 : 100);
    }
    return null;
  }
  // tutorial opens on first launch
  await shot('00-tutorial');
  let r = await botRun(() => window.VS.plan(window.__vp.C, { minR: 24, minG: 4, speedW: 0.5 }).plan, [null, '00b-tutorial-swing']);
  console.log('tutorial', JSON.stringify(r)); await p.waitForTimeout(1600); await shot('00c-tutorial-done');
  await p.click('#go'); await p.waitForTimeout(700);
  await shot('01-today');
  await p.evaluate(() => document.querySelector('#view').scrollTo(0, 520)); await p.waitForTimeout(250); await shot('02-today-scrolled');
  await p.click('[data-tab=courses]'); await p.waitForTimeout(300); await shot('03-courses');
  await p.click('[data-tab=build]'); await p.waitForTimeout(300); await shot('04-build');
  await p.click('#b-you'); await p.waitForTimeout(400); await shot('05-you');
  await p.evaluate(() => window.VA.popAll()); await p.click('[data-tab=today]'); await p.waitForTimeout(300);
  await p.click('#hero'); await p.waitForTimeout(900); await shot('06-post');
  await p.click('#go'); await p.waitForTimeout(700); await shot('07-run-start');
  // two falls first (a sloppy plan), then a clean run
  for (let k = 0; k < 2; k++) { r = await botRun(() => window.__vp.c.builderPlan.map(([a, g], i) => i === 3 + Math.floor(Math.random() * 2) ? [a + 40, g + 30] : [a, g])); console.log('fall run', JSON.stringify(r)); await p.waitForTimeout(700); }
  for (let k = 0; k < 4; k++) { r = await botRun(() => window.__vp.c.builderPlan, k ? null : [null, '08a-run', '08b-run', '08c-run', '08d-run']); if (r.done) break; await p.waitForTimeout(800); }
  console.log('run', JSON.stringify(r));
  await p.waitForTimeout(1200); await shot('09-finish');
  await p.waitForTimeout(2200); await shot('09b-finish-swarm');
  await p.click('#sg'); await p.waitForTimeout(400); await p.click('.chips [data-i="4"]'); await shot('09c-sign-sheet'); await p.click('#ok'); await p.waitForTimeout(300);
  await p.evaluate(() => window.VA.popAll()); await p.waitForTimeout(400);
  await shot('10-today-after');
  await p.click('#hero'); await p.waitForTimeout(700); await p.click('[data-pt=signs]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('.layer:last-child .scroll').scrollTo(0, 400)); await p.waitForTimeout(200); await shot('10b-post-signs');
  await p.click('[data-pt=comments]'); await p.waitForTimeout(400); await shot('10c-post-challenges');
  await p.click('[data-ch]'); await p.waitForTimeout(700); await shot('10d-challenge-run');
  for (let k = 0; k < 3; k++) { r = await botRun(() => window.__vp.c.builderPlan); if (r.done) break; await p.waitForTimeout(800); }
  await p.waitForTimeout(1500); await shot('10e-challenge-result');
  await p.evaluate(() => window.VA.popAll());
  // build a course
  await p.click('[data-tab=build]'); await p.waitForTimeout(200); await p.click('#b-new'); await p.waitForTimeout(400); await shot('11-templates'); await p.click('[data-tp="0"]'); await p.waitForTimeout(500);
  await shot('11b-editor-empty');
  await p.evaluate(() => { const E = window.__ve; [[830, 240], [1100, 160], [1370, 230], [1640, 200]].forEach(([x, y]) => { E.setPiece('peg'); E.place(x, y); }); E.setPiece('knot'); E.place(960, 360); E.setPiece('pillar'); E.place(1240, 560); E.setPiece('mush'); E.place(1900, 720); E.setPiece('acorn'); E.place(1240, 420); E.setCam(600); });
  await p.waitForTimeout(400); await shot('12-editor-placed');
  await p.fill('#tt', 'Headless Hop');
  await p.click('#test'); await p.waitForTimeout(500);
  for (let k = 0; k < 4; k++) { r = await botRun(() => (window.VS.plan(window.__vp.C, { minR: 24, minG: 4, speedW: 0.5 }) || window.VS.plan(window.__vp.C, {})).plan); if (r.done) break; await p.waitForTimeout(900); }
  console.log('test run', JSON.stringify(r));
  await p.waitForTimeout(1400); await shot('13-cleared');
  await p.click('#tpost'); await p.waitForTimeout(600); await shot('14-post-sheet');
  await p.click('#pp'); await p.waitForTimeout(1500); await shot('15-posted');
  await p.waitForTimeout(16000); await shot('16-post-live');
  await p.evaluate(() => window.VA.popAll()); await p.waitForTimeout(300);
  // Pass the Vine: clear the newest part, then add the next one
  await p.click('[data-tab=today]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#view').scrollTo(0, 900)); await p.waitForTimeout(200); await shot('20-today-relay');
  await p.evaluate(() => { const c = VB.all().filter(c => c.relay).sort((a, b) => b.relay.part - a.relay.part)[0]; window.VA.openCourse(c); }); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('.layer:last-child .scroll').scrollTo(0, 330)); await p.waitForTimeout(200); await shot('21-relay-post');
  await p.click('#go'); await p.waitForTimeout(600);
  for (let k = 0; k < 4; k++) { r = await botRun(() => window.__vp.c.builderPlan, k ? null : [null, null, null, null, null, null, null, null, null, '22-relay-run']); if (r.done) break; await p.waitForTimeout(800); }
  console.log('relay run', JSON.stringify(r)); await p.waitForTimeout(1500);
  await p.evaluate(() => window.VA.popAll()); await p.evaluate(() => { const c = VB.all().filter(c => c.relay).sort((a, b) => b.relay.part - a.relay.part)[0]; window.VA.openCourse(c); }); await p.waitForTimeout(600);
  await p.click('#extend'); await p.waitForTimeout(600);
  await p.evaluate(() => { const E = window.__ve, L = E.d.lock; [[L + 230, 200], [L + 480, 120], [L + 730, 200]].forEach(([x, y]) => { E.setPiece('peg'); E.place(x, y); }); E.setPiece('knot'); E.place(L + 590, 250); E.d.len = L + 900; });
  await p.waitForTimeout(400); await shot('23-relay-editor');
  await p.click('#test'); await p.waitForTimeout(500);
  for (let k = 0; k < 4; k++) { r = await botRun(() => (window.VS.plan(window.__vp.C, { minR: 24, minG: 4, speedW: 0.5 }) || window.VS.plan(window.__vp.C, {})).plan); if (r.done) break; await p.waitForTimeout(900); }
  console.log('relay test', JSON.stringify(r)); await p.waitForTimeout(1400);
  await p.click('#tpost'); await p.waitForTimeout(600); await shot('24-relay-post-sheet'); await p.click('#pp'); await p.waitForTimeout(1500); await shot('25-relay-posted');
  await p.evaluate(() => window.VA.popAll()); await p.waitForTimeout(300);
  await p.click('#b-bell'); await p.waitForTimeout(400); await shot('17-notes');
  await p.evaluate(() => window.VA.popAll());
  await p.click('#b-you'); await p.waitForTimeout(300); await p.click('#b-day'); await p.waitForTimeout(8000); await shot('19-today-day35');
  await p.click('#b-bell'); await p.waitForTimeout(400); await shot('19b-notes-day35'); await p.evaluate(() => window.VA.popAll());
  console.log(JSON.stringify({ errs, state: await p.evaluate(() => ({ day: VB.S.day, xp: VB.S.me.xp, lvl: VB.level(), mine: VB.S.mine.map(c => ({ t: c.title, sims: (VB.S.extraSims[c.id] || []).length, st: VB.stats(c) })), notes: VB.S.notes.slice(0, 6).map(n => n.text) })) }, null, 1));
  await b.close();
})();
