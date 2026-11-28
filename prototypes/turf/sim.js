// Turf — rules for the daily territory war (UMD). Hex grid (odd-r offset), two teams, supply lines to a home base.
(function (root) {
  'use strict';
  const COLS = 9, ROWS = 13, N = COLS * ROWS, MAXSTR = 3, MOVES = 5;
  const MOSS = 1, THORN = 2;
  function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  const cx = i => i % COLS, cy = i => (i / COLS) | 0;
  function neighbors(i) {
    const x = cx(i), y = cy(i), odd = y & 1, out = [];
    const d = odd ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]];
    for (const [dx, dy] of d) { const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) out.push(ny * COLS + nx); }
    return out;
  }
  const NB = Array.from({ length: N }, (_, i) => neighbors(i));
  // map: cells {own, str, rock, by, base}
  function newWar(seed, names) {
    const r = rng(seed), cells = Array.from({ length: N }, () => ({ own: 0, str: 0, rock: false, by: null, base: false }));
    const baseM = (ROWS - 1) * COLS + 4, baseT = 4;
    for (let i = 0; i < N; i++) { const y = cy(i); if (i !== baseM && i !== baseT && y > 1 && y < ROWS - 2 && r() < 0.09) cells[i].rock = true; }
    cells[baseM] = { own: MOSS, str: MAXSTR, rock: false, by: 'home', base: true };
    cells[baseT] = { own: THORN, str: MAXSTR, rock: false, by: 'home', base: true };
    for (let i = 0; i < N; i++) { const y = cy(i), c = cells[i]; if (c.rock || c.base) continue; if (y >= ROWS - 3) { c.own = MOSS; c.str = 1 + ((r() * 2) | 0); c.by = names(r); } if (y <= 2) { c.own = THORN; c.str = 1 + ((r() * 2) | 0); c.by = names(r); } }
    return { cells, base: { [MOSS]: baseM, [THORN]: baseT }, r, log: [] };
  }
  // cells of team connected to its base
  function supplied(w, team) {
    const seen = new Uint8Array(N), q = [w.base[team]]; seen[w.base[team]] = 1;
    while (q.length) { const i = q.pop(); for (const j of NB[i]) if (!seen[j] && w.cells[j].own === team) { seen[j] = 1; q.push(j); } }
    return seen;
  }
  function canAct(w, team, i) {
    const c = w.cells[i]; if (c.rock || c.base && c.own !== team) return c.base && c.own !== team ? NB[i].some(j => w.cells[j].own === team) : false;
    if (c.own === team) return true; // fortify
    const sup = supplied(w, team);
    return NB[i].some(j => w.cells[j].own === team && sup[j]);
  }
  // apply a move; returns {kind, cut:[cells that withered], flipped}
  function act(w, team, i, who) {
    const c = w.cells[i], foe = team === MOSS ? THORN : MOSS; let kind;
    if (!canAct(w, team, i)) return null;
    if (c.own === team) { if (c.str >= MAXSTR) return null; c.str++; kind = 'fortify'; }
    else if (c.own === 0) { c.own = team; c.str = 1; c.by = who; kind = 'claim'; }
    else { c.str--; kind = 'hit'; if (c.str <= 0) { if (c.base) { c.str = 1; kind = 'hit'; } else { c.own = team; c.str = 1; c.by = who; kind = 'take'; } } }
    // supply: the foe's cells that lost their line to home wither (go wild)
    const sup = supplied(w, foe), cut = [];
    for (let k = 0; k < N; k++) if (w.cells[k].own === foe && !sup[k]) cut.push(k);
    cut.sort((a, b) => hexDist(a, i) - hexDist(b, i));
    for (const k of cut) { w.cells[k].own = 0; w.cells[k].str = 0; w.cells[k].by = null; }
    const ev = { team, i, kind, who, cut };
    w.log.push(ev);
    return ev;
  }
  function toCube(i) { const x = cx(i), y = cy(i), q = x - ((y - (y & 1)) >> 1); return [q, y, -q - y]; }
  function hexDist(a, b) { const A = toCube(a), B = toCube(b); return Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]), Math.abs(A[2] - B[2])); }
  // bot: score candidate moves by what they'd cut off, push toward the enemy base, shore up weak frontier
  function botMove(w, team, who) {
    const foe = team === MOSS ? THORN : MOSS, r = w.r; let best = null;
    for (let i = 0; i < N; i++) {
      if (!canAct(w, team, i)) continue;
      const c = w.cells[i]; let sc;
      if (c.own === team) { if (c.str >= MAXSTR) continue; const threat = NB[i].filter(j => w.cells[j].own === foe).length; if (!threat) continue; sc = 1 + threat * 0.8 - c.str; }
      else {
        // simulate for cut value
        const save = w.cells.map(x => ({ ...x })), logLen = w.log.length;
        const ev = act(w, team, i, who); const cutN = ev ? ev.cut.length : 0;
        w.cells = save; w.log.length = logLen;
        const toward = -hexDist(i, w.base[foe]) * 0.25;
        sc = (c.own === 0 ? 1.5 : 1.2 + (ev && ev.kind === 'take' ? 1 : 0)) + cutN * 1.6 + toward;
      }
      sc += r() * 1.2;
      if (!best || sc > best.sc) best = { i, sc };
    }
    return best ? act(w, team, best.i, who) : null;
  }
  function share(w) { let m = 0, t = 0; for (const c of w.cells) { if (c.own === MOSS) m++; else if (c.own === THORN) t++; } return { m, t }; }
  const api = { COLS, ROWS, N, MAXSTR, MOVES, MOSS, THORN, NB, rng, cx, cy, newWar, supplied, canAct, act, botMove, share, hexDist };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Turf = api;
})(this);
