// Generates the simulated community: courses "posted by redditors" (hand-made + generated), each verified
// solvable by the planner, plus simulated players' results. Writes data.js.   Usage: node gen.js
const V = require('./sim.js'), K = require('./kinds.js'), fs = require('fs'), path = require('path');
const R = V.rng(20261129);
const pick = a => a[(R() * a.length) | 0], between = (a, b) => a + R() * (b - a), ri = (a, b) => Math.round(between(a, b));

const TITLES = ['Hedge Fund', 'Prickle Pass', 'The Long Swing', 'Spore Shore', 'Thistle Do', 'Vine and Dandy', 'Quill Hill', 'Bramble On', 'Acorn Alley',
  'Root Canal', 'Oakward', 'Leaf Me Alone', 'Sap Happens', 'Twig Deal', 'Hog Wild', 'Bounce House', 'Thorn in My Side', 'Moss Boss', 'Nettle Rattle',
  'Bog Standard', 'Swing Low', 'Hedge Your Bets', 'Shroom Boom', 'Pine Line', 'Puddle Jump', 'Briar Patch', 'Gust Bust', 'Spiky Business', 'Petal to the Metal',
  'Up and Atom', 'No Thorns Attached', 'The Gauntlet', 'Free Fallin', 'Wild Hedge Chase', 'Hold My Acorn', 'Mind the Gap', 'Peg Leg', 'Ceiling Fans',
  'Barely Legal Bounce', 'Grandma Mode', 'Speedrun Bait', 'One More Try', 'Sweaty Palms', 'Low Rider', 'The Needle', 'Bob and Weave', 'Late Release',
  'Trust the Mushroom', 'Cut the Vine', 'Hedgehog Highway', 'Rush Hour', 'Clover Field', 'Thimble', 'Rollercoaster', 'Down Under', 'Skip Day'];
const used = new Set(); const title = () => { let t; do t = pick(TITLES); while (used.has(t) && used.size < TITLES.length); used.add(t); return t; };

// ---------- hand-made showcase courses ----------
const P = (pts) => pts.map(([x, y]) => ({ t: 'peg', x, y }));
const HAND = [
  { title: 'Bramble Run', kind: 'classic', by: 'fern_rake55', sky: 'dawn', len: 4100,
    fork: { x: 1850, y: 390, hi: 'High Canopy', lo: 'Low Bounce' },
    items: [
      ...P([[290, 250], [560, 220], [830, 220], [1120, 170]]),
      // High Canopy: fast line over the divider (leaf + twig + acorn)
      { t: 'peg', x: 1420, y: 100 }, { t: 'leaf', x: 1700, y: 230 }, { t: 'twig', x: 1940, y: 80 }, { t: 'acorn', x: 2140, y: 190 },
      // Divider between High Canopy and Low Bounce
      { t: 'ball', x: 1760, y: 400 }, { t: 'ball', x: 2040, y: 400 },
      // Low Bounce: forgiving mushrooms underneath
      { t: 'mush', x: 1520 }, { t: 'mush', x: 1850 }, { t: 'acorn', x: 1850, y: 550 }, { t: 'peg', x: 2180, y: 290 },
      // Finale
      ...P([[2500, 190], [2820, 210], [3120, 190], [3440, 220], [3760, 200]]),
      { t: 'knot', x: 3140, y: 360 }, { t: 'pillar', x: 2680, y: 580 }, { t: 'pillar', x: 3300, y: 560 }, { t: 'acorn', x: 3560, y: 340 }] },
  { title: 'Low Ceiling', kind: 'canopy', by: 'hollow_wren31', sky: 'day', len: 3400, items: [
    ...P([[290, 250], [560, 260], [840, 300], [1120, 300], [1400, 310], [1680, 300], [1960, 290], [2240, 300], [2520, 280], [2800, 260], [3080, 250]]),
    { t: 'hang', x: 950, y: 150 }, { t: 'hang', x: 1520, y: 170 }, { t: 'hang', x: 2080, y: 150 }, { t: 'pillar', x: 1250, y: 600 }, { t: 'pillar', x: 2380, y: 590 },
    { t: 'acorn', x: 1260, y: 470 }, { t: 'acorn', x: 1800, y: 520 }, { t: 'acorn', x: 2950, y: 120 }] },
  { title: 'Trust the Mushroom', kind: 'bounce', by: 'puddle_toad62', sky: 'dusk', len: 3700, items: [
    ...P([[290, 250], [560, 230], [1180, 120], [1500, 200], [2450, 60], [2750, 180], [3300, 230]]),
    { t: 'mush', x: 880 }, { t: 'pillar', x: 1380, y: 580 }, { t: 'mush', x: 1820 }, { t: 'mush', x: 2120 }, { t: 'ball', x: 2600, y: 430 }, { t: 'mush', x: 3020 },
    { t: 'acorn', x: 880, y: 330 }, { t: 'acorn', x: 2120, y: -40 }, { t: 'acorn', x: 3020, y: 250 }] },
  { title: 'Gust Bust', kind: 'classic', by: 'juniper_finch19', sky: 'day', len: 4400, items: [
    ...P([[290, 250], [560, 220], [1150, 200], [1520, 240], [1800, 220], [2560, 230], [2840, 260], [3400, 240], [3680, 220], [3960, 250]]),
    { t: 'leaf', x: 760, y: 300 }, { t: 'pillar', x: 1080, y: 650 }, { t: 'ball', x: 1660, y: 560 }, { t: 'leaf', x: 2000, y: 280 }, { t: 'hang', x: 2300, y: 140 },
    { t: 'pillar', x: 2450, y: 560 }, { t: 'bob', x: 3120, y: 230, a: 70 }, { t: 'ball', x: 3540, y: 440 }, { t: 'pillar', x: 4120, y: 580 },
    { t: 'acorn', x: 1000, y: 330 }, { t: 'acorn', x: 2300, y: 330 }, { t: 'acorn', x: 3540, y: 260 }] },
  { title: 'Whip It', kind: 'whip', by: 'bracken_vole27', sky: 'night', len: 3600, items: [
    ...P([[290, 250], [560, 200], [900, 180], [1250, 200], [1600, 170], [1950, 210], [2300, 180], [2650, 200], [3000, 190], [3300, 220]]),
    { t: 'knot', x: 580, y: 360 }, { t: 'knot', x: 1270, y: 360 }, { t: 'pillar', x: 1450, y: 520 },
    { t: 'hang', x: 2120, y: 60 }, { t: 'knot', x: 1970, y: 370 }, { t: 'pillar', x: 2830, y: 540 }, { t: 'knot', x: 2670, y: 360 },
    { t: 'acorn', x: 1100, y: 470 }, { t: 'acorn', x: 2120, y: 300 }, { t: 'acorn', x: 3000, y: 0 }] },
  { title: 'The Canopy', kind: 'classic', by: 'rowan_heron58', sky: 'dawn', len: 4100,
    fork: { x: 1950, y: 350, hi: 'Tree Tops', lo: 'Forest Floor' },
    items: [
      ...P([[290, 250], [550, 180], [820, 120], [1100, 90]]),
      { t: 'peg', x: 1400, y: 50 }, { t: 'leaf', x: 1700, y: 170 }, { t: 'twig', x: 1980, y: 30 }, { t: 'acorn', x: 2200, y: 150 },
      { t: 'ball', x: 1840, y: 360 }, { t: 'ball', x: 2140, y: 360 },
      { t: 'mush', x: 1560 }, { t: 'mush', x: 1900 }, { t: 'peg', x: 2220, y: 280 },
      ...P([[2540, 170], [2860, 200], [3180, 150], [3500, 200], [3800, 200]]),
      { t: 'pillar', x: 960, y: 490 }, { t: 'pillar', x: 2420, y: 560 }, { t: 'knot', x: 2880, y: 355 },
      { t: 'acorn', x: 1120, y: 260 }, { t: 'acorn', x: 3340, y: 340 }] },
  { title: 'Twig Panic', kind: 'twig', by: 'sedge_moth31', sky: 'dusk', len: 3500, items: [
    ...P([[290, 250], [560, 220]]), { t: 'twig', x: 830, y: 240 }, { t: 'twig', x: 1100, y: 210 }, ...P([[1380, 240]]), { t: 'twig', x: 1650, y: 200 }, { t: 'twig', x: 1920, y: 230 },
    { t: 'twig', x: 2190, y: 190 }, ...P([[2470, 230], [2750, 200]]), { t: 'twig', x: 3020, y: 230 }, ...P([[3280, 220]]),
    { t: 'pillar', x: 1240, y: 560 }, { t: 'pillar', x: 2330, y: 560 }, { t: 'hang', x: 1790, y: 70 },
    { t: 'acorn', x: 1100, y: 420 }, { t: 'acorn', x: 2060, y: 420 }, { t: 'acorn', x: 3150, y: 60 }] },
  // Secret Night Bonus course unlocked for everyone once Today's Subreddit Harvest basket fills!
  { title: 'Moonlit Hollow', kind: 'whip', by: 'willow_wren40', sky: 'night', len: 4200, bonus: true, fixedId: 'bonus_night',
    fork: { x: 2050, y: 390, hi: 'Starlight Whip', lo: 'Shroom Hollow' },
    items: [
      ...P([[290, 250], [580, 210], [920, 180], [1260, 170]]),
      { t: 'knot', x: 600, y: 360 }, { t: 'pillar', x: 1080, y: 560 },
      { t: 'peg', x: 1560, y: 100 }, { t: 'knot', x: 1580, y: 260 }, { t: 'leaf', x: 1920, y: 210 }, { t: 'twig', x: 2180, y: 90 }, { t: 'acorn', x: 2380, y: 200 },
      { t: 'ball', x: 1960, y: 400 }, { t: 'ball', x: 2240, y: 400 },
      { t: 'mush', x: 1640 }, { t: 'mush', x: 2000 }, { t: 'mush', x: 2320 }, { t: 'peg', x: 2560, y: 250 },
      ...P([[2860, 190], [3200, 170], [3540, 200], [3860, 190]]),
      { t: 'knot', x: 2880, y: 350 }, { t: 'pillar', x: 3380, y: 550 }, { t: 'acorn', x: 1120, y: 360 }, { t: 'acorn', x: 3660, y: 340 }] },
];
for (const h of HAND) used.add(h.title);

// ---------- generator: stitch segments ----------
const SKY_W = [['dawn', 0.3], ['day', 0.34], ['dusk', 0.26], ['night', 0.1]];
const sky = () => { let u = R(); for (const [k, w] of SKY_W) { if ((u -= w) < 0) return k; } return 'day'; };
function gen(diff) {
  const items = []; let x = 290, y = 250;
  const clampY = v => Math.max(-180, Math.min(320, v));
  const peg = (px, py, t) => { items.push({ t: t || 'peg', x: Math.round(px), y: Math.round(py) }); y = py; };
  peg(290, 250); peg(560, ri(190, 250)); x = 560;
  const target = ri(2600, 4600);
  const kinds = ['chain', 'climb', 'pillar', 'mush', 'knot', 'drop', 'hang', 'ball', 'window', 'twig', 'leaf', 'curl', 'bob', 'pit'];
  while (x < target - 300) {
    const k = pick(kinds.slice(0, 5 + Math.round(diff * 9)));
    if (k === 'chain') { const n = ri(1, 3); for (let i = 0; i < n; i++) { x += ri(240, 300); peg(x, clampY(y + ri(-70, 70))); } }
    else if (k === 'climb') { const n = ri(2, 3); for (let i = 0; i < n; i++) { x += ri(230, 260); peg(x, clampY(y - ri(60, 90))); } }
    else if (k === 'drop') { const n = ri(2, 3); for (let i = 0; i < n; i++) { x += ri(250, 290); peg(x, clampY(y + ri(50, 80))); } }
    else if (k === 'knot') { items.push({ t: 'knot', x: Math.round(x + ri(0, 40)), y: Math.round(y + ri(140, 180)) }); x += ri(300, 380); peg(x, clampY(y + ri(-60, 20))); }
    else if (k === 'pillar') { const px = x + ri(110, 160); items.push({ t: 'pillar', x: px, y: ri(500, 600) - diff * 40 }); x += ri(270, 300); peg(x, clampY(ri(190, 250))); }
    else if (k === 'mush') { x += ri(300, 380); items.push({ t: 'mush', x }); x += ri(260, 330); peg(x, ri(180, 250)); }
    else if (k === 'curl') { x += ri(320, 380); items.push({ t: 'mush', x }); x += ri(300, 340); peg(x, ri(20, 90)); }
    else if (k === 'hang') { const hx = x + ri(80, 160); items.push({ t: 'hang', x: hx, y: ri(130, 200) + diff * 30 }); x += ri(260, 290); peg(x, ri(260, 310)); }
    else if (k === 'ball') { x += ri(250, 285); peg(x, clampY(y + ri(-40, 40))); items.push({ t: 'ball', x: x - ri(110, 150), y: ri(420, 480) }); }
    else if (k === 'window') { const px = x + ri(110, 160); items.push({ t: 'pillar', x: px, y: ri(560, 610) }); items.push({ t: 'hang', x: px, y: ri(160, 210) }); x += ri(265, 290); peg(x, ri(230, 280)); }
    else if (k === 'twig') { const n = ri(1, 2); for (let i = 0; i < n; i++) { x += ri(250, 280); peg(x, clampY(y + ri(-40, 40)), 'twig'); } x += ri(250, 280); peg(x, clampY(y + ri(-40, 30))); }
    else if (k === 'leaf') { x += ri(170, 220); items.push({ t: 'leaf', x, y: ri(260, 330) }); x += ri(430, 520); peg(x, ri(190, 240)); }
    else if (k === 'bob') { x += ri(250, 285); items.push({ t: 'bob', x, y: clampY(y + ri(-20, 20)), a: ri(50, 85) }); }
    else if (k === 'pit') { x += ri(240, 270); peg(x, ri(200, 240)); items.push({ t: 'pillar', x: x + 60, y: ri(560, 620) }); x += ri(250, 280); peg(x, ri(200, 250)); }
  }
  return { len: x + ri(260, 330), items, sky: sky() };
}
// put acorns near (not on) the route the planner found
function acorns(c, pathArr) {
  const n = pathArr.length / 3, out = [];
  for (const f of [0.22, 0.52, 0.8]) { const i = Math.floor(n * f) * 3; out.push({ t: 'acorn', x: pathArr[i], y: Math.max(-40, Math.min(640, pathArr[i + 1] + pick([-90, -70, 70, 90]))) }); }
  return out;
}

// ---------- simulate a course's community ----------
const STYLES = [{ speedW: 1 }, { minR: 16, speedW: 0.7 }, { minR: 24, minG: 4, speedW: 0.5 }, { minR: 32, minG: 6, speedW: 0.35, robW: 70 }, { minR: 44, minG: 10, speedW: 0.15, robW: 100 }];
function community(c, nPlayers, seed) {
  const cc = V.compile(c), plans = STYLES.map(o => V.plan(cc, o)).filter(Boolean);
  if (!plans.length) return null;
  const r = V.rng(seed), players = [], falls = {}, fork = { hi: 0, lo: 0 };
  for (let k = 0; k < nPlayers; k++) {
    const skill = Math.pow(r(), 1.25), pi = Math.max(0, Math.min(plans.length - 1, Math.round((1 - skill) * (plans.length - 1) + V.gauss(r) * 0.7)));
    const sp = V.simPlayer(cc, plans[pi].plan, seed * 1000 + k, skill);
    for (const x of sp.falls) { const b = Math.round(x / 50) * 50; falls[b] = (falls[b] || 0) + 1; }
    if (sp.t && sp.fork === 1) fork.hi++; else if (sp.t && sp.fork === 2) fork.lo++;
    players.push({ n: V.name(r), h: r() < 0.55 ? V.HATS[1 + ((r() * (V.HATS.length - 1)) | 0)] : 'none', pi, sk: +skill.toFixed(3), sd: sp.seed, tr: sp.tries, bt: sp.bestTry, t: sp.t ? +sp.t.toFixed(3) : null, ac: V.bits(sp.acorns), fk: sp.fork || 0 });
  }
  const out = { plans: plans.map(p => p.plan), planT: plans.map(p => +p.t.toFixed(3)), players, falls: Object.entries(falls).map(([x, n]) => [+x, n]) };
  if (c.fork) out.fork = fork;
  return out;
}

const courses = []; let id = 1;
const DAYS = [31, 32, 33, 34, 35, 36, 37]; // 31..33 are history, 34 is today, 35+ arrive when you press "next day"
let gid = 1;
function add(c, day, by, fixedId) {
  c.id = fixedId || (c.hand ? 'c' + (id++) : 'g' + (gid++)); c.day = day; c.by = by || V.name(R); c.title = c.title || title();
  c.age = ri(1, 23); // hours old within its day
  const N = c.hand ? ri(220, 300) : ri(50, 170);
  const com = community(c, N, id * 7919);
  if (!com) return false;
  const fin = com.players.filter(p => p.t).length / com.players.length;
  if (!c.hand && !c.relay && (fin < 0.07 || fin > 0.94)) return false;
  c.com = com;
  // the builder's clear sits at the top ~12% of finishers, so gold (beat the builder) means something
  const finP = com.players.filter(p => p.t).sort((a, b) => a.t - b.t), bp = finP[Math.max(0, Math.floor(finP.length * 0.12))];
  com.players = com.players.filter(p => p !== bp); c.builder = { ...bp, n: c.by }; c.builderT = bp.t; c.builderPlan = com.plans[bp.pi];
  // the exact input log of the gold run: the Gold ghost replays it (on Reddit too), and the server can verify it like any human run
  const gr = V.simAttempt(V.compile(c), c.builderPlan, { seed: bp.sd, skill: bp.sk }, bp.bt, { log: true });
  if (!gr.done || Math.abs(gr.t - bp.t) > 6e-4) { console.log('GOLD LOG MISMATCH', c.title); return false; }
  c.builderLog = gr.log;
  // likes: the sweet spot is a course most people finish after a fight
  const avgTries = com.players.reduce((a, p) => a + p.tr, 0) / com.players.length, variety = new Set(c.items.map(i => i.t)).size;
  c.likeP = Math.max(0.25, Math.min(0.96, 0.55 + 0.4 * (1 - Math.abs(fin - 0.5) * 2) * 0.6 + variety * 0.03 - (avgTries > 14 ? 0.1 : 0) + (c.hand ? 0.12 : 0) + (R() - 0.5) * 0.2));
  courses.push(c); return true;
}
let t0 = Date.now();
HAND.forEach((h, i) => { h.hand = true; const fid = h.fixedId; delete h.fixedId; if (!add(h, [34, 33, 33, 32, 34, 33, 32, 34][i], h.by, fid)) console.log('HAND FAILED', h.title); });
// Each day's posts span the course types; at least one of them plays at the tier the next Course of the Day wants
// (the week runs Gentle Monday → Brutal Sunday, see backend.js dayTier).
const TYPES = ['bounce', 'whip', 'twig', 'canopy', 'rhythm', 'leap', 'marathon'];
const WEEK = ['gentle', 'steady', 'steady', 'tricky', 'tough', 'tricky', 'brutal']; // day 31 = Monday
const tierWant = day => WEEK[((day - 31) % 7 + 7) % 7];
const quick = c => { const cc = V.compile(c), p = V.plan(cc, STYLES[1]) || V.plan(cc, STYLES[2]); if (!p) return null; let fin = 0; const r = V.rng(c.len); for (let k = 0; k < 40; k++) { const sk = Math.pow(r(), 1.25); if (V.simPlayer(cc, p.plan, 4242 + k, sk).t) fin++; } return { p, rate: fin / 40 }; };
function make(kind, day, wantTier) {
  for (let tries = 0; tries < 14; tries++) {
    const d = wantTier ? Math.min(1, Math.max(0, ['gentle', 'steady', 'tricky', 'tough', 'brutal'].indexOf(wantTier) / 4 + (R() - 0.5) * 0.4)) : R();
    const B = K.builders(R), c = kind === 'classic' ? gen(d) : B[kind](d); c.kind = kind; c.diff = +d.toFixed(2); c.sky = c.sky || sky();
    const q = quick(c); if (!q || q.rate < 0.06 || q.rate > 0.95) continue;
    if (wantTier && K.tierOf(q.rate).k !== wantTier && tries < 10) continue;
    const run = V.runPlan(V.compile(c), q.p.plan, { path: true }); c.items.push(...acorns(c, run.path));
    if (add(c, day)) { process.stdout.write(kind[0]); return c; }
  }
  return null;
}
let rot = 0;
for (const day of DAYS) {
  const want = 6 - courses.filter(c => c.day === day && c.hand).length + (day === 34 ? 1 : 0);
  const next = tierWant(day + 1); let gotNext = false;
  for (let i = 0; i < Math.max(4, want); i++) {
    const kind = i === 5 ? 'classic' : TYPES[(rot++) % TYPES.length];
    const c = make(kind, day, !gotNext && i === 0 ? next : null); if (c && K.tierOf(c.com.players.filter(p => p.t).length / c.com.players.length).k === next) gotNext = true;
  }
  if (!gotNext) for (const kind of TYPES) { const c = make(kind, day, next); if (c) break; }
}
// remix chain example: a remix of Bramble Run
{
  const base = courses.find(c => c.title === 'Bramble Run');
  const rm = { title: 'Bramble Run (hard mode)', remixOf: base.id, len: base.len, sky: 'night', fork: base.fork, items: base.items.map(i => ({ ...i })).concat([{ t: 'hang', x: 2850, y: 120 }, { t: 'ball', x: 3440, y: 460 }]) };
  rm.kind = 'classic'; if (!add(rm, 34, 'thistle_stoat44', 'c44')) console.log('remix failed');
}
// ---------- Pass the Vine: a relay where each redditor extends the last part by one segment ----------
// every part is its own post (the whole vine so far + one new segment), like a reply chain
{
  const authors = ['willow_wren40', 'moss_vole12', 'tansy_otter71', 'sedge_robin33', 'hazel_toad85', 'quince_moth27'];
  // each redditor's part has a personality: warm-up, curl, whip, low ceiling, twigs, canopy climb (x relative to the part's start)
  const PARTS = [
    { w: 1300, items: [['peg', 0, 250], ['peg', 270, 220], ['peg', 540, 240], ['peg', 810, 200], ['peg', 1080, 230]] },
    { w: 820, items: [['mush', 260], ['peg', 560, 70], ['peg', 800, 200], ['acorn', 260, 380]] },
    { w: 780, items: [['peg', 250, 190], ['knot', 268, 350], ['peg', 640, 180], ['pillar', 450, 560]] },
    { w: 800, items: [['hang', 120, 130], ['peg', 280, 290], ['hang', 430, 150], ['peg', 580, 300], ['pillar', 500, 610], ['peg', 790, 240]] },
    { w: 820, items: [['twig', 250, 220], ['twig', 510, 200], ['peg', 780, 220], ['acorn', 640, 60]] },
    { w: 860, items: [['peg', 240, 120], ['peg', 480, 20], ['peg', 720, -70], ['hang', 560, -300], ['peg', 860, 60], ['pillar', 360, 420]] },
  ];
  let items = [], x = 290, parent = null, segs = [];
  for (let k = 0; k < authors.length; k++) {
    const x0 = k === 0 ? 290 : x, P0 = PARTS[k];
    const add2 = P0.items.map(([t, dx, y]) => t === 'mush' ? { t, x: x0 + dx } : { t, x: x0 + dx, y });
    const made = { title: 'Pass the Vine', len: x0 + P0.w + 120, sky: 'dusk', items: items.concat(add2), relay: { parent, part: k + 1, segs: segs.concat([{ by: authors[k], x0 }]) } };
    if (!V.plan(V.compile(made), STYLES[1]) && !V.plan(V.compile(made), STYLES[2])) { console.log('relay part unsolvable', k + 1); break; }
    if (!add(made, k < 3 ? 33 : 34, authors[k], 'c' + (45 + k))) { console.log('relay add failed', k + 1); break; }
    made.age = 22 - k * 3.2; items = made.items.filter(i => i.t !== 'acorn'); x = made.len - 120; parent = made.id; segs = made.relay.segs; process.stdout.write('R');
  }
}
console.log('\n' + courses.length + ' courses in ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
for (const c of courses) { const f = c.com.players.filter(p => p.t), ts = f.map(p => p.t).sort((a, b) => a - b); console.log(`${c.day} ${c.id.padEnd(4)} ${(c.kind || '-').padEnd(9)} ${K.tierOf(f.length / c.com.players.length).k.padEnd(7)} ${c.title.padEnd(26)} len ${c.len} items ${c.items.length} finish ${f.length}/${c.com.players.length} t ${ts[0]}..${ts[ts.length >> 1]}..${ts[ts.length - 1]} builder ${c.builderT}s like ${c.likeP.toFixed(2)}`); }
const out = '// generated by gen.js — the simulated community (courses + simulated players). Do not edit.\nwindow.VS_DATA = ' + JSON.stringify({ today: 34, courses }) + ';\n';
fs.writeFileSync(path.join(__dirname, 'data.js'), out); console.log('data.js', (out.length / 1024).toFixed(0) + ' KB');
