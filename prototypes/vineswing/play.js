// Vineswing run screen (v2). Hold to grab the nearest pod, keep holding to reel in and whip faster, let go to fly.
// Letting go while travelling 10-35 deg up is a Perfect release: a chime, a boost, and +1 flow (top speed).
// Full-bleed canvas; the only HUD is the clock, the flow pips and Trackmania-style split deltas.
// mode 'play' = a posted course; 'test' = clearing your own draft before you can post it; 'tutorial' = first launch.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB, A = root.VA, SOC = root.VSOC;
  const { $, h, esc, fmt, num, I, medal, MEDAL_NAME, SFX } = A;
  const GHOST_ORDER = ['target', 'pb', 'builder', 'leader'];
  const SPLITS = [0.25, 0.5, 0.75];
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

  function open(c, opts) {
    opts = opts || {};
    const test = opts.mode === 'test', tut = opts.mode === 'tutorial', live = !test && !tut;
    const co = opts.callout || null;
    const coBanner = co ? `⚔ Beat u/${co.by} · ${co.t.toFixed(2)}s${co.rule ? ` · ${B.ruleText(co.rule)}` : ''}` : '';
    const C = live ? B.cc(c) : V.compile(c), th = R.themeOf(c);
    const el = h(`<div class="run${th.night ? ' dark' : ''}">
      <canvas id="cv"></canvas>
      <div class="run-top">
        <button class="rb" id="x" aria-label="Close">${I(test || tut ? 'close' : 'back')}</button>
        <div class="clock"><div class="t" id="clk">0.00</div><div class="flow" id="flow">${'<i></i>'.repeat(V.FLOWMAX)}</div>${co ? `<div class="rule" id="rule">${esc(coBanner)}</div>` : ''}<div class="split" id="split"></div></div>
        <div class="rcol"><button class="rb" id="rs" aria-label="Restart">${I('restart')}</button>${live ? `<button class="rb gh" id="gh" aria-label="Ghost runners">${I('ghost')}</button>` : ''}</div>
      </div>
      <div class="run-hint" id="hint"></div>
    </div>`);
    A.push(el, () => {
      alive = false; SFX.setWind(0); SFX.setFlow && SFX.setFlow(0); SFX.music('menu');
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', up);
      if (live && attemptsSinceSubmit > 0 && !finished && s.started) B.submitRun(c, { done: false, tries: attemptsSinceSubmit });
      if (!finished && s.started && B.H && B.H.journey) B.H.journey.end(false);
      opts.onClose && opts.onClose();
    });
    const cv = $('#cv', el), ctx = cv.getContext('2d');
    let alive = true, padOn = false; const startPad = () => { if (padOn) return; padOn = true; setTimeout(() => alive && SFX.music('run'), 80); };

    // ghosts: calm by default. In an explicit rival/call-out/gold duel show ONLY that 1 ghost; otherwise keep top ticks for up to 3 and draw only 1 focused rival on screen
    let GH = [];
    const goldOnly = !!opts.goldOnly;
    const duelMode = !!(opts.rival || co || goldOnly);
    if (live) {
      try {
        const all = B.ghosts(c, opts.rival, co);
        if (goldOnly) GH = all.filter(g => g.kind === 'builder').slice(0, 1);
        else if (duelMode) GH = all.filter(g => g.kind === 'target').slice(0, 1);
        else GH = GHOST_ORDER.map(k => all.find(g => g.kind === k)).filter(Boolean).slice(0, 3);
      } catch (e) { console.error(e); }
    }
    if (test && opts.prevPlan) { const g = V.runPlan(C, opts.prevPlan, { path: true }); GH = [{ label: 'your last clear', hat: B.S.me.hat, path: g.path, done: g.done, t: g.t, col: '#3f8a42', kind: 'pb' }]; }
    // relay: which part kills the most people (shown on each part's marker)
    let relayKill = null;
    if (live && c.relay) { const fa = B.fallsAll(c), tot = fa.reduce((q, f) => q + f.n, 0) || 1, sg = c.relay.segs; relayKill = sg.map((g, i) => Math.round(100 * fa.filter(f => f.x >= g.x0 && (i === sg.length - 1 || f.x < sg[i + 1].x0)).reduce((q, f) => q + f.n, 0) / tot)); }
    const falls = live ? B.falls(c) : [];
    // today's real Nemesis Vine (social cue: shown only while ghost runners are on, so learners get a clean canopy)
    const nem = live ? B.nemesis(c) : null, nemHook = nem && C.hooks[nem.hk] ? C.hooks[nem.hk] : null;
    let nemCleared = false, heldHk = -1;
    const ghostAt = (g, t) => R.pathAt(g.path, t);
    // ghost runners can be switched off (and are off while you're still learning); explicit duels force the 1 rival ghost on
    const learning0 = live && !duelMode && A.GHOSTS.pref == null && A.GHOSTS.learning;
    let ghostsOn = !live || duelMode || A.GHOSTS.on;
    // split reference: your best if you have one, otherwise whoever you're chasing, otherwise the builder
    const ref = GH.find(g => g.kind === 'pb' && g.done) || GH.find(g => g.kind === 'target' && g.done) || GH.find(g => g.kind === 'builder' && g.done) || null;
    const splitX = SPLITS.map(f => V.START.x + (C.len - V.START.x) * f);
    const refT = ref ? splitX.map(x => { for (let i = 0; i < ref.path.length; i += 3) if (ref.path[i] >= x) return i / 3 / 30; return null; }) : [];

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

    let s = V.newState(); if (opts.practice) { s.x = opts.practice.x; s.y = opts.practice.y; }
    let hold = false, lastHold = false, n = 0, log = [], tries = [], swarm = null, acc = 0, attempts = 1, attemptsSinceSubmit = 1, deadT = 0, finished = false, hitstop = 0, slow = 1;
    let pvx = s.x, pvy = s.y, rotD = 0, snapCam = true, W = 0, H = 0, dpr = 1, k = 0.6, camX = 0, camY = -300, trail = [], parts = [], pops = [], rings = [], shake = 0, squash = {}, hookFlash = 0, vineU = 1, wob = 0, stretch = 0, splitI = 0, lastSplit = null, fade = 0, tutStep = 0;
    let sweetFired = false, ghostWasBehind = false, ghostPassedAt = -1, postedCoId = null;
    const myRun = live && B.S.runs[c.id];
    function reset() { if (live && !duelMode) ghostsOn = A.GHOSTS.on; s = V.newState(); if (opts.practice) { s.x = opts.practice.x; s.y = opts.practice.y; } hold = false; auto = null; lastHold = false; n = 0; log = []; trail.length = 0; deadT = 0; parts.length = 0; rings.length = 0; splitI = 0; slow = 1; hitstop = 0; vineU = 1; pvx = s.x; pvy = s.y; rotD = 0; sweetFired = false; ghostWasBehind = false; ghostPassedAt = -1; nemCleared = false; heldHk = -1; setSplit(null); fade = 1; snapCam = true; SFX.setFlow && SFX.setFlow(0); if (typeof ruleEl !== 'undefined' && ruleEl && co) { lastRule = ''; ruleEl.className = 'rule'; ruleEl.textContent = coBanner; } }
    function resize() { const r = el.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; }
    new ResizeObserver(resize).observe(el);

    // input: press and hold anywhere (snappy 60ms retry after thorns)
    const down = e => { if (finished || e.target.closest('.rb') || e.target.closest('.shade')) return; SFX.unlock(); startPad(); try { el.setPointerCapture(e.pointerId); } catch (er) { } if (s.dead && deadT > 0.06) { attempts++; attemptsSinceSubmit++; routeArr = []; reset(); fade = 0.5; } hold = true; if (!s.started) SFX.start(); if (e.cancelable) e.preventDefault(); };
    const up = () => { hold = false; };
    const desk = !!(root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)').matches);
    const kd = e => { if (e.code === 'Space' && !e.repeat && !finished) { SFX.unlock(); startPad(); if (s.dead && deadT > 0.06) { attempts++; attemptsSinceSubmit++; routeArr = []; reset(); fade = 0.5; } hold = true; if (!s.started) SFX.start(); e.preventDefault(); } if (e.code === 'KeyR') restart(); };
    const ku = e => { if (e.code === 'Space') hold = false; };
    el.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', up);
    function restart() { if (finished) { const d = el.querySelector('.shade'); if (d) again(d); return; } if (s.started) { attempts++; attemptsSinceSubmit++; } reset(); }
    $('#rs', el).onclick = e => { e.stopPropagation(); SFX.tap(); restart(); };
    $('#x', el).onclick = e => { e.stopPropagation(); SFX.tap(); A.pop(); };
    const ghBtn = $('#gh', el), ghPaint = () => ghBtn && ghBtn.classList.toggle('off', !ghostsOn); ghPaint();
    if (ghBtn) ghBtn.onclick = e => { e.stopPropagation(); SFX.tap(); ghostsOn = !ghostsOn; A.GHOSTS.set(ghostsOn); ghPaint(); A.toast(ghostsOn ? `${I('ghost')} Ghost runners on` : `${I('ghost')} Ghost runners off · their marks stay on the top line`, '', 1800); };

    const clk = $('#clk', el), flowEl = $('#flow', el), splitEl = $('#split', el), hintEl = $('#hint', el);
    let lastFlow = -1;
    function setSplit(d) { if (d == null) { splitEl.className = 'split'; return; } splitEl.textContent = (d < 0 ? '−' : '+') + Math.abs(d).toFixed(2); splitEl.className = 'split on ' + (d < 0 ? 'ahead' : 'behind'); clearTimeout(setSplit.t); setSplit.t = setTimeout(() => splitEl.className = 'split', 1500); }
    function hint(text) { if (hintEl.dataset.t === (text || '')) return; hintEl.dataset.t = text || ''; hintEl.innerHTML = text || ''; hintEl.classList.toggle('on', !!text); }
    const ruleEl = $('#rule', el); let lastRule = '';
    function hud() {
      clk.textContent = s.t.toFixed(2);
      if (ruleEl && co && co.rule && s.started) {
        const L = B.ruleLive(co.rule, { hooks: s.nHooks, bounces: s.nBounce, perfects: s.perfects, whips: s.nWhip, acorns: s.acorns });
        const txt = `⚔ ${L.state === 'broken' ? '✗ ' : L.state === 'ok' ? '✓ ' : ''}${L.text} · beat ${co.t.toFixed(2)}s`;
        if (txt !== lastRule) { lastRule = txt; ruleEl.textContent = txt; ruleEl.className = 'rule ' + L.state; }
      }
      if (s.flow !== lastFlow) { lastFlow = s.flow; SFX.setFlow && SFX.setFlow(s.flow); flowEl.querySelectorAll('i').forEach((p, i) => p.classList.toggle('on', i < s.flow)); flowEl.classList.toggle('hot', s.flow >= 3); }
      if (!s.started && !finished && deadT === 0) {
        if (tut) hint(desk ? '<b>Hold</b> mouse or Space to grab the vine' : '<b>Hold</b> anywhere to grab the vine');
        else hint(attempts === 1 && !(myRun && myRun.best) ? (desk ? '<b>Hold</b> mouse or Space to swing · let go to fly' : '<b>Hold</b> to swing · let go to fly') : '');
      } else if (tut && !finished) {
        // simplified 10-second tutorial: teach ONLY hold -> swing up -> let go on gold
        if (s.hook >= 0) hint(V.grade(s.vx, s.vy) === 2 ? '<b>Let go!</b>' : 'Keep holding… wait for gold…');
        else if (tutStep > 0) hint('<b>Hold</b> again for the next pod');
        else hint('');
      } else if (live && !finished && !s.dead) {
        // first-encounter contextual 1-line hints on real courses (shown once per mechanic, never nags twice)
        const tips = B.S.seenTips || {};
        const nearKnot = !tips.knot && C.knots.find(k0 => k0.x > s.x - 40 && k0.x < s.x + 320);
        const nearMush = !tips.mush && C.mush.find(m0 => m0.x > s.x - 40 && m0.x < s.x + 360);
        const nearFork = !tips.fork && C.fork && s.x > C.fork.x - 760 && s.x < C.fork.x - 60;
        const onTwig = !tips.twig && s.hook >= 0 && C.hooks[s.hook] && C.hooks[s.hook].tw != null;
        if (onTwig) { hint('<b>Twig!</b> Let go quick before it snaps'); B.markTip('twig'); }
        else if (nearKnot) { hint('Keep holding: the vine <b>wraps the knot</b> to whip'); if (s.x > nearKnot.x) B.markTip('knot'); }
        else if (nearMush) { hint('<b>Hold mid-air</b> to curl onto mushrooms for a super bounce'); if (s.x > nearMush.x) B.markTip('mush'); }
        else if (nearFork) { hint(`Fork ahead: <b>${esc(C.fork.hi)}</b> is faster · ${esc(C.fork.lo)} is safer`); if (s.x > C.fork.x - 120) B.markTip('fork'); }
        else hint('');
      } else hint('');
    }

    function onFinish() {
      finished = true; hold = false; slow = 0.25;
      const plan = opts.practice ? null : V.planFromLog(C, log), check = opts.practice ? null : V.runLog(C, log);
      if (check && (!check.done || Math.abs(check.t - s.t) > 1e-6)) console.warn('replay mismatch', check.t, s.t);
      const res = { done: true, t: s.t, plan, log: log.slice(), acornMask: s.acorns, fork: s.fork || 0, tries: attemptsSinceSubmit, perfects: s.perfects, stats: { hooks: s.nHooks, bounces: s.nBounce, perfects: s.perfects, whips: s.nWhip, acorns: s.acorns } };
      if (!opts.practice) startSwarm(log.slice());
      setTimeout(() => { slow = 1; (opts.practice ? practiceCard : test ? testCard : tut ? tutCard : playCard)(res); if (learning0 && !opts.practice && A.GHOSTS.pref == null) setTimeout(() => alive && A.toast(`${I('ghost')} First finish! Rival ghost is on now. Switch it off any time with the ghost button.`, '', 4200), 1200); }, 700);
    }

    // ---------- the swarm: every attempt you made, replayed at once (Super Meat Boy style) ----------
    function startSwarm(win) {
      const all = tries.slice(-18), w = V.runLog(C, win, { path: true });
      swarm = { runs: all, win: w, t0: performance.now() + 900, dur: Math.max(w.t, ...all.map(r => r.t)) + 0.6, snapped: false };
    }
    function drawSwarm(now, v) {
      const t = Math.max(0, (now - swarm.t0) / 1000);
      for (const r of swarm.runs) {
        const q = R.pathAt(r.path, t);
        if (q.end) { if (!r.done) { const a = Math.min(1, (t * 30 - r.path.length / 3) / 6); ctx.globalAlpha = 0.75 * Math.max(0, a); ctx.strokeStyle = '#c8452f'; ctx.lineWidth = 3; const X = v.X(q.x), Y = v.Y(q.y), z = 7; ctx.beginPath(); ctx.moveTo(X - z, Y - z); ctx.lineTo(X + z, Y + z); ctx.moveTo(X + z, Y - z); ctx.lineTo(X - z, Y + z); ctx.stroke(); ctx.globalAlpha = 1; } continue; }
        if (q.hk >= 0 && C.hooks[q.hk]) { const [px, py] = V.hookPos(C.hooks[q.hk], t); R.vine(ctx, v, px, py, q.x, q.y, 0.3, '#ffffff'); }
        R.hedgehog(ctx, v, q.x, q.y, q.x / V.R, 0.85, 0.45, { tint: th.night ? '#cbb7a0' : null });
      }
      const w = R.pathAt(swarm.win.path, t);
      if (w.hk >= 0 && C.hooks[w.hk]) { const [px, py] = V.hookPos(C.hooks[w.hk], t); R.vine(ctx, v, px, py, w.x, w.y, 1); }
      R.hedgehog(ctx, v, w.x, w.y, w.x / V.R, 1, 1, { hat: B.S.me.hat });
    }

    // ---------- finish cards ----------
    function shade(html) { const d = h(`<div class="shade"><div class="sheet fin">${html}</div></div>`); el.appendChild(d); return d; }
    function again(d) { d.remove(); finished = false; attempts++; attemptsSinceSubmit = 1; reset(); }
    function playCard(res) {
      const out = B.submitRun(c, res); attemptsSinceSubmit = 0;
      if (B.H && B.H.journey) B.H.journey.end(true, true, Math.round(10000 / Math.max(0.5, res.t)));
      const r = B.S.runs[c.id], ahead = B.rivalFor(c, r.best);
      const m = B.medalFor(c, res.t);
      const beat = B.beatableCallout(c, res, co);
      if (m === 3 || (beat && beat.won && co)) SFX.gold(); else SFX.finish();
      const delta = out.prev ? res.t - out.prev : null;
      const next = B.list('hot').find(x => x.id !== c.id && !(B.S.runs[x.id] && B.S.runs[x.id].best));
      const wonCallout = !!(co && beat && beat.won);
      const callTarget = beat && beat.won ? beat.target : null;
      const callDiff = callTarget ? Math.max(0.01, callTarget.t - res.t).toFixed(2) : '';
      // where this run lands in today's REAL thread: crown, rivalry round (same helper the server formats the comment with)
      const duelT = callTarget || co || null;
      const meta = B.canCallout(c) || co ? B.duelMeta(c, res.t, callTarget) : null;
      const dethrone = meta && meta.dethroned;
      const headline = wonCallout ? (dethrone && dethrone.n === co.by ? `Dethroned u/${co.by} by ${callDiff}s!` : `You beat u/${co.by} by ${callDiff}s!`) : out.overtook ? `Passed ${B.who(out.overtook)}!` : out.beatBuilder ? 'You beat the builder' : out.newBest && out.prev ? 'New best' : MEDAL_NAME[m];
      const fk = B.forkStats(c);
      const fkNote = fk && res.fork ? (res.fork === 1 ? fk.hiLabel : fk.loLabel) : '';
      const subBits = [
        m < 3 ? `Gold under ${fmt(c.builderT)}` : '',
        fkNote,
        B.rankText(c),
      ].filter(Boolean).join(' · ');

      // Block 2: one calm rival / call-out status line (never repeats the headline!)
      let rivalHtml = '';
      if (co && beat) {
        if (wonCallout) {
          rivalHtml = duelBits(meta, co);
        } else if (!beat.okRule) {
          rivalHtml = `<div class="fin-chase">${I('skull')} Rule broken: <b>${esc(B.ruleText(co.rule))}</b>. Try again.</div>`;
        } else {
          rivalHtml = `<div class="fin-chase">${I('target')} <b>${Math.max(0.01, res.t - co.t).toFixed(2)}s</b> short of <b>u/${esc(co.by)}</b></div>`;
        }
      } else if (out.overtook) {
        rivalHtml = `<div class="fin-rival won"><div class="tx">${I('crown')} Passed <b>${esc(B.who(out.overtook))}</b> by <b>${out.overtook.by < 0.01 ? 'a hair' : out.overtook.by.toFixed(2) + 's'}</b>${ahead ? ` · next: <b>${esc(B.who(ahead))}</b>` : ''}</div>${ahead ? `<button class="rb2" id="race-rv">Race</button>` : ''}</div>`;
      } else if (ahead) {
        rivalHtml = `<div class="fin-rival"><div class="tx">${I('target')} <b>${(r.best - ahead.t) < 0.01 ? 'A hair' : (r.best - ahead.t).toFixed(2) + 's'}</b> behind <b>${esc(B.who(ahead))}</b></div><button class="rb2" id="race-rv">Race</button></div>`;
      } else {
        rivalHtml = `<div class="fin-chase">${I('crown')} Fastest on this course</div>`;
      }
      if (!co && callTarget) rivalHtml = duelBits(meta, callTarget) || rivalHtml;

      // Block 4: ONE unmistakable Call-out CTA (daily Course of the Day only — keeps today's thread focused)
      const canCallout = B.canCallout(c);
      const calloutHtml = canCallout ? `<div class="fin-callout">
        <button class="btn gold${callTarget ? ' hot' : ''}" id="b-co">${callTarget ? `${dethrone ? '👑' : '⚔'} Reply with your ghost` : `${I('comment')} Post ghost to today's thread`}</button>
        <div class="co-sub">${callTarget ? `Lands under u/${esc(callTarget.by)}'s comment · −${callDiff}s${meta && meta.rally >= 2 ? ` · round ${meta.rally}` : ''}` : meta && meta.first ? `Be the first ghost in today's thread` : `Drop your verified run in today's thread for redditors to race`}</div>
      </div>` : (B.HOSTED && !B.LOGGED_IN && c.id === B.dailyId() ? `<div class="fin-callout"><div class="co-sub">Log in on Reddit to drop your verified ghost in today's thread.</div></div>` : '');

      const d = shade(`<div class="fin-head">${medal(m, true)}<div><div class="fin-k">${esc(headline)}</div><div class="fin-sub">${esc(subBits)}</div></div></div>
        <div class="fin-time">${res.t.toFixed(2)}<small>s</small>${delta != null ? `<span class="fin-d ${delta < 0 ? 'good' : ''}">${delta < 0 ? '−' + Math.abs(delta).toFixed(2) : 'best ' + r.best.toFixed(2)}</span>` : ''}</div>
        <div class="fin-stats"><span>${res.tries} ${res.tries === 1 ? 'try' : 'tries'}</span><span>${res.perfects} perfect</span>${C.acorns.length ? `<span>${V.bits(res.acornMask)}/${C.acorns.length} acorns</span>` : ''}</div>
        ${rivalHtml}
        ${duelT && duelT.log ? duelHtml(res, duelT) : stripHtml(res.log)}
        ${calloutHtml}
        <div class="fin-btns"><button class="btn" id="ag">${I('restart')} Retry</button>${c.relay ? `<button class="btn alt" id="ext-rl">${I('plus')} Add Part ${c.relay.part + 1}</button>` : next ? `<button class="btn alt" id="nx">Next ${I('next')}</button>` : ''}</div>
        <div class="fin-links"><button id="lb">${I('people')} Board</button><button id="cp">${I('copy')} Share</button></div>`);

      if (out.newHat) A.toastWhenClear(`${I('sparkle')} New hat unlocked — check You`, 'lv', 3000);
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      if ($('#race-rv', d) && ahead) $('#race-rv', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => open(c, { mode: 'play', rival: ahead.n }), 180); };
      if ($('#ext-rl', d)) $('#ext-rl', d).onclick = () => { SFX.tap(); A.pop(); const dr = B.extendRelay(c); if (dr) setTimeout(() => root.VE.open(dr), 180); else A.toast('This relay has reached its max length'); };
      if (next && $('#nx', d)) $('#nx', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => open(next, { mode: 'play' }), 200); };
      $('#lb', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => A.openCourse(c, { focus: 'board' }), 200); };
      if ($('#b-co', d)) $('#b-co', d).onclick = () => { SFX.tap(); calloutSheet(c, C, res, callTarget, $('#b-co', d)); };
      $('#cp', d).onclick = () => {
        const txt = shareText(c, C, r);
        const sharePayload = postedCoId ? { c: c.id, co: postedCoId } : { c: c.id };
        if (B.H && B.H.share) { B.H.share({ title: `Beat my ${fmt(r.best)} on ${c.title}`, text: txt, data: JSON.stringify(sharePayload) }).catch(() => { }); return; }
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => A.toast(`${I('check')} Copied!`)).catch(() => A.toast('Copy failed'));
      };
    }

    // head-to-head: your swings vs theirs, square by square (both straight from verified input logs)
    function duelHtml(res, tg) {
      const mine = V.runStrip(C, res.log), theirs = V.runStrip(C, tg.log), won = Math.round(res.t * 100) < Math.round(tg.t * 100);
      const row = (who, keys, t, me, win) => `<div class="dr${me ? ' me' : ''}${win ? ' win' : ''}"><b>${who}</b><span class="ds">${SOC.stripRow(keys, 24)}</span><span class="dt">${t.toFixed(2)}</span></div>`;
      return `<div class="duel" title="Green: perfect release · yellow: good · white: loose">${row('You', mine, res.t, true, won)}${row('u/' + esc(tg.by), theirs, tg.t, false, !won)}</div>`;
    }
    function duelBits(meta, tg) {
      if (!meta || !tg) return '';
      const d = meta.dethroned, bits = [];
      if (d && d.n !== tg.by) bits.push(`👑 And you take #1 from <b>u/${esc(d.n)}</b>`);
      else if (d) bits.push(`👑 <b>New #1</b> in today's thread`);
      if (meta.rally >= 2) bits.push(`🔁 Round <b>${meta.rally}</b> vs u/${esc(tg.by)}`);
      return bits.length ? `<div class="fin-chase duel-note">${bits.join(' · ')}</div>` : '';
    }
    function calloutPreview(c, C, res, target, rule) {
      const m = B.medalFor(c, res.t), medalE = ['', '🌿', '🥈', '🥇'][m] || '🌿';
      const fk = B.forkStats(c);
      const lbl = fk && res.fork ? (res.fork === 1 ? fk.hiLabel : fk.loLabel) : '';
      const route = lbl ? (fk.total >= 2 ? `${lbl} (${res.fork === 1 ? fk.hiPct : fk.loPct}%)` : lbl) : '';
      const effRule = target && target.rule ? target.rule : rule;
      return SOC.calloutText({
        t: Math.round(res.t * 1000) / 1000, title: c.title, medal: medalE, me: B.S.me.name, meta: B.duelMeta(c, res.t, target), now: Date.now(),
        target: target ? { by: target.by, t: target.t } : null, mine: V.runStrip(C, res.log), theirs: target && target.log ? V.runStrip(C, target.log) : null,
        route, acorns: C.acorns.length ? { got: V.bits(res.acornMask || 0), total: C.acorns.length } : null, perfects: res.perfects || 0,
        rule: effRule ? B.ruleText(effRule) : '', nemesis: B.nemesis(c),
      });
    }
    // the comment as Reddit will render it: **bold**, *italic*, line and paragraph breaks
    const mdLite = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/ {2}\n/g, '<br>').replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

    function calloutSheet(c, C, res, target, triggerBtn) {
      const earned = (!target || !target.rule) ? B.rulesFor(c, res.stats).slice(0, 2) : [];
      let picked = target && target.rule ? target.rule : null;
      const md = h(`<div class="modal"><div class="sheet">
        <h2>${target ? `⚔ Reply to u/${esc(target.by)}` : `Post ghost to thread`}</h2>
        <div class="tiny mt2">Preview of your Reddit comment</div>
        <div class="share-pv" id="co-pv"></div>
        ${earned.length ? `<div class="tiny mt2">Optional style tag for anyone racing you:</div>
          <div class="chips" id="co-chips"><button data-ci="-1" class="on">None</button>${earned.map((r0, i) => `<button data-ci="${i}">${esc(B.ruleText(r0))}</button>`).join('')}</div>` : ''}
        <div class="sh-btns mt"><button class="btn gold" id="co-go">${target ? `⚔ Reply to u/${esc(target.by)}` : `${I('comment')} Post to thread`}</button><button class="btn alt" id="co-cn">Cancel</button></div>
        <div class="tiny mt2" style="text-align:center">${B.HOSTED ? `Posted from u/${esc(B.S.me.name)} · verified ghost` : 'Offline mode: adds your ghost to Today\'s Thread locally'}</div>
      </div></div>`);
      el.appendChild(md);
      const paintPv = () => { $('#co-pv', md).innerHTML = mdLite(calloutPreview(c, C, res, target, picked)); };
      paintPv();
      md.querySelectorAll('[data-ci]').forEach(b => b.onclick = () => {
        SFX.pick();
        const idx = +b.dataset.ci;
        picked = idx < 0 ? null : earned[idx];
        md.querySelectorAll('[data-ci]').forEach(x => x.classList.toggle('on', x === b));
        paintPv();
      });
      $('#co-cn', md).onclick = () => md.remove();
      $('#co-go', md).onclick = () => {
        SFX.tap();
        const goBtn = $('#co-go', md); goBtn.disabled = true; goBtn.textContent = 'Posting…';
        B.postCallout(c, res.log, target, picked, r2 => {
          md.remove();
          if (r2 && r2.ok) {
            SFX.place();
            if (r2.entry && r2.entry.id) postedCoId = r2.entry.id;
            if (B.H && B.H.journey) B.H.journey.interact('callout');
            if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.style.opacity = 0.55; triggerBtn.innerHTML = `${I('check')} ${target ? `Replied to u/${esc(target.by)}` : 'Posted in thread'}`; }
            const de = r2 && r2.entry && r2.entry.dethroned;
            A.toast(de ? `👑 You took #1 from u/${esc(de.n)}!` : target ? `⚔ Replied to u/${esc(target.by)} with your ghost!` : `${I('check')} Your ghost is live in Today's Thread`, 'lv', 3000);
          } else {
            A.toast(r2 && r2.error ? `Not posted: ${esc(r2.error)}` : "Couldn't reach Reddit. Try again", '', 3000);
          }
        });
      };
    }

    // the run as a row of symbols: a square per swing (green = perfect release, yellow = good, white = loose), 🍄 bounce, 🌀 whip
    const STRIP = SOC.STRIP;
    function strip(log) { if (!log || !V.runStrip) return ''; const a = V.runStrip(C, log).map(k => STRIP[k]); return a.length > 12 ? a.slice(0, 12).join('') + '\n' + a.slice(12, 24).join('') : a.join(''); }
    function stripHtml(log) { const t = strip(log); return t ? `<div class="fin-strip" title="Green: perfect release · yellow: good · white: loose">${t.replace('\n', '<br>')}</div>` : ''; }
    function shareText(c, C, r) {
      const isDaily = c.id === B.dailyId(), di = B.dayInfo(), kind = B.kindOf(c), tier = B.tierOf(c);
      const head = isDaily ? `Vineswing · Course of the Day · ${di.wd}${di.tier ? ' · ' + di.tier.name : ''}\n${c.title}` : `Vineswing · ${c.title}${kind ? ' · ' + kind.name : ''}${tier ? ' · ' + tier.name : ''}`;
      const medalE = ['', '🌿', '🥈', '🥇'][r.medal] || '', nAc = C.acorns.length;
      const fk = B.forkStats(c);
      const fkTxt = fk && r.fork ? `${r.fork === 1 ? fk.hiLabel : fk.loLabel}` : '';
      const rank = B.rankText(c);
      const l2 = [`${medalE} ${fmt(r.best)}`, fkTxt, nAc && r.acorns ? `🌰 ${r.acorns}/${nAc}` : '', `${r.tries} ${r.tries === 1 ? 'try' : 'tries'}`].filter(Boolean).join(' · ');
      const l4 = [rank, B.S.me.streak ? '🔥' + B.S.me.streak : ''].filter(Boolean).join(' · ');
      return [head, l2, strip(r.log), l4].filter(Boolean).join('\n');
    }
    let farX = 0, tslow = 1; // farX: farthest you've fallen this session, marked on the progress line
    function testCard(res) {
      SFX.finish();
      const prev = opts.prevT, better = !prev || res.t < prev;
      const d = shade(`<div class="fin-head">${medal(3, true)}<div><div class="fin-k">Cleared</div><div class="fin-sub">${better ? 'This is your builder time' : 'Your earlier clear was faster'}</div></div></div>
        <div class="fin-time">${res.t.toFixed(2)}<small>s</small>${prev ? `<span class="fin-d ${better ? 'good' : ''}">${better ? '−' + (prev - res.t).toFixed(2) : 'clear ' + prev.toFixed(2)}</span>` : ''}</div>
        <div class="fin-chase">Players get gold only by beating this time.</div>
        <div class="fin-btns"><button class="btn" id="tpost">${I('sparkle')} Post it</button><button class="btn alt" id="ag">${I('restart')} Faster</button></div>
        <div class="fin-links"><button id="ed">${I('edit')} Keep editing</button></div>`);
      opts.onClear && opts.onClear(better ? res : null, res, routeArr.slice());
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#ed', d).onclick = () => { SFX.tap(); A.pop(); };
      $('#tpost', d).onclick = () => { SFX.tap(); A.pop(); setTimeout(() => opts.onPost && opts.onPost(), 200); };
    }
    function practiceCard(res) {
      SFX.finish();
      const d = shade(`<div class="fin-head">${medal(1, true)}<div><div class="fin-k">Practice clear</div><div class="fin-sub">From the middle of the course</div></div></div>
        <div class="fin-chase">To post it, clear it from the stump.</div>
        <div class="fin-btns"><button class="btn" id="ag">${I('restart')} Again</button><button class="btn alt" id="ed">${I('edit')} Back to editing</button></div>`);
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#ed', d).onclick = () => { SFX.tap(); A.pop(); };
    }
    function tutCard(res) {
      SFX.gold();
      if (B.H && B.H.journey) B.H.journey.end(true, true, 100);
      const d = shade(`<div class="fin-head">${medal(3, true)}<div><div class="fin-k">You've got it</div><div class="fin-sub">${res.perfects} perfect releases</div></div></div>
        <div class="fin-time">${res.t.toFixed(2)}<small>s</small></div>
        <div class="fin-chase">A new Course of the Day every day — beat a ghost in today's thread to call them out.</div>
        <div class="fin-btns"><button class="btn" id="go">Play today's course ${I('next')}</button><button class="btn alt" id="ag">${I('restart')} Again</button></div>`);
      $('#ag', d).onclick = () => { SFX.tap(); again(d); };
      $('#go', d).onclick = () => { SFX.tap(); A.pop(); opts.onDone && opts.onDone(); };
    }

    // ---------- loop ----------
    let last = performance.now(), routeArr = [];
    const PERF = root.__vpPerf = { frames: [] };
    function frame(now) {
      if (!alive) return;
      const pf0 = performance.now(), mark = {};
      const rdt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!W || !H) { resize(); if (!W || !H) { requestAnimationFrame(frame); return; } }
      // tutorial: time eases down to 40% inside the Perfect window on the first swings, so a new player can see it and nail it
      const want = tut && !finished && s.hook >= 0 && s.x < 900 && V.grade(s.vx, s.vy) === 2 ? 0.4 : 1; tslow += (want - tslow) * Math.min(1, rdt * 14);
      const dt = rdt * slow * tslow;
      if (hitstop > 0) hitstop -= rdt;
      else if (!finished) acc += rdt * tslow;
      while (acc >= V.DT) {
        acc -= V.DT;
        if (auto) hold = auto.hold;
        if (!s.started && !hold) { acc = 0; break; }
        if (s.dead || s.done) { acc = 0; break; }
        if (hold !== lastHold) { log.push(n); lastHold = hold; }
        pvx = s.x; pvy = s.y; const hk0 = s.hook, ev = V.step(C, s, hold); n++;
        if (n % 4 === 0) routeArr.push(Math.round(s.x), Math.round(s.y));
        if (auto) auto.after(ev);
        if (ev === 'hook') {
          SFX.hook(); hookFlash = 1; vineU = 0; wob = 1; stretch = 0.18; sweetFired = false; buzz(6); heldHk = s.hook;
          if (nemHook && ghostsOn && !nemCleared && C.hooks[s.hook] && C.hooks[s.hook].x > nemHook.x) { nemCleared = true; pops.push({ x: s.x, y: s.y - 50, text: `☠ Beat Vine #${nem.vine}!`, col: '#8e2f3a', t: 0, small: true }); }
        }
        else if (ev === 'wrap') { SFX.wrap(); buzz(8); const c0 = s.wraps[s.wraps.length - 1]; rings.push({ x: c0[0], y: c0[1], t: 0, d: 0.35, col: '#ffffff', r0: 8, r1: 34 }); stretch = 0.2; }
        else if (ev === 'whip') { SFX.whip(s.flow); hitstop = Math.max(hitstop, 0.022); buzz(14); const c0 = s.wraps[s.wraps.length - 1]; rings.push({ x: c0[0], y: c0[1], t: 0, d: 0.45, col: '#ffd45e', r0: 10, r1: 60 }); for (let i = 0; i < 10; i++) parts.push({ x: c0[0], y: c0[1], vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.5) * 300, t: 0, d: 0.5, col: i % 2 ? '#ffd45e' : '#fff3c4', r: 2.5 }); pops.push({ x: c0[0], y: c0[1] - 36, text: 'Whip!', col: '#b07b00', t: 0, small: true }); stretch = 0.26; }
        else if (ev === 'superbounce') { SFX.superbounce(); hitstop = Math.max(hitstop, 0.026); C.mush.forEach((m, i) => { if (Math.abs(s.x - m.x) < 70) squash[i] = 1.4; }); shake = 6; stretch = 0.32; pops.push({ x: s.x, y: s.y - 46, text: 'Super bounce', col: '#a3392b', t: 0, small: true }); for (let i = 0; i < 14; i++) parts.push({ x: s.x, y: s.y + 20, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 300, t: 0, d: 0.6, col: i % 2 ? '#d4412f' : '#ffffff', r: 3 }); }
        else if (ev === 'release') {
          const sp = Math.min(1, Math.hypot(s.vx, s.vy) / 1400);
          if (s.grade === 2) {
            SFX.perfect(s.flow); buzz(12);
            rings.push({ x: s.x, y: s.y, t: 0, d: 0.5, col: s.flow >= 3 ? '#ffd45e' : '#ffffff', r0: 14, r1: 70 });
            for (let i = 0; i < 10; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 260 - s.vx * 0.15, vy: (Math.random() - 0.5) * 260 - s.vy * 0.15, t: 0, d: 0.55, col: i % 2 ? '#ffd45e' : '#9ee07f', r: 2.5 + Math.random() * 2, leaf: true });
            pops.push({ x: s.x, y: s.y - 40, text: s.flow >= 2 ? `Perfect ×${s.flow}` : 'Perfect', col: s.flow >= 3 ? '#b07b00' : '#2f6e32', t: 0, small: true });

          } else {
            SFX.release(sp);
            if (s.grade === 1) rings.push({ x: s.x, y: s.y, t: 0, d: 0.35, col: '#ffffff', r0: 10, r1: 40 });
          }
          if (tut && s.grade >= 1 && tutStep < 2) tutStep++;
          for (let i = 0; i < 5; i++) parts.push({ x: s.x, y: s.y, vx: -s.vx * 0.1 + (Math.random() - 0.5) * 80, vy: -s.vy * 0.1 + (Math.random() - 0.5) * 80, t: 0, d: 0.4, col: '#7fbf5a', r: 2.5 });
        }
        else if (ev === 'snap') { SFX.snap(); buzz(20); const hk = C.hooks[hk0]; if (hk) for (let i = 0; i < 8; i++) parts.push({ x: hk.x, y: hk.y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 150, t: 0, d: 0.9, col: '#c8a77a', r: 3 }); pops.push({ x: s.x, y: s.y - 40, text: 'snap!', col: '#8a5a36', t: 0, small: true }); }
        else if (ev === 'bounce') { SFX.bounce(); C.mush.forEach((m, i) => { if (Math.abs(s.x - m.x) < 70) squash[i] = 1; }); shake = 3; stretch = 0.25; }
        else if (ev === 'boost') { SFX.boost(); shake = 4; for (let i = 0; i < 16; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 300 - s.vx * 0.2, vy: (Math.random() - 0.5) * 300, t: 0, d: 0.6, col: '#8fd27e', r: 3 + Math.random() * 3 }); }
        else if (ev === 'acorn') { SFX.acorn(); pops.push({ x: s.x, y: s.y - 40, text: '+flow', col: '#9a6c10', t: 0, small: true }); for (let i = 0; i < 12; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 360, t: 0, d: 0.6, col: i % 2 ? '#e0a425' : '#f3c25a', r: 3 }); }
        else if (ev === 'thorns') {
          SFX.splat(); shake = 9; deadT = 0.0001; hitstop = 0.09; buzz(40); tries.push(V.runLog(C, log.slice(), { path: true })); if (tries.length > 18) tries.shift();
          for (let i = 0; i < 22; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 520, vy: -Math.random() * 520, t: 0, d: 0.7, col: i % 2 ? '#6e4528' : '#ecd1a4', r: 2.5 + Math.random() * 3 });
          if (live) B.recordFall(c, s.x, log.slice());
          if (live && c.relay && c.relay.segs) {
            const seg = V.segOf(c, s.x), killer = c.relay.segs[seg];
            if (killer) pops.push({ x: s.x, y: s.y - 50, text: `Stopped by ${B.relaySegAuthor(killer)}'s Part ${seg + 1}`, col: '#a3392b', t: 0, small: true });
          } else {
            const near = falls.find(f => Math.abs(f.x - s.x) < 60);
            if (nemHook && ghostsOn && heldHk === nem.hk) pops.push({ x: s.x, y: s.y - 50, text: `☠ Vine #${nem.vine} strikes again · ${nem.pct}%`, col: '#a3392b', t: 0, small: true });
            else if (near && near.n >= 2) {
              const victim = near.last && near.last !== B.S.me.name ? ` · last: u/${near.last}` : '';
              pops.push({ x: s.x, y: s.y - 50, text: `☠ ${num(near.n + 1)} fell${victim}`, col: '#a3392b', t: 0, small: true });
            }
          }
          // a fall further than any before it this session: say how far, so a death still feels like progress
          if (!tut && !opts.practice && s.x > farX + 60 && attempts > 1) { const pc = Math.round(100 * (s.x - V.START.x) / (C.len - V.START.x)); if (pc >= 15 && pc < 100) pops.push({ x: s.x, y: s.y - 78, text: `${pc}% · farthest yet`, col: '#2f6e32', t: 0, small: true }); }
          farX = Math.max(farX, s.x);
          opts.onFall && opts.onFall(s.x, routeArr.slice());
        }
        else if (ev === 'finish') { onFinish(); buzz(30); for (let i = 0; i < 60; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 800, vy: -200 - Math.random() * 700, t: 0, d: 1.6, col: ['#e0a425', '#f4b6c2', '#3f8a42', '#ffffff'][i % 4], r: 2.5 + Math.random() * 2.5 }); }
        // splits (Trackmania-style) + Devvit Journeys progress milestones
        if (splitI < splitX.length && s.x >= splitX[splitI]) {
          if (live && B.H && B.H.journey) B.H.journey.progress(SPLITS[splitI]);
          if (ref) { const rt = refT[splitI]; if (rt != null) { lastSplit = s.t - rt; setSplit(lastSplit); if (lastSplit < 0) SFX.pass(); } }
          splitI++;
        }
      }
      if (deadT > 0) { deadT += rdt; if (deadT > 0.42) { attempts++; attemptsSinceSubmit++; routeArr = []; reset(); } }
      if (!s.started && n === 0) routeArr = [];

      mark.phys = performance.now() - pf0;
      // draw between the last two physics steps, so motion is smooth whatever the display rate
      const al = s.started && !s.dead && !s.done && !finished ? Math.min(1, acc / V.DT) : 1, rx = pvx + (s.x - pvx) * al, ry = pvy + (s.y - pvy) * al;
      // ---------- camera: lead where you're going, pull back with speed, keep the hedge in view ----------
      let sw = null; if (finished && swarm && now > swarm.t0) { const t = Math.max(0, (now - swarm.t0) / 1000); sw = R.pathAt(swarm.win.path, t); if (t > swarm.dur + 1.5) swarm.t0 = now + 400; }
      const fx = sw ? sw.x : rx, fy = sw ? sw.y : ry;
      const spd = Math.hypot(s.vx, s.vy), kBase = Math.min(H / 860, W / 540), flowZoom = s.flow >= 3 ? 0.04 : 0;
      const kWant = sw ? kBase * 0.62 : kBase * (1 - 0.23 * Math.min(1, spd / 1600) - flowZoom);
      k += (kWant - k) * Math.min(1, rdt * 2.5);
      const VWk = W / k, VHk = H / k, lead = Math.max(-40, Math.min(VWk * 0.14, s.vx * 0.12));
      const wantX = Math.max(-30, fx - VWk * 0.3 + (sw ? 120 : lead));
      const floorCam = sw ? V.FLOOR + 30 - VHk * 0.5 : V.FLOOR + 70 - VHk, wantY = Math.min(floorCam, fy - VHk * (sw ? 0.12 : 0.32));
      if (snapCam || (sw && !swarm.snapped)) { k = kWant; camX = Math.max(-30, fx - W / k * 0.3 + (sw ? 120 : 0)); camY = Math.min(sw ? V.FLOOR + 30 - H / k * 0.5 : V.FLOOR + 70 - H / k, fy - H / k * (sw ? 0.12 : 0.32)); snapCam = false; if (sw) swarm.snapped = true; }
      camX += (wantX - camX) * Math.min(1, rdt * 5); camY += (wantY - camY) * Math.min(1, rdt * 3.5);
      const v = R.view2(W, H, camX, camY, k);

      if (s.started && !s.dead && !s.done) {
        trail.push({ x: rx, y: ry }); if (trail.length > 26) trail.shift();
        // Flow breakout: golden pollen/leaf sparks peel off your hedgehog at Flow 3-5 or boost!
        if ((s.flow >= 3 || s.boost > 0) && Math.random() < (s.flow >= 4 ? 0.55 : 0.3)) {
          parts.push({ x: rx + (Math.random() - 0.5) * 14, y: ry + (Math.random() - 0.5) * 14, vx: -s.vx * 0.18 + (Math.random() - 0.5) * 80, vy: -s.vy * 0.12 + (Math.random() - 0.5) * 80, t: 0, d: 0.45, col: Math.random() < 0.65 ? '#ffd45e' : '#9ee07f', r: 2.2 + Math.random() * 2, leaf: Math.random() < 0.5 });
        }
      }
      hookFlash = Math.max(0, hookFlash - rdt * 3.5); shake = Math.max(0, shake - rdt * 30); vineU = Math.min(1, vineU + rdt / 0.07); wob = Math.max(0, wob - rdt * 2.2); stretch = Math.max(0, stretch - rdt * 1.6); fade = Math.max(0, fade - rdt * 4);
      for (const i in squash) squash[i] = Math.max(0, squash[i] - rdt * 4);
      SFX.setWind(s.started && !s.dead && !s.done ? Math.min(1, spd / 1500) : 0);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.save(); if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const target = s.hook < 0 && !s.dead && !s.done && !s.lock ? V.target(C, s) : -1;
      const hkObj = s.hook >= 0 ? C.hooks[s.hook] : null;
      const isSweet = s.hook >= 0 && !s.dead && !finished && V.grade(s.vx, s.vy) === 2;
      if (isSweet && !sweetFired && s.started) { sweetFired = true; SFX.sweet && SFX.sweet(); }
      const windAmt = s.started && !s.dead && !finished ? Math.max(s.flow >= 3 ? 0.35 + (s.flow - 3) * 0.25 : 0, Math.max(0, (spd - 1050) / 700)) : 0;
      R.world(ctx, v, c, C, { t: now, simT: s.t, theme: th, wind: Math.min(1, windAmt), crossed: s.done, relayKill, me: B.S.me.name, segAuthor: B.relaySegAuthor, target, hook: s.hook, sweet: isSweet, hookFlash, squash, acornsGot: s.acorns, leavesUsed: s.leaves, snapped: s.snap, falls, nemesis: ghostsOn ? nem : null, shakeHook: hkObj && hkObj.tw != null ? Math.min(1, s.hookT / V.TWIG_T) : 0 });
      mark.world = performance.now() - pf0;
      // calm ghost: draw ONLY your 1 primary rival on screen (all others stay quietly on the top progress hairline)
      const gt = s.started ? s.t - (1 - al) * V.DT : 0;
      const tagged = [];
      if (ghostsOn && GH.length) for (const g of GH.slice(0, 1)) {
        const q = ghostAt(g, gt); if (q.end) continue;
        // Mid-flight overtake celebration when you sling past your active rival or Gold ghost!
        if (s.started && !s.dead && !finished && s.x > 520) {
          if (q.x > s.x + 20) ghostWasBehind = true;
          else if (ghostWasBehind && s.x > q.x + 28 && (ghostPassedAt < 0 || s.t - ghostPassedAt > 2.2)) {
            ghostWasBehind = false; ghostPassedAt = s.t;
            const gName = g.label.split(' · ')[0];
            SFX.overtake && SFX.overtake(); buzz(16);
            rings.push({ x: s.x, y: s.y, t: 0, d: 0.55, col: '#ffd45e', r0: 16, r1: 86 });
            pops.push({ x: s.x, y: s.y - 54, text: gName === 'Gold ghost' ? '⚡ Ahead of Gold!' : `⚡ Passed ${gName}!`, col: '#b07b00', t: 0, small: true });
          }
        }
        const near = Math.abs(q.x - s.x) < 420, al = s.started ? 0.42 : 0.3;
        if (q.hk >= 0 && C.hooks[q.hk]) { const [px, py] = V.hookPos(C.hooks[q.hk], gt); R.vine(ctx, v, px, py, q.x, q.y, al * 0.6, th.night ? '#cfe0c8' : '#ffffff'); }
        R.hedgehog(ctx, v, q.x, q.y, q.x / V.R, 0.9, al, { hat: g.hat, tint: th.night ? '#cbb7a0' : null });
        const ty = v.Y(q.y) - 34 * Math.max(0.62, k), tx = v.X(q.x);
        if (near && s.started && Math.abs(q.x - s.x) > 30 && tagged.every(o => Math.abs(o.x - tx) > 110 || Math.abs(o.y - ty) > 22)) { R.tag(ctx, g.label.split(' · ')[0], tx, ty, g.col, 0.75); tagged.push({ x: tx, y: ty }); }
      }
      mark.ghosts = performance.now() - pf0;
      // trail ribbon (gold when you're in flow)
      if (trail.length > 2) {
        const hot = s.flow >= 3, col = hot ? '255,206,84' : th.night ? '255,240,200' : '255,255,255';
        for (let i = 1; i < trail.length; i++) { const a = i / trail.length; ctx.strokeStyle = `rgba(${col},${a * (hot ? 0.75 : 0.5)})`; ctx.lineWidth = V.R * Math.max(0.62, k) * a * (hot ? 1.3 : 0.9); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(v.X(trail[i - 1].x), v.Y(trail[i - 1].y)); ctx.lineTo(v.X(trail[i].x), v.Y(trail[i].y)); ctx.stroke(); }
      }
      if (sw) { drawSwarm(now, v); }
      // you
      if (!sw && s.hook >= 0) {
        const [px, py] = V.hookPos(C.hooks[s.hook], s.t), gr = V.grade(s.vx, s.vy);
        // in the Perfect window the whole vine glows gold, so you can time the release out of the corner of your eye
        if (gr === 2 && vineU >= 1) R.vine(ctx, v, px, py, rx, ry, 0.9, '#ffd45e', { u: vineU, wob, t: now, wraps: s.wraps, w: 3.6 });
        R.vine(ctx, v, px, py, rx, ry, 1, null, { u: vineU, wob, t: now, coil: s.wraps ? 0 : s.len0 - s.len, wraps: s.wraps });
        // where you'd fly if you let go now: gold when it's a Perfect release
        const m = gr === 2 ? 1.10 : gr === 1 ? 1.05 : 1.02, vx = s.vx * m, vy = s.vy * m;
        if (vx > 0) { for (let i = 1; i <= 7; i++) { const tt = i * 0.045, x = rx + vx * tt, y = ry + vy * tt + 0.5 * V.G * tt * tt, rr0 = (gr === 2 ? 3.4 : 2.4) * Math.max(0.75, k); ctx.globalAlpha = (gr === 2 ? 0.95 : 0.55) * (1 - i / 9); ctx.fillStyle = '#1f2b2255'; ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), rr0 + 1.6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = gr === 2 ? '#ffd45e' : '#ffffff'; ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), rr0, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
      }
      if (!s.dead && !sw) {
        const o = { hat: B.S.me.hat, tilt: Math.max(-0.3, Math.min(0.3, -s.vx / 3000)), stretch: Math.min(0.22, stretch + (s.hook < 0 && s.started ? Math.min(0.12, spd / 12000) : 0)), dir: Math.atan2(s.vy, s.vx), ruffle: s.flow >= 3 ? now / 60 : 0 };
        if (s.hook >= 0) { let [px, py] = V.hookPos(C.hooks[s.hook], s.t); if (s.wraps) { const w = s.wraps[s.wraps.length - 1]; px = w[0]; py = w[1]; } const tgt = Math.atan2(px - rx, -(py - ry)); let dA = tgt - rotD; dA -= Math.round(dA / (2 * Math.PI)) * 2 * Math.PI; rotD += dA * Math.min(1, rdt * 22); o.hang = rotD; }
        else if (s.started) rotD += s.vx * rdt / V.R;
        if (s.curl) { o.curl = true; o.stretch = 0; }
        R.hedgehog(ctx, v, rx, ry + (s.started ? 0 : Math.sin(now / 300) * 2), s.started ? rotD : 0, 1, 1, o);
      } else if (s.dead && !sw && deadT < 0.35) R.hedgehog(ctx, v, s.x, s.y, 0, 1, 1 - deadT / 0.35, { wince: true, hat: B.S.me.hat });
      for (const q of rings) { q.t += dt; const u = Math.min(1, q.t / q.d), r = (q.r0 + (q.r1 - q.r0) * (1 - (1 - u) * (1 - u))) * Math.max(0.62, k); ctx.globalAlpha = 1 - u; ctx.strokeStyle = q.col; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.arc(v.X(q.x), v.Y(q.y), r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1; for (let i = rings.length - 1; i >= 0; i--) if (rings[i].t > rings[i].d) rings.splice(i, 1);
      for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 1100 * dt; ctx.globalAlpha = Math.max(0, 1 - q.t / q.d); ctx.fillStyle = q.col; ctx.beginPath(); if (q.leaf) ctx.ellipse(v.X(q.x), v.Y(q.y), q.r * 1.6 * Math.max(0.62, k), q.r * 0.8 * Math.max(0.62, k), q.t * 8, 0, Math.PI * 2); else ctx.arc(v.X(q.x), v.Y(q.y), q.r * Math.max(0.62, k), 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].d) parts.splice(i, 1);
      const placed = [];
      for (const q of pops) { q.t += dt; const a = Math.max(0, 1 - q.t / 0.9); ctx.globalAlpha = a; ctx.font = `800 ${q.small ? 13 : 20}px ${R.FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = th.night ? '#1d2b45' : '#fffaf0'; let yy = v.Y(q.y) - q.t * 34; const xx = Math.max(70, Math.min(W - 70, v.X(q.x))), hw = ctx.measureText(q.text).width / 2 + 6, lh = q.small ? 17 : 24;
        // newer labels step up above older ones instead of printing on top of them
        for (let g = 0; g < 6 && placed.some(o => Math.abs(o.x - xx) < o.hw + hw && Math.abs(o.y - yy) < (o.lh + lh) / 2); g++) yy -= lh;
        placed.push({ x: xx, y: yy, hw, lh }); ctx.strokeText(q.text, xx, yy); ctx.fillStyle = th.night ? '#ffe98a' : q.col; ctx.fillText(q.text, xx, yy); }
      ctx.globalAlpha = 1; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > 0.9) pops.splice(i, 1);
      ctx.restore();
      // progress: a hairline at the very top with everyone on it
      { const x0 = 0, x1 = W, L = C.len - V.START.x, px = q => x0 + (x1 - x0) * Math.max(0, Math.min(1, (q - V.START.x) / L));
        ctx.fillStyle = th.night ? '#ffffff22' : '#00000014'; ctx.fillRect(0, 0, W, 3);
        ctx.fillStyle = s.flow >= 3 ? '#ffce54' : th.night ? '#cfe0c8' : '#3f8a42'; ctx.fillRect(0, 0, px(s.x), 3);
        if (farX > V.START.x + 60) { const fx = px(farX); ctx.fillStyle = th.night ? '#ffffffb0' : '#1f2a1fa0'; ctx.fillRect(fx - 1, 0, 2, 7); ctx.beginPath(); ctx.moveTo(fx + 1, 1); ctx.lineTo(fx + 7, 3.5); ctx.lineTo(fx + 1, 6); ctx.fill(); }
        for (const g of GH) { const q = ghostAt(g, gt); ctx.fillStyle = g.col; ctx.fillRect(px(q.x) - 1, 0, 2, 6); } }
      if (fade > 0) { ctx.fillStyle = th.night ? `rgba(18,29,51,${fade * 0.6})` : `rgba(255,250,240,${fade * 0.6})`; ctx.fillRect(0, 0, W, H); }
      mark.draw = performance.now() - pf0;
      hud();
      mark.total = performance.now() - pf0; mark.at = now; mark.rx = rx; mark.sx = s.x; if (PERF.frames.length < 4000) PERF.frames.push(mark);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    root.__vp = { get s() { return s; }, get finished() { return finished; }, C, c, GH, setHold: x => { hold = x; }, autoplay };
    return el;
  }
  root.VP = { open };
})(this);
