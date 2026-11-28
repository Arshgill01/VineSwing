(() => {
  'use strict';
  const T = window.Turf, $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d'), main = $('main');
  const A1 = ['fern', 'moss', 'hollow', 'thistle', 'clover', 'bramble', 'nettle', 'acorn', 'puddle', 'barley', 'sorrel', 'willow', 'pebble', 'mallow'];
  const A2 = ['rake', 'mole', 'vole', 'wren', 'spade', 'finch', 'toad', 'trowel', 'badger', 'hare', 'gnome', 'beetle'];
  const nameGen = r => A1[(r() * A1.length) | 0] + '_' + A2[(r() * A2.length) | 0] + (10 + ((r() * 89) | 0));
  const DAY = 34, TEAMCOL = { 1: ['#5aa64a', '#3f8a42', '#2f6e33'], 2: ['#e0895a', '#c9663a', '#a54b26'] }, TEAMNAME = { 1: 'Moss', 2: 'Thorn' };

  // ---------- sound ----------
  const SFX = (() => {
    let ac = null, out = null, nb = null, muted = false;
    try { muted = localStorage.getItem('tf-muted') === '1'; } catch (e) { }
    function unlock() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination); nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const ok = () => ac && !muted && ac.state === 'running';
    function tone(f0, f1, dur, vol, type, delay) { const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); }
    function noise(dur, vol, freq, q, delay, to) { const t = ac.currentTime + (delay || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = nb; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q || 1; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02); }
    const play = {
      claim: () => { tone(392, 784, 0.12, 0.25, 'triangle'); noise(0.1, 0.1, 2200, 1); },
      fortify: () => { tone(330, 330, 0.08, 0.2, 'square'); tone(494, 494, 0.12, 0.15, 'triangle', 0.06); },
      hit: () => { tone(160, 70, 0.18, 0.45, 'sine'); noise(0.14, 0.3, 1200, 0.8); },
      take: () => { tone(160, 70, 0.15, 0.4, 'sine'); [523, 659, 784].forEach((f, i) => tone(f, f, 0.14, 0.2, 'triangle', 0.06 + i * 0.06)); },
      wither: n => tone(300 + n * 45, 260 + n * 40, 0.09, 0.12, 'triangle'),
      cutBig: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.2, 0.2, 'triangle', i * 0.07)),
      far: team => tone(team === 1 ? 660 : 330, team === 1 ? 760 : 300, 0.07, 0.06, 'sine'),
      nope: () => tone(160, 130, 0.12, 0.2, 'square'),
      win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, i === 4 ? 0.6 : 0.16, 0.24, 'triangle', i * 0.08)),
      lose: () => { tone(392, 330, 0.25, 0.2, 'triangle'); tone(330, 247, 0.4, 0.2, 'triangle', 0.25); },
    };
    const api = { unlock, get muted() { return muted; }, toggle() { muted = !muted; try { localStorage.setItem('tf-muted', muted ? '1' : '0'); } catch (e) { } if (out) out.gain.value = muted ? 0 : 0.5; return muted; } };
    for (const k in play) api[k] = (...a) => { try { if (ok()) play[k](...a); } catch (e) { } };
    return api;
  })();
  const muteBtn = $('b-mute'), setMute = m => { muteBtn.textContent = m ? '🔇' : '🔊'; }; setMute(SFX.muted); muteBtn.onclick = () => setMute(SFX.toggle());
  window.addEventListener('pointerdown', () => SFX.unlock(), true);

  // ---------- war state ----------
  let w, moves, me, ticker, anim, stats, phase, liveTimer;
  const ME = 'you';
  function newGame() {
    w = T.newWar(DAY * 13, nameGen);
    // the war so far today: 60 moves by other redditors
    for (let k = 0; k < 60; k++) T.botMove(w, k % 2 ? T.MOSS : T.THORN, nameGen(w.r));
    w.log.length = 0;
    moves = T.MOVES; ticker = []; anim = new Map(); stats = { claim: 0, take: 0, cut: 0, fortify: 0 }; phase = 'play';
    $('card').classList.add('hidden');
    clearInterval(liveTimer); liveTimer = setInterval(liveMove, 2300);
    ui();
  }
  function liveMove() {
    if (phase !== 'play') return;
    const team = w.r() < 0.55 ? T.THORN : T.MOSS, who = nameGen(w.r), ev = T.botMove(w, team, who);
    if (ev) { show(ev, false); }
  }

  // ---------- geometry ----------
  let W = 0, H = 0, dpr = 1, R = 20, ox = 0, oy = 0;
  function resize() {
    const r = main.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    R = Math.min((W - 16) / (Math.sqrt(3) * (T.COLS + 0.5)), (H - 16) / (1.5 * (T.ROWS - 1) + 2));
    const gw = Math.sqrt(3) * R * (T.COLS + 0.5), gh = R * (1.5 * (T.ROWS - 1) + 2);
    ox = (W - gw) / 2 + Math.sqrt(3) * R / 2; oy = (H - gh) / 2 + R;
  }
  window.addEventListener('resize', resize);
  const center = i => { const x = T.cx(i), y = T.cy(i); return [ox + Math.sqrt(3) * R * (x + 0.5 * (y & 1)), oy + 1.5 * R * y]; };
  function hexPath(x, y, r) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.closePath(); }
  function cellAt(px, py) { let best = -1, bd = 1e9; for (let i = 0; i < T.N; i++) { const [x, y] = center(i), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } } return bd < R ? best : -1; }

  // ---------- events → animation ----------
  const fx = [];
  function show(ev, mine) {
    const now = performance.now(), [x, y] = center(ev.i);
    anim.set(ev.i, { t0: now, kind: ev.kind });
    if (mine) { SFX[ev.kind === 'take' ? 'take' : ev.kind === 'hit' ? 'hit' : ev.kind === 'fortify' ? 'fortify' : 'claim'](); }
    else SFX.far(ev.team);
    if (ev.kind === 'hit' || ev.kind === 'take') for (let k = 0; k < 8; k++) fx.push({ k: 'pt', x, y, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.7) * 0.25, t0: now, d: 500, col: TEAMCOL[ev.team === 1 ? 2 : 1][1] });
    if (!mine) fx.push({ k: 'who', x, y: y - R * 0.9, text: 'u/' + ev.who, col: TEAMCOL[ev.team][2], t0: now, d: 1300 });
    // the cut: withering cascades outward from the move
    ev.cut.forEach((c, n) => { anim.set(c, { t0: now + 120 + n * 55, kind: 'wither', from: ev.team === 1 ? 2 : 1 }); setTimeout(() => { if (mine) SFX.wither(n); const [cx2, cy2] = center(c); for (let k = 0; k < 4; k++) fx.push({ k: 'leaf', x: cx2, y: cy2, vx: (Math.random() - 0.5) * 0.12, vy: -0.05 - Math.random() * 0.08, t0: performance.now(), d: 900, col: '#a5764a' }); }, 120 + n * 55); });
    if (ev.cut.length >= 3) { setTimeout(() => { if (mine) SFX.cutBig(); fx.push({ k: 'big', x: W / 2, y: y, text: `${mine ? 'You' : 'u/' + ev.who} cut off ${ev.cut.length} ${TEAMNAME[ev.team === 1 ? 2 : 1]} plots!`, col: TEAMCOL[ev.team][2], t0: performance.now(), d: 1800 }); shake = mine ? 9 : 4; }, 150 + ev.cut.length * 55); }
    const verb = ev.kind === 'claim' ? 'claimed a plot' : ev.kind === 'take' ? 'took a plot' : ev.kind === 'hit' ? 'hit a plot' : 'fortified';
    ticker.unshift({ team: ev.team, text: `${mine ? 'You' : 'u/' + ev.who} ${verb}${ev.cut.length ? ` · cut off ${ev.cut.length}!` : ''}` });
    ticker.length = Math.min(ticker.length, 3);
    ui();
  }
  let shake = 0;

  // ---------- player move ----------
  function tap(px, py) {
    if (phase !== 'play') return;
    const i = cellAt(px, py); if (i < 0) return;
    const c = w.cells[i];
    if (moves <= 0) { info(i); return; }
    if (c.rock) { SFX.nope(); toast('Stones. Nothing grows here.'); return; }
    if (!T.canAct(w, T.MOSS, i) || (c.own === T.MOSS && c.str >= T.MAXSTR)) { SFX.nope(); info(i, true); return; }
    const ev = T.act(w, T.MOSS, i, ME);
    if (!ev) { SFX.nope(); return; }
    moves--; stats[ev.kind === 'hit' ? 'take' : ev.kind] = (stats[ev.kind === 'hit' ? 'take' : ev.kind] || 0) + (ev.kind === 'hit' ? 0 : 1); stats.cut += ev.cut.length;
    show(ev, true);
    if (moves === 0) setTimeout(ui, 400);
  }
  function info(i, why) {
    const c = w.cells[i];
    if (c.base) return toast(`${TEAMNAME[c.own]} home. ${c.own === 1 ? 'Every Moss plot must connect back here.' : 'Cut their plots off from it.'}`);
    if (c.own === 0) return toast(why ? 'Too far: grow next to a Moss plot that connects home.' : 'Wild plot.');
    return toast(`${c.own === 1 ? 'Moss' : 'Thorn'} plot · strength ${c.str} · ${c.by === ME ? 'yours' : 'u/' + c.by}${why && c.own === 1 ? ' · fully grown' : why ? ' · too far to reach' : ''}`);
  }
  let toastT = 0, toastText = '';
  function toast(t) { toastText = t; toastT = performance.now(); ui(); setTimeout(ui, 2300); }

  // ---------- UI ----------
  function ui() {
    const sh = T.share(w), tot = sh.m + sh.t || 1, pm = Math.round(100 * sh.m / tot);
    $('bar').innerHTML = `<div class="side m" style="flex:${sh.m}"><b>Moss</b> ${pm}%</div><div class="side t" style="flex:${sh.t}">${100 - pm}% <b>Thorn</b></div>`;
    $('seeds').innerHTML = Array.from({ length: T.MOVES }, (_, k) => `<i class="seed ${k < moves ? 'on' : ''}"></i>`).join('');
    $('tick').innerHTML = ticker.map(t => `<div><i class="dot" style="background:${TEAMCOL[t.team][1]}"></i>${t.text}</div>`).join('') || '<div class="muted">The war is live. Every redditor gets 5 seeds a day.</div>';
    const h = $('hint');
    if (performance.now() - toastT < 2200) h.textContent = toastText;
    else if (phase !== 'play') h.textContent = '';
    else if (moves === T.MOVES) h.innerHTML = 'Tap a glowing plot: <b>claim</b> wild ground, <b>hit</b> Thorn, or <b>grow</b> your own. Cut Thorn off from home and it all withers.';
    else if (moves > 0) h.innerHTML = `${moves} seed${moves === 1 ? '' : 's'} left today.`;
    else h.innerHTML = 'Out of seeds. The war goes on without you until midnight.';
    $('btns').innerHTML = moves <= 0 && phase === 'play' ? `<button id="b-ff" class="go">Skip to midnight →</button>` : '';
    if ($('b-ff')) $('b-ff').onclick = midnight;
  }
  async function midnight() {
    phase = 'ff'; clearInterval(liveTimer); ui();
    for (let k = 0; k < 36; k++) { const team = k % 2 ? T.MOSS : T.THORN, ev = T.botMove(w, team, nameGen(w.r)); if (ev) show(ev, false); await new Promise(r => setTimeout(r, 130)); }
    await new Promise(r => setTimeout(r, 900));
    const sh = T.share(w), won = sh.m > sh.t; won ? SFX.win() : SFX.lose();
    phase = 'end';
    $('card').innerHTML = `<div class="card"><h2>${won ? 'Moss holds the garden!' : 'Thorn takes the garden'}</h2>
      <div class="big">${Math.round(100 * sh.m / (sh.m + sh.t))}% <small>Moss</small></div>
      <div class="line">Your 5 seeds: ${stats.claim} claimed · ${stats.take} taken · ${stats.fortify} grown${stats.cut ? ` · <b>${stats.cut} Thorn plots cut off</b>` : ''}</div>
      <div class="line muted">Day ${DAY} ends. ${won ? 'Every Moss gardener gets the Day ' + DAY + ' laurel on their flair.' : 'Thorn flair gets the laurel tonight.'} Tomorrow the hedge resets and the war starts again.</div>
      <div class="line muted" style="font-size:12px">Prototype: the other gardeners are simulated.</div>
      <button class="go" id="c-again">Play another day</button></div>`;
    $('card').classList.remove('hidden'); $('c-again').onclick = newGame;
  }

  // ---------- drawing ----------
  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.save(); if (shake > 0.1) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.9; }
    const sup = T.supplied(w, T.MOSS);
    for (let i = 0; i < T.N; i++) {
      const c = w.cells[i], [x, y] = center(i), a = anim.get(i); let sc = 1, own = c.own, str = c.str, lift = 0;
      if (a) {
        const p = (now - a.t0) / 420;
        if (p < 0) { if (a.kind === 'wither') { own = a.from; str = 1; } }
        else if (p < 1) { if (a.kind === 'claim' || a.kind === 'take') sc = 0.55 + 0.45 * (1 - Math.pow(1 - p, 3)) + Math.sin(p * Math.PI) * 0.12; if (a.kind === 'hit') lift = Math.sin(p * Math.PI * 3) * 3 * (1 - p); if (a.kind === 'fortify') sc = 1 + Math.sin(p * Math.PI) * 0.12; if (a.kind === 'wither') { sc = 1 - Math.sin(p * Math.PI) * 0.15; } }
        else anim.delete(i);
      }
      // base tile
      hexPath(x, y + 2, R * 0.97); ctx.fillStyle = '#00000014'; ctx.fill();
      hexPath(x + lift, y, R * 0.95 * (own ? sc : 1));
      ctx.fillStyle = c.rock ? '#cfc7b4' : own ? TEAMCOL[own][Math.max(0, Math.min(2, str - 1))] : '#e3ecc9'; ctx.fill();
      if (own === 0 && !c.rock) { ctx.strokeStyle = '#d2dfb4'; ctx.lineWidth = 1; ctx.stroke(); }
      if (c.rock) { ctx.fillStyle = '#a99f8a'; ctx.beginPath(); ctx.ellipse(x - R * 0.2, y + R * 0.1, R * 0.32, R * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + R * 0.25, y - R * 0.05, R * 0.22, R * 0.17, 0, 0, Math.PI * 2); ctx.fill(); }
      // strength = little bushes
      if (own && !c.base) { const col = own === 1 ? '#bfe3a0' : '#f6c9a8'; for (let s2 = 0; s2 < str; s2++) { const bx = x + (s2 - (str - 1) / 2) * R * 0.42; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, y + R * 0.08, R * 0.17, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(bx, y - R * 0.12, R * 0.13, 0, Math.PI * 2); ctx.fill(); } }
      if (c.base) { ctx.fillStyle = '#fffaf0'; ctx.font = `900 ${R * 0.8}px ui-rounded, system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⌂', x, y + 1); ctx.textBaseline = 'alphabetic'; }
      if (c.by === ME && own === 1) { ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 2.5; hexPath(x, y, R * 0.72); ctx.stroke(); }
      // a Moss plot that has lost its line home (will wither if Thorn acts)
      if (own === 1 && !sup[i]) { ctx.strokeStyle = '#a3392b'; ctx.setLineDash([3, 3]); ctx.lineWidth = 2; hexPath(x, y, R * 0.85); ctx.stroke(); ctx.setLineDash([]); }
    }
    // where you can act
    if (phase === 'play' && moves > 0) {
      const pulse = 0.45 + Math.sin(now / 280) * 0.25;
      for (let i = 0; i < T.N; i++) { const c = w.cells[i]; if (c.rock || c.own === T.MOSS) continue; if (!T.canAct(w, T.MOSS, i)) continue; const [x, y] = center(i); ctx.strokeStyle = c.own === T.THORN ? `rgba(163,57,43,${pulse})` : `rgba(63,138,66,${pulse})`; ctx.lineWidth = 2.5; hexPath(x, y, R * 0.8); ctx.stroke(); }
    }
    // fx
    for (let k = fx.length - 1; k >= 0; k--) {
      const f = fx[k], p = (now - f.t0) / f.d; if (p >= 1) { fx.splice(k, 1); continue; } if (p < 0) continue;
      const dt = now - f.t0;
      if (f.k === 'pt' || f.k === 'leaf') { ctx.globalAlpha = 1 - p; ctx.fillStyle = f.col; ctx.beginPath(); if (f.k === 'leaf') ctx.ellipse(f.x + f.vx * dt + Math.sin(dt / 90) * 4, f.y + f.vy * dt + 0.00012 * dt * dt, 4, 2.2, dt / 200, 0, Math.PI * 2); else ctx.arc(f.x + f.vx * dt, f.y + f.vy * dt + 0.0004 * dt * dt, 3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
      else { const big = f.k === 'big'; ctx.globalAlpha = p < 0.8 ? 1 : (1 - p) * 5; ctx.font = `900 ${big ? 15.5 : 11}px ui-rounded, system-ui`; ctx.textAlign = 'center'; const yy = f.y - (big ? 10 : 18) * p; ctx.lineWidth = big ? 5 : 3.5; ctx.strokeStyle = '#fffaf0'; const hw = ctx.measureText(f.text).width / 2 + 6, fxp = Math.max(hw, Math.min(W - hw, f.x)); ctx.strokeText(f.text, fxp, yy); ctx.fillStyle = f.col; ctx.fillText(f.text, fxp, yy); ctx.globalAlpha = 1; }
    }
    ctx.restore();
    requestAnimationFrame(draw);
  }
  main.addEventListener('click', e => { const r = cv.getBoundingClientRect(); tap(e.clientX - r.left, e.clientY - r.top); });

  resize(); newGame(); requestAnimationFrame(draw);
  window.__tf = { get w() { return w; }, get moves() { return moves; }, center: i => center(i), tapCell: i => { const [x, y] = center(i), r = cv.getBoundingClientRect(); return [r.left + x, r.top + y]; } };
})();
