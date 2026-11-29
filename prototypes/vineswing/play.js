// Vineswing run screen: hold to grab the nearest peg, let go to fly. Races ghosts of real(ish) redditors.
// mode 'play' = a posted course; mode 'test' = clearing your own draft before you can post it.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB, A = root.VA;
  const { $, h, esc, fmt, num, I, medal, acornRow, MEDAL_NAME, SFX } = A;

  function open(c, opts) {
    opts = opts || {};
    const test = opts.mode === 'test', C = test ? V.compile(c) : B.cc(c);
    const el = h(`<div>
      <div class="play-top"><button class="ib back" id="x">${I(test ? 'close' : 'back')}</button><div class="ttl" style="flex:1">${esc(c.title || 'Untitled')}<small>${test ? 'Test run · clear it to post' : 'by u/' + esc(c.by) + (c.id === B.dailyId() ? ' · Course of the Day' : '')}</small></div><button class="ib" id="rs" aria-label="Restart">${I('restart')}</button></div>
      <div class="hud" id="hud"></div>
      <div class="field" id="fld"><canvas id="cv"></canvas></div></div>`);
    A.push(el, () => { alive = false; SFX.setWind(0); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); if (!test && attemptsSinceSubmit > 0 && !finished) B.submitRun(c, { done: false, tries: attemptsSinceSubmit }); opts.onClose && opts.onClose(); });
    const cv = $('#cv', el), ctx = cv.getContext('2d'), fld = $('#fld', el);
    let alive = true;

    // ghosts
    const COLS = ['#b8467a', '#3f8a42', '#2c8fb8', '#d0721e', '#7d5bd6'];
    let GH = [];
    if (!test) { try { GH = B.ghosts(c); } catch (e) { console.error(e); } }
    if (test && opts.prevPlan) { const g = V.runPlan(C, opts.prevPlan, { path: true }); GH = [{ label: 'your last clear', hat: B.S.me.hat, path: g.path, done: g.done, t: g.t, col: '#3f8a42', kind: 'pb' }]; }
    const falls = test ? [] : B.falls(c);

    // state
    // test hook: drive the hold exactly like runPlan does (tick-accurate), through the real game loop
    let auto = null;
    function autoplay(plan) {
      let i = 0, phase = 'press', since = 0, r = 0, g = 0;
      auto = { hold: true, after(ev) {
        if (ev === 'hook') { const d0 = plan[i] || [60, 0]; r = d0[0]; g = d0[1]; phase = 'hooked'; since = 0; return; }
        since++;
        if (phase === 'hooked' && since >= r) { this.hold = false; phase = 'air'; since = 0; i++; if (i >= plan.length) phase = 'out'; }
        else if (phase === 'air' && since >= g) { this.hold = true; phase = 'press'; }
      } };
    }
    let s = V.newState(), hold = false, lastHold = false, n = 0, log = [], acc = 0, attempts = 1, attemptsSinceSubmit = 1, deadT = 0, finished = false, passed = new Set();
    let camX = 0, W = 0, H = 0, dpr = 1, v = null, trail = [], route = [], parts = [], pops = [], shake = 0, squash = {}, hookFlash = 0, bestRun = null;
    const myRun = !test && B.S.runs[c.id];
    function reset() { s = V.newState(); hold = false; auto = null; route = []; lastHold = false; n = 0; log = []; trail.length = 0; deadT = 0; passed.clear(); camX = 0; parts.length = 0; }
    function resize() { const r = fld.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; }
    new ResizeObserver(resize).observe(fld);

    // input: press and hold anywhere on the field
    const down = e => { if (finished || e.target.closest('.shade')) return; SFX.unlock(); hold = true; if (!s.started) SFX.start(); if (e.cancelable) e.preventDefault(); };
    const up = () => { hold = false; };
    const kd = e => { if (e.code === 'Space' && !e.repeat && !finished) { SFX.unlock(); hold = true; e.preventDefault(); } if (e.code === 'KeyR') restart(); };
    const ku = e => { if (e.code === 'Space') hold = false; };
    fld.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku);
    function restart() { if (finished) return; if (s.started) { attempts++; attemptsSinceSubmit++; } reset(); }
    $('#rs', el).onclick = e => { e.stopPropagation(); SFX.tap(); restart(); };
    $('#x', el).onclick = () => { SFX.tap(); A.pop(); };

    function hud() {
      const ac = C.acorns.length ? `<span class="hp">🌰 ${V.bits(s.acorns)}/${C.acorns.length}</span>` : '';
      const best = test ? (opts.prevT ? `<span class="hp"><small>Clear</small> ${fmt(opts.prevT)}</span>` : '') : (myRun && myRun.best ? `<span class="hp"><small>Best</small> ${fmt(myRun.best)}</span>` : (c.builderT ? `<span class="hp"><small>Builder</small> ${fmt(c.builderT)}</span>` : ''));
      $('#hud', el).innerHTML = `<span class="hp" style="min-width:66px">${fmt(s.t)}</span><span class="hp"><small>Try</small> ${attempts}</span>${best}${ac}`;
    }
    const ghostAt = (g, t) => { const L = g.path.length / 3, i = Math.min(L - 1, Math.floor(t * 30)); return { x: g.path[i * 3], y: g.path[i * 3 + 1], hk: g.path[i * 3 + 2], end: i >= L - 1 }; };

    function onFinish() {
      finished = true; hold = false;
      const plan = V.planFromLog(C, log), check = V.runPlan(C, plan);
      if (!check.done || Math.abs(check.t - s.t) > 1e-6) console.warn('replay mismatch', check.t, s.t);
      const res = { done: true, t: s.t, plan, acornMask: s.acorns, tries: attemptsSinceSubmit };
      setTimeout(() => (test ? testCard : playCard)(res), 650);
    }

    // ---------- finish cards ----------
    function shade(html) { const d = h(`<div class="shade"><div class="sheet">${html}</div></div>`); fld.appendChild(d); return d; }
    function again(d) { d.remove(); finished = false; attempts++; attemptsSinceSubmit = 1; reset(); }
    function playCard(res) {
      const out = B.submitRun(c, res); attemptsSinceSubmit = 0;
      const r = B.S.runs[c.id], bd = B.board(c), st = B.stats(c), isDaily = c.id === B.dailyId();
      const fin = B.players(c).filter(p => p.t).sort((a, b) => a.t - b.t), ahead = fin.filter(p => p.t < r.best).pop();
      const m = B.medalFor(c, res.t);
      if (m === 3) SFX.gold(); else SFX.finish();
      const delta = out.prev ? res.t - out.prev : null;
      const lb = bd.rows.slice(0, 3).map(x => `<div class="r"><span class="k">#${x.rank}</span><canvas class="av" data-av="${x.h}"></canvas><span class="n">u/${esc(x.n)}</span><span class="tm">${fmt(x.t)}</span></div>`).join('') + (bd.mine ? `<div class="r me"><span class="k">#${bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span><span class="tm">${fmt(bd.mine.t)}</span></div>` : '');
      const next = B.list('hot').find(x => x.id !== c.id && !(B.S.runs[x.id] && B.S.runs[x.id].best));
      const headline = out.beatBuilder ? 'You beat the builder!' : m === 3 ? 'Gold again' : out.firstClear ? 'Through the gate!' : out.newBest ? 'New best!' : 'Finished';
      const d = shade(`<div class="row" style="gap:14px">${medal(m, true)}<div style="flex:1"><h2>${headline}</h2><div class="muted">${MEDAL_NAME[m]}${m < 3 ? ` · gold = under ${fmt(c.builderT)}` : ''}</div></div></div>
        <div class="row mt" style="align-items:flex-end"><div class="bigt">${fmt(res.t)}</div>${delta != null ? `<div class="delta" style="color:${delta < 0 ? 'var(--leaf2)' : 'var(--mute)'}">${delta < 0 ? '−' + Math.abs(delta).toFixed(2) + 's best' : 'best ' + fmt(r.best)}</div>` : ''}</div>
        <div class="muted mt2">#${bd.mine.rank} of ${num(st.finishes)} finishers · ${res.tries} ${res.tries === 1 ? 'try' : 'tries'}${C.acorns.length ? ' · ' + acornRow(V.bits(res.acornMask), C.acorns.length) : ''}</div>
        ${ahead ? `<div class="ahead">${I('target')} u/${esc(ahead.n)} is ${r.best - ahead.t < 0.01 ? 'a hair' : (r.best - ahead.t).toFixed(2) + 's'} ahead of you</div>` : `<div class="ahead" style="background:#e0a42526;color:#8a5d08">${I('crown')} You're the fastest on this course</div>`}
        ${out.xp.length ? `<div class="xpl">${out.xp.map(([n, why]) => `<div><span>${esc(why)}</span><b>+${n} XP</b></div>`).join('')}</div>` : ''}
        <div class="card lb mt" style="box-shadow:none;background:#fffaf0">${lb}</div>
        ${r.rated == null && !c.mine ? `<div class="rate"><button data-rate="1">${I('heart')} Good course</button><button data-rate="-1">Not for me</button></div>` : ''}
        <div class="row mt"><button class="btn" id="ag">${I('restart')} Again</button>${next ? `<button class="btn alt" id="nx">Next ${I('next')}</button>` : ''}</div>
        ${isDaily ? `<button class="btn alt mt2" id="cp">${I('copy')} Copy result for the comments</button>` : ''}`);
      A.hydrate(d);
      A.xpToasts({ xp: [], levelUp: out.levelUp }); // the card lists the XP itself
      d.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => { SFX.tap(); B.rate(c, +b.dataset.rate); b.parentNode.innerHTML = `<div class="tiny" style="padding:8px 0">${+b.dataset.rate > 0 ? 'Upvoted. The builder will hear about it.' : 'Noted.'}</div>`; });
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      if (next) $('#nx', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => open(next, { mode: 'play' }), 200); };
      if (isDaily) $('#cp', d).onclick = () => {
        const txt = `Vineswing · Day ${B.S.day} · ${c.title}\n${fmt(r.best)} · ${MEDAL_NAME[r.medal]} · ${'🌰'.repeat(r.acorns)}${'▫️'.repeat(Math.max(0, C.acorns.length - r.acorns))}\n#${bd.mine.rank} of ${num(st.finishes)} · ${r.tries} tries · 🔥${B.S.me.streak}`;
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => A.toast(`${I('check')} Copied. Paste it in the post's comments.`)).catch(() => A.toast('Copy failed: ' + esc(txt.split('\n')[1])));
      };
    }
    function testCard(res) {
      SFX.finish();
      const prev = opts.prevT, better = !prev || res.t < prev;
      const d = shade(`<div class="row" style="gap:14px">${medal(3, true)}<div style="flex:1"><h2>Cleared!</h2><div class="muted">${better ? 'This is your builder time.' : 'Your earlier clear was faster; keeping that one.'}</div></div></div>
        <div class="row mt" style="align-items:flex-end"><div class="bigt">${fmt(res.t)}</div>${prev ? `<div class="delta">${better ? '−' + (prev - res.t).toFixed(2) + 's' : 'clear ' + fmt(prev)}</div>` : ''}</div>
        <div class="muted mt2">Redditors get gold only if they beat your time, so a fast clear makes your course harder to master. They'll race your ghost.</div>
        <div class="row mt"><button class="btn" id="tpost">${I('sparkle')} Post it</button><button class="btn alt" id="ag">${I('restart')} Faster</button></div>
        <button class="btn alt mt2" id="ed">${I('edit')} Keep editing</button>`);
      opts.onClear && opts.onClear(better ? res : null, res, route.slice());
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#ed', d).onclick = () => { SFX.tap(); A.pop(); };
      $('#tpost', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => opts.onPost && opts.onPost(), 200); };
    }

    // ---------- loop ----------
    let last = performance.now();
    function frame(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!W || !H) { resize(); if (!W || !H) { requestAnimationFrame(frame); return; } }
      if (!finished) acc += dt;
      while (acc >= V.DT) {
        acc -= V.DT;
        if (auto) hold = auto.hold;
        if (!s.started && !hold) break;
        if (s.dead || s.done) { acc = 0; break; }
        if (hold !== lastHold) { log.push(n); lastHold = hold; }
        const ev = V.step(C, s, hold); n++;
        if (n % 4 === 0) route.push(Math.round(s.x), Math.round(s.y));
        if (auto) auto.after(ev);
        if (ev === 'hook') { SFX.hook(); hookFlash = 1; }
        else if (ev === 'release') { const sp = Math.min(1, Math.hypot(s.vx, s.vy) / 1300); SFX.release(sp); for (let i = 0; i < 6; i++) parts.push({ x: s.x, y: s.y, vx: -s.vx * 0.1 + (Math.random() - 0.5) * 80, vy: -s.vy * 0.1 + (Math.random() - 0.5) * 80, t: 0, d: 0.4, col: '#7fbf5a', r: 3 }); }
        else if (ev === 'bounce') { SFX.bounce(); C.mush.forEach((m, i) => { if (Math.abs(s.x - m.x) < 70) squash[i] = 1; }); shake = 4; }
        else if (ev === 'boost') { SFX.boost(); shake = 5; for (let i = 0; i < 16; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 300 - s.vx * 0.2, vy: (Math.random() - 0.5) * 300, t: 0, d: 0.6, col: '#8fd27e', r: 3 + Math.random() * 3 }); pops.push({ x: s.x, y: s.y - 50, text: 'Whoosh!', col: '#2f6e32', t: 0 }); }
        else if (ev === 'acorn') { SFX.acorn(); for (let i = 0; i < 12; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 360, t: 0, d: 0.6, col: i % 2 ? '#e0a425' : '#f3c25a', r: 3 }); pops.push({ x: s.x, y: s.y - 46, text: '+acorn', col: '#9a6c10', t: 0, small: true }); }
        else if (ev === 'thorns') {
          SFX.splat(); shake = 10; deadT = 0.0001;
          for (let i = 0; i < 22; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 500, t: 0, d: 0.7, col: i % 2 ? '#8a5a36' : '#ecd1a4', r: 3 + Math.random() * 3 });
          const near = falls.find(f => Math.abs(f.x - s.x) < 60);
          pops.push({ x: s.x, y: s.y - 50, text: near && near.n > 3 ? `you + ${num(near.n)} others` : ['Ouch!', 'Prickled!', 'Oof!'][attempts % 3], col: '#a3392b', t: 0, small: !!(near && near.n > 3) });
          opts.onFall && opts.onFall(s.x, route.slice());
        }
        else if (ev === 'finish') { onFinish(); for (let i = 0; i < 50; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 700, vy: -200 - Math.random() * 600, t: 0, d: 1.4, col: ['#e0a425', '#d4412f', '#3f8a42', '#2c8fb8'][i % 4], r: 3 + Math.random() * 2 }); }
        if (s.started && !s.dead && !s.done) for (const g of GH) { if (passed.has(g.label) || g.kind === 'pb') continue; const q = ghostAt(g, s.t); if (!q.end && s.x > q.x + 30 && s.t > 0.5) { passed.add(g.label); SFX.pass(); pops.push({ x: s.x, y: s.y - 46, text: 'passed ' + g.label.split(' · ')[0], col: '#2d6b33', t: 0, small: true }); } }
      }
      if (deadT > 0) { deadT += dt; if (deadT > 0.7) { attempts++; attemptsSinceSubmit++; reset(); } }
      // camera
      v = R.view(W, H, camX, 1);
      const look = Math.max(-60, Math.min(140, s.vx * 0.12)), want = Math.max(0, s.x - v.VW * 0.32 + look); camX += (want - camX) * Math.min(1, dt * 6);
      v = R.view(W, H, camX, 1);
      if (s.started && !s.dead && !s.done) { trail.push({ x: s.x, y: s.y }); if (trail.length > 16) trail.shift(); }
      hookFlash = Math.max(0, hookFlash - dt * 4); shake = Math.max(0, shake - dt * 30);
      for (const i in squash) squash[i] = Math.max(0, squash[i] - dt * 4);
      SFX.setWind(s.started && !s.dead && !s.done ? Math.min(1, Math.hypot(s.vx, s.vy) / 1400) : 0);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.save(); if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const target = s.hook < 0 && !s.dead && !s.done ? V.target(C, s) : -1;
      R.world(ctx, v, c, C, { t: now, simT: s.t, target, hook: s.hook, hookFlash, squash, acornsGot: s.acorns, leavesUsed: s.leaves, falls });
      // ghosts, in sync with your clock
      const gt = s.started ? s.t : 0, tagged = [{ x: s.x }];
      const gs = GH.map((g, i) => ({ g, i, ...ghostAt(g, gt) })).sort((a, b) => b.x - a.x);
      for (const q of gs) {
        const { g } = q, free = tagged.every(o => Math.abs(o.x - q.x) > 100);
        if (q.end && !g.done) { if (free && s.started) { R.tag(ctx, g.label.split(' · ')[0] + ' fell here', v.X(q.x), v.Y(q.y) - 34 * v.k, g.col, 0.6); tagged.push({ x: q.x }); } continue; }
        if (q.end && g.done) continue;
        if (!s.started) { R.hedgehog(ctx, v, q.x, q.y, 0, 0.9, 0.25, { hat: g.hat }); continue; }
        if (q.hk >= 0 && C.hooks[q.hk]) { const [px, py] = V.hookPos(C.hooks[q.hk], gt); R.vine(ctx, v, px, py, q.x, q.y, 0.3, g.col); }
        R.hedgehog(ctx, v, q.x, q.y, q.x / V.R, 0.9, 0.4, { hat: g.hat });
        if (free && s.started) { R.tag(ctx, g.label, v.X(q.x), v.Y(q.y) - 36 * v.k, g.col, 0.88); tagged.push({ x: q.x }); }
      }
      // you
      trail.forEach((q, i) => { ctx.globalAlpha = (i / trail.length) * 0.35; ctx.fillStyle = '#8a5a36'; ctx.beginPath(); ctx.arc(v.X(q.x), v.Y(q.y), V.R * v.k * (i / trail.length) * 0.8, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;
      if (s.hook >= 0) { const [px, py] = V.hookPos(C.hooks[s.hook], s.t); R.vine(ctx, v, px, py, s.x, s.y, 1); }
      if (!s.dead) R.hedgehog(ctx, v, s.x, s.y + (s.started ? 0 : Math.sin(now / 300) * 2), s.started ? s.rot : 0, 1, 1, { hat: B.S.me.hat, tilt: Math.max(-0.3, Math.min(0.3, -s.vx / 3000)) });
      for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 1200 * dt; ctx.globalAlpha = Math.max(0, 1 - q.t / q.d); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(v.X(q.x), v.Y(q.y), q.r * v.k, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].d) parts.splice(i, 1);
      for (const q of pops) { q.t += dt; const a = Math.max(0, 1 - q.t / 1.1); ctx.globalAlpha = a; ctx.font = `900 ${q.small ? 13 : 22}px ${R.FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fffaf0'; const yy = v.Y(q.y) - q.t * 30, xx = Math.max(70, Math.min(W - 70, v.X(q.x))); ctx.strokeText(q.text, xx, yy); ctx.fillStyle = q.col; ctx.fillText(q.text, xx, yy); }
      ctx.globalAlpha = 1; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > 1.1) pops.splice(i, 1);
      // progress bar with everyone on it
      { const x0 = 14, x1 = W - 14, y = 14, L = C.len - V.START.x, px = q => x0 + (x1 - x0) * Math.max(0, Math.min(1, (q - V.START.x) / L));
        ctx.fillStyle = '#ffffffaa'; R.rr(ctx, x0, y - 3, x1 - x0, 6, 3); ctx.fill();
        for (const g of GH) { const q = ghostAt(g, gt); ctx.fillStyle = g.col; ctx.globalAlpha = q.end && !g.done ? 0.35 : 1; ctx.beginPath(); ctx.arc(px(q.x), y, 4, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.fillStyle = '#3f8a42'; ctx.beginPath(); ctx.arc(px(s.x), y, 6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
      if (!s.started && deadT === 0 && !finished) {
        const a = 0.75 + Math.sin(now / 300) * 0.25; ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#fffaf0';
        const t1 = attempts === 1 && !(myRun && myRun.best) ? 'Hold to grab a vine' : 'Hold to go', t2 = attempts === 1 && !(myRun && myRun.best) ? 'let go to fly' : (GH.length ? `${GH.length} ghost${GH.length > 1 ? 's' : ''} racing you` : '');
        ctx.font = `900 20px ${R.FONT}`; ctx.strokeText(t1, W / 2, H * 0.2); ctx.fillStyle = '#23402a'; ctx.fillText(t1, W / 2, H * 0.2);
        if (t2) { ctx.font = `800 15px ${R.FONT}`; ctx.strokeText(t2, W / 2, H * 0.2 + 24); ctx.fillStyle = '#5d7a55'; ctx.fillText(t2, W / 2, H * 0.2 + 24); }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      hud();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    root.__vp = { get s() { return s; }, get finished() { return finished; }, C, c, GH, setHold: x => { hold = x; }, autoplay };
    return el;
  }
  root.VP = { open };
})(this);
