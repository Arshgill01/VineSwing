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
    // hosted build: clips are separate files listed in a manifest next to the page.
    // Respect mute/musicOff settings & defer run music / editor SFX until needed (saves 1.5-2.6 MB on mobile data!)
    const INLINE = Object.keys(A0).length > 0;
    let prefetch = null, manifestP = null;
    const fetchedClips = Object.create(null);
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
      if (INLINE || buf[k]) return;
      const mp = fetchManifest(); if (!mp) return;
      mp.then(M => { if (!M || !M[k]) return; return fetchClip(k).then(ab => ab && ac && decode(k, ab)); }).catch(() => { });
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
      const want = kind === 'menu' ? 'music_menu' : 'music_run';
      if (!buf[want] && !INLINE) { ensureClip(want); }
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
    const opaqueTop = !!(top && (top.classList.contains('run') || top.classList.contains('ed')));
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
    if (document.querySelector('.modal') || document.querySelector('.shade')) { queuedToast = [html, cls, ms]; return; }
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
  // Thread Vines: tag sprites + state for R.world (shared by the hero preview and the run screen). Baked once per state.
  function vineDraw(list, night, scale, noTags) {
    const vi = B.vineInfo(), zones = (vi && vi.zones) || [], meta = new Map(), tags = new Map();
    const sc = scale || Math.min(3, (root.devicePixelRatio || 1) * 1.25);
    for (const q of list || []) {
      const cap = q.cap || V.VINE_CAP, left = Math.max(0, cap - (q.grabs || 0)), z = zones.find(zz => zz.z === q.z);
      const mm = { by: q.by, text: q.text, score: q.score || 0, gold: !!q.gold, left, cap, fell: z ? z.fell : 0, mine: q.by === B.S.me.name };
      meta.set(String(q.id), mm);
      if (!noTags && R.bakeVineTag) { const tg = R.bakeVineTag(mm, sc, night); if (tg) tags.set(String(q.id), tg); }
    }
    return { meta, tags, stubs: vi && Array.isArray(vi.stubs) && vi.stubs.length ? vi.stubs : null };
  }
  function preview(cv, c) {
    const isDaily = !!(c && c.id === B.dailyId()), tvL = isDaily ? B.vinesFor(c) : [];
    const C = isDaily ? B.vcc(c) : B.cc(c); let crowd = [];
    try { crowd = B.crowd(c, 22); } catch (e) { console.error(e); }
    const lead = crowd.find(g => g.lead) || crowd[0] || null; crowd.forEach((g, i) => { g.delay = g === lead ? 0 : 0.08 + (i % 9) * 0.07; });
    let nem = null; try { nem = B.nemesis(c); } catch (e) { }
    let wallTex = null;
    if (c && c.id === B.dailyId() && R.bakeWall) {
      const dv0 = B.diveInfo(), sp0 = dv0 && dv0.spine && dv0.spine[0], sp1 = dv0 && dv0.spine && dv0.spine[1];
      wallTex = R.bakeWall({
        key: c.id + ':pv', sub: B.SUB, dateStr: sp0 ? sp0.dateStr : B.dayInfo().dateStr,
        nextDate: sp1 ? sp1.dateStr : B.dayInfo(B.curDay() - 1).dateStr,
        title: c.title, breaches: (dv0 && dv0.breaches) || 0, cracks: (dv0 && dv0.cracks) || 0, bedrock: false, owner: B.ownerOf(c),
      }, R.themeOf(c), Math.min(2, root.devicePixelRatio || 1));
    }
    const P0 = { cv, ctx: IS_IOS ? cv.getContext('2d') : cv.getContext('2d', { alpha: false }), c, C, crowd, lead, nem, wallTex, th: R.themeOf(c), t0: performance.now(), camX: 0, camY: null, w: 0, h: 0 };
    // hero: strands only (the title overlay sits where the tags would); tags show in the run and on the Vines card
    if (isDaily && (tvL.length || ((B.vineInfo() || {}).stubs || []).length)) P0.tv = vineDraw(tvL, P0.th.night, Math.min(2, root.devicePixelRatio || 1) * 1.25, true);
    const measure = () => { const r = cv.getBoundingClientRect(); P0.w = r.width; P0.h = r.height; };
    measure();
    if (typeof ResizeObserver === 'function') { P0.ro = new ResizeObserver(measure); P0.ro.observe(cv); }
    previews.add(P0); wakePreviews(); return P0;
  }
  function drawPreviews(now) {
    pvRaf = 0;
    // Truly pause the preview rAF loop whenever a full-bleed run/editor is on top or the tab is hidden (only 1 active rAF!)
    const topEl = stack.length ? stack[stack.length - 1].el : ($('#home') || app);
    if (document.hidden || (topEl && (topEl.classList.contains('run') || topEl.classList.contains('ed')))) return;
    for (const P0 of previews) {
      if (!P0.cv.isConnected) { P0.ro && P0.ro.disconnect(); previews.delete(P0); continue; }
      if (topEl && !topEl.contains(P0.cv)) continue;
      let w = P0.w, h0 = P0.h;
      if (!w || !h0) { const r = P0.cv.getBoundingClientRect(); w = P0.w = r.width; h0 = P0.h = r.height; }
      if (!w || !h0) continue;
      const dpr = Math.min(2, root.devicePixelRatio || 1), pw = Math.round(w * dpr), ph = Math.round(h0 * dpr);
      if (P0.cv.width !== pw || P0.cv.height !== ph) { P0.cv.width = pw; P0.cv.height = ph; }
      const ctx = P0.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = P0.lead, dur = g ? g.path.length / 3 / 30 + 0.8 : 8, t = ((now - P0.t0) / 1000) % (dur + 1.6), tt = Math.min(t, dur);
      const at = (q, tt) => R.pathAt(q.path, tt - (q.delay || 0));
      const p = g ? at(g, tt) : { x: V.START.x, y: V.START.y, hk: -1 };
      const k = Math.min(h0 / 700, w / 560), vw = w / k, vh = h0 / k;
      const wantX = Math.max(-40, p.x - vw * 0.42), wantY = Math.min(V.FLOOR + 50 - vh, p.y - vh * 0.38);
      if (t < 0.05 || P0.camY == null) { P0.camX = wantX; P0.camY = wantY; }
      P0.camX += (wantX - P0.camX) * 0.08; P0.camY += (wantY - P0.camY) * 0.06;
      const v = R.view2(w, h0, P0.camX, P0.camY, k);
      R.world(ctx, v, P0.c, P0.C, { t: now, simT: tt, theme: P0.th, falls: P0.falls, nemesis: P0.nem && GHOSTS.on ? P0.nem : null, wallTex: P0.wallTex, wallGlow: P0.wallTex && p.x > P0.C.len - 650 ? 0.72 : 0, tv: P0.tv || null, tvStubs: P0.tv ? P0.tv.stubs : null });
      for (const q of P0.crowd) {
        if (q === g) continue; const a = at(q, tt);
        if (a.end) { if (!q.done && tt * 30 - q.path.length / 3 < 20) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#c8452f'; ctx.beginPath(); ctx.arc(v.X(a.x), v.Y(a.y), 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; } continue; }
        const qh = q.hooks || P0.C.hooks; if (a.hk >= 0 && qh[a.hk]) { const hk = qh[a.hk]; R.vine(ctx, v, hk.x, V.hookPosY(hk, tt), a.x, a.y, 0.25, '#ffffff'); }
        R.hedgehog(ctx, v, a.x, a.y, a.x / V.R, 0.85, 0.5, { hat: q.hat, tint: P0.th.night ? '#cbb7a0' : null });
      }
      if (g) { const ph = g.hooks || P0.C.hooks; if (p.hk >= 0 && ph[p.hk]) { const hk = ph[p.hk]; R.vine(ctx, v, hk.x, V.hookPosY(hk, tt), p.x, p.y, 1); } R.hedgehog(ctx, v, p.x, p.y, p.x / V.R, 1, 1, { hat: g.hat }); }
    }
    if (previews.size) pvRaf = requestAnimationFrame(drawPreviews);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wakePreviews(); });

  // ---------- shared bits ----------
  // Exact countdown to 00:00 UTC (matches the server's daily course rotation)
  function untilMidnight() { const d = new Date(), next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1), s = Math.max(0, (next - d.getTime()) / 1000); return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`; }
  function listItem(c, extra) {
    const st = B.stats(c), r = B.S.runs[c.id], isDaily = c.id === B.dailyId(), ti = B.tierOf(c);
    const tag = isDaily ? `<span class="tag">Today</span>` : c.relay ? `<span class="tag relay">Part ${c.relay.part}</span>` : c.mine ? `<span class="tag mine">Yours</span>` : '';
    const sub = extra ? extra : B.HOSTED
      ? [B.kindOf(c) ? `<b class="kd">${B.kindOf(c).name}</b>` : '', ti ? ti.name : '', st.plays ? `${st.plays} ${st.plays === 1 ? 'redditor' : 'redditors'}` : esc(B.author(c))].filter(Boolean).join(' · ')
      : `${B.kindOf(c) ? `<b class="kd">${B.kindOf(c).name}</b> · ` : ''}${esc(B.author(c))} · ${pct(st.rate)} finish`;
    return `<button class="li" data-open="${c.id}"><canvas class="th" data-strip="${c.id}"></canvas><div class="tx"><div class="t1"><span class="nm">${esc(c.title)}</span>${tag}</div>
      <div class="t2">${sub}</div></div><div class="end">${r && r.best ? medal(r.medal) : ''}</div></button>`;
  }
  const feedCard = listItem;
  function wireOpen(el) { el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { if (!b.dataset.open) return; SFX.tap(); openCourse(B.byId(b.dataset.open)); }); }

  // Render a Call-out thread row (every comment IS a verified ghost you can race & call out)
  function calloutRow(e, pickId, rank, depth, throneId) {
    const isPick = pickId && e.id === pickId, isMe = e.by === B.S.me.name, isKing = throneId ? e.id === throneId : rank === 1;
    // one badge only, so a reply's name never gets squeezed out at phone width: Thread's Pick, then the crown, then the rule
    const badges = [
      isPick ? `<span class="co-badge pick">▲ Thread's Pick</span>` : '',
      isKing ? `<span class="co-badge king">👑 #1</span>` : '',
      e.rule ? `<span class="co-badge rule">${esc(B.ruleText(e.rule))}</span>` : '',
    ].filter(Boolean).slice(0, 1).join('');
    const heldTxt = isKing && e.at ? SOC.held(e.at, Date.now()) : '';
    const subBits = [
      e.rally >= 2 ? `<b class="rnd">🔁 Round ${e.rally}</b>` : '',
      e.dethroned && e.dethroned.n ? `👑 took #1 from u/${esc(e.dethroned.n)}` : e.beatUser ? `↳ beat u/${esc(e.beatUser)} by ${Number(e.beatBy || 0.01).toFixed(2)}s` : '',
      heldTxt ? `held ${heldTxt}` : '',
      e.replies ? `${e.replies} ${e.replies === 1 ? 'call-out' : 'call-outs'}` : '',
      e.score > 1 ? `▲ ${e.score}` : '',
    ].filter(Boolean).join(' · ') || 'Posted in today\'s thread';
    const dd = Math.min(3, depth || 0);
    return `<button class="co-row${isPick ? ' pick' : ''}${isKing ? ' king' : ''}${isMe ? ' me' : ''}${dd ? ` reply d${dd}` : ''}" data-co="${esc(e.id)}" data-coc="${esc(e.cid)}">
      <canvas class="av" data-av="${esc(e.h || 'none')}"></canvas>
      <div class="tx"><div class="t1"><span class="nm">${isMe ? 'You' : 'u/' + esc(e.by)}</span>${badges}</div><div class="t2">${subBits}</div></div>
      <span class="tm">${isKing && isPick ? '👑 ' : ''}${fmt(e.t)}</span>
      ${isMe ? '' : `<span class="go">Race</span>`}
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
  function renderThreadCard(c, th, limit, maxRoots) {
    const list = th.entries, picked = []; let roots = 0;
    for (const x of orderThreadTree(list)) {
      if (x.depth === 0) { if (maxRoots && roots >= maxRoots) break; roots++; }
      if (picked.length >= limit) break;
      picked.push(x);
    }
    const rows = picked.map(x => calloutRow(x.e, th.pickId, x.rank, x.depth, th.throneId));
    const bench = list.length < 2 && c && c.builderT
      ? `<button class="co-row gold-bench" data-gold-bench="${esc(c.id)}">
          <canvas class="av" data-av="sprig"></canvas>
          <div class="tx"><div class="t1"><span class="nm">Official Gold</span><span class="co-badge">Vineswing</span></div><div class="t2">${list.length ? 'Verified target ghost · beat to set Gold' : 'First to finish drops the opening ghost in today\'s thread'}</div></div>
          <span class="tm">${fmt(c.builderT)}</span>
          <span class="go">Race</span>
        </button>` : '';
    if (!rows.length && !bench) return `<div class="card thread-list"><div class="co-empty">No ghosts in today's thread yet.<br>Finish today's course and drop the first run for redditors to race.</div></div>`;
    return `<div class="card thread-list">${rows.join('')}${bench}</div>`;
  }
  // Today's thread folklore, one quiet line: the real Nemesis Vine and the hottest rivalry (both hidden when empty)
  function folkLine(c, th) {
    const nem = B.nemesis(c), rv = SOC.rivalries(th.entries)[0], bits = [];
    if (nem) bits.push(`<span class="nem">☠ ${esc(SOC.nemesisLine(nem))}</span>`);
    if (rv) bits.push(`<span>🔁 u/${esc(rv.a)} vs u/${esc(rv.b)} · round ${rv.rally}</span>`);
    return bits.length ? `<div class="folk">${bits.join('')}</div>` : '';
  }
  // Today's ONE spotlight line (never stacks banners). Priority: "Take it back" (a redditor just beat your ghost and you
  // haven't answered) > the thread's real folklore (Nemesis Vine / hottest rivalry). No redundant crown banner since 👑 #1
  // already sits at the top of Today's Thread right underneath.
  function spotlight(c, th) {
    const tb = B.calledOut(c)[0];
    if (tb) return `<button class="spot take" data-take="${esc(tb.id)}"><span class="ic">⚔</span><span class="tx">u/${esc(tb.by)} beat your ${tb.myT != null ? fmt(tb.myT) : 'ghost'} by ${Number(tb.beatBy || 0.01).toFixed(2)}s</span><b>Take it back</b></button>`;
    return folkLine(c, th);
  }
  function wireTake(el, c) {
    el.querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
      const tb = B.calledOut(c).find(x => x.id === b.dataset.take); if (!tb) return;
      SFX.tap(); startRun(c, { callout: tb });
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

  // ---------- Thread Vines on Today: "Fall. Comment. Become the vine." ----------
  // One row per stretch (always 3, so the picture never changes shape): the vine hanging there with its comment, or an
  // open stretch with how many fell there. Then ONE line about you. Real data only on Reddit; never a fake vine.
  function vinesCard(c) {
    const vi = B.vineInfo(); if (!vi || !Array.isArray(vi.zones) || !vi.zones.length) return '';
    const me = B.S.me.name, mine = vi.mine || null;
    const rows = vi.zones.map(Z => {
      const v = (vi.vines || []).find(q => q.z === Z.z);
      const over = vi.open === false, fellTxt = Z.fell ? `☠ ${num(Z.fell)} fell here` : over ? 'nobody fell here' : 'nobody fell here yet';
      if (v) {
        const left = Math.max(0, (v.cap || V.VINE_CAP) - (v.grabs || 0)), isMe = v.by === me;
        const stateTx = left <= 5 ? `<span class="hot">fraying · ${left} left</span>` : `${left} grabs left`;
        return `<div class="vrow${v.gold ? ' gold' : ''}${isMe ? ' me' : ''}"><span class="vz" aria-label="Stretch ${Z.z + 1}">${Z.z + 1}</span><div class="vt">
          <div class="v1"><span class="nm">${isMe ? 'Your vine' : `u/${esc(String(v.by))}`}</span><span class="vsc">${v.gold ? '★' : '▲'} ${Math.max(0, v.score | 0)}</span></div>
          ${v.text ? `<div class="v2">“${esc(v.text)}”</div>` : ''}
          <div class="v3">${fellTxt} · ${stateTx}${v.saves ? ` · saved ${num(v.saves)}` : ''}${Z.queue ? ` · ${num(Z.queue)} in line` : ''}</div></div></div>`;
      }
      return `<div class="vrow open"><span class="vz">${Z.z + 1}</span><div class="vt">
        <div class="v1"><span class="nm">Open stretch</span></div>
        <div class="v3">${fellTxt}${Z.comments ? ` · ${num(Z.comments)} vine${Z.comments === 1 ? '' : 's'} snapped or withered` : over ? '' : ' · fall here and yours hangs first'}</div></div></div>`;
    }).join('');
    let you = '';
    const mv = mine && mine.vine;
    if (mv) you = mv.hanging ? `Your vine hangs in stretch ${mv.z + 1}${mv.saves ? ` · it saved ${num(mv.saves)} ${mv.saves === 1 ? 'run' : 'runs'}` : ''}`
      : mv.snapped ? `Your vine snapped after ${num(mv.grabs || 0)} grabs${mv.saves ? ` · it saved ${num(mv.saves)}` : ''}. Hang a new one tomorrow`
      : mv.withered ? 'Your vine withered (downvoted). New day, new vine'
      : `Your vine is ${mv.ahead > 1 ? `#${mv.ahead} in line` : 'next in line'} in stretch ${mv.z + 1} · upvotes move it up`; // ahead counts the hanging vine, which isn't "in line"
    else if (mine && mine.left) you = 'Your vine came down. Hang a new one tomorrow';
    else if (B.HOSTED && !B.LOGGED_IN) you = 'Log in on Reddit to hang a vine where you fall';
    else if (B.HOSTED && B.H && B.H.isArchive) you = 'This day is over: its vines are frozen';
    else you = 'Fall on today\'s course, then tap 🌿 to hang your vine';
    const pure = vi.pure ? `<span>🌅 ${num(vi.pure)} pure ${vi.pure === 1 ? 'clear' : 'clears'}</span>` : '';
    const di0 = vi.open === false && B.dayInfo ? B.dayInfo() : null;
    return `<div class="sec">${vi.open === false ? `${esc(di0 && di0.dateStr ? di0.dateStr : 'This day')}'s Vines <small>frozen · what this day's fallers left</small>` : `Today's Vines <small>fall · comment · become the vine</small>`}</div>
      <div class="card vines">${rows}<div class="vfoot"><span class="vyou">${esc(you)}</span>${pure}</div></div>
      <div class="tiny" style="margin:8px 18px">Fall into an orange vine and it catches you. The top-voted comment from each stretch's fallers hangs there.</div>`;
  }
  // ---------- home: three calm tabs + your avatar ----------
  let tab = 'today';
  const root0 = h(`<div class="layer" id="home"><div class="top"><div class="brand"><canvas id="logo"></canvas>Vineswing<small>${VB.SUB}</small></div><div class="sp"></div>
    <button class="ib av" id="b-you" aria-label="You"><canvas id="me-av"></canvas></button></div>
    <div class="scroll" id="view"></div>
    <nav id="tabs">${[['today', 'Today'], ['courses', 'Courses'], ['build', 'Build']].map(([k, n]) => `<button data-tab="${k}">${I(k)}${n}</button>`).join('')}</nav></div>`);
  app.appendChild(root0); app.appendChild(h('<div id="toasts"></div>'));
  avatar($('#logo'), 'sprig', 26);
  $('#b-you').onclick = () => { SFX.tap(); openYou(); };
  root0.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SFX.tap(); tab = b.dataset.tab; $('#view').scrollTop = 0; refresh(); });
  let feedKind = 'hot', postTab = 'thread', kindFilter = 'all';

  function refresh() {
    root0.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    avatar($('#me-av'), B.S.me.hat, 34);
    const view = $('#view'), keep = view.scrollTop;
    view.innerHTML = ({ today: viewToday, courses: viewCourses, build: viewBuild })[tab]();
    hydrate(view); wireOpen(view); (wire[tab] || (() => { }))(view);
    view.scrollTop = keep;
  }
  function renderBoardCard(c, limit) {
    const bd = B.board(c), r = B.S.runs[c.id];
    const rows = bd.rows.slice(0, limit).map(x => `<div class="r${x.sim && x.sim.real ? ' real' : ''}" data-rival="${esc(x.n)}"><span class="k">${x.rank}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">u/${esc(x.n)}</span>${x.ac ? `<span class="tiny">${'🌰'.repeat(x.ac)}</span>` : ''}<span class="tm">${fmt(x.t)}</span></div>`);
    if (bd.mine) {
      const mr = `<div class="r me"><span class="k">${bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span>${medal(r && r.medal || 0)}<span class="tm">${fmt(bd.mine.t)}</span></div>`;
      const i = bd.rows.slice(0, limit).findIndex(x => x.t > bd.mine.t);
      if (i >= 0) { rows.splice(i, 0, mr); rows.length = Math.min(rows.length, limit + 1); }
      else rows.push(...(rows.length ? ['<div class="gap">···</div>'] : []), mr);
    }
    return { rows, bd };
  }
  function viewToday() {
    const c = B.daily(), st = B.stats(c), r = B.S.runs[c.id], me = B.S.me, di = B.dayInfo();
    const th = B.thread(c), dv = B.diveInfo();
    const more = B.list('hot').filter(x => x.id !== c.id).slice(0, 3);
    const thTotal = th.total != null ? th.total : th.entries.length;
    const prevSp = dv.spine && dv.spine[1];
    const meta = B.HOSTED
      ? `${dv.breaches ? `<span><b>💥 ${num(dv.breaches)}</b> breached</span>` : ''}${st.plays ? `<span><b>${num(st.plays)}</b> ${st.plays === 1 ? 'redditor' : 'redditors'}</span>` : `<span><b>New today</b></span>`}<span>gold <b>${fmt(c.builderT)}</b></span>${thTotal ? `<span><b>${num(thTotal)}</b> ${thTotal === 1 ? 'ghost' : 'ghosts'}</span>` : ''}`
      : `${dv.breaches ? `<span><b>💥 ${num(dv.breaches)}</b> breached</span>` : ''}<span><b>${num(st.plays)}</b> runners</span><span>gold <b>${fmt(c.builderT)}</b></span>`;
    const spineHtml = dv.spine && dv.spine.length ? `<div class="dive-spine">${dv.spine.map((sp, i) => {
      const done = dv.myBest && dv.myBest.depth >= i + 1;
      const reached = dv.myBest && dv.myBest.depth >= i && i > 0;
      const linked = !!(sp.postId || sp.url);
      return `<button class="ds-node${i === 0 ? ' now' : ''}${sp.bedrock ? ' bed' : ''}${done || reached ? ' hit' : ''}" data-sp-idx="${i}" ${linked ? `data-sp-pid="${esc(sp.postId || '')}" data-sp-url="${esc(sp.url || '')}"` : ''}>
        <span class="ds-d">${sp.bedrock ? '🪨 ' : i === 0 ? '🌿 ' : ''}${esc(sp.dateStr)}</span>
        <span class="ds-t">${esc(sp.title)}</span>
        ${(() => { const o = i === 0 ? B.ownerOf(c) : sp.owner, mn = o && (i === 0 || o.mine ? !!o.mine : (!B.HOSTED || B.LOGGED_IN) && o.by === me.name); return o && o.by ? `<span class="ds-o${mn ? ' mine' : ''}">👑 ${mn ? 'You' : esc(o.by)}</span>` : ''; })()}
        <span class="ds-s">${i === 0 ? (dv.cracks ? `Crack ${dv.cracks}/2` : (dv.breaches ? `💥 ×${dv.breaches}` : 'Today')) : sp.bedrock ? 'Bedrock' : (linked ? '↗ Post' : `Depth ${i}`)}</span>
      </button>`;
    }).join('')}</div>` : '';
    const diveLbRows = (dv.board || []).slice(0, 6).map((x, i) => `<div class="r real${x.n === me.name ? ' me' : ''}"><span class="k">${i + 1}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">${x.n === me.name ? 'You' : 'u/' + esc(x.n)}</span><span class="dv-pill">${x.bedrock ? '🪨 Bedrock' : `D${x.depth}`}${x.clean ? ' ⚡' : ''}</span><span class="tm">${fmt(x.t)}</span></div>`);
    const diveBoardSec = diveLbRows.length ? `<div class="sec">Deepest Dives <small>${esc(di.dateStr)} → ${esc(dv.spine[dv.spine.length - 1].dateStr)}</small></div><div class="card lb" style="margin:0 14px">${diveLbRows.join('')}</div>` : '';
    const arrRows = (dv.arrivals || []).slice(0, 5).map(x => `<div class="r real"><span class="k">🕳</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">u/${esc(x.n)}</span><span class="dv-pill">from ${esc(x.fromDate)}</span><span class="tm">${fmt(x.t)}</span></div>`);
    const arrSec = arrRows.length ? `<div class="sec">Crashed Into This Post <small>from newer days</small></div><div class="card lb" style="margin:0 14px">${arrRows.join('')}</div>` : '';
    const threadHtml = renderThreadCard(c, th, 8, 4);
    const lb = renderBoardCard(c, 8);
    const boardSec = lb.rows.length
      ? `<div class="sec">Fastest on Today's Canopy <button id="b-lb">See all${st.finishes ? ` · ${num(st.finishes)}` : ''}</button></div>
        <div class="card lb" style="margin:0 14px">${lb.rows.join('')}</div>
        <div class="tiny" style="margin:8px 18px">Tap anyone to race their verified ghost.</div>` : '';
    const archiveBanner = B.HOSTED && B.H && B.H.isArchive
      ? `<div class="blurb" style="margin-top:8px"><b>${di.dateStr} archive.</b>${dv.inBreaches ? ` 🕳 <b>${num(dv.inBreaches)}</b> ${dv.inBreaches === 1 ? 'redditor' : 'redditors'} shattered into this post from the next day.` : ''}${B.H.todayTitle ? ` Today's Dive (${esc(B.H.todayTitle)}) is in the newest post on ${VB.SUB}.` : ''}</div>` : '';
    const offlineBanner = B.HOSTED && B.H && B.H.offline
      ? `<div class="blurb" style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:10px"><span>Couldn't reach Reddit right now.</span><button class="link" id="b-reconn">Retry</button></div>` : '';
    const ctaTxt = dv.myBest && dv.myBest.depth >= 1
      ? (dv.myBest.bedrock ? `Dive again · 🪨 Bedrock (${fmt(dv.myBest.totalT)})` : `Dive deeper · Depth ${dv.myBest.depth}`)
      : dv.cracks >= 2 ? `Shatter into ${prevSp ? prevSp.dateStr : 'yesterday'}!`
      : dv.cracks === 1 ? `Play · Wall cracked 1/2`
      : `Play Today's Dive`;
    return `<div class="hero" id="hero"><canvas class="cv" id="hero-cv"></canvas>
        <span class="chip">${me.streak ? `${I('flame')} ${me.streak} · ` : ''}${di.wd}${di.tier ? ' · ' + di.tier.name : ''}</span><span class="chip r">${B.HOSTED && B.H && B.H.isArchive ? di.dateStr : `${I('clock')} ${untilMidnight()}`}</span>
        <div class="over"><div class="kick">The Dive · ${di.dateStr}</div><h1>${esc(c.title)}</h1><div class="by">${B.vinesFor(c).length ? (B.HOSTED && B.H && B.H.isArchive ? `🌿 ${B.vinesFor(c).length} redditor ${B.vinesFor(c).length === 1 ? 'vine' : 'vines'} hung on this day · frozen` : `🌿 ${B.vinesFor(c).length} redditor ${B.vinesFor(c).length === 1 ? 'vine hangs' : 'vines hang'} today · fall, and yours could be next`) : `Fall, comment, become the vine · dive into ${prevSp ? esc(prevSp.dateStr) + '\'s' : 'yesterday\'s'} post`}</div></div></div>
      ${archiveBanner}${offlineBanner}
      ${ownStrip(c, r)}
      <div class="play-row"><div class="meta">${meta}</div></div>
      ${r && r.best ? `<div class="mine-line">${medal(r.medal)}<span>Today best <b>${fmt(r.best)}</b>${dv.myBest ? ` · Best Dive <b>${dv.myBest.bedrock ? '🪨 Bedrock' : 'Depth ' + dv.myBest.depth}</b>` : ''}</span></div>` : ''}
      <div class="pad mt"><button class="btn" id="b-daily">${I('play')} ${esc(ctaTxt)}</button></div>
      ${vinesCard(c)}
      ${spineHtml}
      ${arrSec}
      ${diveBoardSec}
      <div class="sec">Ghost Thread <small>race a redditor's run</small></div>
      ${spotlight(c, th)}${threadHtml}
      ${boardSec}
      ${yesterday()}
      <div class="sec">More courses <button id="b-all">See all</button></div>
      <div class="list">${more.map(x => listItem(x)).join('')}</div>
      <div style="height:28px"></div>`;
  }
  function yesterday() {
    const y = B.yesterdayInfo(); if (!y || !y.course) return '';
    const r = B.S.runs[y.course.id];
    const br = B.bridge().filter(b => b && b.by);
    const line = (y.winner ? `won by u/${esc(y.winner.n)} · ${fmt(y.winner.t)}${r && r.best ? ` · you ${fmt(r.best)}` : ''}` : `Yesterday's daily course${r && r.best ? ` · your best ${fmt(r.best)}` : ''}`) + (br.length ? ` · 🌿 vines by ${br.slice(0, 3).map(b => 'u/' + esc(String(b.by))).join(', ')}` : '');
    return `<div class="sec">Yesterday</div><div class="list">${listItem(y.course, line)}</div>`;
  }
  function viewCourses() {
    const segs = B.HOSTED ? [['hot', 'Featured'], ['real', 'Redditors'], ['relay', 'Relay'], ['new', 'New']] : [['hot', 'Featured'], ['relay', 'Relay'], ['new', 'New'], ['top', 'Top']];
    if (!segs.some(x => x[0] === feedKind)) feedKind = segs[0][0];
    const L = B.list(feedKind).filter(c => feedKind === 'relay' || kindFilter === 'all' || c.kind === kindFilter);
    const kinds = root.VK ? Object.entries(root.VK.KINDS) : [];
    const empty = feedKind === 'real' && !L.length ? `<div class="empty" style="margin:28px 24px">No redditor has posted a course yet.<br>Build one and clear it — it goes live for everyone here.</div><div class="pad"><button class="btn alt" id="b-mk2">${I('build')} Build a course</button></div>` : '';
    const kchips = feedKind !== 'relay' && kinds.length ? `<div class="kchips">${[['all', { name: 'All types' }], ...kinds].map(([k, o]) => `<button data-kf="${k}" class="${kindFilter === k ? 'on' : ''}">${o.name}</button>`).join('')}</div>` : '';
    const relayNote = feedKind === 'relay' ? `<div class="blurb" style="margin-top:4px"><b>Pass the Vine.</b> Clear the newest part to bolt on your own segment at the end.</div>` : '';
    return `<div class="seg">${segs.map(([k, n]) => `<button data-k="${k}" class="${feedKind === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${relayNote}${kchips}<div class="list">${L.map(c => listItem(c)).join('')}</div>${empty}${!L.length && !empty ? '<div class="empty" style="margin:28px 24px">Nothing of this type here yet.</div>' : ''}<div style="height:24px"></div>`;
  }
  function viewBuild() {
    const D0 = B.S.drafts, mine = B.S.mine;
    return `<div class="card" style="margin:8px 14px 0"><div class="steps">
        <div><i>1</i>Place pods, knots, mushrooms and brambles</div><div><i>2</i>Clear it yourself — your time sets Gold</div><div><i>3</i>Post it so redditors in ${VB.SUB} can race your ghost</div></div>
        <div style="padding:0 16px 16px"><button class="btn" id="b-new">${I('plus')} New course</button></div></div>
      ${D0.length ? `<div class="sec">Drafts</div><div class="card" style="margin:0 14px">${D0.map(d => `<button class="tile" data-ed="${d.id}"><div class="ic">${I('edit')}</div><div class="tx"><b>${esc(d.title || 'Untitled draft')}</b><span>${d.items.length} pieces · ${d.cleared ? 'cleared in ' + fmt(d.cleared.t) + ', ready to post' : 'not cleared yet'}${d.remixOf ? ' · remix' : ''}</span></div>${I('next')}</button>`).join('')}</div>` : ''}
      <div class="sec">Your courses</div>
      ${mine.length ? `<div class="list">${mine.map(c => listItem(c)).join('')}</div>` : '<div class="empty">Nothing posted yet. Your first course is one clear away.</div>'}
      <div style="height:24px"></div>`;
  }
  const wire = {
    today(v) {
      const c = B.daily();
      const hc = $('#hero-cv', v); if (hc) preview(hc, c);
      $('#hero', v).onclick = () => { SFX.tap(); startRun(c); };
      $('#b-daily', v).onclick = () => { SFX.tap(); startRun(c); };
      v.querySelectorAll('[data-sp-idx]').forEach(b => b.onclick = () => {
        SFX.tap();
        const pid = b.dataset.spPid, url = b.dataset.spUrl;
        if ((pid || url) && +b.dataset.spIdx > 0 && B.openPost(pid, url)) return;
        startRun(c);
      });
      const rc = $('#b-reconn', v); if (rc) rc.onclick = () => location.reload();
      wireCallouts(v, c); wireTake(v, c);
      const lbBtn = $('#b-lb', v); if (lbBtn) lbBtn.onclick = () => { SFX.tap(); openCourse(c, { focus: 'board' }); };
      v.querySelectorAll('[data-rival]').forEach(b => b.onclick = () => { SFX.tap(); toast(`${I('target')} Racing u/${esc(b.dataset.rival)}'s ghost`, '', 1800); startRun(c, { rival: b.dataset.rival }); });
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
      const hatName = { none: 'None', sprig: 'Sprig', acorn: 'Acorn cap', daisy: 'Daisy', beanie: 'Beanie', bow: 'Bow', shroom: 'Toadstool', crown: 'Crown' };
      const flairRow = B.HOSTED && B.LOGGED_IN
        ? `<button class="sw" id="b-flair"><span>Subreddit flair<small>Show your Vineswing golds &amp; streak on ${VB.SUB}</small></span><i class="tg ${B.H && B.H.flairOptIn ? 'on' : ''}"></i></button>` : '';
      const offlineBox = B.HOSTED
        ? `${!B.LOGGED_IN ? `<div class="blurb" style="margin-top:16px">Log in on Reddit to save runs, build courses, and post Call-outs.</div>` : ''}<div class="pad" style="margin:22px 0 28px"><button class="btn alt sm" id="b-tut" style="width:100%">Replay tutorial</button></div>`
        : `<div class="proto"><p><b>Local preview.</b> Offline mode uses simulated runners and local Call-outs so you can test every screen. On Reddit, all times, ghosts, and Call-out comments are 100% real redditors.</p>
            <button class="btn sm" id="b-day" style="width:100%">${I('next')} Preview next UTC day</button><div class="row mt2"><button class="btn alt sm" id="b-tut">Replay tutorial</button><button class="btn red sm" id="b-reset">Reset</button></div></div>`;
      el.innerHTML = `<div class="top"><button class="ib" id="x" aria-label="Back">${I('back')}</button><div class="ttl">${B.HOSTED && !B.LOGGED_IN ? 'Guest' : 'u/' + esc(me.name)}<small>${me.streak ? `🔥 ${me.streak}d streak · ` : ''}${golds} gold</small></div><div class="sp"></div></div>
        <div class="scroll"><div style="display:flex;justify-content:center;margin-top:6px"><canvas data-av="${me.hat}" data-s="96" style="width:96px;height:96px"></canvas></div>
        <div class="grid mt"><div class="st"><b>${fin}</b><span>finished</span></div><div class="st"><b>${golds}</b><span>gold</span></div><div class="st"><b>${ac}</b><span>acorns</span></div><div class="st"><b>${me.bestStreak}</b><span>best streak</span></div></div>
        ${ownTally()}
        <div class="sec">Hats <small>shown on your ghost</small></div>
        <div class="hats">${['none', 'sprig', 'acorn', 'daisy', 'beanie', 'bow', 'shroom', 'crown'].map(hh => { const own = me.hats.includes(hh); return `<button data-hat="${hh}" class="${me.hat === hh ? 'on' : ''} ${own ? '' : 'lock'}"><canvas data-av="${hh}" data-s="52"></canvas>${own ? hatName[hh] : hatReq(hh)}</button>`; }).join('')}</div>
        <div class="sec">Sound</div>
        <div class="card set" style="margin:0 14px"><button class="sw" id="b-mute"><span>Sound effects</span><i class="tg ${SFX.muted ? '' : 'on'}"></i></button><button class="sw" id="b-mus"><span>Music</span><i class="tg ${SFX.musicOff ? '' : 'on'}"></i></button></div>
        <div class="sec">Racing</div>
        <div class="card set" style="margin:0 14px"><button class="sw" id="b-gh"><span>Rival ghost<small>${GHOSTS.pref == null && GHOSTS.learning ? 'Off until your first finish' : 'Draw one rival ghost while running'}</small></span><i class="tg ${GHOSTS.on ? 'on' : ''}"></i></button>${flairRow}</div>
        ${offlineBox}</div>`;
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
      const rows = bd.rows.slice(0, 12).map(x => `<div class="r${x.sim && x.sim.real ? ' real' : ''}" data-rival="${esc(x.n)}"><span class="k">${x.rank}</span><canvas class="av" data-av="${esc(x.h || 'none')}"></canvas><span class="n">u/${esc(x.n)}</span>${x.ac ? `<span class="tiny">${'🌰'.repeat(x.ac)}</span>` : ''}<span class="tm">${fmt(x.t)}</span></div>`);
      if (bd.mine) { const mr = `<div class="r me"><span class="k">${bd.mine.rank}</span><canvas class="av" data-av="${B.S.me.hat}"></canvas><span class="n">You</span>${medal(r.medal)}<span class="tm">${fmt(bd.mine.t)}</span></div>`; const i = bd.rows.slice(0, 12).findIndex(x => x.t > bd.mine.t); if (i >= 0) { rows.splice(i, 0, mr); rows.length = Math.min(rows.length, 13); } else rows.push(...(rows.length ? ['<div class="gap">···</div>'] : []), mr); }
      const boardHtml = `<div class="card lb" style="margin:0 14px">${rows.join('') || '<div class="empty">No redditor has finished yet. Be first.</div>'}</div><div class="tiny" style="margin:8px 18px">Tap anyone to race their verified ghost.</div>`;
      const threadHtml = `${folkLine(c, th)}${renderThreadCard(c, th, 20)}<div class="tiny" style="margin:8px 18px">Tap a ghost to race it. Beat their time to reply and call them out in the Reddit thread.</div>`;
      const body = isDaily && postTab === 'thread' ? threadHtml : boardHtml;
      const meta = B.HOSTED
        ? `${st.plays ? `<span><b>${num(st.plays)}</b> ${st.plays === 1 ? 'redditor' : 'redditors'}</span>` : ''}<span>gold <b>${fmt(c.builderT)}</b></span>${C.acorns.length ? `<span><b>${C.acorns.length}</b> ${C.acorns.length === 1 ? 'acorn' : 'acorns'}</span>` : ''}`
        : `<span><b>${num(st.plays)}</b> runners</span><span><b>${pct(st.rate)}</b> finish</span><span>gold <b>${fmt(c.builderT)}</b></span>${C.acorns.length ? `<span><b>${C.acorns.length}</b> ${C.acorns.length === 1 ? 'acorn' : 'acorns'}</span>` : ''}`;
      el.innerHTML = `<div class="top"><button class="ib" id="x" aria-label="Back">${I('back')}</button><div class="ttl">${esc(c.title)}<small>${esc(B.author(c))} · ${B.ageText(c)}${base ? ' · remix' : ''}</small></div><div class="sp"></div></div>
        <div class="scroll"><div class="hero"><canvas class="cv" id="pv"></canvas>${isDaily ? `<span class="chip">${I('sparkle')} Course of the Day</span>` : ''}
          <div class="over"><h1>${esc(c.title)}</h1><div class="by">by ${esc(B.author(c))}${base ? ` · remix of ${esc(base.title)}` : ''}</div>${B.kindOf(c) || ti ? `<div class="kt">${B.kindOf(c) ? `<span>${B.kindOf(c).name}</span>` : ''}${ti ? `<span class="tier ${ti.k}">${ti.name}</span>` : ''}</div>` : ''}</div></div>
          <div class="play-row"><div class="meta">${meta}</div></div>${B.kindOf(c) ? `<div class="blurb"><b>${B.kindOf(c).name}.</b> ${B.kindOf(c).blurb}</div>` : ''}
          ${r && r.best ? `<div class="mine-line">${medal(r.medal)}<span>${c.mine ? 'Your builder time' : 'Your best'} <b>${fmt(r.best)}</b>${B.rankText(c) ? ` · ${B.rankText(c)}` : ''}</span></div>` : ''}
          <div class="pad mt"><button class="btn" id="go">${I('play')} ${r && r.best ? 'Race again' : 'Play'}</button></div>
          ${c.relay ? relayBlock(c, r) : ''}
          ${isDaily ? `<div class="seg mt">${[['thread', `Thread · ${th.total != null ? th.total : th.entries.length}`], ['board', `Board · ${st.finishes}`]].map(([k, n]) => `<button data-pt="${k}" class="${postTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : `<div class="sec">Leaderboard</div>`}
          <div style="margin-top:10px">${body}</div>
          <div style="padding:22px 18px 28px;text-align:center;display:flex;justify-content:center;gap:18px"><button class="link" id="rmx2">${I('remix')} Remix this course</button>${c.hosted && !c.mine ? `<button class="link" id="rep2" style="color:var(--ink3)">${I('flag')} Report</button>` : ''}</div></div>`;
      hydrate(el);
      preview($('#pv', el), c);
      $('#x', el).onclick = () => { SFX.tap(); pop(); };
      $('#go', el).onclick = () => { SFX.tap(); startRun(c); };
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
    function keepRender() { const sc = $('.scroll', el), k = sc ? sc.scrollTop : 0; render(); const sc2 = $('.scroll', el); if (sc2) sc2.scrollTop = k; }
    push(el); render(); el._render = render;
    B.on(ev => { if (el.isConnected && (ev.kind === 'sim' && ev.id === c.id || ev.kind === 'me')) keepRender(); });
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

  root.VA = { vineDraw, get depth() { return stack.length; }, GHOSTS, $, h, esc, fmt, num, pct, I, medal, acornRow, MEDAL_NAME, SFX, push, pop, popAll, toast, toastWhenClear, busy, avatar, hydrate, refresh, openCourse, startRun, openEditor, feedCard, listItem, wireOpen, preview, tutorial, openYou, templateSheet, TEMPLATES };

  // 👑 Today's owner strip, under the hero: who owns this post, how long their reign has held, and what it takes
  function ownStrip(c, r) {
    const ow = B.ownerOf(c), P = B.postLabel(), lost = B.lostPosts();
    const ago = ms => { const m = Math.max(1, Math.round((Date.now() - ms) / 60000)); return m < 60 ? m + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + 'd'; };
    const lostRow = lost.length ? `<div class="own-lost">⚔ <b>u/${esc(lost[0].by)}</b> took your <b>${esc(lost[0].dateStr)}</b> post${lost.length > 1 ? ` <small>+${lost.length - 1} more</small>` : ''}</div>` : '';
    if (!ow) return `<div class="own-strip empty"><span class="os-crown">👑</span><div class="os-tx"><b>Nobody owns ${P} yet</b><small>Finish first and it's yours. Every slower run defends it.</small></div></div>${lostRow}`;
    const def = ow.defenses || 0, reign = ow.since ? ` · ${ago(ow.since)} reign` : '';
    const gap = !ow.mine && r && r.best ? r.best - ow.t : null;
    const right = ow.mine ? `<span class="os-pill mine">Yours</span>` : gap != null && gap > 0 ? `<span class="os-pill">−${gap < 0.01 ? '0.01' : gap.toFixed(2)}s</span>` : `<span class="os-pill">beat ${fmt(ow.t)}</span>`;
    const line2 = ow.mine
      ? `${fmt(ow.t)} · 🛡 ${num(def)} held off${reign}${ow.from ? ` · taken from u/${esc(ow.from)}` : ''}`
      : `owns ${P} · 🛡 ${num(def)} held off${reign}`;
    return `<div class="own-strip${ow.mine ? ' mine' : ''}"><canvas class="av" data-s="34" data-av="${esc(ow.h || 'none')}"></canvas><div class="os-tx"><b>👑 ${ow.mine ? `You own ${P}` : `u/${esc(ow.by)}`}</b><small>${line2}</small></div>${right}</div>${lostRow}`;
  }
  // Inline feed card: powered by ultra-fast /api/splash + lightweight data-splash.js (zero fake counts, zero scroll)
  // The feed card's one-line daily hook, from real data only: "Take it back" if someone beat you, then today's #1 Call-out, or an honest empty state
  function inlineHolder(c) {
    const H0 = B.H || {}, nem = B.nemesis(c), folk = nem ? `<div class="folk in"><span class="nem">☠ ${esc(SOC.nemesisLine(nem))}</span></div>` : '';
    const wrap = (big, small) => `<div class="flb"><div class="holder">${big}<small>${small}</small></div>${folk}</div>`;
    const dv = H0.dive || null;
    // 👑 a post someone took from you leads: it's the reason to come back
    const lost = B.lostPosts()[0];
    if (lost) return wrap(`👑 <b>u/${esc(lost.by)}</b> took your <b>${esc(lost.dateStr)}</b> post`, `Their ${fmt(lost.t)} stands · take it back`);
    if (B.HOSTED && H0.calledOut && B.LOGGED_IN && H0.calledOut.by && H0.calledOut.by !== B.S.me.name) {
      const tb = H0.calledOut;
      return wrap(`⚔ <b>u/${esc(tb.by)}</b> beat your <b>${tb.myT != null ? fmt(tb.myT) : 'ghost'}</b> by <b>${Number(tb.beatBy || 0.01).toFixed(2)}s</b>`, `Take it back · beat ${fmt(tb.t)} to reply in today's thread`);
    }
    // Thread Vines: the social hook leads the feed card whenever a real vine hangs (or names the mechanic when none does)
    const vi = B.vineInfo(), hv = vi && Array.isArray(vi.vines) ? vi.vines : [];
    // 👑 today's post has one owner: the fastest redditor on it. Every slower run is a defense of their reign.
    const ow = B.HOSTED ? B.ownerOf(c) : null;
    if (ow) {
      const P = B.postLabel(), def = ow.defenses || 0, vn = hv.length && !H0.isArchive ? ` · 🌿 ${hv.length}` : '';
      return ow.mine
        ? wrap(`👑 <b>You</b> own ${P}`, `${fmt(ow.t)} · 🛡 ${num(def)} held off${vn} · defend it`)
        : wrap(`👑 <b>u/${esc(ow.by)}</b> owns ${P}`, `🛡 ${num(def)} held off${vn} · beat ${fmt(ow.t)} to take it`);
    }
    if (hv.length && !(B.HOSTED && H0.isArchive)) {
      const top = hv.slice().sort((a, b) => (b.score | 0) - (a.score | 0))[0], fell = (vi.zones || []).reduce((a, z) => a + (z.fell || 0), 0);
      return wrap(`🌿 <b>u/${esc(String(top.by))}</b>'s vine${hv.length > 1 ? ` + ${hv.length - 1} more` : ''} hang${hv.length > 1 ? '' : 's'} today`, `${top.text ? `“${esc(Array.from(top.text).length > 34 ? Array.from(top.text).slice(0, 33).join('').trimEnd() + '…' : top.text)}” · ` : ''}${fell ? `${num(fell)} fell · ` : ''}fall, comment, become the vine`);
    }
    if (B.HOSTED && H0.isArchive && dv && dv.inBreaches > 0) {
      return wrap(`🕳 <b>${num(dv.inBreaches)}</b> ${dv.inBreaches === 1 ? 'redditor' : 'redditors'} crashed into this post`, `Broken through from the next day's Dive`);
    }
    if (B.HOSTED && dv && dv.breaches > 0) {
      const ld = dv.leader;
      const sub = ld ? `Deepest: u/${esc(ld.n)} · ${ld.bedrock ? '🪨 Bedrock' : 'Depth ' + ld.depth} (${fmt(ld.t)})` : `Build momentum to shatter into ${esc(dv.prevDateStr || 'yesterday')}'s post`;
      return wrap(`💥 <b>${num(dv.breaches)}</b> ${dv.breaches === 1 ? 'redditor' : 'redditors'} shattered into <b>${esc(dv.prevDateStr || 'yesterday')}</b>`, sub);
    }
    if (B.HOSTED && H0.holder) {
      const ld = H0.holder, isMe = B.LOGGED_IN && ld.n === B.S.me.name;
      const nTh = H0.threadCount || 0, nB = H0.dailyCount || 0, nAll = H0.allTimeCount || nB;
      if (isMe) return wrap(`You hold ${ld.allTime ? 'the record' : 'today'} at <b>${fmt(ld.t)}</b>`, ld.fromThread ? `${nTh} ${nTh === 1 ? 'ghost' : 'ghosts'} in today's thread · defend your crown` : `Swing fast to shatter into ${esc((dv && dv.prevDateStr) || 'yesterday')}'s post`);
      return ld.fromThread
        ? wrap(`Beat <b>u/${esc(ld.n)}</b>'s <b>${fmt(ld.t)}</b> Call-out`, `👑 #1 of ${nTh} ${nTh === 1 ? 'ghost' : 'ghosts'} · or shatter the wall into ${esc((dv && dv.prevDateStr) || 'yesterday')}`)
        : wrap(`Beat <b>u/${esc(ld.n)}</b>'s <b>${fmt(ld.t)}</b>`, `${nAll || nB} ${(nAll || nB) === 1 ? 'redditor' : 'redditors'} played · shatter the wall into ${esc((dv && dv.prevDateStr) || 'yesterday')}`);
    }
    const prevDate = (dv && dv.prevDateStr) || B.dayInfo(B.curDay() - 1).dateStr;
    return wrap(`Fall. Comment. <b>Become the vine.</b>`, `Your fall comment can hang as a rescue vine · or shatter into ${esc(prevDate)}'s post`);
  }
  if (root.VS_INLINE) {
    const c = B.daily(), r = B.S.runs[c.id], di = B.dayInfo(), dv = (B.H && B.H.dive) || null;
    const prevDate = (dv && dv.prevDateStr) || B.dayInfo(B.curDay() - 1).dateStr;
    const el = h(`<div class="layer inline"><div class="hero" id="hero"><canvas class="cv" id="hero-cv"></canvas><span class="chip">${di.wd} · ${di.dateStr}</span>
        <div class="over"><div class="kick">The Dive · Vineswing</div><h1>${esc(c.title)}</h1><div class="by">Swing through today's post into ${esc(prevDate)}'s</div></div></div>
      ${inlineHolder(c)}
      <div class="pad"><button class="btn" id="b-play">${I('play')} ${r && r.best ? `Dive again · best ${fmt(r.best)}` : 'Play Today\'s Dive'}</button><div class="tiny hint">Hold to swing · let go to fly · grab orange vines if you fall</div></div></div>`);
    app.appendChild(el); hydrate(el); preview($('#hero-cv', el), c);
    if (B.H && B.H.journey) B.H.journey.ready();
    const go = ev => { try { root.VS_HOST && root.VS_HOST.expand ? root.VS_HOST.expand(ev) : location.reload(); } catch (e) { console.error(e); } };
    $('#b-play', el).onclick = go; $('#hero', el).onclick = go;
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
