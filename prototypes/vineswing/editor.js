// Vineswing course builder: tap to place, drag to move, drag empty space to scroll. Clear it yourself, then post it.
(function (root) {
  'use strict';
  const V = root.VS, R = root.VR, B = root.VB, A = root.VA;
  const { $, h, esc, fmt, I, SFX } = A;
  const SNAP = 10;
  const snap = x => Math.round(x / SNAP) * SNAP, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TITLE_IDEAS = ['Prickle Pass', 'Hedge Fund', 'Spore Shore', 'Quill Hill', 'Bramble On', 'Root Canal', 'Sap Happens', 'Hog Wild', 'Moss Boss', 'Nettle Rattle', 'Swing Low', 'Hold My Acorn', 'Peg Leg', 'Sweaty Palms', 'Late Release', 'Bob and Weave', 'Mind the Gap', 'The Needle', 'Trust Issues', 'Thorn Again', 'Vine Dining', 'Release Me', 'Gap Year', 'Hedgehog Day'];

  function limits(t, len) {
    const x0 = V.START.x + 110, x1 = len - 30;
    if (t === 'peg' || t === 'twig') return { x0, x1, y0: -220, y1: 560 };
    if (t === 'knot') return { x0, x1, y0: -200, y1: 600 };
    if (t === 'bob') return { x0, x1, y0: -120, y1: 480 };
    if (t === 'mush') return { x0, x1, y0: V.FLOOR, y1: V.FLOOR };
    if (t === 'pillar') return { x0: x0 - 30, x1: x1 - V.PW, y0: 330, y1: 680 };
    if (t === 'hang') return { x0: x0 - 30, x1: x1 - V.PW, y0: -300, y1: 420 };
    return { x0, x1, y0: -220, y1: 640 };
  }
  function hit(it, x, y) {
    if (it.t === 'mush') return Math.abs(x - it.x) < 60 && y > V.FLOOR - 90;
    if (it.t === 'pillar') return x > it.x - 12 && x < it.x + V.PW + 12 && y > it.y - 30;
    if (it.t === 'hang') return x > it.x - 12 && x < it.x + V.PW + 12 && y < it.y + 30;
    if (it.t === 'bob') return Math.abs(x - it.x) < 36 && Math.abs(y - it.y) < (it.a || 70) + 30;
    return (x - it.x) ** 2 + (y - it.y) ** 2 < 38 * 38;
  }

  function open(d) {
    const unlocked = B.unlockedPieces();
    let lastRoute = null, piece = 'peg', zoom = 0.8, camX = 0, sel = null, drag = null, W = 0, H = 0, dpr = 1, v = null, alive = true, started = false, covered = false, rafId = 0, last = performance.now(), myFalls = [], flash = null, coachOn = !B.S.seenCoach;
    const undo = [];
    const el = h(`<div class="ed">
      <div class="ed-top"><button class="ib" id="x" aria-label="Close">${I('close')}</button><input id="tt" maxlength="28" placeholder="Name your course" value="${esc(d.title)}" enterkeyhint="done" autocomplete="off"><button class="btn sm" id="test">${I('play')} Test</button></div>
      <div class="ed-status" id="st"></div>
      <div class="field" id="fld" style="margin-bottom:8px"><canvas id="cv"></canvas><div class="bubble" id="bub" hidden></div><div class="ed-tools"><button class="tb" id="un" aria-label="Undo">${I('undo')}</button><button class="tb" id="zm" aria-label="Zoom">${I('zout')}</button><button class="tb" id="here" aria-label="Test from here">${I('target')}</button></div>
        ${coachOn ? `<div class="coach" id="coach"><span><b>Tap</b> to place · <b>drag</b> to move · drag empty space to scroll. Vines wrap around <b>knots</b> and whip you.</span><button id="cx">${I('close')}</button></div>` : ''}</div>
      <div class="pal" id="pal">${V.PIECES.map(p => { const ok = unlocked.includes(p.t); return `<button data-p="${p.t}" class="${ok ? '' : 'lock'}"><canvas width="80" height="80"></canvas>${p.name}${ok ? '' : `<span class="lk">Lv ${p.lvl}</span>`}</button>`; }).join('')}</div></div>`);
    const IS_IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    function wake() { if (!started || rafId || !alive || covered || document.hidden) return; last = performance.now(); rafId = requestAnimationFrame(frame); }
    const onVis = () => { if (document.hidden) { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } } else wake(); };
    document.addEventListener('visibilitychange', onVis);
    A.push(el, () => {
      alive = false; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      document.removeEventListener('visibilitychange', onVis);
      ro && ro.disconnect(); d.title = $('#tt', el).value.trim(); B.saveDraft(d); A.refresh();
    }, cov => {
      covered = !!cov;
      if (covered) { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } } else wake();
    });
    const cv = $('#cv', el), ctx = IS_IOS ? cv.getContext('2d') : cv.getContext('2d', { alpha: false }), fld = $('#fld', el), bub = $('#bub', el);
    el.querySelectorAll('#pal button').forEach(b => R.icon(b.querySelector('canvas').getContext('2d'), b.dataset.p, 80));
    // the palette scrolls sideways: fade its right edge until you reach the end
    { const pal = $('#pal', el), f = () => pal.classList.toggle('end', pal.scrollLeft + pal.clientWidth >= pal.scrollWidth - 4); pal.addEventListener('scroll', f, { passive: true }); setTimeout(f, 50); }
    const cx = $('#cx', el); if (cx) cx.onclick = () => { $('#coach', el).remove(); B.S.seenCoach = true; B.save(); };

    let C = V.compile(d);
    if (d.lock) camX = d.lock - 160;
    const relPar = d.relayOf ? B.byId(d.relayOf) : null, relayInfo = relPar ? { part: relPar.relay.part + 1, segs: relPar.relay.segs.concat([{ by: B.S.me.name, x0: d.lock }]) } : null;
    function changed() { C = V.compile(d); if (d.cleared) { d.cleared = null; A.toast(`${I('edit')} Changed. Clear it again to post`, '', 1800); } B.saveDraft(d); status(); }
    function snapshot() { undo.push(JSON.stringify({ items: d.items, len: d.len })); if (undo.length > 60) undo.shift(); }
    function status() {
      const n = d.items.length;
      $('#st', el).innerHTML = d.cleared ? `<span class="ok">${I('check')} Cleared in ${fmt(d.cleared.t)}</span><span class="sp"></span><span>${n}/${d.lock ? V.RELAY_MAXITEMS : V.MAXITEMS}</span><button class="btn gold sm" id="post" style="height:34px">${I('sparkle')} Post</button>`
        : `<span>${myFalls.length ? `${myFalls.length} test ${myFalls.length === 1 ? 'fall' : 'falls'} marked · ` : ''}${d.lock ? 'Add your part after the line' : 'Clear it yourself to post'}</span><span class="sp"></span><span>${n}/${d.lock ? V.RELAY_MAXITEMS : V.MAXITEMS} · ${(d.len / 100).toFixed(0)}m</span>`;
      const pb = $('#post', el); if (pb) pb.onclick = () => { SFX.tap(); publishSheet(); };
    }
    status();
    function setPiece(t) { piece = t; el.querySelectorAll('#pal button').forEach(b => b.classList.toggle('on', b.dataset.p === t)); }
    setPiece('peg');
    el.querySelectorAll('#pal button').forEach(b => b.onclick = () => {
      const p = V.PIECES.find(q => q.t === b.dataset.p);
      if (!unlocked.includes(p.t)) { A.toast(`${I('lock')} ${p.name} unlocks at level ${p.lvl}. Finish courses to level up`); return; }
      SFX.pick(); setPiece(p.t); sel = null;
    });
    $('#x', el).onclick = () => { SFX.tap(); A.pop(); };
    $('#un', el).onclick = () => { const u = undo.pop(); if (!u) { A.toast('Nothing to undo', '', 1200); return; } SFX.del(); const o = JSON.parse(u); d.items = o.items; d.len = o.len; sel = null; changed(); };
    $('#zm', el).onclick = () => { zoom = zoom === 0.8 ? 0.5 : 0.8; $('#zm', el).innerHTML = I(zoom === 0.8 ? 'zout' : 'zin'); SFX.tap(); };
    $('#tt', el).addEventListener('input', () => { d.title = $('#tt', el).value; B.saveDraft(d); });
    $('#tt', el).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
    $('#test', el).onclick = () => { SFX.tap(); runTest(); };
    $('#here', el).onclick = () => { SFX.tap(); runTest(true); };

    function resize() { const r = fld.getBoundingClientRect(); const nw = Math.round(r.width), nh = Math.round(r.height); if (!nw || !nh) return; W = nw; H = nh; dpr = Math.min(2, root.devicePixelRatio || 1); const pw = Math.round(W * dpr), ph = Math.round(H * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(fld);
    const toWorld = e => { const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top; return { sx, sy, x: sx / v.k + camX, y: (sy - (H - R.VH * v.k)) / v.k + R.TOP }; };

    // ---------- pointer ----------
    cv.addEventListener('pointerdown', e => {
      if (!v) return; cv.setPointerCapture(e.pointerId); const p = toWorld(e);
      let it = null; for (let i = d.items.length - 1; i >= 0; i--) if (!(d.lock && d.items[i].x < d.lock) && hit(d.items[i], p.x, p.y)) { it = d.items[i]; break; }
      if (!it && Math.abs(p.x - (d.len + 48)) < 70 && p.y > 140) it = 'finish';
      drag = { it, p0: p, cam0: camX, moved: false, off: it && it !== 'finish' ? { x: p.x - it.x, y: p.y - it.y } : { x: p.x - d.len, y: 0 }, snap: false };
      bub.hidden = true;
    });
    cv.addEventListener('pointermove', e => {
      if (!drag) return; const p = toWorld(e), dx = p.sx - drag.p0.sx, dy = p.sy - drag.p0.sy;
      if (!drag.moved && dx * dx + dy * dy > 64) { drag.moved = true; if (drag.it) { snapshot(); drag.snap = true; sel = drag.it === 'finish' ? null : drag.it; } }
      if (!drag.moved) return;
      drag.last = p;
      if (drag.it === 'finish') { const maxX = d.items.reduce((a, i) => Math.max(a, i.x + (i.t === 'pillar' || i.t === 'hang' ? V.PW : 0)), 600); d.len = clamp(snap(p.x - drag.off.x), Math.max(V.MINLEN, maxX + 120, d.lock ? d.lock + 500 : 0), d.lock ? Math.min(V.RELAY_MAXLEN, d.lock + 1100) : V.MAXLEN); C = V.compile(d); }
      else if (drag.it) { const L = limits(drag.it.t, d.len); drag.it.x = clamp(snap(p.x - drag.off.x), d.lock ? Math.max(L.x0, d.lock + 30) : L.x0, L.x1); if (drag.it.t !== 'mush') drag.it.y = clamp(snap(p.y - drag.off.y), L.y0, L.y1); C = V.compile(d); }
      else camX = clamp(drag.cam0 - dx / v.k, -40, d.len + 200 - v.VW);
    });
    const end = e => {
      if (!drag) return; const p = toWorld(e);
      if (!drag.moved) {
        if (drag.it && drag.it !== 'finish') { sel = sel === drag.it ? null : drag.it; SFX.pick(); }
        else if (!drag.it) place(p);
      } else if (drag.it) { SFX.place(); changed(); }
      drag = null;
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { drag = null; });

    function place(p) {
      if (sel) { sel = null; return; }
      const MAXI = d.lock ? V.RELAY_MAXITEMS : V.MAXITEMS; if (d.items.length >= MAXI) { A.toast(`That's the limit (${MAXI} pieces)`); return; }
      const L = limits(piece, d.len);
      if (p.x > d.len - 20) { A.toast(`${I('flag')} Drag the finish gate to make the course longer`, '', 2000); return; }
      if (d.lock && p.x < d.lock + 30) { A.toast('That part is already built. Add yours after the line', '', 2000); return; }
      if (piece === 'acorn' && d.items.filter(i => i.t === 'acorn').length >= 3) { A.toast('3 acorns max per course'); return; }
      snapshot();
      const it = { t: piece, x: clamp(snap(p.x - (piece === 'pillar' || piece === 'hang' ? V.PW / 2 : 0)), L.x0, L.x1), y: piece === 'mush' ? V.FLOOR : clamp(snap(p.y), L.y0, L.y1) };
      if (piece === 'bob') it.a = 70;
      d.items.push(it); flash = { it, t: 0 }; SFX.place(); changed();
    }
    function bubble() {
      if (!sel || drag || !v) { bub.hidden = true; return; }
      const it = sel, sx = v.X(it.x + (it.t === 'pillar' || it.t === 'hang' ? V.PW / 2 : 0));
      let sy = it.t === 'mush' ? v.Y(V.FLOOR - 70) : it.t === 'pillar' ? v.Y(it.y - 14) : it.t === 'hang' ? v.Y(Math.max(R.TOP + 60, it.y - 60)) : v.Y(it.y - (it.t === 'bob' ? (it.a || 70) : 0) - 26);
      sy = Math.max(52, sy);
      if (bub.hidden || bub._for !== it) {
        bub._for = it;
        bub.innerHTML = `<button data-a="del">${I('trash')} Delete</button>${it.t === 'bob' ? `<button data-a="amp">↕ ${it.a >= 90 ? 'Far' : it.a >= 70 ? 'Mid' : 'Near'}</button>` : ''}<button data-a="dup">${I('copy')} Copy</button>`;
        bub.querySelectorAll('button').forEach(b => b.onpointerdown = e => e.stopPropagation());
        bub.querySelectorAll('button').forEach(b => b.onclick = e => {
          e.stopPropagation(); const a = b.dataset.a; snapshot();
          if (a === 'del') { d.items = d.items.filter(x => x !== it); sel = null; SFX.del(); }
          else if (a === 'amp') { it.a = it.a >= 90 ? 45 : it.a >= 70 ? 95 : 70; SFX.pick(); bub._for = null; }
          else if (a === 'dup') { if (d.items.length >= (d.lock ? V.RELAY_MAXITEMS : V.MAXITEMS)) return; const L = limits(it.t, d.len); const cp = { ...it, x: clamp(it.x + 140, L.x0, L.x1) }; if (cp.t === 'acorn' && d.items.filter(i => i.t === 'acorn').length >= 3) { A.toast('3 acorns max per course'); return; } d.items.push(cp); sel = cp; flash = { it: cp, t: 0 }; SFX.place(); }
          changed();
        });
      }
      bub.hidden = false; bub.style.left = clamp(sx, 90, W - 90) + 'px'; bub.style.top = sy + 'px';
    }

    // ---------- test & post ----------
    function runTest(here) {
      if (!C.hooks.length) { A.toast('Place at least one peg first'); return; }
      d.title = $('#tt', el).value.trim(); B.saveDraft(d);
      const par = d.relayOf ? B.byId(d.relayOf) : null;
      const course = { id: 'draft', title: d.title || 'Untitled', by: B.S.me.name, len: d.len, items: d.items, sky: d.sky, relay: par ? { part: par.relay.part + 1, segs: par.relay.segs.concat([{ by: B.S.me.name, x0: d.lock }]) } : undefined };
      if (here) { // practice from the left edge of the view: start just under the nearest pod there
        const x0 = Math.max(V.START.x, camX + 80), pod = C.hooks.filter(h => h.x >= x0 - 60).sort((a, b) => a.x - b.x)[0];
        if (!pod) { A.toast('No pod to start from here'); return; }
        root.VP.open(course, { mode: 'test', practice: { x: pod.x - 150, y: Math.min(560, pod.y + 200) }, onClose: () => status() }); return;
      }
      root.VP.open(course, { mode: 'test', prevPlan: d.cleared && d.cleared.plan, prevT: d.cleared && d.cleared.t,
        onFall: (x, rt) => { myFalls.push(x); if (myFalls.length > 40) myFalls.shift(); lastRoute = { pts: rt, ok: false }; },
        onClear: (res, any, rt) => { lastRoute = { pts: rt, ok: true }; if (res) { d.cleared = { t: res.t, plan: res.plan, log: res.log, mask: res.acornMask, tries: res.tries }; B.saveDraft(d); } status(); },
        onClose: () => status(),
        onPost: () => publishSheet() });
    }
    function publishSheet() {
      if (!d.cleared) { A.toast('Clear it first'); return; }
      const md = h(`<div class="modal"><div class="sheet"><h2>Post to ${VB.SUB}</h2><div class="muted mt2">Your course becomes a post. Everyone who opens it races your ghost, and your clear (${fmt(d.cleared.t)}) is the time to beat.</div>
        <div class="row mt"><input class="field-in" id="pt" maxlength="28" placeholder="Course title" value="${esc(d.title || '')}"><button class="ib" id="dice" style="background:var(--soft);width:50px;height:50px;border-radius:14px;flex:none" aria-label="Suggest">${I('dice')}</button></div>
        <div class="skies">${R.SKIES.map(k => { const t = R.THEMES[k]; return `<button data-sky="${k}" style="background:linear-gradient(${t.sky[0]}, ${t.sky[2]});color:${k === 'dusk' || k === 'night' ? '#fff' : '#1f2b22'};text-shadow:none">${t.name}</button>`; }).join('')}</div>
        <div class="tiny mt">How it shows up in the feed</div><div class="li" style="border:0;padding:8px 0 0"><canvas class="th" id="ps"></canvas><div class="tx"><div class="t1"><span class="nm" id="pn"></span><span class="dot new"></span></div><div class="t2">u/${esc(B.S.me.name)} · just now · ${d.items.length} pieces${d.remixOf ? ' · remix' : ''}</div></div></div>
        <button class="btn gold mt" id="pp">${I('sparkle')} Post it</button><button class="btn alt mt2" id="pc">Not yet</button>
        <div class="tiny" style="text-align:center;margin-top:10px">${B.HOSTED ? `It goes live for players in ${VB.SUB}, inside the game.` : 'Offline mode: saved on this device.'}</div></div></div>`);
      el.appendChild(md);
      if (d.relayOf) { $('#pt', md).value = d.title; $('#pt', md).disabled = true; $('#dice', md).remove(); md.querySelector('.skies').remove(); md.querySelector('h2').textContent = 'Pass the vine on'; md.querySelector('.muted').textContent = `Your part becomes part ${B.byId(d.relayOf).relay.part + 1}: a new post with the whole vine so far plus yours. Anyone who clears it can add the next part.`; }
      const pt = $('#pt', md), pn = $('#pn', md), upd = () => { pn.textContent = pt.value.trim() || 'Untitled'; };
      upd(); pt.oninput = upd;
      if (!d.sky) d.sky = R.themeOf(d) === R.THEMES.night ? 'night' : R.SKIES.find(k => R.THEMES[k] === R.themeOf(d)) || 'day';
      const drawPs = () => { const cvp = $('#ps', md), r = cvp.getBoundingClientRect(); cvp.width = r.width * dpr; cvp.height = r.height * dpr; const c2 = cvp.getContext('2d'); c2.setTransform(dpr, 0, 0, dpr, 0, 0); R.strip(c2, r.width, r.height, d, C); };
      const skyBtns = () => md.querySelectorAll('[data-sky]').forEach(b => b.classList.toggle('on', b.dataset.sky === d.sky));
      md.querySelectorAll('[data-sky]').forEach(b => b.onclick = () => { SFX.pick(); d.sky = b.dataset.sky; B.saveDraft(d); skyBtns(); drawPs(); }); skyBtns();
      if ($('#dice', md)) $('#dice', md).onclick = () => { SFX.tap(); pt.value = TITLE_IDEAS[(Math.random() * TITLE_IDEAS.length) | 0]; upd(); };
      requestAnimationFrame(drawPs);
      $('#pc', md).onclick = () => md.remove();
      $('#pp', md).onclick = () => {
        const title = pt.value.trim() || 'Untitled'; d.title = title;
        const { c, out } = B.publish(d, title); SFX.gold();
        if (B.H && B.H.journey) B.H.journey.interact('publish_course');
        md.remove(); A.popAll(); A.openCourse(c);
        A.toast(`${I('sparkle')} Posted. Players can race your ghost now.`, 'lv', 2800);
        if (out.newHat) setTimeout(() => A.toast(`New hat: ${A.hatName ? A.hatName(out.newHat) : out.newHat}`, '', 3200), 3000);
      };
    }

    // ---------- draw ----------
    function frame(now) {
      rafId = 0;
      if (!alive || covered || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!W || !H) { resize(); if (!W || !H) { rafId = requestAnimationFrame(frame); return; } }
      if (drag && drag.moved && drag.it && drag.last) { const ex = drag.last.sx; if (ex < 36) camX = Math.max(-40, camX - 500 * dt); else if (ex > W - 36) camX = Math.min(d.len + 200 - W / v.k, camX + 500 * dt); }
      v = R.view(W, H, camX, zoom);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R.world(ctx, v, relayInfo ? Object.assign({}, d, { relay: relayInfo }) : d, C, { t: now, simT: now / 1000, lock: d.lock, me: B.S.me.name, segAuthor: B.relaySegAuthor });
      // your test falls
      for (const x of myFalls) { const sx = v.X(x); ctx.strokeStyle = '#a3392baa'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx - 6, v.Y(V.FLOOR) - 30 * v.k - 6); ctx.lineTo(sx + 6, v.Y(V.FLOOR) - 30 * v.k + 6); ctx.moveTo(sx + 6, v.Y(V.FLOOR) - 30 * v.k - 6); ctx.lineTo(sx - 6, v.Y(V.FLOOR) - 30 * v.k + 6); ctx.stroke(); }
      // your last test attempt, as a dotted line (green if it cleared)
      if (lastRoute && lastRoute.pts.length > 4) { ctx.fillStyle = lastRoute.ok ? '#3f8a42aa' : '#a3392b88'; for (let i = 0; i < lastRoute.pts.length; i += 4) { const sx = v.X(lastRoute.pts[i]); if (sx < -5 || sx > W + 5) continue; ctx.beginPath(); ctx.arc(sx, v.Y(lastRoute.pts[i + 1]), 2.2, 0, Math.PI * 2); ctx.fill(); } }
      // reach rings: selected peg, and the start's reach
      const ring = (x, y, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), V.RANGE * v.k, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); };
      if (sel && (sel.t === 'peg' || sel.t === 'bob' || sel.t === 'twig')) ring(sel.x, sel.y, '#3f8a42aa');
      if (drag && drag.moved && drag.it && drag.it !== 'finish' && (drag.it.t === 'peg' || drag.it.t === 'bob' || drag.it.t === 'twig')) ring(drag.it.x, drag.it.y, '#3f8a42');
      // the hedgehog waits on the stump
      R.hedgehog(ctx, v, V.START.x, V.START.y + Math.sin(now / 300) * 2, 0, 1, 1, { hat: B.S.me.hat });
      // selection outline
      const outline = (it, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.beginPath();
        if (it.t === 'pillar') R.rr(ctx, v.X(it.x) - 6, v.Y(it.y) - 14 * v.k, V.PW * v.k + 12, v.Y(V.FLOOR) - v.Y(it.y) + 14 * v.k, 12);
        else if (it.t === 'hang') R.rr(ctx, v.X(it.x) - 6, 0, V.PW * v.k + 12, v.Y(it.y) + 14 * v.k, 12);
        else if (it.t === 'mush') ctx.ellipse(v.X(it.x), v.Y(V.FLOOR - 30), 70 * v.k, 44 * v.k, 0, 0, Math.PI * 2);
        else ctx.arc(v.X(it.x), v.Y(it.y), 30 * v.k, 0, Math.PI * 2);
        ctx.stroke(); };
      if (sel) outline(sel, R.themeOf(d).night ? '#ffe28a' : '#23402a');
      if (flash) { flash.t += dt; ctx.globalAlpha = Math.max(0, 1 - flash.t / 0.4); outline(flash.it, '#e0a425'); ctx.globalAlpha = 1; if (flash.t > 0.4) flash = null; }
      // finish handle
      { const fx = v.X(d.len + 48), fy = v.Y(170); ctx.fillStyle = '#23402a'; R.rr(ctx, fx - 34, fy - 13, 68, 26, 13); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `700 12px ${R.FONT}`; ctx.textAlign = 'center'; ctx.fillText('⟷ drag', fx, fy + 4); }
      // mini-map
      { const mw = Math.min(180, W * 0.45), mh = 26, mx = W - mw - 10, my = 10; ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = '#fffaf0'; R.rr(ctx, mx - 3, my - 3, mw + 6, mh + 6, 8); ctx.fill(); ctx.translate(mx, my); R.strip(ctx, mw, mh, d, C); ctx.restore();
        const sx = mw / (d.len + 150); ctx.strokeStyle = '#23402a'; ctx.lineWidth = 2; R.rr(ctx, mx + Math.max(0, camX) * sx, my - 1, Math.min(mw, v.VW * sx), mh + 2, 4); ctx.stroke(); }
      bubble();
      rafId = requestAnimationFrame(frame);
    }
    started = true; wake();
    root.__ve = { d, get v() { return v; }, get camX() { return camX; }, setCam: x => { camX = x; }, place: (x, y) => place({ x, y }), setPiece, get sel() { return sel; } };
    return el;
  }
  root.VE = { open };
})(this);
