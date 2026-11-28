(() => {
  'use strict';
  const S = window.Thicket, $ = id => document.getElementById(id);
  const DAY = 34, GHOSTS = S.ghostPool(DAY, 48);

  // ---------- critter art (inline SVG, 48x48) ----------
  const O = '#3a2c1c';
  const ART = {
    ant: `<g stroke="${O}" stroke-width="2" stroke-linecap="round" fill="none"><path d="M17 33l-4 8M24 32v9M30 31l4 9"/><path d="M38 17q3-7 8-7M36 16q-1-7 3-10"/></g>
      <g stroke="${O}" stroke-width="2"><ellipse cx="13" cy="30" rx="9" ry="7.5" fill="#9b3d27"/><circle cx="25" cy="28" r="5.5" fill="#b4492f"/><circle cx="36" cy="22" r="6.5" fill="#b4492f"/></g>
      <circle cx="38.5" cy="20.5" r="1.8" fill="#fff"/><ellipse cx="11" cy="27" rx="3" ry="2" fill="#fff" opacity=".35"/>`,
    snail: `<path d="M4 40L40 40Q46 40 45 33L44 24Q43 20 40 21L38 33L8 33Q4 34 4 40Z" fill="#ecd9a6" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M41 22L39 12M44 23L46 13" stroke="${O}" stroke-width="2" stroke-linecap="round"/><circle cx="39" cy="11" r="2" fill="${O}"/><circle cx="46" cy="12" r="2" fill="${O}"/>
      <circle cx="21" cy="23" r="12" fill="#d98b3a" stroke="${O}" stroke-width="2"/>
      <path d="M21 23m0-1a1.6 1.6 0 1 1-1.6 2a4.2 4.2 0 1 1 5.6-4.2a7.6 7.6 0 1 1-9.4 9.2" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="16" cy="16" rx="3.5" ry="2" fill="#fff" opacity=".35" transform="rotate(-30 16 16)"/>`,
    bee: `<ellipse cx="18" cy="14" rx="6.5" ry="9" fill="#e3f4ff" stroke="${O}" stroke-width="2" transform="rotate(-25 18 14)"/><ellipse cx="28" cy="13" rx="5.5" ry="8" fill="#e3f4ff" stroke="${O}" stroke-width="2" transform="rotate(20 28 13)"/>
      <path d="M8 29L1 31L8 33Z" fill="${O}"/><clipPath id="tq-bee"><ellipse cx="24" cy="30" rx="16" ry="11"/></clipPath>
      <ellipse cx="24" cy="30" rx="16" ry="11" fill="#f4c430"/><g clip-path="url(#tq-bee)" fill="${O}"><rect x="14" y="16" width="5" height="30"/><rect x="24" y="16" width="5" height="30"/></g>
      <ellipse cx="24" cy="30" rx="16" ry="11" fill="none" stroke="${O}" stroke-width="2"/><circle cx="34" cy="28" r="2.2" fill="${O}"/><circle cx="34.7" cy="27.3" r=".8" fill="#fff"/>`,
    ladybug: `<circle cx="24" cy="14" r="7" fill="${O}"/><circle cx="21" cy="12" r="1.6" fill="#fff"/><circle cx="27" cy="12" r="1.6" fill="#fff"/>
      <circle cx="24" cy="28" r="15" fill="#d8432f" stroke="${O}" stroke-width="2"/><path d="M24 13.5V43" stroke="${O}" stroke-width="2"/>
      <g fill="${O}"><circle cx="16" cy="24" r="3"/><circle cx="32" cy="24" r="3"/><circle cx="18" cy="34" r="2.6"/><circle cx="30" cy="34" r="2.6"/></g>
      <ellipse cx="16" cy="19" rx="3" ry="1.8" fill="#fff" opacity=".45"/>`,
    worm: `<path d="M6 36Q14 22 23 32T41 26" stroke="${O}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M6 36Q14 22 23 32T41 26" stroke="#ec98a6" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M13 28.5l2 3M20 28l-1 3.5M29 31.5l.5-3.5" stroke="#cf6f80" stroke-width="1.6" stroke-linecap="round"/><circle cx="40.5" cy="24.5" r="1.5" fill="${O}"/>`,
    hedgehog: `<path d="M14 38v4M30 38v4" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M5 34L7 28L4 24L10 22L9 16L15 17L17 11L22 15L26 9L29 15L34 12L34 18L39 18L36 23Q41 26 42 31Q43 37 36 38L10 38Q5 38 5 34Z" fill="#8a5a36" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30 24Q40 22 44 32Q44 37 37 38L28 38Q26 30 30 24Z" fill="#ecd1a4" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="44" cy="32" r="2.2" fill="${O}"/><circle cx="36" cy="29" r="1.8" fill="${O}"/><ellipse cx="35" cy="34" rx="2" ry="1.2" fill="#e98f8f" opacity=".6"/>`,
    frog: `<ellipse cx="24" cy="31" rx="17" ry="12" fill="#6fb24b" stroke="${O}" stroke-width="2"/><ellipse cx="24" cy="35" rx="10" ry="6" fill="#cfe7a6"/>
      <circle cx="15" cy="18" r="7" fill="#6fb24b" stroke="${O}" stroke-width="2"/><circle cx="33" cy="18" r="7" fill="#6fb24b" stroke="${O}" stroke-width="2"/>
      <circle cx="15" cy="18" r="4" fill="#fff"/><circle cx="33" cy="18" r="4" fill="#fff"/><circle cx="16" cy="18.5" r="2" fill="${O}"/><circle cx="32" cy="18.5" r="2" fill="${O}"/>
      <path d="M17 28Q24 32 31 28" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="11" cy="36" rx="2.5" ry="1.6" fill="#e98f8f" opacity=".6"/><ellipse cx="37" cy="36" rx="2.5" ry="1.6" fill="#e98f8f" opacity=".6"/>`,
    mole: `<ellipse cx="9" cy="39" rx="5" ry="3.2" fill="#f3b5b5" stroke="${O}" stroke-width="1.6"/><ellipse cx="39" cy="39" rx="5" ry="3.2" fill="#f3b5b5" stroke="${O}" stroke-width="1.6"/>
      <path d="M7 34Q7 13 24 13Q41 13 41 34Q41 41 24 41Q7 41 7 34Z" fill="#5d5864" stroke="${O}" stroke-width="2"/>
      <path d="M15 30l-6-1M15 32l-6 1M33 30l6-1M33 32l6 1" stroke="#cfc8d3" stroke-width="1"/>
      <ellipse cx="24" cy="29" rx="4.2" ry="3" fill="#f08f9f" stroke="${O}" stroke-width="1.6"/><path d="M16 23h3M29 23h3" stroke="#1d1a20" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="17" cy="17" rx="4" ry="2" fill="#fff" opacity=".15"/>`,
    owl: `<path d="M12 11L16 19L20 15ZM36 11L32 19L28 15Z" fill="#7d5230" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="24" cy="28" rx="15" ry="16" fill="#9c6b3f" stroke="${O}" stroke-width="2"/><ellipse cx="24" cy="35" rx="9" ry="8" fill="#e2c48f"/>
      <circle cx="18" cy="23" r="6" fill="#fff" stroke="${O}" stroke-width="1.6"/><circle cx="30" cy="23" r="6" fill="#fff" stroke="${O}" stroke-width="1.6"/>
      <circle cx="18.6" cy="23.5" r="3" fill="${O}"/><circle cx="29.4" cy="23.5" r="3" fill="${O}"/><path d="M22 27H26L24 31Z" fill="#e8a23a" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M19 36l2 2l2-2M25 36l2 2l2-2" stroke="#b08a55" stroke-width="1.3" fill="none"/>`,
    badger: `<circle cx="12" cy="15" r="4.2" fill="#3b3a3f" stroke="${O}" stroke-width="1.6"/><circle cx="36" cy="15" r="4.2" fill="#3b3a3f" stroke="${O}" stroke-width="1.6"/>
      <path d="M8 30Q8 12 24 12Q40 12 40 30Q40 42 24 42Q8 42 8 30Z" fill="#f4f1ea"/>
      <path d="M10 22Q14 13 20 14L21 39Q13 38 10 31Z" fill="#3b3a3f"/><path d="M38 22Q34 13 28 14L27 39Q35 38 38 31Z" fill="#3b3a3f"/>
      <path d="M8 30Q8 12 24 12Q40 12 40 30Q40 42 24 42Q8 42 8 30Z" fill="none" stroke="${O}" stroke-width="2"/>
      <circle cx="17" cy="26" r="2" fill="#fff"/><circle cx="31" cy="26" r="2" fill="#fff"/><ellipse cx="24" cy="36" rx="3.4" ry="2.5" fill="${O}"/>`,
  };
  ART.wormlet = `<g transform="translate(7 9) scale(.7)">${ART.worm}</g>`;
  const svg = id => `<svg viewBox="0 0 48 48" aria-hidden="true">${ART[id]}</svg>`;

  // ---------- sound (WebAudio synth, unlocked on first tap) ----------
  const SFX = (() => {
    let ac = null, out = null, nb = null, muted = false;
    try { muted = localStorage.getItem('tq-muted') === '1'; } catch (e) { }
    function unlock() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
      nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const ok = () => ac && !muted && ac.state === 'running';
    function tone(f0, f1, dur, vol, type, delay) {
      const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol, freq, q, delay, to) {
      const t = ac.currentTime + (delay || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = nb; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q || 1;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
    }
    const C = [523.25, 659.25, 783.99, 1046.5];
    const play = {
      tap: () => tone(700, 700, 0.04, 0.08, 'sine'),
      buy: () => { tone(330, 660, 0.1, 0.3, 'triangle'); noise(0.12, 0.12, 2400, 0.8, 0.02); },
      merge: () => { tone(523, 523, 0.12, 0.22, 'triangle'); tone(784, 784, 0.16, 0.2, 'triangle', 0.07); },
      levelUp: () => C.concat([1318.5]).forEach((f, i) => tone(f, f, 0.2, 0.2, 'triangle', i * 0.06)),
      coin: () => { tone(1300, 1300, 0.06, 0.15, 'square'); tone(1750, 1750, 0.12, 0.12, 'square', 0.05); },
      reroll: () => { noise(0.18, 0.2, 900, 0.7, 0, 3000); tone(500, 800, 0.12, 0.08, 'sine', 0.05); },
      nope: () => tone(160, 130, 0.12, 0.2, 'square'),
      clash: () => { tone(140, 60, 0.16, 0.6, 'sine'); noise(0.12, 0.3, 1400, 0.8); },
      ability: () => { tone(880, 1320, 0.14, 0.14, 'sine'); tone(1320, 1760, 0.12, 0.08, 'sine', 0.06); },
      buff: () => tone(660, 990, 0.12, 0.12, 'triangle'),
      faint: () => { noise(0.3, 0.25, 1800, 0.6, 0, 400); tone(400, 180, 0.25, 0.12, 'triangle'); },
      win: () => [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f, i === 4 ? 0.5 : 0.14, 0.24, 'triangle', i * 0.08)),
      lose: () => { tone(392, 330, 0.25, 0.2, 'triangle'); tone(330, 247, 0.4, 0.2, 'triangle', 0.25); },
      draw: () => { tone(440, 440, 0.18, 0.18, 'triangle'); tone(440, 440, 0.18, 0.16, 'triangle', 0.2); },
      whoosh: () => noise(0.16, 0.12, 600, 0.7, 0, 2200),
      sting: () => { tone(1800, 900, 0.08, 0.12, 'sawtooth'); noise(0.06, 0.12, 4000, 2); },
      buzz: () => { tone(220, 260, 0.35, 0.05, 'sawtooth'); },
      dig: () => noise(0.45, 0.25, 300, 0.6, 0, 160),
      pop: () => tone(300, 900, 0.09, 0.2, 'sine'),
      hoot: () => { tone(420, 380, 0.22, 0.18, 'sine'); tone(380, 330, 0.3, 0.16, 'sine', 0.26); },
      quill: () => { noise(0.07, 0.15, 5000, 3); tone(2400, 1600, 0.05, 0.06, 'square'); },
      step: () => noise(0.04, 0.05, 900, 1),
    };
    const api = { unlock, get muted() { return muted; }, toggle() { muted = !muted; try { localStorage.setItem('tq-muted', muted ? '1' : '0'); } catch (e) { } if (out) out.gain.value = muted ? 0 : 0.5; return muted; } };
    for (const k in play) api[k] = (...a) => { try { if (ok()) play[k](...a); } catch (e) { } };
    return api;
  })();
  window.addEventListener('pointerdown', () => SFX.unlock(), true);
  const muteBtn = $('b-mute');
  const setMute = m => { muteBtn.textContent = m ? '🔇' : '🔊'; muteBtn.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); };
  setMute(SFX.muted); muteBtn.onclick = () => setMute(SFX.toggle());

  // ---------- sprites ----------
  const IMG = {};
  for (const id in ART) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="160" height="160">${ART[id]}</svg>`); IMG[id] = im; }

  // ---------- run state ----------
  const st = { run: 0, round: 1, gold: S.GOLD, board: Array(S.BOARD).fill(null), shop: [], sel: null, rec: [], phase: 'shop', opp: null, r: null, busy: false, toast: null, best: null };
  function newRun() {
    st.run++; st.r = S.rng(DAY * 7919 + st.run * 104729);
    Object.assign(st, { round: 1, gold: S.GOLD, board: Array(S.BOARD).fill(null), sel: null, rec: [], phase: 'shop' });
    startRound();
  }
  function startRound() {
    st.gold = S.GOLD; st.shop = S.rollShop(st.r, st.round); st.sel = null; st.phase = 'shop';
    const g = GHOSTS[(st.r() * GHOSTS.length) | 0];
    st.opp = { name: g.name, team: S.clone(g.snaps[st.round - 1]) };
    ents.clear(); fxs.length = 0; render(true);
  }

  // ---------- field (canvas) ----------
  const arena = $('arena'), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.style.cssText = 'position:absolute;left:-12px;right:-12px;top:0;bottom:0;width:calc(100% + 24px);height:100%;display:block';
  arena.appendChild(cv);
  let fieldLabel = '';
  let W = 0, H = 0, dpr = 1, mid = 0, size = 56, y0 = 0, sp = 40, xo = 60;
  const HEDGE = 28;
  function layout() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    mid = H / 2; size = Math.max(40, Math.min(70, Math.min(W * 0.19, (H / 2 - HEDGE / 2) / 4.1)));
    y0 = HEDGE / 2 + size * 0.66; const ylast = H / 2 - size * 0.72; sp = (ylast - y0) / 4; xo = Math.min(W * 0.23, size * 1.2);
  }
  // A = you (below the hedge), B = them (above). Index 0 = front, nearest the hedge. Zigzag file.
  function slotPos(side, i) {
    const dx = i === 0 ? 0 : (i % 2 ? -xo : xo), dy = y0 + i * sp;
    return side === 'A' ? { x: W / 2 + dx, y: mid + dy } : { x: W / 2 - dx, y: mid - dy };
  }

  // entities, keyed by unit uid
  const ents = new Map();
  function syncTeam(list, side, snap) { // list: [[unit, index]]
    const seen = new Set();
    for (const [u, i] of list) {
      let e = ents.get(u.uid);
      if (!e) { e = { uid: u.uid, id: u.id, side, x: 0, y: 0, ox: 0, oy: 0, sc: 1, rot: 0, a: 1, flash: 0, sq: 0, bob: 0, hpP: 0, atkP: 0, dead: false, fresh: true }; ents.set(u.uid, e); }
      e.id = u.id; e.side = side; e.lvl = u.lvl;
      if (e.atk !== undefined && e.atk !== u.atk) e.atkP = 1; if (e.hp !== undefined && e.hp !== u.hp) e.hpP = 1;
      e.atk = u.atk; e.hp = u.hp; e.slot = i;
      const p = slotPos(side, i); e.tx = p.x; e.ty = p.y;
      if (snap || e.fresh) { e.x = p.x; e.y = p.y; e.fresh = false; }
      seen.add(u.uid);
    }
    for (const [uid, e] of ents) if (e.side === side && !seen.has(uid) && !e.dead) ents.delete(uid);
  }

  // effects: floating text, particles, projectiles, rings
  const fxs = [];
  let shake = 0, clock = 0, speed = 1;
  const timers = [], tweens = [];
  const wait = ms => new Promise(res => timers.push({ at: clock + ms, res }));
  const EASE = { lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, back: t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) };
  function tw(obj, key, to, ms, ease) { return new Promise(res => tweens.push({ obj, key, from: obj[key], to, t: 0, dur: ms, ease: EASE[ease || 'out'], res })); }
  const posOf = e => ({ x: e.x + e.ox, y: e.y + e.oy });
  function floatText(x, y, text, col, big) { fxs.push({ k: 'txt', x, y, text, col, t: 0, dur: 950, big }); }
  function burst(x, y, col, n, spd) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (0.5 + Math.random()) * (spd || 0.18); fxs.push({ k: 'pt', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05, t: 0, dur: 420 + Math.random() * 300, col, r: 2 + Math.random() * 3 }); } }
  function ring(x, y, col) { fxs.push({ k: 'ring', x, y, t: 0, dur: 600, col }); }
  function proj(kind, from, toEnt, ms) { return new Promise(res => fxs.push({ k: 'proj', kind, fx: from.x, fy: from.y, to: toEnt, t: 0, dur: ms, res })); }

  // ---------- drawing ----------
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawField() {
    // garden bed
    ctx.fillStyle = '#b9dc8a'; roundRect(4, 2, W - 8, H - 4, 22); ctx.fill();
    ctx.save(); roundRect(4, 2, W - 8, H - 4, 22); ctx.clip();
    const c = 34; ctx.fillStyle = '#b1d683';
    for (let y = 0; y < H; y += c) for (let x = ((y / c) % 2) * c; x < W; x += c * 2) ctx.fillRect(x, y, c, c);
    ctx.fillStyle = '#0000000a'; ctx.fillRect(0, 0, W, mid - HEDGE / 2); // their side, a touch darker
    ctx.restore();
    ctx.strokeStyle = '#a5cf74'; ctx.lineWidth = 3; roundRect(4, 2, W - 8, H - 4, 22); ctx.stroke();
    // the hedge between the gardens, with a gate in the middle where the front critters meet
    const gate = size * 0.75, r = HEDGE * 0.42;
    for (const [a, b] of [[4, W / 2 - gate], [W / 2 + gate, W - 4]]) {
      ctx.fillStyle = '#2f6e33'; roundRect(a, mid - HEDGE / 2 + 3, b - a, HEDGE, 12); ctx.fill();
      ctx.fillStyle = '#3f8a42'; roundRect(a, mid - HEDGE / 2, b - a, HEDGE - 2, 12); ctx.fill();
      ctx.fillStyle = '#4f9a46'; for (let x = a + r; x < b - r * 0.5; x += r * 1.6) { ctx.beginPath(); ctx.arc(x, mid - 2, r * 0.8, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.fillStyle = '#c9b27f66'; ctx.beginPath(); ctx.ellipse(W / 2, mid, gate * 0.95, HEDGE * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    // garden name tags
    const tag = (text, x, y, col) => { ctx.font = '800 12.5px ui-rounded, system-ui, sans-serif'; const w = ctx.measureText(text).width + 18; ctx.fillStyle = '#fffaf0e6'; roundRect(x, y, w, 22, 11); ctx.fill(); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 9, y + 11.5); ctx.textBaseline = 'alphabetic'; };
    tag('u/' + fieldLabel + "'s garden", 12, 10, '#a3392b');
    tag('Your garden', 12, H - 32, '#2d6b33');
  }
  function drawPatch(i, hl, t) {
    const p = slotPos('A', i), w = size * 0.46, h = size * 0.17;
    ctx.fillStyle = hl === 'ok' ? '#3f8a4255' : hl === 'merge' ? '#e0a42566' : '#8a6a4433';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + size * 0.34, w, h, 0, 0, Math.PI * 2); ctx.fill();
    if (hl) { ctx.strokeStyle = hl === 'ok' ? '#3f8a42' : '#d08a12'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -t / 40; ctx.beginPath(); ctx.ellipse(p.x, p.y + size * 0.34, w + 3, h + 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    if (i === 0 && !st.board[0] && st.phase === 'shop') { ctx.fillStyle = '#5d7a55'; ctx.font = '800 11px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('FRONT', p.x, p.y + size * 0.36 + 4); }
  }
  function badge(x, y, r, col, n, pulse) {
    const R = r * (1 + pulse * 0.35);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#00000022'; ctx.beginPath(); ctx.arc(x, y + R * 0.25, R, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(R * 1.15)}px ui-rounded, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x, y + 0.5); ctx.textBaseline = 'alphabetic';
  }
  function drawCrit(e, t) {
    const s = size * e.sc, moving = Math.hypot(e.tx - e.x, e.ty - e.y) > 1.5;
    const bob = moving ? -Math.abs(Math.sin(t / 70)) * 5 : Math.sin(t / 600 + e.uid) * 1.2;
    const x = e.x + e.ox, y = e.y + e.oy + bob;
    ctx.globalAlpha = e.a;
    ctx.fillStyle = '#00000024'; ctx.beginPath(); ctx.ellipse(x, e.y + e.oy + s * 0.36, s * 0.34, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = e.side === 'A' ? '#3f8a42aa' : '#c0583aaa'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, e.y + e.oy + s * 0.36, s * 0.38, s * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
    if (st.sel && st.sel.t === 'board' && st.board[st.sel.i] && st.board[st.sel.i].uid === e.uid) { ctx.strokeStyle = '#3f8a42'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.stroke(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.rot); if (e.side === 'B') ctx.scale(-1, 1); ctx.scale(1 + e.sq, 1 - e.sq);
    const im = IMG[e.id]; if (im && im.complete) ctx.drawImage(im, -s / 2, -s / 2, s, s);
    ctx.restore();
    if (e.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${e.flash * 0.75})`; ctx.beginPath(); ctx.arc(x, y, s * 0.42, 0, Math.PI * 2); ctx.fill(); }
    if (e.glow > 0) { ctx.strokeStyle = `rgba(224,164,37,${e.glow})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, s * (0.5 + (1 - e.glow) * 0.2), 0, Math.PI * 2); ctx.stroke(); }
    if (!e.dead) {
      const by = y + s * 0.42, r = Math.max(9, s * 0.17);
      badge(x - r * 1.15, by, r, '#e0862a', e.atk, e.atkP); badge(x + r * 1.15, by, r, '#d4412f', Math.max(0, e.hp), e.hpP);
      if (e.lvl > 1) { ctx.fillStyle = '#e0a425'; for (let k = 0; k < e.lvl; k++) { ctx.beginPath(); ctx.arc(x - (e.lvl - 1) * 5 + k * 10, y - s * 0.52, 3.5, 0, Math.PI * 2); ctx.fill(); } }
    }
    ctx.globalAlpha = 1;
  }
  function drawFx(dt) {
    for (const f of fxs) {
      f.t += dt; const p = Math.min(1, f.t / f.dur);
      if (f.k === 'pt') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 0.0006 * dt; ctx.globalAlpha = 1 - p; ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
      else if (f.k === 'ring') { ctx.strokeStyle = f.col; ctx.globalAlpha = 1 - p; ctx.lineWidth = 4 * (1 - p) + 1; ctx.beginPath(); ctx.arc(f.x, f.y, size * (0.3 + p * 1.6), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
      else if (f.k === 'txt') {
        const y = f.y - 34 * EASE.out(p); ctx.globalAlpha = p < 0.75 ? 1 : 1 - (p - 0.75) * 4;
        ctx.font = `900 ${f.big ? 24 : 18}px ui-rounded, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fffaf0'; ctx.strokeText(f.text, f.x, y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, y); ctx.globalAlpha = 1;
      } else if (f.k === 'proj') {
        const to = posOf(f.to), e = EASE.in(p) * 0.4 + p * 0.6;
        const x = f.fx + (to.x - f.fx) * e, arc = f.kind === 'dirt' ? 0 : -Math.sin(p * Math.PI) * size * 0.8, y = f.fy + (to.y - f.fy) * e + arc;
        if (f.kind === 'bee') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(f.t / 30) * 0.3); const s = size * 0.5; if (IMG.bee.complete) ctx.drawImage(IMG.bee, -s / 2, -s / 2, s, s); ctx.restore(); }
        else if (f.kind === 'quill') { const ang = Math.atan2(to.y - f.fy, to.x - f.fx); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke(); ctx.restore(); }
        else if (f.kind === 'spark') { ctx.fillStyle = '#ffd56a'; ctx.shadowColor = '#ffb300'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
        else if (f.kind === 'dirt') { for (let k = 0; k < 4; k++) { const q = Math.max(0, p - k * 0.05); const xx = f.fx + (to.x - f.fx) * q, yy = f.fy + (to.y - f.fy) * q; ctx.fillStyle = '#7a5532'; ctx.beginPath(); ctx.arc(xx + Math.sin(f.t / 40 + k) * 4, yy, 5 - k, 0, Math.PI * 2); ctx.fill(); } }
        if (p >= 1 && !f.done) { f.done = true; f.res(); }
      }
    }
    for (let i = fxs.length - 1; i >= 0; i--) if (fxs[i].t >= fxs[i].dur + (fxs[i].k === 'proj' ? 0 : 0)) fxs.splice(i, 1);
  }
  let last = performance.now();
  function frame(now) {
    const raw = Math.min(50, now - last); last = now; const dt = raw * speed; clock += dt;
    for (let i = timers.length - 1; i >= 0; i--) if (clock >= timers[i].at) { timers[i].res(); timers.splice(i, 1); }
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const p = Math.min(1, w.t / w.dur); w.obj[w.key] = w.from + (w.to - w.from) * w.ease(p); if (p >= 1) { tweens.splice(i, 1); w.res(); } }
    const kk = Math.min(1, dt * 0.009);
    for (const e of ents.values()) {
      e.x += (e.tx - e.x) * kk; e.y += (e.ty - e.y) * kk;
      e.flash = Math.max(0, e.flash - dt / 220); e.glow = Math.max(0, (e.glow || 0) - dt / 700); e.hpP = Math.max(0, e.hpP - dt / 300); e.atkP = Math.max(0, e.atkP - dt / 300);
    }
    shake = Math.max(0, shake - dt * 0.03);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.save(); if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawField();
    if (st.phase === 'shop') for (let i = 0; i < S.BOARD; i++) drawPatch(i, slotHL(i), now);
    [...ents.values()].sort((a, b) => a.y - b.y).forEach(e => drawCrit(e, now));
    drawFx(dt);
    ctx.restore();
    requestAnimationFrame(frame);
  }

  // ---------- UI chrome ----------
  function slotHL(i) {
    const sel = st.sel; if (!sel) return '';
    const u = st.board[i], selId = sel.t === 'shop' ? st.shop[sel.i] : st.board[sel.i] && st.board[sel.i].id;
    if (sel.t === 'shop') return !u ? 'ok' : u.id === selId && u.lvl < 3 ? 'merge' : '';
    if (sel.t === 'board' && i !== sel.i) return !u ? 'ok' : u.id === selId && u.lvl < 3 ? 'merge' : 'ok';
    return '';
  }
  function render(snap) {
    hud();
    fieldLabel = st.opp.name;
    if (st.phase === 'shop') {
      syncTeam(st.opp.team.map((u, i) => [u, i]), 'B', snap);
      syncTeam(st.board.map((u, i) => u && [u, i]).filter(Boolean), 'A', snap);
      shopRow(); footer();
    }
  }
  function hud() {
    const pips = Array.from({ length: S.ROUNDS }, (_, i) => `<i class="pip ${st.rec[i] === 1 ? 'w' : st.rec[i] === -1 ? 'l' : st.rec[i] === 0 ? 'd' : ''}"></i>`).join('');
    $('hud').innerHTML = `<span class="pill"><small>Round</small> ${Math.min(st.round, S.ROUNDS)}/${S.ROUNDS}</span><span class="pill">${pips}</span><span class="pill"><i class="coin"></i> ${st.gold}</span>`;
  }
  function shopRow() {
    const sh = $('shop');
    if (st.phase !== 'shop') { sh.innerHTML = ''; return; }
    sh.innerHTML = st.shop.map((id, i) => {
      if (!id) return `<div class="sc gone"></div>`;
      const u = S.UNITS[id], sel = st.sel && st.sel.t === 'shop' && st.sel.i === i;
      return `<div class="sc${sel ? ' sel' : ''}${st.gold < S.COST ? ' poor' : ''}" data-shop="${i}"><span class="tier">${'•'.repeat(u.tier)}</span>${svg(id)}<span class="nm2">${u.name}</span>
        <span class="cost"><i class="coin"></i>${S.COST}</span><div class="st"><b class="a">${u.atk}</b><b class="h">${u.hp}</b></div></div>`;
    }).join('');
  }
  function footer() {
    const h = $('hint'), b = $('btns'), sel = st.sel;
    if (st.toast && performance.now() - st.toast.t < 2200) h.innerHTML = st.toast.html;
    else if (sel && sel.t === 'shop') { const id = st.shop[sel.i]; h.innerHTML = `<span><b>${S.UNITS[id].name}</b> · ${S.UNITS[id].text(1)}<br><small style="color:var(--soft)">Tap a patch to plant it, or the same critter to merge</small></span>`; }
    else if (sel && sel.t === 'board') { const u = st.board[sel.i]; const next = u.lvl < 2 ? 3 - u.copies : u.lvl < 3 ? 6 - u.copies : 0; h.innerHTML = `<span><b>${S.UNITS[u.id].name}</b> · ${S.UNITS[u.id].text(u.lvl)}<br><small style="color:var(--soft)">${next ? `${next} more to level up · ` : ''}tap another patch to move it</small></span>`; }
    else if (st.round === 1 && !st.board.some(Boolean)) h.innerHTML = '<span>Pick critters for your line. <b>The front one fights first.</b></span>';
    else h.innerHTML = `<span>Tap their critters to scout them. Then build a line that beats <b>u/${st.opp.name}</b>.</span>`;
    const canSell = sel && sel.t === 'board';
    b.innerHTML = canSell
      ? `<button id="b-sell">Sell <i class="coin"></i>+1</button><button id="b-cancel">Keep</button>`
      : `<button id="b-roll" ${st.gold < S.REROLL ? 'disabled' : ''}>Reroll <i class="coin"></i>${S.REROLL}</button><button id="b-fight" class="go" ${st.board.some(Boolean) ? '' : 'disabled'}>Fight →</button>`;
    if (canSell) { $('b-sell').onclick = sell; $('b-cancel').onclick = () => { st.sel = null; render(); }; }
    else { $('b-roll').onclick = reroll; $('b-fight').onclick = fight; }
  }
  function toast(html) { st.toast = { html, t: performance.now() }; footer(); setTimeout(() => { if (st.toast && performance.now() - st.toast.t >= 2150) { st.toast = null; if (st.phase === 'shop') footer(); } }, 2250); }
  const entOf = uid => ents.get(uid);
  function popOn(uid, text, col) { const e = entOf(uid); if (!e) return; const p = posOf(e); floatText(p.x, p.y - size * 0.3, text, col || '#2d7a32'); e.glow = 1; }

  // ---------- shop actions ----------
  function tapShop(i) {
    if (st.phase !== 'shop' || st.busy || !st.shop[i]) return;
    if (st.gold < S.COST) { SFX.nope(); toast('<span class="bad">Not enough coins. Sell a critter or fight.</span>'); return; }
    if (st.sel && st.sel.t === 'shop' && st.sel.i === i) {
      const id = st.shop[i]; let slot = st.board.findIndex(u => u && u.id === id && u.lvl < 3); if (slot < 0) slot = st.board.indexOf(null);
      if (slot < 0) { SFX.nope(); toast('<span class="bad">Your line is full. Sell one first.</span>'); return; }
      return place(slot);
    }
    SFX.tap(); st.sel = { t: 'shop', i }; render();
  }
  function place(slot) {
    const i = st.sel.i, id = st.shop[i];
    const res = S.buy(st.board, slot, id, st.r);
    if (!res.ok) { SFX.nope(); toast('<span class="bad">That patch is taken. Pick an empty one or the same critter.</span>'); return; }
    st.gold -= S.COST; st.shop[i] = null; st.sel = null;
    render();
    const e = entOf(res.unit.uid);
    if (res.levelUp) { SFX.levelUp(); popOn(res.unit.uid, 'Level ' + res.unit.lvl + '!'); const p = posOf(e); burst(p.x, p.y, '#ffd56a', 16); }
    else if (res.merged) { SFX.merge(); popOn(res.unit.uid, '+1/+1'); }
    else { SFX.buy(); e.sc = 0.2; tw(e, 'sc', 1, 320, 'back'); const p = slotPos('A', slot); burst(p.x, p.y + size * 0.3, '#8a6a44', 10, 0.12); }
    if (res.buffed) res.buffed.forEach((uid, k) => setTimeout(async () => { const t = entOf(uid); if (!t) return; await proj('spark', posOf(e), t, 380); SFX.buff(); popOn(uid, `+${res.unit.lvl}/+${res.unit.lvl}`); }, 200 + k * 150));
  }
  function tapSlot(slot) {
    if (st.phase !== 'shop' || st.busy) return;
    const sel = st.sel, u = st.board[slot];
    if (sel && sel.t === 'shop') return place(slot);
    if (sel && sel.t === 'board') {
      if (sel.i === slot) { st.sel = null; render(); return; }
      const src = st.board[sel.i];
      if (u && u.id === src.id && u.lvl < 3) {
        const before = u.lvl; u.copies += src.copies; u.atk = Math.max(u.atk, src.atk) + 1; u.hp = Math.max(u.hp, src.hp) + 1; u.lvl = S.lvlOf(u.copies);
        st.board[sel.i] = null; st.sel = null; ents.delete(src.uid); render();
        if (u.lvl > before) { SFX.levelUp(); popOn(u.uid, 'Level ' + u.lvl + '!'); } else { SFX.merge(); popOn(u.uid, '+1/+1'); }
        return;
      }
      st.board[slot] = src; st.board[sel.i] = u; st.sel = null; SFX.tap(); render(); return;
    }
    if (u) { SFX.tap(); st.sel = { t: 'board', i: slot }; render(); }
  }
  function sell() { const i = st.sel.i, u = st.board[i], e = entOf(u.uid); if (e) { const p = posOf(e); floatText(p.x, p.y, '+1', '#b07a10'); burst(p.x, p.y, '#e0a425', 8); } st.board[i] = null; st.gold += 1; st.sel = null; SFX.coin(); render(); }
  function reroll() { if (st.gold < S.REROLL) return; st.gold -= S.REROLL; st.shop = S.rollShop(st.r, st.round); st.sel = null; SFX.reroll(); render(); }

  // ---------- battle choreography ----------
  function setStats(f) { const live = new Map(); f.A.concat(f.B).forEach(u => live.set(u.uid, u)); for (const e of ents.values()) { const u = live.get(e.uid); if (u) { if (u.hp !== e.hp) e.hpP = 1; if (u.atk !== e.atk) e.atkP = 1; e.hp = u.hp; e.atk = u.atk; } } }
  function hitOn(d) { const e = entOf(d.uid); if (!e) return; const p = posOf(e); e.flash = 1; e.hp -= d.n; e.hpP = 1; floatText(p.x + (Math.random() - 0.5) * 10, p.y - size * 0.25, '-' + d.n, '#c2321f', d.n >= 5); burst(p.x, p.y, '#fff', 6, 0.14); }
  async function doAbility(ab, f) {
    const src = entOf(ab.uid); if (!src) return; const sp0 = posOf(src);
    const dmg = f.fx.filter(x => x.k === 'dmg' && x.src === ab.uid), buffs = f.fx.filter(x => x.k === 'buff' && x.from === ab.uid);
    floatText(sp0.x, sp0.y - size * 0.55, S.UNITS[ab.id].name + '!', '#9a6a00'); src.glow = 1;
    if (ab.id === 'bee') {
      SFX.buzz(); await tw(src, 'oy', src.side === 'A' ? -10 : 10, 140);
      for (const d of dmg) { const t = entOf(d.uid); if (!t) continue; await proj('bee', sp0, t, 520); SFX.sting(); hitOn(d); shake = 3; }
      await tw(src, 'oy', 0, 160);
    } else if (ab.id === 'mole') {
      SFX.dig(); await Promise.all([tw(src, 'sc', 0.35, 200), tw(src, 'a', 0.35, 200)]);
      for (const d of dmg) { const t = entOf(d.uid); if (!t) continue; await proj('dirt', sp0, t, 560); const p = posOf(t); burst(p.x, p.y + size * 0.3, '#7a5532', 16, 0.2); t.oy = -16; tw(t, 'oy', 0, 300, 'back'); SFX.clash(); hitOn(d); shake = 4; }
      await Promise.all([tw(src, 'sc', 1, 260, 'back'), tw(src, 'a', 1, 200)]);
    } else if (ab.id === 'owl') {
      SFX.hoot(); src.oy = -10; tw(src, 'oy', 0, 400, 'back'); ring(sp0.x, sp0.y, '#e0a425'); await wait(200);
      await Promise.all(buffs.map(b => { const t = entOf(b.uid); return t ? proj('spark', sp0, t, 420).then(() => { popOn(b.uid, b.text); SFX.buff(); }) : null; }));
    } else { await wait(300); }
    await wait(180);
  }
  async function doClash(c, f) {
    const a = entOf(c.a), b = entOf(c.b); if (!a || !b) return;
    // wind up, then charge to meet at the hedge
    await Promise.all([tw(a, 'oy', 10, 130), tw(b, 'oy', -10, 130)]);
    SFX.whoosh();
    const meet = size * 0.34;
    await Promise.all([tw(a, 'oy', (mid + meet) - a.y, 150, 'in'), tw(b, 'oy', (mid - meet) - b.y, 150, 'in')]);
    SFX.clash(); shake = 7; burst(W / 2, mid, '#fff6d8', 14, 0.25); ring(W / 2, mid, '#ffffffcc');
    a.sq = 0.18; b.sq = 0.18; tw(a, 'sq', 0, 260); tw(b, 'sq', 0, 260);
    const hits = f.fx.filter(x => x.k === 'dmg' && x.why === 'hit');
    hits.forEach(hitOn);
    f.fx.filter(x => x.k === 'buff' && x.why === 'hurt').forEach(x => { popOn(x.uid, x.text, '#c45a10'); });
    await Promise.all([tw(a, 'oy', 0, 240, 'out'), tw(b, 'oy', 0, 240, 'out')]);
    // spines shoot back
    const quills = f.fx.filter(x => x.k === 'dmg' && x.why === 'spines');
    for (const q of quills) { const from = entOf(q.src), to = entOf(q.uid); if (!from || !to) continue; SFX.quill(); await Promise.all([0, 1, 2].map(k => wait(k * 60).then(() => proj('quill', posOf(from), to, 300)))); hitOn(q); }
    f.fx.filter(x => x.k === 'buff' && x.why === 'ko').forEach(x => { const e = entOf(x.uid); if (e) { e.sc = 1.25; tw(e, 'sc', 1, 350, 'back'); } popOn(x.uid, x.text); SFX.buff(); });
  }
  async function doFaints(f) {
    const faints = f.fx.filter(x => x.k === 'faint'); if (!faints.length) return;
    SFX.faint();
    await Promise.all(faints.map(x => { const e = entOf(x.uid); if (!e) return null; e.dead = true; const p = posOf(e); burst(p.x, p.y, '#ffffff', 10, 0.16); return Promise.all([tw(e, 'rot', e.side === 'A' ? 1.2 : -1.2, 320), tw(e, 'a', 0, 340), tw(e, 'oy', e.oy + 10, 320)]); }));
    // last gifts: ant sparks, wormlets, frog rage
    for (const x of f.fx) {
      if (x.k === 'buff' && x.why === 'ant') { const src = entOf(x.from), t = entOf(x.uid); if (src && t) { await proj('spark', posOf(src), t, 380); popOn(x.uid, x.text); SFX.buff(); } }
      if (x.k === 'buff' && x.why === 'frog') { const t = entOf(x.uid); if (t) { t.oy = -14; tw(t, 'oy', 0, 320, 'back'); popOn(x.uid, x.text); SFX.buff(); } }
    }
    for (const x of faints) { const e = entOf(x.uid); if (e) ents.delete(x.uid); }
  }
  async function fight() {
    if (st.busy || !st.board.some(Boolean)) return;
    st.busy = true; st.phase = 'battle'; st.sel = null; speed = 1;
    $('shop').innerHTML = '';
    $('hint').innerHTML = '<span style="color:var(--soft)">Tap the field to speed up</span>';
    $('btns').innerHTML = `<button id="b-skip">Skip ▸▸</button>`; $('b-skip').onclick = () => { speed = 8; };
    const mine = st.board.filter(Boolean);
    const res = S.battle(mine, st.opp.team, DAY * 31 + st.round * 7 + st.run * 131);
    const f0 = res.frames[0];
    syncTeam(f0.A.map((u, i) => [u, i]), 'A'); syncTeam(f0.B.map((u, i) => [u, i]), 'B');
    SFX.step(); await wait(650);
    for (let k = 1; k < res.frames.length; k++) {
      const f = res.frames[k], ab = f.fx.find(x => x.k === 'ability'), clash = f.fx.find(x => x.k === 'clash');
      if (ab) await doAbility(ab, f);
      if (clash) await doClash(clash, f);
      await wait(120);
      await doFaints(f);
      setStats(f);
      // survivors step forward to close the gaps; summons pop out of the ground
      syncTeam(f.A.map((u, i) => [u, i]), 'A'); syncTeam(f.B.map((u, i) => [u, i]), 'B');
      for (const x of f.fx.filter(x => x.k === 'summon')) { const e = entOf(x.uid); if (e) { e.sc = 0.1; tw(e, 'sc', 1, 360, 'back'); SFX.pop(); const p = posOf(e); burst(p.x, p.y + size * 0.3, '#ec98a6', 10); } }
      if (f.fx.some(x => x.k === 'faint')) SFX.step();
      await wait(f.fx.some(x => x.k === 'faint') ? 520 : 260);
    }
    st.rec.push(res.result); hud();
    const winners = res.result > 0 ? 'A' : res.result < 0 ? 'B' : null;
    if (winners) for (const e of ents.values()) if (e.side === winners) { e.oy = -12; tw(e, 'oy', 0, 420, 'back'); }
    res.result > 0 ? SFX.win() : res.result < 0 ? SFX.lose() : SFX.draw();
    floatText(W / 2, mid + 6, res.result > 0 ? 'Victory!' : res.result < 0 ? 'Defeat' : 'Draw', res.result > 0 ? '#2d7a32' : res.result < 0 ? '#a3392b' : '#6b5e44', true);
    await wait(900); speed = 1;
    st.busy = false; roundCard(res.result);
  }
  function roundCard(result) {
    const last = st.round >= S.ROUNDS;
    const title = result > 0 ? 'You won!' : result < 0 ? 'You lost' : 'Draw';
    const line = result > 0 ? `Your line beat <b>u/${st.opp.name}</b>'s garden.` : result < 0 ? `<b>u/${st.opp.name}</b>'s garden held. Study what beat you.` : `Both lines fell together.`;
    const wins = st.rec.filter(x => x > 0).length;
    $('card').innerHTML = `<div class="card"><h2>${title}</h2><div class="line">${line}</div>
      <div class="line muted">Round ${st.round} of ${S.ROUNDS} · ${wins} win${wins === 1 ? '' : 's'} so far. Your line is saved: other redditors will face it in round ${st.round} today.</div>
      <div class="btns"><button class="go" id="c-next">${last ? 'See today’s standings →' : 'Next round →'}</button></div></div>`;
    $('card').classList.remove('hidden');
    $('c-next').onclick = () => { $('card').classList.add('hidden'); if (last) endCard(); else { st.round++; startRound(); } };
  }

  // ---------- end of run ----------
  let ghostRecords = null;
  function ghostStandings() {
    if (ghostRecords) return ghostRecords;
    const r = S.rng(DAY * 99991);
    ghostRecords = GHOSTS.map((g, gi) => {
      const rec = [];
      for (let k = 0; k < S.ROUNDS; k++) { let oi; do { oi = (r() * GHOSTS.length) | 0; } while (oi === gi); rec.push(S.battle(g.snaps[k], GHOSTS[oi].snaps[k], gi * 977 + k).result); }
      return { name: g.name, rec };
    });
    return ghostRecords;
  }
  const score = rec => rec.reduce((s, x) => s + (x > 0 ? 1 : x === 0 ? 0.5 : 0), 0);
  const pipRow = rec => rec.map(x => `<i class="pip ${x > 0 ? 'w' : x < 0 ? 'l' : 'd'}"></i>`).join('');
  function endCard() {
    const me = { name: 'you', rec: st.rec.slice(), me: true };
    const all = ghostStandings().concat([me]).sort((a, b) => score(b.rec) - score(a.rec) || (a.me ? -1 : b.me ? 1 : 0));
    const placeN = all.indexOf(me) + 1, top = all.slice(0, 5);
    if (placeN > 5) top.push(me);
    const champ = all.find(x => !x.me), wins = st.rec.filter(x => x > 0).length;
    $('card').innerHTML = `<div class="card"><h2>Run complete</h2><div class="big">${wins} / ${S.ROUNDS} <small style="font-size:16px;color:var(--soft)">wins</small></div>
      <div class="line">#${placeN} of ${all.length} gardeners today</div>
      <div class="lb">${top.map(x => `<div class="${x.me ? 'me' : ''}"><span>${x.me ? 'You' : 'u/' + x.name}</span><span>${pipRow(x.rec)}</span></div>`).join('')}</div>
      <div class="line muted">Tomorrow's boss: <b>u/${champ.name}</b>'s garden. Everyone gets one shot at it.</div>
      <div class="line muted" style="font-size:12px">Prototype: the other gardeners are simulated.</div>
      <div class="btns"><button class="go" id="c-again">Play again</button></div></div>`;
    $('card').classList.remove('hidden');
    $('c-again').onclick = () => { $('card').classList.add('hidden'); newRun(); };
  }

  // ---------- input ----------
  document.addEventListener('click', e => {
    if (e.target.closest('#card') || e.target.closest('#b-mute')) return;
    const sc = e.target.closest('[data-shop]'); if (sc) return tapShop(+sc.dataset.shop);
    if (e.target.closest('button')) return;
    if (st.phase === 'battle') { if (e.target === cv || e.target.closest('#arena')) speed = Math.min(8, speed * 2.5); return; }
    if (e.target === cv || e.target.closest('#arena')) {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < S.BOARD; i++) { const p = slotPos('A', i); if (Math.hypot(x - p.x, y - p.y) < size * 0.58) return tapSlot(i); }
      for (const en of ents.values()) if (en.side === 'B') { const p = posOf(en); if (Math.hypot(x - p.x, y - p.y) < size * 0.55) { const u = st.opp.team.find(q => q.uid === en.uid); if (u) { SFX.tap(); en.glow = 1; toast(`<span><b>u/${st.opp.name}'s ${S.UNITS[u.id].name}</b> · ${S.UNITS[u.id].text(u.lvl)}</span>`); } return; } }
    }
    if (st.sel) { st.sel = null; render(); }
  });
  window.addEventListener('resize', () => { layout(); if (st.phase === 'shop') render(true); });

  layout(); newRun(); requestAnimationFrame(frame);
  window.__tq = { st, GHOSTS, S, ents, tapShop, tapSlot, slotPos: (s, i) => slotPos(s, i), fight: () => fight(), reroll };
})();
