// Thicket — rules engine (UMD): critters, shop, merges, deterministic auto-battle with a frame log, ghost-team bots.
(function (root) {
  'use strict';
  const BOARD = 5, GOLD = 10, COST = 3, REROLL = 1, ROUNDS = 6;
  // tier unlocks by round: r1-2 tier 1, r3-4 tier <=2, r5-6 tier <=3
  const tierCap = r => (r <= 2 ? 1 : r <= 4 ? 2 : 3);
  const shopSize = r => (r <= 3 ? 3 : 4);

  // ability kinds: start (start of battle), faint, hurt, hitBack (spines), buy, allyFaint (friend ahead faints), ko (knocks out)
  const UNITS = {
    ant:      { name: 'Ant',      tier: 1, atk: 2, hp: 1, kind: 'faint', text: l => `Faint: a random friend gets +${2 * l}/+${l}` },
    snail:    { name: 'Snail',    tier: 1, atk: 1, hp: 3, kind: 'hurt',  text: l => `Hurt: gain +${2 * l} attack` },
    bee:      { name: 'Bee',      tier: 1, atk: 1, hp: 2, kind: 'start', text: l => `Start: sting a random enemy for ${2 * l}` },
    ladybug:  { name: 'Ladybug',  tier: 1, atk: 2, hp: 2, kind: 'buy',   text: l => `Bought: a random friend gets +${l}/+${l}` },
    worm:     { name: 'Worm',     tier: 2, atk: 2, hp: 3, kind: 'faint', text: l => `Faint: leaves a ${2 * l}/${2 * l} wormlet` },
    hedgehog: { name: 'Hedgehog', tier: 2, atk: 2, hp: 4, kind: 'spines', text: l => `Spines: whoever hits it takes ${2 * l}` },
    frog:     { name: 'Frog',     tier: 2, atk: 2, hp: 3, kind: 'allyFaint', text: l => `Friend ahead faints: gain +${2 * l}/+${2 * l}` },
    mole:     { name: 'Mole',     tier: 2, atk: 2, hp: 3, kind: 'start', text: l => `Start: dig up the enemy at the back for ${3 * l}` },
    owl:      { name: 'Owl',      tier: 3, atk: 3, hp: 4, kind: 'start', text: l => `Start: all friends get +${l} attack` },
    badger:   { name: 'Badger',   tier: 3, atk: 4, hp: 5, kind: 'ko',    text: l => `Knocks one out: gain +${2 * l}/+${2 * l}` },
    wormlet:  { name: 'Wormlet',  tier: 9, atk: 2, hp: 2, kind: 'none',  text: () => 'Wriggles on' },
  };
  const SHOP_IDS = Object.keys(UNITS).filter(k => UNITS[k].tier < 9);
  const lvlOf = copies => (copies >= 6 ? 3 : copies >= 3 ? 2 : 1);

  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  let UID = 1;
  function make(id, extra) { const u = UNITS[id]; return Object.assign({ uid: UID++, id, atk: u.atk, hp: u.hp, copies: 1, lvl: 1 }, extra || {}); }
  const clone = t => t.map(u => u && Object.assign({}, u));

  // ---------- shop ----------
  function rollShop(r, round) { const cap = tierCap(round), pool = SHOP_IDS.filter(k => UNITS[k].tier <= cap); return Array.from({ length: shopSize(round) }, () => pool[(r() * pool.length) | 0]); }
  // buy into slot: empty -> place; same id -> merge (+1/+1, copies++); returns {ok, merged, levelUp, buyFx:[uids]}
  function buy(board, slot, id, r) {
    const cur = board[slot];
    let res;
    if (!cur) { board[slot] = make(id); res = { ok: true, unit: board[slot] }; }
    else if (cur.id === id && cur.lvl < 3) {
      const before = cur.lvl; cur.copies++; cur.atk++; cur.hp++; cur.lvl = lvlOf(cur.copies);
      res = { ok: true, merged: true, levelUp: cur.lvl > before, unit: cur };
    } else return { ok: false };
    if (UNITS[id].kind === 'buy') {
      const l = res.unit.lvl, friends = board.filter(u => u && u !== res.unit);
      const picks = [];
      for (let i = 0; i < 1 && friends.length; i++) { const f = friends.splice((r() * friends.length) | 0, 1)[0]; f.atk += l; f.hp += l; picks.push(f.uid); }
      res.buffed = picks;
    }
    return res;
  }

  // ---------- battle ----------
  // teams: arrays front-first (index 0 = front). Returns {result: 1 win / 0 draw / -1 loss, frames:[{A,B,fx:[...] ,note}]}
  function battle(teamA, teamB, seed) {
    const r = rng(seed);
    let A = clone(teamA).filter(Boolean), B = clone(teamB).filter(Boolean);
    const frames = [];
    const snap = (fx, note) => frames.push({ A: clone(A), B: clone(B), fx: fx || [], note: note || '' });
    const side = s => (s === 'A' ? A : B), other = s => (s === 'A' ? 'B' : 'A');
    snap([], 'start');
    // queue of pending events processed after each damage step
    function damage(s, u, amt, fx, src, why) {
      if (!u || u.hp <= 0 || amt <= 0) return;
      u.hp -= amt; fx.push({ k: 'dmg', s, uid: u.uid, n: amt, src, why: why || 'hit' });
      if (u.hp > 0 && UNITS[u.id].kind === 'hurt') { u.atk += 2 * u.lvl; fx.push({ k: 'buff', s, uid: u.uid, text: `+${2 * u.lvl} atk`, why: 'hurt' }); }
    }
    function cleanup(fx) {
      // remove fainted, fire faint abilities (front to back), repeat until stable
      let changed = true;
      while (changed) {
        changed = false;
        for (const s of ['A', 'B']) {
          const t = side(s);
          for (let i = 0; i < t.length; i++) {
            const u = t[i];
            if (u.hp > 0) continue;
            changed = true; t.splice(i, 1); fx.push({ k: 'faint', s, uid: u.uid, id: u.id });
            const kind = UNITS[u.id].kind, l = u.lvl;
            if (kind === 'faint' && u.id === 'ant' && t.length) { const f = t[(r() * t.length) | 0]; f.atk += 2 * l; f.hp += l; fx.push({ k: 'buff', s, uid: f.uid, text: `+${2 * l}/+${l}`, from: u.uid, why: 'ant' }); }
            if (kind === 'faint' && u.id === 'worm' && t.length < BOARD) { const w = make('wormlet', { atk: 2 * l, hp: 2 * l }); t.splice(i, 0, w); fx.push({ k: 'summon', s, uid: w.uid, at: u.uid }); i++; }
            // friend behind whose friend-ahead fainted (the unit now at index i was behind it)
            const behind = t[i];
            if (behind && i === i && UNITS[behind.id].kind === 'allyFaint' && behind.hp > 0) { behind.atk += 2 * behind.lvl; behind.hp += 2 * behind.lvl; fx.push({ k: 'buff', s, uid: behind.uid, text: `+${2 * behind.lvl}/+${2 * behind.lvl}`, why: 'frog' }); }
            i--;
          }
        }
      }
    }
    // start-of-battle abilities, highest attack first (ties: side A first, then front first)
    const starters = [];
    for (const s of ['A', 'B']) side(s).forEach((u, i) => { if (UNITS[u.id].kind === 'start') starters.push({ s, u, i }); });
    starters.sort((a, b) => b.u.atk - a.u.atk || (a.s < b.s ? -1 : 1) || a.i - b.i);
    for (const { s, u } of starters) {
      if (u.hp <= 0 || !side(s).includes(u)) continue;
      const fx = [{ k: 'ability', s, uid: u.uid, id: u.id }], foes = side(other(s)), l = u.lvl;
      if (u.id === 'bee' && foes.length) { const t = foes[(r() * foes.length) | 0]; damage(other(s), t, 2 * l, fx, u.uid, 'sting'); }
      if (u.id === 'mole' && foes.length) { damage(other(s), foes[foes.length - 1], 3 * l, fx, u.uid, 'dig'); }
      if (u.id === 'owl') side(s).forEach(f => { if (f !== u) { f.atk += l; fx.push({ k: 'buff', s, uid: f.uid, text: `+${l} atk`, from: u.uid, why: 'owl' }); } });
      cleanup(fx); snap(fx, UNITS[u.id].name);
    }
    let turns = 0;
    while (A.length && B.length && turns++ < 60) {
      const a = A[0], b = B[0], fx = [{ k: 'clash', a: a.uid, b: b.uid }];
      const da = b.atk, db = a.atk;
      damage('A', a, da, fx, b.uid); damage('B', b, db, fx, a.uid);
      // spines hit back
      if (UNITS[a.id].kind === 'spines') damage('B', b, 2 * a.lvl, fx, a.uid, 'spines');
      if (UNITS[b.id].kind === 'spines') damage('A', a, 2 * b.lvl, fx, b.uid, 'spines');
      // knock-outs
      if (b.hp <= 0 && a.hp > 0 && UNITS[a.id].kind === 'ko') { a.atk += 2 * a.lvl; a.hp += 2 * a.lvl; fx.push({ k: 'buff', s: 'A', uid: a.uid, text: `+${2 * a.lvl}/+${2 * a.lvl}`, why: 'ko' }); }
      if (a.hp <= 0 && b.hp > 0 && UNITS[b.id].kind === 'ko') { b.atk += 2 * b.lvl; b.hp += 2 * b.lvl; fx.push({ k: 'buff', s: 'B', uid: b.uid, text: `+${2 * b.lvl}/+${2 * b.lvl}`, why: 'ko' }); }
      cleanup(fx); snap(fx);
    }
    const result = A.length && !B.length ? 1 : B.length && !A.length ? -1 : 0;
    return { result, frames };
  }

  // ---------- bots (ghost redditors) ----------
  // A bot drafts a whole run; returns its team after each round (snapshots are what other players fight).
  function botRun(seed, style) {
    const r = rng(seed), board = Array(BOARD).fill(null), snaps = [];
    for (let round = 1; round <= ROUNDS; round++) {
      let gold = GOLD, shop = rollShop(r, round), rerolls = 0;
      while (gold >= COST) {
        // prefer merges, then higher tier, then style favourite
        let best = null;
        shop.forEach((id, si) => {
          if (!id) return;
          const u = UNITS[id];
          const mergeSlot = board.findIndex(b => b && b.id === id && b.lvl < 3);
          const empty = board.indexOf(null);
          let score = u.tier * 2 + r() * 2 + (style && style.indexOf(id) >= 0 ? 2 : 0);
          let slot = -1;
          if (mergeSlot >= 0) { slot = mergeSlot; score += 3; }
          else if (empty >= 0) slot = empty;
          else {
            // replace the weakest unit if this one is better
            let wi = -1, wv = 1e9; board.forEach((b, i) => { const v = b.atk + b.hp; if (v < wv) { wv = v; wi = i; } });
            if (u.atk + u.hp + u.tier * 2 > wv + 1) { slot = wi; score -= 1; } else return;
          }
          if (!best || score > best.score) best = { si, id, slot, score };
        });
        if (!best) { if (gold >= COST + REROLL && rerolls < 2) { gold -= REROLL; rerolls++; shop = rollShop(r, round); continue; } break; }
        if (board[best.slot] && board[best.slot].id !== best.id) { board[best.slot] = null; gold += 1; }
        buy(board, best.slot, best.id, r); gold -= COST; shop[best.si] = null;
      }
      // arrange: tanky units front, start/back-line units back (simple heuristic)
      const team = board.filter(Boolean);
      const pri = u => ({ hedgehog: 0, snail: 1, worm: 1, badger: 2, ant: 3, frog: 4, ladybug: 3, wormlet: 3, owl: 5, bee: 6, mole: 6 }[u.id] ?? 3) - u.hp * 0.05;
      team.sort((a, b) => pri(a) - pri(b));
      for (let i = 0; i < BOARD; i++) board[i] = team[i] || null;
      snaps.push(clone(board.filter(Boolean)));
    }
    return snaps;
  }
  const STYLES = [null, ['ant', 'frog'], ['bee', 'mole'], ['hedgehog', 'snail'], ['worm', 'frog'], ['ladybug', 'owl'], ['badger', 'hedgehog']];
  const A1 = ['fern', 'moss', 'hollow', 'thistle', 'clover', 'bramble', 'nettle', 'acorn', 'puddle', 'barley', 'sorrel', 'willow', 'pebble', 'mallow'];
  const A2 = ['rake', 'mole', 'vole', 'wren', 'spade', 'finch', 'toad', 'trowel', 'badger', 'hare', 'gnome', 'beetle'];
  function nameGen(r) { return A1[(r() * A1.length) | 0] + '_' + A2[(r() * A2.length) | 0] + (10 + ((r() * 89) | 0)); }
  // today's ghost pool: N redditors, each with per-round snapshots
  function ghostPool(daySeed, n) {
    const r = rng(daySeed), out = [];
    for (let i = 0; i < n; i++) { const name = nameGen(r); out.push({ name, snaps: botRun(daySeed * 1000 + i, STYLES[i % STYLES.length]) }); }
    return out;
  }

  const api = { BOARD, GOLD, COST, REROLL, ROUNDS, UNITS, SHOP_IDS, tierCap, shopSize, rng, make, clone, rollShop, buy, battle, botRun, ghostPool, nameGen, lvlOf, STYLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Thicket = api;
})(this);
