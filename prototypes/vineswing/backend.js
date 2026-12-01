// Vineswing "server": everything a Devvit backend would hold (posts, runs, leaderboards, notifications),
// simulated locally. The community is generated (data.js); your own posts get simulated redditors who
// actually play them with jittered copies of YOUR clearing run, so their finish rate reflects your course.
(function (root) {
  'use strict';
  const V = root.VS, D = root.VS_DATA, HU = root.VS_HOST && root.VS_HOST.username, KEY = 'vs-save-v3' + (HU ? ':' + HU : ''); // one save per Reddit account on a shared device
  const LEVELS = [0, 50, 120, 220, 350, 520, 740, 1000, 1300, 1650, 2100, 2600];
  const HAT_AT = { sprig: 2, acorn: 3, daisy: 4, beanie: 5, bow: 6, shroom: 7 }; // crown: featured creators only
  const ccCache = new Map();
  const cc = c => { let x = ccCache.get(c); if (!x || x.__v !== c.items.length + ':' + c.len) { x = V.compile(c); x.__v = c.items.length + ':' + c.len; ccCache.set(c, x); } return x; };

  function fresh() {
    return { v: 3, tut: false, signs: {}, signVotes: {}, chal: {}, segVotes: {}, relayBest: {}, fallsLocal: {}, harvest: {}, harvestC: {}, seenTips: {}, revenge: [], day: D.today, me: { name: 'you', xp: 0, hat: 'none', hats: ['none'], streak: 0, bestStreak: 0, lastDaily: null, featured: 0 },
      runs: {}, mine: [], extra: [], drafts: [], notes: [], extraSims: {}, rivals: {}, seen: {}, nid: 1, did: 1, uid: 1 };
  }
  let S = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o && o.v === 3) S = Object.assign(fresh(), o); } } catch (e) { }
  // hosted on Reddit (Devvit): the page boots with your username, your save and the real leaderboards (window.VS_HOST)
  const H = root.VS_HOST || null;
  // on Reddit, u/ always means a real redditor: simulated runners are "pace ghosts" shown without it,
  // and generated courses are credited to Vineswing, not to a made-up user
  const HOSTED = !!(H && H.username);
  const who = p => (!HOSTED || (p && p.real) ? 'u/' : '') + (p ? p.n : '?');
  const author = c => HOSTED && !c.hosted && !c.mine ? 'Vineswing' : 'u/' + c.by;
  if (H) {
    if (H.save && H.save.v === 3 && (H.save.savedAt || 0) >= (S.savedAt || 0)) S = Object.assign(fresh(), H.save);
    if (H.username) S.me.name = H.username;
  }
  let pushT = null;
  function save() {
    S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
    if (H && H.username) { clearTimeout(pushT); pushT = setTimeout(() => H.post('/api/save', { save: S }).catch(() => { }), 1500); }
  }
  // real redditors on a course (from the server), minus yourself
  // where you stand among real redditors on this course (null when you have no verified finish there)
  function realRank(c) {
    const me = S.runs[c.id]; if (!HOSTED || !me || !me.best) return null;
    const L = (H.real && H.real[c.id]) || [], others = L.filter(p => p.n !== S.me.name), mine = Math.round(me.best * 1000) / 1000; // the server keeps times to the ms
    const rank = 1 + others.filter(p => p.t < mine - 1e-6).length;
    return { rank, total: Math.max(others.length + 1, (H.realN && H.realN[c.id]) || 0) };
  }
  // "#3 of 12 redditors" on Reddit; "#11 of 69" (everyone, simulated players included) in the offline prototype
  function rankText(c) {
    const rr = realRank(c); if (rr) return rr.total === 1 ? 'First redditor to finish' : `#${rr.rank} of ${rr.total} redditors`;
    const bd = board(c); return bd.mine ? `#${bd.mine.rank} of ${stats(c).finishes}` : '';
  }
  function real(c) { const L = H && H.real && H.real[c.id]; return L ? L.filter(p => p.n !== S.me.name) : []; }

  const listeners = new Set(); const emit = (ev) => listeners.forEach(f => { try { f(ev); } catch (e) { console.error(e); } });

  // ---------- courses ----------
  const COMMUNITY = D.courses;
  // hosted: courses other players built (from the server), shaped like community courses
  const hostCache = new Map();
  function fromHost(u) {
    let c = hostCache.get(u.id); if (c) return c;
    const C0 = V.compile(u); let plan = null; try { plan = V.planFromLog(C0, u.builderLog); } catch (e) { }
    const hrs = Math.max(0, (Date.now() - u.posted) / 3600000);
    c = { id: u.id, title: u.title, by: u.by, day: S.day - Math.floor(hrs / 24), age: 24 - (hrs % 24), len: u.len, sky: u.sky, items: u.items, relay: u.relay, remixOf: u.remixOf,
      builderLog: u.builderLog, builderPlan: plan, builderT: u.builderT, likeP: 0.72, pop: 1, com: { plans: plan ? [plan] : [], planT: [u.builderT], players: [], falls: [] }, posted: u.posted, hosted: true };
    hostCache.set(u.id, c); if (H) H.courses[u.id] = 1; return c;
  }
  function hosted() { if (!H || !H.ucourses) return []; const mine = new Set(S.mine.map(c => c.id)); return H.ucourses.filter(u => !mine.has(u.id)).map(fromHost); }
  function all() { return COMMUNITY.filter(c => c.day <= S.day && (!c.bonus || harvest().unlocked)).concat(S.mine, S.extra || [], hosted()); }
  function byId(id) { return COMMUNITY.find(c => c.id === id) || S.mine.find(c => c.id === id) || (S.extra || []).find(c => c.id === id) || hosted().find(c => c.id === id) || null; }
  function bonusCourse() { return COMMUNITY.find(c => c.bonus) || null; }
  // a course's players: generated ones + any extra simulated arrivals (e.g. yours)
  function players(c) { return real(c).concat(c.com ? c.com.players : [], S.extraSims[c.id] || []); }
  function pop() { return 1; } // every runner shown is a (simulated) person; no multipliers
  function stats(c) {
    const ps = players(c), fin = ps.filter(x => x.t), me = S.runs[c.id];
    const plays = ps.length + (me ? 1 : 0), finishes = fin.length + (me && me.best ? 1 : 0);
    const likes = Math.round(plays * c.likeP * 0.62) + (me && me.rated === 1 ? 1 : 0);
    const tries = ps.length ? ps.reduce((a, x) => a + x.tr, 0) / ps.length : 0;
    const comments = c.hosted ? 0 : Math.round(plays * 0.035 + (c.title.length % 7));
    return { plays, finishes, rate: plays ? finishes / plays : 0, likes, tries, comments, best: fin.length ? Math.min(...fin.map(x => x.t)) : null };
  }
  function ageText(c) { const h = (S.day - c.day) * 24 + (24 - c.age); if (h < 1) return 'just now'; if (h < 24) return Math.round(h) + 'h'; return Math.round(h / 24) + 'd'; }
  function hotScore(c) { const s = stats(c), h = (S.day - c.day) * 24 + (24 - c.age); return (s.likes + 4) / Math.pow(h + 3, 1.25); }
  function list(kind) {
    const L = all().filter(c => !c.daily || true);
    const ago = c => (S.day - c.day) * 24 + (24 - c.age);
    if (kind === 'real') return L.filter(c => c.hosted || (c.mine && c.live)).sort((a, b) => ago(a) - ago(b));
    if (kind === 'new') return L.sort((a, b) => ago(a) - ago(b));
    if (kind === 'top') return L.sort((a, b) => stats(b).likes - stats(a).likes);
    if (kind === 'hard') return L.filter(c => stats(c).plays > 3).sort((a, b) => stats(a).rate - stats(b).rate);
    return L.sort((a, b) => hotScore(b) - hotScore(a));
  }
  // course of the day: picked from yesterday's posts; first-time creators get a nudge so new builders get seen
  const DAILY_FIXED = { 34: 'c1' };
  // the week has a shape: Gentle Monday building to Brutal Sunday (day 31 is a Monday)
  const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], WEEK_TIER = ['gentle', 'steady', 'steady', 'tricky', 'tough', 'tricky', 'brutal'];
  function dayInfo(day) { day = day || S.day; const i = ((day - 31) % 7 + 7) % 7, K = root.VK; return { wd: WEEK[i], tier: K ? K.TIERS.find(t => t.k === WEEK_TIER[i]) : null }; }
  function kindOf(c) { const K = root.VK; return c && c.kind && K && K.KINDS[c.kind] ? K.KINDS[c.kind] : null; }
  function tierOf(c) { const K = root.VK; return K ? K.tierOf(stats(c).rate) : null; }
  function dailyId(day) {
    day = day || S.day; if (DAILY_FIXED[day]) return DAILY_FIXED[day];
    if (S.dailyPick && S.dailyPick[day]) return S.dailyPick[day];
    const cands = all().filter(c => c.day === day - 1 || (c.mine && c.day <= day - 1 && !c.featured));
    let best = null, bs = -1;
    // pick for the day's tier, and don't repeat yesterday's kind of course
    const want = dayInfo(day).tier, aim = want ? (want.min + Math.min(want.max, 0.85)) / 2 : 0.45, pid = DAILY_FIXED[day - 1] || (S.dailyPick && S.dailyPick[day - 1]), prev = pid ? byId(pid) : null;
    for (const c of cands) { const st = stats(c); let sc = c.likeP * (0.5 + Math.min(1, st.plays / 40)) * (1 - Math.abs(st.rate - aim)); if (want && root.VK.tierOf(st.rate).k === want.k) sc *= 1.5; if (prev && prev.kind && prev.kind === c.kind) sc *= 0.6; if (c.mine && !S.me.featured && st.plays >= 20 && st.rate > 0.2 && st.rate < 0.9) sc *= 1.6; if (sc > bs) { bs = sc; best = c; } }
    const id = best ? best.id : 'c1'; S.dailyPick = S.dailyPick || {}; S.dailyPick[day] = id; save(); return id;
  }
  function daily() { return byId(dailyId()); }
  function postsOn(day) { return all().filter(c => c.day === day).length; }

  // ---------- leaderboard ----------
  function board(c) {
    const ps = players(c).filter(x => x.t).sort((a, b) => a.t - b.t), me = S.runs[c.id];
    let mine = null, faster = -1;
    if (me && me.best) { faster = ps.filter(x => x.t < me.best).length; mine = { n: 'you', h: S.me.hat, t: me.best, ac: me.acorns, rank: faster + 1, me: true }; }
    const rows = ps.map((x, i) => ({ n: x.n, h: x.h, t: x.t, ac: x.ac, rank: i + 1 + (mine && i >= faster ? 1 : 0), sim: x }));
    return { rows, mine, total: stats(c).finishes };
  }
  function medalFor(c, t) { if (t == null) return 0; if (c.builderT && Math.round(t * 100) <= Math.round(c.builderT * 100)) return 3; if (c.builderT && t <= c.builderT * 1.25) return 2; return 1; }

  // ---------- me / progression ----------
  function level(xp) { xp = xp == null ? S.me.xp : xp; let l = 1; while (l < LEVELS.length && xp >= LEVELS[l]) l++; return l; }
  function levelInfo() { const l = level(), lo = LEVELS[l - 1], hi = LEVELS[l] || lo + 600; return { l, xp: S.me.xp, lo, hi, frac: (S.me.xp - lo) / (hi - lo) }; }
  function unlockedPieces() { return V.PIECES.map(p => p.t); } // every piece from day one; levels give cosmetics
  function gainXP(n, why, out) {
    const before = level(); S.me.xp += n; const after = level(); out.xp.push([n, why]);
    for (let l = before + 1; l <= after; l++) {
      const pieces = [], hats = Object.keys(HAT_AT).filter(h => HAT_AT[h] === l);
      hats.forEach(h => { if (!S.me.hats.includes(h)) S.me.hats.push(h); });
      out.levelUp = { l, pieces, hats };
    }
  }
  // ---------- runner-first Reddit social state: forks, harvest, death hotspots, relay menace ----------
  const HARVEST_GOAL = 25;
  function forkStats(c) {
    if (!c || !c.fork) return null;
    const hf = H && H.forks && H.forks[c.id];
    const hasReal = !!(hf && (hf.hi + hf.lo) > 0);
    const base = hasReal ? { hi: hf.hi, lo: hf.lo } : (c.com && c.com.fork ? { hi: c.com.fork.hi || 0, lo: c.com.fork.lo || 0 } : { hi: 0, lo: 0 });
    const me = S.runs[c.id];
    let hi = base.hi, lo = base.lo;
    if (!hasReal && me && me.fork) { if (me.fork === 1) hi++; else if (me.fork === 2) lo++; }
    const total = hi + lo;
    const hiPct = total ? Math.round(100 * hi / total) : 50;
    return { hi, lo, total, hiPct, loPct: 100 - hiPct, hiLabel: c.fork.hi || 'High Road', loLabel: c.fork.lo || 'Low Road', real: hasReal };
  }
  function harvest() {
    if (HOSTED && H && H.harvest) return H.harvest;
    // offline prototype: starts close to the goal (22/25) so grabbing 3 acorns unlocks Moonlit Hollow live!
    const d = S.day, base = 22 + ((d - 34) % 3);
    const mine = (S.harvest && S.harvest[d]) || 0;
    const total = base + mine;
    return { day: d, total, goal: HARVEST_GOAL, unlocked: total >= HARVEST_GOAL, mine, top: [{ n: 'fern_rake55', c: 6 }, { n: 'moss_vole12', c: 5 }, ...(mine ? [{ n: S.me.name, c: mine, me: true }] : [])] };
  }
  function addLocalHarvest(cid, ac) {
    if (HOSTED || ac <= 0) return { added: 0, justUnlocked: false };
    const d = S.day, before = harvest().unlocked;
    const map = (S.harvestC || (S.harvestC = {}))[d] || (S.harvestC[d] = {});
    const prev = map[cid] || 0;
    if (ac <= prev) return { added: 0, justUnlocked: false };
    const added = ac - prev; map[cid] = ac;
    (S.harvest || (S.harvest = {}))[d] = ((S.harvest && S.harvest[d]) || 0) + added;
    return { added, justUnlocked: !before && harvest().unlocked };
  }
  let lastFallSent = 0;
  function recordFall(c, x) {
    if (!c || !Number.isFinite(x)) return;
    const bx = Math.round(x / 50) * 50;
    // track relay survival progress for every runner (90% never build, still get survival stats!)
    if (c.relay && c.relay.segs) {
      const seg = V.segOf(c, x), pct = Math.max(0, Math.min(99, Math.round(100 * (x - V.START.x) / Math.max(1, c.len - V.START.x))));
      const prev = (S.relayBest || (S.relayBest = {}))[c.id];
      if (!prev || x > prev.x) S.relayBest[c.id] = { x: Math.round(x), seg, pct, by: c.relay.segs[seg] ? c.relay.segs[seg].by : c.by };
    }
    const fl = (S.fallsLocal || (S.fallsLocal = {}))[c.id] || (S.fallsLocal[c.id] = {});
    const cur = fl[bx] || { n: 0 };
    fl[bx] = { n: cur.n + 1, last: S.me.name, at: Date.now() };
    save();
    if (H && H.username && H.courses && H.courses[c.id] && Date.now() - lastFallSent > 1200) {
      lastFallSent = Date.now();
      H.post('/api/fall', { id: c.id, x: Math.round(x) }).then(r => { if (r && r.ok && r.falls) { (H.falls || (H.falls = {}))[c.id] = r.falls; } }).catch(() => { });
    }
  }
  function segVotes(c) {
    if (!c || !c.relay || !c.relay.segs) return [];
    const n = c.relay.segs.length;
    if (HOSTED && H && H.segVotes && H.segVotes[c.id] && H.segVotes[c.id].length === n) return H.segVotes[c.id];
    const loc = (S.segVotes && S.segVotes[c.id]) || {};
    const fa = fallsAll(c), tot = fa.reduce((a, f) => a + f.n, 0) || 1;
    return c.relay.segs.map((sg, i) => {
      const kills = fa.filter(f => f.x >= sg.x0 && (i === n - 1 || f.x < c.relay.segs[i + 1].x0)).reduce((a, f) => a + f.n, 0);
      const rate = kills / tot;
      const baseEvil = HOSTED ? 0 : Math.round(rate * 42);
      const baseClean = HOSTED ? 0 : Math.max(2, Math.round((1 - rate) * 18));
      const mine = loc[i] || null;
      return { evil: baseEvil + (mine === 'evil' ? 1 : 0), clean: baseClean + (mine === 'clean' ? 1 : 0), mine };
    });
  }
  function voteSeg(c, seg, kind) {
    if (!c || !c.relay || !c.relay.segs || seg < 0 || seg >= c.relay.segs.length) return;
    if (HOSTED && H && H.username && H.courses && H.courses[c.id]) {
      const list = (H.segVotes || (H.segVotes = {}))[c.id] || (H.segVotes[c.id] = segVotes(c).map(x => ({ ...x })));
      const row = list[seg];
      if (row) {
        if (row.mine === kind) { row[kind] = Math.max(0, row[kind] - 1); row.mine = null; }
        else { if (row.mine) row[row.mine] = Math.max(0, row[row.mine] - 1); row[kind]++; row.mine = kind; }
        emit({ kind: 'me' });
      }
      H.post('/api/segvote', { id: c.id, seg, kind }).then(r => { if (r && r.ok && r.segVotes) { H.segVotes[c.id] = r.segVotes; emit({ kind: 'me' }); } }).catch(() => { });
      return;
    }
    const loc = (S.segVotes || (S.segVotes = {}))[c.id] || (S.segVotes[c.id] = {});
    loc[seg] = loc[seg] === kind ? null : kind;
    save(); emit({ kind: 'me' });
  }
  function relayMenace(c) {
    if (!c || !c.relay || !c.relay.segs || !c.relay.segs.length) return null;
    const sg = c.relay.segs, fa = fallsAll(c), tot = fa.reduce((a, f) => a + f.n, 0) || 1, sv = segVotes(c);
    let best = null, bs = -1;
    sg.forEach((g, i) => {
      const kills = fa.filter(f => f.x >= g.x0 && (i === sg.length - 1 || f.x < sg[i + 1].x0)).reduce((a, f) => a + f.n, 0);
      const pct = Math.round(100 * kills / tot);
      const sc = pct + (sv[i] ? sv[i].evil * 1.5 : 0);
      if (sc > bs) { bs = sc; best = { seg: i, part: i + 1, by: g.by, pct, evil: sv[i] ? sv[i].evil : 0, clean: sv[i] ? sv[i].clean : 0 }; }
    });
    return best;
  }
  function rivalFor(c, bestT) {
    const r = S.runs[c.id], t = bestT != null ? bestT : (r && r.best);
    const realFin = real(c).filter(p => p.t).sort((a, b) => a.t - b.t);
    const allFin = players(c).filter(p => p.t).sort((a, b) => a.t - b.t);
    const pool = HOSTED && realFin.length ? realFin : allFin;
    if (!pool.length) return null;
    if (t == null) return pool[Math.floor(pool.length * 0.55)] || pool[0];
    return pool.filter(p => p.t < t - 1e-4).pop() || null;
  }
  function dismissRevenge(id) { S.revenge = (S.revenge || []).filter(x => x.id !== id); save(); emit({ kind: 'me' }); }
  function markTip(k) { (S.seenTips || (S.seenTips = {}))[k] = true; save(); }

  // record a finished/failed run. returns what changed (xp, medal, rank, overtake, harvest) for the finish card
  function submitRun(c, res) {
    const out = { xp: [], newBest: false, prev: null, medal: 0, prevMedal: 0, levelUp: null, daily: false, firstClear: false, beatBuilder: false, acornsNew: 0, overtook: null, harvestAdded: 0, harvestUnlocked: false };
    const r = S.runs[c.id] || (S.runs[c.id] = { best: null, plan: null, acorns: 0, mask: 0, tries: 0, medal: 0, rated: null, day: S.day });
    r.tries += res.tries || 1;
    if (!res.done) { save(); return out; }
    const prevRival = rivalFor(c, r.best);
    out.prev = r.best; out.prevMedal = r.medal;
    if (!r.best) { out.firstClear = true; gainXP(30, 'First clear', out); }
    if (!r.best || res.t < r.best) { out.newBest = !!r.best; r.best = res.t; r.plan = res.plan; r.log = res.log || null; if (res.fork) r.fork = res.fork; }
    else if (res.fork && !r.fork) r.fork = res.fork;
    if (prevRival && res.t < prevRival.t - 1e-4 && (!out.prev || out.prev >= prevRival.t - 1e-4)) {
      out.overtook = { n: prevRival.n, real: !!prevRival.real, by: prevRival.t - res.t };
      S.revenge = (S.revenge || []).filter(x => x.id !== c.id);
    }
    const acRun = V.bits(res.acornMask || 0);
    const hv = addLocalHarvest(c.id, acRun);
    out.harvestAdded = hv.added; out.harvestUnlocked = hv.justUnlocked;
    const newMask = r.mask | res.acornMask, gained = V.bits(newMask) - V.bits(r.mask); r.mask = newMask; r.acorns = V.bits(newMask);
    if (gained > 0) { out.acornsNew = gained; gainXP(10 * gained, gained + (gained > 1 ? ' acorns' : ' acorn'), out); }
    const m = medalFor(c, r.best); out.medal = m;
    if (m > r.medal) { if (m >= 2 && r.medal < 2) gainXP(15, 'Silver', out); if (m >= 3 && r.medal < 3) { gainXP(25, 'Beat the builder', out); out.beatBuilder = true; } r.medal = m; }
    if (c.id === dailyId() && S.me.lastDaily !== S.day) {
      out.daily = true; S.me.streak = S.me.lastDaily === S.day - 1 ? S.me.streak + 1 : 1; S.me.lastDaily = S.day; S.me.bestStreak = Math.max(S.me.bestStreak, S.me.streak);
      gainXP(40 + Math.min(5, S.me.streak) * 5, `Course of the Day · streak ${S.me.streak}`, out);
    }
    save(); emit({ kind: 'me' });
    // the server re-simulates the input log before the time counts
    if (H && H.username && res.log && H.courses[c.id]) pendingRun = H.post('/api/run', { id: c.id, log: res.log, h: S.me.hat }).then(r2 => {
      if (r2 && r2.ok) {
        r2.board && (H.real[c.id] = r2.board);
        r2.total && ((H.realN || (H.realN = {}))[c.id] = r2.total);
        r2.forkStats && ((H.forks || (H.forks = {}))[c.id] = r2.forkStats);
        r2.harvest && (H.harvest = r2.harvest);
        emit({ kind: 'sim', id: c.id });
      }
    }).catch(() => { });
    return out;
  }
  let pendingRun = null;
  function rate(c, v) { const r = S.runs[c.id]; if (!r || r.rated != null) return; r.rated = v; save(); }
  function setHat(h) { if (S.me.hats.includes(h)) { S.me.hat = h; save(); emit({ kind: 'me' }); } }

  // ---------- notifications ----------
  function note(text, kind, courseId) { S.notes.unshift({ id: S.nid++, text, kind, courseId, ts: Date.now(), read: false }); S.notes = S.notes.slice(0, 60); save(); emit({ kind: 'note', text, nkind: kind, courseId }); }
  function unread() { return S.notes.filter(n => !n.read).length; }
  function readAll() { S.notes.forEach(n => n.read = true); save(); emit({ kind: 'notes' }); }

  // ---------- drafts & posting ----------
  function newDraft(from, tpl) {
    const d = { id: 'd' + (S.did++), title: from ? (from.title.length > 18 ? 'Remix' : from.title + ' remix') : '', len: from ? from.len : tpl ? tpl.len : 2600, sky: from ? from.sky : tpl ? tpl.sky : undefined, items: from ? from.items.map(i => ({ ...i })) : tpl ? tpl.items.map(i => ({ ...i })) : [{ t: 'peg', x: 290, y: 250 }, { t: 'peg', x: 560, y: 230 }], remixOf: from ? from.id : null, cleared: null, edited: Date.now() };
    S.drafts.unshift(d); save(); return d;
  }
  // Pass the Vine: extend a relay part with your own segment (the vine so far is locked)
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
    // bots learn your course from your clearing run; if your run used mid-air tricks a plan can't express, they get a planner route instead
    let bp = d.cleared.plan; const C0 = V.compile(d); if (!bp || !V.runPlan(C0, bp).done) { const p = V.plan(C0, { minR: 24, minG: 4, speedW: 0.5 }) || V.plan(C0, {}); bp = p ? p.plan : bp; }
    const par = d.relayOf ? byId(d.relayOf) : null;
    const c = { id: H && H.username ? 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36).padStart(3, '0') : 'u' + (S.uid++), title: par ? par.title : title || 'Untitled', by: S.me.name, mine: true, day: S.day, age: 23.9, len: d.len, sky: d.sky, items: d.items.map(i => ({ ...i })), remixOf: d.remixOf,
      relay: par ? { parent: par.id, part: par.relay.part + 1, segs: par.relay.segs.concat([{ by: S.me.name, x0: d.lock }]) } : undefined,
      builderPlan: bp, builderLog: d.cleared.log || null, builderT: d.cleared.t, likeP: 0.6, pop: 1, com: { plans: [bp], planT: [d.cleared.t], players: [] }, posted: Date.now(), simQueue: 0 };
    const variety = new Set(c.items.map(i => i.t)).size; c.likeP = Math.min(0.95, 0.62 + variety * 0.035);
    S.mine.unshift(c); S.drafts = S.drafts.filter(x => x !== d);
    S.runs[c.id] = { best: d.cleared.t, plan: d.cleared.plan, log: d.cleared.log || null, acorns: V.bits(d.cleared.mask || 0), mask: d.cleared.mask || 0, tries: d.cleared.tries || 1, medal: 3, rated: null, day: S.day, builder: true };
    const out = { xp: [] }; gainXP(50, 'Posted a course', out);
    save(); emit({ kind: 'posted', id: c.id });
    if (H && H.username && d.cleared.log) H.post('/api/course', { course: { id: c.id, title: c.title, len: c.len, sky: c.sky, items: c.items, builderLog: d.cleared.log, remixOf: c.remixOf, relayOf: d.relayOf || null }, h: S.me.hat })
      .then(r => { if (r && r.ok) { H.courses[c.id] = 1; c.live = true; save(); emit({ kind: 'live', id: c.id }); } else note(`“${c.title}” couldn't go live for other players${r && r.error ? ': ' + r.error : ''}.`, 'quit', c.id); })
      .catch(() => note(`“${c.title}” couldn't reach the server. It's saved in your game.`, 'quit', c.id));
    return { c, out };
  }

  // ---------- live simulation of redditors playing YOUR courses ----------
  function simArrival(c, quiet) {
    const ex = S.extraSims[c.id] || (S.extraSims[c.id] = []), n = ex.length, seed = (c.posted % 100000) + n * 131 + 7;
    const r = V.rng(seed), skill = Math.pow(r(), 0.8);
    const sp = V.simPlayer(cc(c), c.builderPlan, seed, skill);
    const p = { n: V.name(r), h: r() < 0.55 ? V.HATS[1 + ((r() * (V.HATS.length - 1)) | 0)] : 'none', pi: 0, sk: +skill.toFixed(3), sd: sp.seed, tr: sp.tries, bt: sp.bestTry, t: sp.t ? +sp.t.toFixed(3) : null, ac: V.bits(sp.acorns), f: sp.falls };
    ex.push(p);
    // likes follow how the course actually plays
    const fin = ex.filter(x => x.t).length / ex.length, avgTries = ex.reduce((a, x) => a + x.tr, 0) / ex.length;
    c.likeP = Math.max(0.3, Math.min(0.97, 0.6 + 0.3 * (1 - Math.abs(fin - 0.5) * 2) + new Set(c.items.map(i => i.t)).size * 0.025 - (avgTries > 15 ? 0.12 : 0)));
    if (!quiet) {
      const N = ex.length, mm = S.runs[c.id];
      if (N === 1) note(`${who(p)} just played your course “${c.title}”`, 'play', c.id);
      else if (p.t && ex.filter(x => x.t).length === 1) note(`First finish on “${c.title}”: ${who(p)} in ${p.t.toFixed(2)}s after ${p.tr} ${p.tr === 1 ? 'try' : 'tries'}`, 'finish', c.id);
      else if (p.t && c.builderT && p.t < c.builderT && !ex.slice(0, -1).some(x => x.t && x.t < c.builderT)) note(`${who(p)} beat your builder time on “${c.title}” (${p.t.toFixed(2)}s)`, 'rival', c.id);
      else if (!p.t && p.tr >= 12) note(`${who(p)} rage-quit “${c.title}” after ${p.tr} tries`, 'quit', c.id);
      else if ([5, 10, 20, 30].includes(N)) note(`“${c.title}” has ${N} plays · ${Math.round(fin * 100)}% finish`, 'milestone', c.id);
    }
    save(); emit({ kind: 'sim', id: c.id });
  }
  let simTimer = null;
  function tick() {
    if (HOSTED) return; // on Reddit your courses are raced by real players only
    // a newly posted course gets a trickle of players: fast at first (it's in New), then slower
    for (const c of S.mine) {
      const n = (S.extraSims[c.id] || []).length, cap = 44 + (S.day - c.day) * 60; if (n >= cap) continue;
      const since = (Date.now() - c.posted) / 1000, want = Math.min(cap, since < 90 ? Math.floor((since - 2) / 3) : 29 + Math.floor((since - 90) / 15));
      if (n < want) { simArrival(c, false); break; }
    }
  }
  function startSim() { if (!simTimer) simTimer = setInterval(tick, 1600); }

  // ---------- prototype control: advance the day ----------
  function nextDay() {
    const oldDaily = daily();
    // fill your courses with a day's worth of players
    for (const c of S.mine) { const ex = S.extraSims[c.id] || (S.extraSims[c.id] = []); while (ex.length < 44 + (S.day - c.day) * 60) simArrival(c, true); }
    // somebody picks up your relay parts overnight and adds the next segment
    for (const c of S.mine.slice()) if (c.relay && !relayKids(c).length) {
      const r2 = V.rng(c.posted % 100000 + S.day), x0 = c.len - 120, items = c.items.filter(i => i.t !== 'acorn').map(i => ({ ...i }));
      if (x0 + 1100 > V.RELAY_MAXLEN) continue;
      let x = x0, y = 220; for (let i = 0; i < 3; i++) { x += 250 + ((r2() * 40) | 0); y = Math.max(-60, Math.min(300, y + ((r2() * 140) | 0) - 70)); items.push({ t: 'peg', x, y }); if (i === 1 && r2() < 0.6) items.push({ t: 'knot', x: x + 110, y: y + 115 }); }
      const nc = { id: 'x' + (S.uid++), title: c.title, by: V.name(r2), day: S.day + 1, age: 20, len: x + 260, sky: c.sky, items, posted: Date.now(), likeP: 0.8, pop: 1, relay: { parent: c.id, part: c.relay.part + 1, segs: c.relay.segs.concat([{ by: '', x0 }]) } };
      nc.relay.segs[nc.relay.segs.length - 1].by = nc.by;
      const p = V.plan(V.compile(nc), { minR: 24, minG: 4, speedW: 0.5 }) || V.plan(V.compile(nc), {}); if (!p) continue;
      nc.builderPlan = p.plan; nc.builderT = +p.t.toFixed(3); nc.com = { plans: [p.plan], planT: [nc.builderT], players: [] };
      (S.extra || (S.extra = [])).push(nc); for (let i = 0; i < 30; i++) simArrival(nc, true);
      note(`${who({ n: nc.by })} picked up your part of “${c.title}” and added part ${nc.relay.part}`, 'relay', nc.id);
    }
    S.day++;
    const d = daily();
    if (d.mine && !d.featured) { d.featured = S.day; S.me.featured++; if (!S.me.hats.includes('crown')) S.me.hats.push('crown'); note(`Your course “${d.title}” is today's Course of the Day! You earned the crown hat.`, 'featured', d.id); const out = { xp: [] }; gainXP(300, 'Course of the Day', out); }
    else note(`New Course of the Day: “${d.title}” by ${author(d)}`, 'daily', d.id);
    // rivals: people beat your times overnight (on courses you've finished)
    const r = V.rng(S.day * 977);
    for (const id in S.runs) {
      const run = S.runs[id], c = byId(id); if (!c || !run.best || run.builder || c.mine) continue;
      if (r() < 0.45) { const nm = V.name(r), t = +(run.best - 0.05 - r() * 0.4).toFixed(3); if (t < 2) continue; (S.extraSims[id] || (S.extraSims[id] = [])).push({ n: nm, h: V.HATS[(r() * V.HATS.length) | 0], t, tr: 3 + ((r() * 20) | 0), ac: 1, f: [], rival: true }); note(`u/${nm} beat your time on “${c.title}” by ${(run.best - t).toFixed(2)}s`, 'rival', id); (S.revenge = (S.revenge || []).filter(x => x.id !== id)).unshift({ id, title: c.title, by: nm, diff: +(run.best - t).toFixed(2), t }); S.revenge = S.revenge.slice(0, 4); }
    }
    if (S.me.lastDaily !== S.day - 1 && S.me.streak) { S.me.streak = 0; }
    save(); emit({ kind: 'day' });
  }
  function reset() { S = fresh(); ccCache.clear(); save(); emit({ kind: 'reset' }); }

  // ---------- ghosts for a run ----------
  // pick up to 5 runners worth racing: the builder, the person just ahead of you, the leader, your best, one who fell
  function ghosts(c, rivalName, ch) {
    const C = cc(c), out = [], me = S.runs[c.id], ps = players(c), fin = ps.filter(p => p.t && !p.rival).sort((a, b) => a.t - b.t);
    const replay = (p, tryIdx) => p.log ? V.runLog(C, p.log, { path: true }) : p.sd != null ? V.simAttempt(C, c.com.plans[p.pi] || c.builderPlan, { seed: p.sd, skill: p.sk }, tryIdx) : null;
    const add = (label, p, res, col, kind) => { if (!res || !res.path) return; if (out.some(o => o.label === label)) return; out.push({ label, hat: p ? p.h : S.me.hat, path: res.path, done: res.done, t: res.t, col, kind }); };
    if (!c.mine) { const b = c.builder; const res = b ? replay(b, b.bt) : c.builderLog ? V.runLog(C, c.builderLog, { path: true }) : c.builderPlan ? V.runPlan(C, c.builderPlan, { path: true }) : null; add(author(c) + ' · builder', { h: b ? b.h : 'none' }, res, '#b8467a', 'builder'); }
    // a real challenge carries the challenger's verified run: race that exact run
    if (ch && ch.log) add('u/' + ch.by + ' · challenge', { h: ch.hat || 'none' }, V.runLog(C, ch.log, { path: true }), '#2c8fb8', 'target');
    if (me && (me.log || me.plan)) add('your best', { h: S.me.hat }, me.log ? V.runLog(C, me.log, { path: true }) : V.runPlan(C, me.plan, { path: true }), '#3f8a42', 'pb');
    const target = (rivalName && fin.find(p => p.n === rivalName)) || (me && me.best ? fin.filter(p => p.t < me.best).pop() : fin[Math.floor(fin.length * 0.6)]);
    if (target) add(who(target), target, replay(target, target.bt), '#2c8fb8', 'target');
    if (fin[0] && fin[0] !== target) add(who(fin[0]) + ' · #1', fin[0], replay(fin[0], fin[0].bt), '#d0721e', 'leader');
    const faller = ps.find(p => !p.t && p.sd != null && p.tr > 1);
    if (faller && out.length < 5) add(who(faller), faller, replay(faller, faller.tr - 1), '#7d5bd6', 'faller');
    return out;
  }
  // the crowd for a post's preview: the #1 run leads, a spread of other finishers and some who fell swarm behind
  const crowdCache = new Map();
  function crowd(c, n) {
    const key = c.id + ':' + players(c).length + ':' + real(c).length; if (crowdCache.has(key)) return crowdCache.get(key);
    const C = cc(c), ps = players(c).filter(p => p.sd != null || p.log), fin = ps.filter(p => p.t).sort((a, b) => a.t - b.t), fell = ps.filter(p => !p.t);
    const plan = p => c.com.plans[p.pi] || c.builderPlan, out = [];
    const take = (p, tryIdx, lead) => { const r = p.log ? V.runLog(C, p.log, { path: true }) : V.simAttempt(C, plan(p), { seed: p.sd, skill: p.sk }, tryIdx); if (r && r.path) out.push({ path: r.path, done: r.done, hat: p.h, n: p.n, lead }); };
    if (fin[0]) take(fin[0], fin[0].bt, true);
    const nf = Math.min(fin.length - 1, Math.round(n * 0.7)); for (let i = 1; i <= nf; i++) { const p = fin[Math.round(i * (fin.length - 1) / Math.max(1, nf))]; take(p, p.bt, false); }
    for (let i = 0; i < Math.min(fell.length, n - out.length); i++) { const p = fell[Math.floor(i * fell.length / Math.max(1, n - out.length))]; take(p, Math.max(0, p.tr - 1), false); }
    crowdCache.set(key, out); return out;
  }
  // where people fell, bucketed (merges real Redis hotspots with last victim name + simulated crowd scars)
  function fallsAll(c) {
    const b = new Map();
    const put = (x, n, last, real0) => {
      const k = Math.round(x / 50) * 50, cur = b.get(k) || { x: k, n: 0, last: null, real: false };
      cur.n += n;
      if (last && (!cur.last || real0)) cur.last = last;
      if (real0) cur.real = true;
      b.set(k, cur);
    };
    const hf = H && H.falls && H.falls[c.id];
    if (hf) for (const f of hf) put(f.x, f.n, f.last, true);
    const lf = S.fallsLocal && S.fallsLocal[c.id];
    if (lf && !HOSTED) for (const [bx, o] of Object.entries(lf)) put(+bx, o.n, o.last, false);
    for (const [x, n] of (c.com && c.com.falls) || []) put(x, n, null, false);
    for (const p of S.extraSims[c.id] || []) for (const x of p.f || []) put(x, 1, p.n, false);
    return [...b.values()];
  }
  function falls(c) {
    const allF = fallsAll(c);
    // give simulated hotspots a plausible last-victim name from the simulated players only in offline mode
    if (!HOSTED && c.com && c.com.players && c.com.players.length) {
      for (const f of allF) if (!f.last && f.n > 2) {
        const p = c.com.players[Math.abs(f.x * 7 + f.n) % c.com.players.length];
        if (p) f.last = p.n;
      }
    }
    return allF.sort((a, b) => (b.real - a.real) || (b.n - a.n)).slice(0, 14);
  }
  // simulated top comments, the way a real post's comments would read
  function comments(c) {
    if (c.hosted || HOSTED) return []; // no made-up comments on Reddit: the real ones are under the post
    const st = stats(c), r = V.rng((c.title + c.id).split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)), nm = () => 'u/' + V.name(r);
    const pool = [];
    if (st.rate < 0.3) pool.push('builder is a menace and i respect it', `${Math.round(st.tries + 8)} tries. i am not ok`, 'the part after the second bramble is just mean');
    else if (st.rate > 0.7) pool.push('nice warmup course, good for the streak', 'chill one, gold on second try', 'this is the one i send to friends who never played');
    else pool.push('finally got it. that release timing on the last swing is everything', 'beat the builder by 0.04 lets gooo', 'the acorn up top is a trap. ask me how i know');
    if (c.items.some(i => i.t === 'mush')) pool.push('trust the mushroom. always trust the mushroom');
    if (c.items.some(i => i.t === 'bob')) pool.push('the moving peg has no business being that fast');
    if (c.items.some(i => i.t === 'leaf')) pool.push('gust leaf into the gap is SO satisfying');
    if (c.remixOf) pool.push('remix is harder than the original, as it should be');
    const out = []; while (out.length < 2 && pool.length) { const i = (r() * pool.length) | 0; out.push({ by: nm(), text: pool.splice(i, 1)[0], up: 3 + ((r() * 60) | 0) }); }
    return out;
  }

  // ---------- signs: tips planted in the course (on Reddit each one is a comment on the post) ----------
  const SIGN_TEXT = ['Let go early', 'Let go late', 'Hold longer', 'Trust the mushroom', 'Curl here', 'Wind up here', 'Wrap the knot', 'Go low', 'Go high', "Don't panic", "Don't hang around",
    'Perfect release here', 'Almost there', 'I believe in you', 'Why is this here', 'gg', 'The acorn is a trap', 'Breathe', 'Not like this'];
  function signs(c) {
    const r = V.rng((c.id + c.title).split('').reduce((a, ch) => a * 33 + ch.charCodeAt(0), 5)), fl = falls(c), out = [];
    // what people would actually write at that spot, given what's there
    const near = (x, t) => c.items.some(it => it.t === t && Math.abs(it.x - x) < 220);
    const say = x => { const o = [];
      if (near(x, 'mush')) o.push('Trust the mushroom', 'Curl here');
      if (near(x, 'knot')) o.push('Wrap the knot', 'Hold longer');
      if (near(x, 'pillar')) o.push('Go high', 'Let go late');
      if (near(x, 'hang')) o.push('Go low', 'Let go early');
      if (near(x, 'twig')) o.push("Don't hang around", 'Let go early');
      if (x > c.len * 0.72) o.push('Almost there', "Don't panic");
      o.push('Perfect release here', 'Breathe', 'Why is this here', 'Wind up here');
      return o[(r() * Math.min(o.length, 4)) | 0]; };
    const used = new Set(); fl.slice(0, 4).forEach((f, i) => { if (f.n < 3 || out.length >= 3) return; if (out.some(o => Math.abs(o.x - (f.x - 40)) < 220)) return; let t = say(f.x), g = 0; while (used.has(t) && g++ < 8) t = say(f.x); if (used.has(t)) return; used.add(t); out.push({ id: c.id + ':s' + i, x: f.x - 40, text: t, by: V.name(r), votes: Math.round(f.n * (0.6 + r())) }); });
    for (const m of S.signs[c.id] || []) out.push(m);
    for (const o of out) o.votes = (o.baseVotes == null ? (o.baseVotes = o.votes) : o.baseVotes) + (S.signVotes[o.id] || 0);
    if (H && H.signs && H.signs[c.id]) for (const g of H.signs[c.id]) out.push({ id: g.id, x: g.x, text: g.text, by: g.by, votes: g.votes, voted: g.voted, real: true, mine: g.by === S.me.name });
    return out.sort((a, b) => b.votes - a.votes);
  }
  function addSign(c, x, text) {
    if (H && H.username && H.courses[c.id]) {
      const o = { id: 'tmp' + Date.now(), x: Math.round(x), text, by: S.me.name, votes: 1, voted: true, real: true, mine: true };
      (H.signs[c.id] || (H.signs[c.id] = [])).push(o); emit({ kind: 'me' });
      H.post('/api/sign', { id: c.id, x: o.x, text }).then(r => { if (r && r.ok) { H.signs[c.id] = r.signs; emit({ kind: 'me' }); } }).catch(() => { });
      return o;
    }
    const L = S.signs[c.id] || (S.signs[c.id] = []); const o = { id: c.id + ':m' + Date.now(), x: Math.round(x), text, by: S.me.name, votes: 1, mine: true }; L.push(o); save(); emit({ kind: 'me' }); return o; }
  function voteSign(id, v, c) {
    const g = H && c && H.signs && H.signs[c.id] && H.signs[c.id].find(x => x.id === id);
    if (g) { g.voted = !g.voted; g.votes += g.voted ? 1 : -1; emit({ kind: 'me' }); H.post('/api/vote', { id: c.id, sid: id }).then(r => { if (r && r.ok) { H.signs[c.id] = r.signs; emit({ kind: 'me' }); } }).catch(() => { }); return; } S.signVotes[id] = (S.signVotes[id] || 0) === v ? 0 : v; save(); emit({ kind: 'me' }); }

  // ---------- "Hold my acorn": challenge comments. A verified run plus a rule; beat both to take the crown ----------
  const RULES = {
    nomush: { name: n => 'no mushrooms', ok: (st, n) => st.bounces === 0 },
    hooks: { name: n => `${n} grabs or fewer`, ok: (st, n) => st.hooks <= n },
    perfect: { name: n => `${n}+ perfect releases`, ok: (st, n) => st.perfects >= n },
    whips: { name: n => `${n}+ knot whips`, ok: (st, n) => st.whips >= n },
    acorns: { name: n => `all ${n} acorns`, ok: (st, n) => V.bits(st.acorns || 0) >= n },
  };
  function ruleText(rule) { return RULES[rule.k].name(rule.n); }
  function ruleOk(rule, st) { return RULES[rule.k].ok(st, rule.n); }
  // live status during a run: { text, state: 'ok' | 'going' | 'broken' }
  function ruleLive(rule, st) {
    const k = rule.k, n = rule.n;
    if (k === 'nomush') return st.bounces ? { text: 'touched a mushroom', state: 'broken' } : { text: 'no mushrooms', state: 'going' };
    if (k === 'hooks') return { text: `${st.hooks}/${n} grabs`, state: st.hooks > n ? 'broken' : 'going' };
    if (k === 'perfect') return { text: `${st.perfects}/${n} perfect`, state: st.perfects >= n ? 'ok' : 'going' };
    if (k === 'whips') return { text: `${st.whips}/${n} whips`, state: st.whips >= n ? 'ok' : 'going' };
    if (k === 'acorns') { const a = V.bits(st.acorns || 0); return { text: `${a}/${n} acorns`, state: a >= n ? 'ok' : 'going' }; }
    return { text: '', state: 'going' };
  }
  // pick the most brag-worthy rule a run satisfies
  function rulesFor(c, st) {
    const C = cc(c), opts = [];
    if (C.mush.length && st.bounces === 0) opts.push({ k: 'nomush', n: 0 });
    if (C.knots.length && st.whips >= 1) opts.push({ k: 'whips', n: st.whips });
    if (C.acorns.length && V.bits(st.acorns || 0) === C.acorns.length) opts.push({ k: 'acorns', n: C.acorns.length });
    if (st.perfects >= 2) opts.push({ k: 'perfect', n: st.perfects });
    opts.push({ k: 'hooks', n: st.hooks });
    return opts;
  }
  function ruleFor(c, st, r) {
    const C = cc(c), opts = [];
    if (C.mush.length && st.bounces === 0) opts.push({ k: 'nomush', n: 0 });
    if (C.knots.length && st.whips >= 1) opts.push({ k: 'whips', n: st.whips });
    if (C.acorns.length && V.bits(st.acorns || 0) === C.acorns.length) opts.push({ k: 'acorns', n: C.acorns.length });
    if (st.perfects >= 3) opts.push({ k: 'perfect', n: st.perfects });
    opts.push({ k: 'hooks', n: st.hooks });
    return opts[Math.floor((r ? r() : 0) * Math.min(2, opts.length))];
  }
  function challenges(c) {
    // on Reddit: only real challenges, stored on the server and raced by everyone
    if (H && H.username) return ((H.chal && H.chal[c.id]) || []).map(x => ({ id: x.id, by: x.by, t: x.t, rule: x.rule, hat: x.h, log: x.log, real: true, own: x.by === S.me.name,
      crown: x.crown, replies: (x.replies || []).map(rp => ({ by: rp.by, t: rp.t, text: `${rp.t.toFixed(2)}s, ${ruleText(x.rule)}.` })) }));
    const C = cc(c), seeded = [], r = V.rng((c.id + 'ch').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 3));
    const fin = players(c).filter(p => p.t && p.sd != null && !p.real).sort((a, b) => a.t - b.t);
    for (const p of [fin[1], fin[Math.floor(fin.length * 0.3)]].filter(Boolean)) {
      const res = V.simAttempt(C, c.com.plans[p.pi] || c.builderPlan, { seed: p.sd, skill: p.sk }, p.bt); if (!res.done) continue;
      const st = { hooks: res.hooks, bounces: res.bounces, perfects: res.perfects, whips: res.whips, acorns: res.acorns }, rule = ruleFor(c, st, r);
      const id = c.id + ':ch:' + p.n; if (seeded.some(x => x.rule.k === rule.k)) continue;
      seeded.push({ id, by: p.n, t: +res.t.toFixed(2), rule, hat: p.h, ghost: p.n, up: 8 + ((r() * 70) | 0), replies: [] });
    }
    const mine = S.chal[c.id] || [];
    for (const x of seeded) { const m = mine.find(y => y.id === x.id); if (m) x.replies = m.replies; }
    return seeded.filter(x => !mine.some(y => y.id === x.id && y.own)).concat(mine.filter(y => y.own));
  }
  // the time a challenge answer has to beat: the crown holder's, else the challenger's
  const chTarget = ch => ch.crown ? ch.crown.t : ch.t;
  // answer a challenge. On Reddit the server re-simulates the run and decides; cb gets { won } when it has
  function answerChallenge(c, ch, t, log, cb) {
    if (ch.real && H && H.username) {
      H.post('/api/answer', { id: c.id, ch: ch.id, log }).then(r => { if (r && r.ok) { (H.chal || (H.chal = {}))[c.id] = r.chal; emit({ kind: 'me' }); } cb && cb(r || {}); }).catch(() => cb && cb({}));
      return;
    }
    const L = S.chal[c.id] || (S.chal[c.id] = []); let e = L.find(y => y.id === ch.id); if (!e) { e = { id: ch.id, replies: [] }; L.push(e); }
    e.replies.push({ by: S.me.name, t: +t.toFixed(2), text: `${t.toFixed(2)}s, ${ruleText(ch.rule)}. Crown's mine.` }); save(); emit({ kind: 'me' });
  }
  // post a challenge. On Reddit it goes to the server (and, if asked, a comment from your account); cb gets the reply
  function postChallenge(c, st, t, rule, log, comment, cb) {
    rule = rule || ruleFor(c, st, Math.random);
    if (H && H.username && H.courses && H.courses[c.id] && log) {
      H.post('/api/challenge', { id: c.id, log, rule, h: S.me.hat, comment: !!comment }).then(r => { if (r && r.ok) { (H.chal || (H.chal = {}))[c.id] = r.chal; emit({ kind: 'me' }); } cb && cb(r || {}); }).catch(() => cb && cb({}));
      return { t: +t.toFixed(2), rule };
    }
    const L = S.chal[c.id] || (S.chal[c.id] = []);
    const o = { id: c.id + ':ch:me' + Date.now(), own: true, by: S.me.name, t: +t.toFixed(2), rule, hat: S.me.hat, up: 1, replies: [] }; L.push(o); save(); emit({ kind: 'me' }); cb && cb({ ok: true }); return o;
  }
  // post your verified best on this course as a comment from your own account (Reddit only)
  function postResult(c, cb) {
    if (!(H && H.username && H.canComment)) { cb && cb({ error: 'not on Reddit' }); return; }
    // wait for the run you just finished to reach the board first
    Promise.resolve(pendingRun).catch(() => { }).then(() => H.post('/api/result', { id: c.id })).then(r => cb && cb(r || {})).catch(() => cb && cb({}));
  }

  // hosted: what real redditors did since you were last here (raced your course, beat your time)
  function realNews() {
    const seen = S.seenReal || (S.seenReal = {}); let n = 0;
    for (const id in H.real) {
      const c = byId(id); if (!c) continue; const me = S.runs[id], old = new Set(seen[id] || []);
      for (const p of H.real[id]) {
        if (p.n === S.me.name || old.has(p.n) || n >= 4) continue;
        if (c.mine) { note(`u/${p.n} raced your course “${c.title}” in ${p.t.toFixed(2)}s`, 'play', id); n++; }
        else if (seen[id] && me && me.best && p.t < me.best) { note(`u/${p.n} beat your time on “${c.title}” by ${(me.best - p.t).toFixed(2)}s`, 'rival', id); (S.revenge = (S.revenge || []).filter(x => x.id !== id)).unshift({ id, title: c.title, by: p.n, diff: +(me.best - p.t).toFixed(2), t: p.t, real: true }); S.revenge = S.revenge.slice(0, 4); n++; }
      }
      seen[id] = H.real[id].map(p => p.n);
    }
    save();
  }
  if (H && H.username && !root.VS_INLINE) setTimeout(realNews, 1500);

  root.VB = { who, author, rankText, HOSTED, dayInfo, kindOf, tierOf, get S() { return S; }, H, real, realRank, SUB: H && H.sub ? 'r/' + H.sub : 'r/Vineswing', LEVELS, HAT_AT, cc, all, byId, bonusCourse, players, stats, ageText, list, daily, dailyId, board, medalFor, level, levelInfo, unlockedPieces, submitRun, rate, setHat,
    forkStats, harvest, recordFall, segVotes, voteSeg, relayMenace, rivalFor, dismissRevenge, markTip,
    note, unread, readAll, postsOn, extendRelay, relayChain, relayKids, newDraft, saveDraft, deleteDraft, publish, startSim, nextDay, reset, ghosts, crowd, fallsAll, challenges, chTarget, postResult, answerChallenge, postChallenge, ruleText, ruleOk, ruleLive, rulesFor, falls, comments, signs, addSign, voteSign, SIGN_TEXT, save, on: f => listeners.add(f) };
})(this);
