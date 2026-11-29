// Vineswing renderer: shared drawing for play, editor, previews and feed thumbnails.
(function (root) {
  'use strict';
  const V = root.VS, TOP = -70, VH = 830;
  const FONT = 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  function rr(ctx, x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  // a view maps world -> screen. k = pixels per world unit
  // k0: explicit scale; top: world y at the top edge (otherwise the floor band is anchored to the bottom)
  function view(W, H, camX, zoom, k0, top) { const k = k0 || (H / VH) * (zoom || 1), off = top != null ? -(top - TOP) * k : (H - VH * k); return { W, H, k, camX, VW: W / k, X: x => (x - camX) * k, Y: y => (y - TOP) * k + off }; }

  function backdrop(ctx, v) {
    const { W, H, k, camX } = v, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eaf4da'); g.addColorStop(1, '#f7f0dc'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // distant sun + clouds
    ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(W * 0.78, v.Y(40), 46 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffffb0'; const cl = (camX * 0.05) % 900;
    for (let i = -1; i < 3; i++) { const cx = (i * 900 - cl + 300) * k, cy = v.Y(i % 2 ? 20 : 90); ctx.beginPath(); ctx.ellipse(cx, cy, 70 * k, 18 * k, 0, 0, Math.PI * 2); ctx.ellipse(cx + 50 * k, cy - 10 * k, 46 * k, 16 * k, 0, 0, Math.PI * 2); ctx.fill(); }
    const layer = (par, y, r, col, gap) => { ctx.fillStyle = col; const off = (camX * par) % gap; for (let x = -gap - off; x < v.VW + gap; x += gap) { ctx.beginPath(); ctx.arc(x * k, v.Y(y), r * k, Math.PI, 0); ctx.fill(); ctx.fillRect(x * k - r * k, v.Y(y), 2 * r * k, H); } };
    layer(0.12, 520, 130, '#dcebc4', 230); layer(0.28, 590, 86, '#cfe3b0', 160);
    ctx.fillStyle = '#c3dc9f'; ctx.fillRect(0, v.Y(640), W, H);
  }
  function ground(ctx, v) {
    const { W, H, k, camX } = v, y0 = v.Y(V.FLOOR);
    ctx.fillStyle = '#4b7a3a'; ctx.fillRect(0, y0, W, H - y0);
    ctx.fillStyle = '#3c6630'; for (let x = -((camX * k) % (26 * k)) - 26 * k; x < W + 26; x += 26 * k) { ctx.beginPath(); ctx.arc(x, y0 + 4 * k, 15 * k, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#8a3b2a'; for (let x = -((camX * k) % (18 * k)) - 18 * k; x < W + 18; x += 18 * k) { ctx.beginPath(); ctx.moveTo(x, y0 - 5 * k); ctx.lineTo(x + 4 * k, y0 - 14 * k); ctx.lineTo(x + 8 * k, y0 - 5 * k); ctx.fill(); }
  }
  function thornSides(ctx, x, w, y0, y1, k, down) {
    ctx.fillStyle = '#8a3b2a';
    for (let yy = y0 + 10 * k; yy < y1; yy += 22 * k) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 8 * k, yy + 5 * k); ctx.lineTo(x, yy + 10 * k); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + w, yy + 8 * k); ctx.lineTo(x + w + 8 * k, yy + 13 * k); ctx.lineTo(x + w, yy + 18 * k); ctx.fill(); }
  }
  function pillar(ctx, v, p) {
    const x = v.X(p.x), w = V.PW * v.k, y = v.Y(p.y), k = v.k; if (x > v.W + 40 || x + w < -40) return;
    ctx.fillStyle = '#3c6630'; rr(ctx, x, y, w, v.H - y + 20, 14 * k); ctx.fill();
    ctx.fillStyle = '#4b7a3a'; rr(ctx, x + 4 * k, y + 3 * k, w - 8 * k, v.H - y, 12 * k); ctx.fill();
    thornSides(ctx, x, w, y, v.H, k);
    ctx.fillStyle = '#8a3b2a'; for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += 14 * k) { ctx.beginPath(); ctx.moveTo(xx, y + 2); ctx.lineTo(xx + 5 * k, y - 9 * k); ctx.lineTo(xx + 10 * k, y + 2); ctx.fill(); }
  }
  function hang(ctx, v, p) {
    const x = v.X(p.x), w = V.PW * v.k, y = v.Y(p.y), k = v.k; if (x > v.W + 40 || x + w < -40) return;
    ctx.fillStyle = '#3c6630'; rr(ctx, x, -20, w, y + 20, 14 * k); ctx.fill();
    ctx.fillStyle = '#4b7a3a'; rr(ctx, x + 4 * k, -20, w - 8 * k, y + 17 - 3 * k, 12 * k); ctx.fill();
    thornSides(ctx, x, w, -20, y - 10 * k, k);
    ctx.fillStyle = '#8a3b2a'; for (let xx = x + 6 * k; xx < x + w - 4 * k; xx += 14 * k) { ctx.beginPath(); ctx.moveTo(xx, y - 2); ctx.lineTo(xx + 5 * k, y + 9 * k); ctx.lineTo(xx + 10 * k, y - 2); ctx.fill(); }
    // a few dangling leaves
    ctx.fillStyle = '#5aa64a'; ctx.beginPath(); ctx.ellipse(x + 14 * k, y + 2 * k, 7 * k, 3.5 * k, 0.9, 0, Math.PI * 2); ctx.fill();
  }
  function mushroom(ctx, v, m, sq) {
    const k = v.k, x = v.X(m.x), y = v.Y(V.FLOOR); sq = sq || 0; if (x < -80 || x > v.W + 80) return;
    const w = 56 * k * (1 + sq * 0.3), h = 34 * k * (1 - sq * 0.4);
    ctx.fillStyle = '#f1e4c2'; rr(ctx, x - 12 * k, y - 34 * k, 24 * k, 34 * k, 8 * k); ctx.fill();
    ctx.fillStyle = '#d4412f'; ctx.beginPath(); ctx.ellipse(x, y - 30 * k, w, h, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; [[-28, -42], [0, -54], [26, -40], [-10, -36]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * k * (1 + sq * 0.3), y + dy * k * (1 - sq * 0.3) + 6 * k, 5 * k, 0, Math.PI * 2); ctx.fill(); });
  }
  function pegArt(ctx, x, y, k, col) {
    ctx.fillStyle = '#6e8f4a'; ctx.beginPath(); ctx.ellipse(x + 9 * k, y - 10 * k, 9 * k, 4 * k, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col || '#8a5a36'; ctx.beginPath(); ctx.arc(x, y, 11 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b4855a'; ctx.beginPath(); ctx.arc(x, y - 1.5 * k, 8 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff55'; ctx.beginPath(); ctx.arc(x - 3 * k, y - 4 * k, 3 * k, 0, Math.PI * 2); ctx.fill();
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
    ctx.strokeStyle = '#8fd27e'; ctx.lineWidth = 3 * k; ctx.setLineDash([6 * k, 6 * k]); ctx.lineDashOffset = -(t || 0) / 25; ctx.beginPath(); ctx.arc(0, 0, V.LEAF * k * (1 + pulse), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.rotate(-0.5); ctx.fillStyle = '#4fa047'; ctx.beginPath(); ctx.moveTo(-24 * k, 0); ctx.quadraticCurveTo(0, -20 * k, 24 * k, 0); ctx.quadraticCurveTo(0, 20 * k, -24 * k, 0); ctx.fill();
    ctx.strokeStyle = '#2f6e32'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(-22 * k, 0); ctx.lineTo(22 * k, 0); ctx.stroke();
    ctx.rotate(0.5); ctx.fillStyle = '#ffffffcc'; ctx.beginPath(); ctx.moveTo(30 * k, -6 * k); ctx.lineTo(40 * k, 0); ctx.lineTo(30 * k, 6 * k); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function acorn(ctx, v, A, t, ghost) {
    const k = v.k, x = v.X(A.x), y = v.Y(A.y) + Math.sin((t || 0) / 300 + A.x) * 3 * k; if (x < -40 || x > v.W + 40) return;
    ctx.save(); ctx.globalAlpha = ghost ? 0.3 : 1; ctx.translate(x, y);
    if (!ghost) { ctx.fillStyle = '#ffe9a066'; ctx.beginPath(); ctx.arc(0, 0, 22 * k, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#d99a2b'; ctx.beginPath(); ctx.ellipse(0, 4 * k, 10 * k, 12 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3c25a'; ctx.beginPath(); ctx.ellipse(-3 * k, 3 * k, 3.5 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, -5 * k, 12 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-1.5 * k, -14 * k, 3 * k, 6 * k);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function finish(ctx, v, len) {
    const k = v.k, x = v.X(len); if (x > v.W + 140 || x < -160) return;
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(x - 6 * k, v.Y(250), 12 * k, v.Y(V.FLOOR) - v.Y(250)); ctx.fillRect(x + 90 * k, v.Y(250), 12 * k, v.Y(V.FLOOR) - v.Y(250));
    ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 14 * k; ctx.beginPath(); ctx.arc(x + 48 * k, v.Y(255), 52 * k, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e98f8f'; for (const a of [3.5, 4.2, 5.0, 5.7]) { ctx.beginPath(); ctx.arc(x + 48 * k + Math.cos(a) * 52 * k, v.Y(255) + Math.sin(a) * 52 * k, 6 * k, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e0a425'; rr(ctx, x + 8 * k, v.Y(205), 82 * k, 26 * k, 8 * k); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${14 * k}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('FINISH', x + 49 * k, v.Y(223));
  }
  function stump(ctx, v) { const k = v.k, x = v.X(V.START.x), y = v.Y(V.START.y + V.R); if (x < -100) return; ctx.fillStyle = '#8a5a36'; rr(ctx, x - 34 * k, y, 68 * k, v.Y(V.FLOOR) - y, 8 * k); ctx.fill(); ctx.fillStyle = '#c9a06f'; ctx.beginPath(); ctx.ellipse(x, y, 34 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a77f52'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 20 * k, 5 * k, 0, 0, Math.PI * 2); ctx.stroke(); }

  // full course; o = {t (ms, for anim), simT (s, for bob pegs), target, hook, hookFlash, squash, acornsGot, leavesUsed, editor, sel, falls}
  function world(ctx, v, c, cc, o) {
    o = o || {}; const t = o.t || 0, simT = o.simT || 0, k = v.k;
    if (!(k > 0.02) || !(v.W > 0)) return; // not laid out yet (a zero scale would never finish the tiling loops)
    backdrop(ctx, v); stump(ctx, v);
    cc.pillars.forEach(p => pillar(ctx, v, p)); cc.hangs.forEach(p => hang(ctx, v, p));
    cc.mush.forEach((m, i) => mushroom(ctx, v, m, o.squash && o.squash[i]));
    // fall marks: where everyone else fell (the crowd's scars)
    if (o.falls) for (const f of o.falls) { const x = v.X(f.x); if (x < -30 || x > v.W + 30) continue; const n = f.n, r = Math.min(10, 3 + Math.sqrt(n)) * k; ctx.globalAlpha = 0.55; ctx.strokeStyle = '#5b2a1e'; ctx.lineWidth = 2.5 * k; ctx.beginPath(); ctx.moveTo(x - r, v.Y(V.FLOOR) - 26 * k - r); ctx.lineTo(x + r, v.Y(V.FLOOR) - 26 * k + r); ctx.moveTo(x + r, v.Y(V.FLOOR) - 26 * k - r); ctx.lineTo(x - r, v.Y(V.FLOOR) - 26 * k + r); ctx.stroke(); ctx.globalAlpha = 1; }
    cc.leaves.forEach((L, i) => leaf(ctx, v, L, t, o.leavesUsed & (1 << i)));
    cc.balls.forEach(b => ball(ctx, v, b, t));
    cc.hooks.forEach((h, i) => {
      const [px, py] = V.hookPos(h, simT), x = v.X(px), y = v.Y(py); if (x < -80 || x > v.W + 80) return;
      if (h.a) { ctx.strokeStyle = '#8a5a3655'; ctx.lineWidth = 3 * k; ctx.setLineDash([4 * k, 6 * k]); ctx.beginPath(); ctx.moveTo(x, v.Y(h.y - h.a)); ctx.lineTo(x, v.Y(h.y + h.a)); ctx.stroke(); ctx.setLineDash([]); }
      pegArt(ctx, x, y, k, h.a ? '#6d4a8a' : null);
      if (o.target === i) { ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t / 30; ctx.beginPath(); ctx.arc(x, y, (19 + Math.sin(t / 150) * 2) * k, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      if (o.hook === i) { ctx.strokeStyle = `rgba(63,138,66,${0.5 + (o.hookFlash || 0) * 0.5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (16 + (o.hookFlash || 0) * 10) * k, 0, Math.PI * 2); ctx.stroke(); }
    });
    cc.acorns.forEach((A, i) => { if (!(o.acornsGot & (1 << i))) acorn(ctx, v, A, t); });
    finish(ctx, v, cc.len); ground(ctx, v);
  }
  function vine(ctx, v, px, py, x, y, alpha, col) {
    const k = v.k, sx = v.X(px), sy = v.Y(py), ex = v.X(x), ey = v.Y(y), mx = (sx + ex) / 2 + (ey - sy) * 0.06, my = (sy + ey) / 2 + 6 * k;
    ctx.globalAlpha = alpha; ctx.strokeStyle = col || '#3f8a42'; ctx.lineWidth = 4 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
    if (!col) { ctx.fillStyle = '#5aa64a'; for (const q of [0.3, 0.6]) { const lx = sx + (ex - sx) * q, ly = sy + (ey - sy) * q + 4 * k; ctx.beginPath(); ctx.ellipse(lx + 5 * k, ly, 6 * k, 3 * k, 0.6, 0, Math.PI * 2); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }
  // hats sit upright on the rolling hedgehog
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
  // the hedgehog: screen coords (sx, sy), radius px
  function hedgehogAt(ctx, sx, sy, r, rot, alpha, o) {
    o = o || {}; ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.translate(sx, sy);
    ctx.save(); ctx.rotate(rot || 0); if (o.squash) ctx.scale(1 + o.squash, 1 - o.squash);
    ctx.fillStyle = o.tint || '#6e4528'; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, a2 = a + Math.PI / 14; ctx.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); ctx.lineTo(Math.cos(a2) * r * 0.95, Math.sin(a2) * r * 0.95); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.tint || '#8a5a36'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ecd1a4'; ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.18, r * 0.62, r * 0.55, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#23180f'; ctx.beginPath(); ctx.arc(r * 0.95, r * 0.28, r * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.05, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e98f8f88'; ctx.beginPath(); ctx.ellipse(r * 0.4, r * 0.38, r * 0.15, r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    hat(ctx, o.hat, r * 1.15, o.tilt || 0);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function hedgehog(ctx, v, x, y, rot, scale, alpha, o) { hedgehogAt(ctx, v.X(x), v.Y(y), V.R * v.k * (scale || 1), rot, alpha, o); }
  function tag(ctx, text, sx, sy, col, alpha, bold) {
    ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.font = `800 11px ${FONT}`; const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = bold ? col : '#fffaf0e6'; rr(ctx, sx - w / 2, sy - 9, w, 17, 8); ctx.fill(); ctx.fillStyle = bold ? '#fff' : col; ctx.textAlign = 'center'; ctx.fillText(text, sx, sy + 3.5); ctx.globalAlpha = 1;
  }
  // feed thumbnail: the whole course squeezed into a strip
  function strip(ctx, w, h, c, cc, o) {
    o = o || {}; cc = cc || V.compile(c); const sx = w / (cc.len + 150), Ty = y => ((y + 60) / 800) * h;
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e7f2d5'); g.addColorStop(1, '#f2ecd6'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#cfe3b0'; for (let x = 0; x < w; x += 22) { ctx.beginPath(); ctx.arc(x, Ty(600), 16, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#c3dc9f'; ctx.fillRect(0, Ty(640), w, h);
    ctx.fillStyle = '#4b7a3a'; ctx.fillRect(0, Ty(V.FLOOR), w, h);
    if (o.route) { ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]); ctx.beginPath(); for (let i = 0; i < o.route.length; i += 9) { const X = o.route[i] * sx, Y = Ty(o.route[i + 1]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = '#3c6630'; cc.pillars.forEach(p => { rr(ctx, p.x * sx, Ty(p.y), Math.max(3, V.PW * sx), h, 2); ctx.fill(); });
    cc.hangs.forEach(p => { rr(ctx, p.x * sx, -4, Math.max(3, V.PW * sx), Ty(p.y) + 4, 2); ctx.fill(); });
    ctx.fillStyle = '#d4412f'; cc.mush.forEach(m => { ctx.beginPath(); ctx.ellipse(m.x * sx, Ty(V.FLOOR - 26), 5, 3.5, 0, Math.PI, 0); ctx.fill(); });
    ctx.fillStyle = '#8a3b2a'; cc.balls.forEach(b => { ctx.beginPath(); ctx.arc(b.x * sx, Ty(b.y), 3.4, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#4fa047'; cc.leaves.forEach(L => { ctx.beginPath(); ctx.ellipse(L.x * sx, Ty(L.y), 4.5, 2.5, -0.5, 0, Math.PI * 2); ctx.fill(); });
    cc.hooks.forEach(hk => { ctx.fillStyle = hk.a ? '#6d4a8a' : '#8a5a36'; ctx.beginPath(); ctx.arc(hk.x * sx, Ty(hk.y), 2.6, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#e0a425'; cc.acorns.forEach(A => { ctx.beginPath(); ctx.arc(A.x * sx, Ty(A.y), 2.2, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(V.START.x * sx - 3, Ty(V.START.y + 20), 6, h); ctx.fillRect(cc.len * sx, Ty(250), 2, h); ctx.fillRect(cc.len * sx + 9, Ty(250), 2, h);
    ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cc.len * sx + 5.5, Ty(258), 5.5, Math.PI, 0); ctx.stroke();
  }
  // small icon for a piece (palette chips)
  function icon(ctx, t, s) {
    ctx.clearRect(0, 0, s, s); const v = { k: s / 70, W: s, H: s, X: x => x, Y: y => y }, k = v.k, c = s / 2;
    if (t === 'peg') pegArt(ctx, c, c + 2, k * 1.6);
    else if (t === 'bob') { ctx.strokeStyle = '#8a5a3688'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(c, 6); ctx.lineTo(c, s - 6); ctx.stroke(); ctx.setLineDash([]); pegArt(ctx, c, c, k * 1.5, '#6d4a8a'); }
    else if (t === 'mush') { mushroom(ctx, { k: k * 0.9, W: s, H: s, X: () => c, Y: () => s * 0.92 }, { x: 0 }, 0); }
    else if (t === 'pillar') { ctx.fillStyle = '#3c6630'; rr(ctx, c - 12, s * 0.3, 24, s, 6); ctx.fill(); ctx.fillStyle = '#4b7a3a'; rr(ctx, c - 9, s * 0.3 + 2, 18, s, 5); ctx.fill(); ctx.fillStyle = '#8a3b2a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(c - 10 + i * 7, s * 0.3 + 1); ctx.lineTo(c - 7 + i * 7, s * 0.3 - 6); ctx.lineTo(c - 4 + i * 7, s * 0.3 + 1); ctx.fill(); } }
    else if (t === 'hang') { ctx.fillStyle = '#3c6630'; rr(ctx, c - 12, -6, 24, s * 0.7, 6); ctx.fill(); ctx.fillStyle = '#4b7a3a'; rr(ctx, c - 9, -6, 18, s * 0.7 - 2, 5); ctx.fill(); ctx.fillStyle = '#8a3b2a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(c - 10 + i * 7, s * 0.7 - 7); ctx.lineTo(c - 7 + i * 7, s * 0.7); ctx.lineTo(c - 4 + i * 7, s * 0.7 - 7); ctx.fill(); } }
    else if (t === 'ball') ball(ctx, { k: k * 1.1, W: s, H: s, X: () => c, Y: () => c }, { x: 0, y: 0 }, 0);
    else if (t === 'leaf') leaf(ctx, { k: k * 0.95, W: s, H: s, X: () => c - 4, Y: () => c }, { x: 0, y: 0 }, 0, 0);
    else if (t === 'acorn') acorn(ctx, { k: k * 1.4, W: s, H: s, X: () => c, Y: () => c + 2 }, { x: 0, y: 0 }, 0);
  }
  root.VR = { TOP, VH, FONT, rr, view, world, vine, hedgehog, hedgehogAt, hat, tag, strip, icon, pegArt, backdrop, ground };
})(this);
