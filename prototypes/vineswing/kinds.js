// Course types for the generator. Each type is built around one skill, so courses play differently, not just
// look different. Every builder takes a difficulty d in 0..1 and a seeded rng; gen.js checks each result with the
// planner and simulated players and files it under the difficulty tier it actually plays at.
(function (root) {
  'use strict';
  const KINDS = {
    bounce: { name: 'Bounce', blurb: 'Few pods. Mushroom chains and curls.' },
    whip: { name: 'Whip', blurb: 'Knot after knot. Read the wrap, ride the fling.' },
    twig: { name: 'Twigs', blurb: 'Snapping twigs. Never stop moving.' },
    canopy: { name: 'Low canopy', blurb: 'Brambles overhead. Stay low and flat.' },
    rhythm: { name: 'Rhythm', blurb: 'Moving pods. Grab on the beat.' },
    leap: { name: 'Big leap', blurb: 'One huge gap. Nail the release.' },
    marathon: { name: 'Marathon', blurb: 'Long haul. Keep your nerve to the end.' },
    classic: { name: 'Mixed', blurb: 'A bit of everything.' },
  };
  // difficulty tiers, by the share of players who finish
  const TIERS = [
    { k: 'gentle', name: 'Gentle', min: 0.62, max: 1 },
    { k: 'steady', name: 'Steady', min: 0.42, max: 0.62 },
    { k: 'tricky', name: 'Tricky', min: 0.27, max: 0.42 },
    { k: 'tough', name: 'Tough', min: 0.16, max: 0.27 },
    { k: 'brutal', name: 'Brutal', min: 0, max: 0.16 },
  ];
  const tierOf = rate => TIERS.find(t => rate >= t.min) || TIERS[TIERS.length - 1];

  function builders(R) {
    const between = (a, b) => a + R() * (b - a), ri = (a, b) => Math.round(between(a, b)), pick = a => a[(R() * a.length) | 0];
    const clampY = v => Math.max(-180, Math.min(320, v));
    function start() {
      const items = []; const st = { items, x: 560, y: 250 };
      st.peg = (px, py, t, extra) => { const o = { t: t || 'peg', x: Math.round(px), y: Math.round(py) }; if (extra) Object.assign(o, extra); items.push(o); st.y = py; };
      st.put = (t, px, py) => items.push(py == null ? { t, x: Math.round(px) } : { t, x: Math.round(px), y: Math.round(py) });
      st.peg(290, 250); st.peg(560, ri(200, 250));
      return st;
    }
    const end = (st, extra) => ({ len: Math.round(st.x + ri(260, 320) + (extra || 0)), items: st.items });
    const B = {
      // mushrooms do the travelling; pods are rare and often high (only a curled bounce reaches them)
      bounce(d) {
        const st = start(), L = ri(3000, 4200);
        while (st.x < L - 400) {
          const k = pick(['mush', 'curl', 'double', 'double', 'curl']);
          if (k === 'mush') { st.x += ri(300, 360) + d * 40; st.put('mush', st.x); st.x += ri(260, 320) + d * 30; st.peg(st.x, ri(170, 240)); }
          else if (k === 'curl') { st.x += ri(320, 370) + d * 30; st.put('mush', st.x); st.x += ri(290, 330) + d * 40; st.peg(st.x, ri(10, 80) - d * 40); }
          else { st.x += ri(300, 350) + d * 30; st.put('mush', st.x); st.x += ri(240, 290) + d * 40; st.put('mush', st.x); st.x += ri(280, 330) + d * 30; st.peg(st.x, ri(60, 160) - d * 40); }
          if (d > 0.5 && R() < d - 0.3) st.put('ball', st.x - ri(150, 200), ri(430, 480));
        }
        return end(st);
      },
      // knots under pods: the next pod is only reachable by wrapping the knot and riding the whip
      whip(d) {
        const st = start(), L = ri(3200, 4400);
        while (st.x < L - 400) {
          st.put('knot', st.x + ri(0, 30), st.y + ri(140, 175));
          st.x += ri(290, 330) + d * 110; st.peg(st.x, clampY(st.y + ri(-50, 30)));
          if (R() < 0.35) { st.x += ri(240, 280); st.peg(st.x, clampY(st.y + ri(-40, 40))); }
          if (d > 0.45 && R() < d) st.put('pillar', st.x - ri(150, 190), ri(540, 600) - d * 40);
        }
        return end(st);
      },
      // twigs snap 0.55 s after you grab them: hang around and you fall
      twig(d) {
        const st = start(), L = ri(3000, 4200);
        while (st.x < L - 400) {
          const n = ri(2, 3 + Math.round(d * 2));
          for (let i = 0; i < n; i++) { st.x += ri(240, 275) + d * 25; st.peg(st.x, clampY(st.y + ri(-45, 45)), 'twig'); }
          st.x += ri(250, 280); st.peg(st.x, clampY(st.y + ri(-30, 30)));
          if (R() < 0.3 + d * 0.4) st.put('pillar', st.x - ri(120, 170), ri(520, 600));
        }
        return end(st);
      },
      // brambles hang from above and pillars rise below: thread low, flat windows
      canopy(d) {
        const st = start(), L = ri(3000, 4200);
        while (st.x < L - 400) {
          const hx = st.x + ri(110, 160);
          st.put('hang', hx, ri(160, 200) + d * 70);
          if (R() < 0.5 + d * 0.4) st.put('pillar', hx + ri(-20, 40), ri(580, 620) - d * 30);
          st.x += ri(265, 290) + d * 15; st.peg(st.x, ri(270, 310));
          if (R() < 0.3) { st.x += ri(250, 275); st.peg(st.x, ri(260, 300)); }
        }
        return end(st);
      },
      // pods that bob up and down: the swing works only if you grab at the right moment
      rhythm(d) {
        const st = start(), L = ri(3000, 4200);
        while (st.x < L - 400) {
          st.x += ri(250, 285) + d * 20; st.peg(st.x, clampY(st.y + ri(-30, 30)), 'bob', { a: ri(45, 60) + Math.round(d * 40) });
          if (R() < 0.3) { st.x += ri(240, 270); st.peg(st.x, clampY(st.y + ri(-40, 40))); }
          if (d > 0.4 && R() < d * 0.6) st.put('ball', st.x - ri(120, 150), ri(430, 480));
        }
        return end(st);
      },
      // a short run-up, one huge gap over a thorn pit, then home
      leap(d) {
        const st = start();
        for (let i = 0; i < 3; i++) { st.x += ri(250, 280); st.peg(st.x, clampY(st.y + ri(-40, 20))); }
        const gap = ri(560, 600) + d * 280;
        if (d < 0.3) st.put('leaf', st.x + gap * 0.45, ri(270, 320));
        st.put('pillar', st.x + gap * 0.35, ri(520, 580)); st.put('pillar', st.x + gap * 0.7, ri(520, 580));
        st.x += gap; st.peg(st.x, ri(150, 220));
        for (let i = 0; i < 2; i++) { st.x += ri(250, 280); st.peg(st.x, clampY(st.y + ri(-30, 30))); }
        return end(st);
      },
      // long and varied: 10+ seconds where one slip near the end costs you everything
      marathon(d) {
        const st = start(), L = ri(5600, 6300);
        while (st.x < L - 400) {
          const k = pick(['chain', 'climb', 'drop', 'knot', 'pillar', 'mush', 'hang', 'twig']);
          if (k === 'chain') { for (let i = 0; i < 2; i++) { st.x += ri(250, 290) + d * 20; st.peg(st.x, clampY(st.y + ri(-60, 60))); } }
          else if (k === 'climb') { for (let i = 0; i < 2; i++) { st.x += ri(230, 260); st.peg(st.x, clampY(st.y - ri(60, 90))); } }
          else if (k === 'drop') { for (let i = 0; i < 2; i++) { st.x += ri(250, 285); st.peg(st.x, clampY(st.y + ri(50, 80))); } }
          else if (k === 'knot') { st.put('knot', st.x + ri(0, 30), st.y + ri(140, 175)); st.x += ri(320, 370) + d * 40; st.peg(st.x, clampY(st.y + ri(-50, 20))); }
          else if (k === 'pillar') { st.put('pillar', st.x + ri(110, 160), ri(520, 600) - d * 40); st.x += ri(270, 300); st.peg(st.x, ri(190, 250)); }
          else if (k === 'mush') { st.x += ri(300, 360); st.put('mush', st.x); st.x += ri(260, 320); st.peg(st.x, ri(170, 240)); }
          else if (k === 'hang') { st.put('hang', st.x + ri(90, 150), ri(140, 190) + d * 40); st.x += ri(260, 290); st.peg(st.x, ri(260, 300)); }
          else { st.x += ri(250, 275); st.peg(st.x, clampY(st.y + ri(-30, 30)), 'twig'); st.x += ri(250, 275); st.peg(st.x, clampY(st.y + ri(-30, 30))); }
        }
        return end(st);
      },
    };
    return B;
  }
  const api = { KINDS, TIERS, tierOf, builders };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VK = api;
})(this);
