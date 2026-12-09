// Vineswing renderer (v2): shared drawing for the run, the editor, previews and feed thumbnails.
// Every course has a sky (dawn / day / dusk / night) picked by its builder. Pods hang from the canopy on stems,
// the floor is a bramble hedge, and the hedgehog curls into a ball in the air and hangs by its paws on a vine.
(function (root) {
  'use strict';
  const V = root.VS, TOP = -70, VH = 830;
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const THEMES = {
    dawn: { name: 'Dawn', sky: ['#f6c9b4', '#fbe8d2', '#fdf3e3'], sun: '#fff4dc', sunGlow: '#ffe2c066', far: '#e8c4b8', mid: '#c9cfa2', near: '#a9c283', ground: '#56813f', groundDk: '#3f6a2f', thorn: '#7d3326', stem: '#6f8a4c', pod: '#8a5a36', podHi: '#b98a5c', mote: '#fff6e2', ink: '#3b2f25', canopy: ['#5d7f45', '#6f9450', '#88a95f'], night: false },
    day: { name: 'Day', sky: ['#bfe1ec', '#e2f1ea', '#f5f3e1'], sun: '#fffbe6', sunGlow: '#fff6c855', far: '#b3d4cc', mid: '#9ec98b', near: '#83b86a', ground: '#4b833a', groundDk: '#3a6c2d', thorn: '#7d3326', stem: '#5f8a43', pod: '#8a5a36', podHi: '#b98a5c', mote: '#ffffff', ink: '#23402a', canopy: ['#3f6f35', '#4f8a42', '#6aa653'], night: false },
    dusk: { name: 'Dusk', sky: ['#c4869a', '#eba98a', '#f7d3a6'], sun: '#ffe1a8', sunGlow: '#ffc88a55', far: '#b98290', mid: '#8f7f6c', near: '#6c7552', ground: '#435c33', groundDk: '#334a27', thorn: '#5e2219', stem: '#5b6b3e', pod: '#7a4c2c', podHi: '#a97a4e', mote: '#ffe8c8', ink: '#3b2626', canopy: ['#3e4a2c', '#55603a', '#6f7547'], night: false },
    night: { name: 'Night', sky: ['#121d33', '#24324f', '#3d4766'], sun: '#f4f0dc', sunGlow: '#f4f0dc22', far: '#273550', mid: '#1f2d41', near: '#1a2735', ground: '#1d3128', groundDk: '#15241d', thorn: '#5b2a32', stem: '#4c6a52', pod: '#a0744a', podHi: '#d3a874', mote: '#ffe98a', ink: '#e9e4cf', canopy: ['#0c1512', '#14211b', '#1c2e25'], night: true },
  };
  const SKIES = ['dawn', 'day', 'dusk', 'night'];
  function themeOf(c) { if (c && THEMES[c.sky]) return THEMES[c.sky]; let h = 0; const s = String((c && (c.id || c.title)) || ''); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return THEMES[SKIES[(h >>> 0) % 3]]; }

  function rrPath(ctx, x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); rrPath(ctx, x, y, w, h, r); }
  // sample a recorded path (x, y, hook every 4 ticks = 30 Hz) at time t, blending between samples so ghosts glide
  function pathAtOut(path, t, out) {
    const L = path.length / 3, f = Math.max(0, t * 30), i = Math.floor(f);
    if (i >= L - 1) { out.x = path[(L - 1) * 3]; out.y = path[(L - 1) * 3 + 1]; out.hk = -1; out.end = true; return out; }
    const u = f - i, a = i * 3, b = a + 3;
    out.x = path[a] + (path[b] - path[a]) * u;
    out.y = path[a + 1] + (path[b + 1] - path[a + 1]) * u;
    out.hk = path[u < 0.5 ? a + 2 : b + 2];
    out.end = false;
    return out;
  }
  function pathAt(path, t) { return pathAtOut(path, t, { x: 0, y: 0, hk: -1, end: false }); }
  // a view maps world -> screen. k = pixels per world unit. top = world y at the top edge.
  function view(W, H, camX, zoom, k0, top) { const k = k0 || (H / VH) * (zoom || 1), off = top != null ? -(top - TOP) * k : (H - VH * k); const camY = TOP - off / k; return { W, H, k, camX, camY, VW: W / k, X: x => (x - camX) * k, Y: y => (y - TOP) * k + off }; }
  function view2(W, H, camX, camY, k) {
    const v = { W, H, k, camX, camY, VW: W / k, X(x) { return (x - v.camX) * v.k; }, Y(y) { return (y - v.camY) * v.k; } };
    return v;
  }
  function setView2(v, W, H, camX, camY, k) {
    v.W = W; v.H = H; v.camX = camX; v.camY = camY; v.k = k; v.VW = W / k;
    return v;
  }

  // fast deterministic integer hash for silhouettes/motes (render only; physics never sees it — zero Math.sin!)
  const hsh = i => {
    let x = ((i | 0) * 374761393) | 0;
    x = Math.imul(x ^ (x >>> 13), 1274126177);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  };
  const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hsh(i) * (1 - u) + hsh(i + 1) * u; };
  // periodic smooth value noise (wraps cleanly modulo period P so offscreen parallax/canopy strips tile with zero seam)
  const pn1 = (x, P, off) => {
    const o = off || 0, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const i0 = ((i % P) + P) % P, i1 = (i0 + 1) % P;
    return hsh(i0 + o) * (1 - u) + hsh(i1 + o) * u;
  };
  const CANOPY = V.CEIL + 30;
  function canopyY(wx) { return CANOPY + 26 * n1(wx * 0.012) + 18 * n1(wx * 0.05 + 4); }
  function mkCv(w, h) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c;
  }
  // Pre-baked per-theme seamless world-space strips (sky gradient, 3 parallax silhouettes, canopy foliage, bramble ground).
  // Baked ONCE per theme so fullscreen desktop (6-8MP) renders background/canopy/floor via ~12 GPU blits instead of
  // ~2,000 trig/noise vertices + 6 fullscreen vector polygons + ~180 individual thorn/bump draw calls every frame.
  const STRIPS = new WeakMap();
  function stripsOf(th) {
    let B = STRIPS.get(th); if (B !== undefined) return B;
    if (typeof document === 'undefined') { STRIPS.set(th, null); return null; }
    // 1. Sky vertical gradient strip (1x512, blitted via nearest-neighbor row-copy — faster than 6MP LinearGradient fill!)
    const sky = mkCv(1, 512), sc = sky.getContext('2d');
    const sg = sc.createLinearGradient(0, 0, 0, 512);
    sg.addColorStop(0, th.sky[0]); sg.addColorStop(0.55, th.sky[1]); sg.addColorStop(1, th.sky[2]);
    sc.fillStyle = sg; sc.fillRect(0, 0, 1, 512);

    // 2. Seamless parallax silhouette strips (baked in world coordinates at 1.25px/unit)
    const bakePara = (tw, base, amp, col, kind, S) => {
      const yTop = base - amp - 8, yBot = base + 8, thW = yBot - yTop;
      const cv = mkCv(tw * S, thW * S), g = cv.getContext('2d');
      g.fillStyle = col; g.beginPath(); g.moveTo(0, cv.height);
      const step = 3; // 3 world units = smooth crisp curve
      for (let wx = 0; wx <= tw; wx += step) {
        let y;
        if (kind === 'ridge') {
          y = base - amp * (0.6 * pn1(wx / tw * 4, 4, 0) + 0.4 * pn1(wx / tw * 11, 11, 9));
        } else {
          const N = kind === 'trees' ? 16 : 24, c0 = (wx / tw) * N, ci = Math.floor(c0) % N, f = c0 - Math.floor(c0);
          const bump = Math.sqrt(Math.max(0, 1 - (2 * f - 1) * (2 * f - 1)));
          y = base - amp * (0.45 + 0.55 * hsh(ci + (kind === 'trees' ? 3 : 17))) * bump;
        }
        g.lineTo(wx * S, (y - yTop) * S);
      }
      g.lineTo(cv.width, cv.height); g.closePath(); g.fill();
      return { cv, tw, yTop, yBot, thW, col };
    };
    const far = bakePara(1800, 470, 260, th.far, 'ridge', 2.0);
    const mid = bakePara(1440, 600, 170, th.mid, 'trees', 2.0);
    const near = bakePara(1200, 690, 90, th.near, 'bush', 2.0);

    // 3. Seamless 3-layer canopy strip + hanging leaf tips (baked at 1.75px/unit)
    const can = (() => {
      const tw = 1380, yTop = CANOPY - 64, yBot = CANOPY + 104, thW = yBot - yTop, S = 1.75;
      const cv = mkCv(tw * S, thW * S), g = cv.getContext('2d');
      const cy = wx => CANOPY + 26 * pn1(wx / tw * 16, 16, 0) + 18 * pn1(wx / tw * 69, 69, 4);
      th.canopy.forEach((col, li) => {
        const off = li * 16; g.fillStyle = col; g.beginPath(); g.moveTo(0, 0);
        for (let wx = 0; wx <= tw; wx += 3) {
          const u = (((wx + li * 23) / 46) % 1 + 1) % 1, bump = Math.sqrt(Math.max(0, 1 - (u * 2 - 1) * (u * 2 - 1)));
          g.lineTo(wx * S, (cy(wx) - off - 10 + bump * (18 - li * 4) - yTop) * S);
        }
        g.lineTo(cv.width, 0); g.closePath(); g.fill();
      });
      // Hanging leaf tips (batched into 1 path, wrapped at edges so tiling is seamless)
      g.fillStyle = th.canopy[2]; const nL = 20, st = tw / nL;
      g.beginPath();
      for (let i = 0; i < nL; i++) {
        const wx = i * st + 14, y0 = cy(wx) + 4, L = 10 + 22 * hsh(i + 31);
        const drawLeaf = ox => { g.moveTo((wx + ox + 6 + 5) * S, (y0 + L - yTop) * S); g.ellipse((wx + ox + 6) * S, (y0 + L - yTop) * S, 5 * S, 9 * S, 0.3, 0, Math.PI * 2); };
        drawLeaf(0); if (wx < 24) drawLeaf(tw); if (wx > tw - 24) drawLeaf(-tw);
      }
      g.fill();
      return { cv, tw, yTop, yBot, thW };
    })();

    // 4. Seamless bramble floor + thorns strip (baked at 2.0px/unit so thorns stay razor-sharp even zoomed in)
    const gnd = (() => {
      const tw = 1020, yTop = V.FLOOR - 24, yBot = V.FLOOR + 18, thW = yBot - yTop, S = 2;
      const cv = mkCv(tw * S, thW * S), g = cv.getContext('2d');
      // Bramble hedge bumps (30 exact 34-unit cycles, wrapped at edges)
      g.fillStyle = th.ground; g.beginPath();
      for (let i = 0; i < 30; i++) {
        const wx = i * 34, r = 16 + 6 * hsh(i + 101);
        const addArc = ox => { const cx = (wx + ox) * S, cy = (V.FLOOR + 10 - yTop) * S; g.moveTo(cx - r * S, cy); g.arc(cx, cy, r * S, Math.PI, 0); };
        addArc(0); if (i === 0) addArc(tw); if (i === 29) addArc(-tw);
      }
      g.fill();
      // Thorns (68 exact 15-unit cycles, single batched path, wrapped at edges)
      g.fillStyle = th.thorn; g.beginPath();
      for (let i = 0; i < 68; i++) {
        const wx = i * 15, hgt = 9 + 7 * hsh(i + 5), lean = (hsh(i + 9) - 0.5) * 6;
        const addT = ox => { const x = (wx + ox) * S, y0 = (V.FLOOR + 2 - yTop) * S; g.moveTo(x - 3.5 * S, y0); g.lineTo(x + lean * S, (V.FLOOR - hgt - yTop) * S); g.lineTo(x + 3.5 * S, y0); g.closePath(); };
        addT(0); if (i === 0) addT(tw); if (i === 67) addT(-tw);
      }
      g.fill();
      return { cv, tw, yTop, yBot, thW };
    })();

    B = { sky, far, mid, near, can, gnd }; STRIPS.set(th, B); return B;
  }

  // Cached 1D edge-glow gradients for Canopy Fever (only paints the thin 4-edge perimeter — touches ZERO center pixels!)
  const FEVER_EDGES = new WeakMap();
  function feverEdges(ctx, W, H, night) {
    let m = FEVER_EDGES.get(ctx); if (!m) { m = new Map(); FEVER_EDGES.set(ctx, m); }
    const b = Math.round(Math.min(W, H) * 0.11);
    const key = (night ? 'n' : 'd') + ':' + Math.round(W) + 'x' + Math.round(H);
    let e = m.get(key);
    if (!e) {
      const col = night ? '255,214,120' : '255,175,45', c1 = `rgba(${col},1)`, c0 = `rgba(${col},0)`;
      const mk = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c1); g.addColorStop(1, c0); return g; };
      e = { b, top: mk(0, 0, 0, b), bot: mk(0, H, 0, H - b), left: mk(0, 0, b, 0), right: mk(W, 0, W - b, 0) };
      if (m.size > 8) m.clear();
      m.set(key, e);
    }
    return e;
  }

  const IS_IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  // Large desktop viewports (W > 760, non-iOS) use pre-baked seamless strips to avoid 6-8MP polygon rasterization;
  // iOS WKWebView & narrow mobile/preview canvases use trimmed-overdraw batched vectors (0 MB offscreen IOSurface memory,
  // 0 texture stalls, 0 nearest-neighbor shimmer, 100% sub-pixel anti-aliased motion).
  const useStrips = W => !IS_IOS && W > 760;

  // Pre-baked static prop sprites & unified particle sprite atlas for Desktop (useStrips ONLY — 0 KB offscreen memory on iOS/mobile!).
  // Single particle atlas (16 colors x [circle + 8 rotated leaf angles] on ONE tiny offscreen canvas) means:
  //   - ZERO ctx.save/restore/translate/rotate per leaf particle
  //   - ZERO per-particle WebGL path-mask uploads on Firefox
  //   - 1 single GPU texture upload in uploadWarm() instead of 30 separate canvas surfaces!
  let SHARED_SPR = null, PART_ATLAS = null;
  const THEME_POD_SPR = new WeakMap();
  const PART_COLORS = ['#ffd45e', '#9ee07f', '#7fbf5a', '#ffffff', '#fff3c4', '#d4412f', '#e0a425', '#f3c25a', '#6e4528', '#ecd1a4', '#8fd27e', '#c8a77a', '#fbf7ee', '#ff4500', '#d9c7a8', '#ffe9a0', '#f4b6c2', '#ff5a1f', '#ffb08a'];
  const PART_COL_IDX = Object.create(null);
  for (let i = 0; i < PART_COLORS.length; i++) PART_COL_IDX[PART_COLORS[i]] = i;
  const LEAF_ANGLES = 8;
  function partAtlas() {
    if (PART_ATLAS !== null) return PART_ATLAS;
    if (typeof document === 'undefined') { PART_ATLAS = false; return false; }
    // Layout: rows = PART_COLORS.length (17), cols = 1 circle + 8 rotated leaves = 9 cells of 16x16 -> 144 x 272 (156 KB total, 1 surface!)
    const cv = mkCv((1 + LEAF_ANGLES) * 16, PART_COLORS.length * 16);
    if (!cv) { PART_ATLAS = false; return false; }
    const g = cv.getContext('2d');
    for (let r = 0; r < PART_COLORS.length; r++) {
      const col = PART_COLORS[r], cy = r * 16 + 8;
      g.fillStyle = col;
      g.beginPath(); g.arc(8, cy, 6, 0, Math.PI * 2); g.fill();
      for (let a = 0; a < LEAF_ANGLES; a++) {
        const cx = (1 + a) * 16 + 8, ang = (a / LEAF_ANGLES) * Math.PI;
        g.beginPath(); g.ellipse(cx, cy, 6.4, 3.2, ang, 0, Math.PI * 2); g.fill();
      }
    }
    PART_ATLAS = cv;
    return PART_ATLAS;
  }
  function drawPartSprite(ctx, col, leaf, cx, cy, pr, rot) {
    const idx = PART_COL_IDX[col];
    if (idx === undefined) return false;
    const at = partAtlas();
    if (!at) return false;
    const cell = leaf ? 1 + (((rot / Math.PI) * LEAF_ANGLES) & (LEAF_ANGLES - 1)) : 0;
    const sz = pr * (leaf ? 3.2 : 2.6);
    ctx.drawImage(at, cell * 16, idx * 16, 16, 16, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
    return true;
  }
  function sharedSprites() {
    if (SHARED_SPR !== null) return SHARED_SPR;
    if (typeof document === 'undefined') { SHARED_SPR = false; return false; }
    const mk = (sz, draw) => { const cv = mkCv(sz, sz); if (!cv) return null; const g = cv.getContext('2d'); draw(g, sz); return cv; };
    const bob = mk(64, g => { pegArt(g, 32, 32, 1.8, '#6d4a8a', '#9673b3'); });
    const acornS = mk(64, g => {
      const k = 1.25; g.translate(32, 32);
      g.fillStyle = '#ffe9a055'; g.beginPath(); g.arc(0, 0, 22 * k, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d99a2b'; g.beginPath(); g.ellipse(0, 4 * k, 10 * k, 12 * k, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f3c25a'; g.beginPath(); g.ellipse(-3 * k, 3 * k, 3.5 * k, 6 * k, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7a5230'; g.beginPath(); g.ellipse(0, -5 * k, 12 * k, 6 * k, 0, 0, Math.PI * 2); g.fill();
      g.fillRect(-1.5 * k, -14 * k, 3 * k, 6 * k);
    });
    const ballS = mk(96, g => {
      const r = V.BALL * 1.15; g.translate(48, 48);
      g.fillStyle = '#7a2f22'; g.beginPath();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, a2 = a + Math.PI / 12; g.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4); g.lineTo(Math.cos(a2) * r * 0.9, Math.sin(a2) * r * 0.9); }
      g.closePath(); g.fill();
      g.fillStyle = '#9b4030'; g.beginPath(); g.arc(0, 0, r * 0.92, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b85a43'; g.beginPath(); g.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, Math.PI * 2); g.fill();
    });
    const leafRing = mk(128, g => {
      const k = 1.35, R0 = V.LEAF * k; g.translate(64, 64);
      g.strokeStyle = '#bff0a8'; g.lineWidth = 3 * k; g.lineCap = 'butt';
      const segs = 14, step = (Math.PI * 2) / segs;
      g.beginPath();
      for (let i = 0; i < segs; i++) { const a0 = i * step; g.moveTo(Math.cos(a0) * R0, Math.sin(a0) * R0); g.arc(0, 0, R0, a0, a0 + step * 0.52); }
      g.stroke();
    });
    const leafBody = mk(128, g => {
      const k = 1.35; g.translate(64, 64);
      g.save(); g.rotate(-0.5);
      g.fillStyle = '#4fa047'; g.beginPath(); g.moveTo(-24 * k, 0); g.quadraticCurveTo(0, -20 * k, 24 * k, 0); g.quadraticCurveTo(0, 20 * k, -24 * k, 0); g.fill();
      g.strokeStyle = '#2f6e32'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(-22 * k, 0); g.lineTo(22 * k, 0); g.stroke();
      g.restore();
      g.fillStyle = '#ffffffcc'; g.beginPath(); g.moveTo(30 * k, -6 * k); g.lineTo(40 * k, 0); g.lineTo(30 * k, 6 * k); g.fill();
    });
    const firefly = mk(16, g => {
      g.fillStyle = '#ffe98a'; g.beginPath(); g.arc(8, 8, 5, 0, Math.PI * 2); g.fill();
    });
    SHARED_SPR = { bob, acorn: acornS, ball: ballS, leafRing, leafBody, firefly };
    return SHARED_SPR;
  }
  function podSprite(th) {
    let cv = THEME_POD_SPR.get(th);
    if (cv !== undefined) return cv;
    if (typeof document === 'undefined') { THEME_POD_SPR.set(th, null); return null; }
    cv = mkCv(64, 64);
    if (cv) pegArt(cv.getContext('2d'), 32, 32, 1.8, th.pod, th.podHi);
    THEME_POD_SPR.set(th, cv);
    return cv;
  }
  // Cached static label sprites for Desktop (useStrips): turns repeated fillText/strokeText (ghost tags, pops) into 1 GPU drawImage!
  const LABEL_SPR = new Map();
  let MEASURE_CTX = null;
  function measureCtx() {
    if (MEASURE_CTX) return MEASURE_CTX;
    const c = mkCv(4, 4);
    MEASURE_CTX = c ? c.getContext('2d') : null;
    return MEASURE_CTX;
  }
  function tagSprite(text, col, bold) {
    const key = 'T|' + text + '|' + col + '|' + (bold ? 1 : 0);
    let sp = LABEL_SPR.get(key);
    if (sp !== undefined) return sp;
    if (typeof document === 'undefined') return null;
    const S = 2, f1 = `700 11px ${FONT}`, tg = measureCtx(); if (!tg) return null;
    const w = Math.ceil(measureCached(tg, f1, text) + 14), hh = 19;
    const cv = mkCv(w * S, hh * S), g = cv.getContext('2d');
    g.setTransform(S, 0, 0, S, 0, 0);
    g.fillStyle = bold ? col : '#fffaf0e0'; rr(g, 1, 1, w - 2, 17, 8.5); g.fill();
    g.font = f1; g.fillStyle = bold ? '#fff' : col; g.textAlign = 'center'; g.fillText(text, w / 2, 13.5);
    sp = { cv, w, h: hh };
    if (LABEL_SPR.size > 48) LABEL_SPR.clear();
    LABEL_SPR.set(key, sp);
    return sp;
  }
  function popSprite(text, col, night, sizePx, weight, lw) {
    const key = 'P|' + text + '|' + col + '|' + (night ? 1 : 0) + '|' + sizePx + '|' + weight;
    let sp = LABEL_SPR.get(key);
    if (sp !== undefined) return sp;
    if (typeof document === 'undefined') return null;
    const S = 2, f1 = `${weight} ${sizePx}px ${FONT}`, tg = measureCtx(); if (!tg) return null;
    const tw = Math.ceil(measureCached(tg, f1, text));
    const pad = Math.ceil(lw + 6), w = tw + pad * 2, hh = Math.ceil(sizePx * 1.45 + pad * 2);
    const cv = mkCv(w * S, hh * S), g = cv.getContext('2d');
    g.setTransform(S, 0, 0, S, 0, 0);
    g.font = f1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = lw; g.lineJoin = 'round';
    g.strokeStyle = night ? '#1d2b45' : '#fffaf0';
    g.strokeText(text, w / 2, hh / 2);
    g.fillStyle = night ? '#ffe98a' : col;
    g.fillText(text, w / 2, hh / 2);
    sp = { cv, w, h: hh, hw: tw / 2 + 6 };
    if (LABEL_SPR.size > 48) LABEL_SPR.clear();
    LABEL_SPR.set(key, sp);
    return sp;
  }
  // Cached text widths to eliminate per-frame ctx.measureText() calls on tags, signs, and relay markers
  const TEXT_W = new Map();
  function measureCached(ctx, font, text) {
    const key = font + '|' + text;
    let w = TEXT_W.get(key);
    if (w === undefined) {
      ctx.font = font;
      w = ctx.measureText(text).width;
      if (TEXT_W.size > 160) TEXT_W.clear();
      TEXT_W.set(key, w);
    }
    return w;
  }
  const STAR_A = [0.30, 0.56, 0.84];
  const FF_A = [0.36, 0.66, 0.94];
  const MUSH_SPOTS = [-28, -42, 0, -54, 26, -40, -10, -36];
  const CAN_Y_BUF = new Float32Array(256);
  const SCARF_X = new Float32Array(7), SCARF_Y = new Float32Array(7);
  // Pre-baked desktop hedgehog body, hat & clock-pill sprites (useStrips ONLY -> 0 KB offscreen memory on iOS/mobile!).
  // Cuts hedgehog from ~187 calls/frame to ~25 calls/frame and clock pill from 12 arcTo + 3 paths to 1 drawImage!
  const HEDGE_SPR = new Map(), HAT_SPR = new Map(), CLK_SPR = new Map();
  const SHROOM_SPOTS = [-0.4, -0.25, 0.15, -0.4, 0.45, -0.12];
  function hatSprite(kind) {
    if (!kind || kind === 'none') return null;
    let sp = HAT_SPR.get(kind);
    if (sp !== undefined) return sp;
    if (typeof document === 'undefined') return null;
    const sz = 64, r = 24, cv = mkCv(sz, sz);
    if (!cv) { HAT_SPR.set(kind, null); return null; }
    const g = cv.getContext('2d');
    g.save(); g.translate(sz * 0.5, sz * 0.72);
    drawHatRaw(g, kind, r);
    g.restore();
    sp = { cv, sz, r };
    HAT_SPR.set(kind, sp);
    return sp;
  }
  function hedgeBodySprite(face, curl, tint, hasHang, rf) {
    const key = (face || '') + '|' + (curl ? 1 : 0) + '|' + (tint || '') + '|' + (hasHang ? 1 : 0) + '|' + (rf || 0);
    let sp = HEDGE_SPR.get(key);
    if (sp !== undefined) return sp;
    if (typeof document === 'undefined') return null;
    const sz = 128, r = 34, cv = mkCv(sz, sz);
    if (!cv) { HEDGE_SPR.set(key, null); return null; }
    const g = cv.getContext('2d');
    g.save(); g.translate(sz * 0.5, sz * 0.5);
    if (hasHang) {
      g.fillStyle = '#5b3a22'; g.beginPath();
      g.ellipse(-r * 0.28, -r * 1.02, r * 0.2, r * 0.3, -0.3, 0, Math.PI * 2);
      g.moveTo(r * 0.28 + r * 0.2, -r * 1.02);
      g.ellipse(r * 0.28, -r * 1.02, r * 0.2, r * 0.3, 0.3, 0, Math.PI * 2);
      g.fill();
    }
    if (curl) {
      g.fillStyle = tint || '#5e3a20'; g.beginPath();
      for (let i = 0; i < 18; i++) { g.lineTo(SPINE18_C1[i] * r, SPINE18_S1[i] * r); g.lineTo(SPINE18_C2[i] * r, SPINE18_S2[i] * r); }
      g.closePath(); g.fill();
      g.fillStyle = tint || '#7a4c2c'; g.beginPath(); g.arc(0, 0, r * 0.88, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ecd1a4'; g.beginPath(); g.arc(r * 0.2, r * 0.2, r * 0.32, 0, Math.PI * 2); g.fill();
    } else {
      const r135 = 1.35 * r;
      g.fillStyle = tint || '#6e4528'; g.beginPath();
      for (let i = 0; i < 14; i++) {
        const rr0 = rf ? (1.35 + (((i + rf) & 1) ? 0.08 : -0.08)) * r : r135;
        g.lineTo(SPINE14_C1[i] * rr0, SPINE14_S1[i] * rr0); g.lineTo(SPINE14_C2[i] * r, SPINE14_S2[i] * r);
      }
      g.closePath(); g.fill();
      g.fillStyle = tint || '#8a5a36'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ecd1a4'; g.beginPath(); g.ellipse(r * 0.42, r * 0.18, r * 0.62, r * 0.55, 0.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#23180f'; g.beginPath(); g.arc(r * 0.95, r * 0.28, r * 0.16, 0, Math.PI * 2); g.fill();
      if (face === 'wince') { g.strokeStyle = '#23180f'; g.lineWidth = r * 0.1; g.beginPath(); g.moveTo(r * 0.35, -r * 0.12); g.lineTo(r * 0.55, -r * 0.02); g.lineTo(r * 0.35, r * 0.06); g.stroke(); }
      else if (face === 'startle') {
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(r * 0.46, -r * 0.08, r * 0.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#23180f'; g.beginPath(); g.arc(r * 0.52, -r * 0.08, r * 0.085, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(r * 0.72, r * 0.5, r * 0.07, r * 0.1, 0, 0, Math.PI * 2); g.fill();
      } else if (face === 'joy') {
        g.strokeStyle = '#23180f'; g.lineWidth = r * 0.1; g.lineCap = 'round';
        g.beginPath(); g.moveTo(r * 0.32, 0); g.lineTo(r * 0.45, -r * 0.16); g.lineTo(r * 0.58, 0); g.stroke();
        g.beginPath(); g.arc(r * 0.72, r * 0.36, r * 0.18, 0.2, Math.PI * 0.75); g.stroke();
      } else if (face === 'focus') {
        g.fillStyle = '#23180f'; g.beginPath(); g.ellipse(r * 0.47, -r * 0.03, r * 0.11, r * 0.075, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#3a2414'; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.beginPath(); g.moveTo(r * 0.3, -r * 0.26); g.lineTo(r * 0.62, -r * 0.14); g.stroke();
      } else { g.beginPath(); g.arc(r * 0.45, -r * 0.05, r * 0.11, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = face === 'joy' ? '#e98f8fcc' : '#e98f8f88'; g.beginPath(); g.ellipse(r * 0.4, r * 0.38, r * 0.15, r * 0.09, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    sp = { cv, sz, r };
    if (HEDGE_SPR.size > 48) HEDGE_SPR.clear();
    HEDGE_SPR.set(key, sp);
    return sp;
  }
  function clockPillSprite(night, fv) {
    const key = (night ? 2 : 0) | (fv ? 1 : 0);
    let sp = CLK_SPR.get(key);
    if (sp !== undefined) return sp;
    if (typeof document === 'undefined') return null;
    const S = 2, pad = 4, cw = 96, ch = 44, w = cw + pad * 2, hh = ch + pad * 2 + 2;
    const cv = mkCv(w * S, hh * S); if (!cv) { CLK_SPR.set(key, null); return null; }
    const g = cv.getContext('2d');
    g.setTransform(S, 0, 0, S, 0, 0);
    g.fillStyle = night ? 'rgba(0,0,0,0.26)' : 'rgba(24,35,27,0.09)';
    rr(g, pad, pad + 2, cw, ch, 22); g.fill();
    g.fillStyle = night ? 'rgba(17,27,42,0.86)' : 'rgba(252,249,242,0.90)';
    rr(g, pad, pad, cw, ch, 22); g.fill();
    g.strokeStyle = fv ? (night ? '#ffd45e' : '#d99a1e') : (night ? 'rgba(255,255,255,0.16)' : 'rgba(24,35,27,0.13)');
    g.lineWidth = fv ? 1.8 : 1;
    rr(g, pad + 0.5, pad + 0.5, cw - 1, ch - 1, 21.5); g.stroke();
    sp = { cv, w, h: hh, pad };
    CLK_SPR.set(key, sp);
    return sp;
  }

  // Precomputed star, mote, and hedgehog-spine trig tables (eliminates ~220 hsh/cos/sin calls every single frame!)
  const STAR_HX = new Float32Array(40), STAR_HY = new Float32Array(40), STAR_HA = new Float32Array(40);
  for (let i = 0; i < 40; i++) { STAR_HX[i] = hsh(i) * 1.3; STAR_HY[i] = hsh(i + 99) * 0.55; STAR_HA[i] = 0.5 * hsh(i + 7); }
  const MOTE_X0 = new Float32Array(26), MOTE_Y0 = new Float32Array(26), MOTE_SP = new Float32Array(26), MOTE_DR = new Float32Array(26);
  for (let i = 0; i < 26; i++) { MOTE_X0[i] = hsh(i) * 2400; MOTE_Y0[i] = 0.15 + 0.75 * hsh(i + 11); MOTE_SP[i] = (0.4 + hsh(i + 3) * 0.5) * 0.6; MOTE_DR[i] = 0.5 + hsh(i + 5); }
  const SPINE14_C1 = new Float32Array(14), SPINE14_S1 = new Float32Array(14), SPINE14_C2 = new Float32Array(14), SPINE14_S2 = new Float32Array(14);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, a2 = a + Math.PI / 14; SPINE14_C1[i] = Math.cos(a); SPINE14_S1[i] = Math.sin(a); SPINE14_C2[i] = Math.cos(a2) * 0.95; SPINE14_S2[i] = Math.sin(a2) * 0.95; }
  const SPINE18_C1 = new Float32Array(18), SPINE18_S1 = new Float32Array(18), SPINE18_C2 = new Float32Array(18), SPINE18_S2 = new Float32Array(18);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, a2 = a + Math.PI / 18; SPINE18_C1[i] = Math.cos(a) * 1.45; SPINE18_S1[i] = Math.sin(a) * 1.45; SPINE18_C2[i] = Math.cos(a2) * 0.85; SPINE18_S2[i] = Math.sin(a2) * 0.85; }
  const BALL12_C1 = new Float32Array(12), BALL12_S1 = new Float32Array(12), BALL12_C2 = new Float32Array(12), BALL12_S2 = new Float32Array(12);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, a2 = a + Math.PI / 12; BALL12_C1[i] = Math.cos(a) * 1.4; BALL12_S1[i] = Math.sin(a) * 1.4; BALL12_C2[i] = Math.cos(a2) * 0.9; BALL12_S2[i] = Math.sin(a2) * 0.9; }

  // Cached sky CanvasGradient per (ctx, theme, height): zero per-frame gradient allocation & 100% smooth vertical banding
  const SKY_GRADS = new WeakMap();
  function skyGrad(ctx, H, th) {
    let m = SKY_GRADS.get(ctx); if (!m) { m = new Map(); SKY_GRADS.set(ctx, m); }
    const key = th.sky[0] + ':' + Math.round(H);
    let g = m.get(key);
    if (!g) {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, th.sky[0]); g.addColorStop(0.55, th.sky[1]); g.addColorStop(1, th.sky[2]);
      if (m.size > 12) m.clear();
      m.set(key, g);
    }
    return g;
  }

  // Viewport-cropped, bilinear-filtered sub-pixel-smooth strip tiling (zero off-screen over-blit, zero nearest-neighbor shimmer at high speed)
  function tileStrip(ctx, st, x0, y0, twPx, thPx, W) {
    const cw = st.cv.width, ch = st.cv.height;
    for (let x = x0; x < W; x += twPx) {
      const dx0 = Math.max(0, x), dx1 = Math.min(W, x + twPx + 0.75);
      const dw = dx1 - dx0; if (dw <= 0) continue;
      const sx = ((dx0 - x) / twPx) * cw;
      const sw = Math.min(cw - sx, (dw / twPx) * cw);
      if (sw <= 0.01) continue;
      ctx.drawImage(st.cv, sx, 0, sw, ch, dx0, y0, dw, thPx);
    }
  }

  function backdrop(ctx, v, th, t, cssSky, hero) {
    const { W, H, k, camX } = v, camY = v.camY, B = useStrips(W) ? stripsOf(th) : null;
    // Only fill sky down to where the opaque far ridge fully covers the bottom (cuts wasted sky fill over hills/ground)
    const skyH = Math.min(H, Math.ceil(((B ? B.far.yBot : 470) - (camY * 0.12 + (-200) * 0.88)) * k) + 12);
    if (cssSky) {
      // iOS WKWebView: .run CSS paints the exact 3-stop sky gradient on GPU; clearRect avoids a ~500k-px CPU gradient fill
      ctx.clearRect(-16, -16, W + 32, H + 32);
    } else if (skyH > 0) {
      if (B) {
        const prev = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const srcH = Math.max(1, Math.min(B.sky.height, B.sky.height * (skyH / Math.max(1, H))));
        ctx.drawImage(B.sky, 0, 0, 1, srcH, 0, 0, W, skyH);
        ctx.imageSmoothingEnabled = prev;
      } else {
        ctx.fillStyle = skyGrad(ctx, H, th); ctx.fillRect(0, 0, W, skyH);
      }
    }
    // sun or moon, barely moving (on hero stage, keep clear of the top-right nav bar)
    const ks = Math.max(0.6, k);
    const sx = W * (hero ? 0.56 : 0.74) - (camX * 0.01) % W;
    const sy = Math.max(H * (hero ? 0.25 : 0.12), v.Y(-40) * 0.5 + H * (hero ? 0.16 : 0.1));
    ctx.fillStyle = th.sunGlow; ctx.beginPath(); ctx.arc(sx, sy, 90 * ks, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.sun; ctx.beginPath(); ctx.arc(sx, sy, 38 * ks, 0, Math.PI * 2); ctx.fill();
    if (th.night) {
      ctx.fillStyle = th.sky[0]; ctx.beginPath(); ctx.arc(sx + 14 * ks, sy - 8 * ks, 32 * ks, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      const tStar = t / 700, camStar = camX * 0.02 * k;
      // 3-tier alpha bucketing with precomputed STAR tables: 3 globalAlpha state changes & 0 hsh() calls per frame
      for (let tier = 0; tier < 3; tier++) {
        ctx.globalAlpha = STAR_A[tier];
        for (let i = 0; i < 40; i++) {
          const a = 0.25 + STAR_HA[i] * (0.6 + 0.4 * Math.sin(tStar + i));
          const ti = a < 0.43 ? 0 : a < 0.68 ? 1 : 2;
          if (ti !== tier) continue;
          const x = (STAR_HX[i] * W - camStar) % W, y = STAR_HY[i] * H;
          ctx.fillRect(x < 0 ? x + W : x, y, 1.6, 1.6);
        }
      }
      ctx.globalAlpha = 1;
    }
    // parallax silhouettes: cropped strips on large desktops, trimmed-overdraw sub-pixel vectors on mobile/iOS
    const floorTop = v.Y(V.FLOOR) + 12 * k;
    if (B) {
      const drawP = (st, p, nextTopY) => {
        const baseOff = camY * p + (-200) * (1 - p);
        const y0 = (st.yTop - baseOff) * k, thPx = st.thW * k, yBot = y0 + thPx;
        if (y0 > H + 4) return;
        const twPx = st.tw * k, ox = -(((camX * p) % st.tw + st.tw) % st.tw) * k;
        tileStrip(ctx, st, ox, y0, twPx, thPx, W);
        const fillEnd = nextTopY != null ? Math.min(H, nextTopY + 3) : H;
        if (yBot < fillEnd) { ctx.fillStyle = st.col; ctx.fillRect(0, yBot - 1, W, fillEnd - yBot + 2); }
      };
      const midTop = (B.mid.yBot - (camY * 0.3 + (-200) * 0.7)) * k;
      const nearTop = (B.near.yBot - (camY * 0.55 + (-200) * 0.45)) * k;
      drawP(B.far, 0.12, midTop);
      drawP(B.mid, 0.3, nearTop);
      drawP(B.near, 0.55, Math.min(H, floorTop));
    } else {
      const midBase = (600 - (camY * 0.3 + (-200) * 0.7)) * k + 12;
      const nearBase = (690 - (camY * 0.55 + (-200) * 0.45)) * k + 12;
      const invK = 1 / k;
      const layer = (p, base, amp, freq, col, kind, botY, step) => {
        const yEnd = Math.min(H + 2, Math.max(0, botY));
        const offY = camY * p + (-200) * (1 - p);
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-8, yEnd);
        const wx0 = camX * p, hOff = kind === 'trees' ? 3 : 17;
        for (let sx2 = -8; sx2 <= W + step; sx2 += step) {
          const wx = wx0 + sx2 * invK; let y;
          if (kind === 'ridge') y = base - amp * (0.6 * n1(wx * freq) + 0.4 * n1(wx * freq * 2.7 + 9));
          else { const c0 = wx * freq, ci = Math.floor(c0), f = c0 - ci, u = 2 * f - 1, bump = Math.sqrt(Math.max(0, 1 - u * u)); y = base - amp * (0.45 + 0.55 * hsh(ci + hOff)) * bump; }
          ctx.lineTo(sx2, (y - offY) * k);
        }
        ctx.lineTo(W + step, yEnd); ctx.closePath(); ctx.fill();
      };
      // On iOS/mobile, use wider vertex spacing (~45% fewer polygon vertices & trig/noise ops, visually identical smooth curves)
      layer(0.12, 470, 260, 0.0022, th.far, 'ridge', midBase, IS_IOS ? 26 : (W > 600 ? 18 : 14));
      layer(0.3, 600, 170, 0.011, th.mid, 'trees', nearBase, IS_IOS ? 18 : (W > 600 ? 12 : 10));
      layer(0.55, 690, 90, 0.02, th.near, 'bush', floorTop, IS_IOS ? 18 : (W > 600 ? 12 : 10));
    }
    // drifting motes (pollen by day batched in 1 path; glowing fireflies at night batched into 3 alpha tiers, precomputed tables!)
    ctx.fillStyle = th.mote;
    const wScale = W / 2400, tMote = t * 0.012, tSin = t / 900;
    if (th.night) {
      const tFl = t / 500, spFf = B ? sharedSprites().firefly : null;
      for (let tier = 0; tier < 3; tier++) {
        ctx.globalAlpha = FF_A[tier];
        if (!spFf) ctx.beginPath();
        for (let i = 0; i < 26; i++) {
          const s0 = Math.sin(tFl + i * 1.7), a = 0.35 + 0.6 * (s0 > 0 ? s0 : 0);
          const ti = a < 0.52 ? 0 : a < 0.78 ? 1 : 2;
          if (ti !== tier) continue;
          let xr = (MOTE_X0[i] - camX * MOTE_SP[i] + tMote * MOTE_DR[i]) % 2400;
          if (xr < 0) xr += 2400;
          const x = xr * wScale, y = H * MOTE_Y0[i] + Math.sin(tSin + i * 2) * 14;
          if (spFf) ctx.drawImage(spFf, x - 2.8, y - 2.8, 5.6, 5.6);
          else { ctx.moveTo(x + 2.2, y); ctx.arc(x, y, 2.2, 0, Math.PI * 2); }
        }
        if (!spFf) ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 0.5; ctx.beginPath();
      for (let i = 0; i < 14; i++) {
        let xr = (MOTE_X0[i] - camX * MOTE_SP[i] + tMote * MOTE_DR[i]) % 2400;
        if (xr < 0) xr += 2400;
        const x = xr * wScale, y = H * MOTE_Y0[i] + Math.sin(tSin + i * 2) * 14;
        ctx.moveTo(x + 1.6, y); ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      }
      ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  // the forest canopy everything hangs from
  function canopy(ctx, v, th) {
    const { W, k, camX } = v, B = useStrips(W) ? stripsOf(th) : null;
    if (v.Y(CANOPY + 105) < -10) return;
    if (B) {
      const st = B.can, y0 = v.Y(st.yTop), thPx = st.thW * k, twPx = st.tw * k;
      if (y0 > 0) { ctx.fillStyle = th.canopy[0]; ctx.fillRect(0, 0, W, y0 + 2); }
      const ox = -(((camX % st.tw) + st.tw) % st.tw) * k;
      tileStrip(ctx, st, ox, y0, twPx, thPx, W);
      return;
    }
    // Mobile/iOS: compute canopyY(wx) ONCE into CAN_Y_BUF and share across foliage layers (and skip redundant 3rd layer + noise re-eval on iOS!)
    const cStep = IS_IOS ? 22 : (W > 600 ? 12 : 10), invK = 1 / k;
    const nPts = Math.min(CAN_Y_BUF.length, Math.ceil((W + 16) / cStep) + 1);
    for (let pi = 0; pi < nPts; pi++) {
      const wx = camX + (-8 + pi * cStep) * invK;
      CAN_Y_BUF[pi] = canopyY(wx);
    }
    const camY = v.camY, nLay = IS_IOS ? 2 : 3;
    for (let li = 0; li < nLay; li++) {
      const off = li * 16, amp = 18 - li * 4, xShift = li * 23;
      ctx.fillStyle = th.canopy[IS_IOS && li === 1 ? 2 : li]; ctx.beginPath(); ctx.moveTo(-8, -8);
      for (let pi = 0; pi < nPts; pi++) {
        const sx = -8 + pi * cStep, wx = camX + sx * invK;
        let u = ((wx + xShift) / 46) % 1; if (u < 0) u += 1;
        const d0 = u * 2 - 1, bump = Math.sqrt(Math.max(0, 1 - d0 * d0));
        ctx.lineTo(sx, (CAN_Y_BUF[pi] - off - 10 + bump * amp - camY) * k);
      }
      ctx.lineTo(-8 + (nPts - 1) * cStep, -8); ctx.closePath(); ctx.fill();
    }
    if (!IS_IOS) {
      ctx.fillStyle = th.canopy[2]; const st = 70 * k, o = ((camX * k) % st + st) % st;
      ctx.beginPath();
      for (let x = -o; x < W + st; x += st) { const wi = Math.round((x + camX * k) / st), wx = camX + x * invK, y0 = v.Y(canopyY(wx) + 4), L = (10 + 22 * hsh(wi)) * k, cx = x + 6 * k, cy = y0 + L; ctx.moveTo(cx + 5 * k, cy); ctx.ellipse(cx, cy, 5 * k, 9 * k, 0.3, 0, Math.PI * 2); }
      ctx.fill();
    }
  }
  // the bramble hedge you must never touch
  function ground(ctx, v, th) {
    const { W, H, k, camX } = v, y0 = v.Y(V.FLOOR); if (y0 > H + 40) return;
    ctx.fillStyle = th.groundDk; ctx.fillRect(0, y0 + 6 * k, W, H - y0);
    const B = useStrips(W) ? stripsOf(th) : null;
    if (B) {
      const st = B.gnd, sy = v.Y(st.yTop), thPx = st.thW * k, twPx = st.tw * k;
      const ox = -(((camX % st.tw) + st.tw) % st.tw) * k;
      tileStrip(ctx, st, ox, sy, twPx, thPx, W);
      return;
    }
    const step = (IS_IOS ? 44 : 34) * k, o = (camX * k) % step;
    ctx.fillStyle = th.ground; ctx.beginPath();
    for (let x = -o - step; x < W + step; x += step) { const wi = Math.round((x + camX * k) / step), rr0 = (16 + 6 * hsh(wi)) * k; ctx.moveTo(x - rr0, y0 + 10 * k); ctx.arc(x, y0 + 10 * k, rr0, Math.PI, 0); }
    ctx.fill();
    ctx.fillStyle = th.thorn; const st2 = (IS_IOS ? 24 : 15) * k, o2 = (camX * k) % st2;
    ctx.beginPath();
    for (let x = -o2 - st2; x < W + st2; x += st2) { const wi = Math.round((x + camX * k) / st2), hgt = (9 + 7 * hsh(wi + 5)) * k, lean = (hsh(wi + 9) - 0.5) * 6 * k; ctx.moveTo(x - 3.5 * k, y0 + 2 * k); ctx.lineTo(x + lean, y0 - hgt); ctx.lineTo(x + 3.5 * k, y0 + 2 * k); ctx.closePath(); }
    ctx.fill();
  }
  // Batched pillar/hang thorns: 1 path per pillar instead of 25-40 individual fills (wider spacing on iOS cuts dense-pillar vertices ~35%)
  function addThornSides(ctx, x, w, y0, y1, k) {
    const step = (IS_IOS ? 34 : 22) * k;
    for (let yy = y0 + 10 * k; yy < y1; yy += step) {
      ctx.moveTo(x, yy); ctx.lineTo(x - 8 * k, yy + 5 * k); ctx.lineTo(x, yy + 10 * k); ctx.closePath();
      ctx.moveTo(x + w, yy + 8 * k); ctx.lineTo(x + w + 8 * k, yy + 13 * k); ctx.lineTo(x + w, yy + 18 * k); ctx.closePath();
    }
  }
  // Batched pillars & hangs renderer: ALL visible bramble pillars & hangs share 3 single fills (dark shell, inner shell, all thorns)!
  function drawBrambleBars(ctx, v, pillars, hangs, th) {
    const W = v.W, H = v.H, k = v.k, w = V.PW * k, yEnd = Math.min(H, v.Y(V.FLOOR) + 12 * k), yTop = Math.max(-20, v.Y(CANOPY));
    let any = false;
    for (let i = 0; i < pillars.length; i++) { const x = v.X(pillars[i].x); if (x <= W + 40 && x + w >= -40) { any = true; break; } }
    if (!any) for (let i = 0; i < hangs.length; i++) { const x = v.X(hangs[i].x); if (x <= W + 40 && x + w >= -40) { any = true; break; } }
    if (!any) return;
    const r16 = 16 * k, r13 = 13 * k, p5 = 5 * k, p10 = 10 * k;
    ctx.fillStyle = th.groundDk; ctx.beginPath();
    for (let i = 0; i < pillars.length; i++) { const p = pillars[i], x = v.X(p.x); if (x > W + 40 || x + w < -40) continue; const y = v.Y(p.y); rrPath(ctx, x, y, w, yEnd - y + 20, r16); }
    for (let i = 0; i < hangs.length; i++) { const p = hangs[i], x = v.X(p.x); if (x > W + 40 || x + w < -40) continue; const y = v.Y(p.y); rrPath(ctx, x, -20, w, y + 20, r16); }
    ctx.fill();
    ctx.fillStyle = th.ground; ctx.beginPath();
    for (let i = 0; i < pillars.length; i++) { const p = pillars[i], x = v.X(p.x); if (x > W + 40 || x + w < -40) continue; const y = v.Y(p.y); rrPath(ctx, x + p5, y + 4 * k, w - p10, yEnd - y, r13); }
    for (let i = 0; i < hangs.length; i++) { const p = hangs[i], x = v.X(p.x); if (x > W + 40 || x + w < -40) continue; const y = v.Y(p.y); rrPath(ctx, x + p5, -20, w - p10, y + 16 - 3 * k, r13); }
    ctx.fill();
    ctx.fillStyle = th.thorn; ctx.beginPath();
    const capStep = (IS_IOS ? 22 : 14) * k;
    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i], x = v.X(p.x); if (x > W + 40 || x + w < -40) continue; const y = v.Y(p.y);
      addThornSides(ctx, x, w, y, yEnd, k);
      for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += capStep) { ctx.moveTo(xx, y + 2); ctx.lineTo(xx + p5, y - p10); ctx.lineTo(xx + p10, y + 2); ctx.closePath(); }
    }
    for (let i = 0; i < hangs.length; i++) {
      const p = hangs[i], x = v.X(p.x); if (x > W + 40 || x + w < -40) continue; const y = v.Y(p.y);
      addThornSides(ctx, x, w, yTop, y - p10, k);
      for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += capStep) { ctx.moveTo(xx, y - 2); ctx.lineTo(xx + p5, y + p10); ctx.lineTo(xx + p10, y - 2); ctx.closePath(); }
    }
    ctx.fill();
  }
  function mushroom(ctx, v, m, sq) {
    const k = v.k, x = v.X(m.x), y = v.Y(V.FLOOR); sq = sq || 0; if (x < -80 || x > v.W + 80) return;
    const w = 56 * k * (1 + sq * 0.3), h = 34 * k * (1 - sq * 0.4);
    ctx.fillStyle = '#f1e4c2'; rr(ctx, x - 12 * k, y - 34 * k, 24 * k, 40 * k, 8 * k); ctx.fill();
    ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(x, y - 30 * k, w, h, 0, Math.PI, 0); ctx.fill();
    const sx = k * (1 + sq * 0.3), sy = k * (1 - sq * 0.3), sr = 5 * k, y6 = y + 6 * k;
    ctx.fillStyle = '#ffffff'; ctx.beginPath();
    for (let i = 0; i < 8; i += 2) { const cx = x + MUSH_SPOTS[i] * sx, cy = y6 + MUSH_SPOTS[i + 1] * sy; ctx.moveTo(cx + sr, cy); ctx.arc(cx, cy, sr, 0, Math.PI * 2); }
    ctx.fill();
  }
  function pegArt(ctx, x, y, k, col, hi) {
    ctx.fillStyle = '#6e8f4a'; ctx.beginPath(); ctx.ellipse(x + 9 * k, y - 10 * k, 9 * k, 4 * k, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col || '#8a5a36'; ctx.beginPath(); ctx.arc(x, y, 11 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hi || '#b4855a'; ctx.beginPath(); ctx.arc(x, y - 1.5 * k, 8 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff55'; ctx.beginPath(); ctx.arc(x - 3 * k, y - 4 * k, 3 * k, 0, Math.PI * 2); ctx.fill();
  }
  function twigArt(ctx, x, y, k, shake) {
    const sx = shake ? (Math.random() - 0.5) * shake * 4 * k : 0;
    ctx.save(); ctx.translate(x + sx, y);
    ctx.strokeStyle = '#c8a77a'; ctx.lineCap = 'round'; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.moveTo(-13 * k, 3 * k); ctx.lineTo(13 * k, -3 * k); ctx.stroke();
    ctx.strokeStyle = '#a9875a'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(-1 * k, -4 * k); ctx.lineTo(2 * k, 0); ctx.lineTo(-1 * k, 4 * k); ctx.stroke();
    ctx.restore();
  }
  function ball(ctx, v, b, t) {
    const k = v.k, x = v.X(b.x), y = v.Y(b.y), r = V.BALL * k; if (x < -60 || x > v.W + 60) return;
    const sp = useStrips(v.W) ? sharedSprites().ball : null;
    if (sp) {
      const sz = (96 / 1.15) * k;
      ctx.save(); ctx.translate(x, y); ctx.rotate((t || 0) * 0.0012);
      ctx.drawImage(sp, -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore(); return;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate((t || 0) * 0.0012);
    ctx.fillStyle = '#7a2f22'; ctx.beginPath(); for (let i = 0; i < 12; i++) { ctx.lineTo(BALL12_C1[i] * r, BALL12_S1[i] * r); ctx.lineTo(BALL12_C2[i] * r, BALL12_S2[i] * r); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9b4030'; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b85a43'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function leaf(ctx, v, L, t, used) {
    const k = v.k, x = v.X(L.x), y = v.Y(L.y); if (x < -80 || x > v.W + 80) return;
    const pulse = used ? 0 : Math.sin((t || 0) / 220) * 0.08;
    const spr = useStrips(v.W) ? sharedSprites() : null;
    if (spr && spr.leafRing && spr.leafBody) {
      // Pure GPU sprite blits: ZERO setLineDash / animated dashed path masks (eliminates Firefox DrawTargetWebgl CPU fallback!)
      const sz = (128 / 1.35) * k, rsz = sz * (1 + pulse);
      ctx.save(); ctx.globalAlpha = used ? 0.3 : 1; ctx.translate(x, y);
      ctx.drawImage(spr.leafBody, -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.rotate(-(t || 0) / 950);
      ctx.drawImage(spr.leafRing, -rsz * 0.5, -rsz * 0.5, rsz, rsz);
      ctx.restore(); ctx.globalAlpha = 1; return;
    }
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = used ? 0.3 : 1;
    // Mobile/iOS: 12 solid arc dashes in 1 stroke (zero setLineDash churn!)
    const R0 = V.LEAF * k * (1 + pulse), ang0 = -(t || 0) / 950, segs = 12, step = (Math.PI * 2) / segs;
    ctx.strokeStyle = '#bff0a8'; ctx.lineWidth = 3 * k; ctx.beginPath();
    for (let i = 0; i < segs; i++) { const a = ang0 + i * step; ctx.moveTo(Math.cos(a) * R0, Math.sin(a) * R0); ctx.arc(0, 0, R0, a, a + step * 0.5); }
    ctx.stroke();
    ctx.rotate(-0.5); ctx.fillStyle = '#4fa047'; ctx.beginPath(); ctx.moveTo(-24 * k, 0); ctx.quadraticCurveTo(0, -20 * k, 24 * k, 0); ctx.quadraticCurveTo(0, 20 * k, -24 * k, 0); ctx.fill();
    ctx.strokeStyle = '#2f6e32'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(-22 * k, 0); ctx.lineTo(22 * k, 0); ctx.stroke();
    ctx.rotate(0.5); ctx.fillStyle = '#ffffffcc'; ctx.beginPath(); ctx.moveTo(30 * k, -6 * k); ctx.lineTo(40 * k, 0); ctx.lineTo(30 * k, 6 * k); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function acorn(ctx, v, A, t, ghost) {
    const k = v.k, x = v.X(A.x), y = v.Y(A.y) + Math.sin((t || 0) / 300 + A.x) * 3 * k; if (x < -40 || x > v.W + 40) return;
    const sp = !ghost && useStrips(v.W) ? sharedSprites().acorn : null;
    if (sp) {
      const sz = (64 / 1.25) * k;
      ctx.drawImage(sp, x - sz * 0.5, y - sz * 0.5, sz, sz);
      return;
    }
    ctx.save(); ctx.globalAlpha = ghost ? 0.3 : 1; ctx.translate(x, y);
    if (!ghost) { ctx.fillStyle = '#ffe9a055'; ctx.beginPath(); ctx.arc(0, 0, 22 * k, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#d99a2b'; ctx.beginPath(); ctx.ellipse(0, 4 * k, 10 * k, 12 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3c25a'; ctx.beginPath(); ctx.ellipse(-3 * k, 3 * k, 3.5 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, -5 * k, 12 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-1.5 * k, -14 * k, 3 * k, 6 * k);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function finish(ctx, v, len, th) {
    const k = v.k, x = v.X(len); if (x > v.W + 140 || x < -160) return;
    const top = v.Y(-40), bot = v.Y(V.FLOOR);
    // a tall arch of flowers you swing through
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(x - 7 * k, top, 14 * k, bot - top); ctx.fillRect(x + 93 * k, top, 14 * k, bot - top);
    ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 6 * k; ctx.beginPath(); for (let yy = top; yy < bot; yy += 26 * k) { ctx.moveTo(x - 7 * k, yy); ctx.quadraticCurveTo(x + 2 * k, yy + 13 * k, x - 7 * k, yy + 26 * k); ctx.moveTo(x + 107 * k, yy + 9 * k); ctx.quadraticCurveTo(x + 98 * k, yy + 22 * k, x + 107 * k, yy + 35 * k); } ctx.stroke();
    ctx.fillStyle = '#f4b6c2'; ctx.beginPath(); for (let yy = top + 12 * k; yy < bot; yy += 52 * k) { ctx.moveTo(x + 6 * k, yy); ctx.arc(x, yy, 6 * k, 0, Math.PI * 2); ctx.moveTo(x + 106 * k, yy + 26 * k); ctx.arc(x + 100 * k, yy + 26 * k, 6 * k, 0, Math.PI * 2); } ctx.fill();
    ctx.fillStyle = '#ffffff22'; ctx.fillRect(x + 7 * k, top, 86 * k, bot - top);
    if (!(th && th._crossed)) {
      // Axis-aligned fillRect dashes instead of setLineDash (zero dashed-stroke path masks)
      const lw = Math.max(2, 4 * k), dash = 10 * k, step = 18 * k, tx = x + 50 * k - lw * 0.5;
      ctx.fillStyle = '#d4412f';
      for (let yy = top; yy < bot; yy += step) ctx.fillRect(tx, yy, lw, Math.min(dash, bot - yy));
    }
  }
  function stump(ctx, v) { const k = v.k, x = v.X(V.START.x), y = v.Y(V.START.y + V.R); if (x < -100) return; ctx.fillStyle = '#7a4f2f'; rr(ctx, x - 34 * k, y, 68 * k, v.Y(V.FLOOR) - y + 20 * k, 8 * k); ctx.fill(); ctx.fillStyle = '#c9a06f'; ctx.beginPath(); ctx.ellipse(x, y, 34 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a77f52'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 20 * k, 5 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  // a tip sign stuck in the hedge: a comment that lives in the course
  function sign(ctx, v, x, text, votes, th, alpha) {
    const sx = v.X(x); if (sx < -160 || sx > v.W + 160) return;
    const k = Math.max(0.55, v.k), y0 = v.Y(V.FLOOR) + 4, postH = 54 * k;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = '#7a5230'; ctx.fillRect(sx - 2.5 * k, y0 - postH, 5 * k, postH);
    const f1 = `600 11px ${FONT}`, tw = measureCached(ctx, f1, text), vt = votes ? '▲' + votes : '', vw = vt ? measureCached(ctx, f1, vt) + 8 : 0, w = tw + vw + 18, hh = 22, yy = y0 - postH - hh + 4;
    ctx.fillStyle = '#e9d2a4'; rr(ctx, sx - w / 2, yy, w, hh, 5); ctx.fill(); ctx.strokeStyle = '#a9875a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = f1; ctx.fillStyle = '#4a3420'; ctx.textAlign = 'left'; ctx.fillText(text, sx - w / 2 + 9, yy + 15);
    if (vt) { ctx.fillStyle = '#8a6a3e'; ctx.font = `700 10px ${FONT}`; ctx.fillText(vt, sx - w / 2 + 9 + tw + 8, yy + 15); }
    ctx.globalAlpha = 1;
  }

  // Pass the Vine: where each redditor's part begins
  function relayMark(ctx, v, x, label, th, mine) {
    const sx = v.X(x); if (sx < -140 || sx > v.W + 140) return;
    const y0 = v.Y(V.FLOOR) + 4, yTop = v.Y(V.CEIL + 60), y1 = v.Y(470);
    ctx.fillStyle = mine ? '#2f7fa6' : th.night ? '#e9d2a4aa' : '#7a5230aa';
    for (let yy = yTop; yy < y0; yy += 7) ctx.fillRect(sx - 1, yy, 2, 2.5);
    const f1 = `700 11px ${FONT}`, w = measureCached(ctx, f1, label) + 16;
    const lx = sx + w > v.W - 8 ? sx - w : sx; ctx.fillStyle = mine ? '#2f7fa6' : '#7a5230'; rr(ctx, lx, y1 - 11, w, 22, 6); ctx.fill();
    ctx.font = f1; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(label, lx + 8, y1 + 4);
  }
  // Fork signpost: subtle wooden trail sign before a High Road / Low Road split (cached sprite on desktop -> 0 per-frame fillText!)
  function forkSign(ctx, v, fk, th) {
    const sx = v.X(fk.x - 360); if (sx < -180 || sx > v.W + 180) return;
    const k = Math.max(0.55, v.k), y0 = v.Y(V.FLOOR) + 4, postH = 84 * k;
    ctx.fillStyle = '#7a5230'; ctx.fillRect(sx - 3 * k, y0 - postH, 6 * k, postH);
    const hiTxt = fk._hi || (fk._hi = '↑ ' + (fk.hi || 'High Road')), loTxt = fk._lo || (fk._lo = '↓ ' + (fk.lo || 'Low Road'));
    const f1 = `700 10.5px ${FONT}`;
    const w = fk._w || (fk._w = Math.ceil(Math.max(measureCached(ctx, f1, hiTxt), measureCached(ctx, f1, loTxt)) + 20));
    const yy = y0 - postH - 36;
    if (useStrips(v.W)) {
      const ck = th.night ? '_cvN' : '_cvD';
      let sp = fk[ck];
      if (!sp) {
        const S = 2, cv = mkCv((w + 4) * S, 42 * S);
        if (cv) {
          const g = cv.getContext('2d'); g.setTransform(S, 0, 0, S, 0, 0);
          g.fillStyle = th.night ? '#2c3d59ee' : '#fffdf7ee'; rr(g, 2, 2, w, 38, 8); g.fill();
          g.strokeStyle = '#d99a1e'; g.lineWidth = 1.4; g.stroke();
          g.font = f1; g.textAlign = 'center';
          g.fillStyle = th.night ? '#ffd45e' : '#9a6c10'; g.fillText(hiTxt, w / 2 + 2, 17);
          g.fillStyle = th.night ? '#cfe0c8' : '#2c6b35'; g.fillText(loTxt, w / 2 + 2, 32);
          sp = { cv, w: w + 4, h: 42 }; fk[ck] = sp;
        }
      }
      if (sp) { ctx.drawImage(sp.cv, sx - sp.w / 2, yy - 2, sp.w, sp.h); return; }
    }
    ctx.fillStyle = th.night ? '#2c3d59ee' : '#fffdf7ee'; rr(ctx, sx - w / 2, yy, w, 38, 8); ctx.fill();
    ctx.strokeStyle = '#d99a1e'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.font = f1; ctx.textAlign = 'center';
    ctx.fillStyle = th.night ? '#ffd45e' : '#9a6c10'; ctx.fillText(hiTxt, sx, yy + 15);
    ctx.fillStyle = th.night ? '#cfe0c8' : '#2c6b35'; ctx.fillText(loTxt, sx, yy + 30);
  }
  // High-speed wind ribbons during Flow 3-5 / boost breakout (pure fillRect — zero WebGL stroke path-mask uploads on Firefox!)
  function windRibbons(ctx, v, t, intensity, th) {
    if (!(intensity > 0.05)) return;
    const { W, H } = v, n = Math.round(4 + intensity * 8);
    ctx.fillStyle = th.night ? `rgba(255,233,138,${0.12 + intensity * 0.22})` : `rgba(255,255,255,${0.18 + intensity * 0.3})`;
    for (let i = 0; i < n; i++) {
      const sp = 900 + hsh(i + 13) * 700;
      const len = (50 + hsh(i + 29) * 90) * (0.6 + intensity * 0.7);
      const x = W - (((t * 0.001 * sp + hsh(i + 7) * 2000) % (W + len + 120)) - 60);
      const y = H * (0.1 + 0.75 * hsh(i + 41));
      const lw = 1.2 + hsh(i + 53) * 1.4;
      ctx.fillRect(x, y - lw * 0.5, len, lw);
    }
  }
  // Pre-baked 64x256 soft sunbeam shaft sprite (64 KB, baked once per light/night mode) so desktop browsers
  // (especially Firefox DrawTargetWebgl) render swaying Canopy Fever beams as pure GPU textured quads with ZERO path-cache uploads!
  const RAY_SPR = {};
  function raySprite(night) {
    const key = night ? 'n' : 'd';
    if (RAY_SPR[key] !== undefined) return RAY_SPR[key];
    const cv = mkCv(64, 256); if (!cv) { RAY_SPR[key] = null; return null; }
    const g = cv.getContext('2d'), col = night ? '214,226,255' : '255,214,120';
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, `rgba(${col},1)`);
    gr.addColorStop(0.5, `rgba(${col},0.55)`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(32, 0); g.lineTo(62, 256); g.lineTo(2, 256); g.closePath(); g.fill();
    RAY_SPR[key] = cv; return cv;
  }
  // Canopy Fever (flow 5 only): GPU-quad sunbeam shafts on desktop (0 path-cache fallback) + 4-edge perimeter glow
  function flowRays(ctx, v, t, lvl, fever, th, beat) {
    if (!(lvl > 0.01) && !(fever > 0.01)) return;
    const { W, H } = v, sx = W * 0.74, col = th.night ? '214,226,255' : '255,214,120';
    const L1 = Math.hypot(W, H) * 0.92, L2 = L1 * 0.5;
    const baseA = (th.night ? 0.045 : 0.075) * lvl + (th.night ? 0.025 : 0.04) * fever;
    if (baseA > 0.003) {
      const sp = useStrips(W) ? raySprite(th.night) : null;
      if (sp) {
        // Incremental rotation inside 1 save/restore (eliminates 6 inner save/restore pairs per frame!)
        ctx.save(); ctx.globalAlpha = baseA; ctx.translate(sx, -40);
        let prevAng = 0;
        for (let i = 0; i < 6; i++) {
          const sway = Math.sin(t / (2600 + i * 410) + i * 1.7) * 0.07, ang = 2.05 + i * 0.13 + sway - Math.PI / 2, wd = (0.042 + 0.028 * hsh(i + 61)) * (1 + 0.2 * fever);
          const bw = 2 * L1 * Math.tan(wd);
          ctx.rotate(ang - prevAng); prevAng = ang;
          ctx.drawImage(sp, -bw * 0.5, 0, bw, L1);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = `rgb(${col})`;
        const nRays = IS_IOS ? 4 : 6;
        const drawTier = (L, alpha) => {
          ctx.globalAlpha = alpha; ctx.beginPath();
          for (let i = 0; i < nRays; i++) {
            const sway = Math.sin(t / (2600 + i * 410) + i * 1.7) * 0.07, ang = 2.05 + i * (IS_IOS ? 0.19 : 0.13) + sway, wd = (0.042 + 0.028 * hsh(i + 61)) * (1 + 0.2 * fever);
            ctx.moveTo(sx, -40);
            ctx.lineTo(sx + Math.cos(ang - wd) * L, -40 + Math.sin(ang - wd) * L);
            ctx.lineTo(sx + Math.cos(ang + wd) * L, -40 + Math.sin(ang + wd) * L);
            ctx.closePath();
          }
          ctx.fill();
        };
        drawTier(L1, baseA * (IS_IOS ? 0.65 : 0.45));
        if (!IS_IOS) drawTier(L2, baseA * 0.55);
      }
    }
    if (fever > 0.01) {
      const b = beat == null ? 0.5 : beat, a = (th.night ? 0.18 : 0.24) * fever * (0.65 + 0.35 * b);
      const e = feverEdges(ctx, W, H, th.night), bw = e.b;
      ctx.globalAlpha = a;
      ctx.fillStyle = e.top; ctx.fillRect(0, 0, W, bw);
      ctx.fillStyle = e.bot; ctx.fillRect(0, H - bw, W, bw);
      if (!IS_IOS) {
        ctx.fillStyle = e.left; ctx.fillRect(0, 0, bw, H);
        ctx.fillStyle = e.right; ctx.fillRect(W - bw, 0, bw, H);
      }
    }
    ctx.globalAlpha = 1;
  }
  function edgePulse(ctx, W, H, night, amt) {
    if (!(amt > 0.01)) return;
    const e = feverEdges(ctx, W, H, night), bw = e.b;
    ctx.globalAlpha = Math.min(0.65, amt);
    ctx.fillStyle = e.top; ctx.fillRect(0, 0, W, bw);
    ctx.fillStyle = e.bot; ctx.fillRect(0, H - bw, W, bw);
    ctx.fillStyle = e.left; ctx.fillRect(0, 0, bw, H);
    ctx.fillStyle = e.right; ctx.fillRect(W - bw, 0, bw, H);
    ctx.globalAlpha = 1;
  }
  // Release telegraph: the stretch of your CURRENT swing where letting go is a Perfect, drawn on your real future path
  // (pts = world x,y pairs from the engine's own prediction). near 0..1 = how soon you get there, inside = you're in it.
  function sweetPath(ctx, v, pts, o) {
    o = o || {};
    const from = o.from || 0;
    if (!pts || pts.length - from < 2) return;
    const len = pts.length - from;
    const k = Math.max(0.6, v.k), near = o.near || 0, inside = !!o.inside, pulse = 0.5 + 0.5 * Math.sin((o.t || 0) / 85);
    const step = len > 24 ? 4 : 2, lastI = pts.length - 2;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Build the swing arc path ONCE and stroke 3x (Canvas2D stroke preserves current path -> 3x-6x fewer path calls!)
    ctx.beginPath(); ctx.moveTo(v.X(pts[from]), v.Y(pts[from + 1]));
    let lastDrawn = from;
    for (let i = from + step; i <= lastI; i += step) { ctx.lineTo(v.X(pts[i]), v.Y(pts[i + 1])); lastDrawn = i; }
    if (lastDrawn < lastI) ctx.lineTo(v.X(pts[lastI]), v.Y(pts[lastI + 1]));
    else if (len === 2) ctx.lineTo(v.X(pts[from]) + 0.1, v.Y(pts[from + 1]));
    const lw = 9 * k * (inside ? 1.15 + pulse * 0.2 : 0.8 + 0.3 * near), base = o.strength == null ? 1 : o.strength;
    // a dark under-stroke so gold reads on a pale dawn sky as well as at night
    ctx.globalAlpha = base * (0.18 + 0.2 * near + (inside ? 0.12 : 0)); ctx.strokeStyle = o.night ? '#000000' : '#5a4210'; ctx.lineWidth = lw + 4; ctx.stroke();
    ctx.globalAlpha = base * (0.22 + 0.35 * near + (inside ? 0.25 + 0.15 * pulse : 0)); ctx.strokeStyle = '#ffce54'; ctx.lineWidth = lw * 2.1; ctx.stroke();
    ctx.globalAlpha = base * (0.55 + 0.4 * near); ctx.strokeStyle = inside ? '#fff2c4' : '#ffd45e'; ctx.lineWidth = lw * 0.55; ctx.stroke();
    // a notch where the window opens, so you can see it coming
    const x0 = v.X(pts[from]), y0 = v.Y(pts[from + 1]); ctx.globalAlpha = base * (0.5 + 0.5 * near); ctx.fillStyle = '#fff6d8'; ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x0, y0, (3.2 + 1.6 * near) * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // ---------- THE DIVE: Pre-baked Reddit Post Wall + 12-Shard Sub-Rect Blits (ZERO per-frame fillText / vector polygons!) ----------
  function warmThemes(courses, W) {
    if (!useStrips(W) || !Array.isArray(courses)) return;
    for (const c of courses) if (c) stripsOf(themeOf(c));
  }
  // Force Safari/WebKit Metal GPU upload of pre-baked strip & wall IOSurfaces on frame 1 (before first press)
  // so shattering into a new layer triggers ZERO synchronous VRAM texture uploads mid-flight!
  function uploadWarm(ctx, courses, walls, W, extraTags) {
    if (!ctx) return;
    if (useStrips(W) && Array.isArray(courses)) {
      const seen = new Set();
      for (const c of courses) {
        if (!c) continue;
        const th = themeOf(c); if (seen.has(th)) continue; seen.add(th);
        const st = stripsOf(th);
        if (st) {
          for (const k of ['sky', 'far', 'mid', 'near', 'can', 'gnd']) {
            const item = st[k], img = item && (item.cv || item);
            if (img && img.width) ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
          }
        }
        const ps = podSprite(th);
        if (ps) ctx.drawImage(ps, 0, 0, 1, 1, 0, 0, 1, 1);
      }
      for (const night of [false, true]) {
        const sp = raySprite(night);
        if (sp) ctx.drawImage(sp, 0, 0, 1, 1, 0, 0, 1, 1);
      }
      const spr = sharedSprites();
      if (spr) {
        for (const k of ['bob', 'acorn', 'ball', 'leafRing', 'leafBody', 'firefly']) {
          if (spr[k]) ctx.drawImage(spr[k], 0, 0, 1, 1, 0, 0, 1, 1);
        }
      }
      const at = partAtlas();
      if (at) ctx.drawImage(at, 0, 0, 1, 1, 0, 0, 1, 1);
      for (const night of [false, true]) {
        for (const fv of [false, true]) {
          const cp = clockPillSprite(night, fv);
          if (cp) ctx.drawImage(cp.cv, 0, 0, 1, 1, 0, 0, 1, 1);
        }
      }
      // Pre-warm common hedgehog body sprites (neutral + hang + joy + Flow 3-5 ruffle phases) so GPU never uploads mid-flight
      for (const [fc, hg, rf] of [['', false, 0], ['', true, 0], ['joy', false, 0], ['focus', true, 0], ['', false, 1], ['', false, 2], ['', true, 1], ['', true, 2]]) {
        const hs = hedgeBodySprite(fc, false, '', hg, rf);
        if (hs) ctx.drawImage(hs.cv, 0, 0, 1, 1, 0, 0, 1, 1);
      }
      const spHat = hatSprite('sprig');
      if (spHat) ctx.drawImage(spHat.cv, 0, 0, 1, 1, 0, 0, 1, 1);
    }
    if (ctx.canvas && ctx.canvas.height && W > 0) {
      const dpr0 = Math.min(2, root.devicePixelRatio || 1), H0 = ctx.canvas.height / dpr0;
      feverEdges(ctx, W, H0, false);
      feverEdges(ctx, W, H0, true);
    }
    if (Array.isArray(walls)) {
      for (const w of walls) if (w && w.cv) ctx.drawImage(w.cv, 0, 0, 1, 1, 0, 0, 1, 1);
    }
    if (extraTags && typeof extraTags.forEach === 'function') {
      extraTags.forEach(tg => { if (tg && tg.cv) ctx.drawImage(tg.cv, 0, 0, 1, 1, 0, 0, 1, 1); });
    }
  }
  // Pure vector canvas glyphs for pre-baked walls & luggage tags (zero emoji rendering variance across OSes)
  function drawCrownVec(g, cx, cy, sz, col) {
    g.save(); g.translate(cx, cy); g.fillStyle = col;
    g.beginPath();
    g.moveTo(-sz * 0.55, sz * 0.34); g.lineTo(-sz * 0.65, -sz * 0.24); g.lineTo(-sz * 0.22, sz * 0.06);
    g.lineTo(0, -sz * 0.44); g.lineTo(sz * 0.22, sz * 0.06); g.lineTo(sz * 0.65, -sz * 0.24);
    g.lineTo(sz * 0.55, sz * 0.34); g.closePath(); g.fill();
    g.fillRect(-sz * 0.55, sz * 0.42, sz * 1.1, sz * 0.14);
    g.restore();
  }
  function drawShieldVec(g, cx, cy, sz, col) {
    g.save(); g.translate(cx, cy); g.strokeStyle = col; g.lineWidth = 1.35; g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, -sz * 0.5); g.lineTo(sz * 0.44, -sz * 0.3); g.lineTo(sz * 0.38, sz * 0.12);
    g.quadraticCurveTo(0, sz * 0.54, 0, sz * 0.54);
    g.quadraticCurveTo(0, sz * 0.54, -sz * 0.38, sz * 0.12);
    g.lineTo(-sz * 0.44, -sz * 0.3); g.closePath(); g.stroke();
    g.restore();
  }
  function drawStarVec(g, cx, cy, r, col) {
    g.save(); g.translate(cx, cy); g.fillStyle = col; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr0 = i % 2 === 0 ? r : r * 0.44;
      if (i === 0) g.moveTo(Math.cos(a) * rr0, Math.sin(a) * rr0);
      else g.lineTo(Math.cos(a) * rr0, Math.sin(a) * rr0);
    }
    g.closePath(); g.fill(); g.restore();
  }
  function drawRockVec(g, cx, cy, sz, col) {
    g.save(); g.translate(cx, cy); g.fillStyle = col; g.beginPath();
    g.moveTo(-sz * 0.55, sz * 0.35); g.lineTo(-sz * 0.45, -sz * 0.25); g.lineTo(-sz * 0.08, -sz * 0.48);
    g.lineTo(sz * 0.36, -sz * 0.3); g.lineTo(sz * 0.56, sz * 0.35); g.closePath(); g.fill();
    g.restore();
  }
  // Paper-notice Dive Wall (pre-baked ONCE per layer; zero per-frame fillText, zero canvas emoji)
  function bakeWall(meta, th, dpr) {
    if (typeof document === 'undefined' || !meta) return null;
    const S = Math.min(2, dpr || 1), w = 172, h = 620;
    const cv = mkCv(w * S, h * S); if (!cv) return null;
    const g = cv.getContext('2d');
    g.setTransform(S, 0, 0, S, 0, 0);
    const dark = !!(th && th.night), cracks = meta.cracks || 0, isBedrock = !!meta.bedrock;
    const DISP = '"Fraunces", Georgia, "Times New Roman", serif';
    const paper = isBedrock ? '#2b251e' : (dark ? '#d8cfbb' : '#f3ecdc');
    const border = isBedrock ? '#b08952' : '#5a3f26';
    const ink = isBedrock ? '#f3ecdc' : '#2b2418';
    const ink2 = isBedrock ? '#c8bc9f' : '#5e5240';
    const hairline = isBedrock ? 'rgba(243,236,220,0.22)' : 'rgba(43,36,24,0.22)';

    // Archival paper sheet + dark wood frame
    g.fillStyle = paper;
    rr(g, 8, 12, w - 16, h - 24, 6); g.fill();
    g.strokeStyle = border; g.lineWidth = 2; g.stroke();
    // Brass corner tacks
    for (const [tx, ty] of [[20, 24], [w - 20, 24]]) {
      g.fillStyle = isBedrock ? '#d4a96a' : '#c89b44';
      g.beginPath(); g.arc(tx, ty, 3.6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = isBedrock ? '#6c4d19' : '#6c4d19'; g.lineWidth = 1; g.stroke();
    }

    // Subreddit kicker
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = ink2; g.font = `700 9px ${FONT}`;
    g.fillText(String(meta.sub || 'r/Vineswing').toUpperCase().slice(0, 18), w / 2, 42);

    // Date between two hairlines
    g.strokeStyle = hairline; g.lineWidth = 1;
    g.beginPath(); g.moveTo(24, 54); g.lineTo(w - 24, 54); g.moveTo(24, 78); g.lineTo(w - 24, 78); g.stroke();
    const dateTxt = isBedrock ? (meta.dateStr ? `Bedrock · ${meta.dateStr}` : 'Bedrock') : (meta.dateStr || 'Today');
    g.fillStyle = ink; g.font = `italic 400 13px ${DISP}`;
    g.fillText(dateTxt.slice(0, 18), w / 2, 70);

    // Course Title (Fraunces 600, wrapped up to 2 lines by measured width)
    g.font = `600 18.5px ${DISP}`; g.fillStyle = ink;
    const words = String(meta.title || 'Post Wall').split(' '), lines = [''];
    for (const wd of words) {
      const cur = lines[lines.length - 1], nxt = (cur ? cur + ' ' : '') + wd;
      if (g.measureText(nxt).width > w - 42 && cur && lines.length < 2) lines.push(wd);
      else lines[lines.length - 1] = nxt;
    }
    const titleY0 = lines.length > 1 ? 108 : 118;
    lines.forEach((ln, i) => g.fillText(ellip(g, ln, w - 40), w / 2, titleY0 + i * 23));

    // Destination line
    const sub2 = isBedrock ? 'FINAL WALL' : (meta.nextDate ? `THROUGH TO ${String(meta.nextDate).toUpperCase()}` : 'BREAK THROUGH');
    g.font = `700 9.5px ${FONT}`;
    g.fillStyle = isBedrock ? '#d4a96a' : '#b8410f';
    g.fillText(sub2.slice(0, 22), w / 2, 160);

    // Owner nameplate (double hairline, no box, vector crown + shield)
    const ow = meta.owner && meta.owner.by ? meta.owner : null;
    const y0 = 186, y1 = 294;
    if (ow) {
      const ruleCol = isBedrock ? '#d4a96a' : (ow.mine ? '#225b30' : '#8a5607');
      g.strokeStyle = ruleCol; g.lineWidth = 1;
      g.beginPath();
      g.moveTo(24, y0); g.lineTo(w - 24, y0);
      g.moveTo(24, y0 + 3); g.lineTo(w - 24, y0 + 3);
      g.moveTo(24, y1); g.lineTo(w - 24, y1);
      g.moveTo(24, y1 + 3); g.lineTo(w - 24, y1 + 3);
      g.stroke();
      drawCrownVec(g, w / 2, y0 + 22, 14, ruleCol);
      g.font = `700 9px ${FONT}`; g.fillStyle = ruleCol;
      g.fillText(ow.mine ? 'Y O U R S' : 'H E L D   B Y', w / 2, y0 + 43);
      g.font = `italic 600 16px ${DISP}`; g.fillStyle = ink;
      g.fillText(ellip(g, 'u/' + ow.by, w - 44), w / 2, y0 + 68);
      // Time + vector shield + defenses
      g.font = `700 11px ${FONT}`; g.fillStyle = ink2;
      const stat1 = `${(+ow.t || 0).toFixed(2)}s  `, stat2 = `${ow.defenses || 0} held off`;
      const w1 = g.measureText(stat1).width, w2 = g.measureText(stat2).width, tot = w1 + 14 + w2;
      if (tot <= w - 40) {
        const sx = (w - tot) / 2;
        g.textAlign = 'left';
        g.fillText(stat1, sx, y0 + 91);
        drawShieldVec(g, sx + w1 + 5, y0 + 87, 10, ink2);
        g.fillText(stat2, sx + w1 + 14, y0 + 91);
        g.textAlign = 'center';
      } else {
        g.fillText(ellip(g, `${(+ow.t || 0).toFixed(2)}s · ${ow.defenses || 0} held off`, w - 42), w / 2, y0 + 91);
      }
    } else {
      g.strokeStyle = hairline; g.lineWidth = 1;
      g.beginPath(); g.moveTo(32, y0 + 18); g.lineTo(w - 32, y0 + 18); g.moveTo(32, y0 + 78); g.lineTo(w - 32, y0 + 78); g.stroke();
      if (isBedrock) drawRockVec(g, w / 2, y0 + 40, 14, '#d4a96a');
      g.font = `italic 400 12.5px ${DISP}`; g.fillStyle = ink2;
      g.fillText(isBedrock ? 'Bottom of the Dive' : 'Unclaimed post', w / 2, y0 + (isBedrock ? 64 : 46));
      if (!isBedrock) {
        g.font = `700 9.5px ${FONT}`; g.fillStyle = ink2;
        g.fillText('First finish takes it', w / 2, y0 + 64);
      }
    }

    if (meta.breaches > 0) {
      g.textAlign = 'center';
      g.font = `700 10.5px ${FONT}`; g.fillStyle = isBedrock ? '#d4a96a' : ink2;
      g.fillText(`${meta.breaches} broke through`, w / 2, h - 38);
    }
    if (cracks >= 1) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const strokeCracks = (col, lw) => {
        g.strokeStyle = col; g.lineWidth = lw;
        const drawCrack = (x0, y0c, pts) => { g.beginPath(); g.moveTo(x0, y0c); for (const [dx, dy] of pts) g.lineTo(x0 + dx, y0c + dy); g.stroke(); };
        drawCrack(10, 326, [[34, -18], [62, 14], [96, -24], [122, 8]]);
        drawCrack(10, 384, [[40, 22], [78, 8], [104, 38]]);
        if (cracks >= 2) {
          drawCrack(10, 178, [[38, 28], [86, 12], [134, 44]]);
          drawCrack(10, 465, [[46, -32], [92, -12], [136, -42]]);
          drawCrack(68, 336, [[22, 62], [-8, 118]]);
        }
      };
      if (cracks >= 2) {
        strokeCracks(isBedrock ? '#0d1522' : '#2a170c', 5.2);
        strokeCracks('#eab443', 2.2);
      } else {
        strokeCracks(isBedrock ? '#d4a96a' : '#3a2216', 2.4);
      }
    }
    return { cv, w, h, S, cracks, key: meta.key || '' };
  }
  function drawWall(ctx, v, cc, wallTex, glowAmt) {
    if (!wallTex || !wallTex.cv) return;
    const x = v.X(cc.len + 26), y = v.Y(V.FLOOR - 620), dw = wallTex.w * v.k, dh = wallTex.h * v.k;
    if (x > v.W + 120 || x + dw < -120) return;
    if (glowAmt > 0.02) {
      const ready = glowAmt >= 0.55;
      ctx.globalAlpha = Math.min(0.88, glowAmt * 0.78);
      ctx.fillStyle = ready ? '#ffd45e' : '#ff6b2b';
      ctx.fillRect(x - (ready ? 12 : 8) * v.k, y + 16 * v.k, (ready ? 18 : 12) * v.k, dh - 32 * v.k);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(wallTex.cv, x, y, dw, dh);
  }
  function drawShards(ctx, v, shards, wallTex) {
    if (!shards || !shards.length || !wallTex || !wallTex.cv) return;
    const S = wallTex.S;
    for (const sh of shards) {
      const a = Math.max(0, 1 - sh.t / sh.d); if (a <= 0.01) continue;
      const sx = v.X(sh.x), sy = v.Y(sh.y), dw = sh.sw * v.k, dh = sh.sh * v.k;
      if (sx < -140 || sx > v.W + 140 || sy < -140 || sy > v.H + 140) continue;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(sx, sy); ctx.rotate(sh.rot);
      ctx.drawImage(wallTex.cv, sh.ox * S, sh.oy * S, sh.sw * S, sh.sh * S, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function drawEntryScars(ctx, v, scars, th) {
    const x = v.X(18); if (x < -80 || x > v.W + 80) return;
    const k = Math.max(0.55, v.k);
    ctx.fillStyle = th.night ? 'rgba(255,212,94,0.28)' : 'rgba(255,69,0,0.24)';
    ctx.fillRect(x - 12 * k, v.Y(80), 8 * k, (V.FLOOR - 120) * k);
    if (scars && scars.length) {
      ctx.fillStyle = th.night ? 'rgba(255,226,122,0.75)' : 'rgba(255,90,32,0.72)';
      for (const sc of scars) {
        const sy = v.Y(sc.y), len = Math.min(44, 12 + Math.sqrt(sc.n || 1) * 7) * k;
        ctx.fillRect(x - 6 * k, sy - 2.5 * k, len, 5 * k);
      }
    }
  }

  // Reusable visible-hook scratch buffer for batched stem & peg rendering (zero per-frame array allocation)
  const VIS_HK = [], VIS_X = new Float32Array(64), VIS_Y = new Float32Array(64), VIS_I = new Int16Array(64);
  const VIS_AC_X = new Float32Array(32), VIS_AC_Y = new Float32Array(32);

  // full course; o = {t (ms), simT (s), target, hook, hookFlash, squash, acornsGot, leavesUsed, snapped, falls, signs, shakeHook, wallTex, wallGlow, entryScars}
  function world(ctx, v, c, cc, o) {
    o = o || {}; const t = o.t || 0, simT = o.simT || 0, k = v.k, th = o.theme || themeOf(c);
    if (!(k > 0.02) || !(v.W > 0)) return; // not laid out yet (a zero scale would never finish the tiling loops)
    backdrop(ctx, v, th, t, o.cssSky, o.hero); canopy(ctx, v, th);
    if (c && c._diveLayer) drawEntryScars(ctx, v, o.entryScars, th); else stump(ctx, v);
    if (o.wind) windRibbons(ctx, v, t, o.wind, th);
    const pills = cc.pillars, hangs = cc.hangs, mush = cc.mush, leaves = cc.leaves, balls = cc.balls, knots = cc.knots, hooks = cc.hooks, acorns = cc.acorns;
    drawBrambleBars(ctx, v, pills, hangs, th);
    for (let i = 0; i < mush.length; i++) mushroom(ctx, v, mush[i], o.squash && o.squash[i]);
    if (cc.fork && !o.noFork) forkSign(ctx, v, cc.fork, th);
    if (o.signs) for (let i = 0; i < o.signs.length; i++) { const s = o.signs[i]; sign(ctx, v, s.x, s.text, s.votes, th, s.alpha); }
    if (c && c.relay) {
      const segs = c.relay.segs;
      for (let i = 0; i < segs.length; i++) {
        if (i > 0 || segs.length === 1) {
          const sg = segs[i], who = o.segAuthor ? o.segAuthor(sg) : 'u/' + sg.by;
          relayMark(ctx, v, sg.x0, `part ${i + 1} · ${who}${o.relayKill && o.relayKill[i] != null ? ` · ☠ ${o.relayKill[i]}%` : ''}`, th, sg.by === (o.me || ''));
        }
      }
    }
    if (o.lock) { ctx.fillStyle = th.night ? '#00000055' : '#ffffff55'; ctx.fillRect(0, 0, Math.max(0, v.X(o.lock)), v.H); }
    // fall marks: batched into 1 single path/stroke (zero per-mark globalAlpha/beginPath churn!)
    if (o.falls && o.falls.length) {
      const kk = Math.max(0.6, k), yy = v.Y(V.FLOOR) - 30 * k;
      let anyF = false;
      for (let i = 0; i < o.falls.length; i++) {
        const f = o.falls[i], x = v.X(f.x); if (x < -30 || x > v.W + 30) continue;
        if (!anyF) { anyF = true; ctx.globalAlpha = 0.45; ctx.strokeStyle = th.night ? '#e9b8b0' : '#5b2a1e'; ctx.lineWidth = 2 * kk; ctx.beginPath(); }
        const r = Math.min(9, 2.5 + Math.sqrt(f.n)) * kk;
        ctx.moveTo(x - r, yy - r); ctx.lineTo(x + r, yy + r); ctx.moveTo(x + r, yy - r); ctx.lineTo(x - r, yy + r);
      }
      if (anyF) { ctx.stroke(); ctx.globalAlpha = 1; }
    }
    for (let i = 0; i < leaves.length; i++) leaf(ctx, v, leaves[i], t, o.leavesUsed & (1 << i));
    for (let i = 0; i < balls.length; i++) ball(ctx, v, balls[i], t);
    if (knots) for (let i = 0; i < knots.length; i++) { const n0 = knots[i], x = v.X(n0.x); if (x > -60 && x < v.W + 60) knotArt(ctx, x, v.Y(n0.y), k, th, false, { top: Math.max(-4, v.Y(canopyY(n0.x) - 4)) }); }
    if (o.tvStubs) for (let i = 0; i < o.tvStubs.length; i++) vineStub(ctx, v, o.tvStubs[i], th);
    if (cc.tvn) threadVines(ctx, v, cc, o, t, th);

    // Collect visible hooks once, then draw: (1) ALL stems in 1 single stroke, (2) pods via GPU sprites on desktop OR 4 batched fills on mobile!
    let nVis = 0;
    const snapped = o.snapped || 0, W = v.W, kIdx = o.kickIdx != null ? o.kickIdx : -1, kOff = o.kickY || 0;
    for (let i = 0; i < hooks.length; i++) {
      const h = hooks[i];
      if (h.tv) continue; // Thread Vines draw themselves (threadVines)
      if (h.tw != null && snapped && (snapped & (1 << h.tw))) continue;
      const x = v.X(h.x); if (x < -80 || x > W + 80) continue;
      const py = (V.hookPosY ? V.hookPosY(h, simT) : V.hookPos(h, simT)[1]) + (i === kIdx ? kOff : 0);
      if (nVis < 64) { VIS_HK[nVis] = h; VIS_X[nVis] = x; VIS_Y[nVis] = v.Y(py); VIS_I[nVis] = i; nVis++; }
    }
    if (nVis > 0) {
      // Pass 1: ALL visible canopy stems in 1 single beginPath + stroke
      ctx.strokeStyle = th.stem; ctx.lineWidth = Math.max(1.2, 2.4 * k); ctx.globalAlpha = 0.85;
      ctx.beginPath();
      const tStem = t / 1100;
      for (let j = 0; j < nVis; j++) {
        const h = VIS_HK[j], x = VIS_X[j], y = VIS_Y[j], taut = o.hook === VIS_I[j];
        const sway = taut ? 0 : Math.sin(tStem + h.x * 0.01) * 10 * k;
        const sy0 = Math.max(-4, v.Y((h._cy != null ? h._cy : (h._cy = canopyY(h.x) - 4))));
        ctx.moveTo(x - sway * 0.6, sy0); ctx.quadraticCurveTo(x + sway, (y + sy0) * 0.5, x, y - 10 * k);
      }
      ctx.stroke(); ctx.globalAlpha = 1;

      // Pass 2: Peg bodies — pre-baked 64x64 sprites on Desktop (0 path masks!), or 4-pass batched paths on Mobile/iOS (0 MB VRAM!)
      const useSpr = useStrips(W);
      if (useSpr) {
        const pSpr = podSprite(th), bSpr = sharedSprites().bob, sz = (64 / 1.8) * k, hsz = sz * 0.5;
        for (let j = 0; j < nVis; j++) {
          const h = VIS_HK[j], x = VIS_X[j], y = VIS_Y[j];
          if (h.tw != null) twigArt(ctx, x, y, k, o.hook === VIS_I[j] ? o.shakeHook || 0 : 0);
          else { const sp = h.a ? bSpr : pSpr; if (sp) ctx.drawImage(sp, x - hsz, y - hsz, sz, sz); else pegArt(ctx, x, y, k, h.a ? '#6d4a8a' : th.pod, h.a ? '#9673b3' : th.podHi); }
        }
      } else {
        let hasNorm = false, hasBob = false;
        for (let j = 0; j < nVis; j++) { const h = VIS_HK[j]; if (h.tw != null) twigArt(ctx, VIS_X[j], VIS_Y[j], k, o.hook === VIS_I[j] ? o.shakeHook || 0 : 0); else if (h.a) hasBob = true; else hasNorm = true; }
        const drawBatchedPegs = (isBob, col, hi) => {
          const r11 = 11 * k, r8 = 8 * k, r3 = 3 * k;
          ctx.fillStyle = '#6e8f4a'; ctx.beginPath();
          for (let j = 0; j < nVis; j++) { const h = VIS_HK[j]; if (h.tw != null || !!h.a !== isBob) continue; const x = VIS_X[j] + 9 * k, y = VIS_Y[j] - 10 * k; ctx.moveTo(x + 9 * k, y); ctx.ellipse(x, y, 9 * k, 4 * k, -0.6, 0, Math.PI * 2); }
          ctx.fill();
          ctx.fillStyle = col; ctx.beginPath();
          for (let j = 0; j < nVis; j++) { const h = VIS_HK[j]; if (h.tw != null || !!h.a !== isBob) continue; const x = VIS_X[j], y = VIS_Y[j]; ctx.moveTo(x + r11, y); ctx.arc(x, y, r11, 0, Math.PI * 2); }
          ctx.fill();
          ctx.fillStyle = hi; ctx.beginPath();
          for (let j = 0; j < nVis; j++) { const h = VIS_HK[j]; if (h.tw != null || !!h.a !== isBob) continue; const x = VIS_X[j], y = VIS_Y[j] - 1.5 * k; ctx.moveTo(x + r8, y); ctx.arc(x, y, r8, 0, Math.PI * 2); }
          ctx.fill();
          ctx.fillStyle = '#ffffff55'; ctx.beginPath();
          for (let j = 0; j < nVis; j++) { const h = VIS_HK[j]; if (h.tw != null || !!h.a !== isBob) continue; const x = VIS_X[j] - 3 * k, y = VIS_Y[j] - 4 * k; ctx.moveTo(x + r3, y); ctx.arc(x, y, r3, 0, Math.PI * 2); }
          ctx.fill();
        };
        if (hasNorm) drawBatchedPegs(false, th.pod, th.podHi);
        if (hasBob) drawBatchedPegs(true, '#6d4a8a', '#9673b3');
      }

      // Pass 3: Target ring, Sweet glow, Hook flash (at most 1-2 hooks!)
      const rk = Math.max(0.7, k);
      for (let j = 0; j < nVis; j++) {
        const i = VIS_I[j], x = VIS_X[j], y = VIS_Y[j];
        if (o.target === i) { ctx.strokeStyle = th.night ? '#ffe98a' : '#ffffff'; ctx.globalAlpha = 0.9; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, (20 + Math.sin(t / 140) * 2) * rk, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
        if (o.hook === i && o.sweet) {
          const pulse = 0.5 + 0.5 * Math.sin(t / 70);
          ctx.fillStyle = `rgba(255,212,94,${0.22 + pulse * 0.14})`; ctx.beginPath(); ctx.arc(x, y, (24 + pulse * 5) * rk, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (18 + pulse * 4) * rk, 0, Math.PI * 2); ctx.stroke();
        }
        if (o.hook === i && o.hookFlash) { ctx.strokeStyle = `rgba(255,255,255,${o.hookFlash})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (16 + (1 - o.hookFlash) * 22) * rk, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
    if (o.nemesis && hooks[o.nemesis.hk]) nemesisMark(ctx, v, hooks[o.nemesis.hk], o.nemesis, simT, th);
    if (acorns.length) {
      if (useStrips(W)) {
        for (let i = 0; i < acorns.length; i++) { if (!(o.acornsGot & (1 << i))) acorn(ctx, v, acorns[i], t); }
      } else {
        // Mobile/iOS: batch all visible uncollected acorns into 4 single fills + stem fillRects (0 save/restore!)
        let nAc = 0;
        for (let i = 0; i < acorns.length; i++) {
          if (o.acornsGot & (1 << i)) continue;
          const A = acorns[i], ax = v.X(A.x);
          if (ax < -40 || ax > W + 40) continue;
          if (nAc < 32) { VIS_AC_X[nAc] = ax; VIS_AC_Y[nAc] = v.Y(A.y) + Math.sin(t / 300 + A.x) * 3 * k; nAc++; }
        }
        if (nAc > 0) {
          const r22 = 22 * k, r10 = 10 * k, r12 = 12 * k, r35 = 3.5 * k, r6 = 6 * k;
          ctx.fillStyle = '#ffe9a055'; ctx.beginPath();
          for (let j = 0; j < nAc; j++) { const ax = VIS_AC_X[j], ay = VIS_AC_Y[j]; ctx.moveTo(ax + r22, ay); ctx.arc(ax, ay, r22, 0, Math.PI * 2); }
          ctx.fill();
          ctx.fillStyle = '#d99a2b'; ctx.beginPath();
          for (let j = 0; j < nAc; j++) { const ax = VIS_AC_X[j], ay = VIS_AC_Y[j] + 4 * k; ctx.moveTo(ax + r10, ay); ctx.ellipse(ax, ay, r10, r12, 0, 0, Math.PI * 2); }
          ctx.fill();
          ctx.fillStyle = '#f3c25a'; ctx.beginPath();
          for (let j = 0; j < nAc; j++) { const ax = VIS_AC_X[j] - 3 * k, ay = VIS_AC_Y[j] + 3 * k; ctx.moveTo(ax + r35, ay); ctx.ellipse(ax, ay, r35, r6, 0, 0, Math.PI * 2); }
          ctx.fill();
          ctx.fillStyle = '#7a5230'; ctx.beginPath();
          for (let j = 0; j < nAc; j++) { const ax = VIS_AC_X[j], ay = VIS_AC_Y[j] - 5 * k; ctx.moveTo(ax + r12, ay); ctx.ellipse(ax, ay, r12, r6, 0, 0, Math.PI * 2); }
          ctx.fill();
          for (let j = 0; j < nAc; j++) ctx.fillRect(VIS_AC_X[j] - 1.5 * k, VIS_AC_Y[j] - 14 * k, 3 * k, r6);
        }
      }
    }
    if (o.wallTex) drawWall(ctx, v, cc, o.wallTex, o.wallGlow || 0); else finish(ctx, v, cc.len, o.crossed ? { _crossed: true } : null);
    ground(ctx, v, th);
  }
  // ---------- Thread Vines: community rescue vines (a top-voted fall comment hangs here) ----------
  // Long orange-red strand from the canopy down to a low tip, with the comment as a pre-baked tag under the tip
  // (baked once per vine/state/scale: no per-frame text). Gold when the comment is at +10. It frays near its grab cap.
  const TV_COL = '#ff5a1f', TV_HI = '#ffb08a', TV_GOLD = '#e7a321', TV_GOLD_HI = '#ffe08a';
  function ellip(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    const a = Array.from(text); let lo = 0, hi = a.length;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ctx.measureText(a.slice(0, m).join('') + '…').width <= maxW) lo = m; else hi = m - 1; }
    return a.slice(0, lo).join('').replace(/\s+$/, '') + '…';
  }
  // Luggage-tag Thread Vine card: baked once per vine/state/scale (0 per-frame fillText).
  // meta = {by, text, score, gold, left, cap, fell, mine}; returns {cv, w, h} in CSS px (canvas scaled by s)
  function bakeVineTag(meta, s, night) {
    const p = measureCtx(); if (!p) return null;
    const DISP = '"Fraunces", Georgia, "Times New Roman", serif';
    const w = 186, maxW = w - 26;
    const raw = String(meta.text || '').trim();
    const lns = [];
    if (raw) {
      p.font = `italic 400 12.5px ${DISP}`;
      const words = raw.split(/\s+/);
      lns.push('');
      for (const wd of words) {
        const cur = lns[lns.length - 1], nxt = (cur ? cur + ' ' : '') + wd;
        if (p.measureText(nxt).width > maxW && cur && lns.length < 2) lns.push(wd);
        else lns[lns.length - 1] = nxt;
      }
      for (let li = 0; li < lns.length; li++) lns[li] = ellip(p, lns[li], maxW);
    }
    const h = lns.length > 1 ? 86 : lns.length === 1 ? 70 : 54;
    const cv = mkCv(Math.ceil(w * s), Math.ceil(h * s)); if (!cv) return null;
    const g = cv.getContext('2d'); g.scale(s, s);
    // Peaked luggage tag silhouette (6px peak at strand center, radius-6 corners)
    g.fillStyle = night ? '#e8e0cf' : '#fcfaf4';
    g.beginPath();
    g.moveTo(w / 2, 2);
    g.lineTo(w - 14, 11); g.quadraticCurveTo(w - 4, 11, w - 4, 20);
    g.lineTo(w - 4, h - 9); g.quadraticCurveTo(w - 4, h - 2, w - 11, h - 2);
    g.lineTo(11, h - 2); g.quadraticCurveTo(4, h - 2, 4, h - 9);
    g.lineTo(4, 20); g.quadraticCurveTo(4, 11, 14, 11);
    g.closePath();
    g.fill();
    g.strokeStyle = meta.gold ? '#d99a1e' : '#b8410f';
    g.lineWidth = meta.gold ? 1.6 : (meta.mine ? 1.8 : 1.15);
    g.stroke();
    // Punched eyelet hole
    g.fillStyle = night ? '#1c2a24' : '#e5dcc9';
    g.beginPath(); g.arc(w / 2, 12, 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(43,36,24,0.34)'; g.lineWidth = 0.85; g.stroke();
    // Quote hero (Fraunces italic)
    g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    if (lns.length) {
      g.font = `italic 400 12.5px ${DISP}`; g.fillStyle = '#18231b';
      for (let i = 0; i < lns.length; i++) g.fillText(lns[i], w / 2, 35 + i * 16);
    }
    // Footer: author + score on left; fraying warning on right ONLY when <=5 grabs left
    const footY = h - 12, fraying = meta.left != null && meta.left <= 5;
    const who = `u/${meta.by || 'someone'} · ▲${Math.max(0, meta.score | 0)}`;
    g.font = `700 10px ${FONT}`;
    const frayTxt = fraying ? `fraying · ${meta.left} left` : '';
    const frayW = frayTxt ? g.measureText(frayTxt).width + 6 : 0;
    const xL = meta.gold ? 24 : 12;
    if (meta.gold) drawStarVec(g, 16, footY - 3.5, 4.4, '#d99a1e');
    g.textAlign = 'left'; g.fillStyle = '#5b695f';
    g.fillText(ellip(g, who, w - xL - 12 - frayW), xL, footY);
    if (frayTxt) {
      g.textAlign = 'right'; g.fillStyle = '#b8410f';
      g.fillText(frayTxt, w - 12, footY);
    }
    return { cv, w, h };
  }
  // o.tv = {meta: Map vid -> {left, cap, gold}, tags: Map vid -> baked tag}, o.target / o.hook = hook indices
  function threadVines(ctx, v, cc, o, t, th) {
    const k = v.k, kk = Math.max(0.7, k), tv = o.tv || null, tvIdx = cc.tvIdx, hooks = cc.hooks;
    const count = tvIdx ? tvIdx.length : hooks.length;
    for (let idx = 0; idx < count; idx++) {
      const i = tvIdx ? tvIdx[idx] : idx, h = hooks[i]; if (!h || !h.tv) continue;
      // h.y = the canopy knot you swing from, h.tip = the leafy hammock that catches you (V.VINE_HALF either side)
      const hw = V.VINE_HALF * k, x = v.X(h.x), y = v.Y(h.y), yt = v.Y(h.tip); if (x + hw < -220 || x - hw > v.W + 220) continue;
      const m = tv && tv.meta ? tv.meta.get(h.vid) : null, gold = !!(m && m.gold), left = m ? m.left : 25, cap = m ? m.cap : 25;
      const taut = o.hook === i, sway = taut ? 0 : Math.sin(t / 1300 + h.x * 0.013) * 14 * k;
      const sy0 = Math.max(-4, v.Y((h._cy != null ? h._cy : (h._cy = canopyY(h.x) - 4)))), col = gold ? TV_GOLD : TV_COL, dark = th.night ? '#2a1408' : '#5a2a10';
      // strand: a dark core + bright braid, thinner as it frays. Canopy -> knot always; knot -> hammock unless it's in your hands
      const wear = Math.max(0.35, Math.min(1, left / Math.max(1, cap) + 0.25)), lw = Math.max(2, 4.6 * k * wear), lb = Math.max(1.3, 2.6 * k * wear);
      const hx = x + sway * 0.6, hy = yt - V.VINE_UP * 0.35 * k; // the hammock hangs off the strand's end
      ctx.lineCap = 'round';
      // Build strand + hammock path ONCE and stroke twice (core + bright braid, 0 per-vine tuple allocations!)
      ctx.beginPath();
      ctx.moveTo(x - sway * 0.3, sy0); ctx.quadraticCurveTo(x + sway * 0.4, (y + sy0) * 0.5, x, y);
      if (!taut) {
        ctx.quadraticCurveTo(x + sway, (y + hy) * 0.5, hx, hy);
        ctx.moveTo(hx - hw, hy - 8 * k); ctx.quadraticCurveTo(hx, yt + 34 * k, hx + hw, hy - 8 * k);
      }
      ctx.strokeStyle = dark; ctx.globalAlpha = 0.55; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = col; ctx.globalAlpha = 0.95; ctx.lineWidth = lb; ctx.stroke();
      if (!taut) { // leaves along the hammock batched into 1 single path/fill (lightweight quads on iOS: zero rotated ellipse overhead!)
        ctx.fillStyle = th.night ? '#4f7a3a' : '#6e9f45'; ctx.globalAlpha = 0.9;
        const r7 = 7 * k, r34 = 3.4 * k, hy8 = hy - 8 * k, yt34 = yt + 34 * k, nL = IS_IOS ? 5 : 7;
        ctx.beginPath();
        for (let j = 0; j < nL; j++) {
          const u = (j + 0.5) / nL, om = 1 - u, lx = hx - hw + 2 * hw * u, ly = hy8 * om * om + 2 * om * u * yt34 + u * u * hy8 + 4 * k;
          if (IS_IOS) {
            const cs = 0.76, sn = (j & 1 ? 0.64 : -0.64);
            ctx.moveTo(lx + cs * r7, ly + sn * r7); ctx.lineTo(lx - sn * r34, ly + cs * r34);
            ctx.lineTo(lx - cs * r7, ly - sn * r7); ctx.lineTo(lx + sn * r34, ly - cs * r34); ctx.closePath();
          } else {
            ctx.moveTo(lx + r7, ly); ctx.ellipse(lx, ly, r7, r34, (j & 1 ? 0.7 : -0.7), 0, Math.PI * 2);
          }
        }
        ctx.fill();
      }
      if (left <= 5) { // frayed fibres near the top
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, 1.2 * k); ctx.globalAlpha = 0.8;
        const fy = sy0 + (y - sy0) * 0.4;
        ctx.beginPath(); ctx.moveTo(x - sway * 0.1, fy); ctx.lineTo(x - sway * 0.1 - 7 * k, fy + 10 * k); ctx.moveTo(x - sway * 0.1, fy); ctx.lineTo(x - sway * 0.1 + 8 * k, fy + 7 * k); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
      // the knot: a small tie, deliberately unlike a pod (you can't reach for it; the hammock is what catches you)
      ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(x, y, 6.5 * k, 4.5 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, 2 * k); ctx.stroke();
      if (taut && o.hookFlash) { ctx.strokeStyle = `rgba(255,176,138,${o.hookFlash})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (16 + (1 - o.hookFlash) * 26) * kk, 0, Math.PI * 2); ctx.stroke(); }
      const tg = tv && tv.tags ? tv.tags.get(h.vid) : null;
      if (tg && tg.cv) {
        const sc = Math.max(0.72, Math.min(1.1, k)), dw = tg.w * sc, dh = tg.h * sc;
        // never cover a hazard: decided ONCE per vine in world units (a generous box), so the tag never flips sides mid-zoom
        if (h._tagUp == null) { const bw = 110, top = h.tip - V.VINE_UP - 150, bot = h.tip - V.VINE_UP + 10; h._tagUp = cc.pillars.some(p => p.x + V.PW > h.x - bw && p.x < h.x + bw && p.y < bot) || cc.balls.some(b => Math.abs(b.x - h.x) < bw + 30 && b.y + 30 > top && b.y - 30 < bot); }
        // the tag sits on the strand just above the hammock (where your eye is when you're falling); higher up if thorns are there
        const ty = h._tagUp || taut ? y - dh - 22 * kk : v.Y(h.tip - V.VINE_UP) - dh - 26 * k; // swinging on it: above the knot, off your rope
        ctx.globalAlpha = IS_IOS || taut ? 1 : 0.94; ctx.drawImage(tg.cv, x - dw / 2, ty, dw, dh); ctx.globalAlpha = 1;
      }
    }
  }
  // a vine that snapped (or whose comment was deleted): a short frayed stump hanging from the canopy, nothing to grab
  function vineStub(ctx, v, sb, th) {
    const x = v.X(sb.x); if (x < -60 || x > v.W + 60) return;
    const k = v.k, sy0 = Math.max(-4, v.Y(canopyY(sb.x) - 4)), y1 = sy0 + 120 * k;
    ctx.strokeStyle = sb.why === 'deleted' ? (th.night ? '#6b6b6b' : '#9a8f80') : (th.night ? '#8a4a2a' : '#c0643a');
    ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(1.2, 2.4 * k); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, sy0); ctx.lineTo(x + 2 * k, y1); ctx.moveTo(x + 2 * k, y1); ctx.lineTo(x - 5 * k, y1 + 9 * k); ctx.moveTo(x + 2 * k, y1); ctx.lineTo(x + 8 * k, y1 + 7 * k); ctx.stroke();
    ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  }
  // Today's Nemesis Vine: a small warm tally tag on the pod that claimed the most real runners today. It carries the vine's
  // public number (#N), so it reads as the same "Vine #N" the thread and the fall line talk about. One tag, never more.
  function nemesisMark(ctx, v, h, nem, simT, th) {
    const py = V.hookPosY ? V.hookPosY(h, simT) : V.hookPos(h, simT)[1], x = v.X(h.x), y = v.Y(py), k = Math.max(0.7, v.k); if (x < -90 || x > v.W + 90) return;
    const text = nem._tx || (nem._tx = `☠ #${nem.vine} ${nem.pct}%`);
    if (useStrips(v.W)) {
      const ck = th.night ? '_cvN' : '_cvD';
      let sp = nem[ck];
      if (!sp) {
        const S = 2, f1 = `700 11px ${FONT}`, tg = measureCtx();
        if (tg) {
          const tw = Math.ceil(measureCached(tg, f1, text)), w = tw + 14, hh = 18;
          const cv = mkCv(w * S, hh * S), g = cv.getContext('2d');
          g.setTransform(S, 0, 0, S, 0, 0);
          g.fillStyle = th.night ? '#c8452f' : '#8e2f3a'; rr(g, 0, 0, w, hh, hh / 2); g.fill();
          g.font = f1; g.fillStyle = '#fff3e0'; g.textAlign = 'left'; g.fillText(text, 7, hh * 0.72);
          sp = { cv, w, h: hh }; nem[ck] = sp;
        }
      }
      if (sp) {
        const dw = sp.w * k, dh = sp.h * k, bx = x + 14 * k, by = y - 34 * k;
        ctx.globalAlpha = 0.9; ctx.strokeStyle = th.night ? '#e9b8b099' : '#8e2f3a88'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x + 6 * k, y - 8 * k); ctx.lineTo(bx + 4 * k, by + dh); ctx.stroke();
        ctx.drawImage(sp.cv, bx, by, dw, dh); ctx.globalAlpha = 1; return;
      }
    }
    const fs = 10;
    ctx.font = `700 ${fs}px ${FONT}`;
    if (nem._fs !== fs) { nem._fs = fs; nem._tw = ctx.measureText(text).width; }
    const w = nem._tw + 12 * k, hh = 17 * k, bx = x + 14 * k, by = y - 34 * k;
    ctx.globalAlpha = 0.9; ctx.strokeStyle = th.night ? '#e9b8b099' : '#8e2f3a88'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 6 * k, y - 8 * k); ctx.lineTo(bx + 4 * k, by + hh); ctx.stroke();
    ctx.fillStyle = th.night ? '#c8452f' : '#8e2f3a'; rr(ctx, bx, by, w, hh, hh / 2); ctx.fill();
    ctx.fillStyle = '#fff3e0'; ctx.textAlign = 'left'; ctx.fillText(text, bx + 6 * k, by + hh * 0.72); ctx.globalAlpha = 1;
  }
  // the vine: a shoot animation (u 0..1), a little slack wobble, and a coil wound around the pod as you reel in
  function vine(ctx, v, px, py, x, y, alpha, col, o) {
    o = o || {}; const k = v.k, u = o.u == null ? 1 : o.u, W = o.wraps;
    ctx.globalAlpha = alpha; ctx.strokeStyle = col || '#3f8a42'; ctx.lineWidth = Math.max(2, 4 * k) * (o.w || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // wrapped part: straight runs pegged to each corner
    let sx = v.X(px), sy = v.Y(py);
    if (W && W.length) { ctx.beginPath(); ctx.moveTo(sx, sy); for (const c of W) ctx.lineTo(v.X(c[0]), v.Y(c[1])); ctx.stroke(); const c = W[W.length - 1]; sx = v.X(c[0]); sy = v.Y(c[1]);
      if (!col) { ctx.fillStyle = '#2f6e32'; for (const c2 of W) { ctx.beginPath(); ctx.arc(v.X(c2[0]), v.Y(c2[1]), Math.max(2.5, 5 * k), 0, Math.PI * 2); ctx.fill(); } } }
    const ex0 = v.X(x), ey0 = v.Y(y), ex = sx + (ex0 - sx) * u, ey = sy + (ey0 - sy) * u, dx = ex - sx, dy = ey - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const wob = (o.wob || 0) * Math.sin((o.t || 0) / 40) * 14 * k;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + ex) / 2 + nx * wob, (sy + ey) / 2 + ny * wob + 3 * k, ex, ey); ctx.stroke();
    if (!col) {
      if (0.35 <= u) {
        ctx.fillStyle = '#5aa64a'; ctx.beginPath();
        const lx1 = sx + dx * 0.35 + 5 * k, ly1 = sy + dy * 0.35;
        ctx.ellipse(lx1, ly1, 6 * k, 3 * k, 0.6, 0, Math.PI * 2);
        if (0.7 <= u) { const lx2 = sx + dx * 0.7 + 5 * k, ly2 = sy + dy * 0.7; ctx.moveTo(lx2 + 6 * k, ly2); ctx.ellipse(lx2, ly2, 6 * k, 3 * k, 0.6, 0, Math.PI * 2); }
        ctx.fill();
      }
      const coil = o.coil || 0;
      if (coil > 0.5) {
        const cx = v.X(px), cy = v.Y(py);
        ctx.strokeStyle = '#2f6e32'; ctx.lineWidth = Math.max(1.5, 3 * k);
        const turns = Math.min(6, coil / 14);
        ctx.beginPath();
        for (let i = 0; i < turns; i++) { const ey = cy + (i - turns / 2) * 3 * k; ctx.moveTo(cx + 13 * k, ey); ctx.ellipse(cx, ey, 13 * k, 4 * k, 0, 0, Math.PI * 2); }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  // a knot: a stubby branch the vine catches on
  function knotArt(ctx, x, y, k, th, glow, o) {
    const top = o && o.top != null ? o.top : y - 80 * k, kk = Math.max(0.7, k);
    // hangs from the canopy on a thin woody tendril, like everything else
    ctx.strokeStyle = '#6b4a2c88'; ctx.lineWidth = Math.max(1.2, 2 * k); ctx.beginPath(); ctx.moveTo(x + 6 * k, top); ctx.quadraticCurveTo(x - 8 * k, (y + top) / 2, x, y - 10 * k); ctx.stroke();
    // a stubby mossy branch with a golden ring: a friendly pivot, not a hazard
    ctx.strokeStyle = '#6b4a2c'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(3, 7 * k); ctx.beginPath(); ctx.moveTo(x - 24 * k, y - 14 * k); ctx.lineTo(x + 22 * k, y + 10 * k); ctx.stroke();
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.arc(x, y, V.KNOT * k, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = glow ? '#ffd45e' : '#e8b84a'; ctx.lineWidth = Math.max(1.5, 2.5 * kk); ctx.beginPath(); ctx.arc(x, y, (V.KNOT + 4) * k, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#5aa64a'; ctx.beginPath(); ctx.ellipse(x - 18 * k, y - 16 * k, 7 * k, 3.5 * k, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  // hats sit upright (batched single-path petals/spots/bows: 0 array allocs, 7->1 fills on daisy, 3->1 on shroom!)
  function drawHatRaw(ctx, kind, r) {
    if (kind === 'sprig') {
      ctx.strokeStyle = '#3f6e2e'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.moveTo(0, r * 0.2); ctx.lineTo(r * 0.1, -r * 0.5); ctx.stroke();
      ctx.fillStyle = '#5aa64a'; ctx.beginPath();
      ctx.ellipse(-r * 0.25, -r * 0.35, r * 0.32, r * 0.16, -0.6, 0, Math.PI * 2);
      ctx.moveTo(r * 0.42 + r * 0.32, -r * 0.5);
      ctx.ellipse(r * 0.42, -r * 0.5, r * 0.32, r * 0.16, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'acorn') { ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r * 0.42, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-r * 0.08, -r * 0.62, r * 0.16, r * 0.28); ctx.fillStyle = '#946640'; ctx.fillRect(-r * 0.78, -r * 0.04, r * 1.56, r * 0.16); }
    else if (kind === 'daisy') {
      ctx.fillStyle = '#fff'; ctx.beginPath();
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, cx = Math.cos(a) * r * 0.3, cy = -r * 0.2 + Math.sin(a) * r * 0.3; ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2); ctx.ellipse(cx, cy, r * 0.2, r * 0.11, a, 0, Math.PI * 2); }
      ctx.fill();
      ctx.fillStyle = '#f0b429'; ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'beanie') { ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(0, r * 0.05, r * 0.7, r * 0.55, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#b8342a'; ctx.fillRect(-r * 0.72, -r * 0.05, r * 1.44, r * 0.2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -r * 0.55, r * 0.17, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'shroom') {
      ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r * 0.55, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath();
      const sr = r * 0.1;
      for (let i = 0; i < 6; i += 2) { const cx = SHROOM_SPOTS[i] * r, cy = SHROOM_SPOTS[i + 1] * r; ctx.moveTo(cx + sr, cy); ctx.arc(cx, cy, sr, 0, Math.PI * 2); }
      ctx.fill();
    } else if (kind === 'crown') { ctx.fillStyle = '#e0a425'; ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.1); ctx.lineTo(-r * 0.6, -r * 0.4); ctx.lineTo(-r * 0.3, -r * 0.1); ctx.lineTo(0, -r * 0.55); ctx.lineTo(r * 0.3, -r * 0.1); ctx.lineTo(r * 0.6, -r * 0.4); ctx.lineTo(r * 0.6, r * 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.09, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'bow') {
      ctx.fillStyle = '#e07aa8'; ctx.beginPath();
      ctx.moveTo(0, -r * 0.1); ctx.lineTo(-r * 0.5, -r * 0.4); ctx.lineTo(-r * 0.5, r * 0.2); ctx.closePath();
      ctx.moveTo(0, -r * 0.1); ctx.lineTo(r * 0.5, -r * 0.4); ctx.lineTo(r * 0.5, r * 0.2); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c75b8c'; ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.14, 0, Math.PI * 2); ctx.fill();
    }
  }
  function hat(ctx, kind, r, tilt, useSpr) {
    if (!kind || kind === 'none') return;
    if (useSpr) {
      const sp = hatSprite(kind);
      if (sp) {
        const sc = r / sp.r, dw = sp.sz * sc, dh = sp.sz * sc;
        if (tilt) { ctx.save(); ctx.translate(0, -r * 1.05); ctx.rotate(tilt); ctx.drawImage(sp.cv, -dw * 0.5, -dh * 0.72, dw, dh); ctx.restore(); }
        else ctx.drawImage(sp.cv, -dw * 0.5, -r * 1.05 - dh * 0.72, dw, dh);
        return;
      }
    }
    ctx.save(); ctx.translate(0, -r * 1.05); if (tilt) ctx.rotate(tilt);
    drawHatRaw(ctx, kind, r);
    ctx.restore();
  }
  // the hedgehog: screen coords (sx, sy), radius px. o.hang = angle to the pod (paws up, no spin). o.stretch = stretch
  // along o.dir (negative = squash). o.face: 'focus' (narrowed eye + brow), 'startle' (big eye, o-mouth), 'joy' (^ eye).
  // o.scarf = {vx, vy, t, col}: a little scarf streaming behind you, longer and wilder the faster you go.
  function scarf(ctx, r, sc) {
    const sp = Math.hypot(sc.vx, sc.vy), L = r * (1.1 + Math.min(2.2, sp / 520)), ux = sp > 1 ? -sc.vx / sp : -0.6, uy = sp > 1 ? -sc.vy / sp : 0.8, nx = -uy, ny = ux, t = sc.t / 1000;
    const freq = t * (9 + sp / 140), ampS = 0.4 + Math.min(1, sp / 900);
    const x0 = ux * r * 0.55, y0 = uy * r * 0.55 + r * 0.15;
    for (let i = 0; i <= 6; i++) {
      const q = i / 6, w = Math.sin(freq - q * 5.2) * r * (0.12 + 0.28 * q) * ampS;
      SCARF_X[i] = x0 + ux * L * q + nx * w;
      SCARF_Y[i] = y0 + uy * L * q + ny * w + q * q * r * 0.35;
    }
    const wd = r * 0.32; ctx.fillStyle = sc.col || '#d9483a'; ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const hw = wd * (1 - (i / 6) * 0.45); ctx.lineTo(SCARF_X[i] + nx * hw, SCARF_Y[i] + ny * hw); }
    for (let i = 6; i >= 0; i--) { const hw = wd * (1 - (i / 6) * 0.45); ctx.lineTo(SCARF_X[i] - nx * hw, SCARF_Y[i] - ny * hw); }
    ctx.closePath(); ctx.fill();
    // a darker stripe so it reads at any size
    ctx.strokeStyle = sc.edge || '#9c2b22'; ctx.lineWidth = Math.max(1, r * 0.09); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(SCARF_X[2], SCARF_Y[2]); ctx.lineTo(SCARF_X[3], SCARF_Y[3]); ctx.stroke();
  }
  function ctxCssW(ctx, hintW) {
    if (hintW > 0) return hintW;
    if (!ctx || !ctx.canvas) return 0;
    const sc = (ctx.getTransform && ctx.getTransform().a) || Math.min(2, root.devicePixelRatio || 1);
    return ctx.canvas.width / (sc > 0.1 ? sc : 1);
  }
  function hedgehogAt(ctx, sx, sy, r, rot, alpha, o, hintW) {
    o = o || {};
    const useSpr = useStrips(ctxCssW(ctx, hintW));
    const face = o.wince ? 'wince' : o.face;
    const ang = o.hang != null ? o.hang : (rot || 0);
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.translate(sx, sy);
    if (o.scarf) scarf(ctx, r, o.scarf);
    if (o.stretch) { const st = Math.max(-0.4, Math.min(0.45, o.stretch)); ctx.rotate(o.dir || 0); ctx.scale(1 + st, 1 - st * 0.6); ctx.rotate(-(o.dir || 0)); }
    // Desktop fast path: pre-baked 128x128 body (including 2-phase Flow 3-5 spine flutter!) + 64x64 hat sprites
    if (useSpr) {
      const rf = o.ruffle ? ((Math.floor(o.ruffle) & 1) + 1) : 0;
      const bs = hedgeBodySprite(face, !!o.curl, o.tint || '', o.hang != null, rf);
      if (bs) {
        const sc = r / bs.r, dw = bs.sz * sc, dh = bs.sz * sc;
        if (ang) { ctx.save(); ctx.rotate(ang); ctx.drawImage(bs.cv, -dw * 0.5, -dh * 0.5, dw, dh); ctx.restore(); }
        else ctx.drawImage(bs.cv, -dw * 0.5, -dh * 0.5, dw, dh);
        hat(ctx, o.hat, r * (o.curl ? 1.05 : 1.15), o.tilt || 0, true);
        ctx.restore(); ctx.globalAlpha = 1; return;
      }
    }
    const needRot = !!ang;
    if (needRot) { ctx.save(); ctx.rotate(ang); }
    if (o.hang != null) { ctx.fillStyle = '#5b3a22'; ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 1.02, r * 0.2, r * 0.3, -0.3, 0, Math.PI * 2); ctx.moveTo(r * 0.28 + r * 0.2, -r * 1.02); ctx.ellipse(r * 0.28, -r * 1.02, r * 0.2, r * 0.3, 0.3, 0, Math.PI * 2); ctx.fill(); }
    if (o.curl) { // curled up (the real mid-air curl only): all spines, no face
      ctx.fillStyle = o.tint || '#5e3a20'; ctx.beginPath(); for (let i = 0; i < 18; i++) { ctx.lineTo(SPINE18_C1[i] * r, SPINE18_S1[i] * r); ctx.lineTo(SPINE18_C2[i] * r, SPINE18_S2[i] * r); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = o.tint || '#7a4c2c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ecd1a4'; ctx.beginPath(); ctx.arc(r * 0.2, r * 0.2, r * 0.32, 0, Math.PI * 2); ctx.fill();
      if (needRot) ctx.restore(); hat(ctx, o.hat, r * 1.05, o.tilt || 0, useSpr); ctx.restore(); ctx.globalAlpha = 1; return;
    }
    ctx.fillStyle = o.tint || '#6e4528'; ctx.beginPath();
    if (o.ruffle && !IS_IOS) {
      const rf = o.ruffle;
      for (let i = 0; i < 14; i++) { const sp = (1.35 + Math.sin(i * 2.3 + rf) * 0.08) * r; ctx.lineTo(SPINE14_C1[i] * sp, SPINE14_S1[i] * sp); ctx.lineTo(SPINE14_C2[i] * r, SPINE14_S2[i] * r); }
    } else {
      const r135 = 1.35 * r;
      for (let i = 0; i < 14; i++) { ctx.lineTo(SPINE14_C1[i] * r135, SPINE14_S1[i] * r135); ctx.lineTo(SPINE14_C2[i] * r, SPINE14_S2[i] * r); }
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.tint || '#8a5a36'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ecd1a4'; ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.18, r * 0.62, r * 0.55, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#23180f'; ctx.beginPath(); ctx.arc(r * 0.95, r * 0.28, r * 0.16, 0, Math.PI * 2); ctx.fill();
    if (face === 'wince') { ctx.strokeStyle = '#23180f'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(r * 0.35, -r * 0.12); ctx.lineTo(r * 0.55, -r * 0.02); ctx.lineTo(r * 0.35, r * 0.06); ctx.stroke(); }
    else if (face === 'startle') { // wide white eye, tiny pupil, little o of a mouth
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(r * 0.46, -r * 0.08, r * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#23180f'; ctx.beginPath(); ctx.arc(r * 0.52, -r * 0.08, r * 0.085, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.72, r * 0.5, r * 0.07, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    } else if (face === 'joy') { // ^ eye and a grin
      ctx.strokeStyle = '#23180f'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.32, -r * 0.0); ctx.lineTo(r * 0.45, -r * 0.16); ctx.lineTo(r * 0.58, -r * 0.0); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.72, r * 0.36, r * 0.18, 0.2, Math.PI * 0.75); ctx.stroke();
    } else if (face === 'focus') { // narrowed eye under a determined brow
      ctx.fillStyle = '#23180f'; ctx.beginPath(); ctx.ellipse(r * 0.47, -r * 0.03, r * 0.11, r * 0.075, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.26); ctx.lineTo(r * 0.62, -r * 0.14); ctx.stroke();
    } else { ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.05, r * 0.11, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = face === 'joy' ? '#e98f8fcc' : '#e98f8f88'; ctx.beginPath(); ctx.ellipse(r * 0.4, r * 0.38, r * 0.15, r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    if (needRot) ctx.restore();
    hat(ctx, o.hat, r * 1.15, o.tilt || 0, useSpr);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function hedgehog(ctx, v, x, y, rot, scale, alpha, o) { hedgehogAt(ctx, v.X(x), v.Y(y), V.R * Math.max(0.62, v.k) * (scale || 1), rot, alpha, o, v.W); }
  function tag(ctx, text, sx, sy, col, alpha, bold, hintW) {
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    if (useStrips(ctxCssW(ctx, hintW))) {
      const sp = tagSprite(text, col, bold);
      if (sp) { ctx.drawImage(sp.cv, sx - sp.w / 2, sy - 10, sp.w, sp.h); ctx.globalAlpha = 1; return; }
    }
    const f1 = `700 11px ${FONT}`, w = measureCached(ctx, f1, text) + 12;
    ctx.fillStyle = bold ? col : '#fffaf0e0'; rr(ctx, sx - w / 2, sy - 9, w, 17, 8.5); ctx.fill();
    ctx.font = f1; ctx.fillStyle = bold ? '#fff' : col; ctx.textAlign = 'center'; ctx.fillText(text, sx, sy + 3.5); ctx.globalAlpha = 1;
  }
  // feed thumbnail: the whole course squeezed into a strip, in its own sky
  function strip(ctx, w, h, c, cc, o) {
    o = o || {}; cc = cc || V.compile(c); const th = themeOf(c), sx = w / (cc.len + 150), Ty = y => ((y + 60) / 800) * h;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = th.mid; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 4) ctx.lineTo(x, Ty(600) - 10 * hsh(Math.floor(x / 18) + 3) * Math.sqrt(Math.max(0, 1 - Math.pow(((x / 18) % 1) * 2 - 1, 2)))); ctx.lineTo(w, h); ctx.fill();
    ctx.fillStyle = th.ground; ctx.fillRect(0, Ty(V.FLOOR), w, h);
    if (o.route) { ctx.strokeStyle = th.night ? '#ffe98acc' : '#ffffffdd'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]); ctx.beginPath(); for (let i = 0; i < o.route.length; i += 9) { const X = o.route[i] * sx, Y = Ty(o.route[i + 1]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = th.groundDk; cc.pillars.forEach(p => { rr(ctx, p.x * sx, Ty(p.y), Math.max(3, V.PW * sx), h, 2); ctx.fill(); });
    cc.hangs.forEach(p => { rr(ctx, p.x * sx, -4, Math.max(3, V.PW * sx), Ty(p.y) + 4, 2); ctx.fill(); });
    ctx.fillStyle = '#d4412f'; cc.mush.forEach(m => { ctx.beginPath(); ctx.ellipse(m.x * sx, Ty(V.FLOOR - 26), 5, 3.5, 0, Math.PI, 0); ctx.fill(); });
    ctx.fillStyle = '#8a3b2a'; cc.balls.forEach(b => { ctx.beginPath(); ctx.arc(b.x * sx, Ty(b.y), 3.4, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#4fa047'; cc.leaves.forEach(L => { ctx.beginPath(); ctx.ellipse(L.x * sx, Ty(L.y), 4.5, 2.5, -0.5, 0, Math.PI * 2); ctx.fill(); });
    cc.hooks.forEach(hk => { if (hk.tv) return; ctx.strokeStyle = th.stem; ctx.globalAlpha = 0.5; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(hk.x * sx, 0); ctx.lineTo(hk.x * sx, Ty(hk.y)); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = hk.tw != null ? '#c8a77a' : hk.a ? '#6d4a8a' : th.pod; ctx.beginPath(); ctx.arc(hk.x * sx, Ty(hk.y), 2.6, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#e0a425'; cc.acorns.forEach(A => { ctx.beginPath(); ctx.arc(A.x * sx, Ty(A.y), 2.2, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#6b4a2c'; (cc.knots || []).forEach(n => { ctx.beginPath(); ctx.arc(n.x * sx, Ty(n.y), 2.4, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(V.START.x * sx - 3, Ty(V.START.y + 20), 6, h); ctx.fillRect(cc.len * sx, 0, 2, h); ctx.fillRect(cc.len * sx + 9, 0, 2, h);
    ctx.restore();
  }
  // small icon for a piece (palette chips)
  function icon(ctx, t, s) {
    ctx.clearRect(0, 0, s, s); const v = { k: s / 70, W: s, H: s, X: x => x, Y: y => y }, k = v.k, c = s / 2;
    if (t === 'peg') pegArt(ctx, c, c + 2, k * 1.6);
    else if (t === 'twig') twigArt(ctx, c, c, k * 1.6, 0);
    else if (t === 'knot') knotArt(ctx, c + 4, c + 8, k * 1.5);
    else if (t === 'bob') { ctx.strokeStyle = '#8a5a3688'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(c, 6); ctx.lineTo(c, s - 6); ctx.stroke(); ctx.setLineDash([]); pegArt(ctx, c, c, k * 1.5, '#6d4a8a', '#9673b3'); }
    else if (t === 'mush') { mushroom(ctx, { k: k * 0.9, W: s, H: s, X: () => c, Y: () => s * 0.92 }, { x: 0 }, 0); }
    else if (t === 'pillar') { ctx.fillStyle = '#3c6630'; rr(ctx, c - 12, s * 0.3, 24, s, 6); ctx.fill(); ctx.fillStyle = '#4b7a3a'; rr(ctx, c - 9, s * 0.3 + 2, 18, s, 5); ctx.fill(); ctx.fillStyle = '#8a3b2a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(c - 10 + i * 7, s * 0.3 + 1); ctx.lineTo(c - 7 + i * 7, s * 0.3 - 6); ctx.lineTo(c - 4 + i * 7, s * 0.3 + 1); ctx.fill(); } }
    else if (t === 'hang') { ctx.fillStyle = '#3c6630'; rr(ctx, c - 12, -6, 24, s * 0.7, 6); ctx.fill(); ctx.fillStyle = '#4b7a3a'; rr(ctx, c - 9, -6, 18, s * 0.7 - 2, 5); ctx.fill(); ctx.fillStyle = '#8a3b2a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(c - 10 + i * 7, s * 0.7 - 7); ctx.lineTo(c - 7 + i * 7, s * 0.7); ctx.lineTo(c - 4 + i * 7, s * 0.7 - 7); ctx.fill(); } }
    else if (t === 'ball') ball(ctx, { k: k * 1.1, W: s, H: s, X: () => c, Y: () => c }, { x: 0, y: 0 }, 0);
    else if (t === 'leaf') leaf(ctx, { k: k * 0.95, W: s, H: s, X: () => c - 4, Y: () => c }, { x: 0, y: 0 }, 0, 0);
    else if (t === 'acorn') acorn(ctx, { k: k * 1.4, W: s, H: s, X: () => c, Y: () => c + 2 }, { x: 0, y: 0 }, 0);
  }
  root.VR = { bakeVineTag, threadVines, TOP, VH, FONT, THEMES, SKIES, themeOf, rr, pathAt, pathAtOut, view, view2, setView2, world, relayMark, vine, hedgehog, hedgehogAt, hat, tag, popSprite, clockPillSprite, strip, icon, pegArt, twigArt, knotArt, backdrop, ground, sign, hsh, nemesisMark, flowRays, edgePulse, canopyY, sweetPath, usesStrips: useStrips, drawPartSprite, warmThemes, uploadWarm, bakeWall, drawWall, drawShards, drawEntryScars };
})(this);
