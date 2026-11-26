// Pollen: genetics, solver and community simulation. Shared by index.html (browser) and Node.
// Rule ("halfway"): every trait sits on a visible 5-step track (0..4). The child lands halfway between
// you and the donor on each track; when halfway falls between two steps it rounds toward the donor.
// No hidden genes, no dominance table. Everything that decides the child is visible on both flowers.
(function (root) {
  const TRAITS = [
    { key: 'colour', name: 'Colour', labels: ['blue', 'violet', 'rose', 'orange', 'gold'] },
    { key: 'petals', name: 'Petals', labels: ['3', '4', '5', '6', '7'] },
    { key: 'shape', name: 'Shape', labels: ['round', 'oval', 'heart', 'pointed', 'needle'] },
    { key: 'eye', name: 'Eye', labels: ['none', 'small', 'medium', 'large', 'full'] },
    { key: 'height', name: 'Height', labels: ['tiny', 'short', 'mid', 'tall', 'giant'] },
  ];
  const T = TRAITS.length, L = 5, NSTATES = Math.pow(L, T);
  const MAX_CROSSES = 6;

  // per-trait child table: halfway, ties round toward donor
  const HALF = [];
  for (let y = 0; y < L; y++) { HALF.push([]); for (let d = 0; d < L; d++) { const s = y + d; HALF[y].push(s % 2 === 0 ? s / 2 : (d > y ? (s + 1) / 2 : (s - 1) / 2)); } }

  const enc = g => g.reduce((a, v) => a * L + v, 0);
  const dec = n => { const g = new Array(T); for (let i = T - 1; i >= 0; i--) { g[i] = n % L; n = Math.floor(n / L); } return g; };
  const cross = (you, donor) => you.map((v, i) => HALF[v][donor[i]]);
  const dist = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0);
  const matches = (a, b) => a.reduce((s, v, i) => s + (v === b[i] ? 1 : 0), 0);
  // Lower bound on crosses from pool-independent geometry: each cross at most halves the gap (rounded up).
  function floorCrosses(s, t) {
    let worst = 0;
    for (let i = 0; i < T; i++) { let x = s[i], k = 0; while (x !== t[i]) { x = HALF[x][t[i] > x ? 4 : 0]; k++; } worst = Math.max(worst, k); }
    return worst;
  }

  // digits of every state, precomputed, so a cross is 5 table lookups
  const DIG = new Uint8Array(NSTATES * T), POW = [];
  for (let i = 0; i < T; i++) POW.push(Math.pow(L, T - 1 - i));
  for (let s = 0; s < NSTATES; s++) { const g = dec(s); for (let i = 0; i < T; i++) DIG[s * T + i] = g[i]; }
  function crossCode(s, d) { let out = 0; const a = s * T, b = d * T; for (let i = 0; i < T; i++) out += HALF[DIG[a + i]][DIG[b + i]] * POW[i]; return out; }

  // Forward BFS from the seedling over states; donors deduped by genotype (multiplicity kept for counting).
  // Returns par, distinct optimal routes (sequences of intermediate flowers), optimal donor-genotype
  // sequences, optimal donor-flower sequences, the set of states on some optimal path, and how many
  // distinct donor genotypes are a par-keeping first move. pickPath(r) returns a random optimal donor sequence.
  function solve(seedling, target, donors, maxDepth = MAX_CROSSES) {
    const s0 = enc(seedling), tg = enc(target);
    const mult = new Map();
    for (const d of donors) { const c = enc(d.g || d); mult.set(c, (mult.get(c) || 0) + 1); }
    const uniq = [...mult.keys()];
    if (s0 === tg) return { par: 0, routes: 1, genoSeqs: 1, flowerSeqs: 1, firstOk: 0, pickPath: () => [] };
    const depth = new Map([[s0, 0]]), preds = new Map();
    const routes = new Map([[s0, 1]]), gseq = new Map([[s0, 1]]), fseq = new Map([[s0, 1]]);
    let frontier = [s0], par = Infinity;
    for (let k = 1; k <= maxDepth && par === Infinity; k++) {
      const next = [];
      for (const s of frontier) {
        const seenChild = new Set();
        for (const d of uniq) {
          const c = crossCode(s, d);
          if (c === s) continue;
          const dc = depth.get(c);
          if (dc === undefined) { depth.set(c, k); next.push(c); routes.set(c, 0); gseq.set(c, 0); fseq.set(c, 0); preds.set(c, []); }
          else if (dc !== k) continue;
          if (!seenChild.has(c)) { seenChild.add(c); routes.set(c, routes.get(c) + routes.get(s)); }
          gseq.set(c, gseq.get(c) + gseq.get(s));
          fseq.set(c, fseq.get(c) + fseq.get(s) * mult.get(d));
          preds.get(c).push([s, d]);
        }
      }
      if (depth.get(tg) === k) par = k;
      frontier = next;
    }
    if (par === Infinity) return { par, routes: 0, genoSeqs: 0, flowerSeqs: 0, firstOk: 0, pickPath: () => null };
    const onPath = new Set([tg]); let layer = [tg];
    for (let k = par; k > 0; k--) { const nx = []; for (const c of layer) for (const [s] of preds.get(c)) if (!onPath.has(s)) { onPath.add(s); nx.push(s); } layer = nx; }
    const firstOk = new Set(uniq.filter(d => { const c = crossCode(s0, d); return depth.get(c) === 1 && onPath.has(c); })).size;
    const pickPath = r => { const seq = []; let c = tg; while (c !== s0) { const ps = preds.get(c); const [s, d] = ps[Math.floor(r() * ps.length)]; seq.unshift(d); c = s; } return seq.map(dec); };
    return { par, routes: routes.get(tg), genoSeqs: gseq.get(tg), flowerSeqs: fseq.get(tg), firstOk, pickPath };
  }

  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const randG = r => Array.from({ length: T }, () => Math.floor(r() * L));

  const NAME_A = ['fern', 'moss', 'clover', 'thistle', 'sorrel', 'bramble', 'marigold', 'aster', 'wren', 'basil', 'juniper', 'tansy', 'poppy', 'yarrow', 'heath', 'sage', 'willow', 'nettle', 'hazel', 'rowan', 'iris', 'lupin', 'quince', 'reed'];
  const NAME_B = ['_whisper', '_and_tea', 'pot', '_grower', 'kin', '_dirt', 'leaf', '42', '_gal', '_lad', 'patch', '_soil', 'bee', '99', '_hands', 'root', '_daily', 'bud', '_rain', 'field'];
  const nameFor = r => 'u/' + NAME_A[Math.floor(r() * NAME_A.length)] + NAME_B[Math.floor(r() * NAME_B.length)];

  function founderGarden(seed, n = 40) {
    const r = rng(seed);
    return Array.from({ length: n }, (_, i) => ({ id: 'f' + i, g: randG(r), by: nameFor(r), founder: true }));
  }

  // Pick today's seedling + target: target must need parMin..parMax crosses from the given donor set
  // and (optionally) a geometric floor >= floorMin so a dense garden cannot collapse it.
  function makeDay(seed, donors, { parMin = 3, parMax = 5, floorMin = 0, tries = 400 } = {}) {
    const r = rng(seed);
    for (let i = 0; i < tries; i++) {
      const seedling = randG(r), target = randG(r);
      if (floorCrosses(seedling, target) < floorMin) continue;
      const sol = solve(seedling, target, donors);
      if (sol.par >= parMin && sol.par <= parMax) return { seedling, target, sol };
    }
    return null;
  }

  // Simulated player. strategy: 'greedy' (child closest to target, L1), 'noisy' (random among 4 closest
  // children), 'optimal' (follows the solver). Returns list of grown genotypes and whether it bloomed.
  function play(day, donors, strategy, r, sol) {
    let cur = day.seedling.slice(); const grown = []; const tg = enc(day.target);
    const plan = strategy === 'optimal' && sol ? sol.pickPath(r) : null;
    for (let k = 0; k < MAX_CROSSES; k++) {
      if (enc(cur) === tg) break;
      let pick;
      if (plan && plan[k]) { const pg = enc(plan[k]); pick = donors.find(d => enc(d.g) === pg); }
      if (!pick) {
        const scored = donors.map(d => ({ d, s: dist(cross(cur, d.g), day.target) + r() * 0.01 })).sort((a, b) => a.s - b.s);
        const top = strategy === 'noisy' ? scored.slice(0, 4) : scored.slice(0, 1);
        pick = top[Math.floor(r() * top.length)].d;
      }
      cur = cross(cur, pick.g); grown.push({ g: cur.slice(), parent: pick.id });
    }
    return { grown, bloomed: enc(cur) === tg, crosses: grown.length };
  }

  // One day of community play. bed: 'all' (whole garden), 'recent16' (16 most recent flowers),
  // 'fixed16' (16 donors sampled at day start; constant all day).
  function communityDay({ seed, N, bed = 'all', founders, floorMin = 0, mix = { greedy: 0.4, noisy: 0.4, optimal: 0.2 }, checkpoints }) {
    const r = rng(seed * 7 + 3);
    const pool = founders.map(f => ({ ...f }));
    let fixedBed = null;
    const bedOf = () => {
      if (bed === 'all') return pool;
      if (bed === 'recent16') return pool.slice(-16);
      return fixedBed;
    };
    if (bed === 'fixed16') { const p = pool.slice(); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } fixedBed = p.slice(0, 16); }
    const day = makeDay(seed, bedOf(), { floorMin });
    if (!day) return null;
    const cps = []; let bloomed = 0, parHits = 0, greedyGap = [];
    for (let p = 1; p <= N; p++) {
      const donors = bedOf();
      const doCheck = checkpoints.includes(p);
      const sol = solve(day.seedling, day.target, donors);
      const x = r(); const strat = x < mix.greedy ? 'greedy' : x < mix.greedy + mix.noisy ? 'noisy' : 'optimal';
      const res = play(day, donors, strat, r, sol);
      const parNow = sol.par;
      if (res.bloomed) { bloomed++; if (res.crosses === parNow) parHits++; }
      if (doCheck) {
        const g = play(day, donors, 'greedy', rng(p * 31 + seed), sol);
        cps.push({ player: p, pool: pool.length, bedSize: donors.length, par: sol.par, routes: sol.routes, genoSeqs: sol.genoSeqs, firstOk: sol.firstOk,
          uniqDonors: new Set(donors.map(d => enc(d.g))).size, greedyBloomed: g.bloomed, greedyCrosses: g.crosses, floor: floorCrosses(day.seedling, day.target) });
      }
      for (const gr of res.grown) pool.push({ id: 'p' + p + '_' + pool.length, g: gr.g, by: 'sim' + p });
    }
    return { day, cps, bloomRate: bloomed / N, parRate: parHits / N, poolEnd: pool.length };
  }

  const api = { TRAITS, L, T, NSTATES, MAX_CROSSES, HALF, enc, dec, cross, dist, matches, floorCrosses, solve, rng, randG, nameFor, founderGarden, makeDay, play, communityDay };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Pollen = api;

  // ---------- Node: run the community simulation and print tables ----------
  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    const fs = require('fs'), path = require('path');
    const DAYS = +(process.argv[2] || 30);
    const Ns = [10, 50, 200];
    const out = {};
    const variants = [
      { name: 'whole garden', bed: 'all', floorMin: 0 },
      { name: 'whole garden + target floor>=3', bed: 'all', floorMin: 3 },
      { name: '16 most recent', bed: 'recent16', floorMin: 0 },
      { name: 'fixed daily bed of 16', bed: 'fixed16', floorMin: 0 },
    ];
    const t0 = Date.now();
    const lines = [];
    for (const v of variants) {
      out[v.name] = {};
      lines.push(`\n### ${v.name}\n`);
      lines.push('| N players | checkpoint | pool size | donors visible (unique) | par (mean) | par=1 days | par<=2 days | optimal routes (median) | on-par first donors (median) | greedy bloomed | greedy over par (mean) | players bloomed | players hit par |');
      lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
      for (const N of Ns) {
        const cpsList = [1, Math.max(2, Math.floor(N / 2)), N];
        const rows = cpsList.map(() => []); const blooms = [], pars = [];
        for (let d = 0; d < DAYS; d++) {
          const founders = founderGarden(1000 + d);
          const res = communityDay({ seed: 5000 + d, N, bed: v.bed, founders, floorMin: v.floorMin, checkpoints: cpsList });
          if (!res) continue;
          res.cps.forEach((c, i) => rows[i].push(c)); blooms.push(res.bloomRate); pars.push(res.parRate);
        }
        const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
        const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
        out[v.name][N] = rows.map((rs, i) => ({ checkpoint: cpsList[i], n: rs.length, ...['pool', 'bedSize', 'uniqDonors', 'par', 'routes', 'firstOk', 'floor'].reduce((o, k) => (o[k] = mean(rs.map(r => r[k])), o), {}),
          routesMedian: med(rs.map(r => r.routes)), firstOkMedian: med(rs.map(r => r.firstOk)), par1: rs.filter(r => r.par === 1).length, par2: rs.filter(r => r.par <= 2).length,
          greedyBloom: mean(rs.map(r => r.greedyBloomed ? 1 : 0)), greedyOver: mean(rs.filter(r => r.greedyBloomed).map(r => r.greedyCrosses - r.par)) }));
        out[v.name][N].bloomRate = mean(blooms); out[v.name][N].parRate = mean(pars);
        out[v.name][N].forEach((c, i) => {
          lines.push(`| ${N} | player ${c.checkpoint} | ${c.pool.toFixed(0)} | ${c.bedSize.toFixed(0)} (${c.uniqDonors.toFixed(0)}) | ${c.par.toFixed(2)} | ${c.par1}/${c.n} | ${c.par2}/${c.n} | ${c.routesMedian} | ${c.firstOkMedian} | ${(c.greedyBloom * 100).toFixed(0)}% | ${isNaN(c.greedyOver) ? '-' : c.greedyOver.toFixed(2)} | ${i === 2 ? (mean(blooms) * 100).toFixed(0) + '%' : ''} | ${i === 2 ? (mean(pars) * 100).toFixed(0) + '%' : ''} |`);
        });
      }
      console.error(v.name, 'done', ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
    const md = lines.join('\n');
    console.log(md);
    fs.mkdirSync(path.join(__dirname, 'results'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'results', 'community.json'), JSON.stringify(out, null, 1));
    fs.writeFileSync(path.join(__dirname, 'results', 'community.md'), md + '\n');
  }
})(typeof window !== 'undefined' ? window : globalThis);
