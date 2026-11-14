// Paper Plane Day — 2D side-view flight model. Deterministic; runs in browser (window.PlaneSim) and Node.
// Units: metres, seconds, radians. x to the right (towards the target), y up. Ground at y = 0.
(function (root) {
  const DT = 1 / 240;
  const G = 9.81;
  const ROOF = { x: 0, y: 8.5 };   // throw point (top of a rooftop)
  const TARGET_X = 32;             // the mailbox

  // Three slots, eight folds. Each fold nudges the aerodynamics.
  const NOSE = {
    sharp:    { name: 'Sharp nose',    cd0: 0.000, mass: 1.00, stab: 1.00 },
    blunt:    { name: 'Blunt nose',    cd0: 0.035, mass: 1.00, stab: 1.55 },
    weighted: { name: 'Weighted nose', cd0: 0.010, mass: 1.45, stab: 1.30 },
  };
  const WINGS = {
    dart:   { name: 'Dart wings',   cla: 2.4, area: 0.75, cd0: 0.050, stall: 0.30, soft: 0.6, k: 0.18 },
    glider: { name: 'Glider wings', cla: 4.4, area: 1.30, cd0: 0.068, stall: 0.25, soft: 2.2, k: 0.09 },
    delta:  { name: 'Delta wings',  cla: 3.3, area: 1.00, cd0: 0.060, stall: 0.42, soft: 0.9, k: 0.14 },
  };
  const FLAPS = {
    up:   { name: 'Flaps up',   trim: 0.13 },
    down: { name: 'Flaps down', trim: -0.035 },
  };
  const NOSE_KEYS = Object.keys(NOSE), WING_KEYS = Object.keys(WINGS), FLAP_KEYS = Object.keys(FLAPS);

  // Wind settings: wind(x, y, t) -> [wx, wy]
  const WINDS = [
    { id: 'calm', name: 'Calm', fn: (x, y, t) => [0.15 * Math.sin(t * 0.7 + x * 0.2), 0] },
    { id: 'head', name: 'Gusty headwind', fn: (x, y, t) => {
        const gust = 0.5 + 0.5 * Math.sin(t * 2.1 - x * 0.18) * Math.sin(t * 0.73 + 1.3);
        return [-(2.6 + 3.2 * gust) * Math.min(1, 0.35 + y / 8), 0.25 * Math.sin(t * 3 + x * 0.5)];
      } },
    { id: 'thermal', name: 'Tailwind + thermal', fn: (x, y, t) => {
        const col = Math.exp(-Math.pow((x - 17) / 3.2, 2));                 // rising column around x = 17 m
        const sink = -0.9 * Math.exp(-Math.pow((x - 27) / 4, 2));          // sinking air past it
        return [1.6 + 0.4 * Math.sin(t * 0.9), 3.4 * col * (0.8 + 0.2 * Math.sin(t * 1.7)) + sink];
      } },
  ];

  function plane(build) {
    const n = NOSE[build.nose], w = WINGS[build.wings], f = FLAPS[build.flaps];
    return {
      k: 0.62 * w.area / n.mass,            // 0.5 * rho * S / m, folded into one constant
      cla: w.cla, stall: w.stall, soft: w.soft, ki: w.k, cd0: w.cd0 + n.cd0,
      trim: f.trim, stab: 9.0 * n.stab, damp: 3.2 * n.stab,
    };
  }

  function CL(p, a) {
    const s = p.stall, aa = Math.abs(a);
    if (aa <= s) return p.cla * a;
    const drop = Math.max(0.25, 1 - (aa - s) * p.soft);       // glider wings stall hard, delta gently
    return Math.sign(a) * p.cla * s * drop;
  }

  // throw: { angle (rad, 0 = level, + = up), speed (m/s), t0 (seconds into the wind cycle) }
  function create(build, windIndex, thr) {
    const p = plane(build);
    return { p, wind: WINDS[windIndex], x: ROOF.x, y: ROOF.y, vx: Math.cos(thr.angle) * thr.speed, vy: Math.sin(thr.angle) * thr.speed,
      th: thr.angle, q: 0, t: thr.t0 || 0, age: 0, done: false, stalls: 0, stalled: false, maxY: ROOF.y, loops: 0, th0: thr.angle };
  }

  function step(S) {
    if (S.done) return;
    const p = S.p;
    const [wx, wy] = S.wind.fn(S.x, S.y, S.t);
    const ax0 = S.vx - wx, ay0 = S.vy - wy;
    const V = Math.hypot(ax0, ay0) || 1e-6;
    const gam = Math.atan2(ay0, ax0);
    let a = S.th - gam; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI;
    const cl = CL(p, a);
    const cd = p.cd0 + p.ki * cl * cl + 1.1 * Math.sin(a) * Math.sin(a);
    const q = p.k * V * V;
    // lift is perpendicular to the airflow, drag opposite to it
    let fx = q * (cl * -ay0 / V - cd * ax0 / V);
    let fy = q * (cl * ax0 / V - cd * ay0 / V) - G;
    S.vx += fx * DT; S.vy += fy * DT;
    // pitch: weathervane toward (trim) angle of attack, damped
    const qa = -p.stab * (V * V / 100) * (a - p.trim) - p.damp * (V / 10) * S.q;
    S.q += qa * DT * 10; S.th += S.q * DT;
    S.x += S.vx * DT; S.y += S.vy * DT; S.t += DT; S.age += DT;
    if (Math.abs(a) > p.stall) { if (!S.stalled) { S.stalls++; S.stalled = true; } } else S.stalled = false;
    if (S.y > S.maxY) S.maxY = S.y;
    if (Math.abs(S.th - S.th0) > Math.PI * 2 * (S.loops + 1)) S.loops++;
    if (S.y <= 0 || S.age > 25 || S.x < -6) { S.y = Math.max(0, S.y); S.done = true; }
  }

  function fly(build, windIndex, thr, keepPath) {
    const S = create(build, windIndex, thr); const path = [];
    let k = 0;
    while (!S.done) { step(S); if (keepPath && (k++ % 12 === 0)) path.push([S.x, S.y]); }
    return { x: S.x, miss: Math.abs(S.x - TARGET_X), time: S.age, maxY: S.maxY, stalls: S.stalls, loops: S.loops, path };
  }

  function allBuilds() {
    const out = []; for (const nose of NOSE_KEYS) for (const wings of WING_KEYS) for (const flaps of FLAP_KEYS) out.push({ nose, wings, flaps }); return out;
  }
  function buildName(b) { return NOSE[b.nose].name.split(' ')[0] + ' · ' + WINGS[b.wings].name.split(' ')[0] + ' · ' + FLAPS[b.flaps].name.replace('Flaps ', 'flaps '); }

  root.PlaneSim = { DT, ROOF, TARGET_X, NOSE, WINGS, FLAPS, NOSE_KEYS, WING_KEYS, FLAP_KEYS, WINDS, create, step, fly, allBuilds, buildName };
})(typeof module !== 'undefined' ? module.exports : window);
