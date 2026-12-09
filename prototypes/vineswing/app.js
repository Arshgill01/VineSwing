// Vineswing app shell: sound, icons, layers, tabs (Today / Courses / Build / You), course posts, notifications.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB, SOC = root.VSOC;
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
    let ac = null, sfxG = null, musG = null, musF = null, music = null, musicKind = null, muted = false, musicOff = false, loading = null;
    try { muted = localStorage.getItem('vs-muted') === '1'; musicOff = localStorage.getItem('vs-music') === '0'; } catch (e) { }
    const LADDER = [0, 2, 4, 7, 9]; // a major-pentatonic climb, never more than a sixth up (higher turns the pluck plasticky)
    const last = {};
    function b64(u) { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
    // iOS: audio may only start inside a real user gesture (touchend/click count, pointerdown may not).
    // On iOS 17+, native navigator.audioSession.type='playback' bypasses the hardware silent switch with ZERO <audio> tag
    // (avoiding a 10Hz AVFoundation <audio loop> inside WebKit GPUProcess that stalls Canvas2D frames to 40ms!).
    const IS_IOS_A = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    let tag = null, sessionSet = false;
    function silentWav() { const n = 80000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
      let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return 'data:audio/wav;base64,' + btoa(s); }
    function keepAlive() {
      if (!IS_IOS_A) return;
      try {
        if (navigator.audioSession) {
          if (!sessionSet || navigator.audioSession.type !== 'playback') { navigator.audioSession.type = 'playback'; sessionSet = true; }
          return;
        }
      } catch (e) { }
      try { if (!tag) { tag = document.createElement('audio'); tag.setAttribute('playsinline', ''); tag.setAttribute('x-webkit-airplay', 'deny'); tag.loop = true; tag.preload = 'auto'; tag.src = silentWav(); tag.volume = 0.01; }
        if (tag.paused) { const p = tag.play(); if (p && p.catch) p.catch(() => { }); } } catch (e) { }
    }
    // hosted build: clips are separate files listed in a manifest next to the page.
    // Respect mute/musicOff settings & defer run music / editor SFX until needed (saves 1.5-2.6 MB on mobile data!)
    const INLINE = Object.keys(A0).length > 0;
    let prefetch = null, manifestP = null;
    const fetchedClips = Object.create(null);
    const decoding = Object.create(null);
    const SKY_TRACK = { menu: 'music_menu', dawn: 'music_run', day: 'music_day', dusk: 'music_dusk', night: 'music_night', run: 'music_run' };
    const trackFor = kind => SKY_TRACK[kind] || 'music_run';
    function fetchManifest() {
      if (manifestP || INLINE) return manifestP;
      const base = root.VS_AUDIO_URL; if (!base || !root.fetch) return null;
      manifestP = fetch(base + 'manifest.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(M => {
        Object.assign(A0, M);
        return M;
      }).catch(() => { manifestP = null; return null; });
      return manifestP;
    }
    function fetchClip(k) {
      if (fetchedClips[k]) return fetchedClips[k];
      const base = root.VS_AUDIO_URL, m = A0[k];
      if (!base || !m || !m.file) return Promise.resolve(null);
      fetchedClips[k] = fetch(base + m.file).then(r => r.ok ? r.arrayBuffer() : null).catch(() => { delete fetchedClips[k]; return null; });
      return fetchedClips[k];
    }
    function ensureClip(k) {
      if (INLINE || buf[k] || decoding[k]) return;
      const mp = fetchManifest(); if (!mp) return;
      mp.then(M => { if (!M || !M[k] || buf[k] || decoding[k]) return; return fetchClip(k).then(ab => { if (!ab || !ac || buf[k] || decoding[k]) return; delete fetchedClips[k]; return decode(k, ab); }); }).catch(() => { });
    }
    function prefetchAll() {
      if (prefetch || INLINE) return prefetch;
      const mp = fetchManifest(); if (!mp) return null;
      prefetch = mp.then(M => {
        if (!M) return null;
        const ks = Object.keys(M).filter(k => M[k] && M[k].file);
        // Only prefetch gameplay SFX when unmuted (defer editor-only place/delete & 1.5MB music_run until needed!)
        const fx = muted ? [] : ks.filter(k => !k.startsWith('music') && k !== 'place' && k !== 'delete').map(k => [k, fetchClip(k)]);
        const mus = musicOff ? Promise.resolve([]) : Promise.all(fx.map(x => x[1])).then(() => ks.filter(k => k === 'music_menu').map(k => [k, fetchClip(k)]));
        return { fx, mus };
      }).catch(() => { prefetch = null; return null; });
      return prefetch;
    }
    // Defer audio prefetch past initial paint so SFX fetches never compete with cold load or first-frame layout
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(prefetchAll, 120));
    else setTimeout(prefetchAll, 120);
    function load() {
      if (INLINE) return Promise.all(Object.keys(A0).map(k => decode(k, b64(A0[k].data))));
      const P = prefetchAll(); if (!P) return Promise.resolve();
      const dec = ([k, p]) => p.then(ab => { if (!ab || buf[k] || decoding[k]) return; delete fetchedClips[k]; return decode(k, ab); });
      return P.then(x => x && Promise.all(x.fx.map(dec)).then(() => x.mus).then(m => Promise.all(m.map(dec)))).catch(() => { });
    }
    function decode(k, ab) {
      if (buf[k] || decoding[k] || !ac) return Promise.resolve();
      decoding[k] = true;
      return new Promise(res => {
        const done = b => { delete decoding[k]; if (b) { buf[k] = b; if (musicKind && k === trackFor(musicKind)) startMusic(musicKind, true); } res(); };
        try { const p = ac.decodeAudioData(ab, done, () => done(null)); if (p && p.catch) p.catch(() => done(null)); } catch (e) { done(null); }
      });
    }
    function unlock() {
      if (ac && ac.state === 'running' && (!IS_IOS_A || sessionSet)) return;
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
      musG = ac.createGain(); musG.gain.value = musicOff ? 0 : 1;
      try {
        musF = ac.createBiquadFilter(); musF.type = 'lowpass'; musF.frequency.value = 10500;
        musG.connect(musF); musF.connect(comp);
      } catch (e) { musG.connect(comp); }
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
      src.connect(g);
      // o.pan: place the sound where it happens on screen (subtle; mono devices just ignore it)
      if (o.pan && ac.createStereoPanner) { const pn = ac.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(pn); pn.connect(sfxG); } else g.connect(sfxG);
      const start = m.start || 0, dur = m.dur || Math.max(0.01, b.duration - start);
      // short fade-out at the end of trimmed clips so nothing clicks
      if (m.dur) { g.gain.setValueAtTime(g.gain.value, now + Math.max(0, dur / src.playbackRate.value - 0.04)); g.gain.linearRampToValueAtTime(0.0001, now + dur / src.playbackRate.value); }
      src.start(now + (o.delay || 0), start, dur);
    }
    function startMusic(kind, quiet) {
      musicKind = kind; if (!ok() || musicOff) return;
      const want = trackFor(kind);
      if (!buf[want] && !INLINE) { ensureClip(want); if (A0[want] || !manifestP) return; }
      const k = buf[want] ? want : (kind === 'menu' && buf.music_menu ? 'music_menu' : (buf.music_run ? 'music_run' : null));
      const b = k ? buf[k] : null; if (!b) return;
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
    // the music lowpass follows your flow; a Perfect briefly throws it open (a breath), a fall muffles it for a beat
    let flowBase = 7800;
    function filterTo(peak, back, hold) {
      if (!ok() || !musF) return; const t = ac.currentTime, f = musF.frequency;
      f.cancelScheduledValues(t); f.setValueAtTime(Math.max(200, f.value), t); f.exponentialRampToValueAtTime(peak, t + 0.05); f.setTargetAtTime(back, t + 0.05 + (hold || 0), 0.22);
    }
    const pump = amt => filterTo(Math.min(17000, flowBase * (amt || 1.45)), flowBase, 0.08);
    const lad = f => Math.pow(2, LADDER[Math.max(0, Math.min(4, (f || 1) - 1))] / 12);
    function stopMusic(fade) { if (!music || !ac) return; const mm = music; music = null; const t = ac.currentTime; mm.g.gain.cancelScheduledValues(t); mm.g.gain.setValueAtTime(Math.max(0.0001, mm.g.gain.value), t); mm.g.gain.exponentialRampToValueAtTime(0.0001, t + (fade || 0.8)); setTimeout(() => { try { mm.src.stop(); } catch (e) { } }, (fade || 0.8) * 1000 + 100); }
    const play = {
      tap: () => clip('tap', { gap: 0.05, vary: 0.04 }),
      pick: () => clip('tap', { rate: 1.15, gap: 0.05 }),
      place: () => clip('place', { vary: 0.06 }),
      del: () => clip('delete'),
      start: () => { },
      // a long vine grabs low and woody, a short one snaps bright
      hook: (len, pan) => clip('grab', { gap: 0.06, vary: 0.03, rate: len ? 1.12 - Math.min(1, Math.max(0, (len - 96) / 260)) * 0.22 : 1, pan }),
      release: sp => clip('release', { gap: 0.08, vary: 0.05, vol: 0.6 + 0.4 * (sp || 0) }),
      // climbs the pentatonic ladder with your flow; at full flow an octave-down copy gives it body
      perfect: (f, pan) => { const r = lad(f); clip('perfect', { rate: r, pan }); if (f >= 5) clip('perfect', { rate: r * 0.5, vol: 0.32, delay: 0.012 }); pump(); },
      whip: f => { clip('whip', { vary: 0.04 }); clip('perfect', { rate: Math.pow(2, LADDER[Math.max(0, Math.min(4, (f || 1) - 1))] / 12), vol: 0.8, delay: 0.05 }); },
      wrap: () => clip('whip', { rate: 0.85, vol: 0.5 }),
      bounce: () => clip('bounce', { vary: 0.05 }),
      superbounce: () => clip(buf.superbounce ? 'superbounce' : 'bounce', buf.superbounce ? {} : { rate: 1.25 }),
      boost: () => clip('boost'),
      // acorns picked up in a quick chain climb the same ladder
      acorn: (chain, pan) => clip('acorn', chain ? { rate: Math.pow(2, LADDER[Math.min(4, chain)] / 12), pan } : { vary: 0.03, pan }),
      skip: n => clip('release', { rate: 1.25 + 0.1 * Math.min(3, (n || 1) - 1), vol: 0.75, gap: 0.04 }),
      snap: () => clip('snap', { vary: 0.08 }),
      splat: () => clip('fall', { vary: 0.05 }),
      pass: () => clip('acorn', { rate: 1.5, vol: 0.35 }),
      overtake: () => { clip('acorn', { rate: 1.25, vol: 0.5 }); clip('acorn', { rate: 1.58, vol: 0.55, delay: 0.065 }); },
      sweet: () => clip('tap', { rate: 1.65, vol: 0.16, gap: 0.18 }),
      near: pan => clip('whip', { rate: 1.45, vol: 0.26, gap: 0.3, pan }),
      flowLost: () => clip('release', { rate: 0.72, vol: 0.5, gap: 0.3 }),
      muffle: () => filterTo(650, flowBase, 0.22),
      // Canopy Fever: a bright perfect up top, a ping, and a quick acorn sparkle
      fever: () => { clip('perfect', { rate: Math.pow(2, 9 / 12), vol: 0.55 }); clip('ping', { vol: 0.45, delay: 0.05 }); [0, 4, 9].forEach((st, i) => clip('acorn', { rate: Math.pow(2, st / 12), vol: 0.3, delay: 0.1 + i * 0.06 })); pump(1.9); },
      // crossing the line: the ribbon snaps, a gust, and an acorn arpeggio (the jingle follows on the card)
      cross: gold => { clip('snap', { rate: 1.18, vol: 0.9 }); clip('boost', { rate: 1.1, vol: 0.55 }); [0, 4, 7].forEach((st, i) => clip('acorn', { rate: Math.pow(2, st / 12) * (gold ? 1 : 0.94), vol: 0.42, delay: 0.09 + i * 0.075 })); pump(1.8); },
      shatter: depth => { clip('snap', { rate: 0.72, vol: 1.0 }); clip('boost', { rate: 1.12 + Math.min(3, depth || 1) * 0.08, vol: 0.92 }); clip('whip', { rate: 0.85, vol: 0.72, delay: 0.025 }); clip('acorn', { rate: Math.pow(2, LADDER[Math.min(4, depth || 1)] / 12), vol: 0.58, delay: 0.065 }); pump(1.95); },
      crack: () => { clip('snap', { rate: 0.92, vol: 0.85 }); clip('fall', { rate: 1.28, vol: 0.48, delay: 0.02 }); },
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
      setFlow(f) {
        try {
          if (!ok() || !musF) return;
          flowBase = 7800 + Math.max(0, Math.min(5, f || 0)) * 1400;
          musF.frequency.setTargetAtTime(flowBase, ac.currentTime, 0.18);
        } catch (e) { }
      },
      get muted() { return muted; }, get musicOff() { return musicOff; }, get levels() { return { sfx: sfxG ? sfxG.gain.value : null, music: musG ? musG.gain.value : null }; },
      toggle() { muted = !muted; try { localStorage.setItem('vs-muted', muted ? '1' : '0'); } catch (e) { } if (sfxG) sfxG.gain.value = muted ? 0 : 0.9; if (!muted && !INLINE) { prefetch = null; load(); } return muted; },
      toggleMusic() { musicOff = !musicOff; try { localStorage.setItem('vs-music', musicOff ? '0' : '1'); } catch (e) { } if (musG) { const t = ac.currentTime; musG.gain.cancelScheduledValues(t); musG.gain.value = musicOff ? 0 : 1; } if (!musicOff && musicKind && !music) startMusic(musicKind, true); return musicOff; },
      warmMusic(kind) { if (!musicOff) ensureClip(trackFor(kind)); },
      warmEditor() { ensureClip('place'); ensureClip('delete'); } };
    for (const k in play) api[k] = (...a) => { try { play[k](...a); } catch (e) { } };
    return api;
  })();
  // unlock on every kind of gesture: iOS only honours touchend/click, desktop is happy with pointerdown
  const gesture = () => { SFX.unlock(); if (!SFX._menuOn) { SFX._menuOn = true; setTimeout(() => { if (!document.querySelector('.run')) SFX.music('menu'); }, 400); } };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, gesture, { capture: true, passive: true }));

  // ---------- layers ----------
  const app = $('#app'); const stack = [];
  // Keep covered layers out of GPU compositing & background rAF while full-bleed runs/editors are on top
  let pvRaf = 0;
  function wakePreviews() {
    if (pvRaf || document.hidden || !previews.size) return;
    const topEl = stack.length ? stack[stack.length - 1].el : ($('#home') || app);
    if (topEl && (topEl.classList.contains('run') || topEl.classList.contains('ed'))) return;
    pvRaf = requestAnimationFrame(drawPreviews);
  }
  function syncLayers() {
    const top = stack.length ? stack[stack.length - 1].el : null;
    const isRun = !!(top && top.classList.contains('run'));
    const opaqueTop = !!(isRun || (top && top.classList.contains('ed')));
    app.classList.toggle('has-run', isRun);
    if (!isRun) app.classList.remove('has-fin');
    const home = $('#home');
    if (home) home.classList.toggle('covered', opaqueTop);
    for (let i = 0; i < stack.length; i++) {
      const cov = opaqueTop && i < stack.length - 1;
      stack[i].el.classList.toggle('covered', cov);
      if (stack[i].onCover) stack[i].onCover(cov);
    }
    if (opaqueTop && pvRaf) { cancelAnimationFrame(pvRaf); pvRaf = 0; }
    else if (!opaqueTop) wakePreviews();
  }
  function push(el, onClose, onCover) { el.classList.add('layer', 'slide'); app.appendChild(el); stack.push({ el, onClose, onCover }); syncLayers(); return el; }
  let queuedToast = null;
  function flushToast() { if (queuedToast && !document.querySelector('.modal') && !document.querySelector('.shade')) { const q = queuedToast; queuedToast = null; toast(q[0], q[1], q[2]); } }
  function pop() { const L = stack.pop(); if (!L) return; L.onClose && L.onClose(); syncLayers(); L.el.classList.add('out'); setTimeout(() => { L.el.remove(); flushToast(); }, 180); refresh(); }
  function popAll() { while (stack.length) { const L = stack.pop(); L.onClose && L.onClose(); L.el.remove(); } syncLayers(); refresh(); setTimeout(flushToast, 180); }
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
    box.innerHTML = '';
    const t = h(`<div class="toast ${cls || ''}">${html}</div>`); box.appendChild(t);
    setTimeout(() => { if (t.isConnected) { t.classList.add('out'); setTimeout(() => t.remove(), 260); } }, ms || 2600);
    return t;
  }
  function toastWhenClear(html, cls, ms) {
    if (document.querySelector('.modal')) { queuedToast = [html, cls, ms]; return; }
    toast(html, cls, ms);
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
    return `<div class="sec" style="margin-top:0">Redditors</div><div class="card lb" style="margin:0 14px">${L.length ? L.slice(0, 15).map((x, i) => `<div class="r real${x.me ? ' me' : ''}" ${x.me ? '' : `data-rival="${esc(x.n)}"`}><span class="k">${i + 1}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">${x.me ? 'You' : 'u/' + esc(x.n)}</span><span class="tm">${fmt(x.t)}</span></div>`).join('') : '<div class="empty">No real redditor has finished this one yet. Be first.</div>'}</div>`;
  }
  const IS_IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const HAT_NAMES = { none: 'None', sprig: 'Sprig', acorn: 'Acorn cap', daisy: 'Daisy', beanie: 'Beanie', bow: 'Bow', shroom: 'Toadstool', crown: 'Crown' };
  const hatName = k => HAT_NAMES[k] || String(k || 'Hat');
  // Thread Vines: tag sprites + state for R.world (shared by the hero preview and the run screen). Baked once per state.
  function vineDraw(list, night, scale, noTags) {
    const vi = B.vineInfo(), zones = (vi && vi.zones) || [], meta = new Map(), tags = new Map();
    const sc = scale || (IS_IOS ? 1.5 : Math.min(2, root.devicePixelRatio || 1));
    for (const q of list || []) {
      const cap = q.cap || V.VINE_CAP, left = Math.max(0, cap - (q.grabs || 0)), z = zones.find(zz => zz.z === q.z);
      const mm = { by: q.by, text: q.text, score: q.score || 0, gold: !!q.gold, left, cap, fell: z ? z.fell : 0, mine: q.by === B.S.me.name };
      meta.set(String(q.id), mm);
      if (!noTags && R.bakeVineTag) { const tg = R.bakeVineTag(mm, sc, night); if (tg) tags.set(String(q.id), tg); }
    }
    return { meta, tags, stubs: vi && Array.isArray(vi.stubs) && vi.stubs.length ? vi.stubs : null };
  }
  function preview(cv, c) {
    for (const p of previews) { if (!p.cv.isConnected) { p.ro && p.ro.disconnect(); previews.delete(p); } }
    const isDaily = !!(c && c.id === B.dailyId()), tvL = isDaily ? B.vinesFor(c) : [];
    const C = isDaily ? B.vcc(c) : B.cc(c); let crowd = [];
    try { crowd = B.crowd(c, 22); } catch (e) { console.error(e); }
    const lead = crowd.find(g => g.lead) || crowd[0] || null; crowd.forEach((g, i) => { g.delay = g === lead ? 0 : 0.08 + (i % 9) * 0.07; });
    let nem = null; try { nem = B.nemesis(c); } catch (e) { }
    const wallDpr = IS_IOS ? 1 : Math.min(2, root.devicePixelRatio || 1);
    const makeWall = () => {
      if (!(c && c.id === B.dailyId() && R.bakeWall)) return null;
      const dv0 = B.diveInfo(), sp0 = dv0 && dv0.spine && dv0.spine[0], sp1 = dv0 && dv0.spine && dv0.spine[1];
      return R.bakeWall({
        key: c.id + ':pv', sub: B.SUB, dateStr: sp0 ? sp0.dateStr : B.dayInfo().dateStr,
        nextDate: sp1 ? sp1.dateStr : B.dayInfo(B.curDay() - 1).dateStr,
        title: c.title, breaches: (dv0 && dv0.breaches) || 0, cracks: (dv0 && dv0.cracks) || 0, bedrock: false, owner: B.ownerOf(c),
      }, R.themeOf(c), wallDpr);
    };
    const wallTex = makeWall();
    // Start preview solidly mid-swing so the hedgehog is attached to a vine on frame 1
    let startPhase = 0;
    if (lead && lead.path) {
      for (let i = 15; (i + 3) * 3 + 2 < lead.path.length; i++) {
        if (lead.path[i * 3 + 2] >= 0 && lead.path[(i + 3) * 3 + 2] >= 0) { startPhase = (i + 1) / 30; break; }
      }
    }
    const P0 = { cv, ctx: IS_IOS ? cv.getContext('2d') : cv.getContext('2d', { alpha: false }), c, C, crowd, lead, nem, wallTex, th: R.themeOf(c), t0: performance.now() - startPhase * 1000, camX: 0, camY: null, w: 0, h: 0 };
    if (wallTex && document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready) {
      document.fonts.ready.then(() => { if (P0.cv.isConnected && !P0.cv.closest('.covered')) P0.wallTex = makeWall(); });
    }
    // hero: strands only (the soil title sits where tags would); tags show in-run and in Thread Vines
    if (isDaily && (tvL.length || ((B.vineInfo() || {}).stubs || []).length)) P0.tv = vineDraw(tvL, P0.th.night, wallDpr * 1.25, true);
    const measure = () => { const r = cv.getBoundingClientRect(); P0.w = r.width; P0.h = r.height; };
    measure();
    if (typeof ResizeObserver === 'function') { P0.ro = new ResizeObserver(measure); P0.ro.observe(cv); }
    previews.add(P0); wakePreviews(); return P0;
  }
  function drawPreviews(now) {
    pvRaf = 0;
    // Truly pause the preview rAF loop whenever a full-bleed run/editor is on top or the tab is hidden (only 1 active rAF!)
    const topEl = stack.length ? stack[stack.length - 1].el : ($('.layer.inline') || $('#home') || app);
    if (document.hidden || (topEl && (topEl.classList.contains('run') || topEl.classList.contains('ed')))) return;
    let drew = false;
    for (const P0 of previews) {
      if (!P0.cv.isConnected) { P0.ro && P0.ro.disconnect(); previews.delete(P0); continue; }
      if (topEl && !topEl.contains(P0.cv)) continue;
      drew = true;
      let w = P0.w, h0 = P0.h;
      if (!w || !h0) { const r = P0.cv.getBoundingClientRect(); w = P0.w = r.width; h0 = P0.h = r.height; }
      if (!w || !h0) continue;
      // Cap ultrawide stage canvas at ~1.55MP (identical to 1140px @ 2x) so wide monitors pay zero extra fill cost
      const rawDpr = Math.min(2, root.devicePixelRatio || 1);
      const dpr = w > 1140 ? Math.min(rawDpr, (1140 * 2) / w) : rawDpr;
      const pw = Math.round(w * dpr), ph = Math.round(h0 * dpr);
      if (P0.cv.width !== pw || P0.cv.height !== ph) { P0.cv.width = pw; P0.cv.height = ph; }
      const ctx = P0.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = P0.lead, dur = g ? g.path.length / 3 / 30 + 0.5 : 8;
      // Pause ~650ms at the end of each loop with the Paper Wall nameplate framed cleanly in view
      const t = ((now - P0.t0) / 1000) % (dur + 1.35), tt = Math.min(t, dur);
      const at = (q, tt0) => R.pathAt(q.path, tt0 - (q.delay || 0));
      const p = g ? at(g, tt) : { x: V.START.x, y: V.START.y, hk: -1 };
      const k = Math.min(h0 / 680, w / 560), vw = w / k, vh = h0 / k;
      const holdWall = P0.wallTex && t > dur - 0.15;
      const wantX = holdWall ? Math.max(-40, P0.C.len + 170 - vw * 0.78) : Math.max(-40, p.x - vw * 0.36);
      const wantY = Math.min(V.FLOOR + 42 - vh, p.y - vh * 0.44);
      if (t < 0.05 || P0.camY == null) { P0.camX = wantX; P0.camY = wantY; }
      P0.camX += (wantX - P0.camX) * 0.08; P0.camY += (wantY - P0.camY) * 0.06;
      const v = R.view2(w, h0, P0.camX, P0.camY, k);
      R.world(ctx, v, P0.c, P0.C, { t: now, simT: tt, theme: P0.th, falls: P0.falls, nemesis: null, wallTex: P0.wallTex, wallGlow: P0.wallTex && p.x > P0.C.len - 650 ? 0.65 : 0, tv: P0.tv || null, tvStubs: P0.tv ? P0.tv.stubs : null, noFork: true, hero: true });
      for (const q of P0.crowd) {
        if (q === g) continue; const a = at(q, tt);
        if (a.end) { if (!q.done && tt * 30 - q.path.length / 3 < 20) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#c8452f'; ctx.beginPath(); ctx.arc(v.X(a.x), v.Y(a.y), 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; } continue; }
        const qh = Array.isArray(q.hooks) ? q.hooks : P0.C.hooks; if (a.hk >= 0 && qh[a.hk]) { const hk = qh[a.hk]; R.vine(ctx, v, hk.x, V.hookPosY(hk, tt), a.x, a.y, 0.25, '#ffffff'); }
        R.hedgehog(ctx, v, a.x, a.y, a.x / V.R, 0.85, 0.5, { hat: q.hat, tint: P0.th.night ? '#cbb7a0' : null });
      }
      if (g) { const ph = Array.isArray(g.hooks) ? g.hooks : P0.C.hooks; if (p.hk >= 0 && ph[p.hk]) { const hk = ph[p.hk]; R.vine(ctx, v, hk.x, V.hookPosY(hk, tt), p.x, p.y, 1); } R.hedgehog(ctx, v, p.x, p.y, p.x / V.R, 1, 1, { hat: g.hat }); }
    }
    if (drew && previews.size) pvRaf = requestAnimationFrame(drawPreviews);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wakePreviews(); });

  // ---------- shared bits ----------
  // Exact countdown to 00:00 UTC (matches the server's daily course rotation)
  function untilMidnight() { const d = new Date(), next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1), s = Math.max(0, (next - d.getTime()) / 1000); const hr = Math.floor(s / 3600), mn = Math.floor(s % 3600 / 60); return hr ? (mn ? `${hr}h ${mn}m` : `${hr}h`) : `${mn}m`; }
  function skySwatch(cOrId) {
    const c0 = typeof cOrId === 'string' ? B.byId(cOrId) : cOrId;
    const th = R.themeOf(c0 || {});
    return `<span class="swatch" style="background:radial-gradient(circle at 35% 30%,${th.sky[0]},${th.sky[2]})"></span>`;
  }
  function listItem(c, extra, opts) {
    const st = B.stats(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId(), ti = B.tierOf(c);
    const kd = B.kindOf(c), showKd = !!(kd && !String(c.title || '').toLowerCase().includes(kd.name.toLowerCase()));
    const tag = isDaily ? `<span class="tag">Today</span>` : c.relay ? `<span class="tag relay">Part ${c.relay.part}</span>` : c.mine ? `<span class="tag mine">Yours</span>` : '';
    const auth = B.author(c), showAuth = auth && auth.toLowerCase() !== 'vineswing';
    const sub = extra ? extra : B.HOSTED
      ? [showKd ? `<b class="kd">${kd.name}</b>` : '', ti ? ti.name : '', st.plays ? `${st.plays} ${st.plays === 1 ? 'redditor' : 'redditors'}` : (showAuth ? esc(auth) : '')].filter(Boolean).join(' · ')
      : [showKd ? `<b class="kd">${kd.name}</b>` : '', showAuth ? esc(auth) : (ti ? ti.name : ''), `${pct(st.rate)} finish`].filter(Boolean).join(' · ');
    const endHtml = !(opts && opts.hideEndMedal) && r && r.best ? medal(r.medal) : '';
    return `<button class="li" data-open="${c.id}"><canvas class="th" data-strip="${c.id}"></canvas><div class="tx"><div class="t1"><span class="nm">${esc(c.title)}</span>${tag}</div>
      <div class="t2">${sub}</div></div>${endHtml ? `<div class="end">${endHtml}</div>` : ''}</button>`;
  }
  const feedCard = listItem;
  function wireOpen(el) { el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { if (!b.dataset.open) return; SFX.tap(); openCourse(B.byId(b.dataset.open)); }); }

  // Clean editorial Call-out row: 👑 on owner/#1 (only gold time on screen), zero pill soup, hover-only Race text link
  function calloutRow(e, pickId, rank, depth, throneId, ownerBy) {
    const isMe = e.by === B.S.me.name;
    const isKing = ownerBy ? e.by === ownerBy && (throneId ? e.id === throneId : rank === 1) : (throneId ? e.id === throneId : rank === 1);
    const whoRef = n => n === B.S.me.name ? 'you' : 'u/' + esc(n);
    const heldTxt = isKing && e.at ? SOC.held(e.at, Date.now()) : '';
    const rTxt = e.rule ? B.ruleText(e.rule) : '';
    const subBits = [
      e.rally >= 2 ? `Round ${e.rally}` : '',
      !isKing && e.beatUser ? `beat ${whoRef(e.beatUser)} by ${Number(e.beatBy || 0.01).toFixed(2)}s` : '',
      heldTxt ? `held ${heldTxt}` : '',
      rTxt ? `rule: ${esc(rTxt).toLowerCase()}` : '',
      e.score > 1 ? `▲${e.score}` : '',
    ].filter(Boolean).slice(0, 2).join(' · ');
    const dd = Math.min(3, depth || 0);
    const rkCell = isKing ? '👑' : dd ? `↳${rank || ''}` : String(rank || '');
    return `<button class="co-row${isKing ? ' king' : ''}${isMe ? ' me' : ''}${dd ? ` reply d${dd}` : ''}" data-co="${esc(e.id)}" data-coc="${esc(e.cid)}">
      <span class="rk">${rkCell}</span>
      <div class="tx"><div class="t1"><span class="nm">${isMe ? 'You' : 'u/' + esc(e.by)}</span></div>${subBits ? `<div class="t2">${subBits}</div>` : ''}</div>
      <span class="r-end"><span class="tm">${fmt(e.t)}</span>${isMe ? '<span class="go ghost-pad" aria-hidden="true">Race</span>' : '<span class="go">Race</span>'}</span>
    </button>`;
  }
  // Order thread entries as a true Reddit comment tree: roots sorted by best chain time,
  // with direct replies rendered directly underneath the parent they called out.
  function orderThreadTree(entries) {
    const byId = new Map(entries.map(e => [e.id, e]));
    const rankOf = new Map(entries.map((e, i) => [e.id, i + 1]));
    const kids = new Map();
    const roots = [];
    for (const e of entries) {
      if (e.parentId && byId.has(e.parentId)) {
        const k = kids.get(e.parentId) || []; k.push(e); kids.set(e.parentId, k);
      } else roots.push(e);
    }
    const r2 = t => Math.round(t * 100);
    // Fastest (r2, at) anywhere in a node's subtree so both roots and nested branches pull the 👑 king to the top
    const chainBest = (e, seen) => {
      seen = seen || new Set(); let best = { t: r2(e.t), at: e.at || 0 };
      if (seen.has(e.id)) return best; seen.add(e.id);
      for (const k of kids.get(e.id) || []) {
        const kb = chainBest(k, seen);
        if (kb.t < best.t || (kb.t === best.t && kb.at < best.at)) best = kb;
      }
      return best;
    };
    const cmpBest = (a, b) => { const ba = chainBest(a), bb = chainBest(b); return ba.t - bb.t || ba.at - bb.at; };
    roots.sort(cmpBest);
    const ordered = [], visited = new Set();
    const walk = (node, depth) => {
      if (visited.has(node.id)) return; visited.add(node.id);
      ordered.push({ e: node, rank: rankOf.get(node.id) || 0, depth });
      const ch = (kids.get(node.id) || []).slice().sort(cmpBest);
      for (const k of ch) walk(k, depth + 1);
    };
    for (const r of roots) walk(r, 0);
    for (const e of entries) if (!visited.has(e.id)) ordered.push({ e, rank: rankOf.get(e.id) || 0, depth: 0 });
    return ordered;
  }
  // The reply tree is built from ALL entries first, then cut to whole root groups (at most maxRoots) and at most `limit`
  // rows in tree order, so a reply always comes with (and after) the comment it answered: never an orphaned fast reply.
  function renderThreadCard(c, th, limit, maxRoots, flat) {
    const list = th.entries, picked = [], ow = B.ownerOf(c); let roots = 0;
    for (const x of orderThreadTree(list)) {
      if (x.depth === 0) { if (maxRoots && roots >= maxRoots) break; roots++; }
      if (picked.length >= limit) break;
      picked.push(x);
    }
    const rows = picked.map(x => calloutRow(x.e, th.pickId, x.rank, x.depth, th.throneId, ow && ow.by));
    const bench = list.length < 2 && c && c.builderT
      ? `<button class="co-row gold-bench" data-gold-bench="${esc(c.id)}">
          <span class="rk">·</span>
          <div class="tx"><div class="t1"><span class="nm">Official Gold</span></div><div class="t2">${list.length ? 'Builder ghost' : 'First finish opens the thread'}</div></div>
          <span class="r-end"><span class="tm">${fmt(c.builderT)}</span><span class="go">Race</span></span>
        </button>` : '';
    const inner = (!rows.length && !bench)
      ? `<div class="co-empty">No ghosts in today's thread yet. Finish to set the first mark.</div>`
      : `${rows.join('')}${bench}`;
    return flat ? `<div class="ledger-list">${inner}</div>` : `<div class="card thread-list" style="margin:0 16px"><div class="ledger-list" style="padding:0 10px">${inner}</div></div>`;
  }
  function folkLine(c, th) {
    const rv = SOC.rivalries(th.entries)[0];
    if (rv) return `<div class="folk"><span>u/${esc(rv.a)} vs u/${esc(rv.b)} · round ${rv.rally}</span></div>`;
    const nem = B.nemesis(c);
    if (nem) return `<div class="folk"><span>${esc(SOC.nemesisLine(nem))}</span></div>`;
    return '';
  }
  // One unfilled spotlight max (2px left rule): lost post > beaten ghost > quiet folklore
  function spotlight(c, th) {
    const lost = B.lostPosts()[0];
    if (lost) {
      return `<button class="spot lost" data-lost-day="${lost.day || ''}" data-lost-pid="${esc(lost.postId || '')}" data-lost-url="${esc(lost.url || '')}">
        <span class="tx">👑 u/${esc(lost.by)} took ${esc(lost.dateStr)}<small>${fmt(lost.t)} stands</small></span>
        <b>Take it back →</b>
      </button>`;
    }
    const tb = B.calledOut(c)[0];
    if (tb) {
      return `<button class="spot" data-take="${esc(tb.id)}">
        <span class="tx">u/${esc(tb.by)} beat your ${tb.myT != null ? fmt(tb.myT) : 'ghost'} by ${Number(tb.beatBy || 0.01).toFixed(2)}s</span>
        <b>Race →</b>
      </button>`;
    }
    return folkLine(c, th);
  }
  function wireTake(el, c) {
    el.querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
      const tb = B.calledOut(c).find(x => x.id === b.dataset.take); if (!tb) return;
      SFX.tap(); startRun(c, { callout: tb });
    });
    el.querySelectorAll('[data-lost-day]').forEach(b => b.onclick = () => {
      SFX.tap();
      const lDay = +b.dataset.lostDay;
      if (!lDay || lDay === B.curDay()) { startRun(c); return; }
      if ((b.dataset.lostPid || b.dataset.lostUrl) && B.openPost(b.dataset.lostPid, b.dataset.lostUrl)) return;
      toast("Couldn't open that post", '', 2200);
    });
  }
  function wireCallouts(el, courseFallback) {
    el.querySelectorAll('[data-co]').forEach(b => b.onclick = () => {
      const c = B.byId(b.dataset.coc) || courseFallback; if (!c) return;
      const e = B.thread(c).entries.find(x => x.id === b.dataset.co); if (!e) return;
      SFX.tap();
      if (e.by === B.S.me.name) { startRun(c); return; }
      startRun(c, { callout: e });
    });
    el.querySelectorAll('[data-gold-bench]').forEach(b => b.onclick = () => {
      const c = B.byId(b.dataset.goldBench) || courseFallback; if (!c) return;
      SFX.tap();
      startRun(c, { goldOnly: true });
    });
  }

  // ---------- Compact Interactive Thread Vines Ruler (Left Column) + Full Detail (Vines Ledger Tab) ----------
  let activeVineZ = -1;
  function pickDefaultVineZ(vi) {
    const hv = (vi && vi.vines) || [];
    if (!hv.length) return 0;
    const top = hv.slice().sort((a, b) => (b.score | 0) - (a.score | 0))[0];
    return top && top.z != null ? top.z : 0;
  }
  function myVineStatus(vi) {
    const mv = vi && vi.mine && vi.mine.vine;
    if (mv) {
      if (mv.hanging) return `Your vine hangs in stretch ${mv.z + 1}${mv.saves ? ` · saved ${num(mv.saves)}` : ''}`;
      if (mv.snapped) return `Your vine snapped after ${num(mv.grabs || 0)} grabs`;
      if (mv.withered) return 'Your vine withered · new vine tomorrow';
      return `Your vine is ${mv.ahead > 1 ? `#${mv.ahead}` : 'next'} in line for stretch ${mv.z + 1}`;
    }
    if (vi && vi.mine && vi.mine.left) return 'Your vine came down · new vine tomorrow';
    return '';
  }
  function vineRuler(c) {
    const vi = B.vineInfo(); if (!vi || !Array.isArray(vi.zones) || !vi.zones.length) return '';
    const hv = vi.vines || [], me = B.S.me.name;
    if (activeVineZ < 0 || activeVineZ >= vi.zones.length) activeVineZ = pickDefaultVineZ(vi);
    const curZ = vi.zones[activeVineZ] || vi.zones[0];
    const curV = hv.find(q => q.z === curZ.z) || null;
    const bars = vi.zones.map(Z => {
      const v = hv.find(q => q.z === Z.z);
      const cls = v ? (v.gold ? 'gold' : 'vine') : 'open';
      const on = Z.z === curZ.z;
      return `<button type="button" class="vr-seg ${cls}${on ? ' on' : ''}" data-vz="${Z.z}" aria-pressed="${on ? 'true' : 'false'}"><i></i><span>Stretch ${Z.z + 1}${v && v.gold ? ' · Gold' : ''}</span></button>`;
    }).join('');
    let quoteHtml = '', footL = '';
    if (curV) {
      const left = Math.max(0, (curV.cap || V.VINE_CAP) - (curV.grabs || 0));
      const who = curV.by === me ? 'Your vine' : `u/${esc(String(curV.by))}`;
      const state = left <= 5 ? `<span class="fray">fraying · ${left} left</span>` : `${left} left`;
      quoteHtml = `<div class="vr-quote">“${esc(curV.text || 'Rescue vine')}”</div>`;
      footL = `<span>${who} · ▲${Math.max(0, curV.score | 0)} · ${state}</span>`;
    } else {
      quoteHtml = `<div class="vr-quote open">${vi.open === false ? 'No vine hung on this stretch.' : 'Open. Fall here and your tip hangs first.'}</div>`;
      footL = `<span>${curZ.fell ? `${num(curZ.fell)} fell here` : 'Stretch ' + (curZ.z + 1)}</span>`;
    }
    const youTxt = myVineStatus(vi);
    return `<div class="vine-box" id="vine-box">
      <div class="trail-head"><span class="trail-cap">Thread Vines</span><span class="trail-meta">${hv.length} of ${vi.zones.length} hanging</span></div>
      <div class="vine-ruler">
        <div class="vr-bars">${bars}</div>
        ${quoteHtml}
        <div class="vr-foot">${footL}<button type="button" class="link" id="b-all-vines">All vines →</button></div>
        ${youTxt ? `<div class="vr-you">${esc(youTxt)}</div>` : ''}
      </div>
    </div>`;
  }
  function vinesLedger(c) {
    const vi = B.vineInfo(); if (!vi || !Array.isArray(vi.zones) || !vi.zones.length) return '<div class="co-empty">No vines on this course.</div>';
    const hv = vi.vines || [], me = B.S.me.name;
    const rows = vi.zones.map(Z => {
      const v = hv.find(q => q.z === Z.z);
      const fellTxt = Z.fell ? `${num(Z.fell)} fell` : '0 fell';
      if (v) {
        const left = Math.max(0, (v.cap || V.VINE_CAP) - (v.grabs || 0));
        const who = v.by === me ? 'Your vine' : `u/${esc(String(v.by))}`;
        const st = left <= 5 ? `<span class="fray">fraying · ${left} left</span>` : `${left} grabs left`;
        return `<div class="v-tab-row${v.gold ? ' gold' : ''}">
          <div class="v-tab-top"><span><span class="v-tab-badge">${Z.z + 1}</span> Stretch ${Z.z + 1}${v.gold ? ' · Gold' : ''}</span><span>${fellTxt}</span></div>
          ${v.text ? `<div class="v-tab-q">“${esc(v.text)}”</div>` : ''}
          <div class="v-tab-sub"><span>${who} · ▲${Math.max(0, v.score | 0)}</span><span>${st}</span></div>
        </div>`;
      }
      return `<div class="v-tab-row open">
        <div class="v-tab-top"><span><span class="v-tab-badge">${Z.z + 1}</span> Stretch ${Z.z + 1}</span><span>${fellTxt}</span></div>
        <div class="v-tab-q">${vi.open === false ? 'Closed.' : 'Open. Fall here and your tip hangs first.'}</div>
      </div>`;
    }).join('');
    const pure = vi.pure ? `<span style="color:var(--leaf-ink)">✦</span> ${num(vi.pure)} pure` : '';
    const youTxt = myVineStatus(vi);
    return `<div class="v-tab-list">${rows}</div>
      <div class="ledger-foot"><span>${esc(youTxt || (vi.open === false ? 'Frozen archive vines' : 'Fall, then hang your vine'))}</span>${pure ? `<span>${pure}</span>` : ''}</div>`;
  }

  // ---------- home: sky-lit top chrome on Today, solid bar on Courses/Build, bottom tabs on mobile ----------
  let tab = 'today', ledgerTab = 'thread';
  const NAV_ITEMS = [['today', 'Today'], ['courses', 'Courses'], ['build', 'Build']];
  function topBarInner(idPrefix) {
    const owCnt = (B.owned && B.owned().mine) || 0, sk = B.S.me.streak || 0;
    const stats = [
      owCnt ? `<span class="ns" title="${num(owCnt)} ${owCnt === 1 ? 'post' : 'posts'} owned" aria-label="${num(owCnt)} ${owCnt === 1 ? 'post' : 'posts'} owned">👑 ${num(owCnt)}</span>` : '',
      sk ? `<span class="ns" title="${sk}-day streak" aria-label="${sk}-day streak">🔥 ${sk}</span>` : '',
    ].filter(Boolean).join('');
    return `<div class="top">
      <div class="brand"><canvas class="brand-logo" data-logo="${idPrefix}"></canvas><span class="brand-t">Vineswing</span></div>
      <div class="sp"></div>
      <nav class="desk-nav" aria-label="Primary">${NAV_ITEMS.map(([k, n]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</nav>
      ${stats ? `<div class="nav-stats">${stats}</div>` : ''}
      <button class="ib av" data-you="1" aria-label="You"><canvas data-me-av="1"></canvas></button>
    </div>`;
  }
  const root0 = h(`<div class="layer" id="home" data-tab="today" data-sky="dawn">
    <div class="top-wrap" id="home-top"></div>
    <div class="scroll" id="view"></div>
    <nav id="tabs" aria-label="Primary">${NAV_ITEMS.map(([k, n]) => `<button data-tab="${k}">${I(k)}${n}</button>`).join('')}</nav>
  </div>`);
  if (!root.VS_INLINE) app.appendChild(root0);
  app.appendChild(h('<div id="toasts"></div>'));
  let feedKind = 'hot', postTab = 'thread', kindFilter = 'all';

  function wireNav(scope) {
    scope.querySelectorAll('[data-tab]').forEach(b => b.onclick = e => {
      e.stopPropagation(); SFX.tap(); tab = b.dataset.tab; $('#view').scrollTop = 0; refresh();
    });
    scope.querySelectorAll('[data-you]').forEach(b => b.onclick = e => {
      e.stopPropagation(); SFX.tap(); openYou();
    });
    scope.querySelectorAll('canvas[data-logo]').forEach(cv => avatar(cv, 'sprig', 26));
    scope.querySelectorAll('canvas[data-me-av]').forEach(cv => avatar(cv, B.S.me.hat, 30));
  }

  function refresh() {
    if (root.VS_INLINE || !root0.isConnected) return;
    const dc = B.daily();
    root0.dataset.tab = tab;
    root0.dataset.sky = (dc && dc.sky) || 'dawn';
    const topEl = $('#home-top', root0);
    if (topEl) topEl.innerHTML = topBarInner('bar');
    root0.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const view = $('#view'), keep = view.scrollTop;
    view.innerHTML = ({ today: viewToday, courses: viewCourses, build: viewBuild })[tab]();
    wireNav(root0);
    hydrate(view); wireOpen(view); (wire[tab] || (() => { }))(view);
    view.scrollTop = keep;
  }
  function renderBoardCard(c, limit) {
    const bd = B.board(c), r = B.S.runs[c.id], ow = B.ownerOf(c);
    const rows = bd.rows.slice(0, limit).map(x => {
      const isKing = (ow && ow.by === x.n) || x.rank === 1;
      return `<button type="button" class="r${x.sim && x.sim.real ? ' real' : ''}${isKing ? ' king' : ''}" data-rival="${esc(x.n)}"><span class="k">${isKing ? '👑' : x.rank}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">u/${esc(x.n)}</span><span class="tm">${fmt(x.t)}</span></button>`;
    });
    if (bd.mine) {
      const isKingMe = !!(ow && ow.mine) || bd.mine.rank === 1;
      const mr = `<div class="r me${isKingMe ? ' king' : ''}"><span class="k">${isKingMe ? '👑' : bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span><span class="tm">${fmt(bd.mine.t)}</span></div>`;
      const i = bd.rows.slice(0, limit).findIndex(x => x.t > bd.mine.t);
      if (i >= 0) { rows.splice(i, 0, mr); rows.length = Math.min(rows.length, limit + 1); }
      else rows.push(...(rows.length ? ['<div class="gap">···</div>'] : []), mr);
    }
    return { rows, bd };
  }
  function viewToday() {
    const c = B.daily(), st = B.stats(c), r = B.S.runs[c.id], me = B.S.me, di = B.dayInfo();
    const th = B.thread(c), dv = B.diveInfo(), ow = B.ownerOf(c);
    const vi = B.vineInfo(), hv = (vi && vi.vines) || [];
    const more = B.list('hot').filter(x => x.id !== c.id).slice(0, 3);
    const thTotal = th.total != null ? th.total : th.entries.length;
    const prevSp = dv.spine && dv.spine[1];
    const prevDate = prevSp ? prevSp.dateStr : B.dayInfo(B.curDay() - 1).dateStr;
    const isArch = !!(B.HOSTED && B.H && B.H.isArchive);

    // Owner byline directly on the soil horizon (replaces separate own-strip box)
    const def = ow ? (ow.defenses || 0) : 0;
    const defTxt = def ? ` · ${num(def)} held off` : '';
    const bylineHtml = ow
      ? `<div class="stage-by${ow.mine ? ' mine' : ''}">👑 ${ow.mine ? 'You own this post' : `u/${esc(ow.by)} owns this post`} <span class="dim">· ${fmt(ow.t)}${defTxt}</span></div>`
      : `<div class="stage-by"><span class="dim">Unclaimed · first finish takes this post</span></div>`;

    const kicker = isArch ? `${di.wd} · ${di.dateStr} · Archive` : `${di.wd} · ${di.dateStr} · ${untilMidnight()} left`;
    const ctaMain = isArch ? 'Play' : dv.cracks >= 2 ? `Break into ${prevDate}` : dv.myBest && dv.myBest.depth >= 1 ? 'Dive deeper' : 'Swing';
    const ctaSub = dv.myBest && dv.myBest.depth >= 1
      ? (dv.myBest.bedrock ? 'Best: Bedrock' : `Best: ${dv.myBest.depth} ${dv.myBest.depth === 1 ? 'post' : 'posts'} deep`)
      : (r && r.best ? `Best: ${fmt(r.best)}` : '');

    // Hairline 4-stop Dive Trail with 11px watercolor sky swatches (replaces duplicate Yesterday row!)
    const spineHtml = dv.spine && dv.spine.length ? `<div>
      <div class="trail-head"><span class="trail-cap">Dive Trail</span>${dv.breaches ? `<span class="trail-meta">${num(dv.breaches)} broke through</span>` : ''}</div>
      <div class="dive-spine">${dv.spine.map((sp, i) => {
        const done = dv.myBest && dv.myBest.depth >= i + 1;
        const reached = dv.myBest && dv.myBest.depth >= i && i > 0;
        const linked = !!(sp.postId || sp.url);
        const o = i === 0 ? ow : sp.owner;
        const mn = o && (i === 0 || o.mine ? !!o.mine : (!B.HOSTED || B.LOGGED_IN) && o.by === me.name);
        const ownerLine = o && o.by
          ? `<span class="ds-o${mn ? ' mine' : ''}"><span>👑</span><b>${mn ? 'You' : 'u/' + esc(o.by)}</b>${o.t ? `<span class="ds-tm">· ${fmt(o.t)}</span>` : ''}</span>`
          : `<span class="ds-o">${sp.bedrock ? 'Bedrock' : (linked ? 'Contest ↗' : 'Unclaimed')}</span>`;
        const dateCap = sp.bedrock ? `${esc(sp.dateStr)} · Bedrock` : esc(sp.dateStr);
        return `<button class="ds-node${i === 0 ? ' now' : ''}${sp.bedrock ? ' bed' : ''}${done || reached ? ' hit' : ''}" data-sp-idx="${i}" data-sp-cid="${esc(sp.id || '')}" ${linked ? `data-sp-pid="${esc(sp.postId || '')}" data-sp-url="${esc(sp.url || '')}"` : ''}>
          <span class="ds-d">${skySwatch(sp.id || c)}<span>${dateCap}</span></span>
          <span class="ds-t">${esc(sp.title)}</span>
          ${ownerLine}
        </button>`;
      }).join('')}</div>
    </div>` : '';

    const archiveBanner = isArch
      ? `<div class="blurb"><b>${di.dateStr} archive.</b>${dv.inBreaches ? ` ${num(dv.inBreaches)} broke through from the next day.` : ''}${B.H.todayTitle ? ` Today's course (${esc(B.H.todayTitle)}) is in the newest post.` : ''}</div>` : '';
    const offlineBanner = B.HOSTED && B.H && B.H.offline
      ? `<div class="blurb" style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span>Couldn't reach Reddit right now.</span><button class="link" id="b-reconn">Retry</button></div>` : '';

    return `<div class="today-wrap">
      <header class="stage" id="hero">
        <canvas class="cv" id="hero-cv"></canvas>
        <div class="stage-top">${topBarInner('stage')}</div>
        <div class="stage-soil">
          <div class="stage-soil-in">
            <div class="stage-tx">
              <div class="stage-kick">${esc(kicker)}</div>
              <h1 class="stage-h1">${esc(c.title)}</h1>
              ${bylineHtml}
            </div>
            <div class="stage-cta">
              <button class="cta-paper" id="b-daily-desk">${I('play')} ${esc(ctaMain)}</button>
              ${ctaSub ? `<div class="cta-cap">${esc(ctaSub)}</div>` : ''}
            </div>
          </div>
        </div>
      </header>
      <div class="play-dock-mob"><button class="btn" id="b-daily">${I('play')} ${esc(ctaMain)}${ctaSub ? `<span class="dock-sub">${esc(ctaSub)}</span>` : ''}</button></div>
      <div class="broadsheet">
        <section class="stage-col">
          ${archiveBanner}${offlineBanner}
          ${spineHtml}
          ${vineRuler(c)}
        </section>
        <aside class="ledger-col" id="ledger-col">
          ${renderLedgerInner(c)}
        </aside>
        <section class="more-col">
          <div class="trail-head"><span class="trail-cap">Community</span><button type="button" class="link" id="b-all">All courses →</button></div>
          <div class="list more-grid">${more.map(x => listItem(x)).join('')}</div>
        </section>
      </div>
    </div>`;
  }
  function renderLedgerInner(c) {
    const st = B.stats(c), me = B.S.me, th = B.thread(c), dv = B.diveInfo();
    const vi = B.vineInfo(), hv = (vi && vi.vines) || [];
    const thTotal = th.total != null ? th.total : th.entries.length;
    const diveLbRows = (dv.board || []).slice(0, 6).map((x, i) => `<div class="r real${x.n === me.name ? ' me' : ''}"><span class="k">${i + 1}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">${x.n === me.name ? 'You' : 'u/' + esc(x.n)}</span><span class="tm"><span class="dv-pill">${x.bedrock ? '🪨 Bedrock' : `D${x.depth}`}</span>${fmt(x.t)}</span></div>`);
    const arrRows = (dv.arrivals || []).slice(0, 5).map(x => `<div class="r real"><span class="k">↳</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">u/${esc(x.n)}</span><span class="tm"><span class="dv-pill">from ${esc(x.fromDate)}</span>${fmt(x.t)}</span></div>`);
    const lb = renderBoardCard(c, 6);
    const hasDives = diveLbRows.length > 0 || arrRows.length > 0;
    const hasVines = !!(vi && Array.isArray(vi.zones) && vi.zones.length);
    const ledgerTabs = [
      ['thread', `Thread${thTotal ? ' · ' + num(thTotal) : ''}`],
      ...(hasVines ? [['vines', `Vines${hv.length ? ' · ' + hv.length : ''}`]] : []),
      ['board', 'Board'],
      ...(hasDives ? [['dives', 'Dives']] : []),
    ];
    if (!ledgerTabs.some(x => x[0] === ledgerTab)) ledgerTab = 'thread';

    let ledgerBody = '';
    if (ledgerTab === 'thread') {
      const hasBench = th.entries.length < 2 && c && c.builderT;
      ledgerBody = `${renderThreadCard(c, th, 5, 4, true)}
        <div class="ledger-foot">
          ${thTotal > 0 ? `<button type="button" class="link" id="b-th-all">All ${num(thTotal)} ${thTotal === 1 ? 'ghost' : 'ghosts'} →</button>` : `<button type="button" class="link" id="b-play-anch">Run first →</button>`}
          ${hasBench ? '' : `<span>Gold ${fmt(c.builderT)}</span>`}
        </div>`;
    } else if (ledgerTab === 'vines') {
      ledgerBody = vinesLedger(c);
    } else if (ledgerTab === 'board') {
      ledgerBody = lb.rows.length
        ? `<div class="lb">${lb.rows.join('')}</div><div class="ledger-foot"><button type="button" class="link" id="b-lb">See all${st.finishes ? ` · ${num(st.finishes)}` : ''} →</button><span>Gold ${fmt(c.builderT)}</span></div>`
        : `<div class="co-empty">No finishes on today's board yet.</div>`;
    } else {
      ledgerBody = `${diveLbRows.length ? `<div class="lb">${diveLbRows.join('')}</div>` : ''}${arrRows.length ? `<div class="trail-head" style="margin-top:10px"><span class="trail-cap">Broke into this post</span></div><div class="lb">${arrRows.join('')}</div>` : ''}`;
    }
    return `${spotlight(c, th)}
      <div class="ledger-tabs" role="tablist">${ledgerTabs.map(([k, lbl]) => `<button type="button" role="tab" aria-selected="${ledgerTab === k ? 'true' : 'false'}" aria-controls="ledger-panel" tabindex="${ledgerTab === k ? '0' : '-1'}" data-lt="${k}" class="${ledgerTab === k ? 'on' : ''}">${lbl}</button>`).join('')}</div>
      <div id="ledger-panel" role="tabpanel">${ledgerBody}</div>`;
  }
  function viewCourses() {
    const segs = B.HOSTED ? [['hot', 'Featured'], ['real', 'Redditors'], ['relay', 'Relay'], ['new', 'New']] : [['hot', 'Featured'], ['relay', 'Relay'], ['new', 'New'], ['top', 'Top']];
    if (!segs.some(x => x[0] === feedKind)) feedKind = segs[0][0];
    const L = B.list(feedKind).filter(c => feedKind === 'relay' || kindFilter === 'all' || c.kind === kindFilter);
    const kinds = root.VK ? Object.entries(root.VK.KINDS) : [];
    const empty = feedKind === 'real' && !L.length ? `<div class="empty" style="margin:24px">No redditor has posted a course yet.<br>Build one and clear it to publish it here.</div><div class="pad"><button class="btn outline" id="b-mk2">${I('build')} Build a course</button></div>` : '';
    const kchips = feedKind !== 'relay' && kinds.length ? `<div class="kchips">${[['all', { name: 'All types' }], ...kinds].map(([k, o]) => `<button data-kf="${k}" class="${kindFilter === k ? 'on' : ''}">${o.name}</button>`).join('')}</div>` : '';
    const relayNote = feedKind === 'relay' ? `<div class="blurb"><b>Pass the Vine.</b> Clear the newest part to bolt your own segment onto the end.</div>` : '';
    return `<div class="inner-col"><div class="seg">${segs.map(([k, n]) => `<button data-k="${k}" class="${feedKind === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${relayNote}${kchips}<div class="list">${L.map(c => listItem(c)).join('')}</div>${empty}${!L.length && !empty ? '<div class="empty" style="margin:24px">Nothing of this type here yet.</div>' : ''}<div style="height:24px"></div></div>`;
  }
  function viewBuild() {
    const D0 = B.S.drafts, mine = B.S.mine;
    return `<div class="inner-col"><div class="card" style="margin:14px 16px 0"><div class="steps">
        <div><i>1</i>Place pods, knots, mushrooms and brambles</div><div><i>2</i>Clear it yourself to set Gold</div><div><i>3</i>Post it so redditors in ${VB.SUB} can race your ghost</div></div>
        <div style="padding:0 16px 16px"><button class="btn" id="b-new">${I('plus')} New course</button></div></div>
      ${D0.length ? `<div class="sec">Drafts</div><div class="card" style="margin:0 16px">${D0.map(d => `<button class="tile" data-ed="${d.id}"><div class="ic">${I('edit')}</div><div class="tx"><b>${esc(d.title || 'Untitled draft')}</b><span>${d.items.length} pieces · ${d.cleared ? 'cleared in ' + fmt(d.cleared.t) + ', ready to post' : 'not cleared yet'}${d.remixOf ? ' · remix' : ''}</span></div>${I('next')}</button>`).join('')}</div>` : ''}
      <div class="sec">Your courses</div>
      ${mine.length ? `<div class="list">${mine.map(c => listItem(c)).join('')}</div>` : '<div class="empty">Nothing posted yet. Your first course is one clear away.</div>'}
      <div style="height:24px"></div></div>`;
  }
  function wireVineBox(v, c) {
    const vb = $('#vine-box', v); if (!vb) return;
    const allVines = $('#b-all-vines', vb);
    if (allVines) allVines.onclick = () => {
      SFX.tap(); ledgerTab = 'vines'; patchLedger(v, c);
      if ((root.innerWidth || 0) < 1040) { const lc = $('#ledger-col', v); lc && lc.scrollIntoView && lc.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    vb.querySelectorAll('[data-vz]').forEach(b => b.onclick = () => {
      SFX.tap(); activeVineZ = +b.dataset.vz;
      const html = vineRuler(c);
      if (html) {
        vb.outerHTML = html; wireVineBox(v, c);
        const nxt = $(`#vine-box [data-vz="${activeVineZ}"]`, v); if (nxt) nxt.focus();
      }
    });
  }
  function wireLedger(v, c) {
    const lc = $('#ledger-col', v); if (!lc) return;
    const anch = $('#b-play-anch', lc); if (anch) anch.onclick = () => { SFX.tap(); startRun(c); };
    const thAll = $('#b-th-all', lc); if (thAll) thAll.onclick = () => { SFX.tap(); openCourse(c, { focus: 'thread' }); };
    const lbBtn = $('#b-lb', lc); if (lbBtn) lbBtn.onclick = () => { SFX.tap(); openCourse(c, { focus: 'board' }); };
    const tabBtns = [...lc.querySelectorAll('[data-lt]')];
    tabBtns.forEach((b, idx) => {
      b.onclick = () => { SFX.tap(); ledgerTab = b.dataset.lt; patchLedger(v, c, ledgerTab); };
      b.onkeydown = e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const nxt = tabBtns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length];
        if (nxt) { SFX.tap(); ledgerTab = nxt.dataset.lt; patchLedger(v, c, ledgerTab); }
      };
    });
    wireCallouts(lc, c); wireTake(lc, c);
    lc.querySelectorAll('[data-rival]').forEach(b => b.onclick = () => { SFX.tap(); toast(`${I('target')} Racing u/${esc(b.dataset.rival)}'s ghost`, '', 1800); startRun(c, { rival: b.dataset.rival }); });
  }
  function patchLedger(v, c, focusKey) {
    const lc = $('#ledger-col', v); if (!lc) return;
    lc.innerHTML = renderLedgerInner(c);
    hydrate(lc); wireLedger(v, c);
    if (focusKey) { const fb = $(`[data-lt="${focusKey}"]`, lc); if (fb) fb.focus(); }
  }
  const wire = {
    today(v) {
      const c = B.daily();
      const hc = $('#hero-cv', v); if (hc) preview(hc, c);
      const stTop = $('.stage-top .top', v); if (stTop) stTop.onclick = e => e.stopPropagation();
      $('#hero', v).onclick = e => { if (e.target && e.target.closest && e.target.closest('.stage-top')) return; SFX.tap(); startRun(c); };
      const bd = $('#b-daily', v); if (bd) bd.onclick = () => { SFX.tap(); startRun(c); };
      const bdd = $('#b-daily-desk', v); if (bdd) bdd.onclick = e => { e.stopPropagation(); SFX.tap(); startRun(c); };
      wireVineBox(v, c); wireLedger(v, c);
      v.querySelectorAll('[data-sp-idx]').forEach(b => b.onclick = () => {
        SFX.tap();
        const pid = b.dataset.spPid, url = b.dataset.spUrl, idx = +b.dataset.spIdx;
        if ((pid || url) && idx > 0 && B.openPost(pid, url)) return;
        const spC = idx > 0 && b.dataset.spCid ? B.byId(b.dataset.spCid) : null;
        if (spC) openCourse(spC); else startRun(c);
      });
      const rc = $('#b-reconn', v); if (rc) rc.onclick = () => location.reload();
      $('#b-all', v).onclick = () => { tab = 'courses'; refresh(); };
    },
    courses(v) { v.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { SFX.tap(); feedKind = b.dataset.k; refresh(); $('#view').scrollTop = 0; }); v.querySelectorAll('[data-kf]').forEach(b => b.onclick = () => { SFX.tap(); kindFilter = b.dataset.kf; refresh(); }); const mk = $('#b-mk2', v); if (mk) mk.onclick = () => { SFX.tap(); templateSheet(); }; },
    build(v) {
      $('#b-new', v).onclick = () => { SFX.tap(); templateSheet(); };
      v.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { SFX.tap(); openEditor(B.S.drafts.find(d => d.id === b.dataset.ed)); });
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
    md.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { SFX.tap(); md.remove(); openEditor(B.newDraft(null, TEMPLATES[+b.dataset.tp])); });
    $('#cn', md).onclick = () => md.remove(); md.onclick = e => { if (e.target === md) md.remove(); };
  }

  // ---------- you (profile) ----------
  function openYou() {
    const el = h('<div></div>');
    function ownTally() {
      if (B.HOSTED && !B.LOGGED_IN) return '';
      const o = B.owned(), lost = B.lostPosts(), dl = d => esc(B.dayInfo(d).dateStr);
      const chips = (o.days || []).slice(0, 8).map(d => `<span class="ot-chip">👑 ${dl(d)}</span>`).join('') + lost.map(e => `<span class="ot-chip lost">⚔ ${esc(e.dateStr)} · u/${esc(e.by)}</span>`).join('');
      return `<div class="own-tally"><div class="ot-k">👑 You own <b>${num(o.mine || 0)}</b> ${o.mine === 1 ? 'post' : 'posts'} on ${esc(VB.SUB)}</div>
        <small>${o.mine ? 'Each one is yours until someone runs its course faster. Old posts stay up for grabs.' : 'Be the fastest on any day\'s course and that post is yours. Old posts stay up for grabs.'}</small>
        ${chips ? `<div class="ot-chips">${chips}</div>` : ''}</div>`;
    }
    function render() {
      const me = B.S.me, li = B.levelInfo(), runs = Object.values(B.S.runs).filter(r => !r.builder);
      const golds = runs.filter(r => r.medal === 3).length, fin = runs.filter(r => r.best).length, ac = runs.reduce((a, r) => a + (r.acorns || 0), 0);
      const hatReq = hh => hh === 'none' ? 'Bare' : hh === 'crown' ? 'Featured' : 'Lv ' + B.HAT_AT[hh];
      const flairRow = B.HOSTED && B.LOGGED_IN
        ? `<button class="sw" id="b-flair"><span>Subreddit flair<small>Show your Vineswing golds &amp; streak on ${VB.SUB}</small></span><i class="tg ${B.H && B.H.flairOptIn ? 'on' : ''}"></i></button>` : '';
      const offlineBox = B.HOSTED
        ? `${!B.LOGGED_IN ? `<div class="blurb" style="margin-top:16px">Log in on Reddit to save runs, build courses, and post thread ghosts.</div>` : ''}<div class="pad" style="margin:22px 0 28px"><button class="btn alt sm" id="b-tut" style="width:100%">Replay tutorial</button></div>`
        : `<div class="proto"><p><b>Local preview.</b> Offline mode uses simulated runners and local thread ghosts so you can test every screen. On Reddit, every time, ghost, and thread comment is a verified run.</p>
            <button class="btn sm" id="b-day" style="width:100%">${I('next')} Preview next UTC day</button><div class="row mt2"><button class="btn alt sm" id="b-tut">Replay tutorial</button><button class="btn red sm" id="b-reset">Reset</button></div></div>`;
      el.innerHTML = `<div class="top-wrap"><div class="top"><button class="ib" id="x" aria-label="Back">${I('back')}</button><div class="ttl">${B.HOSTED && !B.LOGGED_IN ? 'Guest' : 'u/' + esc(me.name)}<small>${me.streak ? `🔥 ${me.streak}d streak · ` : ''}${golds} gold</small></div><div class="sp"></div></div></div>
        <div class="scroll"><div class="inner-col"><div style="display:flex;justify-content:center;margin-top:14px"><canvas data-av="${me.hat}" data-s="96" style="width:96px;height:96px"></canvas></div>
        <div class="grid mt"><div class="st"><b>${fin}</b><span>finished</span></div><div class="st"><b>${golds}</b><span>gold</span></div><div class="st"><b>${ac}</b><span>acorns</span></div><div class="st"><b>${me.bestStreak}</b><span>best streak</span></div></div>
        ${ownTally()}
        <div class="sec">Hats <small>shown on your ghost</small></div>
        <div class="hats">${['none', 'sprig', 'acorn', 'daisy', 'beanie', 'bow', 'shroom', 'crown'].map(hh => { const own = me.hats.includes(hh); return `<button data-hat="${hh}" class="${me.hat === hh ? 'on' : ''} ${own ? '' : 'lock'}"><canvas data-av="${hh}" data-s="52"></canvas>${own ? HAT_NAMES[hh] : hatReq(hh)}</button>`; }).join('')}</div>
        <div class="sec">Sound</div>
        <div class="card set" style="margin:0 16px"><button class="sw" id="b-mute"><span>Sound effects</span><i class="tg ${SFX.muted ? '' : 'on'}"></i></button><button class="sw" id="b-mus"><span>Music</span><i class="tg ${SFX.musicOff ? '' : 'on'}"></i></button></div>
        <div class="sec">Racing</div>
        <div class="card set" style="margin:0 16px"><button class="sw" id="b-gh"><span>Rival ghost<small>${GHOSTS.pref == null && GHOSTS.learning ? 'Off until your first finish' : 'Draw one rival ghost while running'}</small></span><i class="tg ${GHOSTS.on ? 'on' : ''}"></i></button>${flairRow}</div>
        ${offlineBox}</div></div>`;
      hydrate(el);
      $('#x', el).onclick = () => { SFX.tap(); pop(); };
      $('#b-mute', el).onclick = () => { SFX.toggle(); render(); };
      $('#b-mus', el).onclick = () => { SFX.toggleMusic(); render(); };
      $('#b-gh', el).onclick = () => { SFX.tap(); GHOSTS.set(!GHOSTS.on); render(); };
      const bFlair = $('#b-flair', el);
      if (bFlair) bFlair.onclick = () => { SFX.tap(); const want = !(B.H && B.H.flairOptIn); B.setFlairOptIn(want, r2 => { if (r2 && r2.ok) render(); else toast('Could not update flair', '', 2200); }); };
      el.querySelectorAll('[data-hat]').forEach(b => b.onclick = () => { if (!B.S.me.hats.includes(b.dataset.hat)) { toast(`${I('lock')} ${b.textContent.trim()} to unlock`); return; } SFX.pick(); B.setHat(b.dataset.hat); render(); });
      $('#b-tut', el).onclick = () => { SFX.tap(); tutorial(); };
      const bDay = $('#b-day', el);
      if (bDay) bDay.onclick = () => { B.nextDay(); popAll(); tab = 'today'; refresh(); toast(`${I('sparkle')} ${B.dayInfo().dateStr}: “${esc(B.daily().title)}”`, '', 2600); };
      const bReset = $('#b-reset', el);
      if (bReset) bReset.onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to wipe everything'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Reset'; } }, 3000); return; } B.reset(); popAll(); tab = 'today'; refresh(); };
      void li;
    }
    push(el); render();
  }

  // ---------- course page ----------
  function openCourse(c, o) {
    if (!c) return; o = o || {}; if (o.focus) postTab = o.focus;
    B.ensureCourse(c);
    const el = h('<div></div>');
    function render() {
      const st = B.stats(c), bd = B.board(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId(), C = B.cc(c), base = c.remixOf ? B.byId(c.remixOf) : null;
      const th = B.thread(c), ti = B.tierOf(c);
      const rows = bd.rows.slice(0, 12).map(x => `<button type="button" class="r${x.sim && x.sim.real ? ' real' : ''}${x.rank === 1 ? ' king' : ''}" data-rival="${esc(x.n)}"><span class="k">${x.rank === 1 ? '👑' : x.rank}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">u/${esc(x.n)}</span><span class="tm">${fmt(x.t)}</span></button>`);
      if (bd.mine) { const mr = `<div class="r me"><span class="k">${bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span><span class="tm">${fmt(bd.mine.t)}</span></div>`; const i = bd.rows.slice(0, 12).findIndex(x => x.t > bd.mine.t); if (i >= 0) { rows.splice(i, 0, mr); rows.length = Math.min(rows.length, 13); } else rows.push(...(rows.length ? ['<div class="gap">···</div>'] : []), mr); }
      const boardHtml = `<div class="card lb" style="margin:0 16px;padding:0 10px">${rows.join('') || '<div class="empty">No redditor has finished yet. Be first.</div>'}</div><div class="tiny" style="margin:8px 18px">Tap anyone to race their ghost.</div>`;
      const threadHtml = `${folkLine(c, th)}${renderThreadCard(c, th, 20)}<div class="tiny" style="margin:8px 18px">Tap a ghost to race it. Beat their time to reply in the thread.</div>`;
      const body = isDaily && postTab === 'thread' ? threadHtml : boardHtml;
      const meta = B.HOSTED
        ? `${st.plays ? `<span><b>${num(st.plays)}</b> ${st.plays === 1 ? 'redditor' : 'redditors'}</span>` : ''}<span>Gold <b>${fmt(c.builderT)}</b></span>${C.acorns.length ? `<span><b>${C.acorns.length}</b> ${C.acorns.length === 1 ? 'acorn' : 'acorns'}</span>` : ''}`
        : `<span><b>${num(st.plays)}</b> runners</span><span><b>${pct(st.rate)}</b> finish</span><span>Gold <b>${fmt(c.builderT)}</b></span>${C.acorns.length ? `<span><b>${C.acorns.length}</b> ${C.acorns.length === 1 ? 'acorn' : 'acorns'}</span>` : ''}`;
      el.innerHTML = `<div class="top-wrap"><div class="top"><button class="ib" id="x" aria-label="Back">${I('back')}</button><div class="ttl">${esc(c.title)}<small>${esc(B.author(c))} · ${B.ageText(c)}${base ? ' · remix' : ''}</small></div><div class="sp"></div></div></div>
        <div class="scroll"><div class="inner-col"><div style="padding:14px 16px 0"><div class="hero" id="c-hero"><canvas class="cv" id="pv"></canvas>
          <div class="over"><div><h1>${esc(c.title)}</h1><div class="by">by ${esc(B.author(c))}${base ? ` · remix of ${esc(base.title)}` : ''}</div>${B.kindOf(c) || ti ? `<div class="kt">${B.kindOf(c) ? `<span>${B.kindOf(c).name}</span>` : ''}${ti ? `<span class="tier ${ti.k}">${ti.name}</span>` : ''}</div>` : ''}</div>
          <div class="stage-cta"><button class="cta-paper" id="go-desk">${I('play')} ${r && r.best ? 'Race again' : 'Play'}</button></div></div></div></div>
          <div class="play-dock-mob"><button class="btn" id="go">${I('play')} ${r && r.best ? 'Race again' : 'Play'}</button></div>
          <div class="pad"><div class="stat-bar"><div class="meta">${meta}</div>${r && r.best ? `<span class="mine-tag">${medal(r.medal)} ${fmt(r.best)}${B.rankText(c) ? ` · ${B.rankText(c)}` : ''}</span>` : ''}</div></div>
          ${B.kindOf(c) ? `<div class="blurb"><b>${B.kindOf(c).name}.</b> ${B.kindOf(c).blurb}</div>` : ''}
          ${c.relay ? relayBlock(c, r) : ''}
          ${isDaily ? `<div class="seg mt">${[['thread', `Thread · ${th.total != null ? th.total : th.entries.length}`], ['board', `Board · ${st.finishes}`]].map(([k, n]) => `<button data-pt="${k}" class="${postTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : `<div class="sec">Leaderboard</div>`}
          <div style="margin-top:8px">${body}</div>
          <div style="padding:20px 18px 28px;text-align:center;display:flex;justify-content:center;gap:18px"><button class="link" id="rmx2">${I('remix')} Remix this course</button>${c.hosted && !c.mine ? `<button class="link" id="rep2" style="color:var(--ink-3)">${I('flag')} Report</button>` : ''}</div></div></div>`;
      hydrate(el);
      preview($('#pv', el), c);
      $('#x', el).onclick = () => { SFX.tap(); pop(); };
      $('#go', el).onclick = () => { SFX.tap(); startRun(c); };
      const gd = $('#go-desk', el); if (gd) gd.onclick = e => { e.stopPropagation(); SFX.tap(); startRun(c); };
      $('#c-hero', el).onclick = () => { SFX.tap(); startRun(c); };
      $('#rmx2', el).onclick = () => { SFX.tap(); openEditor(B.newDraft(c)); };
      const repBtn = $('#rep2', el);
      if (repBtn) repBtn.onclick = () => {
        SFX.tap();
        const md = h(`<div class="modal"><div class="sheet"><h2>Report course</h2><div class="muted mt2">Why should moderators review “${esc(c.title)}”?</div>
          <div class="sh-btns mt">${SOC.REPORT_REASONS.map(rs => `<button class="btn alt" data-rr="${esc(rs)}">${esc(rs)}</button>`).join('')}
          <button class="btn alt" id="rcn" style="opacity:.7">Cancel</button></div></div></div>`);
        app.appendChild(md);
        md.querySelectorAll('[data-rr]').forEach(b => b.onclick = () => {
          SFX.tap(); md.remove();
          B.reportUgc(c, b.dataset.rr, r2 => toast(r2 && r2.ok ? 'Report sent to moderators' : esc((r2 && r2.error) || 'Could not send report'), '', 2400));
        });
        $('#rcn', md).onclick = () => md.remove(); md.onclick = e => { if (e.target === md) md.remove(); };
      };
      el.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { SFX.tap(); postTab = b.dataset.pt; keepRender(); });
      wireCallouts(el, c);
      el.querySelectorAll('[data-rival]').forEach(b => b.onclick = () => { SFX.tap(); toast(`${I('target')} Racing u/${esc(b.dataset.rival)}'s ghost`, '', 1800); startRun(c, { rival: b.dataset.rival }); });
      const ex = $('#extend', el); if (ex) ex.onclick = () => { SFX.tap(); if (!(B.S.runs[c.id] && B.S.runs[c.id].best)) { toast(`${I('flag')} Clear part ${c.relay.part} first to add the next segment`); return; } const dr = B.extendRelay(c); if (dr) openEditor(dr); else toast('This relay has reached its max length'); };
    }
    let dirty = false;
    function keepRender() { const sc = $('.scroll', el), k = sc ? sc.scrollTop : 0; render(); const sc2 = $('.scroll', el); if (sc2) sc2.scrollTop = k; }
    const offCourse = B.on(ev => {
      if (!el.isConnected) return;
      if ((ev.kind === 'sim' && ev.id === c.id) || ev.kind === 'me') {
        if (el.classList.contains('covered')) dirty = true;
        else keepRender();
      }
    });
    push(el, () => offCourse(), cov => { if (!cov && dirty) { dirty = false; keepRender(); } });
    render(); el._render = render;
  }

  function relayBlock(c, r) {
    const chain = B.relayChain(c), kids = B.relayKids(c), rb = B.S.relayBest && B.S.relayBest[c.id];
    const segLabel = x => x.relay.part + ' · ' + B.author(x);
    return `<div class="card" style="margin:14px 14px 0;padding:14px 16px"><div style="font-weight:800;font-size:14px">Pass the Vine · part ${c.relay.part}</div>
      <div class="tiny" style="margin-top:2px">${rb && !(r && r.best) ? `Your farthest: Part ${rb.seg + 1} (${rb.pct}%). ` : ''}Each part adds a segment to the chain. Clear it to extend it.</div>
      <div class="chain">${chain.map(x => `<button class="${x.id === c.id ? 'on' : ''}" data-open="${x.id === c.id ? '' : x.id}">${esc(segLabel(x))}</button>`).join('<span>›</span>')}${kids.map(x => `<span>›</span><button data-open="${x.id}">${esc(segLabel(x))}</button>`).join('')}</div>
      <button class="btn ${r && r.best ? '' : 'alt'} sm mt" id="extend" style="width:100%">${I('plus')} Add part ${c.relay.part + 1}${kids.length ? ` (${kids.length} already did)` : ''}</button></div>`;
  }

  B.on(ev => { if ((ev.kind === 'sim' || ev.kind === 'me' || ev.kind === 'vines') && !stack.length) refresh(); });

  // ---------- run flow ----------
  function startRun(c, opts) {
    if (B.H && B.H.journey) B.H.journey.start(c ? c.id : 'play');
    root.VP.open(c, Object.assign({ mode: 'play' }, opts || {}));
  }
  // first launch: a super-clean 10-second course teaching ONLY Hold -> wait for gold -> Let go.
  const TUT = { id: 'tut', title: 'First Swing', by: 'vineswing', sky: 'dawn', len: 1760, items: [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 580, y: 230 }, { t: 'peg', x: 880, y: 220 }, { t: 'peg', x: 1180, y: 230 }, { t: 'peg', x: 1470, y: 210 }] };
  function openShareTarget() {
    const sd = root.VS_HOST && root.VS_HOST.shareData, x = sd && sd.c && B.byId(sd.c);
    if (!x) return false;
    const coMatch = sd.co ? B.thread(x).entries.find(e => e.id === sd.co) : null;
    if (coMatch && coMatch.by !== B.S.me.name) { startRun(x, { callout: coMatch }); return true; }
    openCourse(x); return true;
  }
  function tutorial() {
    if (B.H && B.H.journey) B.H.journey.start('tutorial');
    root.VP.open(TUT, {
      mode: 'tutorial',
      onDone: () => { B.S.tut = true; B.save(); popAll(); tab = 'today'; refresh(); setTimeout(() => { if (!openShareTarget()) startRun(B.daily()); }, 160); },
      onClose: () => { B.S.tut = true; B.save(); },
    });
  }

  // On-demand lazy loader for the Course Builder (saves ~35KB off initial game.html cold load on Reddit!)
  let edLoading = null;
  function openEditor(draft) {
    SFX.warmEditor && SFX.warmEditor();
    if (root.VE) { root.VE.open(draft); return; }
    if (!root.VS_EDITOR_URL) return;
    const stop = busy('Loading builder…');
    if (!edLoading) {
      edLoading = new Promise((res, rej) => {
        const s = document.createElement('script'); s.src = root.VS_EDITOR_URL;
        s.onload = () => res(); s.onerror = () => { edLoading = null; rej(); };
        document.head.appendChild(s);
      });
    }
    edLoading.then(() => { stop(); if (root.VE) root.VE.open(draft); }, () => { stop(); toast('Could not load course builder', '', 2200); });
  }

  root.VA = { vineDraw, hatName, get depth() { return stack.length; }, GHOSTS, $, h, esc, fmt, num, pct, I, medal, acornRow, MEDAL_NAME, SFX, push, pop, popAll, toast, toastWhenClear, busy, avatar, hydrate, refresh, openCourse, startRun, openEditor, feedCard, listItem, wireOpen, preview, tutorial, openYou, templateSheet, TEMPLATES };

  // Single-line splash byline on the soil band: lost post > beaten ghost > post owner > hanging vine > unclaimed
  function inlineByline(c) {
    const H0 = B.H || {}, dv = H0.dive || null;
    const lost = B.lostPosts()[0];
    if (lost) return `<div class="stage-by mine">👑 u/${esc(lost.by)} took your ${esc(lost.dateStr)} post <span class="dim">· ${fmt(lost.t)}</span></div>`;
    if (B.HOSTED && H0.calledOut && B.LOGGED_IN && H0.calledOut.by && H0.calledOut.by !== B.S.me.name) {
      const tb = H0.calledOut;
      return `<div class="stage-by mine">⚔ u/${esc(tb.by)} beat your ghost by ${Number(tb.beatBy || 0.01).toFixed(2)}s</div>`;
    }
    const vi = B.vineInfo(), hv = vi && Array.isArray(vi.vines) ? vi.vines : [];
    const ow = B.ownerOf(c);
    if (ow) {
      const def = ow.defenses || 0, vn = hv.length && !H0.isArchive ? ` · 🌿 ${hv.length} ${hv.length === 1 ? 'vine' : 'vines'}` : '';
      const defTxt = def ? ` · ${num(def)} held off` : '';
      return ow.mine
        ? `<div class="stage-by mine">👑 You own this post <span class="dim">· ${fmt(ow.t)}${defTxt}${vn}</span></div>`
        : `<div class="stage-by">👑 u/${esc(ow.by)} owns this post <span class="dim">· ${fmt(ow.t)}${defTxt}${vn}</span></div>`;
    }
    if (hv.length && !(B.HOSTED && H0.isArchive)) {
      const top = hv.slice().sort((a, b) => (b.score | 0) - (a.score | 0))[0];
      return `<div class="stage-by">🌿 u/${esc(String(top.by))}'s vine hangs today${hv.length > 1 ? ` <span class="dim">· +${hv.length - 1} more</span>` : ''}</div>`;
    }
    if (B.HOSTED && dv && dv.breaches > 0) {
      const prevDate = dv.prevDateStr || B.dayInfo(B.curDay() - 1).dateStr;
      return `<div class="stage-by">${num(dv.breaches)} broke through to ${esc(prevDate)}</div>`;
    }
    return `<div class="stage-by"><span class="dim">Unclaimed · the first finish takes it</span></div>`;
  }
  if (root.VS_INLINE) {
    const c = B.daily(), r = B.S.runs[c.id], di = B.dayInfo();
    const isArch = !!(B.H && B.H.isArchive);
    const el = h(`<div class="layer inline" data-sky="${esc(c.sky || 'dawn')}">
      <div class="stage" id="hero">
        <canvas class="cv" id="hero-cv"></canvas>
        <div class="stage-top"><div class="top"><div class="brand"><canvas data-logo="sp"></canvas><span class="brand-t">Vineswing</span></div><div class="sp"></div><span class="nav-stats">${esc(di.wd)} · ${esc(di.dateStr)}</span></div></div>
        <div class="stage-soil"><div class="stage-soil-in">
          <div class="stage-tx">
            <div class="stage-kick">${isArch ? 'Archive' : "Today's course"}</div>
            <h1 class="stage-h1">${esc(c.title)}</h1>
            ${inlineByline(c)}
          </div>
          <div class="stage-cta">
            <button class="cta-paper" id="b-play">${I('play')} ${r && r.best ? `Swing again<span class="dock-sub">Best: ${fmt(r.best)}</span>` : 'Swing'}</button>
          </div>
        </div></div>
      </div>
    </div>`);
    app.appendChild(el);
    el.querySelectorAll('canvas[data-logo]').forEach(cv => avatar(cv, 'sprig', 26));
    preview($('#hero-cv', el), c);
    if (B.H && B.H.journey) B.H.journey.ready();
    const go = ev => { try { root.VS_HOST && root.VS_HOST.expand ? root.VS_HOST.expand(ev) : location.reload(); } catch (e) { console.error(e); } };
    $('#b-play', el).onclick = e => { e.stopPropagation(); go(e); }; $('#hero', el).onclick = go;
    return;
  }
  if (B.H && B.H.journey) B.H.journey.ready();
  refresh();
  // first launch: straight into the 10-second First Swing tutorial
  if (!B.S.tut && !/notut/.test(location.search) && !root.VS_INLINE) {
    const cover = h('<div class="boot-cover"></div>'); document.body.appendChild(cover);
    const go = () => { if (!root.VP) return setTimeout(go, 16); tutorial(); requestAnimationFrame(() => requestAnimationFrame(() => cover.remove())); };
    go();
  }
  else setTimeout(() => { if (!stack.length) openShareTarget(); }, 350);
})(this);
