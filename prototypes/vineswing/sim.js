// Vineswing engine (UMD): course format, deterministic physics, run plans (input logs), planner bot, simulated players.
// Determinism: only + - * / and sqrt in the physics path, so a run replays identically in any JS engine.
// That is what lets a real server re-simulate a submitted run to verify its time.
(function (root) {
  'use strict';
  const DT = 1 / 120, G = 1700, RANGE = 330, ASSIST = 40, VMAX = 1500, VBOOST = 1850, FLOOR = 720, CEIL = -420, R = 20;
  // the swing (v2). Holding reels the vine in (angular momentum is conserved, so a shorter vine whips you faster).
  // Letting go is graded by your direction of travel: 10-35 deg up and forward is a Perfect release (x1.10 and +1 flow),
  // -5 to 50 deg is Good (x1.05). Flow (0-5) raises your top speed; a sloppy release drops it to 0.
  const REEL = 95, REEL_DELAY = 0.1, MINROPE = 96, TWIG_T = 0.55, FLOWMAX = 5, FLOWV = 110;
  // Vines wrap around knots and bramble corners (Worms-rope style): the pivot jumps to the corner, the radius shrinks,
  // and you get whipped around it. Holding in mid-air with nothing in reach curls you into a ball: heavier, and a curled
  // landing on a mushroom is a super bounce.
  // Sky Skip: flying past a pod that was in grab range without grabbing it is a skip. Skips in one flight chain
  // (Skip, Double skip, ...). It is the speedrunner's verb made visible: the fast lines are the ones that use fewer pods.
  // Skips are STAT-ONLY: they never touch flow, speed or position, so every recorded run replays exactly as before.
  const CATCH = 0.07, WHIP = 0.45, WHIPMAX = 1.32, CURL_DELAY = 0.16, CURLG = 1.65, KNOT = 12, ACORN_SURGE = 1.12;
  const PW = 70, BALL = 26, LEAF = 40, ACORN = 24, MUSH = 55;
  const RANGE2 = RANGE * RANGE, REACH_A = RANGE + ASSIST, REACH_A2 = REACH_A * REACH_A;
  const BALL_R = BALL + R - 5, LEAF_R2 = (LEAF + R) * (LEAF + R), ACORN_R2 = (ACORN + R) * (ACORN + R), BALL_R2 = BALL_R * BALL_R;
  const START = { x: 110, y: 455 };
  // Thread Vines ("Fall. Comment. Become the vine."): at most 3 community rescue vines a day, one per stretch of the course.
  // Each is the top-voted comment left by someone who fell in that stretch. A vine frays and snaps after VINE_CAP grabs
  // (VINE_CAP_GOLD for a well-upvoted one) and the next comment in line takes its place.
  const VINE_SLOTS = 3, VINE_REACH = 330, VINE_MUSH = 380, VINE_CAP = 25, VINE_CAP_GOLD = 40, VINE_GOLD = 10, VINE_WITHER = -2, VINE_TEXT = 60;
  // Catch the vine: a Thread Vine hangs from a canopy knot (VINE_LEN above its tip) down to a broad leafy tuft just above the
  // forest floor. Fall into the tuft (within VINE_HALF either side, VINE_UP above / VINE_DOWN below the tip) while holding and
  // you catch it and swing from the knot. Contact is local and visible, so it works on dense courses too; the tuft sits in the
  // band only falls reach, and placement keeps it VINE_PAD clear of the Gold line.
  const VINE_LEN = 300, VINE_HALF = 160, VINE_UP = 44, VINE_DOWN = 56, VINE_VYMIN = 60, VINE_PAD = 24, VINE_FLOORGAP = 44, VINE_SLING = 1100, VINE_CATCH = VINE_UP;
  const MINLEN = 1400, MAXLEN = 6400, MAXITEMS = 90, RELAY_MAXLEN = 9800, RELAY_MAXITEMS = 140;
  // piece catalogue: what the builder offers. lvl = player level that unlocks it.
  const PIECES = [
    { t: 'peg', name: 'Peg', lvl: 1, tip: 'Hold to hook on' },
    { t: 'mush', name: 'Mushroom', lvl: 1, tip: 'Bounces you up' },
    { t: 'pillar', name: 'Bramble', lvl: 1, tip: 'Thorny pillar' },
    { t: 'acorn', name: 'Acorn', lvl: 1, tip: 'Optional pickup' },
    { t: 'hang', name: 'Hanging', lvl: 2, tip: 'Bramble from above' },
    { t: 'ball', name: 'Thorn ball', lvl: 3, tip: 'Floating hazard' },
    { t: 'leaf', name: 'Gust leaf', lvl: 4, tip: 'Speed boost' },
    { t: 'bob', name: 'Bob peg', lvl: 5, tip: 'Peg that moves' },
    { t: 'twig', name: 'Snap twig', lvl: 6, tip: 'Breaks after half a second' },
    { t: 'knot', name: 'Knot', lvl: 1, tip: 'Vines wrap around it' },
  ];

  function rng(seed) { let x = (Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ 0xc2b2ae35) >>> 0 || 1; for (let i = 0; i < 4; i++) { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; } return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  const sq = v => v * v;

  // ---------- course compile ----------
  // course = { id, title, by, len, items:[{t,x,y,a?}], fork?:{x,y,hi?,lo?} }
  function compile(c) {
    const cc = { len: c.len, tvn: 0, tvIdx: [], twigs: 0, knots: [], wraps: [], hooks: [], mush: [], pillars: [], hangs: [], balls: [], leaves: [], acorns: [], fork: c.fork ? { x: c.fork.x, y: c.fork.y, hi: c.fork.hi || 'High Road', lo: c.fork.lo || 'Low Road' } : null };
    for (const it of c.items) {
      if (it.t === 'peg') cc.hooks.push({ x: it.x, y: it.y, a: 0 });
      else if (it.t === 'bob') cc.hooks.push({ x: it.x, y: it.y, a: it.a || 70 });
      else if (it.t === 'twig') { if (cc.twigs < 30) cc.hooks.push({ x: it.x, y: it.y, a: 0, tw: cc.twigs++ }); }
      else if (it.t === 'mush') cc.mush.push({ x: it.x });
      else if (it.t === 'pillar') cc.pillars.push({ x: it.x, y: it.y });
      else if (it.t === 'hang') cc.hangs.push({ x: it.x, y: it.y });
      else if (it.t === 'ball') cc.balls.push({ x: it.x, y: it.y });
      else if (it.t === 'leaf') cc.leaves.push({ x: it.x, y: it.y });
      else if (it.t === 'acorn') cc.acorns.push({ x: it.x, y: it.y });
      else if (it.t === 'knot') cc.knots.push({ x: it.x, y: it.y });
      // Thread Vine: a community rescue vine (a top-voted fall comment). Appended after every course item by withVines,
      // so every course hook keeps its index; target() never reaches for one: you catch it by touching it (strand()).
      else if (it.t === 'tv') { if (cc.tvn < VINE_SLOTS) { cc.tvIdx.push(cc.hooks.length); cc.hooks.push({ x: it.x, y: it.y - VINE_LEN, a: 0, tv: 1, tvi: cc.tvn, tip: it.y, vid: String(it.id || '') }); cc.tvn++; } } // y = the knot you swing from, tip = the end you catch
    }
    // what a vine can catch on
    for (const k of cc.knots) cc.wraps.push([k.x, k.y]); // only knots: a friendly pivot you can read at a glance
    // Sort spatial hazard/bounce arrays by x only if out of order (zero sort overhead on already-ordered courses!)
    const sortIfNeeded = arr => {
      for (let i = 1, n = arr.length; i < n; i++) {
        if (arr[i].x < arr[i - 1].x) { arr.sort((a, b) => a.x - b.x); return; }
      }
    };
    sortIfNeeded(cc.pillars); sortIfNeeded(cc.hangs); sortIfNeeded(cc.balls); sortIfNeeded(cc.mush);
    // Secondary x-sorted index for hooks (preserves original cc.hooks index order for s.hook/lastHook/nemesis!)
    const hLen = cc.hooks.length;
    const hIdx = new Int16Array(hLen), hX = new Float64Array(hLen);
    let hSorted = true, prevHx = -1e9;
    for (let i = 0; i < hLen; i++) {
      const hx = cc.hooks[i].x;
      hIdx[i] = i; hX[i] = hx;
      if (hx < prevHx) hSorted = false;
      prevHx = hx;
    }
    if (!hSorted) {
      // Insertion sort (tiny N <= 40, zero comparator callback overhead!)
      for (let i = 1; i < hLen; i++) {
        const ki = hIdx[i], kx = hX[i];
        let j = i - 1;
        while (j >= 0 && (hX[j] > kx || (hX[j] === kx && hIdx[j] > ki))) { hIdx[j + 1] = hIdx[j]; hX[j + 1] = hX[j]; j--; }
        hIdx[j + 1] = ki; hX[j + 1] = kx;
      }
    }
    cc.hookByX = hIdx; cc.hookX = hX;
    cc.allLeavesMask = cc.leaves.length < 31 ? ((1 << cc.leaves.length) - 1) : -1;
    cc.allAcornsMask = cc.acorns.length < 31 ? ((1 << cc.acorns.length) - 1) : -1;
    return cc;
  }
  // which relay segment (0-based) contains world position x
  function segOf(c, x) {
    if (!c || !c.relay || !c.relay.segs || !c.relay.segs.length) return -1;
    const sg = c.relay.segs;
    let idx = 0;
    for (let i = 1; i < sg.length; i++) if (x >= sg[i].x0) idx = i;
    return idx;
  }
  // bob pegs: smooth up-down on a 2.4 s cycle (smoothstep of a triangle wave: no trig, so it's deterministic)
  const BOBP = 2.4;
  function bobOff(t, a) { if (!a) return 0; let ph = t / BOBP; ph -= Math.floor(ph); const u = ph < 0.5 ? ph * 2 : 2 - ph * 2, sm = u * u * (3 - 2 * u); return (sm * 2 - 1) * a; }
  function hookPos(h, t) { return h.a ? [h.x, h.y + bobOff(t, h.a)] : [h.x, h.y]; }
  function hookPosY(h, t) { return h.a ? h.y + bobOff(t, h.a) : h.y; }

  function newState(s0) {
    const s = { x: START.x, y: START.y, vx: 0, vy: 0, hook: -1, lastHook: -1, skipX: -1e9, nSkip: 0, chain: 0, len: 0, len0: 0, hookT: 0, lock: false, wraps: null, whipped: null, airHold: 0, curl: false, nHooks: 0, nBounce: 0, nWhip: 0, snap: 0, flow: 0, grade: -1, perfects: 0, fork: 0, started: false, dead: false, done: false, t: 0, tick: 0, rot: 0, boost: 0, leaves: 0, acorns: 0, deathBy: null, tvg: null };
    if (s0) {
      s.started = true;
      s.x = s0.x; s.y = s0.y; s.vx = s0.vx; s.vy = s0.vy;
      s.flow = s0.flow || 0; s.boost = s0.boost || 0; s.lock = !!s0.lock;
    }
    return s;
  }
  function clone(s) { return { ...s }; }
  // nearest hook in range, preferring hooks ahead of the player (binary-searched x-window -> O(log N + k), bit-identical tie-breaking)
  function target(cc, s) {
    let best = -1, bd = 1e9;
    const hooks = cc.hooks, hIdx = cc.hookByX, hX = cc.hookX, len = hooks.length;
    const sx = s.x, sy = s.y, svx = s.vx, svy = s.vy, snap = s.snap, st = s.t;
    const xLo = sx - REACH_A, xHi = sx + REACH_A;
    // Lower bound: first hook with x >= xLo
    let lo = 0, hi = len;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (hX[mid] < xLo) lo = mid + 1; else hi = mid; }
    for (let j = lo; j < len; j++) {
      const hx = hX[j];
      if (hx > xHi) break;
      const i = hIdx[j], hk = hooks[i];
      if (hk.tv || (hk.tw != null && (snap & (1 << hk.tw)))) continue;
      const dx = hx - sx;
      const py = hk.a ? hk.y + bobOff(st, hk.a) : hk.y, dy = py - sy, d2 = dx * dx + dy * dy;
      // a little magnetism toward pegs you're flying at
      const r2 = dx * svx + dy * svy > 0 ? REACH_A2 : RANGE2;
      if (d2 > r2) continue;
      const score = Math.sqrt(d2) + (hx < sx - 40 ? 400 : 0);
      if (score < bd || (score === bd && i < best)) { bd = score; best = i; }
    }
    return best;
  }
  // the Thread Vine whose tuft you're falling through, -1 if none (nearest to the strand wins)
  function strand(cc, s) {
    let best = -1, bd = 1e9;
    const tvIdx = cc.tvIdx, hooks = cc.hooks, used = s.tvUsed || 0, sx = s.x, sy = s.y;
    for (let j = 0, len = tvIdx.length; j < len; j++) {
      const i = tvIdx[j], hk = hooks[i];
      if (used & (1 << hk.tvi)) continue;
      const dx = sx - hk.x; if (dx > VINE_HALF || dx < -VINE_HALF || sy < hk.tip - VINE_UP || sy > hk.tip + VINE_DOWN) continue;
      const d = dx < 0 ? -dx : dx; if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  // one fixed step. returns an event string or null ('hook','release','bounce','boost','acorn','thorns','finish')
  // release grade from the direction of travel (no trig: compare slopes). 2 perfect (10-35 deg), 1 good (-5-50), 0 sloppy
  function grade(vx, vy) { if (vx <= 0) return 0; const r = -vy / vx; if (r >= 0.176 && r <= 0.700) return 2; if (r >= -0.087 && r <= 1.19) return 1; return 0; }
  function step(cc, s, hold) {
    if (s.dead || s.done) return null;
    let ev = null;
    if (!s.started) { if (!hold) return null; s.started = true; s.vx = 260; s.vy = -120; }
    if (!hold) s.lock = false;
    if (hold && s.tvHang) s.tvHang = false; // pressing takes a vine that caught you in hand: let go to leave it, as usual
    // a Thread Vine catches you when you fall into its tuft, held or not (once per vine per run); course pods need a hold
    const sv = cc.tvn && s.hook < 0 && s.vy >= VINE_VYMIN ? strand(cc, s) : -1; // even right after a twig snaps under you
    if (sv >= 0 || (hold && s.hook < 0 && !s.lock)) {
      const t = sv >= 0 ? sv : target(cc, s);
      if (t >= 0) {
        const hk0 = cc.hooks[t], px = hk0.x, py = hookPosY(hk0, s.t);
        s.hook = t; s.lastHook = t; s.chain = 0; s.len = s.len0 = Math.sqrt(sq(px - s.x) + sq(py - s.y));
        if (sv >= 0) {
          s.len = s.len0 = Math.min(s.len, FLOOR - R - VINE_FLOORGAP - py); // a vine never swings you into the floor
          const ddx = s.x - px, ddy = s.y - py, dd = Math.sqrt(ddx * ddx + ddy * ddy) || 1, sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy), w = sp > VINE_SLING ? sp : VINE_SLING;
          s.vx = ddy / dd * w; s.vy = -ddx / dd * w; if (s.vx < 0) { s.vx = -s.vx; s.vy = -s.vy; } // and it slings you back up to the canopy: forward along the swing
          s.tvHang = !hold; s.tvUsed = (s.tvUsed || 0) | (1 << hk0.tvi);
        }
        s.hookT = 0; s.wraps = null; s.whipped = null; s.curl = false; s.airHold = 0; s.nHooks++; ev = 'hook';
        if (hk0.tv) s.tvg = s.tvg ? s.tvg.concat([hk0.vid]) : [hk0.vid];
      }
    }
    if (!hold && s.hook >= 0 && !s.tvHang) {
      // a Thread Vine is a rescue, not a launcher: leaving one is never graded (no x1.10, no +flow, no Perfect)
      const tvRel = !!cc.hooks[s.hook].tv;
      s.hook = -1; s.wraps = null; const gr = tvRel ? 1 : grade(s.vx, s.vy), m = tvRel ? 1 : gr === 2 ? 1.10 : gr === 1 ? 1.05 : 1.02; s.grade = gr;
      s.vx *= m; s.vy *= m;
      if (tvRel) { } else if (gr === 2) { s.flow = Math.min(FLOWMAX, s.flow + 1); s.perfects++; } else if (gr === 0) s.flow = 0;
      ev = 'release';
    }
    // curl: holding in the air with nothing to grab (after a short grace so an early press still just grabs)
    if (s.hook < 0 && hold && !s.lock) { s.airHold += DT; s.curl = s.curl || (s.airHold > CURL_DELAY && s.vy > -120); } else { s.airHold = 0; s.curl = false; }
    const ox = s.x, oy = s.y;
    s.vy += (s.curl ? G * CURLG : G) * DT;
    s.x += s.vx * DT; s.y += s.vy * DT;
    if (s.hook >= 0) {
      const hk = cc.hooks[s.hook]; s.hookT += DT;
      if (hk.tw != null && s.hookT >= TWIG_T) { s.hook = -1; s.wraps = null; s.snap |= 1 << hk.tw; s.lock = true; s.flow = 0; ev = 'snap'; }
      else {
        const hx = hk.x, hy = hookPosY(hk, s.t);
        // wrap / unwrap. W = list of corner pivots, each [x, y, dir, segLen]
        let W = s.wraps, px = W ? W[W.length - 1][0] : hx, py = W ? W[W.length - 1][1] : hy, unw = false;
        if (W) { // unwrap when the vine swings back past straight around the last corner
          const c = W[W.length - 1], qx = W.length > 1 ? W[W.length - 2][0] : hx, qy = W.length > 1 ? W[W.length - 2][1] : hy;
          const cr = (c[0] - qx) * (s.y - c[1]) - (c[1] - qy) * (s.x - c[0]);
          if (cr * c[2] < 0) { unw = true; s.len += c[3]; W = W.length > 1 ? W.slice(0, -1) : null; s.wraps = W; px = W ? W[W.length - 1][0] : hx; py = W ? W[W.length - 1][1] : hy; ev = ev || 'unwrap'; }
        }
        if (!unw && cc.wraps.length && (!W || W.length < 4)) { // did the (taut) vine sweep across a knot this tick?
          const ax = ox - px, ay = oy - py, bx = s.x - px, by = s.y - py, sw = ax * by - ay * bx, nb = bx * bx + by * by;
          if (sw !== 0 && nb > (s.len - 6) * (s.len - 6)) {
            let best = -1, bf = 2;
            for (let i = 0; i < cc.wraps.length; i++) {
              const cx = cc.wraps[i][0] - px, cy = cc.wraps[i][1] - py, d2 = cx * cx + cy * cy;
              if (d2 < 9 || d2 >= nb || d2 >= ax * ax + ay * ay) continue; // the knot has to be on the vine, between pivot and you
              // C = a*A + b*B with a, b > 0 means C lies in the wedge the vine swept (A = old vine, B = new vine)
              const b = (ax * cy - ay * cx) / sw, a = (cx * by - cy * bx) / sw;
              if (a > 0 && b > 0) { const f = b / (a + b); if (f < bf) { bf = f; best = i; } }
            }
            if (best >= 0) {
              const C = cc.wraps[best], seg = Math.sqrt(sq(C[0] - px) + sq(C[1] - py)), r0 = s.len;
              if (r0 - seg > 18) {
                s.len = r0 - seg; W = (W || []).concat([[C[0], C[1], sw > 0 ? 1 : -1, seg]]); s.wraps = W; px = C[0]; py = C[1];
                // the whip: a shorter radius flings you round the knot. Once per knot per hold, so wrapping back and forth farms nothing
                if (!(s.whipped && s.whipped.indexOf(best) >= 0)) {
                  const k = Math.min(WHIPMAX, 1 + WHIP * (1 - s.len / r0)); s.vx *= k; s.vy *= k; s.whipped = (s.whipped || []).concat([best]);
                  s.flow = Math.min(FLOWMAX, s.flow + 1); s.nWhip++; ev = 'whip';
                } else ev = 'wrap';
              }
            }
          }
        }
        const dx = s.x - px, dy = s.y - py, d = Math.sqrt(dx * dx + dy * dy) || 1, L0 = s.len;
        if (s.hookT > REEL_DELAY && s.len > MINROPE && d >= s.len - 2) s.len = Math.max(MINROPE, s.len - REEL * DT);
        if (d > s.len) {
          // the catch is elastic for the first few hundredths of a second, then the vine goes rigid:
          // no single-tick kink in your path when you grab while flying away from the pod
          const f = s.hookT >= CATCH ? 1 : s.hookT / CATCH, kp = 0.35 + 0.65 * f, kv = 0.4 + 0.6 * f;
          const nx = dx / d, ny = dy / d, dd = s.len + (d - s.len) * (1 - kp); s.x = px + nx * dd; s.y = py + ny * dd;
          const vr = s.vx * nx + s.vy * ny; if (vr > 0) { s.vx -= vr * kv * nx; s.vy -= vr * kv * ny; }
          // reeling in on a taut vine conserves angular momentum: v * r stays constant, so you speed up
          if (s.len < L0 && d >= L0 - 1) { const k = L0 / s.len; s.vx *= k; s.vy *= k; }
        }
      }
    }
    // gust leaves: a shove forward along your heading (each leaf once per run)
    const leaves = cc.leaves;
    if (leaves.length && s.leaves !== cc.allLeavesMask) {
      for (let i = 0, len = leaves.length; i < len; i++) {
        if (s.leaves & (1 << i)) continue; const L = leaves[i];
        const ldx = s.x - L.x, ldy = s.y - L.y;
        if (ldx * ldx + ldy * ldy < LEAF_R2) {
          s.leaves |= 1 << i; const sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1, want = Math.max(sp * 1.35, 1150);
          s.vx = s.vx / sp * want; s.vy = s.vy / sp * want; if (s.vx < 300) s.vx = 300; s.boost = 0.7; ev = 'boost';
        }
      }
    }
    if (s.boost > 0) s.boost -= DT;
    const cap = s.boost > 0 ? VBOOST + s.flow * FLOWV : VMAX + s.flow * FLOWV;
    const sp2 = s.vx * s.vx + s.vy * s.vy;
    if (sp2 > cap * cap * 0.999999) { const sp = Math.sqrt(sp2); if (sp > cap) { const k = cap / sp; s.vx *= k; s.vy *= k; } }
    s.rot += s.vx * DT / R;
    // sky skip: a pod you just flew past (binary-searched x-window -> checks 0-1 hooks per airborne tick!)
    if (s.hook < 0 && !s.lock && s.x > ox) {
      let sx = s.skipX;
      const hooks = cc.hooks, hIdx = cc.hookByX, hX = cc.hookX, hLen = hooks.length;
      const lastHk = s.lastHook, snap = s.snap, curX = s.x, curY = s.y, curT = s.t;
      const minX = ox > sx ? ox : sx;
      let lo = 0, hi = hLen;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (hX[mid] <= minX) lo = mid + 1; else hi = mid; }
      for (let j = lo; j < hLen; j++) {
        const hx = hX[j];
        if (hx > curX) break;
        const i = hIdx[j], hk = hooks[i];
        if (hk.tv || i === lastHk || (hk.tw != null && (snap & (1 << hk.tw)))) continue;
        const hy = hk.a ? hk.y + bobOff(curT, hk.a) : hk.y;
        const dhy = hy - curY;
        if (dhy * dhy > RANGE2) continue;
        s.nSkip++; s.chain++; if (hx > sx) sx = hx; if (!ev) ev = 'skip';
      }
      s.skipX = sx;
    }
    const curX = s.x, curY = s.y;
    const acorns = cc.acorns;
    if (acorns.length && s.acorns !== cc.allAcornsMask) {
      for (let i = 0, len = acorns.length; i < len; i++) {
        if (s.acorns & (1 << i)) continue; const A = acorns[i];
        const adx = curX - A.x, ady = curY - A.y;
        if (adx * adx + ady * ady < ACORN_R2) { s.acorns |= 1 << i; s.vx *= ACORN_SURGE; s.vy *= ACORN_SURGE; s.boost = Math.max(s.boost, 0.25); s.flow = Math.min(FLOWMAX, s.flow + 1); ev = 'acorn'; }
      }
    }
    const mush = cc.mush;
    if (mush.length && curY > FLOOR - 40 && s.vy > 0) {
      const mHi = curX + MUSH, mLo = curX - MUSH;
      for (let i = 0, len = mush.length; i < len; i++) { const mx = mush[i].x; if (mx >= mHi) break; if (mx > mLo) { s.vy = s.curl ? -1560 : -1250; s.y = FLOOR - 41; s.nBounce++; ev = s.curl ? 'superbounce' : 'bounce'; } }
    }
    const curY2 = s.y, xHiR = curX + R, xLoR = curX - R;
    const pillars = cc.pillars;
    if (pillars.length) {
      const yBot = curY2 + R - 4;
      for (let i = 0, len = pillars.length; i < len; i++) { const p = pillars[i]; if (p.x >= xHiR) break; if (xLoR < p.x + PW && yBot > p.y) { s.dead = true; s.deathBy = 'pillar'; return 'thorns'; } }
    }
    const hangs = cc.hangs;
    if (hangs.length) {
      const yTop = curY2 - R + 4;
      for (let i = 0, len = hangs.length; i < len; i++) { const p = hangs[i]; if (p.x >= xHiR) break; if (xLoR < p.x + PW && yTop < p.y) { s.dead = true; s.deathBy = 'hang'; return 'thorns'; } }
    }
    const balls = cc.balls;
    if (balls.length) {
      const bHi = curX + BALL_R, bLo = curX - BALL_R;
      for (let i = 0, len = balls.length; i < len; i++) { const b = balls[i]; if (b.x >= bHi) break; if (b.x <= bLo) continue; const bdx = curX - b.x, bdy = curY2 - b.y; if (bdx * bdx + bdy * bdy < BALL_R2) { s.dead = true; s.deathBy = 'ball'; return 'thorns'; } }
    }
    if (s.y + R > FLOOR) { s.dead = true; s.deathBy = 'floor'; return 'thorns'; }
    if (s.y < CEIL) s.vy = Math.max(s.vy, 0);
    if (cc.fork && !s.fork && s.x >= cc.fork.x) s.fork = s.y < cc.fork.y ? 1 : 2;
    if (s.x > cc.len) { s.done = true; return 'finish'; }
    s.t += DT; s.tick++;
    return ev;
  }

  // ---------- plans: a run as decisions ----------
  // plan = [[r0,g0],[r1,g1],...]: after the i-th hook, hold r ticks then let go; then wait g ticks and press again
  // (the press turns into the next hook as soon as a peg is in range). The first press starts the run.
  // Any human run reduces to exactly this, because holding with no peg in reach changes nothing.
  function runPlan(cc, plan, opt) {
    opt = opt || {};
    const jit = opt.jitter || null, path = opt.path ? [] : null, s = newState();
    let i = 0, hold = true, since = 0, phase = 'press', r = 0, g = 0, hooks = 0;
    const maxT = opt.maxTicks || 120 * 70;
    const evs = opt.events ? [] : null, log = opt.log ? [] : null; let lastHold = false;
    for (let n = 0; n < maxT && !s.dead && !s.done; n++) {
      if (log && hold !== lastHold) { log.push(n); lastHold = hold; }
      const ev = step(cc, s, hold);
      if (ev && evs) evs.push([n, ev]);
      if (path && n % 4 === 0) path.push(Math.round(s.x), Math.round(s.y), s.hook);
      if (ev === 'hook') {
        hooks++; const d = plan[i] || [60, 0]; r = d[0]; g = d[1];
        if (jit) { r = Math.max(1, Math.round(r + jit())); g = Math.max(0, Math.round(g + jit() * 0.8)); }
        phase = 'hooked'; since = 0; continue;
      }
      since++;
      if (phase === 'hooked' && since >= r) { hold = false; phase = 'air'; since = 0; i++; if (i >= plan.length) phase = 'out'; }
      else if (phase === 'air' && since >= g) { hold = true; phase = 'press'; }
    }
    if (path) path.push(Math.round(s.x), Math.round(s.y), -1);
    return { done: s.done, dead: s.dead, t: s.t, x: s.x, y: s.y, acorns: s.acorns, fork: s.fork, deathBy: s.deathBy, path, hooks: path ? cc.hooks : hooks, evs, perfects: s.perfects, bounces: s.nBounce, whips: s.nWhip, skips: s.nSkip, log };
  }
  // replay a raw human input log (ticks where hold flipped). This is the canonical record of a human run:
  // the server re-simulates it to verify the time, and the same log draws the ghost.
  function runLog(cc, log, opt) {
    opt = opt || {}; const s = newState(opt.s0), path = opt.path ? [] : null; let hold = false, li = 0;
    for (let n = 0; n < (opt.maxTicks || 120 * 90) && !s.dead && !s.done; n++) {
      while (li < log.length && log[li] <= n) { hold = !hold; li++; }
      step(cc, s, hold);
      if (path && n % 4 === 0) path.push(Math.round(s.x), Math.round(s.y), s.hook);
    }
    if (path) path.push(Math.round(s.x), Math.round(s.y), -1);
    const out = { done: s.done, dead: s.dead, t: s.t, x: s.x, y: s.y, vx: s.vx, vy: s.vy, flow: s.flow, boost: s.boost, holdEnd: hold, impact: impactOf(s), acorns: s.acorns, fork: s.fork, deathBy: s.deathBy, path, perfects: s.perfects, hooks: s.nHooks, bounces: s.nBounce, whips: s.nWhip, skips: s.nSkip, lastHook: s.lastHook, tvg: s.tvg || [] };
    if (path) out.hooks = cc.hooks; // a path's hook indices belong to THIS course (with its vines): draw ghosts against these
    return out;
  }
  // convert a recorded human input log (ticks where hold flipped) into a plan
  function planFromLog(cc, log) {
    // log: array of ticks at which hold toggled, starting with a press at tick 0 (start)
    const s = newState(), plan = []; let hold = false, li = 0, hookTick = -1, relTick = -1, pressTick = 0, cur = null, open = false;
    for (let n = 0; n < 120 * 90 && !s.dead && !s.done; n++) {
      while (li < log.length && log[li] <= n) { hold = !hold; if (hold) pressTick = n; else if (cur && open) { cur[0] = Math.max(1, n - hookTick - 1); relTick = n; open = false; } li++; }
      const ev = step(cc, s, hold);
      if (ev === 'hook') { if (cur) { cur[1] = Math.max(0, pressTick - relTick); plan.push(cur); } cur = [1, 0]; hookTick = n; open = true; }
    }
    if (cur) { cur[1] = 0; plan.push(cur); }
    return plan;
  }

  // a run as a row of symbols for sharing: one square per swing by how clean the release was, plus bounces and whips.
  // Shows how you ran without giving the course away. Built from the verified input log, so it can't be dressed up.
  function runStrip(cc, log) {
    const s = newState(), out = []; let hold = false, li = 0;
    for (let n = 0; n < 120 * 90 && !s.dead && !s.done; n++) {
      while (li < log.length && log[li] <= n) { hold = !hold; li++; }
      const k0 = s.nSkip, ev = step(cc, s, hold);
      for (let k = k0; k < s.nSkip; k++) out.push('S');
      if (ev === 'release') out.push(s.grade === 2 ? 'P' : s.grade === 1 ? 'G' : 'O');
      else if (ev === 'bounce' || ev === 'superbounce') out.push('B');
      else if (ev === 'whip') out.push('W');
    }
    return out;
  }

  // ---------- planner: beam search over (hold r, wait g) per hook ----------
  const RS = []; for (let r = 4; r <= 168; r += 4) RS.push(r);
  const GS = [0, 3, 6, 10, 15, 21, 28, 36, 46, 58, 72, 90];
  function rollout(cc, s0, r, g, bestT) {
    const s = clone(s0); let hold = true, since = 0, phase = 'hooked';
    for (let n = 0; n < 1400; n++) {
      const ev = step(cc, s, hold);
      if (s.dead) return { kind: 'dead', s };
      if (s.done) return { kind: 'done', s };
      if (bestT && s.t > bestT) return { kind: 'dead', s };
      if (ev === 'hook' && phase === 'press') return { kind: 'hook', s };
      since++;
      if (phase === 'hooked' && since >= r) { hold = false; phase = 'air'; since = 0; }
      else if (phase === 'air' && since >= g) { hold = true; phase = 'press'; }
    }
    return { kind: 'dead', s };
  }
  function plan(c, opt) {
    opt = opt || {}; const cc = c.hooks ? c : compile(c), B = opt.beam || 4, deadline = opt.budget || 1e9, minR = opt.minR || 0, minG = opt.minG || 0, sw = opt.speedW == null ? 1 : opt.speedW, rw = opt.robW || 45;
    // first: hold from tick 0 until the first hook
    const s0 = newState(); let n = 0; while (n++ < 600) { const ev = step(cc, s0, true); if (ev === 'hook' || s0.dead) break; }
    if (s0.hook < 0) return null;
    let beam = [{ s: s0, plan: [] }], best = null, depth = 0, work = 0;
    while (beam.length && depth < 60) {
      depth++; const cand = new Map();
      for (const node of beam) {
        const grid = []; // grid[ri][gi] = result
        for (let ri = 0; ri < RS.length; ri++) {
          grid.push([]);
          for (let gi = 0; gi < GS.length; gi++) {
            if (RS[ri] < minR || GS[gi] < minG) { grid[ri].push({ kind: 'dead' }); continue; }
            const res = rollout(cc, node.s, RS[ri], GS[gi], best && best.t); work++;
            grid[ri].push(res);
          }
        }
        for (let ri = 0; ri < RS.length; ri++) for (let gi = 0; gi < GS.length; gi++) {
          const res = grid[ri][gi]; if (res.kind === 'dead') continue;
          const p = node.plan.concat([[RS[ri], GS[gi]]]);
          // robustness: neighbours (timing +-1 step) that also succeed the same way
          let rob = 0; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0]]) { const q = grid[ri + a] && grid[ri + a][gi + b]; if (q && q.kind === res.kind && (res.kind === 'done' || q.s.hook === res.s.hook)) rob++; }
          if (res.kind === 'done') { const sc = res.s.t * sw - rob * 0.06; if (rob >= (opt.minRob || 2) && (!best || sc < best.sc)) best = { t: res.s.t, sc, plan: p, rob }; continue; }
          const h = cc.hooks[res.s.hook]; if (h.x <= cc.hooks[node.s.hook].x + 20) continue; // must make progress
          const sc = h.x + res.s.vx * 0.12 - res.s.t * 60 * sw + rob * rw;
          const key = res.s.hook; const prev = cand.get(key); if (!prev || sc > prev.sc) cand.set(key, { s: res.s, plan: p, sc });
        }
        if (work > deadline) break;
      }
      beam = [...cand.values()].sort((a, b) => b.sc - a.sc).slice(0, B);
      if (best) beam = beam.filter(nd => nd.s.t < best.t - 0.3);
      if (work > deadline) break;
    }
    return best;
  }

  // ---------- simulated players ----------
  const A1 = ['fern', 'moss', 'hollow', 'thistle', 'clover', 'bramble', 'nettle', 'acorn', 'puddle', 'barley', 'sorrel', 'willow', 'pebble', 'mallow', 'juniper', 'tansy', 'bracken', 'hazel', 'rowan', 'sedge', 'burdock', 'quince', 'yarrow', 'birch'];
  const A2 = ['rake', 'mole', 'vole', 'wren', 'spade', 'finch', 'toad', 'trowel', 'badger', 'hare', 'gnome', 'beetle', 'otter', 'newt', 'stoat', 'moth', 'snail', 'shrew', 'robin', 'heron'];
  const HATS = ['none', 'sprig', 'acorn', 'daisy', 'beanie', 'shroom', 'crown', 'bow'];
  function name(r) { return A1[(r() * A1.length) | 0] + '_' + A2[(r() * A2.length) | 0] + (10 + ((r() * 89) | 0)); }
  function gauss(r) { return (r() + r() + r() + r() - 2) * 1.2247; }
  // one simulated redditor tries a course: jittered copies of a good run, getting steadier each try, until they finish or give up
  function simPlayer(cc, basePlan, seed, skill) {
    const r = rng(seed), patience = 2 + Math.floor(r() * 26 * (0.35 + skill));
    let tries = 0, best = null, bestTry = -1, falls = [];
    for (; tries < patience; tries++) {
      const sigma = (0.6 + (1 - skill) * 9) * Math.pow(0.95, tries);
      const tr = rng(seed * 31 + tries * 7 + 1);
      const res = runPlan(cc, basePlan, { jitter: () => gauss(tr) * sigma, maxTicks: 120 * 40 });
      if (res.done) { if (!best || res.t < best.t) { best = res; bestTry = tries; } if (r() < 0.55 + skill * 0.2) { tries++; break; } }
      else falls.push(Math.round(res.x));
    }
    return { seed, skill, tries, t: best ? best.t : null, acorns: best ? best.acorns : 0, fork: best ? best.fork : 0, bestTry, falls };
  }
  // replay the exact attempt a sim player made (for drawing their ghost)
  // (opt.log: also return the exact input log, so the run can be replayed like a human's and verified by the server)
  function simAttempt(cc, basePlan, sp, tryIdx, opt) {
    const sigma = (0.6 + (1 - sp.skill) * 9) * Math.pow(0.95, tryIdx);
    const tr = rng(sp.seed * 31 + tryIdx * 7 + 1);
    return runPlan(cc, basePlan, { jitter: () => gauss(tr) * sigma, path: true, maxTicks: 120 * 40, log: !!(opt && opt.log) });
  }
  // Thread folklore: the vine (compiled hook index) a run last held before it fell, -1 if it never grabbed one.
  // Same replay as runLog (which reports it as lastHook), so a fall position can't be spoofed.
  function lastVine(cc, log) { return runLog(cc, log).lastHook; }
  // a vine's public number: counted left to right as you meet them (1-based), stable for every player
  function vineNo(cc, hk) {
    const h = cc && cc.hooks && cc.hooks[hk]; if (!h) return 0;
    let n = 1; for (let i = 0; i < cc.hooks.length; i++) { const o = cc.hooks[i]; if (o.tv) continue; if (o.x < h.x || (o.x === h.x && i < hk)) n++; }
    return n;
  }
  // ---------- Thread Vines ----------
  // a course with community vines hung on it (vines: [{id, x, y}]). Same object back when there are none, so callers can cache.
  function withVines(c, vines) {
    if (!c || !Array.isArray(vines) || !vines.length) return c;
    const tv = vines.slice(0, VINE_SLOTS).filter(v => v && Number.isFinite(v.x) && Number.isFinite(v.y)).map(v => ({ t: 'tv', x: Math.round(v.x), y: Math.round(v.y), id: String(v.id || '') }));
    if (!tv.length) return c;
    return Object.assign({}, c, { items: c.items.filter(it => it.t !== 'tv').concat(tv) });
  }
  // the 3 stretches of a course, left to right: [{z, x0, x1}]. A fall in a stretch can become that stretch's vine.
  function vineZones(c) {
    const a = START.x + 380, b = Math.max(a + 600, (c && c.len ? c.len : 3000) - 220), w = (b - a) / VINE_SLOTS, out = [];
    for (let z = 0; z < VINE_SLOTS; z++) out.push({ z, x0: Math.round(a + w * z), x1: Math.round(a + w * (z + 1)) });
    return out;
  }
  function vineZoneOf(c, x) { const zs = vineZones(c); for (const zz of zs) if (x < zz.x1) return zz.z; return VINE_SLOTS - 1; }
  // Where a fall's vine hangs: a little before the spot you hit the ground (so it crosses the same arc), with its leafy catch
  // part low, in the band you only reach when you're falling. A spot is used only if (1) the catch part stays VINE_PAD clear
  // of the Gold line (and the Gold replay is byte-identical with the vine hung), and (2) it really saves people: of a fan of
  // canned falls through it, most grab it and swing on safely (no thorns, no floor). If no spot in the stretch works: null.
  function goldPath(C0, log) {
    if (C0._gp && C0._gpLog === log) return C0._gp;
    const s = newState(), pts = []; let hold = false, li = 0;
    for (let n = 0; n < 120 * 90 && !s.dead && !s.done; n++) { while (li < log.length && log[li] <= n) { hold = !hold; li++; } step(C0, s, hold); pts.push(s.x, s.y); }
    C0._gp = pts; C0._gpLog = log; return pts;
  }
  function clearOf(pts, x, y) { // does a path stay VINE_PAD clear of the tuft box around (x, y)?
    const x0 = x - VINE_HALF - VINE_PAD, x1 = x + VINE_HALF + VINE_PAD, y0 = y - VINE_UP - VINE_PAD, y1 = y + VINE_DOWN + VINE_PAD;
    for (let i = 0; i < pts.length; i += 2) if (pts[i] > x0 && pts[i] < x1 && pts[i + 1] > y0 && pts[i + 1] < y1) return false;
    return true;
  }
  // canned falls through a vine at (x, y): drop in from behind at a few speeds, hands off; once caught take it in hand, let go on the way up,
  // then grab the next pod. Returns how many of them end up safe (still alive, moving on) a second and a half later.
  function vineSaves(CV, x, y) {
    let ok = 0;
    for (const [dx, vx, vy] of [[-150, 300, 520], [-110, 460, 700], [-60, 260, 860], [-170, 560, 420], [-30, 380, 620]]) {
      const s = newState({ x: x + dx, y: y - VINE_UP - 40, vx, vy }); let caught = false, rel = -1, n = 0;
      for (; n < 240 && !s.dead && !s.done; n++) {
        const hold = !caught ? false : rel < 0 ? true : n > rel + 14; // falling hands-off, take it in hand, let go rising, grab on
        step(CV, s, hold);
        if (s.hook >= 0 && CV.hooks[s.hook].tv) caught = true;
        if (caught && rel < 0 && s.hook >= 0 && s.hookT > 0.3 && s.vy < -120 && s.vx > 0) { step(CV, s, false); rel = ++n; }
        if (!caught && n > 30) break;
      }
      if (caught && !s.dead && s.x > x + 150) ok++;
    }
    return ok;
  }
  function placeVine(c, fallX, cc0, why) { // why: optional {reason: count} tally of rejected spots (tests/tuning)
    const no = k => { if (why) why[k] = (why[k] || 0) + 1; };
    if (!c) return null;
    const C0 = cc0 || cachedCompile(c), zs = vineZones(c), z = vineZoneOf(c, fallX), Z = zs[z];
    const hasGold = Array.isArray(c.builderLog) && c.builderLog.length, gp = hasGold ? goldPath(C0, c.builderLog) : null;
    const base = hasGold ? runLog(C0, c.builderLog) : null;
    const clamp = x => Math.max(Z.x0 + 40, Math.min(Z.x1 - 40, x));
    const xs = [clamp(fallX - 60), clamp(fallX - 150), clamp(fallX + 20), clamp(fallX - 240)];
    // fallback of the fallback: anywhere in the stretch, nearest to the fall first
    for (let x = Z.x0 + 60; x < Z.x1 - 40; x += 70) xs.push(x);
    const pri = xs.map((x, i) => [i < 4 ? i - 1e6 : Math.abs(x - fallX), x]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const ys = [660, 652, 644, 636];
    // the tuft never overlaps thorns or sits where people curl-dive onto a mushroom; whether a catch then swings you clear of
    // the thorns around it is vineSaves' job
    const thorny = (x, y) => C0.pillars.some(p => x + VINE_HALF > p.x - 16 && x - VINE_HALF < p.x + PW + 16 && y + VINE_DOWN > p.y - 30) || C0.balls.some(b => Math.abs(b.x - x) < VINE_HALF + BALL + 30 && b.y + BALL > y - VINE_UP - 40) || C0.mush.some(m => x > m.x - VINE_HALF - 150 && x < m.x + VINE_HALF + 150) || C0.hangs.some(p => x > p.x - 60 && x < p.x + PW + 60); // the strand never runs through hanging thorns
    const seen = new Set();
    let fall = null;
    for (const x0 of pri) {
      const x = Math.round(x0); if (seen.has(x)) continue; seen.add(x);
      for (const y of ys) {
        if (thorny(x, y)) { no('thorns'); continue; }
        if (gp && !clearOf(gp, x, y)) { no('gold'); continue; }
        const CV = compile(withVines(c, [{ id: 'probe', x, y }]));
        if (base && base.done) { const r = runLog(CV, c.builderLog); if (!r.done || r.tvg.length || Math.round(r.t * 1000) !== Math.round(base.t * 1000)) { no('replay'); continue; } }
        const sv = vineSaves(CV, x, y); if (sv < 3) no('saves' + sv);
        if (sv >= 3) return { x, y, z };
        if (sv >= 1 && !fall) fall = { x, y, z };
      }
    }
    return fall;
  }
  // which vines a replayed run actually swung on (so its ghost can be redrawn later from just those)
  function vinesUsed(r, vines) { const ids = new Set((r && r.tvg) || []); return (vines || []).filter(v => ids.has(String(v.id))).map(v => ({ id: String(v.id), x: v.x, y: v.y })); }
  function bits(n) { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }

  // ---------- run-screen helpers (pure, so they're unit-tested alongside the physics) ----------
  // run clock (s.t) at which a recorded path first reached x, interpolated between samples. Sample j is taken after
  // tick 4j, when the clock reads (4j + 1) * DT
  function pathTimeAt(path, x) {
    for (let i = 3; i < path.length; i += 3) if (path[i] >= x) { const x0 = path[i - 3], f = path[i] > x0 ? (x - x0) / (path[i] - x0) : 1; return (i / 3 - 1 + Math.max(0, Math.min(1, f))) * 4 * DT + DT; }
    return null;
  }
  // near miss: the first stake (in priority order) a finish missed by at most lim seconds, compared in centiseconds like medals.
  // stake = { k, t: the time to beat, mine: your time, tie: true if a tie still counts as a miss }
  function nearMiss(stakes, lim) {
    const L = Math.round((lim == null ? 0.35 : lim) * 100);
    for (const o of stakes) {
      if (!o || o.t == null || o.mine == null) continue;
      const d = Math.round(o.mine * 100) - Math.round(o.t * 100);
      if (d >= (o.tie ? 0 : 1) && d <= L) return { k: o.k, d: d / 100, who: o.who || null };
    }
    return null;
  }

  // ---------- THE DIVE: deterministic multi-post breach helpers (pure + - * / sqrt) ----------
  // Shatter the right Reddit-post wall of Today's course to carry your momentum into Yesterday's course (up to 4 layers = Bedrock).
  const DIVE_SHIFT = 620, DIVE_MAX_LAYERS = 4;
  function impactOf(s) {
    if (!s) return 0;
    return Math.round(Math.sqrt(s.vx * s.vx + s.vy * s.vy) + (s.flow || 0) * 60);
  }
  // WeakMap caches keyed by course object (never mutates course, auto-GCs, speeds up wallThreshold & verifyDive by 3x!)
  const WV_CACHE = new WeakMap();
  const RAW_CC_CACHE = new WeakMap();
  const DIVE_CC_CACHE = new WeakMap();
  function cachedCompile(c) {
    if (!c || typeof c !== 'object') return compile(c);
    const sig = (c.items ? c.items.length : 0) + ':' + c.len;
    let ent = RAW_CC_CACHE.get(c);
    if (!ent || ent.sig !== sig) { ent = { sig, cc: compile(c) }; RAW_CC_CACHE.set(c, ent); }
    return ent.cc;
  }
  function cachedDiveCompile(c) {
    if (!c || typeof c !== 'object') return compile(diveCourse(c));
    const sig = (c.items ? c.items.length : 0) + ':' + c.len;
    let ent = DIVE_CC_CACHE.get(c);
    if (!ent || ent.sig !== sig) { ent = { sig, cc: compile(diveCourse(c)) }; DIVE_CC_CACHE.set(c, ent); }
    return ent.cc;
  }
  function wallThreshold(c, cc) {
    if (cc && cc._wv) return cc._wv;
    if (c && typeof c === 'object') {
      const cached = WV_CACHE.get(c);
      if (cached !== undefined) { if (cc) cc._wv = cached; return cached; }
    }
    let wv = 1320;
    if (c && Array.isArray(c.builderLog) && c.builderLog.length) {
      const C0 = cc || cachedCompile(c), r = runLog(C0, c.builderLog);
      // Calibrated to 94% of each course's own Gold impact (no low cap): fast Flow runs shatter cleanly on Try #1,
      // while slower finishes crack the wall (1/2 -> 2/2 -> guaranteed breach on Try #3).
      if (r.done) wv = Math.max(760, Math.round(r.impact * 0.94));
    }
    if (c && typeof c === 'object') WV_CACHE.set(c, wv);
    if (cc) cc._wv = wv;
    return wv;
  }
  // Personal 3-strike cracks ONLY apply to Today's Layer 0 wall (anti-sandbagging: deeper walls always enforce Clean Breach!)
  function breachNeeded(baseWv, cracks, layerIdx) {
    if (layerIdx > 0 || !(cracks > 0)) return baseWv;
    if (cracks === 1) return Math.round(baseWv * 0.84);
    return 0; // cracks >= 2: any verified finish shatters Layer 0!
  }
  function deriveCarry(s, holdEnd) {
    const sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
    const y = Math.max(260, Math.min(480, Math.round(s.y)));
    const vx = Math.max(980, Math.min(VMAX, Math.round(Math.max(s.vx, sp * 0.88))));
    const vy = Math.max(-460, Math.min(200, Math.round(s.vy * 0.5)));
    const flow = Math.max(0, Math.min(FLOWMAX, s.flow || 0));
    const boost = Math.max(s.boost || 0, 0.25);
    return { x: 70, y, vx, vy, flow, boost, lock: !!holdEnd };
  }
  // Prepend a 620px safe Breach Entry Corridor (2 catch pods + 2 safety bounce mushrooms) and shift all course geometry cleanly.
  function diveCourse(c) {
    const shift = DIVE_SHIFT;
    const entry = [
      { t: 'peg', x: 280, y: 210 },
      { t: 'peg', x: 520, y: 220 },
      { t: 'mush', x: 350 },
      { t: 'mush', x: 640 },
    ];
    const shifted = (c.items || []).map(it => Object.assign({}, it, { x: it.x + shift }));
    return Object.assign({}, c, {
      len: c.len + shift,
      items: entry.concat(shifted),
      fork: c.fork ? Object.assign({}, c.fork, { x: c.fork.x + shift }) : null,
      relay: c.relay ? Object.assign({}, c.relay, { segs: (c.relay.segs || []).map(sg => Object.assign({}, sg, { x0: sg.x0 + shift })) }) : null,
      _diveLayer: true,
    });
  }
  // Shared deterministic chain verifier for client & server: derives every layer's s0 purely from the previous leg's replay!
  function verifyDive(courses, logs, cracks0) {
    if (!Array.isArray(courses) || !courses.length || !Array.isArray(logs) || !logs.length || logs.length > courses.length || logs.length > DIVE_MAX_LAYERS) {
      return { ok: false, error: 'bad dive legs' };
    }
    let s0 = null, totalT = 0, cleanCount = 0, depth = 0, bedrock = false, cracked = false;
    const legs = [];
    for (let i = 0; i < logs.length; i++) {
      const rawC = courses[i], C0 = i === 0 ? cachedCompile(rawC) : cachedDiveCompile(rawC);
      const baseWv = wallThreshold(rawC, i === 0 ? C0 : cachedCompile(rawC));
      const need = breachNeeded(baseWv, i === 0 ? (cracks0 || 0) : 0, i);
      const r = runLog(C0, logs[i], s0 ? { s0 } : undefined);
      totalT += r.t;
      const breached = r.done && (need === 0 || r.impact >= need);
      const isClean = r.done && r.impact >= baseWv && (i > 0 || !(cracks0 > 0));
      legs.push({ id: rawC.id, done: r.done, dead: r.dead, t: Math.round(r.t * 1000) / 1000, impact: r.impact, baseWv, need, breached, clean: isClean, y: Math.round(r.y), vx: Math.round(r.vx), flow: r.flow, acorns: r.acorns || 0, fork: r.fork || 0, tvg: r.tvg || [] });
      if (i < logs.length - 1) {
        if (!breached) {
          // Graceful truncation on crack-count desync: never throw away a verified Layer 0 clear or earlier breaches!
          if (i === 0 && r.done) cracked = true;
          break;
        }
        depth = i + 1;
        if (isClean) cleanCount++;
        s0 = deriveCarry(r, r.holdEnd);
      } else {
        if (r.done) {
          if (i === courses.length - 1) { depth = i + 1; bedrock = true; if (isClean) cleanCount++; }
          else if (breached) { depth = i + 1; if (isClean) cleanCount++; }
          else if (i === 0) { cracked = true; }
        }
      }
    }
    return { ok: true, depth, bedrock, cleanCount, totalT: Math.round(totalT * 1000) / 1000, cracked, legs };
  }

  const api = { WHIP, ACORN_SURGE, DT, G, RANGE, ASSIST, REEL, MINROPE, TWIG_T, FLOWMAX, FLOWV, grade, VMAX, FLOOR, CEIL, R, PW, BALL, LEAF, ACORN, MUSH, START, MINLEN, MAXLEN, MAXITEMS, RELAY_MAXLEN, RELAY_MAXITEMS, PIECES, HATS, BOBP,
    VINE_SLOTS, VINE_REACH, VINE_LEN, VINE_HALF, VINE_UP, VINE_DOWN, VINE_CAP, VINE_CAP_GOLD, VINE_GOLD, VINE_WITHER, VINE_TEXT, withVines, vineZones, vineZoneOf, placeVine, vinesUsed,
    DIVE_SHIFT, DIVE_MAX_LAYERS, impactOf, wallThreshold, breachNeeded, deriveCarry, diveCourse, verifyDive,
    rng, compile, segOf, hookPos, hookPosY, bobOff, newState, clone, target, step, runPlan, runLog, CURL_DELAY, KNOT, planFromLog, runStrip, lastVine, vineNo, plan, simPlayer, simAttempt, name, gauss, bits, A1, A2, pathTimeAt, nearMiss };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VS = api;
})(this);
