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

  function rr(ctx, x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  // sample a recorded path (x, y, hook every 4 ticks = 30 Hz) at time t, blending between samples so ghosts glide
  function pathAt(path, t) {
    const L = path.length / 3, f = Math.max(0, t * 30), i = Math.floor(f);
    if (i >= L - 1) return { x: path[(L - 1) * 3], y: path[(L - 1) * 3 + 1], hk: -1, end: true };
    const u = f - i, a = i * 3, b = a + 3;
    return { x: path[a] + (path[b] - path[a]) * u, y: path[a + 1] + (path[b + 1] - path[a + 1]) * u, hk: path[u < 0.5 ? a + 2 : b + 2], end: false };
  }
  // a view maps world -> screen. k = pixels per world unit. top = world y at the top edge.
  function view(W, H, camX, zoom, k0, top) { const k = k0 || (H / VH) * (zoom || 1), off = top != null ? -(top - TOP) * k : (H - VH * k); const camY = TOP - off / k; return { W, H, k, camX, camY, VW: W / k, X: x => (x - camX) * k, Y: y => (y - TOP) * k + off }; }
  function view2(W, H, camX, camY, k) { return { W, H, k, camX, camY, VW: W / k, X: x => (x - camX) * k, Y: y => (y - camY) * k }; }

  // smooth value noise for silhouettes (render only; physics never sees it)
  const hsh = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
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

  function backdrop(ctx, v, th, t, cssSky) {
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
    // sun or moon, barely moving
    const ks = Math.max(0.6, k), sx = W * 0.74 - (camX * 0.01) % W, sy = Math.max(H * 0.12, v.Y(-40) * 0.5 + H * 0.1);
    ctx.fillStyle = th.sunGlow; ctx.beginPath(); ctx.arc(sx, sy, 90 * ks, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.sun; ctx.beginPath(); ctx.arc(sx, sy, 38 * ks, 0, Math.PI * 2); ctx.fill();
    if (th.night) {
      ctx.fillStyle = th.sky[0]; ctx.beginPath(); ctx.arc(sx + 14 * ks, sy - 8 * ks, 32 * ks, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) { const x = (hsh(i) * W * 1.3 - camX * 0.02 * k) % W, y = hsh(i + 99) * H * 0.55; ctx.globalAlpha = 0.25 + 0.5 * hsh(i + 7) * (0.6 + 0.4 * Math.sin(t / 700 + i)); ctx.fillRect((x + W) % W, y, 1.6, 1.6); }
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
      const step = W > 600 ? 8 : 6;
      const layer = (p, base, amp, freq, col, kind, botY) => {
        const yEnd = Math.min(H + 2, Math.max(0, botY));
        const Yl = y => (y - (camY * p + (-200) * (1 - p))) * k;
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-8, yEnd);
        const wx0 = camX * p;
        for (let sx2 = -8; sx2 <= W + 8; sx2 += step) {
          const wx = wx0 + sx2 / k; let y;
          if (kind === 'ridge') y = base - amp * (0.6 * n1(wx * freq) + 0.4 * n1(wx * freq * 2.7 + 9));
          else { const c0 = wx * freq, ci = Math.floor(c0), f = c0 - ci, bump = Math.sqrt(Math.max(0, 1 - (2 * f - 1) * (2 * f - 1))); y = base - amp * (0.45 + 0.55 * hsh(ci + (kind === 'trees' ? 3 : 17))) * bump; }
          ctx.lineTo(sx2, Yl(y));
        }
        ctx.lineTo(W + 8, yEnd); ctx.closePath(); ctx.fill();
      };
      layer(0.12, 470, 260, 0.0022, th.far, 'ridge', midBase);
      layer(0.3, 600, 170, 0.011, th.mid, 'trees', nearBase);
      layer(0.55, 690, 90, 0.02, th.near, 'bush', floorTop);
    }
    // drifting motes (pollen by day batched in 1 path; glowing fireflies at night)
    ctx.fillStyle = th.mote;
    if (th.night) {
      for (let i = 0; i < 26; i++) { const sp = 0.4 + hsh(i + 3) * 0.5, x = ((hsh(i) * 2400 - camX * sp * 0.6 + t * 0.012 * (0.5 + hsh(i + 5))) % 2400 + 2400) % 2400 * W / 2400, y = H * (0.15 + 0.75 * hsh(i + 11)) + Math.sin(t / 900 + i * 2) * 14;
        ctx.globalAlpha = 0.35 + 0.6 * Math.max(0, Math.sin(t / 500 + i * 1.7)); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 0.5; ctx.beginPath();
      for (let i = 0; i < 14; i++) { const sp = 0.4 + hsh(i + 3) * 0.5, x = ((hsh(i) * 2400 - camX * sp * 0.6 + t * 0.012 * (0.5 + hsh(i + 5))) % 2400 + 2400) % 2400 * W / 2400, y = H * (0.15 + 0.75 * hsh(i + 11)) + Math.sin(t / 900 + i * 2) * 14;
        ctx.moveTo(x + 1.6, y); ctx.arc(x, y, 1.6, 0, Math.PI * 2); }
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
    const cStep = W > 600 ? 7 : 5;
    th.canopy.forEach((col, li) => {
      const off = li * 16; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-8, -8);
      for (let sx = -8; sx <= W + 8; sx += cStep) { const wx = camX + sx / k, bump = Math.sqrt(Math.max(0, 1 - Math.pow(((wx + li * 23) / 46 % 1 + 1) % 1 * 2 - 1, 2))); ctx.lineTo(sx, v.Y(canopyY(wx) - off - 10 + bump * (18 - li * 4))); }
      ctx.lineTo(W + 8, -8); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = th.canopy[2]; const st = 70 * k, o = ((camX * k) % st + st) % st;
    ctx.beginPath();
    for (let x = -o; x < W + st; x += st) { const wi = Math.round((x + camX * k) / st), wx = camX + x / k, y0 = v.Y(canopyY(wx) + 4), L = (10 + 22 * hsh(wi)) * k, cx = x + 6 * k, cy = y0 + L; ctx.moveTo(cx + 5 * k, cy); ctx.ellipse(cx, cy, 5 * k, 9 * k, 0.3, 0, Math.PI * 2); }
    ctx.fill();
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
    const step = 34 * k, o = (camX * k) % step;
    ctx.fillStyle = th.ground; ctx.beginPath();
    for (let x = -o - step; x < W + step; x += step) { const wi = Math.round((x + camX * k) / step), rr0 = (16 + 6 * hsh(wi)) * k; ctx.moveTo(x - rr0, y0 + 10 * k); ctx.arc(x, y0 + 10 * k, rr0, Math.PI, 0); }
    ctx.fill();
    ctx.fillStyle = th.thorn; const st2 = 15 * k, o2 = (camX * k) % st2;
    ctx.beginPath();
    for (let x = -o2 - st2; x < W + st2; x += st2) { const wi = Math.round((x + camX * k) / st2), hgt = (9 + 7 * hsh(wi + 5)) * k, lean = (hsh(wi + 9) - 0.5) * 6 * k; ctx.moveTo(x - 3.5 * k, y0 + 2 * k); ctx.lineTo(x + lean, y0 - hgt); ctx.lineTo(x + 3.5 * k, y0 + 2 * k); ctx.closePath(); }
    ctx.fill();
  }
  // Batched pillar/hang thorns: 1 path per pillar instead of 25-40 individual fills
  function addThornSides(ctx, x, w, y0, y1, k) {
    for (let yy = y0 + 10 * k; yy < y1; yy += 22 * k) {
      ctx.moveTo(x, yy); ctx.lineTo(x - 8 * k, yy + 5 * k); ctx.lineTo(x, yy + 10 * k); ctx.closePath();
      ctx.moveTo(x + w, yy + 8 * k); ctx.lineTo(x + w + 8 * k, yy + 13 * k); ctx.lineTo(x + w, yy + 18 * k); ctx.closePath();
    }
  }
  function pillar(ctx, v, p, th) {
    const x = v.X(p.x), w = V.PW * v.k, y = v.Y(p.y), k = v.k; if (x > v.W + 40 || x + w < -40) return;
    ctx.fillStyle = th.groundDk; rr(ctx, x, y, w, v.H - y + 20, 16 * k); ctx.fill();
    ctx.fillStyle = th.ground; rr(ctx, x + 5 * k, y + 4 * k, w - 10 * k, v.H - y, 13 * k); ctx.fill();
    ctx.fillStyle = th.thorn; ctx.beginPath();
    addThornSides(ctx, x, w, y, v.H, k);
    for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += 14 * k) { ctx.moveTo(xx, y + 2); ctx.lineTo(xx + 5 * k, y - 10 * k); ctx.lineTo(xx + 10 * k, y + 2); ctx.closePath(); }
    ctx.fill();
  }
  function hang(ctx, v, p, th) {
    const x = v.X(p.x), w = V.PW * v.k, y = v.Y(p.y), k = v.k; if (x > v.W + 40 || x + w < -40) return;
    ctx.fillStyle = th.groundDk; rr(ctx, x, -20, w, y + 20, 16 * k); ctx.fill();
    ctx.fillStyle = th.ground; rr(ctx, x + 5 * k, -20, w - 10 * k, y + 16 - 3 * k, 13 * k); ctx.fill();
    ctx.fillStyle = th.thorn; ctx.beginPath();
    addThornSides(ctx, x, w, -20, y - 10 * k, k);
    for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += 14 * k) { ctx.moveTo(xx, y - 2); ctx.lineTo(xx + 5 * k, y + 10 * k); ctx.lineTo(xx + 10 * k, y - 2); ctx.closePath(); }
    ctx.fill();
  }
  function mushroom(ctx, v, m, sq) {
    const k = v.k, x = v.X(m.x), y = v.Y(V.FLOOR); sq = sq || 0; if (x < -80 || x > v.W + 80) return;
    const w = 56 * k * (1 + sq * 0.3), h = 34 * k * (1 - sq * 0.4);
    ctx.fillStyle = '#f1e4c2'; rr(ctx, x - 12 * k, y - 34 * k, 24 * k, 40 * k, 8 * k); ctx.fill();
    ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(x, y - 30 * k, w, h, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff'; [[-28, -42], [0, -54], [26, -40], [-10, -36]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * k * (1 + sq * 0.3), y + dy * k * (1 - sq * 0.3) + 6 * k, 5 * k, 0, Math.PI * 2); ctx.fill(); });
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
    ctx.save(); ctx.translate(x, y); ctx.rotate((t || 0) * 0.0012);
    ctx.fillStyle = '#7a2f22'; ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, a2 = a + Math.PI / 12; ctx.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4); ctx.lineTo(Math.cos(a2) * r * 0.9, Math.sin(a2) * r * 0.9); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9b4030'; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b85a43'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function leaf(ctx, v, L, t, used) {
    const k = v.k, x = v.X(L.x), y = v.Y(L.y); if (x < -80 || x > v.W + 80) return;
    const pulse = used ? 0 : Math.sin((t || 0) / 220) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = used ? 0.3 : 1;
    ctx.strokeStyle = '#bff0a8'; ctx.lineWidth = 3 * k; ctx.setLineDash([6 * k, 6 * k]); ctx.lineDashOffset = -(t || 0) / 25; ctx.beginPath(); ctx.arc(0, 0, V.LEAF * k * (1 + pulse), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.rotate(-0.5); ctx.fillStyle = '#4fa047'; ctx.beginPath(); ctx.moveTo(-24 * k, 0); ctx.quadraticCurveTo(0, -20 * k, 24 * k, 0); ctx.quadraticCurveTo(0, 20 * k, -24 * k, 0); ctx.fill();
    ctx.strokeStyle = '#2f6e32'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(-22 * k, 0); ctx.lineTo(22 * k, 0); ctx.stroke();
    ctx.rotate(0.5); ctx.fillStyle = '#ffffffcc'; ctx.beginPath(); ctx.moveTo(30 * k, -6 * k); ctx.lineTo(40 * k, 0); ctx.lineTo(30 * k, 6 * k); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function acorn(ctx, v, A, t, ghost) {
    const k = v.k, x = v.X(A.x), y = v.Y(A.y) + Math.sin((t || 0) / 300 + A.x) * 3 * k; if (x < -40 || x > v.W + 40) return;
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
    if (!(th && th._crossed)) { ctx.strokeStyle = '#d4412f'; ctx.lineWidth = Math.max(2, 4 * k); ctx.setLineDash([10 * k, 8 * k]); ctx.beginPath(); ctx.moveTo(x + 50 * k, top); ctx.lineTo(x + 50 * k, bot); ctx.stroke(); ctx.setLineDash([]); }
  }
  function stump(ctx, v) { const k = v.k, x = v.X(V.START.x), y = v.Y(V.START.y + V.R); if (x < -100) return; ctx.fillStyle = '#7a4f2f'; rr(ctx, x - 34 * k, y, 68 * k, v.Y(V.FLOOR) - y + 20 * k, 8 * k); ctx.fill(); ctx.fillStyle = '#c9a06f'; ctx.beginPath(); ctx.ellipse(x, y, 34 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a77f52'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 20 * k, 5 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  // a tip sign stuck in the hedge: a comment that lives in the course
  function sign(ctx, v, x, text, votes, th, alpha) {
    const sx = v.X(x); if (sx < -160 || sx > v.W + 160) return;
    const k = Math.max(0.55, v.k), y0 = v.Y(V.FLOOR) + 4, postH = 54 * k;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = '#7a5230'; ctx.fillRect(sx - 2.5 * k, y0 - postH, 5 * k, postH);
    ctx.font = `600 ${11}px ${FONT}`; const tw = ctx.measureText(text).width, vt = votes ? '▲' + votes : '', vw = vt ? ctx.measureText(vt).width + 8 : 0, w = tw + vw + 18, hh = 22, yy = y0 - postH - hh + 4;
    ctx.fillStyle = '#e9d2a4'; rr(ctx, sx - w / 2, yy, w, hh, 5); ctx.fill(); ctx.strokeStyle = '#a9875a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#4a3420'; ctx.textAlign = 'left'; ctx.fillText(text, sx - w / 2 + 9, yy + 15);
    if (vt) { ctx.fillStyle = '#8a6a3e'; ctx.font = `700 10px ${FONT}`; ctx.fillText(vt, sx - w / 2 + 9 + tw + 8, yy + 15); }
    ctx.globalAlpha = 1;
  }

  // Pass the Vine: where each redditor's part begins
  function relayMark(ctx, v, x, label, th, mine) {
    const sx = v.X(x); if (sx < -140 || sx > v.W + 140) return;
    const k = Math.max(0.6, v.k), y0 = v.Y(V.FLOOR) + 4, y1 = v.Y(470);
    ctx.strokeStyle = mine ? '#2f7fa6' : th.night ? '#e9d2a4aa' : '#7a5230aa'; ctx.lineWidth = 2; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(sx, v.Y(V.CEIL + 60)); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = `800 11px ${FONT}`; const w = ctx.measureText(label).width + 16;
    const lx = sx + w > v.W - 8 ? sx - w : sx; ctx.fillStyle = mine ? '#2f7fa6' : '#7a5230'; rr(ctx, lx, y1 - 11, w, 22, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(label, lx + 8, y1 + 4); void k;
  }
  // Fork signpost: subtle wooden trail sign before a High Road / Low Road split
  function forkSign(ctx, v, fk, th) {
    const sx = v.X(fk.x - 360); if (sx < -180 || sx > v.W + 180) return;
    const k = Math.max(0.55, v.k), y0 = v.Y(V.FLOOR) + 4, postH = 84 * k;
    ctx.fillStyle = '#7a5230'; ctx.fillRect(sx - 3 * k, y0 - postH, 6 * k, postH);
    ctx.font = `800 10.5px ${FONT}`;
    const hiTxt = fk._hi || (fk._hi = '↑ ' + (fk.hi || 'High Road')), loTxt = fk._lo || (fk._lo = '↓ ' + (fk.lo || 'Low Road'));
    const w = fk._w || (fk._w = Math.max(ctx.measureText(hiTxt).width, ctx.measureText(loTxt).width) + 20);
    const yy = y0 - postH - 36;
    ctx.fillStyle = th.night ? '#2c3d59ee' : '#fffdf7ee'; rr(ctx, sx - w / 2, yy, w, 38, 8); ctx.fill();
    ctx.strokeStyle = '#d99a1e'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.textAlign = 'center';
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
        ctx.save(); ctx.globalAlpha = baseA; ctx.translate(sx, -40);
        for (let i = 0; i < 6; i++) {
          const sway = Math.sin(t / (2600 + i * 410) + i * 1.7) * 0.07, ang = 2.05 + i * 0.13 + sway, wd = (0.042 + 0.028 * hsh(i + 61)) * (1 + 0.2 * fever);
          const bw = 2 * L1 * Math.tan(wd);
          ctx.save(); ctx.rotate(ang - Math.PI / 2); ctx.drawImage(sp, -bw * 0.5, 0, bw, L1); ctx.restore();
        }
        ctx.restore();
      } else {
        ctx.fillStyle = `rgb(${col})`;
        const drawTier = (L, alpha) => {
          ctx.globalAlpha = alpha; ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const sway = Math.sin(t / (2600 + i * 410) + i * 1.7) * 0.07, ang = 2.05 + i * 0.13 + sway, wd = (0.042 + 0.028 * hsh(i + 61)) * (1 + 0.2 * fever);
            ctx.moveTo(sx, -40);
            ctx.lineTo(sx + Math.cos(ang - wd) * L, -40 + Math.sin(ang - wd) * L);
            ctx.lineTo(sx + Math.cos(ang + wd) * L, -40 + Math.sin(ang + wd) * L);
            ctx.closePath();
          }
          ctx.fill();
        };
        drawTier(L1, baseA * 0.45);
        drawTier(L2, baseA * 0.55);
      }
    }
    if (fever > 0.01) {
      const b = beat == null ? 0.5 : beat, a = (th.night ? 0.18 : 0.24) * fever * (0.65 + 0.35 * b);
      const e = feverEdges(ctx, W, H, th.night), bw = e.b;
      ctx.globalAlpha = a;
      ctx.fillStyle = e.top; ctx.fillRect(0, 0, W, bw);
      ctx.fillStyle = e.bot; ctx.fillRect(0, H - bw, W, bw);
      ctx.fillStyle = e.left; ctx.fillRect(0, 0, bw, H);
      ctx.fillStyle = e.right; ctx.fillRect(W - bw, 0, bw, H);
    }
    ctx.globalAlpha = 1;
  }
  // Release telegraph: the stretch of your CURRENT swing where letting go is a Perfect, drawn on your real future path
  // (pts = world x,y pairs from the engine's own prediction). near 0..1 = how soon you get there, inside = you're in it.
  function sweetPath(ctx, v, pts, o) {
    if (!pts || pts.length < 4) return; o = o || {};
    const k = Math.max(0.6, v.k), near = o.near || 0, inside = !!o.inside, pulse = 0.5 + 0.5 * Math.sin((o.t || 0) / 85);
    const path = () => { ctx.beginPath(); ctx.moveTo(v.X(pts[0]), v.Y(pts[1])); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(v.X(pts[i]), v.Y(pts[i + 1])); };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lw = 9 * k * (inside ? 1.15 + pulse * 0.2 : 0.8 + 0.3 * near), base = o.strength == null ? 1 : o.strength;
    // a dark under-stroke so gold reads on a pale dawn sky as well as at night
    ctx.globalAlpha = base * (0.18 + 0.2 * near + (inside ? 0.12 : 0)); ctx.strokeStyle = o.night ? '#000000' : '#5a4210'; ctx.lineWidth = lw + 4; path(); ctx.stroke();
    ctx.globalAlpha = base * (0.22 + 0.35 * near + (inside ? 0.25 + 0.15 * pulse : 0)); ctx.strokeStyle = '#ffce54'; ctx.lineWidth = lw * 2.1; path(); ctx.stroke();
    ctx.globalAlpha = base * (0.55 + 0.4 * near); ctx.strokeStyle = inside ? '#fff2c4' : '#ffd45e'; ctx.lineWidth = lw * 0.55; path(); ctx.stroke();
    // a notch where the window opens, so you can see it coming
    const x0 = v.X(pts[0]), y0 = v.Y(pts[1]); ctx.globalAlpha = base * (0.5 + 0.5 * near); ctx.fillStyle = '#fff6d8'; ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 1.5;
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
  function uploadWarm(ctx, courses, walls, W) {
    if (!ctx) return;
    if (useStrips(W) && Array.isArray(courses)) {
      const seen = new Set();
      for (const c of courses) {
        if (!c) continue;
        const th = themeOf(c); if (seen.has(th)) continue; seen.add(th);
        const st = stripsOf(th);
        if (!st) continue;
        for (const k of ['sky', 'far', 'mid', 'near', 'can', 'gnd']) {
          const item = st[k], img = item && (item.cv || item);
          if (img && img.width) ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
        }
      }
      for (const night of [false, true]) {
        const sp = raySprite(night);
        if (sp) ctx.drawImage(sp, 0, 0, 1, 1, 0, 0, 1, 1);
      }
    }
    if (Array.isArray(walls)) {
      for (const w of walls) if (w && w.cv) ctx.drawImage(w.cv, 0, 0, 1, 1, 0, 0, 1, 1);
    }
  }
  function bakeWall(meta, th, dpr) {
    if (typeof document === 'undefined' || !meta) return null;
    const S = Math.min(2, dpr || 1), w = 172, h = 620;
    const cv = mkCv(w * S, h * S); if (!cv) return null;
    const g = cv.getContext('2d');
    g.setTransform(S, 0, 0, S, 0, 0);
    const dark = !!(th && th.night), cracks = meta.cracks || 0, isBedrock = !!meta.bedrock;
    g.fillStyle = isBedrock ? '#2b2623' : (dark ? '#182234' : '#fbf7ee');
    rr(g, 8, 12, w - 16, h - 24, 16); g.fill();
    g.strokeStyle = isBedrock ? '#b08952' : (cracks >= 2 ? '#e8a91c' : cracks === 1 ? '#e06d3b' : '#ff4500');
    g.lineWidth = 4; g.stroke();
    g.fillStyle = isBedrock ? '#b08952' : (cracks >= 2 ? '#ffd45e' : '#ff4500');
    g.fillRect(8, 28, 7, h - 56);
    g.fillStyle = '#ff4500';
    g.beginPath(); g.moveTo(34, 42); g.lineTo(43, 56); g.lineTo(25, 56); g.closePath(); g.fill();
    g.font = `800 11px ${FONT}`; g.textAlign = 'left';
    g.fillStyle = dark || isBedrock ? '#b5c2d9' : '#6f6556';
    g.fillText(String(meta.sub || 'r/Vineswing').slice(0, 18), 49, 53);
    const badge = isBedrock ? '🪨 BEDROCK' : (meta.dateStr ? `⬇ ${meta.dateStr}` : 'TODAY');
    g.fillStyle = isBedrock ? '#b08952' : (dark ? '#283956' : '#eee5d2');
    rr(g, 24, 72, w - 48, 26, 8); g.fill();
    g.fillStyle = isBedrock ? '#1c1714' : (dark ? '#ffe28a' : '#3b2f25');
    g.font = `900 12px ${FONT}`; g.textAlign = 'center';
    g.fillText(badge.slice(0, 18), w / 2, 89);
    const words = String(meta.title || 'Post Wall').split(' ');
    const lines = [''];
    for (const wd of words) {
      const cur = lines[lines.length - 1];
      if ((cur + ' ' + wd).trim().length > 13 && lines.length < 2) lines.push(wd);
      else lines[lines.length - 1] = (cur + ' ' + wd).trim();
    }
    g.font = `900 16px ${FONT}`; g.fillStyle = dark || isBedrock ? '#f3efe0' : '#1f2b22';
    lines.forEach((ln, i) => g.fillText(ln.slice(0, 15), w / 2, 134 + i * 21));
    const sub2 = isBedrock ? 'FINAL WALL' : (meta.nextDate ? `SHATTER → ${meta.nextDate}` : 'SHATTER WALL');
    g.font = `800 10.5px ${FONT}`; g.fillStyle = isBedrock ? '#e0b97a' : (dark ? '#ff8a5b' : '#d63b00');
    g.fillText(sub2.slice(0, 18), w / 2, 188);
    g.fillStyle = dark || isBedrock ? 'rgba(255,255,255,0.09)' : 'rgba(31,43,34,0.08)';
    for (let i = 0; i < 6; i++) {
      const rw = (w - 58) * (0.55 + 0.4 * hsh(i + 7));
      rr(g, 26, 224 + i * 48, rw, 10, 5); g.fill();
      rr(g, 26, 240 + i * 48, rw * 0.72, 8, 4); g.fill();
    }
    if (meta.breaches > 0) {
      g.font = `800 11px ${FONT}`; g.fillStyle = dark || isBedrock ? '#ffd45e' : '#8a5e08';
      g.fillText(`💥 ${meta.breaches} breached`, w / 2, h - 38);
    }
    if (cracks >= 1) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const strokeCracks = (col, lw) => {
        g.strokeStyle = col; g.lineWidth = lw;
        const drawCrack = (x0, y0, pts) => { g.beginPath(); g.moveTo(x0, y0); for (const [dx, dy] of pts) g.lineTo(x0 + dx, y0 + dy); g.stroke(); };
        drawCrack(10, 290, [[34, -18], [62, 14], [96, -24], [122, 8]]);
        drawCrack(10, 340, [[40, 22], [78, 8], [104, 38]]);
        if (cracks >= 2) {
          drawCrack(10, 180, [[38, 28], [86, 12], [134, 44]]);
          drawCrack(10, 445, [[46, -32], [92, -12], [136, -42]]);
          drawCrack(68, 304, [[22, 62], [-8, 118]]);
        }
      };
      if (cracks >= 2) {
        // Dark under-stroke + bright gold core ensures >10:1 contrast on BOTH cream light cards and dark night cards!
        strokeCracks(dark ? '#0d1522' : '#2a170c', 5.6);
        strokeCracks('#ffd45e', 2.4);
      } else {
        strokeCracks(dark ? '#ff9d66' : '#3a2216', 2.8);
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

  // full course; o = {t (ms), simT (s), target, hook, hookFlash, squash, acornsGot, leavesUsed, snapped, falls, signs, shakeHook, wallTex, wallGlow, entryScars}
  function world(ctx, v, c, cc, o) {
    o = o || {}; const t = o.t || 0, simT = o.simT || 0, k = v.k, th = o.theme || themeOf(c);
    if (!(k > 0.02) || !(v.W > 0)) return; // not laid out yet (a zero scale would never finish the tiling loops)
    backdrop(ctx, v, th, t, o.cssSky); canopy(ctx, v, th);
    if (c && c._diveLayer) drawEntryScars(ctx, v, o.entryScars, th); else stump(ctx, v);
    if (o.wind) windRibbons(ctx, v, t, o.wind, th);
    cc.pillars.forEach(p => pillar(ctx, v, p, th)); cc.hangs.forEach(p => hang(ctx, v, p, th));
    cc.mush.forEach((m, i) => mushroom(ctx, v, m, o.squash && o.squash[i]));
    if (cc.fork) forkSign(ctx, v, cc.fork, th);
    if (o.signs) for (const s of o.signs) sign(ctx, v, s.x, s.text, s.votes, th, s.alpha);
    if (c && c.relay) c.relay.segs.forEach((sg, i) => { if (i > 0 || c.relay.segs.length === 1) { const who = o.segAuthor ? o.segAuthor(sg) : 'u/' + sg.by; relayMark(ctx, v, sg.x0, `part ${i + 1} · ${who}${o.relayKill && o.relayKill[i] != null ? ` · ☠ ${o.relayKill[i]}%` : ''}`, th, sg.by === (o.me || '')); } });
    if (o.lock) { ctx.fillStyle = th.night ? '#00000055' : '#ffffff55'; ctx.fillRect(0, 0, Math.max(0, v.X(o.lock)), v.H); }
    // fall marks: where everyone else fell (the crowd's scars)
    if (o.falls) for (const f of o.falls) { const x = v.X(f.x); if (x < -30 || x > v.W + 30) continue; const n = f.n, r = Math.min(9, 2.5 + Math.sqrt(n)) * Math.max(0.6, k); ctx.globalAlpha = 0.45; ctx.strokeStyle = th.night ? '#e9b8b0' : '#5b2a1e'; ctx.lineWidth = 2 * Math.max(0.6, k); const yy = v.Y(V.FLOOR) - 30 * k; ctx.beginPath(); ctx.moveTo(x - r, yy - r); ctx.lineTo(x + r, yy + r); ctx.moveTo(x + r, yy - r); ctx.lineTo(x - r, yy + r); ctx.stroke(); ctx.globalAlpha = 1; }
    cc.leaves.forEach((L, i) => leaf(ctx, v, L, t, o.leavesUsed & (1 << i)));
    cc.balls.forEach(b => ball(ctx, v, b, t));
    (cc.knots || []).forEach(n => { const x = v.X(n.x); if (x > -60 && x < v.W + 60) knotArt(ctx, x, v.Y(n.y), k, th, false, { top: Math.max(-4, v.Y(canopyY(n.x) - 4)) }); });
    cc.hooks.forEach((h, i) => {
      if (h.tw != null && o.snapped && (o.snapped & (1 << h.tw))) return;
      const [px, py] = V.hookPos(h, simT), x = v.X(px), y = v.Y(py); if (x < -80 || x > v.W + 80) return;
      // stem from the canopy
      const taut = o.hook === i, sway = taut ? 0 : Math.sin(t / 1100 + h.x * 0.01) * 10 * k;
      ctx.strokeStyle = th.stem; ctx.lineWidth = Math.max(1.2, 2.4 * k); ctx.globalAlpha = 0.85; const sy0 = Math.max(-4, v.Y(canopyY(px) - 4)); ctx.beginPath(); ctx.moveTo(x - sway * 0.6, sy0); ctx.quadraticCurveTo(x + sway, (y + sy0) / 2, x, y - 10 * k); ctx.stroke(); ctx.globalAlpha = 1;
      if (h.tw != null) twigArt(ctx, x, y, k, o.hook === i ? o.shakeHook || 0 : 0);
      else pegArt(ctx, x, y, k, h.a ? '#6d4a8a' : th.pod, h.a ? '#9673b3' : th.podHi);
      if (o.target === i) { ctx.strokeStyle = th.night ? '#ffe98a' : '#ffffff'; ctx.globalAlpha = 0.9; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, (20 + Math.sin(t / 140) * 2) * Math.max(0.7, k), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
      if (o.hook === i && o.sweet) {
        const pulse = 0.5 + 0.5 * Math.sin(t / 70);
        ctx.fillStyle = `rgba(255,212,94,${0.22 + pulse * 0.14})`; ctx.beginPath(); ctx.arc(x, y, (24 + pulse * 5) * Math.max(0.7, k), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (18 + pulse * 4) * Math.max(0.7, k), 0, Math.PI * 2); ctx.stroke();
      }
      if (o.hook === i && o.hookFlash) { ctx.strokeStyle = `rgba(255,255,255,${o.hookFlash})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (16 + (1 - o.hookFlash) * 22) * Math.max(0.7, k), 0, Math.PI * 2); ctx.stroke(); }
    });
    if (o.nemesis && cc.hooks[o.nemesis.hk]) nemesisMark(ctx, v, cc.hooks[o.nemesis.hk], o.nemesis, simT, th);
    cc.acorns.forEach((A, i) => { if (!(o.acornsGot & (1 << i))) acorn(ctx, v, A, t); });
    if (o.wallTex) drawWall(ctx, v, cc, o.wallTex, o.wallGlow || 0); else finish(ctx, v, cc.len, o.crossed ? { _crossed: true } : null);
    ground(ctx, v, th);
  }
  // Today's Nemesis Vine: a small warm tally tag on the pod that claimed the most real runners today. It carries the vine's
  // public number (#N), so it reads as the same "Vine #N" the thread and the fall line talk about. One tag, never more.
  function nemesisMark(ctx, v, h, nem, simT, th) {
    const [px, py] = V.hookPos(h, simT), x = v.X(px), y = v.Y(py), k = Math.max(0.7, v.k); if (x < -90 || x > v.W + 90) return;
    const text = nem._tx || (nem._tx = `☠ #${nem.vine} ${nem.pct}%`), fs = Math.round(10.5 * Math.min(1.25, k));
    ctx.font = `800 ${fs}px ${FONT}`;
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
      ctx.fillStyle = '#5aa64a'; for (const q of [0.35, 0.7]) { if (q > u) continue; const lx = sx + dx * q, ly = sy + dy * q; ctx.beginPath(); ctx.ellipse(lx + 5 * k, ly, 6 * k, 3 * k, 0.6, 0, Math.PI * 2); ctx.fill(); }
      const coil = o.coil || 0, cx = v.X(px), cy = v.Y(py); if (coil > 0.5) { ctx.strokeStyle = '#2f6e32'; ctx.lineWidth = Math.max(1.5, 3 * k); const turns = Math.min(6, coil / 14); for (let i = 0; i < turns; i++) { ctx.beginPath(); ctx.ellipse(cx, cy + (i - turns / 2) * 3 * k, 13 * k, 4 * k, 0, 0, Math.PI * 2); ctx.stroke(); } }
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
  // hats sit upright
  function hat(ctx, kind, r, tilt) {
    if (!kind || kind === 'none') return;
    ctx.save(); ctx.translate(0, -r * 1.05); ctx.rotate(tilt || 0);
    if (kind === 'sprig') { ctx.strokeStyle = '#3f6e2e'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.moveTo(0, r * 0.2); ctx.lineTo(r * 0.1, -r * 0.5); ctx.stroke(); ctx.fillStyle = '#5aa64a'; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.35, r * 0.32, r * 0.16, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.5, r * 0.32, r * 0.16, 0.5, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'acorn') { ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r * 0.42, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-r * 0.08, -r * 0.62, r * 0.16, r * 0.28); ctx.fillStyle = '#946640'; ctx.fillRect(-r * 0.78, -r * 0.04, r * 1.56, r * 0.16); }
    else if (kind === 'daisy') { ctx.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.3, -r * 0.2 + Math.sin(a) * r * 0.3, r * 0.2, r * 0.11, a, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#f0b429'; ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.16, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'beanie') { ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(0, r * 0.05, r * 0.7, r * 0.55, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#b8342a'; ctx.fillRect(-r * 0.72, -r * 0.05, r * 1.44, r * 0.2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -r * 0.55, r * 0.17, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'shroom') { ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r * 0.55, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; [[-0.4, -0.25], [0.15, -0.4], [0.45, -0.12]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a * r, b * r, r * 0.1, 0, Math.PI * 2); ctx.fill(); }); }
    else if (kind === 'crown') { ctx.fillStyle = '#e0a425'; ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.1); ctx.lineTo(-r * 0.6, -r * 0.4); ctx.lineTo(-r * 0.3, -r * 0.1); ctx.lineTo(0, -r * 0.55); ctx.lineTo(r * 0.3, -r * 0.1); ctx.lineTo(r * 0.6, -r * 0.4); ctx.lineTo(r * 0.6, r * 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.09, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'bow') { ctx.fillStyle = '#e07aa8'; ctx.beginPath(); ctx.moveTo(0, -r * 0.1); ctx.lineTo(-r * 0.5, -r * 0.4); ctx.lineTo(-r * 0.5, r * 0.2); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -r * 0.1); ctx.lineTo(r * 0.5, -r * 0.4); ctx.lineTo(r * 0.5, r * 0.2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c75b8c'; ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.14, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // the hedgehog: screen coords (sx, sy), radius px. o.hang = angle to the pod (paws up, no spin). o.stretch = stretch
  // along o.dir (negative = squash). o.face: 'focus' (narrowed eye + brow), 'startle' (big eye, o-mouth), 'joy' (^ eye).
  // o.scarf = {vx, vy, t, col}: a little scarf streaming behind you, longer and wilder the faster you go.
  function scarf(ctx, r, sc) {
    const sp = Math.hypot(sc.vx, sc.vy), L = r * (1.1 + Math.min(2.2, sp / 520)), ux = sp > 1 ? -sc.vx / sp : -0.6, uy = sp > 1 ? -sc.vy / sp : 0.8, nx = -uy, ny = ux, t = sc.t / 1000;
    const wav = (q) => Math.sin(t * (9 + sp / 140) - q * 5.2) * r * (0.12 + 0.28 * q) * (0.4 + Math.min(1, sp / 900));
    const x0 = ux * r * 0.55, y0 = uy * r * 0.55 + r * 0.15, pts = [];
    for (let i = 0; i <= 6; i++) { const q = i / 6, w = wav(q); pts.push([x0 + ux * L * q + nx * w, y0 + uy * L * q + ny * w + q * q * r * 0.35]); }
    const wd = r * 0.32; ctx.fillStyle = sc.col || '#d9483a'; ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const q = i / 6, hw = wd * (1 - q * 0.45); ctx.lineTo(pts[i][0] + nx * hw, pts[i][1] + ny * hw); }
    for (let i = 6; i >= 0; i--) { const q = i / 6, hw = wd * (1 - q * 0.45); ctx.lineTo(pts[i][0] - nx * hw, pts[i][1] - ny * hw); }
    ctx.closePath(); ctx.fill();
    // a darker stripe so it reads at any size
    ctx.strokeStyle = sc.edge || '#9c2b22'; ctx.lineWidth = Math.max(1, r * 0.09); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); ctx.stroke();
  }
  function hedgehogAt(ctx, sx, sy, r, rot, alpha, o) {
    o = o || {}; ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.translate(sx, sy);
    if (o.scarf) scarf(ctx, r, o.scarf);
    if (o.stretch) { const st = Math.max(-0.4, Math.min(0.45, o.stretch)); ctx.rotate(o.dir || 0); ctx.scale(1 + st, 1 - st * 0.6); ctx.rotate(-(o.dir || 0)); }
    ctx.save(); ctx.rotate(o.hang != null ? o.hang : (rot || 0));
    if (o.hang != null) { ctx.fillStyle = '#5b3a22'; ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 1.02, r * 0.2, r * 0.3, -0.3, 0, Math.PI * 2); ctx.ellipse(r * 0.28, -r * 1.02, r * 0.2, r * 0.3, 0.3, 0, Math.PI * 2); ctx.fill(); }
    if (o.curl) { // curled up (the real mid-air curl only): all spines, no face
      ctx.fillStyle = o.tint || '#5e3a20'; ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, a2 = a + Math.PI / 18; ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); ctx.lineTo(Math.cos(a2) * r * 0.85, Math.sin(a2) * r * 0.85); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = o.tint || '#7a4c2c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ecd1a4'; ctx.beginPath(); ctx.arc(r * 0.2, r * 0.2, r * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); hat(ctx, o.hat, r * 1.05, o.tilt || 0); ctx.restore(); ctx.globalAlpha = 1; return;
    }
    ctx.fillStyle = o.tint || '#6e4528'; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, a2 = a + Math.PI / 14, sp = o.ruffle ? 1.35 + Math.sin(i * 2.3 + o.ruffle) * 0.08 : 1.35; ctx.lineTo(Math.cos(a) * r * sp, Math.sin(a) * r * sp); ctx.lineTo(Math.cos(a2) * r * 0.95, Math.sin(a2) * r * 0.95); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.tint || '#8a5a36'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ecd1a4'; ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.18, r * 0.62, r * 0.55, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#23180f'; ctx.beginPath(); ctx.arc(r * 0.95, r * 0.28, r * 0.16, 0, Math.PI * 2); ctx.fill();
    const face = o.wince ? 'wince' : o.face;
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
    ctx.restore();
    hat(ctx, o.hat, r * 1.15, o.tilt || 0);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function hedgehog(ctx, v, x, y, rot, scale, alpha, o) { hedgehogAt(ctx, v.X(x), v.Y(y), V.R * Math.max(0.62, v.k) * (scale || 1), rot, alpha, o); }
  function tag(ctx, text, sx, sy, col, alpha, bold) {
    ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.font = `700 11px ${FONT}`; const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = bold ? col : '#fffaf0e0'; rr(ctx, sx - w / 2, sy - 9, w, 17, 8.5); ctx.fill(); ctx.fillStyle = bold ? '#fff' : col; ctx.textAlign = 'center'; ctx.fillText(text, sx, sy + 3.5); ctx.globalAlpha = 1;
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
    cc.hooks.forEach(hk => { ctx.strokeStyle = th.stem; ctx.globalAlpha = 0.5; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(hk.x * sx, 0); ctx.lineTo(hk.x * sx, Ty(hk.y)); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = hk.tw != null ? '#c8a77a' : hk.a ? '#6d4a8a' : th.pod; ctx.beginPath(); ctx.arc(hk.x * sx, Ty(hk.y), 2.6, 0, Math.PI * 2); ctx.fill(); });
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
  root.VR = { TOP, VH, FONT, THEMES, SKIES, themeOf, rr, pathAt, view, view2, world, relayMark, vine, hedgehog, hedgehogAt, hat, tag, strip, icon, pegArt, twigArt, knotArt, backdrop, ground, sign, hsh, nemesisMark, flowRays, sweetPath, usesStrips: useStrips, warmThemes, uploadWarm, bakeWall, drawWall, drawShards, drawEntryScars };
})(this);
