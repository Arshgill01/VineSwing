// Echo Deep — cave generation, raycasting, and the fake community map. Pure; works in browser and Node.
(function (root) {
  const COLS = 34, ROWS = 1400;
  function mkRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function generate(seed) {
    const r = mkRng(seed);
    const solid = new Uint8Array(COLS * ROWS).fill(1);
    const open = (x, y) => { if (x >= 1 && x < COLS - 1 && y >= 0 && y < ROWS) solid[y * COLS + x] = 0; };
    const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
    const center = new Float32Array(ROWS), width = new Float32Array(ROWS);
    const chambers = [];
    let nextChamber = 40 + Math.floor(r() * 30);
    let walk = 0;
    for (let y = 0; y < ROWS; y++) {
      walk += (r() - 0.5) * 0.5; walk *= 0.985;
      let c = COLS / 2 + 6 * Math.sin(y * 0.021 + ph[0]) + 3.5 * Math.sin(y * 0.057 + ph[1]) + walk * 2;
      let w = 6.5 + 2.2 * Math.sin(y * 0.033 + ph[2]) + 1.4 * Math.sin(y * 0.11 + ph[3]);
      w -= Math.min(2.2, y / 700); // narrower as you go deeper
      if (y >= nextChamber) { chambers.push({ y: y + 12, h: 16 + Math.floor(r() * 14), extra: 7 + r() * 6 }); nextChamber = y + 75 + Math.floor(r() * 70); }
      for (const ch of chambers) { const d = (y - ch.y) / (ch.h / 2); if (Math.abs(d) < 1) w += ch.extra * (1 - d * d); }
      if (y < 14) w = 18 - y * 0.6;
      w = Math.max(3.6, w);
      c = Math.max(w / 2 + 1.5, Math.min(COLS - w / 2 - 1.5, c));
      center[y] = c; width[y] = w;
      for (let x = 0; x < COLS; x++) {
        const n = Math.sin(x * 1.7 + y * 0.9 + ph[0]) * 0.6 + (r() - 0.5) * 0.9;
        if (Math.abs(x + 0.5 - c) < w / 2 + n) open(x, y);
      }
    }
    // side branches / dead ends
    for (let k = 0; k < 22; k++) {
      let y = 60 + Math.floor(r() * (ROWS - 120)), x = center[y], dir = r() < 0.5 ? -1 : 1, len = 18 + Math.floor(r() * 30);
      for (let i = 0; i < len; i++) { x += dir * (0.5 + r() * 0.5); y += 1; for (let dx = -1; dx <= 1; dx++) open(Math.round(x + dx), y); }
    }
    // pillars inside chambers
    for (const ch of chambers) {
      if (r() < 0.75) {
        const py = ch.y + Math.floor((r() - 0.5) * ch.h * 0.4), px = center[Math.min(ROWS - 1, py)] + (r() - 0.5) * 4, pr = 1.4 + r() * 1.6;
        for (let y = Math.floor(py - pr); y <= py + pr; y++) for (let x = Math.floor(px - pr); x <= px + pr; x++)
          if (y > 0 && y < ROWS && x > 0 && x < COLS && Math.hypot(x - px, y - py) < pr) solid[y * COLS + x] = 1;
      }
    }
    // smooth (cellular automata) so walls read as rock, not noise
    for (let it = 0; it < 2; it++) {
      const copy = solid.slice();
      for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
        let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += copy[(y + dy) * COLS + x + dx];
        solid[y * COLS + x] = n >= 5 ? 1 : n <= 3 ? 0 : copy[y * COLS + x];
      }
    }
    // guarantee a passable spine
    for (let y = 0; y < ROWS; y++) { const c = Math.round(center[y]); for (let dx = -1; dx <= 1; dx++) open(c + dx, y); }
    for (let y = 0; y < ROWS; y++) { solid[y * COLS] = 1; solid[y * COLS + COLS - 1] = 1; }
    return { COLS, ROWS, solid, center, width, chambers, seed };
  }

  function isSolid(cave, x, y) {
    const cx = Math.floor(x), cy = Math.floor(y);
    if (cx < 0 || cx >= cave.COLS || cy < 0) return cy >= 0;
    if (cy >= cave.ROWS) return false;
    return cave.solid[cy * cave.COLS + cx] === 1;
  }

  // Cast rays; return hit cells with distance. rays: count; range in cells; arc: [a0, a1] or null for full circle.
  function ping(cave, x, y, rays, range, arc) {
    const hits = [];
    const a0 = arc ? arc[0] : 0, span = arc ? arc[1] - arc[0] : Math.PI * 2;
    for (let i = 0; i < rays; i++) {
      const a = a0 + span * (i + 0.5) / rays, dx = Math.cos(a), dy = Math.sin(a);
      for (let d = 0.3; d < range; d += 0.3) {
        const px = x + dx * d, py = y + dy * d;
        if (isSolid(cave, px, py)) {
          const cx = Math.floor(px), cy = Math.floor(py);
          hits.push({ i: cy * cave.COLS + cx, d });
          const qx = Math.floor(px + dx * 0.9), qy = Math.floor(py + dy * 0.9); // one cell of wall thickness
          if (qx >= 0 && qx < cave.COLS && qy >= 0 && qy < cave.ROWS) hits.push({ i: qy * cave.COLS + qx, d: d + 0.9 });
          break;
        }
      }
    }
    return hits;
  }

  const A = ['quiet', 'damp', 'echo', 'moss', 'drip', 'flint', 'night', 'loam', 'cold', 'deep', 'slate', 'wing', 'gloom', 'ember', 'hollow', 'stal', 'fern', 'brine', 'soft', 'grit'];
  const B = ['bat', 'moth', 'diver', 'lamp', 'rook', 'fox', 'otter', 'crow', 'vole', 'wren', 'newt', 'hare', 'pike', 'gull', 'mole', 'kit', 'owl', 'eel'];
  function fakeName(r) { return 'u/' + A[Math.floor(r() * A.length)] + '_' + B[Math.floor(r() * B.length)] + (r() < 0.6 ? Math.floor(r() * 99) : ''); }

  // 200 fake players fly the cave earlier today and ping as they go.
  function fakeCommunity(cave, players, seed) {
    const r = mkRng(seed);
    const lit = new Uint8Array(cave.COLS * cave.ROWS);         // 1 = charted by someone
    const by = new Int16Array(cave.COLS * cave.ROWS).fill(-1);  // first charter
    const names = [], deaths = [];
    for (let p = 0; p < players; p++) {
      names.push(fakeName(r));
      const maxDepth = Math.min(cave.ROWS - 5, 20 + Math.floor(-Math.log(1 - r() * 0.999) * 170));
      let off = (r() - 0.5) * 0.6, branchy = r() < 0.25;
      for (let y = 4; y < maxDepth; y += 26 + Math.floor(r() * 16)) {
        off += (r() - 0.5) * 0.35; off = Math.max(-0.42, Math.min(0.42, off));
        let x = cave.center[y] + off * cave.width[y];
        if (branchy && r() < 0.08) x += (r() < 0.5 ? -1 : 1) * cave.width[y] * 0.8;
        if (isSolid(cave, x, y)) x = cave.center[y];
        for (const h of ping(cave, x, y, 64, 6.5, null)) if (!lit[h.i]) { lit[h.i] = 1; by[h.i] = p; }
      }
      deaths.push({ y: maxDepth, x: cave.center[maxDepth] + off * cave.width[maxDepth], name: names[p] });
    }
    return { lit, by, names, deaths };
  }

  root.EchoCave = { COLS, ROWS, generate, isSolid, ping, fakeCommunity, mkRng };
})(typeof module !== 'undefined' ? module.exports : window);
