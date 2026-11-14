// Spin Rumble — deterministic top physics. Runs in the browser (window.SpinSim) and in Node (module.exports).
// Units: bowl radius = 1. y points down (screen space). Fixed timestep. No Math.random inside the sim.
(function (root) {
  const DT = 1 / 120;
  const MAX_AFTER_RELEASE = 30; // seconds
  let KNOCK = 2.6, RECOIL = 0.4;

  const TIPS = {
    sharp:  { name: 'Sharp',  drive: 0.10, damp: 0.75, decay: 0.025, bounce: 0.00, grip: 1.55 },
    flat:   { name: 'Flat',   drive: 1.10, damp: 1.30, decay: 0.040, bounce: 0.00, grip: 0.85 },
    ball:   { name: 'Ball',   drive: 0.50, damp: 1.00, decay: 0.031, bounce: 0.00, grip: 1.05 },
    rubber: { name: 'Rubber', drive: 0.75, damp: 2.10, decay: 0.044, bounce: 0.30, grip: 0.65 },
  };
  const RINGS = {
    attack:  { name: 'Attack',  mass: 1.00, hit: 1.75, recoil: 0.050, decayMult: 1.00, rad: 0.115 },
    defense: { name: 'Defense', mass: 1.65, hit: 0.75, recoil: 0.026, decayMult: 1.05, rad: 0.120 },
    stamina: { name: 'Stamina', mass: 0.74, hit: 0.70, recoil: 0.034, decayMult: 0.72, rad: 0.105 },
    wobble:  { name: 'Wobble',  mass: 1.10, hit: 0.00, recoil: 0.042, decayMult: 0.95, rad: 0.115 }, // hit depends on phase
  };
  const CORES = {
    rOuter:  { name: 'R · Outer',  dir: 1,  inertia: 1.15, driveMult: 0.80, agility: 0.8 },
    rCenter: { name: 'R · Center', dir: 1,  inertia: 1.02, driveMult: 1.25, agility: 1.4 },
    lOuter:  { name: 'L · Outer',  dir: -1, inertia: 1.15, driveMult: 0.80, agility: 0.8 },
    lCenter: { name: 'L · Center', dir: -1, inertia: 1.02, driveMult: 1.25, agility: 1.4 },
  };
  const TIP_KEYS = Object.keys(TIPS), RING_KEYS = Object.keys(RINGS), CORE_KEYS = Object.keys(CORES);

  // Three bowls = three "days".
  const BOWLS = [
    { id: 'classic', name: 'Day 1 · Classic', slope: 2.2, gaps: [[Math.PI * 0.5, 0.5], [Math.PI * 7 / 6, 0.5], [-Math.PI / 6, 0.5]],
      ridge: null, tilt: [0, 0], ice: null },
    { id: 'ridge', name: 'Day 2 · Ridgeback', slope: 1.8, gaps: [[0, 0.62], [Math.PI, 0.62]],
      ridge: { r: 0.55, w: 0.075, k: 3.2 }, tilt: [0, 0], ice: null },
    { id: 'tilt', name: 'Day 3 · Tilted Ice', slope: 1.55, gaps: [[0, 0.95]],
      ridge: null, tilt: [0.55, 0], ice: { x0: -2, x1: 0.05, damp: 0.30, drive: 0.35 } },
  ];

  function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
  function inGap(bowl, x, y) {
    const a = Math.atan2(y, x);
    for (const [c, w] of bowl.gaps) if (Math.abs(angDiff(a, c)) < w / 2) return true;
    return false;
  }

  function makeTop(build, x, y, vx, vy, w, seed) {
    const tip = TIPS[build.tip], ring = RINGS[build.ring], core = CORES[build.core];
    return { build, tip, ring, core, x, y, vx, vy, w, dir: core.dir, phase: seed * 1.7, seed,
      m: ring.mass * (core.inertia > 1 ? 1.08 : 1), rad: ring.rad, alive: true, out: false, released: true };
  }

  // Launch: angle in radians (screen space), power 0..1.15. Returns initial speed and spin.
  function launchParams(power) {
    const p = Math.max(0, Math.min(1.15, power));
    const speed = 0.35 + 2.1 * p;
    let w = 1 - 2.4 * (p - 0.85) * (p - 0.85);
    if (p > 0.95) w -= (p - 0.95) * 2.6; // over-pull: the rip slips
    w = Math.max(0.35, Math.min(1, w));
    return { speed, w };
  }

  function ringHit(top) {
    if (top.ring.hit > 0) return top.ring.hit;
    const s = Math.max(0, Math.sin(top.phase * 3));
    return 0.55 + 1.9 * s * s * s * s; // wobble: spikes when the lobe lines up
  }

  // Create a match. champion: {build, launch:{angle,power}}; challenger: {build, launch:{angle,power,releaseTick}}
  function createMatch(bowlIndex, champion, challenger) {
    const bowl = BOWLS[bowlIndex];
    const cl = launchParams(champion.launch.power);
    const ca = champion.launch.angle;
    const champ = makeTop(champion.build, 0, -0.86, Math.cos(ca) * cl.speed, Math.sin(ca) * cl.speed, cl.w, 1);
    const chal = makeTop(challenger.build, 0, 0.86, 0, 0, 0, 2);
    chal.released = false;
    return { bowl, tops: [champ, chal], tick: 0, releaseTick: challenger.launch.releaseTick | 0,
      chalLaunch: challenger.launch, done: false, winner: -1, how: '', tAfter: 0, events: [] };
  }

  function step(M, steer) { // steer: [sx, sy] for challenger (index 1), magnitude <= 1, or null
    if (M.done) return;
    const bowl = M.bowl;
    M.events.length = 0;
    const [A, B] = M.tops;
    if (!B.released && M.tick >= M.releaseTick) {
      const lp = launchParams(M.chalLaunch.power);
      const a = M.chalLaunch.angle;
      B.vx = Math.cos(a) * lp.speed; B.vy = Math.sin(a) * lp.speed; B.w = lp.w; B.released = true;
      M.events.push({ type: 'launch' });
    }
    const live = B.released;
    for (let i = 0; i < 2; i++) {
      const T = M.tops[i];
      if (!T.released || !T.alive) continue;
      let ax = 0, ay = 0;
      const r = Math.hypot(T.x, T.y) || 1e-6;
      const rx = T.x / r, ry = T.y / r;
      // bowl slope pulls inward
      ax -= bowl.slope * T.x; ay -= bowl.slope * T.y;
      // ridge hump
      if (bowl.ridge) {
        const d = r - bowl.ridge.r;
        if (Math.abs(d) < bowl.ridge.w) {
          const f = Math.sign(d) * bowl.ridge.k * (1 - Math.abs(d) / bowl.ridge.w);
          ax += rx * f; ay += ry * f;
        }
      }
      ax += bowl.tilt[0]; ay += bowl.tilt[1];
      let dampM = 1, driveM = 1;
      if (bowl.ice && T.x > bowl.ice.x0 && T.x < bowl.ice.x1) { dampM = bowl.ice.damp; driveM = bowl.ice.drive; }
      // tip drive: spinning tip grips the floor and orbits
      const drive = T.tip.drive * T.core.driveMult * driveM * T.w;
      ax += drive * T.dir * -ry; ay += drive * T.dir * rx;
      // floor friction
      ax -= T.tip.damp * dampM * T.vx; ay -= T.tip.damp * dampM * T.vy;
      // low-spin wobble (deterministic)
      if (T.w < 0.35) {
        const k = (0.35 - T.w) * 1.6, t = M.tick * DT;
        ax += k * Math.sin(t * 7.1 + T.seed * 3); ay += k * Math.cos(t * 5.3 + T.seed * 5);
      }
      // steering (challenger only, after release)
      if (i === 1 && steer && live) {
        const sm = Math.min(1, Math.hypot(steer[0], steer[1]));
        if (sm > 0.02) { const ag = 1.5 * T.core.agility; ax += ag * steer[0]; ay += ag * steer[1]; T.w -= 0.07 * sm * DT; }
      }
      T.vx += ax * DT; T.vy += ay * DT;
      T.x += T.vx * DT; T.y += T.vy * DT;
      T.phase += T.dir * (8 + 40 * T.w) * DT;
      // spin decay (champion idles without decay until the challenger is released)
      if (i === 1 || live) {
        const sp = Math.hypot(T.vx, T.vy);
        T.w -= DT * T.tip.decay * T.ring.decayMult / T.core.inertia * (1 + 0.25 * sp);
      }
      // wall / gaps
      const r2 = Math.hypot(T.x, T.y);
      if (r2 > 1 - T.rad) {
        if (live && inGap(bowl, T.x, T.y)) {
          if (r2 > 1 + T.rad * 0.3) { T.alive = false; T.out = true; M.events.push({ type: 'ringout', i }); }
        } else {
          const nx = T.x / r2, ny = T.y / r2;
          const vn = T.vx * nx + T.vy * ny;
          if (vn > 0) {
            T.vx -= (1 + 0.55) * vn * nx; T.vy -= (1 + 0.55) * vn * ny;
            T.w -= 0.010 * vn / T.core.inertia;
            if (vn > 0.4) M.events.push({ type: 'wall', i, x: nx, y: ny, mag: vn });
          }
          T.x = nx * (1 - T.rad); T.y = ny * (1 - T.rad);
        }
      }
      if (T.alive && T.w <= 0.05) { T.alive = false; T.w = 0; M.events.push({ type: 'topple', i }); }
    }
    // collision
    if (live && A.alive && B.alive) {
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), minD = A.rad + B.rad;
      if (d < minD && d > 1e-6) {
        const nx = dx / d, ny = dy / d;
        const vrel = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
        const same = A.dir === B.dir;
        if (vrel < 0.05) {
          const e = 0.45 + A.tip.bounce + B.tip.bounce;
          const inv = 1 / A.m + 1 / B.m;
          const j = -(1 + e) * Math.min(vrel, 0) / inv;
          A.vx -= j / A.m * nx; A.vy -= j / A.m * ny; B.vx += j / B.m * nx; B.vy += j / B.m * ny;
          const f = same ? 1.25 : 0.85;
          const kA = ringHit(A) * A.w * KNOCK * f, kB = ringHit(B) * B.w * KNOCK * f;
          B.vx += nx * kA * B.tip.grip / B.m; B.vy += ny * kA * B.tip.grip / B.m; A.vx -= nx * kB * A.tip.grip / A.m; A.vy -= ny * kB * A.tip.grip / A.m;
          const impact = Math.abs(Math.min(vrel, 0)) + 0.5 * (kA + kB);
          A.w -= RECOIL * (A.ring.recoil * impact + (same ? 0 : 0.035 * impact)) / A.core.inertia;
          B.w -= RECOIL * (B.ring.recoil * impact + (same ? 0 : 0.035 * impact)) / B.core.inertia;
          M.events.push({ type: 'hit', x: A.x + nx * A.rad, y: A.y + ny * A.rad, mag: impact, same });
        } else if (!same) { // grinding contact drains both
          A.w -= 0.02 * DT * 60 / A.core.inertia * 0.1; B.w -= 0.02 * DT * 60 / B.core.inertia * 0.1;
        }
        const over = minD - d, inv = 1 / A.m + 1 / B.m;
        A.x -= nx * over * (1 / A.m) / inv; A.y -= ny * over * (1 / A.m) / inv;
        B.x += nx * over * (1 / B.m) / inv; B.y += ny * over * (1 / B.m) / inv;
      }
    }
    M.tick++;
    if (live) M.tAfter += DT;
    // outcome
    if (live) {
      if (!A.alive || !B.alive) {
        M.done = true;
        if (!A.alive && !B.alive) { M.winner = A.w >= B.w ? 0 : 1; M.how = 'double'; }
        else { M.winner = A.alive ? 0 : 1; const L = A.alive ? B : A; M.how = L.out ? 'ringout' : 'topple'; }
      } else if (M.tAfter >= MAX_AFTER_RELEASE) {
        M.done = true; M.winner = A.w >= B.w ? 0 : 1; M.how = 'outlast';
      }
    } else if (!A.alive) { // champion fell out while idling: shouldn't happen, but be safe
      M.done = true; M.winner = 1; M.how = 'forfeit';
    }
  }

  function run(bowlIndex, champion, challenger, steerFn) {
    const M = createMatch(bowlIndex, champion, challenger);
    while (!M.done) step(M, steerFn ? steerFn(M) : null);
    return { winner: M.winner, how: M.how, t: M.tAfter, w: [M.tops[0].w, M.tops[1].w] };
  }

  function allBuilds() {
    const out = [];
    for (const tip of TIP_KEYS) for (const ring of RING_KEYS) for (const core of CORE_KEYS) out.push({ tip, ring, core });
    return out;
  }
  function buildName(b) { return TIPS[b.tip].name + ' / ' + RINGS[b.ring].name + ' / ' + CORES[b.core].name; }

  // The hardcoded reigning champion (fake community data).
  const CHAMPION = {
    user: 'u/gearhead_mo', reign: 14,
    build: { tip: 'ball', ring: 'defense', core: 'lOuter' },
    launch: { angle: Math.PI / 2 + 0.35, power: 0.86 },
  };

  root.SpinSim = { DT, TIPS, RINGS, CORES, TIP_KEYS, RING_KEYS, CORE_KEYS, BOWLS, CHAMPION,
    createMatch, step, run, setKnock: (k, r) => { KNOCK = k; if (r != null) RECOIL = r; }, launchParams, allBuilds, buildName, inGap, ringHit };
})(typeof module !== 'undefined' ? module.exports : window);
