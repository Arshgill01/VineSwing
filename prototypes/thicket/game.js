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
    };
    const api = { unlock, get muted() { return muted; }, toggle() { muted = !muted; try { localStorage.setItem('tq-muted', muted ? '1' : '0'); } catch (e) { } if (out) out.gain.value = muted ? 0 : 0.5; return muted; } };
    for (const k in play) api[k] = (...a) => { try { if (ok()) play[k](...a); } catch (e) { } };
    return api;
  })();
  window.addEventListener('pointerdown', () => SFX.unlock(), true);
  const muteBtn = $('b-mute');
  const setMute = m => { muteBtn.textContent = m ? '🔇' : '🔊'; muteBtn.setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); };
  setMute(SFX.muted); muteBtn.onclick = () => setMute(SFX.toggle());

  // ---------- run state ----------
  const st = { run: 0, round: 1, gold: S.GOLD, board: Array(S.BOARD).fill(null), shop: [], sel: null, rec: [], phase: 'shop', opp: null, r: null, busy: false, toast: null, best: null, speed: 1 };
  function newRun() {
    st.run++; st.r = S.rng(DAY * 7919 + st.run * 104729);
    Object.assign(st, { round: 1, gold: S.GOLD, board: Array(S.BOARD).fill(null), sel: null, rec: [], phase: 'shop' });
    startRound();
  }
  function startRound() {
    st.gold = S.GOLD; st.shop = S.rollShop(st.r, st.round); st.sel = null; st.phase = 'shop';
    const g = GHOSTS[(st.r() * GHOSTS.length) | 0];
    st.opp = { name: g.name, team: S.clone(g.snaps[st.round - 1]) };
    els.clear(); $('arena').innerHTML = '';
    render();
  }

  // ---------- layout ----------
  const arena = $('arena');
  let geo = null;
  function layout() {
    const H = arena.clientHeight, half = H / 2, hedge = 30;
    const ch = Math.max(38, Math.min(50, Math.floor((half - hedge / 2 - 8 - 4 * 4) / 5)));
    geo = { H, mid: half, ch, gap: 4, hedge };
  }
  const yourTop = i => geo.mid + geo.hedge / 2 + 6 + i * (geo.ch + geo.gap);
  const foeTop = i => geo.mid - geo.hedge / 2 - 6 - geo.ch - i * (geo.ch + geo.gap);

  // ---------- rendering ----------
  const els = new Map(); // uid -> element
  function critEl(u, foe) {
    let el = els.get(u.uid);
    if (!el) {
      el = document.createElement('div'); el.className = 'crit' + (foe ? ' foe' : ''); el.dataset.uid = u.uid;
      el.innerHTML = `<div class="ic"></div><div class="nm"><b></b><i></i></div><div class="st"><b class="a"></b><b class="h"></b></div>`;
      arena.appendChild(el); els.set(u.uid, el);
    }
    if (el._id !== u.id) { el._id = u.id; el.querySelector('.ic').innerHTML = svg(u.id) + '<div class="lv"><u></u><u></u><u></u></div>'; }
    el.querySelector('.nm b').textContent = S.UNITS[u.id].name;
    el.querySelector('.nm i').textContent = S.UNITS[u.id].text(u.lvl);
    setStats(el, u.atk, u.hp);
    el.querySelectorAll('.lv u').forEach((p, i) => p.classList.toggle('on', i < u.lvl));
    el.style.height = geo.ch + 'px';
    return el;
  }
  function setStats(el, a, h) { el.querySelector('.st .a').textContent = a; el.querySelector('.st .h').textContent = Math.max(0, h); }
  function hedgeLabel(text) {
    let h = arena.querySelector('.hedge'); if (!h) { h = document.createElement('div'); h.className = 'hedge'; h.innerHTML = '<span></span>'; arena.appendChild(h); }
    h.style.top = (geo.mid - geo.hedge / 2) + 'px'; h.querySelector('span').textContent = text;
  }
  // top: foe team (compact, front-first); bottom: your units at given slot indices
  function drawTeams(top, bottomSlots, opts) {
    const keep = new Set();
    top.forEach((u, i) => { const el = critEl(u, true); el.style.top = foeTop(i) + 'px'; keep.add(u.uid); });
    bottomSlots.forEach(([u, i]) => { const el = critEl(u, false); el.style.top = yourTop(i) + 'px'; el.classList.toggle('sel', !!(opts.sel === i)); keep.add(u.uid); });
    for (const [uid, el] of els) if (!keep.has(uid)) { el.classList.add('poof'); els.delete(uid); setTimeout(() => el.remove(), 300); }
    // empty-slot placeholders (shop phase only)
    arena.querySelectorAll('.slot').forEach(s => s.remove());
    if (opts.slots) for (let i = 0; i < S.BOARD; i++) {
      const s = document.createElement('div'); s.className = 'slot'; s.dataset.slot = i; s.style.top = yourTop(i) + 'px'; s.style.height = geo.ch + 'px';
      const hl = opts.slots(i); if (hl) s.classList.add(hl);
      if (st.board[i]) s.style.borderColor = hl ? '' : 'transparent';
      else if (i === 0) s.innerHTML = '<span class="tag" style="top:' + (geo.ch / 2 - 7) + 'px;left:12px;right:auto">front of the line</span>';
      arena.insertBefore(s, arena.firstChild);
    }
  }
  function render() {
    if (!geo) layout();
    hud(); hedgeLabel(st.phase === 'battle' ? `You  vs  u/${st.opp.name}` : `Next: u/${st.opp.name}'s garden`);
    if (st.phase === 'shop') {
      const sel = st.sel, selId = sel && sel.t === 'shop' ? st.shop[sel.i] : sel && sel.t === 'board' ? st.board[sel.i].id : null;
      drawTeams(st.opp.team, st.board.map((u, i) => u && [u, i]).filter(Boolean), {
        sel: sel && sel.t === 'board' ? sel.i : -1,
        slots: i => {
          if (!sel) return '';
          const u = st.board[i];
          if (sel.t === 'shop') return !u ? 'ok' : u.id === selId && u.lvl < 3 ? 'merge' : '';
          if (sel.t === 'board' && i !== sel.i) return !u ? 'ok' : u.id === selId && u.lvl < 3 ? 'merge' : 'ok';
          return '';
        },
      });
      shopRow(); footer();
    }
  }
  function hud() {
    const pips = Array.from({ length: S.ROUNDS }, (_, i) => `<i class="pip ${st.rec[i] === 1 ? 'w' : st.rec[i] === -1 ? 'l' : st.rec[i] === 0 ? 'd' : ''}"></i>`).join('');
    $('hud').innerHTML = `<span class="pill"><small>Round</small> ${Math.min(st.round, S.ROUNDS)}/${S.ROUNDS}</span><span class="pill">${pips}</span><span class="pill" id="goldpill"><i class="coin"></i> ${st.gold}</span>`;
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
    if (st.toast && performance.now() - st.toast.t < 1800) h.innerHTML = st.toast.html;
    else if (sel && sel.t === 'shop') { const id = st.shop[sel.i]; h.innerHTML = `<span><b>${S.UNITS[id].name}</b> · ${S.UNITS[id].text(1)}<br><small style="color:var(--soft)">Tap a slot to place it, or the same critter to merge</small></span>`; }
    else if (sel && sel.t === 'board') { const u = st.board[sel.i]; const next = u.lvl < 2 ? 3 - u.copies : u.lvl < 3 ? 6 - u.copies : 0; h.innerHTML = `<span><b>${S.UNITS[u.id].name}</b> · ${S.UNITS[u.id].text(u.lvl)}<br><small style="color:var(--soft)">${next ? `${next} more to level up · ` : ''}tap another slot to move it</small></span>`; }
    else if (st.round === 1 && !st.board.some(Boolean)) h.innerHTML = 'Buy critters for your line. The front one fights first.';
    else h.innerHTML = `<span>Beat <b>u/${st.opp.name}</b>'s garden. Look at their line, then build yours.</span>`;
    const canSell = sel && sel.t === 'board';
    b.innerHTML = canSell
      ? `<button id="b-sell">Sell <i class="coin"></i>+1</button><button id="b-cancel">Keep</button>`
      : `<button id="b-roll" ${st.gold < S.REROLL ? 'disabled' : ''}>Reroll <i class="coin"></i>${S.REROLL}</button><button id="b-fight" class="go" ${st.board.some(Boolean) ? '' : 'disabled'}>Fight →</button>`;
    if (canSell) { $('b-sell').onclick = sell; $('b-cancel').onclick = () => { st.sel = null; render(); }; }
    else { $('b-roll').onclick = reroll; $('b-fight').onclick = fight; }
  }
  function toast(html) { st.toast = { html, t: performance.now() }; footer(); setTimeout(() => { if (st.toast && performance.now() - st.toast.t >= 1750) { st.toast = null; if (st.phase === 'shop') footer(); } }, 1850); }

  // ---------- floating text & effects ----------
  function floatAt(uid, text, cls) {
    const el = els.get(uid); if (!el) return;
    const f = document.createElement('div'); f.className = 'float ' + cls; f.textContent = text;
    f.style.left = (el.offsetLeft + el.offsetWidth - 92 + (cls === 'buf' ? -20 : 0)) + 'px'; f.style.top = (el.offsetTop + 4) + 'px';
    arena.appendChild(f); setTimeout(() => f.remove(), 950);
  }
  const fx = (uid, cls, ms) => { const el = els.get(uid); if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms || 500); };

  // ---------- shop actions ----------
  function tapShop(i) {
    if (st.phase !== 'shop' || st.busy || !st.shop[i]) return;
    if (st.gold < S.COST) { SFX.nope(); toast('<span class="bad">Not enough coins. Sell a critter or fight.</span>'); return; }
    if (st.sel && st.sel.t === 'shop' && st.sel.i === i) { // second tap: quick place (merge first, else first empty)
      const id = st.shop[i]; let slot = st.board.findIndex(u => u && u.id === id && u.lvl < 3); if (slot < 0) slot = st.board.indexOf(null);
      if (slot < 0) { SFX.nope(); toast('<span class="bad">Your line is full. Sell one first.</span>'); return; }
      return place(slot);
    }
    SFX.tap(); st.sel = { t: 'shop', i }; render();
  }
  function place(slot) {
    const i = st.sel.i, id = st.shop[i], before = st.board[slot] && st.board[slot].lvl;
    const res = S.buy(st.board, slot, id, st.r);
    if (!res.ok) { SFX.nope(); toast('<span class="bad">That slot is taken. Pick an empty slot or the same critter.</span>'); return; }
    st.gold -= S.COST; st.shop[i] = null; st.sel = null;
    render();
    if (res.levelUp) { SFX.levelUp(); fx(res.unit.uid, 'glow', 600); floatAt(res.unit.uid, 'Level ' + res.unit.lvl + '!', 'buf'); }
    else if (res.merged) { SFX.merge(); fx(res.unit.uid, 'glow'); floatAt(res.unit.uid, '+1/+1', 'buf'); }
    else { SFX.buy(); fx(res.unit.uid, 'pop', 400); }
    if (res.buffed) res.buffed.forEach((uid, k) => setTimeout(() => { SFX.buff(); fx(uid, 'glow'); floatAt(uid, `+${res.unit.lvl}/+${res.unit.lvl}`, 'buf'); }, 250 + k * 150));
  }
  function tapSlot(slot) {
    if (st.phase !== 'shop' || st.busy) return;
    const sel = st.sel, u = st.board[slot];
    if (sel && sel.t === 'shop') return place(slot);
    if (sel && sel.t === 'board') {
      if (sel.i === slot) { st.sel = null; render(); return; }
      const src = st.board[sel.i];
      if (u && u.id === src.id && u.lvl < 3) { // merge two on the board
        const before = u.lvl; u.copies += src.copies; u.atk = Math.max(u.atk, src.atk) + 1; u.hp = Math.max(u.hp, src.hp) + 1; u.lvl = S.lvlOf(u.copies);
        st.board[sel.i] = null; st.sel = null; render();
        if (u.lvl > before) { SFX.levelUp(); floatAt(u.uid, 'Level ' + u.lvl + '!', 'buf'); } else { SFX.merge(); floatAt(u.uid, '+1/+1', 'buf'); }
        fx(u.uid, 'glow'); return;
      }
      st.board[slot] = src; st.board[sel.i] = u; st.sel = null; SFX.tap(); render(); return;
    }
    if (u) { SFX.tap(); st.sel = { t: 'board', i: slot }; render(); }
  }
  function sell() { const i = st.sel.i; const u = st.board[i]; floatAt(u.uid, '+1', 'buf'); st.board[i] = null; st.gold += 1; st.sel = null; SFX.coin(); render(); }
  function reroll() { if (st.gold < S.REROLL) return; st.gold -= S.REROLL; st.shop = S.rollShop(st.r, st.round); st.sel = null; SFX.reroll(); render(); }

  // ---------- battle ----------
  const sleep = ms => new Promise(r => setTimeout(r, ms / st.speed));
  async function fight() {
    if (st.busy || !st.board.some(Boolean)) return;
    st.busy = true; st.phase = 'battle'; st.sel = null; st.speed = 1;
    $('shop').innerHTML = ''; arena.querySelectorAll('.slot').forEach(s => s.remove());
    $('hint').innerHTML = '<span style="color:var(--soft)">Tap to speed up</span>';
    $('btns').innerHTML = `<button id="b-skip">Skip ▸▸</button>`; $('b-skip').onclick = () => { st.speed = 8; };
    hedgeLabel(`You  vs  u/${st.opp.name}`);
    const mine = st.board.filter(Boolean);
    const res = S.battle(mine, st.opp.team, DAY * 31 + st.round * 7 + st.run * 131);
    const show = f => drawTeams(f.B, f.A.map((u, i) => [u, i]), {});
    show(res.frames[0]); await sleep(450);
    for (let k = 1; k < res.frames.length; k++) {
      const f = res.frames[k], ab = f.fx.find(x => x.k === 'ability'), clash = f.fx.find(x => x.k === 'clash');
      if (ab) { fx(ab.uid, 'glow', 600); floatAt(ab.uid, S.UNITS[ab.id].name + '!', 'buf'); SFX.ability(); await sleep(380); }
      if (clash) {
        const a = els.get(clash.a), b = els.get(clash.b);
        if (a) a.style.transform = 'translateY(-14px)'; if (b) b.style.transform = 'translateY(14px)';
        await sleep(150); SFX.clash();
        if (a) a.style.transform = ''; if (b) b.style.transform = '';
      }
      let buffs = 0;
      for (const x of f.fx) {
        if (x.k === 'dmg') { floatAt(x.uid, '-' + x.n, 'dmg'); fx(x.uid, 'hit', 260); }
        if (x.k === 'buff') { setTimeout(() => { floatAt(x.uid, x.text, 'buf'); fx(x.uid, 'glow'); }, 120 + buffs * 90); buffs++; }
      }
      if (buffs) setTimeout(() => SFX.buff(), 120);
      // show new numbers on everyone still standing, zero on the fallen
      const live = new Map(); f.A.concat(f.B).forEach(u => live.set(u.uid, u));
      for (const [uid, el] of els) { const u = live.get(uid); if (u) setStats(el, u.atk, u.hp); else el.querySelector('.st .h').textContent = 0; }
      await sleep(clash ? 420 : 300);
      if (f.fx.some(x => x.k === 'faint')) SFX.faint();
      show(f);
      f.fx.filter(x => x.k === 'summon').forEach(x => fx(x.uid, 'pop', 400));
      await sleep(f.fx.some(x => x.k === 'faint') ? 380 : 200);
    }
    st.rec.push(res.result); hud();
    res.result > 0 ? SFX.win() : res.result < 0 ? SFX.lose() : SFX.draw();
    await sleep(350);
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

  // ---------- end of run: today's standings among the ghost redditors ----------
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
    const place = all.indexOf(me) + 1, top = all.slice(0, 5);
    if (place > 5) top.push(me);
    const champ = all.find(x => !x.me);
    const wins = st.rec.filter(x => x > 0).length;
    if (!st.best || score(st.rec) > score(st.best)) st.best = st.rec.slice();
    $('card').innerHTML = `<div class="card"><h2>Run complete</h2><div class="big">${wins} / ${S.ROUNDS} <small style="font-size:16px;color:var(--soft)">wins</small></div>
      <div class="line">#${place} of ${all.length} gardeners today</div>
      <div class="lb">${top.map(x => `<div class="${x.me ? 'me' : ''}"><span>${x.me ? 'You' : 'u/' + x.name}</span><span>${pipRow(x.rec)}</span></div>`).join('')}</div>
      <div class="line muted">Tomorrow's boss: <b>u/${champ.name}</b>'s garden. Everyone gets one shot at it.</div>
      <div class="line muted" style="font-size:12px">Prototype: the other gardeners are simulated.</div>
      <div class="btns"><button class="go" id="c-again">Play again</button></div></div>`;
    $('card').classList.remove('hidden');
    $('c-again').onclick = () => { $('card').classList.add('hidden'); newRun(); };
  }

  // ---------- input ----------
  document.addEventListener('click', e => {
    if (st.phase === 'battle') { if (!e.target.closest('button')) st.speed = Math.min(8, st.speed * 2.5); return; }
    const sc = e.target.closest('[data-shop]'); if (sc) return tapShop(+sc.dataset.shop);
    const c = e.target.closest('.crit:not(.foe)');
    if (c) { const i = st.board.findIndex(u => u && String(u.uid) === c.dataset.uid); if (i >= 0) return tapSlot(i); }
    const s = e.target.closest('.slot'); if (s) return tapSlot(+s.dataset.slot);
    const f = e.target.closest('.crit.foe');
    if (f && st.phase === 'shop') { const u = st.opp.team.find(x => String(x.uid) === f.dataset.uid); if (u) { SFX.tap(); toast(`<span><b>u/${st.opp.name}'s ${S.UNITS[u.id].name}</b> · ${S.UNITS[u.id].text(u.lvl)}</span>`); } return; }
    if (!e.target.closest('button') && !e.target.closest('#card') && st.sel) { st.sel = null; render(); }
  });
  window.addEventListener('resize', () => { layout(); if (st.phase === 'shop') { els.forEach(el => el.remove()); els.clear(); arena.innerHTML = ''; render(); } });

  layout(); newRun();
  window.__tq = { st, GHOSTS, S, tapShop, tapSlot, fight: () => fight(), reroll };
})();
