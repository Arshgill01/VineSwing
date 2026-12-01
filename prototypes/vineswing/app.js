// Vineswing app shell: sound, icons, layers, tabs (Today / Courses / Build / You), course posts, notifications.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = t => t == null ? '—' : t.toFixed(2) + 's';
  const num = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  const pct = r => Math.round(r * 100) + '%';

  // ---------- icons ----------
  const P = {
    today: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    courses: '<rect x="3.5" y="4" width="17" height="6" rx="2"/><rect x="3.5" y="14" width="17" height="6" rx="2"/>',
    build: '<path d="M14.5 5.5l4 4M4 20l7.5-7.5M13 4l7 7-2.5 2.5-7-7z"/>',
    you: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4.2-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1112 0v5.5l1.5 2H4.5zM10 20.5a2.2 2.2 0 004 0"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5"/>',
    back: '<path d="M14.5 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', people: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M15.5 6.2a3 3 0 010 5.6M17.5 14.8c1.6.6 2.6 2 3 4.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0112 7.2a4.2 4.2 0 017.5 2.6c0 5.3-7.5 9.7-7.5 9.7z"/>',
    comment: '<path d="M4.5 6.5a2 2 0 012-2h11a2 2 0 012 2v8a2 2 0 01-2 2H10l-4.5 3.5V16.5h0a2 2 0 01-1-1.7z"/>',
    undo: '<path d="M9 7.5L4.5 12 9 16.5M5 12h9.5a5 5 0 010 10H12"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/>',
    zin: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>', zout: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/>',
    flame: '<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.7 3-5.6 3.6-9.3 2.3 1.4 3.4 3.4 3.4 5.2.8-.7 1.3-1.8 1.4-3 2.6 2.2 4.6 4.6 4.6 7.4 0 3.4-2.6 5.9-6.5 5.9z"/>',
    crown: '<path d="M4 17.5L3 8l5 4 4-6.5 4 6.5 5-4-1 9.5z"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>',
    restart: '<path d="M4.5 12a7.5 7.5 0 102.2-5.3M4.5 4.5v4h4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>',
    next: '<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>', remix: '<path d="M4 7h4.5c3 0 4 2 5.5 5s2.5 5 5.5 5H20M4 17h4.5c1.3 0 2.2-.4 3-1.1M13 8.1c.8-.7 1.7-1.1 3-1.1H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>', skull: '<path d="M12 3.5c-4.4 0-7.5 3-7.5 7 0 2.4 1.1 4 2.5 5v3h10v-3c1.4-1 2.5-2.6 2.5-5 0-4-3.1-7-7.5-7z"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/>',
    leaf: '<path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14zM5 19l7-7"/>', edit: '<path d="M4.5 19.5l1-4.5L15 5.5l3.5 3.5L9 18.5zM13 7.5l3.5 3.5"/>', sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2-5.2-1.8 5.2-1.8z"/>',
    flag: '<path d="M6 21V4M6 4.5h11l-2.5 4 2.5 4H6"/>',
    ghost: '<path d="M5 20.5V11a7 7 0 0114 0v9.5c-1.2 0-1.2-1.4-2.33-1.4s-1.2 1.4-2.34 1.4-1.2-1.4-2.33-1.4-1.2 1.4-2.33 1.4-1.2-1.4-2.34-1.4S6.2 20.5 5 20.5z"/><circle cx="9.5" cy="11" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11" r="1.3" fill="currentColor" stroke="none"/>',
  };
  const I = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
  const medal = (m, big) => `<span class="medal m${m} ${big ? 'big pop' : ''}">${m ? I(m === 3 ? 'crown' : 'leaf') : ''}</span>`;
  const acornRow = (n, total) => `<span class="acorns">${Array.from({ length: total || 3 }, (_, i) => `<span class="${i < n ? '' : 'off'}">🌰</span>`).join('')}</span>`;
  const MEDAL_NAME = ['', 'Finished', 'Silver', 'Gold'];

  // ---------- sound: recorded samples (CC0) + a music loop ----------
  // Clips come from window.VS_AUDIO (built from audio/manifest.json). Nothing is synthesized.
  // Repeated sounds get a little random pitch so they never machine-gun; perfect releases climb a pentatonic ladder.
  const SFX = (() => {
    const A0 = root.VS_AUDIO || {}, buf = {};
    let ac = null, sfxG = null, musG = null, music = null, musicKind = null, muted = false, musicOff = false, loading = null;
    try { muted = localStorage.getItem('vs-muted') === '1'; musicOff = localStorage.getItem('vs-music') === '0'; } catch (e) { }
    const LADDER = [0, 2, 4, 7, 9]; // a major-pentatonic climb, never more than a sixth up (higher turns the pluck plasticky)
    const last = {};
    function b64(u) { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
    // iOS: audio may only start inside a real user gesture (touchend/click count, pointerdown may not), Web Audio
    // obeys the silent switch unless the page is in "playback" mode, so we ask for that and keep a silent <audio> going.
    let tag = null;
    function silentWav() { const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
      let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return 'data:audio/wav;base64,' + btoa(s); }
    function keepAlive() {
      try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
      try { if (!tag) { tag = document.createElement('audio'); tag.setAttribute('playsinline', ''); tag.setAttribute('x-webkit-airplay', 'deny'); tag.loop = true; tag.preload = 'auto'; tag.src = silentWav(); tag.volume = 0.01; }
        if (tag.paused) { const p = tag.play(); if (p && p.catch) p.catch(() => { }); } } catch (e) { }
    }
    // hosted build: clips are separate files listed in a manifest next to the page. Download them all in parallel as soon
    // as the page loads (no gesture needed to fetch), so the very first swing already has sound once audio unlocks
    const INLINE = Object.keys(A0).length > 0;
    let prefetch = null;
    function prefetchAll() {
      if (prefetch || INLINE) return prefetch; const base = root.VS_AUDIO_URL; if (!base || !root.fetch) return null;
      prefetch = fetch(base + 'manifest.json').then(r => r.json()).then(M => {
        Object.assign(A0, M); // per-clip volumes live in the manifest
        const ks = Object.keys(M).filter(k => M[k] && M[k].file), get = k => fetch(base + M[k].file).then(r => r.arrayBuffer()).catch(() => null);
        const fx = ks.filter(k => !k.startsWith('music')).map(k => [k, get(k)]);
        // music is big: it waits until the effects are in
        const mus = Promise.all(fx.map(x => x[1])).then(() => ks.filter(k => k.startsWith('music')).map(k => [k, get(k)]));
        return { fx, mus };
      }).catch(() => null);
      return prefetch;
    }
    prefetchAll();
    function load() {
      if (INLINE) return Promise.all(Object.keys(A0).map(k => decode(k, b64(A0[k].data))));
      const P = prefetchAll(); if (!P) return Promise.resolve();
      const dec = ([k, p]) => p.then(ab => ab && decode(k, ab));
      return P.then(x => x && Promise.all(x.fx.map(dec)).then(() => x.mus).then(m => Promise.all(m.map(dec)))).catch(() => { });
    }
    function decode(k, ab) { return new Promise(res => { try { const p = ac.decodeAudioData(ab, b => { buf[k] = b; res(); if (musicKind && k.startsWith('music')) startMusic(musicKind, true); }, () => res()); if (p && p.catch) p.catch(() => res()); } catch (e) { res(); } }); }
    function unlock() {
      keepAlive();
      if (ac) { if (ac.state !== 'running') { const p = ac.resume(); if (p && p.then) p.then(() => { if (musicKind && !music) startMusic(musicKind, true); }, () => { }); } return; }
      const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
      try { ac = new AC({ latencyHint: 'interactive' }); } catch (e) { ac = new AC(); }
      // a one-sample silent buffer started inside the gesture is what actually unlocks older iOS WebKit
      try { const sb = ac.createBuffer(1, 1, 22050), s0 = ac.createBufferSource(); s0.buffer = sb; s0.connect(ac.destination); s0.start(0); } catch (e) { }
      if (ac.state !== 'running') { try { ac.resume(); } catch (e) { } }
      ac.onstatechange = () => { if (ac.state === 'running' && musicKind && !music) startMusic(musicKind, true); };
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 2.5; comp.connect(ac.destination);
      sfxG = ac.createGain(); sfxG.gain.value = muted ? 0 : 0.9; sfxG.connect(comp);
      musG = ac.createGain(); musG.gain.value = musicOff ? 0 : 1; musG.connect(comp);
      loading = load().then(() => { if (musicKind) startMusic(musicKind, true); });
    }
    // the OS suspends audio when the app goes to the background; pick it back up on return
    document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { try { tag && tag.pause(); } catch (e) { } } });
    const ok = () => ac && ac.state === 'running';
    function clip(k, o) {
      o = o || {}; const b = buf[k], m = A0[k]; if (!ok() || !b || muted) return;
      const now = ac.currentTime; if (o.gap && last[k] && now - last[k] < o.gap) return; last[k] = now;
      const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b;
      src.playbackRate.value = (o.rate || 1) * (o.vary ? 1 + (Math.random() * 2 - 1) * o.vary : 1);
      g.gain.value = (m.vol == null ? 0.7 : m.vol) * (o.vol == null ? 1 : o.vol);
      src.connect(g); g.connect(sfxG);
      const start = m.start || 0, dur = m.dur || Math.max(0.01, b.duration - start);
      // short fade-out at the end of trimmed clips so nothing clicks
      if (m.dur) { g.gain.setValueAtTime(g.gain.value, now + Math.max(0, dur / src.playbackRate.value - 0.04)); g.gain.linearRampToValueAtTime(0.0001, now + dur / src.playbackRate.value); }
      src.start(now + (o.delay || 0), start, dur);
    }
    function startMusic(kind, quiet) {
      musicKind = kind; if (!ok()) return;
      const k = kind === 'menu' && buf.music_menu ? 'music_menu' : 'music_run', b = buf[k]; if (!b) return;
      if (music && music.k === k) return;
      stopMusic(0.6);
      const m = A0[k] || {}, src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b; src.loop = true;
      if (m.loopStart != null) { src.loopStart = m.loopStart; src.loopEnd = m.loopEnd || b.duration; }
      const t = ac.currentTime, vol = m.vol == null ? 0.35 : m.vol;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (quiet ? 2.5 : 1.2));
      src.connect(g); g.connect(musG); src.start(t, m.start || 0); music = { src, g, k };
    }
    // jingles sit on top of the music: dip it for a moment
    function duck() { if (!ok() || !musG || musicOff || muted) return; const t = ac.currentTime; musG.gain.cancelScheduledValues(t); musG.gain.setValueAtTime(musG.gain.value, t); musG.gain.linearRampToValueAtTime(0.45, t + 0.08); musG.gain.setValueAtTime(0.45, t + 1.2); musG.gain.linearRampToValueAtTime(1, t + 1.6); }
    function stopMusic(fade) { if (!music || !ac) return; const mm = music; music = null; const t = ac.currentTime; mm.g.gain.cancelScheduledValues(t); mm.g.gain.setValueAtTime(Math.max(0.0001, mm.g.gain.value), t); mm.g.gain.exponentialRampToValueAtTime(0.0001, t + (fade || 0.8)); setTimeout(() => { try { mm.src.stop(); } catch (e) { } }, (fade || 0.8) * 1000 + 100); }
    const play = {
      tap: () => clip('tap', { gap: 0.05, vary: 0.04 }),
      pick: () => clip('tap', { rate: 1.15, gap: 0.05 }),
      place: () => clip('place', { vary: 0.06 }),
      del: () => clip('delete'),
      start: () => { },
      hook: () => clip('grab', { gap: 0.06, vary: 0.06 }),
      release: sp => clip('release', { gap: 0.08, vary: 0.05, vol: 0.6 + 0.4 * (sp || 0) }),
      perfect: f => clip('perfect', { rate: Math.pow(2, LADDER[Math.max(0, Math.min(4, (f || 1) - 1))] / 12) }),
      whip: f => { clip('whip', { vary: 0.04 }); clip('perfect', { rate: Math.pow(2, LADDER[Math.max(0, Math.min(4, (f || 1) - 1))] / 12), vol: 0.8, delay: 0.05 }); },
      wrap: () => clip('whip', { rate: 0.85, vol: 0.5 }),
      bounce: () => clip('bounce', { vary: 0.05 }),
      superbounce: () => clip(buf.superbounce ? 'superbounce' : 'bounce', buf.superbounce ? {} : { rate: 1.25 }),
      boost: () => clip('boost'),
      acorn: () => clip('acorn', { vary: 0.03 }),
      snap: () => clip('snap', { vary: 0.08 }),
      splat: () => clip('fall', { vary: 0.05 }),
      pass: () => clip('acorn', { rate: 1.5, vol: 0.35 }),
      finish: () => { duck(); clip('finish'); },
      gold: () => { duck(); clip(buf.gold ? 'gold' : 'finish'); },
      ping: () => clip('ping'),
      level: () => { duck(); clip(buf.level ? 'level' : 'gold'); },
      xp: () => { },
    };
    const api = { unlock, loaded: () => Object.keys(buf), get state() { return ac ? ac.state : 'none'; }, get playing() { return music ? music.k : null; },
      ambient(kind) { try { if (kind) startMusic('run'); else startMusic('menu', true); } catch (e) { } },
      music(kind) { try { if (kind) startMusic(kind); else stopMusic(); } catch (e) { } },
      setWind() { },
      get muted() { return muted; }, get musicOff() { return musicOff; }, get levels() { return { sfx: sfxG ? sfxG.gain.value : null, music: musG ? musG.gain.value : null }; },
      toggle() { muted = !muted; try { localStorage.setItem('vs-muted', muted ? '1' : '0'); } catch (e) { } if (sfxG) sfxG.gain.value = muted ? 0 : 0.9; return muted; },
      toggleMusic() { musicOff = !musicOff; try { localStorage.setItem('vs-music', musicOff ? '0' : '1'); } catch (e) { } if (musG) { const t = ac.currentTime; musG.gain.cancelScheduledValues(t); musG.gain.value = musicOff ? 0 : 1; } if (!musicOff && musicKind && !music) startMusic(musicKind, true); return musicOff; } };
    for (const k in play) api[k] = (...a) => { try { play[k](...a); } catch (e) { } };
    return api;
  })();
  // unlock on every kind of gesture: iOS only honours touchend/click, desktop is happy with pointerdown
  const gesture = () => { SFX.unlock(); if (!SFX._menuOn) { SFX._menuOn = true; setTimeout(() => { if (!document.querySelector('.run')) SFX.music('menu'); }, 400); } };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, gesture, { capture: true, passive: true }));

  // ---------- layers ----------
  const app = $('#app'); const stack = [];
  function push(el, onClose) { el.classList.add('layer', 'slide'); app.appendChild(el); stack.push({ el, onClose }); return el; }
  function pop() { const L = stack.pop(); if (!L) return; L.onClose && L.onClose(); L.el.classList.add('out'); setTimeout(() => L.el.remove(), 180); refresh(); }
  function popAll() { while (stack.length) { const L = stack.pop(); L.onClose && L.onClose(); L.el.remove(); } refresh(); }
  const h = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };

  // ghost runners: off while you're still learning (until your first finish), then on; a switch overrides either way
  const GHOSTS = {
    get pref() { try { return localStorage.getItem('vs-ghosts'); } catch (e) { return null; } },
    get learning() { return !Object.values(B.S.runs || {}).some(r => r && r.best); },
    get on() { const p = this.pref; return p === '1' ? true : p === '0' ? false : !this.learning; },
    set(on) { try { localStorage.setItem('vs-ghosts', on ? '1' : '0'); } catch (e) { } },
  };
  function toast(html, cls, ms) {
    const box = $('#toasts') || app.appendChild(h('<div id="toasts"></div>'));
    const t = h(`<div class="toast ${cls || ''}">${html}</div>`); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, ms || 2600);
    return t;
  }
  function busy(text) { const b = h(`<div class="busy"><div class="spin"></div><div>${esc(text)}</div></div>`); app.appendChild(b); return () => b.remove(); }

  // little hedgehog avatar canvases
  function avatar(canvas, hat, size) {
    const dpr = Math.min(2, root.devicePixelRatio || 1), s = size || 26; canvas.width = s * dpr; canvas.height = s * dpr; const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R.hedgehogAt(ctx, s / 2, s * 0.6, s * 0.27, 0, 1, { hat });
  }
  function hydrate(el) {
    el.querySelectorAll('canvas[data-av]').forEach(c => avatar(c, c.dataset.av, +c.dataset.s || 26));
    el.querySelectorAll('canvas[data-strip]').forEach(cv => { const c = B.byId(cv.dataset.strip); if (!c) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, root.devicePixelRatio || 1), w = r.width || 340, hh = r.height || 62; cv.width = w * dpr; cv.height = hh * dpr; const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); R.strip(ctx, w, hh, c, B.cc(c)); });
  }

  // ---------- animated course preview: the crowd swarming through the course ----------
  const previews = new Set();
  // hosted on Reddit: real people only, so the handful of real runs aren't buried under the simulated crowd
  function realBoard(c, r) {
    if (!B.H || c.hosted) return '';
    const L = B.real(c).map(x => ({ n: x.n, h: x.h, t: x.t })); if (r && r.best) L.push({ n: B.S.me.name, h: B.S.me.hat, t: r.best, me: true });
    L.sort((a, b) => a.t - b.t);
    return `<div class="sec" style="margin-top:0">Redditors</div><div class="card lb" style="margin:0 14px">${L.length ? L.slice(0, 15).map((x, i) => `<div class="r real${x.me ? ' me' : ''}" ${x.me ? '' : `data-rival="${esc(x.n)}"`}><span class="k">${i + 1}</span><canvas class="av" data-av="${x.h}"></canvas><span class="n">${x.me ? 'You' : 'u/' + esc(x.n)}</span><span class="tm">${fmt(x.t)}</span></div>`).join('') : '<div class="empty">No real redditor has finished this one yet. Be first.</div>'}</div>`;
  }
  function preview(cv, c) {
    const C = B.cc(c); let crowd = [];
    try { crowd = B.crowd(c, 22); } catch (e) { console.error(e); }
    const lead = crowd.find(g => g.lead) || crowd[0] || null; crowd.forEach((g, i) => { g.delay = g === lead ? 0 : 0.08 + (i % 9) * 0.07; });
    const P0 = { cv, c, C, crowd, lead, th: R.themeOf(c), t0: performance.now(), camX: 0, camY: null };
    previews.add(P0); return P0;
  }
  function drawPreviews(now) {
    for (const P0 of previews) {
      if (!P0.cv.isConnected) { previews.delete(P0); continue; }
      const r = P0.cv.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const dpr = Math.min(2, root.devicePixelRatio || 1); if (P0.cv.width !== Math.round(r.width * dpr)) { P0.cv.width = Math.round(r.width * dpr); P0.cv.height = Math.round(r.height * dpr); }
      const ctx = P0.cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = P0.lead, dur = g ? g.path.length / 3 / 30 + 0.8 : 8, t = ((now - P0.t0) / 1000) % (dur + 1.6), tt = Math.min(t, dur);
      const at = (q, tt) => R.pathAt(q.path, tt - (q.delay || 0));
      const p = g ? at(g, tt) : { x: V.START.x, y: V.START.y, hk: -1 };
      const k = Math.min(r.height / 700, r.width / 560), vw = r.width / k, vh = r.height / k;
      const wantX = Math.max(-40, p.x - vw * 0.42), wantY = Math.min(V.FLOOR + 50 - vh, p.y - vh * 0.38);
      if (t < 0.05 || P0.camY == null) { P0.camX = wantX; P0.camY = wantY; }
      P0.camX += (wantX - P0.camX) * 0.08; P0.camY += (wantY - P0.camY) * 0.06;
      const v = R.view2(r.width, r.height, P0.camX, P0.camY, k);
      R.world(ctx, v, P0.c, P0.C, { t: now, simT: tt, theme: P0.th, falls: P0.falls });
      for (const q of P0.crowd) {
        if (q === g) continue; const a = at(q, tt);
        if (a.end) { if (!q.done && tt * 30 - q.path.length / 3 < 20) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#c8452f'; ctx.beginPath(); ctx.arc(v.X(a.x), v.Y(a.y), 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; } continue; }
        if (a.hk >= 0 && P0.C.hooks[a.hk]) { const [px, py] = V.hookPos(P0.C.hooks[a.hk], tt); R.vine(ctx, v, px, py, a.x, a.y, 0.25, '#ffffff'); }
        R.hedgehog(ctx, v, a.x, a.y, a.x / V.R, 0.85, 0.5, { hat: q.hat, tint: P0.th.night ? '#cbb7a0' : null });
      }
      if (g) { if (p.hk >= 0 && P0.C.hooks[p.hk]) { const [px, py] = V.hookPos(P0.C.hooks[p.hk], tt); R.vine(ctx, v, px, py, p.x, p.y, 1); } R.hedgehog(ctx, v, p.x, p.y, p.x / V.R, 1, 1, { hat: g.hat }); }
    }
    requestAnimationFrame(drawPreviews);
  }
  requestAnimationFrame(drawPreviews);

  // ---------- shared bits ----------
  function untilMidnight() { const d = new Date(), m = new Date(d); m.setHours(24, 0, 0, 0); const s = (m - d) / 1000; return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`; }
  function listItem(c, extra) {
    const st = B.stats(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId();
    const tag = isDaily ? `<span class="tag">Today</span>` : c.relay ? `<span class="tag" style="color:#7a5230;background:#e9d2a466">Part ${c.relay.part}</span>` : c.mine ? `<span class="tag mine">Yours</span>` : (B.S.day === c.day && !r ? '<span class="dot new"></span>' : '');
    return `<button class="li" data-open="${c.id}"><canvas class="th" data-strip="${c.id}"></canvas><div class="tx"><div class="t1"><span class="nm">${esc(c.title)}</span>${tag}</div>
      <div class="t2">${extra ? extra : `${B.kindOf(c) ? `<b class="kd">${B.kindOf(c).name}</b> · ` : ''}${esc(B.author(c))} · ${pct(st.rate)} finish`}</div></div><div class="end">${r && r.best ? medal(r.medal) : ''}</div></button>`;
  }
  const feedCard = listItem;
  function wireOpen(el) { el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { if (!b.dataset.open) return; SFX.tap(); openCourse(B.byId(b.dataset.open)); }); }

  // ---------- home: three tabs + your avatar ----------
  let tab = 'today';
  const root0 = h(`<div class="layer" id="home"><div class="top"><div class="brand"><canvas id="logo"></canvas>Vineswing<small>${VB.SUB}</small></div><div class="sp"></div>
    <button class="ib" id="b-bell" aria-label="Notifications">${I('bell')}<span class="badge" id="bell-n" hidden></span></button><button class="ib av" id="b-you" aria-label="You"><canvas id="me-av"></canvas></button></div>
    <div class="scroll" id="view"></div>
    <nav id="tabs">${[['today', 'Today'], ['courses', 'Courses'], ['build', 'Build']].map(([k, n]) => `<button data-tab="${k}">${I(k)}${n}</button>`).join('')}</nav></div>`);
  app.appendChild(root0); app.appendChild(h('<div id="toasts"></div>'));
  avatar($('#logo'), 'sprig', 26);
  $('#b-bell').onclick = () => { SFX.tap(); openNotes(); };
  $('#b-you').onclick = () => { SFX.tap(); openYou(); };
  root0.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SFX.tap(); tab = b.dataset.tab; $('#view').scrollTop = 0; refresh(); });
  let feedKind = 'hot', postTab = 'board', kindFilter = 'all';

  function refresh() {
    root0.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const n = B.unread(), bn = $('#bell-n'); bn.hidden = !n;
    avatar($('#me-av'), B.S.me.hat, 34);
    const view = $('#view'), keep = view.scrollTop;
    view.innerHTML = ({ today: viewToday, courses: viewCourses, build: viewBuild })[tab]();
    hydrate(view); wireOpen(view); (wire[tab] || (() => { }))(view);
    view.scrollTop = keep;
  }
  function viewToday() {
    const c = B.daily(), st = B.stats(c), r = B.S.runs[c.id], me = B.S.me, fk = B.forkStats(c);
    const more = B.list('hot').filter(x => x.id !== c.id && !x.bonus).slice(0, 4);
    const rev = (B.S.revenge && B.S.revenge[0]) || null;
    const revHtml = rev ? `<div class="rev-card"><div class="tx">${I('target')} <b>u/${esc(rev.by)}</b> beat you on ${esc(rev.title)}<small>${rev.diff.toFixed(2)}s faster · take your spot back</small></div><button class="go" data-rev="${esc(rev.id)}" data-revby="${esc(rev.by)}">Race back</button></div>` : '';
    return `${revHtml}<div class="hero" id="hero"><canvas class="cv" id="hero-cv"></canvas>
        <span class="chip">${me.streak ? `${I('flame')} ${me.streak} · ` : ''}${B.dayInfo().wd} · ${B.dayInfo().tier ? B.dayInfo().tier.name : 'Day ' + B.S.day}</span><span class="chip r">${I('clock')} ${untilMidnight()}</span>
        <div class="over"><div class="kick">Course of the Day</div><h1>${esc(c.title)}</h1><div class="by">by ${esc(B.author(c))}</div>
        ${fk && fk.total ? `<div class="fork-pill">↑ <b>${fk.hiPct}%</b> ${esc(fk.hiLabel)} · ↓ <b>${fk.loPct}%</b> ${esc(fk.loLabel)}</div>` : ''}</div></div>
      <div class="play-row"><div class="meta">${B.HOSTED ? `<span><b>${(B.H && B.H.realN && B.H.realN[c.id]) || 0}</b> redditors</span>` : `<span><b>${num(st.plays)}</b> ${st.plays === 1 ? 'runner' : 'runners'}</span>`}<span><b>${pct(st.rate)}</b> finish</span><span>gold <b>${fmt(c.builderT)}</b></span></div></div>
      ${r && r.best ? `<div class="mine-line">${medal(r.medal)}<span>Your best <b>${fmt(r.best)}</b> · ${B.rankText(c)}</span></div>` : ''}
      <div class="pad mt"><button class="btn" id="b-daily">${I('play')} ${r && r.best ? 'Race again' : 'Play'}</button></div>
      ${relayCard()}
      ${harvestCard()}
      ${yesterday()}
      <div class="sec">From the community <button id="b-all">See all</button></div>
      <div class="list">${more.map(x => listItem(x)).join('')}</div>
      <div class="sec">Make your own</div>
      <button class="card tile" id="b-mk" style="margin:0 14px;width:calc(100% - 28px)"><div class="ic">${I('build')}</div><div class="tx"><b>Build a course</b><span>Every course here was posted by someone in ${VB.SUB}. The best become Course of the Day.</span></div></button>
      <div style="height:28px"></div>`;
  }
  // Co-star on Today: The Subreddit Vine (Survival Gauntlet for the 90%, fame/infamy for the 5% who extend it)
  function relayTip() { const R0 = B.all().filter(c => c.relay); if (!R0.length) return null; return R0.sort((a, b) => (b.relay.part - a.relay.part) || (b.day - a.day))[0]; }
  function relayCard() {
    const c = relayTip(); if (!c) return '';
    const who = c.relay.segs.map(s0 => s0.by), r = B.S.runs[c.id], rb = B.S.relayBest && B.S.relayBest[c.id];
    const menace = B.relayMenace(c);
    const sub = r && r.best ? `Cleared all ${who.length} parts · tap to add Part ${c.relay.part + 1}` : rb ? `Your farthest: Part ${rb.seg + 1} (${rb.pct}%) · Survive all ${who.length} builders` : `Built by ${who.length} redditors in a row. How far can you survive?`;
    return `<div class="sec">The Subreddit Vine <small>${who.length} builders · survival</small></div>
      <button class="vine-card" data-open="${c.id}"><div class="vine-top"><canvas class="th" data-strip="${c.id}" style="width:92px;height:52px;border-radius:12px;flex:none"></canvas><div class="tx" style="flex:1;min-width:0"><b style="display:block;font-size:15.5px;font-weight:800">Pass the Vine <em class="by" style="font-style:normal;color:var(--ink3);font-size:.86em">Part ${c.relay.part}</em></b><span style="display:block;font-size:13px;color:var(--ink2);margin-top:2px;line-height:1.35">${esc(sub)}</span></div>${I('next')}</div>
      ${menace ? `<div class="vine-menace"><span>😈 Today's Menace: Part ${menace.part} by u/${esc(menace.by)}</span><span>☠ ${menace.pct}%</span></div>` : ''}</button>`;
  }
  // Subreddit Harvest: every verified acorn fills one shared basket to unlock tonight's bonus Night Course
  function harvestCard() {
    const hv = B.harvest(), bonus = B.bonusCourse(); if (!bonus) return '';
    const pct0 = Math.min(100, Math.round(100 * hv.total / Math.max(1, hv.goal)));
    if (hv.unlocked) {
      const br = B.S.runs[bonus.id];
      return `<div class="harvest open"><div class="ht"><span>🌕 ${esc(bonus.title)} · Unlocked!</span><span>🌰 ${hv.total}/${hv.goal}</span></div>
        <div class="hs">${VB.SUB} filled today's acorn basket and unlocked tonight's secret night course.${br && br.best ? ` Your best: <b>${fmt(br.best)}</b>.` : ''}</div>
        <button class="btn" id="b-bonus">${I('play')} ${br && br.best ? 'Race again' : 'Play Moonlit Hollow'}</button></div>`;
    }
    return `<div class="harvest"><div class="ht"><span>🌰 Today's Canopy Harvest</span><span>${hv.total} / ${hv.goal} acorns</span></div>
      <div class="hb"><i style="width:${pct0}%"></i></div>
      <div class="hs">Grab acorns on any run today. Hit ${hv.goal} together to unlock tonight's secret night course (<b>${esc(bonus.title)}</b>) for everyone.</div></div>`;
  }
  // yesterday's course: how it ended
  function yesterday() {
    const id = B.dailyId(B.S.day - 1); const y = id && B.byId(id); if (!y || B.S.day <= 34) return '';
    const bd = B.board(y), w = bd.rows[0], r = B.S.runs[y.id];
    return `<div class="sec">Yesterday</div><div class="list">${listItem(y, `won by ${esc(w ? B.who(w) : '?')} ${fmt(w && w.t)}${r && r.best ? ` · you #${bd.mine.rank}` : ''}`)}</div>`;
  }
  function viewCourses() {
    // hosted: a tab of courses real redditors built (yours included once they're live)
    const segs = B.H ? [['real', 'Redditors'], ['hot', 'Hot'], ['new', 'New'], ['top', 'Top']] : [['hot', 'Hot'], ['new', 'New'], ['top', 'Top'], ['hard', 'Hardest']];
    if (!segs.some(x => x[0] === feedKind)) feedKind = segs[0][0];
    const L = B.list(feedKind).filter(c => kindFilter === 'all' || c.kind === kindFilter);
    const kinds = root.VK ? Object.entries(root.VK.KINDS) : [];
    const empty = feedKind === 'real' && !L.length ? `<div class="empty" style="margin:28px 24px">No redditor has posted a course yet.<br>Build one: it goes live for every player here.</div><div class="pad"><button class="btn alt" id="b-mk2">${I('build')} Build a course</button></div>` : '';
    const kchips = kinds.length ? `<div class="kchips">${[['all', { name: 'All types' }], ...kinds].map(([k, o]) => `<button data-kf="${k}" class="${kindFilter === k ? 'on' : ''}">${o.name}</button>`).join('')}</div>` : '';
    return `<div class="seg">${segs.map(([k, n]) => `<button data-k="${k}" class="${feedKind === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${kchips}<div class="list">${L.map(c => listItem(c)).join('')}</div>${empty}${!L.length && !empty ? '<div class="empty" style="margin:28px 24px">Nothing of this type here yet.</div>' : ''}<div style="height:24px"></div>`;
  }
  function viewBuild() {
    const D0 = B.S.drafts, mine = B.S.mine;
    return `<div class="card" style="margin:8px 14px 0"><div class="steps">
        <div><i>1</i>Place pods, knots, mushrooms and brambles</div><div><i>2</i>Clear it yourself. Your time is the one to beat</div><div><i>3</i>Post it. Redditors race your ghost</div></div>
        <div style="padding:0 16px 16px"><button class="btn" id="b-new">${I('plus')} New course</button></div></div>
      ${D0.length ? `<div class="sec">Drafts</div><div class="card" style="margin:0 14px">${D0.map(d => `<button class="tile" data-ed="${d.id}"><div class="ic">${I('edit')}</div><div class="tx"><b>${esc(d.title || 'Untitled draft')}</b><span>${d.items.length} pieces · ${d.cleared ? 'cleared in ' + fmt(d.cleared.t) + ', ready to post' : 'not cleared yet'}${d.remixOf ? ' · remix' : ''}</span></div>${I('next')}</button>`).join('')}</div>` : ''}
      <div class="sec">Your posts</div>
      ${mine.length ? `<div class="list">${mine.map(c => listItem(c)).join('')}</div>` : '<div class="empty">Nothing posted yet. Your first course is one clear away.</div>'}
      <div style="height:24px"></div>`;
  }
  const wire = {
    today(v) {
      const hc = $('#hero-cv', v); if (hc) preview(hc, B.daily());
      $('#hero', v).onclick = () => { SFX.tap(); openCourse(B.daily()); };
      $('#b-daily', v).onclick = () => { SFX.tap(); startRun(B.daily()); };
      const bb = $('#b-bonus', v); if (bb) bb.onclick = () => { SFX.tap(); const bc = B.bonusCourse(); if (bc) startRun(bc); };
      v.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => { SFX.tap(); const cc = B.byId(b.dataset.rev); if (cc) root.VP.open(cc, { mode: 'play', rival: b.dataset.revby }); });
      $('#b-all', v).onclick = () => { tab = 'courses'; refresh(); };
      $('#b-mk', v).onclick = () => { tab = 'build'; refresh(); };
    },
    courses(v) { v.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { SFX.tap(); feedKind = b.dataset.k; refresh(); $('#view').scrollTop = 0; }); v.querySelectorAll('[data-kf]').forEach(b => b.onclick = () => { SFX.tap(); kindFilter = b.dataset.kf; refresh(); }); const mk = $('#b-mk2', v); if (mk) mk.onclick = () => { SFX.tap(); templateSheet(); }; },
    build(v) {
      $('#b-new', v).onclick = () => { SFX.tap(); templateSheet(); };
      v.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { SFX.tap(); root.VE.open(B.S.drafts.find(d => d.id === b.dataset.ed)); });
    },
  };

  // starter templates so a first build isn't two lonely pods
  const TEMPLATES = [
    { name: 'Blank', tip: 'Two pods and the stump', sky: 'day', len: 2600, items: [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 560, y: 230 }] },
    { name: 'Whip slingshot', tip: 'Knots under pods fling you forward', sky: 'night', len: 2900, items: [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 560, y: 220 }, { t: 'knot', x: 580, y: 380 }, { t: 'peg', x: 980, y: 200 }, { t: 'peg', x: 1320, y: 220 }, { t: 'knot', x: 1340, y: 380 }, { t: 'pillar', x: 1600, y: 540 }, { t: 'peg', x: 1780, y: 200 }, { t: 'peg', x: 2100, y: 230 }] },
    { name: 'Canopy climb', tip: 'Up into the leaves and back down', sky: 'dawn', len: 2900, items: [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 550, y: 160 }, { t: 'peg', x: 800, y: 70 }, { t: 'peg', x: 1050, y: -20 }, { t: 'peg', x: 1320, y: -90 }, { t: 'hang', x: 1180, y: -300 }, { t: 'peg', x: 1640, y: 60 }, { t: 'peg', x: 1960, y: 200 }, { t: 'pillar', x: 1480, y: 440 }] },
    { name: 'Mushroom bounce', tip: 'Curl in the air for a super bounce', sky: 'dusk', len: 2800, items: [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 560, y: 230 }, { t: 'mush', x: 900 }, { t: 'peg', x: 1220, y: 90 }, { t: 'pillar', x: 1380, y: 560 }, { t: 'mush', x: 1700 }, { t: 'peg', x: 2020, y: 80 }, { t: 'peg', x: 2300, y: 200 }] },
  ];
  function templateSheet() {
    const md = h(`<div class="modal"><div class="sheet"><h2>New course</h2><div class="muted mt2">Start from a sketch. You can move or delete anything.</div>
      <div class="card mt" style="box-shadow:none">${TEMPLATES.map((t, i) => `<button class="tile" data-tp="${i}"><canvas class="th" data-tpc="${i}" style="width:92px;height:52px;border-radius:12px;flex:none"></canvas><div class="tx"><b>${t.name}</b><span>${t.tip}</span></div></button>`).join('')}</div>
      <button class="btn alt mt" id="cn">Cancel</button></div></div>`);
    app.appendChild(md);
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    md.querySelectorAll('[data-tpc]').forEach(cv => { const t = TEMPLATES[+cv.dataset.tpc], w = 92, hh = 52; cv.width = w * dpr; cv.height = hh * dpr; const c2 = cv.getContext('2d'); c2.setTransform(dpr, 0, 0, dpr, 0, 0); R.strip(c2, w, hh, t); });
    md.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { SFX.tap(); md.remove(); root.VE.open(B.newDraft(null, TEMPLATES[+b.dataset.tp])); });
    $('#cn', md).onclick = () => md.remove(); md.onclick = e => { if (e.target === md) md.remove(); };
  }

  // ---------- you (profile) ----------
  function openYou() {
    const el = h('<div></div>');
    function render() {
      const me = B.S.me, li = B.levelInfo(), runs = Object.values(B.S.runs).filter(r => !r.builder);
      const golds = runs.filter(r => r.medal === 3).length, fin = runs.filter(r => r.best).length, ac = runs.reduce((a, r) => a + (r.acorns || 0), 0);
      const hatReq = hh => hh === 'none' ? 'Bare' : hh === 'crown' ? 'Get featured' : 'Lv ' + B.HAT_AT[hh];
      const hatName = { none: 'None', sprig: 'Sprig', acorn: 'Acorn cap', daisy: 'Daisy', beanie: 'Beanie', bow: 'Bow', shroom: 'Toadstool', crown: 'Crown' };
      el.innerHTML = `<div class="top"><button class="ib" id="x">${I('back')}</button><div class="ttl">u/${esc(me.name)}<small>Level ${li.l} · ${me.xp} XP</small></div><div class="sp"></div></div>
        <div class="scroll"><div style="display:flex;justify-content:center;margin-top:6px"><canvas data-av="${me.hat}" data-s="96" style="width:96px;height:96px"></canvas></div>
        <div class="pad"><div class="xpbar thin"><i style="width:${Math.round(li.frac * 100)}%"></i></div><div class="tiny" style="text-align:center;margin-top:6px">${li.hi - me.xp} XP to level ${li.l + 1}</div></div>
        <div class="grid mt"><div class="st"><b>${fin}</b><span>finished</span></div><div class="st"><b>${golds}</b><span>gold</span></div><div class="st"><b>${ac}</b><span>acorns</span></div><div class="st"><b>${me.bestStreak}</b><span>best streak</span></div></div>
        <div class="sec">Hats <small>others see it on your ghost</small></div>
        <div class="hats">${['none', 'sprig', 'acorn', 'daisy', 'beanie', 'bow', 'shroom', 'crown'].map(hh => { const own = me.hats.includes(hh); return `<button data-hat="${hh}" class="${me.hat === hh ? 'on' : ''} ${own ? '' : 'lock'}"><canvas data-av="${hh}" data-s="52"></canvas>${own ? hatName[hh] : hatReq(hh)}</button>`; }).join('')}</div>
        <div class="sec">Sound</div>
        <div class="card set" style="margin:0 14px"><button class="sw" id="b-mute"><span>Sound effects</span><i class="tg ${SFX.muted ? '' : 'on'}"></i></button><button class="sw" id="b-mus"><span>Music</span><i class="tg ${SFX.musicOff ? '' : 'on'}"></i></button><button class="sw" id="b-snd"><span>Sound check</span>${I('next')}</button></div>
        <div class="sec">Racing</div>
        <div class="card set" style="margin:0 14px"><button class="sw" id="b-gh"><span>Ghost runners<small>${GHOSTS.pref == null && GHOSTS.learning ? 'Off until your first finish' : 'Other runs drawn on the course'}</small></span><i class="tg ${GHOSTS.on ? 'on' : ''}"></i></button></div>
        <div class="proto"><p>${B.H ? '<b>Playtest.</b> Your times and ghosts are real and verified, and you race other redditors (green dot). Players without a dot are simulated for now. Courses and relay parts you post go live for every player here. Skip ahead to see how a new day plays.' : '<b>Prototype.</b> Everyone else here is simulated on this device: generated courses, and bots that really play them, including your posts. Nothing is sent anywhere.'}</p>
          <button class="btn sm" id="b-day" style="width:100%">${I('next')} Skip to tomorrow</button><div class="row mt2"><button class="btn alt sm" id="b-tut">Replay tutorial</button><button class="btn red sm" id="b-reset">Reset</button></div></div></div>`;
      hydrate(el);
      $('#x', el).onclick = () => { SFX.tap(); pop(); };
      $('#b-mute', el).onclick = () => { SFX.toggle(); render(); };
      $('#b-mus', el).onclick = () => { SFX.toggleMusic(); render(); };
      $('#b-gh', el).onclick = () => { SFX.tap(); GHOSTS.set(!GHOSTS.on); render(); };
      el.querySelectorAll('[data-hat]').forEach(b => b.onclick = () => { if (!B.S.me.hats.includes(b.dataset.hat)) { toast(`${I('lock')} ${b.textContent.trim()} to unlock`); return; } SFX.pick(); B.setHat(b.dataset.hat); render(); });
      $('#b-day', el).onclick = () => { const done = busy('The subreddit plays overnight…'); setTimeout(() => { B.nextDay(); done(); popAll(); tab = 'today'; refresh(); toast(`${I('sparkle')} Day ${B.S.day}: “${esc(B.daily().title)}” is the new Course of the Day`, '', 3200); }, 60); };
      $('#b-tut', el).onclick = () => { SFX.tap(); tutorial(); };
      $('#b-snd', el).onclick = () => { SFX.unlock(); const seq = [['hook'], ['release', 0.5], ['hook'], ['perfect', 1], ['hook'], ['perfect', 2], ['hook'], ['perfect', 3], ['whip', 4], ['bounce'], ['superbounce'], ['acorn'], ['snap'], ['splat'], ['finish'], ['gold']]; seq.forEach(([k, a0], i) => setTimeout(() => SFX[k](a0), 250 + i * 520)); };
      $('#b-reset', el).onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to wipe everything'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Reset'; } }, 3000); return; } B.reset(); popAll(); tab = 'today'; refresh(); };
    }
    push(el); render();
  }

  // ---------- course page (= the post) ----------
  function openCourse(c, o) {
    if (!c) return; o = o || {}; if (o.focus) postTab = o.focus;
    const el = h('<div></div>');
    function render() {
      const st = B.stats(c), bd = B.board(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId(), C = B.cc(c), base = c.remixOf ? B.byId(c.remixOf) : null;
      const rows = bd.rows.slice(0, 10).map(x => `<div class="r${x.sim && x.sim.real ? ' real' : ''}" data-rival="${esc(x.n)}"><span class="k">${x.rank}</span><canvas class="av" data-av="${x.h}"></canvas><span class="n">${esc(B.who(x.sim || x))}</span>${x.ac ? `<span class="tiny">${'🌰'.repeat(x.ac)}</span>` : ''}<span class="tm">${fmt(x.t)}</span></div>`);
      if (bd.mine) { const mr = `<div class="r me"><span class="k">${bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span>${medal(r.medal)}<span class="tm">${fmt(bd.mine.t)}</span></div>`; const i = bd.rows.slice(0, 10).findIndex(x => x.t > bd.mine.t); if (i >= 0) { rows.splice(i, 0, mr); rows.length = Math.min(rows.length, 11); } else rows.push(...(rows.length ? ['<div class="gap">···</div>'] : []), mr); }
      const signs = B.signs(c), cms = B.comments(c), chs = postTab === 'comments' ? B.challenges(c) : [];
      const ghostBoard = `<div class="card lb" style="margin:0 14px">${rows.join('') || '<div class="empty">Nobody has finished yet. Be first.</div>'}</div>`, rb = realBoard(c, r);
      const body = postTab === 'board' ? (rb ? `${rb}<div class="sec">Pace ghosts</div>${ghostBoard}<div class="tiny" style="margin:8px 18px">Tap anyone to race their ghost. Pace ghosts are simulated players who really run the course, so there's always someone to chase.</div>` : `${ghostBoard}<div class="tiny" style="margin:8px 18px">Tap anyone to race their ghost.</div>`)
        : postTab === 'signs' ? `<div class="card" style="margin:0 14px">${signs.length ? signs.map(sg => `<div class="sg"><span class="pl">${esc(sg.text)}</span><span class="w">${Math.round(sg.x / 100)}m · u/${esc(sg.by)}${sg.real ? ' <span class="realdot"></span>' : ''}</span><button class="vote ${(sg.real ? sg.voted : B.S.signVotes[sg.id] === 1) ? 'on' : ''}" data-vote="${sg.id}">▲ ${sg.votes}</button></div>`).join('') : '<div class="empty">No signs yet. Finish a run to plant one.</div>'}</div><div class="tiny" style="margin:8px 18px">The top signs stand in the course for everyone.${B.H ? ' Signs with a green dot were planted by real redditors.' : ' On Reddit, each sign is a comment.'}</div>`
        : `<div class="card" style="margin:0 14px">${chs.map(x => `<div class="cm ch"><div class="u">⚔ u/${esc(x.by)}${x.real ? ' <span class="realdot"></span>' : ''} · challenge</div><div class="x">${x.t.toFixed(2)}s with ${esc(B.ruleText(x.rule))}. Beat it.</div><div class="up">${x.real ? `<span>${x.crown ? `${I('crown')} ${x.crown.by === B.S.me.name ? 'You hold it' : `u/${esc(x.crown.by)} holds it`} · ${x.crown.t.toFixed(2)}s` : 'Crown unclaimed'}</span>` : `<span>▲ ${x.up}</span>`}${x.own ? '<span>your challenge</span>' : `<button class="race" data-ch="${esc(x.id)}">Take it</button>`}</div>${x.replies.map(rp => `<div class="rp"><div class="u">u/${esc(rp.by)} · ${I('crown')} took the crown</div><div class="x">${esc(rp.text)}</div></div>`).join('')}</div>`).join('')}${cms.map(x => `<div class="cm"><div class="u">${esc(x.by)}</div><div class="x">${esc(x.text)}</div><div class="up"><span>▲ ${x.up}</span></div></div>`).join('')}</div>${!chs.length && !cms.length ? `<div class="empty">No challenges yet. Finish a run and throw one down.</div>` : ''}<div class="tiny" style="margin:8px 18px">Challenges are verified runs with a rule. Beat the time and keep the rule to take the crown.${B.H && B.H.username ? ' Comments on the Reddit post are below the game.' : ''}</div>`;
      el.innerHTML = `<div class="top"><button class="ib" id="x">${I('back')}</button><div class="ttl">${VB.SUB}<small>${esc(B.author(c))} · ${B.ageText(c)}${base ? ' · remix' : ''}${B.H && c.mine ? (c.live ? ' · live for everyone' : ' · only in your game') : ''}</small></div><div class="sp"></div></div>
        <div class="scroll"><div class="hero"><canvas class="cv" id="pv"></canvas>${isDaily ? `<span class="chip">${I('sparkle')} Course of the Day</span>` : ''}
          <div class="over"><h1>${esc(c.title)}</h1><div class="by">by ${esc(B.author(c))}${base ? ` · remix of ${esc(base.title)}` : ''}</div>${B.kindOf(c) || !c.mine ? `<div class="kt">${B.kindOf(c) ? `<span>${B.kindOf(c).name}</span>` : ''}${st.plays >= 5 ? `<span class="tier ${B.tierOf(c).k}">${B.tierOf(c).name}</span>` : ''}</div>` : ''}</div></div>
          <div class="play-row"><div class="meta"><span><b>${num(st.plays)}</b> ${st.plays === 1 ? 'runner' : 'runners'}</span><span><b>${pct(st.rate)}</b> finish</span><span>gold <b>${fmt(c.builderT)}</b></span>${C.acorns.length ? `<span><b>${C.acorns.length}</b> ${C.acorns.length === 1 ? 'acorn' : 'acorns'}</span>` : ''}</div></div>${B.kindOf(c) ? `<div class="blurb"><b>${B.kindOf(c).name}.</b> ${B.kindOf(c).blurb}</div>` : ''}
          ${(() => { const fk = B.forkStats(c); return fk && fk.total ? `<div class="fork-split" style="margin:6px 14px 4px"><div class="fh"><span class="hi">↑ ${esc(fk.hiLabel)} ${fk.hiPct}%</span><span class="lo">↓ ${esc(fk.loLabel)} ${fk.loPct}%</span></div><div class="fork-bar"><i style="width:${fk.hiPct}%"></i></div></div>` : ''; })()}
          ${r && r.best ? `<div class="mine-line">${medal(r.medal)}<span>${c.mine ? 'Your builder time' : 'Your best'} <b>${fmt(r.best)}</b>${bd.mine ? ` · ${B.rankText(c)}` : ''}</span></div>` : ''}
          <div class="pad mt"><button class="btn" id="go">${I('play')} ${r && r.best ? 'Race again' : 'Play'}</button></div>
          ${c.relay ? relayBlock(c, r) : ''}
          <div class="seg mt">${[['board', 'Leaderboard'], ['signs', `Signs · ${signs.length}`], ['comments', B.H && B.H.username ? `Challenges · ${B.challenges(c).length}` : `Comments · ${st.comments}`]].map(([k, n]) => `<button data-pt="${k}" class="${postTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div style="margin-top:10px">${body}</div>
          <div style="padding:22px 18px 28px;text-align:center"><button class="link" id="rmx2">${I('remix')} Remix this course</button></div></div>`;
      hydrate(el);
      preview($('#pv', el), c);
      $('#x', el).onclick = () => { SFX.tap(); pop(); };
      $('#go', el).onclick = () => { SFX.tap(); startRun(c); };
      $('#rmx2', el).onclick = () => { SFX.tap(); root.VE.open(B.newDraft(c)); };
      el.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { SFX.tap(); postTab = b.dataset.pt; keepRender(); });
      el.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { SFX.pick(); B.voteSign(b.dataset.vote, 1, c); });
      el.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => { SFX.pick(); B.voteSeg(c, +b.dataset.si, b.dataset.sv); });
      el.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { SFX.tap(); const ch = B.challenges(c).find(x => x.id === b.dataset.ch); if (ch) root.VP.open(c, { mode: 'play', challenge: ch }); });
      el.querySelectorAll('[data-rival]').forEach(b => b.onclick = () => { SFX.tap(); toast(`${I('target')} Racing ${esc(b.dataset.rival)}'s ghost`, '', 1800); root.VP.open(c, { mode: 'play', rival: b.dataset.rival }); });
      const ex = $('#extend', el); if (ex) ex.onclick = () => { SFX.tap(); if (!(B.S.runs[c.id] && B.S.runs[c.id].best)) { toast(`${I('flag')} Clear part ${c.relay.part} first. Only finishers can pass the vine on`); return; } root.VE.open(B.extendRelay(c)); };
    }
    function keepRender() { const sc = $('.scroll', el), k = sc ? sc.scrollTop : 0; render(); const sc2 = $('.scroll', el); if (sc2) sc2.scrollTop = k; }
    push(el); render(); el._render = render;
    B.on(ev => { if (el.isConnected && (ev.kind === 'sim' && ev.id === c.id || ev.kind === 'me')) keepRender(); });
  }

  function relayBlock(c, r) {
    const chain = B.relayChain(c), kids = B.relayKids(c), sv = B.segVotes(c), menace = B.relayMenace(c), rb = B.S.relayBest && B.S.relayBest[c.id];
    const fa = B.fallsAll(c), tot = fa.reduce((a, f) => a + f.n, 0) || 1;
    const segRows = c.relay.segs.map((sg, i) => {
      const kills = fa.filter(f => f.x >= sg.x0 && (i === c.relay.segs.length - 1 || f.x < c.relay.segs[i + 1].x0)).reduce((a, f) => a + f.n, 0);
      const kp = Math.round(100 * kills / tot), v0 = sv[i] || { evil: 0, clean: 0, mine: null }, isM = menace && menace.seg === i;
      return `<div class="seg-row${isM ? ' menace' : ''}"><div class="who">Part ${i + 1} · u/${esc(sg.by)}<small>☠ ${kp}% of falls${isM ? ' · 😈 Menace' : ''}</small></div>
        <div class="seg-react"><button data-sv="evil" data-si="${i}" class="${v0.mine === 'evil' ? 'on' : ''}">😈 ${v0.evil}</button><button data-sv="clean" data-si="${i}" class="${v0.mine === 'clean' ? 'on' : ''}">👍 ${v0.clean}</button></div></div>`;
    }).join('');
    return `<div class="card" style="margin:14px 14px 0;padding:14px 16px"><div style="font-weight:800;font-size:14px">The Subreddit Vine · part ${c.relay.part}</div>
      <div class="tiny" style="margin-top:2px">${rb && !(r && r.best) ? `Your farthest: Part ${rb.seg + 1} (${rb.pct}%). ` : ''}Survive each redditor's segment. Clear the tip to bolt on Part ${c.relay.part + 1}.</div>
      <div class="seg-list">${segRows}</div>
      <div class="chain">${chain.map(x => `<button class="${x.id === c.id ? 'on' : ''}" data-open="${x.id === c.id ? '' : x.id}">${x.relay.part} · u/${esc(x.by)}</button>`).join('<span>›</span>')}${kids.map(x => `<span>›</span><button data-open="${x.id}">${x.relay.part} · u/${esc(x.by)}</button>`).join('')}</div>
      <button class="btn ${r && r.best ? '' : 'alt'} sm mt" id="extend" style="width:100%">${I('plus')} Add part ${c.relay.part + 1}${kids.length ? ` (${kids.length} already did)` : ''}</button></div>`;
  }

  // ---------- signs: plant a tip in the course ----------
  function signSheet(c, x) {
    let pick = null;
    const md = h(`<div class="modal"><div class="sheet"><h2>Leave a sign</h2><div class="muted mt2">It stands at ${Math.round(x / 100)}m, where you last fell. Upvoted signs show up in everyone's run.</div>
      <div class="chips">${B.SIGN_TEXT.map((t, i) => `<button data-i="${i}">${esc(t)}</button>`).join('')}</div>
      <div class="row mt"><button class="btn alt" id="cn">Cancel</button><button class="btn" id="ok" disabled>Plant it</button></div></div></div>`);
    (document.querySelector('.layer:last-of-type') || app).appendChild(md);
    md.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { SFX.pick(); md.querySelectorAll('[data-i]').forEach(q => q.classList.remove('on')); b.classList.add('on'); pick = B.SIGN_TEXT[+b.dataset.i]; $('#ok', md).disabled = false; });
    $('#cn', md).onclick = () => md.remove();
    md.onclick = e => { if (e.target === md) md.remove(); };
    $('#ok', md).onclick = () => { B.addSign(c, x, pick); SFX.place(); md.remove(); toast(`${I('flag')} Sign planted. If people upvote it, it stays in the course.`); };
  }

  // ---------- notifications ----------
  function openNotes() {
    const el = h('<div></div>');
    const ic = { play: 'people', finish: 'flag', rival: 'target', quit: 'skull', milestone: 'star', featured: 'crown', daily: 'sparkle', relay: 'remix' };
    const ago = ts => { const s = (Date.now() - ts) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + 'm ago' : Math.round(s / 3600) + 'h ago'; };
    el.innerHTML = `<div class="top"><button class="ib" id="x">${I('back')}</button><div class="ttl">Notifications</div></div><div class="scroll"><div class="card" style="margin:4px 14px 20px">${B.S.notes.length ? B.S.notes.map(n => `<button class="note ${n.read ? '' : 'unread'}" data-open="${n.courseId || ''}"><span class="ic ${n.kind}">${I(ic[n.kind] || 'bell')}</span><span class="tx">${esc(n.text)}<small>${ago(n.ts)}</small></span></button>`).join('') : '<div class="empty">Nothing yet. Post a course and redditors will start showing up here.</div>'}</div></div>`;
    push(el, () => B.readAll()); wireOpen(el); $('#x', el).onclick = () => pop();
  }

  // live events → toasts (the subreddit reacting to you)
  B.on(ev => {
    if (ev.kind === 'note') { SFX.ping(); const t = toast(`${I(ev.nkind === 'rival' ? 'target' : ev.nkind === 'featured' ? 'crown' : 'bell')} ${esc(ev.text)}`, ev.nkind === 'featured' ? 'lv' : '', 3600); if (ev.courseId) { t.style.cursor = 'pointer'; t.onclick = () => openCourse(B.byId(ev.courseId)); } }
    if (!stack.length || ev.kind === 'note') { const n = B.unread(), bn = $('#bell-n'); if (bn) bn.hidden = !n; }
  });
  B.on(ev => { if ((ev.kind === 'sim' || ev.kind === 'me') && !stack.length && tab !== 'today') refresh(); });

  // ---------- run flow ----------
  function startRun(c) { root.VP.open(c, { mode: 'play' }); }
  function xpToasts(out) {
    let d = 0; for (const [n, why] of out.xp || []) { setTimeout(() => { SFX.xp(); toast(`<b>+${n} XP</b> ${esc(why)}`, '', 2000); }, d); d += 380; }
    if (out.levelUp) setTimeout(() => { SFX.level(); const u = out.levelUp; toast(`${I('star')} Level ${u.l}${u.hats.length ? ' · new hat unlocked' : ''}`, 'lv', 3800); }, d + 200);
  }
  // first launch: a super-clean 10-second course that teaches ONLY Hold -> swing up -> Let go on gold.
  // Knots, mushroom curls, twigs and forks are taught with 1-line contextual hints the first time you actually meet them.
  const TUT = { id: 'tut', title: 'First Swing', by: 'vineswing', sky: 'dawn', len: 1760, items: [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 580, y: 230 }, { t: 'peg', x: 880, y: 220 }, { t: 'peg', x: 1180, y: 230 }, { t: 'peg', x: 1470, y: 210 }] };
  function tutorial() { root.VP.open(TUT, { mode: 'tutorial', onDone: () => { B.S.tut = true; B.save(); popAll(); tab = 'today'; refresh(); }, onClose: () => { B.S.tut = true; B.save(); } }); }

  root.VA = { get depth() { return stack.length; }, GHOSTS, $, h, esc, fmt, num, pct, I, medal, acornRow, MEDAL_NAME, SFX, push, pop, popAll, toast, busy, avatar, hydrate, refresh, openCourse, startRun, xpToasts, feedCard, listItem, wireOpen, preview, signSheet, tutorial, openYou, templateSheet, TEMPLATES };
  // the real redditors on today's course, for the feed card
  function inlineBoard(c, r) {
    if (!B.H) return '';
    const L = B.real(c).map(x => ({ n: x.n, h: x.h, t: x.t })); if (r && r.best) L.push({ n: B.S.me.name, h: B.S.me.hat, t: r.best, me: true });
    L.sort((a, b) => a.t - b.t); const mi = L.findIndex(x => x.me), top = L.slice(0, 3); if (mi > 2) top.push(L[mi]);
    if (!L.length) return `<div class="flb empty"><span class="realdot"></span> No redditor on the board yet. Be the first.</div>`;
    return `<div class="flb"><div class="fh"><span><span class="realdot"></span> Redditors on today's board</span><b>${num(L.length)}</b></div>${top.map(x => `<div class="fr${x.me ? ' me' : ''}"><span class="k">${L.indexOf(x) + 1}</span><canvas class="av" data-av="${x.h}"></canvas><span class="n">${x.me ? 'You' : 'u/' + esc(x.n)}</span><span class="tm">${fmt(x.t)}</span></div>`).join('')}</div>`;
  }
  // Reddit feed card (Devvit inline view): tap-only, so it's just the living preview and a Play button that opens the game
  if (root.VS_INLINE) {
    const c = B.daily(), st = B.stats(c), r = B.S.runs[c.id], fk = B.forkStats(c);
    const realCount = (B.H && B.H.realN && B.H.realN[c.id]) || 0;
    const subLine = B.HOSTED ? `by ${esc(B.author(c))}${realCount ? ` · ${realCount} ${realCount === 1 ? 'redditor' : 'redditors'}` : ''} · ${pct(st.rate)} finish` : `by ${esc(B.author(c))} · ${num(st.plays)} ${st.plays === 1 ? 'runner' : 'runners'} · ${pct(st.rate)} finish`;
    const el = h(`<div class="layer inline"><div class="hero" id="hero"><canvas class="cv" id="hero-cv"></canvas><span class="chip">Course of the Day</span>
        <div class="over"><div class="kick">Vineswing</div><h1>${esc(c.title)}</h1><div class="by">${subLine}</div>
        ${fk && fk.total ? `<div class="fork-pill">↑ <b>${fk.hiPct}%</b> ${esc(fk.hiLabel)} · ↓ <b>${fk.loPct}%</b> ${esc(fk.loLabel)}</div>` : ''}</div></div>
      ${inlineBoard(c, r)}
      <div class="pad"><button class="btn" id="b-play">${I('play')} ${r && r.best ? `Race again · best ${fmt(r.best)}` : 'Play'}</button><div class="tiny hint">Hold to grab a vine. Let go to fly.</div></div></div>`);
    app.appendChild(el); hydrate(el); preview($('#hero-cv', el), c);
    const go = ev => { try { root.VS_HOST && root.VS_HOST.expand ? root.VS_HOST.expand(ev) : location.reload(); } catch (e) { console.error(e); } };
    $('#b-play', el).onclick = go; $('#hero', el).onclick = go;
    return;
  }
  B.startSim();
  refresh();
  // first launch: straight into the tutorial. A plain cover hides the home screen until the run is up (play.js loads after this file)
  if (!B.S.tut && !/notut/.test(location.search) && !root.VS_INLINE) {
    const cover = h('<div class="boot-cover"></div>'); document.body.appendChild(cover);
    const go = () => { if (!root.VP) return setTimeout(go, 16); tutorial(); requestAnimationFrame(() => requestAnimationFrame(() => cover.remove())); };
    go();
  }
  // opened from a shared link: go straight to that course
  else setTimeout(() => { const sd = root.VS_HOST && root.VS_HOST.shareData, x = sd && sd.c && B.byId(sd.c); if (x && !stack.length) openCourse(x); }, 350);
})(this);
