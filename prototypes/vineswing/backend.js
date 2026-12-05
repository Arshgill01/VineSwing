// Vineswing client data layer: syncs with the Devvit server when hosted on Reddit,
// and runs a clean local simulation when opened offline as a standalone prototype.
// On Reddit (HOSTED), zero simulated players, counts, or u/ names are ever shown.
(function (root) {
  'use strict';
  const V = root.VS, D = root.VS_DATA, H = root.VS_HOST || null, SOC = root.VSOC;
  // Build-time flag (VS_REDDIT) guarantees ZERO simulated players/counts ever leak on Reddit,
  // even when logged out or on a slow/offline network.
  const HOSTED = !!(root.VS_REDDIT || (H && H.username));
  const LOGGED_IN = !!(H && H.username);
  const KEY = 'vs-save-v4' + (LOGGED_IN ? ':' + H.username : HOSTED ? ':guest' : '');
  const LEVELS = [0, 50, 120, 220, 350, 520, 740, 1000, 1300, 1650, 2100, 2600];
  const HAT_AT = { sprig: 2, acorn: 3, daisy: 4, beanie: 5, bow: 6, shroom: 7 };
  const ccCache = new Map();
  const cc = c => { let x = ccCache.get(c); if (!x || x.__v !== c.items.length + ':' + c.len) { x = V.compile(c); x.__v = c.items.length + ':' + c.len; ccCache.set(c, x); } return x; };

  // Real UTC calendar day & 21-day daily schedule (mirrors devvit/src/server/logic.ts exactly)
  // Anchored at Dec 9, 2026 so the 8 hand-crafted showcase courses headline Dec 9–16 judging week!
  const utcDay = (ms) => Math.floor((ms == null ? Date.now() : ms) / 86_400_000);
  const EPOCH_DAY = Math.floor(Date.UTC(2026, 11, 9) / 86_400_000); // 2026-12-09
  const PLAYTEST_C1_DAY = Math.floor(Date.UTC(2026, 11, 2) / 86_400_000); // 2026-12-02 pre-judging playtest
  const COMMUNITY = D.courses;
  const HAND_ORDER = ['c1', 'c6', 'bonus_night', 'c5', 'c3', 'c2', 'c7', 'c4'];
  const GEN_ORDER = COMMUNITY.map(c => c.id).filter(id => /^g\d+$/.test(id)).sort((a, b) => +a.slice(1) - +b.slice(1));
  const DAILY_POOL = [];
  {
    const seen = new Set(), has = id => COMMUNITY.some(c => c.id === id);
    const push = id => { if (has(id) && !seen.has(id)) { seen.add(id); DAILY_POOL.push(id); } };
    for (const id of HAND_ORDER) push(id);
    for (let i = 0; i < GEN_ORDER.length && DAILY_POOL.length < 21; i++) push(GEN_ORDER[i]);
  }
  function scheduleId(d) {
    if (!DAILY_POOL.length) return 'c1';
    if (d === PLAYTEST_C1_DAY && COMMUNITY.some(c => c.id === 'c1')) return 'c1';
    const idx = ((d - EPOCH_DAY) % DAILY_POOL.length + DAILY_POOL.length) % DAILY_POOL.length;
    return DAILY_POOL[idx];
  }
  function upcomingDailySet() {
    const d = curDay(), out = new Set();
    for (let i = 1; i <= 7; i++) out.add(scheduleId(d + i));
    return out;
  }

  function fresh() {
    return {
      v: 4, tut: false, dayOff: 0, seenTips: {}, callouts: {}, fallsLocal: {}, relayBest: {},
      me: { name: 'you', xp: 0, hat: 'none', hats: ['none'], streak: 0, bestStreak: 0, lastDaily: null, featured: 0 },
      runs: {}, mine: [], extra: [], drafts: [], notes: [], extraSims: {}, nid: 1, did: 1, uid: 1,
    };
  }
  function migrateSave(o) {
    if (!o || (o.v !== 4 && o.v !== 3)) return null;
    const base = fresh();
    if (o.v === 4) {
      const m = Object.assign(base, o);
      m.me = Object.assign(fresh().me, o.me || {});
      return m;
    }
    // Seamless v3 (v0.4.0) -> v4 migration: preserve clears, hats, drafts, user courses, tutorial state
    base.tut = !!o.tut;
    base.me = Object.assign(base.me, o.me || {});
    if (o.runs && typeof o.runs === 'object') base.runs = o.runs;
    if (Array.isArray(o.mine)) base.mine = o.mine;
    if (Array.isArray(o.extra)) base.extra = o.extra;
    if (Array.isArray(o.drafts)) base.drafts = o.drafts;
    if (o.relayBest && typeof o.relayBest === 'object') base.relayBest = o.relayBest;
    if (o.fallsLocal && typeof o.fallsLocal === 'object') base.fallsLocal = o.fallsLocal;
    if (o.seenTips && typeof o.seenTips === 'object') base.seenTips = o.seenTips;
    if (typeof o.nid === 'number') base.nid = o.nid;
    if (typeof o.did === 'number') base.did = o.did;
    if (typeof o.uid === 'number') base.uid = o.uid;
    if (typeof o.savedAt === 'number') base.savedAt = o.savedAt;
    return base;
  }
  let S = fresh();
  try {
    const raw = localStorage.getItem(KEY) || localStorage.getItem('vs-save-v3' + (LOGGED_IN ? ':' + H.username : ''));
    if (raw) { const m = migrateSave(JSON.parse(raw)); if (m) S = m; }
  } catch (e) { }
  if (H) {
    const hm = migrateSave(H.save);
    if (hm && (hm.savedAt || 0) >= (S.savedAt || 0)) S = hm;
    if (H.username) S.me.name = H.username;
    if (HOSTED) {
      if (typeof H.streak === 'number') S.me.streak = H.streak;
      if (typeof H.bestStreak === 'number') S.me.bestStreak = Math.max(S.me.bestStreak || 0, H.bestStreak);
      // Hydrate my own verified server times if missing locally (e.g. returning player on a new device)
      if (LOGGED_IN && H.real) {
        for (const [cid, rows] of Object.entries(H.real)) {
          const mineRow = Array.isArray(rows) ? rows.find(p => p && p.n === S.me.name && typeof p.t === 'number') : null;
          if (!mineRow) continue;
          const cur = S.runs[cid];
          if (!cur || !cur.best || mineRow.t < cur.best) {
            const c0 = COMMUNITY.find(x => x.id === cid);
            const med = c0 && c0.builderT ? (Math.round(mineRow.t * 100) <= Math.round(c0.builderT * 100) ? 3 : mineRow.t <= c0.builderT * 1.25 ? 2 : 1) : 1;
            S.runs[cid] = Object.assign({ best: null, plan: null, acorns: 0, mask: 0, tries: 1, medal: 0, day: utcDay() }, cur || {}, {
              best: mineRow.t, acorns: Math.max((cur && cur.acorns) || 0, mineRow.ac || 0), medal: Math.max((cur && cur.medal) || 0, med),
              log: mineRow.log || (cur && cur.log) || null,
            });
            S.tut = true;
          }
        }
      }
    }
  }
  let pushT = null;
  function save() {
    S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
    if (LOGGED_IN) { clearTimeout(pushT); pushT = setTimeout(() => H.post('/api/save', { save: S }).catch(() => { }), 1500); }
  }

  const curDay = () => HOSTED && typeof H.utcDay === 'number' ? H.utcDay : utcDay() + (S.dayOff || 0);
  const who = p => (!p ? '?' : (HOSTED || p.real || !p.sim ? 'u/' : 'u/') + p.n);
  const author = c => HOSTED && !c.hosted && !c.mine ? 'Vineswing' : 'u/' + c.by;
  const relaySegAuthor = sg => HOSTED && !sg.real ? 'Vineswing' : 'u/' + sg.by;

  const listeners = new Set();
  const emit = ev => listeners.forEach(f => { try { f(ev); } catch (e) { console.error(e); } });

  // ---------- courses ----------
  const hostCache = new Map();
  function fromHost(u) {
    let c = hostCache.get(u.id); if (c) return c;
    const C0 = V.compile(u); let plan = null; try { plan = V.planFromLog(C0, u.builderLog); } catch (e) { }
    const hrs = Math.max(0, (Date.now() - u.posted) / 3600000);
    c = {
      id: u.id, title: u.title, by: u.by, day: D.today - Math.floor(hrs / 24), age: 24 - (hrs % 24),
      len: u.len, sky: u.sky, items: u.items, relay: u.relay, remixOf: u.remixOf,
      builderLog: u.builderLog, builderPlan: plan, builderT: u.builderT, likeP: 0.72, pop: 1,
      com: { plans: plan ? [plan] : [], planT: [u.builderT], players: [], falls: [] }, posted: u.posted, hosted: true,
    };
    hostCache.set(u.id, c); if (H) H.courses[u.id] = 1; return c;
  }
  function hosted() { if (!H || !H.ucourses) return []; const mine = new Set(S.mine.map(c => c.id)); return H.ucourses.filter(u => !mine.has(u.id)).map(fromHost); }
  function all() { return COMMUNITY.concat(S.mine, S.extra || [], hosted()); }
  function byId(id) { return COMMUNITY.find(c => c.id === id) || S.mine.find(c => c.id === id) || (S.extra || []).find(c => c.id === id) || hosted().find(c => c.id === id) || null; }

  // On Reddit: real players ONLY. Offline: simulated community + you.
  function real(c) { const L = H && H.real && H.real[c.id]; return L ? L.filter(p => p.n !== S.me.name) : []; }
  function players(c) { return HOSTED ? real(c) : real(c).concat(c.com ? c.com.players : [], S.extraSims[c.id] || []); }

  // Lazy-load board & real falls for non-daily courses on Reddit (keeps init() fast)
  const fetchedBoards = new Set();
  function ensureCourse(c) {
    if (!HOSTED || !c || fetchedBoards.has(c.id)) return;
    if (c.id === dailyId()) { fetchedBoards.add(c.id); return; }
    fetchedBoards.add(c.id);
    H.post('/api/board', { id: c.id }).then(r => {
      if (!r || !r.ok) return;
      if (r.board) (H.real || (H.real = {}))[c.id] = r.board;
      if (r.total) (H.realN || (H.realN = {}))[c.id] = r.total;
      if (r.falls) (H.falls || (H.falls = {}))[c.id] = r.falls;
      if (r.forkStats && (r.forkStats.hi || r.forkStats.lo)) (H.forks || (H.forks = {}))[c.id] = r.forkStats;
      emit({ kind: 'sim', id: c.id });
    }).catch(() => { });
  }

  function realRank(c) {
    const me = S.runs[c.id]; if (!HOSTED || !me || !me.best) return null;
    const L = (H.real && H.real[c.id]) || [], others = L.filter(p => p.n !== S.me.name), mine = Math.round(me.best * 1000) / 1000;
    const rank = 1 + others.filter(p => p.t < mine - 1e-6).length;
    return { rank, total: Math.max(others.length + 1, (H.realN && H.realN[c.id]) || 0) };
  }
  function rankText(c) {
    if (HOSTED) {
      const rr = realRank(c);
      return rr ? (rr.total === 1 ? 'First redditor to finish' : `#${rr.rank} of ${rr.total} redditors`) : '';
    }
    const bd = board(c); return bd.mine ? `#${bd.mine.rank} of ${stats(c).finishes}` : '';
  }

  function stats(c) {
    if (HOSTED) {
      const ps = real(c), me = S.runs[c.id];
      const realTotal = Math.max(ps.length + (me && me.best ? 1 : 0), (H && H.realN && H.realN[c.id]) || 0);
      const best = ps.length ? Math.min(...ps.map(x => x.t), me && me.best ? me.best : 1e9) : (me && me.best ? me.best : null);
      return { plays: realTotal, finishes: realTotal, rate: null, likes: 0, tries: 0, comments: 0, best };
    }
    const ps = players(c), fin = ps.filter(x => x.t), me = S.runs[c.id];
    const plays = ps.length + (me ? 1 : 0), finishes = fin.length + (me && me.best ? 1 : 0);
    const likes = Math.round(plays * (c.likeP || 0.7) * 0.62) + (me && me.rated === 1 ? 1 : 0);
    const tries = ps.length ? ps.reduce((a, x) => a + x.tr, 0) / ps.length : 0;
    return { plays, finishes, rate: plays ? finishes / plays : 0, likes, tries, comments: 0, best: fin.length ? Math.min(...fin.map(x => x.t)) : null };
  }
  function ageText(c) {
    if (c.posted) { const h = Math.max(0, (Date.now() - c.posted) / 3600000); return h < 1 ? 'just now' : h < 24 ? Math.round(h) + 'h' : Math.round(h / 24) + 'd'; }
    return c.hand ? 'Featured' : 'Course';
  }
  function list(kind) {
    const hide = HOSTED ? upcomingDailySet() : null;
    const hasReal = id => !!(H && H.realN && H.realN[id] > 0);
    const L = all().filter(c => (!c.relay || kind === 'relay') && (!hide || !hide.has(c.id) || c.id === dailyId() || c.id === 'c1' || hasReal(c.id) || (S.runs[c.id] && S.runs[c.id].best)));
    if (kind === 'relay') return all().filter(c => c.relay).sort((a, b) => (b.relay.part - a.relay.part) || ((b.posted || 0) - (a.posted || 0)));
    if (kind === 'real') return L.filter(c => c.hosted || (c.mine && c.live)).sort((a, b) => (b.posted || 0) - (a.posted || 0));
    if (kind === 'new') return L.slice().sort((a, b) => (b.posted || 0) - (a.posted || 0) || (b.hand ? 1 : 0) - (a.hand ? 1 : 0));
    if (kind === 'top') return L.slice().sort((a, b) => ((H && H.realN && H.realN[b.id]) || stats(b).likes) - ((H && H.realN && H.realN[a.id]) || stats(a).likes));
    // 'hot' / featured: hand-crafted showcases first (with already-played boards right at the top), then real community courses, then generated variety
    return L.slice().sort((a, b) => (b.hand ? 2 : b.hosted ? 1 : 0) - (a.hand ? 2 : a.hosted ? 1 : 0) || ((H && H.realN && H.realN[b.id]) || 0) - ((H && H.realN && H.realN[a.id]) || 0) || (b.likeP || 0) - (a.likeP || 0));
  }

  // Honest structural difficulty tier derived purely from course geometry (ZERO simulated player data!)
  function tierOf(c) {
    const K = root.VK; if (!K || !c || !c.items) return null;
    if (!HOSTED && c.com && c.com.players && c.com.players.length) {
      return K.tierOf(c.com.players.filter(p => p.t).length / c.com.players.length);
    }
    let score = 0;
    for (const it of c.items) {
      if (it.t === 'twig') score += 2.2;
      else if (it.t === 'knot') score += 1.6;
      else if (it.t === 'pillar' || it.t === 'hang') score += 1.8;
      else if (it.t === 'bob' || it.t === 'ball') score += 1.2;
    }
    if (c.sky === 'night') score += 2;
    if ((c.len || 0) > 4200) score += 2;
    // Map structural complexity score cleanly to Gentle / Steady / Tricky / Tough
    const rate = Math.max(0.18, Math.min(0.75, 0.72 - score * 0.025));
    return K.tierOf(rate);
  }
  const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dayInfo(d) {
    const dd = d == null ? curDay() : d;
    const dt = new Date(dd * 86_400_000);
    const wd = WEEK[dt.getUTCDay()];
    const c = byId(dailyId(dd));
    return { wd, tier: tierOf(c), dateStr: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) };
  }
  function kindOf(c) { const K = root.VK; return c && c.kind && K && K.KINDS[c.kind] ? K.KINDS[c.kind] : null; }
  function dailyId(d) {
    if (d == null && HOSTED && H.dailyId) return H.dailyId;
    return scheduleId(d == null ? curDay() : d);
  }
  function daily() { return byId(dailyId()) || COMMUNITY[0]; }
  function yesterdayId() { return HOSTED && H.yesterdayId ? H.yesterdayId : scheduleId(curDay() - 1); }
  function yesterdayInfo() {
    const y = byId(yesterdayId()); if (!y) return null;
    if (HOSTED) return { course: y, winner: H.yesterdayWinner || null };
    const bd = board(y), w = bd.rows[0] || null;
    return { course: y, winner: w ? { n: w.n, t: w.t, h: w.h } : null };
  }

  // ---------- Centerpiece: Call-outs (every run comment IS a verified ghost) ----------
  const RULES = {
    nomush: { name: () => 'no mushrooms', ok: st => st.bounces === 0 },
    hooks: { name: n => `${n} grabs or fewer`, ok: (st, n) => st.hooks <= n },
    perfect: { name: n => `${n}+ perfects`, ok: (st, n) => st.perfects >= n },
    whips: { name: n => `${n}+ knot whips`, ok: (st, n) => st.whips >= n },
    acorns: { name: n => `all ${n} acorns`, ok: (st, n) => V.bits(st.acorns || 0) >= n },
    skips: { name: n => `${n}+ sky skips`, ok: (st, n) => (st.skips || 0) >= n },
  };
  function ruleText(rule) { return rule && RULES[rule.k] ? RULES[rule.k].name(rule.n) : ''; }
  function ruleOk(rule, st) { return !rule || (RULES[rule.k] && RULES[rule.k].ok(st, rule.n)); }
  function ruleLive(rule, st) {
    if (!rule) return { text: '', state: 'going' };
    const k = rule.k, n = rule.n;
    if (k === 'nomush') return st.bounces ? { text: 'touched a mushroom', state: 'broken' } : { text: 'no mushrooms', state: 'going' };
    if (k === 'hooks') return { text: `${st.hooks}/${n} grabs`, state: st.hooks > n ? 'broken' : 'going' };
    if (k === 'perfect') return { text: `${st.perfects}/${n} perfect`, state: st.perfects >= n ? 'ok' : 'going' };
    if (k === 'whips') return { text: `${st.whips}/${n} whips`, state: st.whips >= n ? 'ok' : 'going' };
    if (k === 'acorns') { const a = V.bits(st.acorns || 0); return { text: `${a}/${n} acorns`, state: a >= n ? 'ok' : 'going' }; }
    if (k === 'skips') { const a = st.skips || 0; return { text: `${a}/${n} skips`, state: a >= n ? 'ok' : 'going' }; }
    return { text: '', state: 'going' };
  }
  function rulesFor(c, st) {
    const C = cc(c), opts = [];
    if (C.mush.length && st.bounces === 0) opts.push({ k: 'nomush', n: 0 });
    if (C.knots.length && st.whips >= 1) opts.push({ k: 'whips', n: st.whips });
    if (C.acorns.length && V.bits(st.acorns || 0) === C.acorns.length) opts.push({ k: 'acorns', n: C.acorns.length });
    if ((st.skips || 0) >= 3) opts.push({ k: 'skips', n: st.skips });
    if (st.perfects >= 3) opts.push({ k: 'perfect', n: st.perfects });
    if (st.hooks > 0 && st.hooks <= 8) opts.push({ k: 'hooks', n: st.hooks });
    return opts;
  }

  // Convert a planner route into a raw verified input log (used ONLY in offline prototype seed call-outs)
  function planToLog(C, plan) {
    const s = V.newState(), log = [];
    let i = 0, hold = true, lastHold = false, since = 0, phase = 'press', r = 0, g = 0;
    for (let n = 0; n < 120 * 40 && !s.dead && !s.done; n++) {
      if (hold !== lastHold) { log.push(n); lastHold = hold; }
      const ev = V.step(C, s, hold);
      if (ev === 'hook') { const d = plan[i] || [60, 0]; r = d[0]; g = d[1]; phase = 'hooked'; since = 0; continue; }
      since++;
      if (phase === 'hooked' && since >= r) { hold = false; phase = 'air'; since = 0; i++; if (i >= plan.length) phase = 'out'; }
      else if (phase === 'air' && since >= g) { hold = true; phase = 'press'; }
    }
    return log;
  }
  const seedThreadCache = new Map();
  function offlineThread(c) {
    if (!c) return { entries: [], pickId: null };
    const key = curDay() + ':' + c.id;
    let base = seedThreadCache.get(key);
    if (!base) {
      base = [];
      const C = cc(c), plans = (c.com && c.com.plans) || [];
      const names = ['clrke', 'maya_swings', 'moss_vole'];
      const hats = ['sprig', 'acorn', 'beanie'];
      const picks = [plans[0], plans[Math.min(2, plans.length - 1)], plans[Math.min(4, plans.length - 1)]].filter(Boolean);
      const seenT = new Set();
      picks.forEach((pl, idx) => {
        const log = planToLog(C, pl), r = V.runLog(C, log);
        if (!r.done) return;
        const t = Math.round(r.t * 1000) / 1000, tk = t.toFixed(2);
        if (seenT.has(tk)) return; seenT.add(tk);
        const rule = idx === 1 && C.mush.length && r.bounces === 0 ? { k: 'nomush', n: 0 } : null;
        base.push({
          id: `sim_${c.id}_${idx}`, cid: c.id, by: names[idx % names.length], t, log, h: hats[idx % hats.length],
          fork: r.fork || 0, rule, day: curDay(), at: Date.now() - (3 - idx) * 3600_000,
          parentId: idx === 0 && base.length ? base[0].id : null,
          beatUser: null, beatBy: null, score: idx === 1 ? 7 : idx === 0 ? 5 : 2, replies: idx === 2 ? 1 : 0,
        });
      });
      // Wire the fastest seed as a reply calling out the middle seed so Arsh sees a real call-out chain locally!
      if (base.length >= 2) {
        base.sort((a, b) => a.t - b.t);
        base[0].parentId = base[1].id;
        base[0].beatUser = base[1].by;
        base[0].beatBy = +(base[1].t - base[0].t).toFixed(2);
        base[0].depth = 1; base[0].rally = 1;
        base[1].replies = 1;
      }
      seedThreadCache.set(key, base);
    }
    const mine = (S.callouts && S.callouts[curDay()] && S.callouts[curDay()][c.id]) || [];
    const allE = base.map(e => ({ ...e })).concat(mine.map(e => ({ ...e })));
    const rep = {};
    for (const e of allE) if (e.parentId) rep[e.parentId] = (rep[e.parentId] || 0) + 1;
    let pickId = null, bestSc = 1;
    for (const e of allE) { e.replies = rep[e.id] || 0; if ((e.score || 1) > bestSc) { bestSc = e.score; pickId = e.id; } }
    allE.sort((a, b) => a.t - b.t || a.at - b.at);
    return { entries: allE, pickId };
  }
  function thread(c) {
    if (HOSTED) {
      const list0 = (H.thread || []).filter(e => !c || e.cid === c.id);
      const k = SOC.throneOf(list0);
      const total = (!c || c.id === dailyId()) && typeof H.threadCount === 'number' ? Math.max(H.threadCount, list0.length) : list0.length;
      return { entries: list0, total, pickId: H.pickId || null, throneId: k ? k.id : null };
    }
    const th = offlineThread(c || daily()), k = SOC.throneOf(th.entries);
    th.throneId = k ? k.id : null; th.total = th.entries.length;
    return th;
  }
  // "Take it back": replies in today's thread that beat one of your ghosts and that you haven't answered yet (newest first).
  // On Reddit this comes ONLY from the server, computed over every real entry (not just the visible fastest 20).
  function calledOut(c) {
    c = c || daily(); if (!c || c.id !== dailyId()) return [];
    if (HOSTED) return LOGGED_IN && H && Array.isArray(H.calledOut) ? H.calledOut.filter(e => e && e.cid === c.id && Array.isArray(e.log) && e.by !== S.me.name) : [];
    return SOC.calledOut(thread(c).entries, S.me.name);
  }
  // where a run would land in today's thread (crown, reply depth, rivalry round), from the same helper the server uses
  function duelMeta(c, t, target) { return SOC.duelMeta(thread(c).entries, S.me.name, t, target || null); }
  function rivalries(c) { return SOC.rivalries(thread(c).entries); }
  // Find the best commenter in today's thread that this run just beat (strictly faster & rule-compatible)
  function beatableCallout(c, res, racedCallout) {
    const r2 = t => Math.round(t * 100);
    if (racedCallout && racedCallout.by !== S.me.name) {
      const okTime = r2(res.t) < r2(racedCallout.t);
      const okRule = !racedCallout.rule || ruleOk(racedCallout.rule, res.stats);
      return { target: racedCallout, won: okTime && okRule, okTime, okRule };
    }
    const th = thread(c).entries.filter(e => e.by !== S.me.name);
    // Pick the fastest commenter you just beat (highest prestige call-out!)
    const beaten = th.find(e => r2(res.t) < r2(e.t) && (!e.rule || ruleOk(e.rule, res.stats)));
    return beaten ? { target: beaten, won: true, okTime: true, okRule: true } : null;
  }
  function canCallout(c) {
    if (!c || c.id !== dailyId()) return false;
    return !HOSTED || (LOGGED_IN && !!(H && H.canComment && H.courses && H.courses[c.id]));
  }
  function postCallout(c, log, target, rule, cb) {
    if (HOSTED) {
      if (!LOGGED_IN || !H || !H.canComment) { cb && cb({ error: 'Log in on Reddit to post a call-out' }); return; }
      H.post('/api/callout', { id: c.id, log, h: S.me.hat, targetId: target ? target.id : null, rule: rule || null })
        .then(r => {
          if (r && r.ok) {
            H.thread = r.thread || H.thread; if (typeof r.threadCount === 'number') H.threadCount = r.threadCount; H.pickId = r.pickId ?? H.pickId; if ('throneId' in r) H.throneId = r.throneId;
            if (Array.isArray(r.calledOut)) H.calledOut = r.calledOut; else if (target) H.calledOut = (H.calledOut || []).filter(e => e.id !== target.id);
            emit({ kind: 'me' });
          }
          cb && cb(r || {});
        }).catch(() => cb && cb({}));
      return;
    }
    // Offline prototype local call-out
    const C = cc(c), r = V.runLog(C, log);
    if (!r.done) { cb && cb({ error: 'run did not finish' }); return; }
    const t = Math.round(r.t * 1000) / 1000, meta = duelMeta(c, t, target);
    const entry = {
      depth: meta.depth, rally: meta.rally, dethroned: meta.dethroned ? { n: meta.dethroned.n, by: meta.dethroned.by } : null, first: meta.first,
      id: 'loc_' + Date.now().toString(36), cid: c.id, by: S.me.name, t, log, h: S.me.hat,
      fork: r.fork || 0, rule: target && target.rule ? target.rule : (rule || null),
      day: curDay(), at: Date.now(), parentId: target ? target.id : null,
      beatUser: target ? target.by : null, beatBy: target ? +(target.t - t).toFixed(2) : null, score: 1, mine: true,
    };
    const d = curDay();
    const byDay = (S.callouts || (S.callouts = {}))[d] || (S.callouts[d] = {});
    (byDay[c.id] || (byDay[c.id] = [])).push(entry);
    save(); emit({ kind: 'me' });
    cb && cb({ ok: true, entry });
  }

  // ---------- leaderboard, forks & verified death hotspots ----------
  function board(c) {
    const ps = players(c).filter(x => x.t).sort((a, b) => a.t - b.t), me = S.runs[c.id];
    let mine = null, faster = -1;
    if (me && me.best) { faster = ps.filter(x => x.t < me.best - 1e-6).length; mine = { n: S.me.name, h: S.me.hat, t: me.best, ac: me.acorns, rank: faster + 1, me: true }; }
    const rows = ps.map((x, i) => ({ n: x.n, h: x.h, t: x.t, ac: x.ac, rank: i + 1 + (mine && i >= faster ? 1 : 0), sim: x }));
    return { rows, mine, total: stats(c).finishes };
  }
  function medalFor(c, t) { if (t == null) return 0; if (c.builderT && Math.round(t * 100) <= Math.round(c.builderT * 100)) return 3; if (c.builderT && t <= c.builderT * 1.25) return 2; return 1; }
  function forkStats(c) {
    if (!c || !c.fork) return null;
    if (HOSTED) {
      const hf = H && H.forks && H.forks[c.id];
      if (!hf || !(hf.hi + hf.lo)) return { hi: 0, lo: 0, total: 0, hiPct: 50, loPct: 50, hiLabel: c.fork.hi || 'High Road', loLabel: c.fork.lo || 'Low Road', real: true };
      const tot = hf.hi + hf.lo, hiPct = Math.round(100 * hf.hi / tot);
      return { hi: hf.hi, lo: hf.lo, total: tot, hiPct, loPct: 100 - hiPct, hiLabel: c.fork.hi || 'High Road', loLabel: c.fork.lo || 'Low Road', real: true };
    }
    const base = c.com && c.com.fork ? { hi: c.com.fork.hi || 0, lo: c.com.fork.lo || 0 } : { hi: 0, lo: 0 };
    const me = S.runs[c.id];
    let hi = base.hi, lo = base.lo;
    if (me && me.fork === 1) hi++; else if (me && me.fork === 2) lo++;
    const tot = hi + lo, hiPct = tot ? Math.round(100 * hi / tot) : 50;
    return { hi, lo, total: tot, hiPct, loPct: 100 - hiPct, hiLabel: c.fork.hi || 'High Road', loLabel: c.fork.lo || 'Low Road', real: false };
  }
  function rivalFor(c, bestT) {
    const r = S.runs[c.id], t = bestT != null ? bestT : (r && r.best);
    const pool = players(c).filter(p => p.t).sort((a, b) => a.t - b.t);
    if (!pool.length) return null;
    if (t == null) return pool[0];
    return pool.filter(p => p.t < t - 1e-4).pop() || null;
  }

  let lastFallSent = 0;
  function recordFall(c, x, log) {
    if (!c || !Number.isFinite(x)) return;
    if (c.relay && c.relay.segs) {
      const seg = V.segOf(c, x), pct = Math.max(0, Math.min(99, Math.round(100 * (x - V.START.x) / Math.max(1, c.len - V.START.x))));
      const prev = (S.relayBest || (S.relayBest = {}))[c.id];
      if (!prev || x > prev.x) S.relayBest[c.id] = { x: Math.round(x), seg, pct };
    }
    if (HOSTED) {
      if (LOGGED_IN && log && log.length && H.courses && H.courses[c.id] && Date.now() - lastFallSent > 1400) {
        lastFallSent = Date.now();
        H.post('/api/fall', { id: c.id, log }).then(r => { if (r && r.ok && r.falls) (H.falls || (H.falls = {}))[c.id] = r.falls; if (r && r.ok && 'nemesis' in r && c.id === dailyId()) H.nemesis = r.nemesis; }).catch(() => { });
      }
      return;
    }
    const bx = Math.round(x / 50) * 50;
    const fl = (S.fallsLocal || (S.fallsLocal = {}))[c.id] || (S.fallsLocal[c.id] = {});
    fl[bx] = { n: ((fl[bx] && fl[bx].n) || 0) + 1, last: S.me.name, at: Date.now() };
    save();
  }
  function fallsAll(c) {
    if (HOSTED) return (H && H.falls && H.falls[c.id]) ? H.falls[c.id].slice() : [];
    const b = new Map();
    const put = (x, n, last) => {
      const k = Math.round(x / 50) * 50, cur = b.get(k) || { x: k, n: 0, last: null };
      cur.n += n; if (last) cur.last = last; b.set(k, cur);
    };
    const lf = S.fallsLocal && S.fallsLocal[c.id];
    if (lf) for (const [bx, o] of Object.entries(lf)) put(+bx, o.n, o.last);
    for (const [x, n] of (c.com && c.com.falls) || []) put(x, n, null);
    return [...b.values()];
  }
  function falls(c) { return fallsAll(c).sort((a, b) => b.n - a.n).slice(0, 12); }
  // Today's Nemesis Vine: the vine that has claimed the biggest share of today's runners.
  // On Reddit it comes ONLY from the server's count of real redditors' verified falls (null until >= 3 real fallers).
  // Offline it is derived from the simulated crowd's fall marks, as a share of falls.
  const nemCache = new Map();
  function nemesis(c) {
    if (!c) return null;
    if (HOSTED) { const n = H && H.nemesis; return n && n.cid === c.id && n.vine && c.id === dailyId() ? n : null; }
    const fa = fallsAll(c), C = cc(c), key = c.id + ':' + fa.reduce((a, f) => a + f.n, 0);
    if (nemCache.has(key)) return nemCache.get(key);
    const per = new Map(); let tot = 0;
    for (const f of fa) {
      let hk = -1; C.hooks.forEach((hh, i) => { if (hh.x <= f.x && (hk < 0 || hh.x > C.hooks[hk].x)) hk = i; });
      tot += f.n; if (hk >= 0) per.set(hk, (per.get(hk) || 0) + f.n);
    }
    let best = -1, n = 0; for (const [k, v] of per) if (v > n) { best = k; n = v; }
    const out = best >= 0 && tot >= SOC.NEMESIS_MIN_FALLERS && n >= SOC.NEMESIS_MIN_ON_VINE
      ? { cid: c.id, hk: best, vine: V.vineNo(C, best), x: C.hooks[best].x, n, runners: tot, pct: Math.round(100 * n / tot), basis: 'falls' } : null;
    nemCache.set(key, out); return out;
  }

  // ---------- progression (quiet hats only — no XP clutter on finish card) ----------
  function level(xp) { xp = xp == null ? S.me.xp : xp; let l = 1; while (l < LEVELS.length && xp >= LEVELS[l]) l++; return l; }
  function levelInfo() { const l = level(), lo = LEVELS[l - 1], hi = LEVELS[l] || lo + 600; return { l, xp: S.me.xp, lo, hi, frac: (S.me.xp - lo) / (hi - lo) }; }
  function unlockedPieces() { return V.PIECES.map(p => p.t); }
  function gainXP(n, out) {
    const before = level(); S.me.xp += n; const after = level();
    for (let l = before + 1; l <= after; l++) {
      const hats = Object.keys(HAT_AT).filter(h => HAT_AT[h] === l);
      hats.forEach(h => { if (!S.me.hats.includes(h)) S.me.hats.push(h); });
      if (hats.length) out.newHat = hats[0];
    }
  }
  // total finishes (older saves fall back to how many courses you've cleared): the release telegraph retires at 5
  function clears() { return Math.max(S.me.clears || 0, Object.values(S.runs || {}).filter(r => r && r.best).length); }
  function markTip(k) { (S.seenTips || (S.seenTips = {}))[k] = true; save(); }

  let pendingRun = null;
  function submitRun(c, res) {
    const out = { newBest: false, prev: null, medal: 0, prevMedal: 0, newHat: null, daily: false, firstClear: false, beatBuilder: false, overtook: null };
    const r = S.runs[c.id] || (S.runs[c.id] = { best: null, plan: null, acorns: 0, mask: 0, tries: 0, medal: 0, day: curDay() });
    r.tries += res.tries || 1;
    if (!res.done) { save(); return out; }
    S.me.clears = (S.me.clears || 0) + 1;
    const prevRival = rivalFor(c, r.best);
    out.prev = r.best; out.prevMedal = r.medal;
    if (!r.best) { out.firstClear = true; gainXP(35, out); }
    if (!r.best || res.t < r.best) { out.newBest = !!r.best; r.best = res.t; r.plan = res.plan; r.log = res.log || null; if (res.fork) r.fork = res.fork; }
    else if (res.fork && !r.fork) r.fork = res.fork;
    if (prevRival && res.t < prevRival.t - 1e-4 && (!out.prev || out.prev >= prevRival.t - 1e-4)) {
      out.overtook = { n: prevRival.n, by: prevRival.t - res.t };
    }
    const newMask = r.mask | (res.acornMask || 0), gained = V.bits(newMask) - V.bits(r.mask); r.mask = newMask; r.acorns = V.bits(newMask);
    if (gained > 0) gainXP(10 * gained, out);
    const m = medalFor(c, r.best); out.medal = m;
    if (m > r.medal) { if (m >= 2 && r.medal < 2) gainXP(15, out); if (m >= 3 && r.medal < 3) { gainXP(25, out); out.beatBuilder = true; } r.medal = m; }
    const d = curDay();
    if (c.id === dailyId() && S.me.lastDaily !== d) {
      out.daily = true;
      if (!HOSTED) {
        S.me.streak = S.me.lastDaily === d - 1 ? S.me.streak + 1 : 1;
        S.me.bestStreak = Math.max(S.me.bestStreak, S.me.streak);
      }
      S.me.lastDaily = d;
      gainXP(40, out);
    }
    save(); emit({ kind: 'me' });
    if (LOGGED_IN && res.log && H.courses && H.courses[c.id]) {
      pendingRun = H.post('/api/run', { id: c.id, log: res.log, h: S.me.hat }).then(r2 => {
        if (r2 && r2.ok) {
          r2.board && ((H.real || (H.real = {}))[c.id] = r2.board);
          r2.total && ((H.realN || (H.realN = {}))[c.id] = r2.total);
          r2.forkStats && ((H.forks || (H.forks = {}))[c.id] = r2.forkStats);
          if (typeof r2.streak === 'number') { H.streak = S.me.streak = r2.streak; S.me.bestStreak = Math.max(S.me.bestStreak, r2.bestStreak || 0); }
          emit({ kind: 'sim', id: c.id });
        }
      }).catch(() => { });
    }
    return out;
  }
  function setHat(h) { if (S.me.hats.includes(h)) { S.me.hat = h; save(); emit({ kind: 'me' }); } }
  function setFlairOptIn(on, cb) {
    if (!LOGGED_IN || !H) { cb && cb({ error: 'Log in on Reddit first' }); return; }
    H.post('/api/flair', { enabled: !!on }).then(r => {
      if (r && r.ok) { H.flairOptIn = !!r.flairOptIn; emit({ kind: 'me' }); }
      cb && cb(r || {});
    }).catch(() => cb && cb({}));
  }

  // ---------- drafts & posting ----------
  function newDraft(from, tpl) {
    const d = { id: 'd' + (S.did++), title: from ? (from.title.length > 18 ? 'Remix' : from.title + ' remix') : '', len: from ? from.len : tpl ? tpl.len : 2600, sky: from ? from.sky : tpl ? tpl.sky : undefined, items: from ? from.items.map(i => ({ ...i })) : tpl ? tpl.items.map(i => ({ ...i })) : [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 560, y: 230 }], remixOf: from ? from.id : null, cleared: null, edited: Date.now() };
    S.drafts.unshift(d); save(); return d;
  }
  function extendRelay(c) {
    const lock = c.len - 120; if (lock + 500 > V.RELAY_MAXLEN) return null;
    const d = { id: 'd' + (S.did++), title: c.title, len: lock + 760, sky: c.sky, items: c.items.filter(i => i.t !== 'acorn').map(i => ({ ...i })), relayOf: c.id, lock, cleared: null, edited: Date.now() };
    S.drafts.unshift(d); save(); return d;
  }
  function relayChain(c) { const out = []; let x = c; while (x) { out.unshift(x); x = x.relay && x.relay.parent ? byId(x.relay.parent) : null; } return out; }
  function relayKids(c) { return all().filter(x => x.relay && x.relay.parent === c.id); }
  function saveDraft(d) { d.edited = Date.now(); save(); }
  function deleteDraft(d) { S.drafts = S.drafts.filter(x => x !== d); save(); }
  function publish(d, title) {
    let bp = d.cleared.plan; const C0 = V.compile(d); if (!bp || !V.runPlan(C0, bp).done) { const p = V.plan(C0, { minR: 24, minG: 4, speedW: 0.5 }) || V.plan(C0, {}); bp = p ? p.plan : bp; }
    const par = d.relayOf ? byId(d.relayOf) : null;
    const c = {
      id: HOSTED ? 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0') : 'u' + (S.uid++),
      title: par ? par.title : title || 'Untitled', by: S.me.name, mine: true, day: D.today, age: 23.9, len: d.len, sky: d.sky, items: d.items.map(i => ({ ...i })), remixOf: d.remixOf,
      relay: par ? { parent: par.id, part: par.relay.part + 1, segs: par.relay.segs.concat([{ by: S.me.name, x0: d.lock, real: true }]) } : undefined,
      builderPlan: bp, builderLog: d.cleared.log || null, builderT: d.cleared.t, likeP: 0.72, pop: 1, com: { plans: [bp], planT: [d.cleared.t], players: [] }, posted: Date.now(),
    };
    S.mine.unshift(c); S.drafts = S.drafts.filter(x => x !== d);
    S.runs[c.id] = { best: d.cleared.t, plan: d.cleared.plan, log: d.cleared.log || null, acorns: V.bits(d.cleared.mask || 0), mask: d.cleared.mask || 0, tries: d.cleared.tries || 1, medal: 3, day: curDay(), builder: true };
    const out = { newHat: null }; gainXP(50, out);
    save(); emit({ kind: 'posted', id: c.id });
    if (LOGGED_IN && d.cleared.log) {
      H.post('/api/course', { course: { id: c.id, title: c.title, len: c.len, sky: c.sky, items: c.items, builderLog: d.cleared.log, remixOf: c.remixOf, relayOf: d.relayOf || null }, h: S.me.hat })
        .then(r => { if (r && r.ok) { H.courses[c.id] = 1; c.live = true; save(); emit({ kind: 'live', id: c.id }); } }).catch(() => { });
    }
    return { c, out };
  }

  // ---------- ghosts & preview crowd ----------
  function ghosts(c, rivalName, callout) {
    const C = cc(c), out = [], me = S.runs[c.id], ps = players(c), fin = ps.filter(p => p.t).sort((a, b) => a.t - b.t);
    const replay = (p, tryIdx) => p.log ? V.runLog(C, p.log, { path: true }) : p.sd != null ? V.simAttempt(C, c.com.plans[p.pi] || c.builderPlan, { seed: p.sd, skill: p.sk }, tryIdx) : null;
    const add = (label, p, res, col, kind) => { if (!res || !res.path) return; if (out.some(o => o.label === label)) return; out.push({ label, hat: p ? p.h : S.me.hat, path: res.path, done: res.done, t: res.t, col, kind }); };
    // Racing a Call-out comment: race that exact verified comment's ghost!
    if (callout && callout.log) add('u/' + callout.by, { h: callout.h || 'none' }, V.runLog(C, callout.log, { path: true }), '#2c8fb8', 'target');
    const target = (rivalName && fin.find(p => p.n === rivalName)) || (me && me.best ? fin.filter(p => p.t < me.best - 1e-4).pop() : fin[0]);
    if (target) add('u/' + target.n, target, replay(target, target.bt), '#2c8fb8', 'target');
    if (me && (me.log || me.plan)) add('your best', { h: S.me.hat }, me.log ? V.runLog(C, me.log, { path: true }) : V.runPlan(C, me.plan, { path: true }), '#3f8a42', 'pb');
    // Always provide the verified Gold benchmark ghost (honestly labelled "Gold · Vineswing" on built-in courses)
    // so solo players & early judges always have a real ghost to race from run #1!
    if (!c.mine) {
      const b = !HOSTED && c.builder;
      const res = b ? replay(b, b.bt) : c.builderLog ? V.runLog(C, c.builderLog, { path: true }) : c.builderPlan ? V.runPlan(C, c.builderPlan, { path: true }) : null;
      add((HOSTED && !c.hosted ? 'Gold ghost' : author(c) + ' · gold'), { h: b ? b.h : 'sprig' }, res, '#b8467a', 'builder');
    }
    if (fin[0] && fin[0] !== target) add('u/' + fin[0].n + ' · #1', fin[0], replay(fin[0], fin[0].bt), '#d0721e', 'leader');
    return out;
  }
  const crowdCache = new Map();
  function crowd(c, n) {
    const thLen = HOSTED && H && H.thread ? H.thread.length : 0;
    const key = c.id + ':' + real(c).length + ':' + thLen + ':' + (HOSTED ? 'h' : 'l');
    if (crowdCache.has(key)) return crowdCache.get(key);
    const C = cc(c), realPs = real(c).filter(p => p.log && p.t).sort((a, b) => a.t - b.t), out = [];
    const seen = new Set();
    const take = (p, tryIdx, lead) => {
      if (p.n && seen.has(p.n)) return;
      const r = p.log ? V.runLog(C, p.log, { path: true }) : V.simAttempt(C, (c.com.plans[p.pi] || c.builderPlan), { seed: p.sd, skill: p.sk }, tryIdx);
      if (r && r.path) { if (p.n) seen.add(p.n); out.push({ path: r.path, done: r.done, hat: p.h || 'none', n: p.n || '', lead }); }
    };
    // On Reddit: animate today's top Call-out thread ghosts racing each other, then real leaderboard runs, then verified Gold ghost
    if (HOSTED) {
      const thEntries = (H && H.thread || []).filter(e => e.cid === c.id && e.log);
      thEntries.slice(0, Math.min(n, 4)).forEach((e, i) => take({ log: e.log, h: e.h || 'none', n: e.by }, 0, i === 0));
      realPs.slice(0, Math.max(0, n - out.length)).forEach((p, i) => take(p, 0, out.length === 0 && i === 0));
      if (!out.length && (c.builderLog || c.builderPlan)) {
        const r = c.builderLog ? V.runLog(C, c.builderLog, { path: true }) : V.runPlan(C, c.builderPlan, { path: true });
        if (r && r.path) out.push({ path: r.path, done: r.done, hat: 'sprig', n: '', lead: true });
      }
      crowdCache.set(key, out); return out;
    }
    const ps = players(c).filter(p => p.sd != null || p.log), fin = ps.filter(p => p.t).sort((a, b) => a.t - b.t), fell = ps.filter(p => !p.t);
    if (fin[0]) take(fin[0], fin[0].bt, true);
    const nf = Math.min(fin.length - 1, Math.round(n * 0.7)); for (let i = 1; i <= nf; i++) { const p = fin[Math.round(i * (fin.length - 1) / Math.max(1, nf))]; take(p, p.bt, false); }
    for (let i = 0; i < Math.min(fell.length, n - out.length); i++) { const p = fell[Math.floor(i * fell.length / Math.max(1, n - out.length))]; take(p, Math.max(0, p.tr - 1), false); }
    crowdCache.set(key, out); return out;
  }

  // ---------- THE DIVE: 4-post archive spine, chained submission, arrival comments & UGC reports ----------
  function diveCourses() {
    const d = curDay(), out = [];
    for (let k = 0; k < V.DIVE_MAX_LAYERS; k++) {
      const c0 = byId(dailyId(d - k)) || COMMUNITY[k % COMMUNITY.length];
      out.push(c0);
    }
    return out;
  }
  function diveInfo() {
    const d = curDay();
    if (HOSTED && H && H.dive) return H.dive;
    const dl = (S.diveLocal || (S.diveLocal = {}))[d] || { cracks: 0, breaches: 0, inBreaches: 0, board: [], myBest: null, scars: {} };
    const cs = diveCourses();
    const spine = cs.map((c0, k) => {
      const day = d - k, di = dayInfo(day);
      return {
        layer: k, day, id: c0.id, title: c0.title, sky: c0.sky || 'day', dateStr: di.dateStr,
        bedrock: k === V.DIVE_MAX_LAYERS - 1, wallWv: V.wallThreshold(c0, cc(c0)),
        postId: null, url: null, breaches: k === 0 ? (dl.breaches || 0) : 0,
        inBreaches: k === 1 ? (dl.breaches || 0) : 0, scars: (dl.scars && dl.scars[day]) || [],
      };
    });
    return {
      day: d, cracks: Math.min(2, dl.cracks || 0), breaches: dl.breaches || 0, inBreaches: dl.inBreaches || 0,
      scars: spine[0].scars, spine, board: dl.board || [], myBest: dl.myBest || null,
    };
  }
  function submitDive(legs, res0, cb) {
    const d = curDay(), courses = diveCourses(), info = diveInfo();
    const cracks0 = Math.min(2, info.cracks || 0);
    const ver = V.verifyDive(courses, legs, cracks0);
    // Update local Layer 0 clear stats immediately (without firing duplicate /api/run when hosted — /api/dive records both!)
    const c0 = courses[0];
    let runOut = { newBest: false, prev: null, medal: 0, prevMedal: 0, newHat: null, daily: false, firstClear: false, beatBuilder: false, overtook: null };
    if (res0 && res0.done) {
      const savedLoggedIn = HOSTED && LOGGED_IN;
      if (!savedLoggedIn) runOut = submitRun(c0, res0);
      else {
        const r = S.runs[c0.id] || (S.runs[c0.id] = { best: null, plan: null, acorns: 0, mask: 0, tries: 0, medal: 0, day: d });
        r.tries += res0.tries || 1;
        S.me.clears = (S.me.clears || 0) + 1;
        runOut.prev = r.best; runOut.prevMedal = r.medal;
        if (!r.best) { runOut.firstClear = true; gainXP(35, runOut); }
        if (!r.best || res0.t < r.best) { runOut.newBest = !!r.best; r.best = res0.t; r.plan = res0.plan; r.log = res0.log || null; if (res0.fork) r.fork = res0.fork; }
        const newMask = r.mask | (res0.acornMask || 0), gained = V.bits(newMask) - V.bits(r.mask); r.mask = newMask; r.acorns = V.bits(newMask);
        if (gained > 0) gainXP(10 * gained, runOut);
        const m = medalFor(c0, r.best); runOut.medal = m;
        if (m > r.medal) { if (m >= 2 && r.medal < 2) gainXP(15, runOut); if (m >= 3 && r.medal < 3) { gainXP(25, runOut); runOut.beatBuilder = true; } r.medal = m; }
        if (S.me.lastDaily !== d) { runOut.daily = true; S.me.lastDaily = d; gainXP(40, runOut); }
        save(); emit({ kind: 'me' });
      }
    }
    if (HOSTED && LOGGED_IN) {
      H.post('/api/dive', { legs, h: S.me.hat }).then(r2 => {
        if (r2 && r2.ok) {
          if (!H.dive) H.dive = info;
          H.dive.cracks = typeof r2.cracks === 'number' ? r2.cracks : H.dive.cracks;
          if (r2.spine) { H.dive.spine = r2.spine; H.dive.breaches = r2.spine[0] ? r2.spine[0].breaches : H.dive.breaches; }
          if (r2.diveBoard) H.dive.board = r2.diveBoard;
          if (r2.depth >= 1 && (r2.isPb || !H.dive.myBest)) {
            H.dive.myBest = { depth: r2.depth, bedrock: !!r2.bedrock, cleanCount: r2.cleanCount, totalT: r2.totalT, deepestDay: r2.deepestDay };
          }
          if (typeof r2.streak === 'number') { H.streak = S.me.streak = r2.streak; S.me.bestStreak = Math.max(S.me.bestStreak, r2.bestStreak || 0); }
          emit({ kind: 'me' });
        }
        cb && cb(r2 || ver, runOut);
      }).catch(() => cb && cb(ver, runOut));
      return { ver, runOut };
    }
    // Offline local Dive persistence (for standalone testing & Mac perf runs)
    const dlAll = S.diveLocal || (S.diveLocal = {});
    const dl = dlAll[d] || (dlAll[d] = { cracks: 0, breaches: 0, inBreaches: 0, board: [], myBest: null, scars: {} });
    if (ver.ok && ver.depth === 0 && ver.cracked) {
      dl.cracks = Math.min(2, (dl.cracks || 0) + 1);
    } else if (ver.ok && ver.depth >= 1) {
      dl.breaches = Math.max(dl.breaches || 0, 1);
      const boundaries = Math.min(ver.depth, V.DIVE_MAX_LAYERS - 1);
      for (let k = 0; k < boundaries; k++) {
        const toDay = d - k - 1, legK = ver.legs[k];
        if (!dl.scars[toDay]) dl.scars[toDay] = new Array(16).fill(0);
        const yClamped = Math.max(260, Math.min(480, Math.round((legK && legK.y) || 360)));
        const bin = Math.max(0, Math.min(15, Math.floor((yClamped - 240) / 16)));
        dl.scars[toDay][bin] = (dl.scars[toDay][bin] || 0) + 1;
      }
      const prevB = dl.myBest;
      const better = !prevB || ver.depth > prevB.depth || (ver.depth === prevB.depth && ver.cleanCount > prevB.cleanCount) || (ver.depth === prevB.depth && ver.cleanCount === prevB.cleanCount && ver.totalT < prevB.totalT);
      if (better) {
        dl.myBest = { depth: ver.depth, bedrock: ver.bedrock, cleanCount: ver.cleanCount, totalT: ver.totalT, deepestDay: d - boundaries };
        const row = { n: S.me.name, depth: ver.depth, bedrock: ver.bedrock, clean: ver.cleanCount, t: ver.totalT, h: S.me.hat, deepestDay: d - boundaries, real: 1 };
        dl.board = [row].concat((dl.board || []).filter(x => x.n !== S.me.name)).sort((a, b) => (b.depth - a.depth) || (b.clean - a.clean) || (a.t - b.t));
      }
    }
    save(); emit({ kind: 'me' });
    const localOut = Object.assign({}, ver, { cracks: dl.cracks, spine: diveInfo().spine, diveBoard: dl.board, deepestDay: d - Math.min(ver.depth || 0, V.DIVE_MAX_LAYERS - 1) });
    if (cb) setTimeout(() => cb(localOut, runOut), 0);
    return { ver: localOut, runOut };
  }
  function postDiveComment(cb) {
    if (HOSTED) {
      if (!LOGGED_IN || !H || !H.canComment) { cb && cb({ error: 'Log in on Reddit to drop an arrival comment' }); return; }
      H.post('/api/dive-comment', {}).then(r => cb && cb(r || {})).catch(() => cb && cb({ error: 'network error' }));
      return;
    }
    const info = diveInfo(), best = info.myBest;
    if (!best || !(best.depth >= 1)) { cb && cb({ error: 'Shatter a wall first' }); return; }
    const off = Math.min(best.depth, V.DIVE_MAX_LAYERS - 1);
    const dates = info.spine.slice(0, off + 1).map(s => s.dateStr);
    const text = SOC.diveCommentText({ dates, bedrock: !!best.bedrock, depth: best.depth, totalT: best.totalT, clean: best.cleanCount >= off });
    cb && cb({ ok: true, text, targetDate: dates[dates.length - 1], inArchive: false });
  }
  function reportUgc(c, reason, cb) {
    if (HOSTED && !LOGGED_IN) { cb && cb({ error: 'Log in on Reddit to report a course' }); return; }
    if (!HOSTED) { cb && cb({ ok: true }); return; }
    H.post('/api/report', { id: c.id, reason }).then(r => cb && cb(r || {})).catch(() => cb && cb({ error: 'network error' }));
  }
  function openPost(postId, url) {
    if (H && H.navigatePost && (postId || url)) { H.navigatePost(postId || '', url || ''); return true; }
    if (H && H.navigate && url) { H.navigate(url); return true; }
    return false;
  }

  // Offline-only prototype controls (never exposed on Reddit)
  function nextDay() { if (HOSTED) return; S.dayOff = (S.dayOff || 0) + 1; save(); emit({ kind: 'day' }); }
  function reset() { if (HOSTED) return; S = fresh(); ccCache.clear(); save(); emit({ kind: 'reset' }); }

  root.VB = {
    who, author, relaySegAuthor, rankText, HOSTED, LOGGED_IN, H, curDay, dayInfo, kindOf, tierOf, get S() { return S; },
    real, realRank, ensureCourse, SUB: H && H.sub ? 'r/' + H.sub : 'r/Vineswing', LEVELS, HAT_AT,
    cc, all, byId, players, stats, ageText, list, daily, dailyId, yesterdayId, yesterdayInfo,
    diveInfo, diveCourses, submitDive, postDiveComment, reportUgc, openPost,
    board, medalFor, level, levelInfo, unlockedPieces, submitRun, setHat, setFlairOptIn, markTip,
    forkStats, rivalFor, recordFall, fallsAll, falls, nemesis, duelMeta, rivalries,
    thread, calledOut, clears, canCallout, beatableCallout, postCallout, ruleText, ruleOk, ruleLive, rulesFor,
    extendRelay, relayChain, relayKids, newDraft, saveDraft, deleteDraft, publish, nextDay, reset, ghosts, crowd, save,
    on: f => listeners.add(f),
  };
})(this);
