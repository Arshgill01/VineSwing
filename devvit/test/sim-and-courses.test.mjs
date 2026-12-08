// Physics + course verification suite (runs with `npm test` in devvit/, after `npm run build`).
// Proves: every shipped course is solvable and replays deterministically; the client data (data.js) and the server's
// courses.json agree; each course's Gold run is a real input log that sim.js and the server replay to the exact Gold
// time; all 21 daily slots (Dec 9-16 = the 8 hand-made showcases) verify end to end through the server; and the
// mechanics (sky skip, stat-only; acorn surge, splits, near miss, call-out tags) behave as specified.
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const VS = require(path.join(ROOT, 'prototypes/vineswing/sim.js'))
const {makeApi, DAILY_POOL, dailyIdFor} = require(path.join(ROOT, 'devvit/dist/logic.cjs'))
const SERVER = JSON.parse(fs.readFileSync(path.join(ROOT, 'devvit/src/server/courses.json'), 'utf8'))

const sandbox = {}
new Function('window', fs.readFileSync(path.join(ROOT, 'prototypes/vineswing/data.js'), 'utf8'))(sandbox)
const COURSES = sandbox.VS_DATA.courses
const byId = Object.fromEntries(COURSES.map(c => [c.id, c]))
const SHOWCASE = ['c1', 'c6', 'bonus_night', 'c5', 'c3', 'c2', 'c7', 'c4']
const cs = t => Math.round(t * 100)
const t3 = t => Math.round(t * 1000) / 1000
const okLog = a => Array.isArray(a) && a.length > 0 && a.length <= 2000 && a.every((v, i) => Number.isInteger(v) && v >= 0 && v < 120 * 60 && (i === 0 || v > a[i - 1]))
let checks = 0
const ok = (cond, msg) => { assert(cond, msg); checks++ }
const eq = (a, b, msg) => { assert.deepStrictEqual(a, b, msg); checks++ }

// ---------- 1. every course: solvable, deterministic, consistent pars, exact Gold log ----------
for (const c of COURSES) {
  const C = VS.compile(c), tag = `${c.id} (${c.title})`
  ok(c.len >= VS.MINLEN && c.len <= (c.relay ? VS.RELAY_MAXLEN : VS.MAXLEN), `${tag}: length ${c.len} out of bounds`)
  ok(c.items.length <= (c.relay ? VS.RELAY_MAXITEMS : VS.MAXITEMS), `${tag}: too many items`)
  // pars: Gold = beat the builder (cents), Silver = within 25% of Gold, Bronze = finish. Strictly ordered and sane
  const gold = c.builderT, silver = gold * 1.25
  ok(Number.isFinite(gold) && gold > 1.5 && gold < 20, `${tag}: implausible Gold ${gold}`)
  ok(gold < silver && silver < 30, `${tag}: pars not monotonic (gold ${gold}, silver ${silver})`)
  // every community plan is still a finish at its recorded time (catches physics drift after a sim.js change)
  c.com.plans.forEach((p, i) => {
    const r = VS.runPlan(C, p)
    ok(r.done, `${tag}: plan ${i} no longer finishes`)
    ok(Math.abs(r.t - c.com.planT[i]) < 6e-4, `${tag}: plan ${i} time drifted ${c.com.planT[i]} -> ${r.t}`)
  })
  // the Gold run is an exact human-style input log: it replays to the Gold time, twice, identically
  ok(okLog(c.builderLog), `${tag}: missing or malformed builderLog`)
  const a = VS.runLog(C, c.builderLog, {path: true}), b = VS.runLog(C, c.builderLog, {path: true})
  ok(a.done, `${tag}: Gold log does not finish`)
  eq(t3(a.t), gold, `${tag}: Gold log replays to ${a.t}, Gold is ${gold}`)
  eq(a.path, b.path, `${tag}: replay is not deterministic`)
  ok(a.t === b.t && a.skips === b.skips && a.acorns === b.acorns, `${tag}: replay stats not deterministic`)
  // the simulated builder who set Gold reproduces it too (offline Gold ghost path)
  const sim = VS.simAttempt(C, c.builderPlan, {seed: c.builder.sd, skill: c.builder.sk}, c.builder.bt)
  eq(t3(sim.t), gold, `${tag}: builder attempt drifted`)
  // client data and the server's verification copy are the same course
  const s = SERVER[c.id]
  ok(!!s, `${tag}: missing from server courses.json`)
  eq([s.len, s.builderT, JSON.stringify(s.items), JSON.stringify(s.builderLog), JSON.stringify(s.fork || null)], [c.len, c.builderT, JSON.stringify(c.items), JSON.stringify(c.builderLog), JSON.stringify(c.fork || null)], `${tag}: server courses.json differs from data.js`)
}
ok(Object.keys(SERVER).length === COURSES.length, 'server has courses the client does not')
// the Dec 9 opener keeps its tuned difficulty (Sky Skip is stat-only, so nothing about the course moved)
{
  const c1 = byId.c1, fin = c1.com.players.filter(p => p.t).length / c1.com.players.length
  eq([c1.title, c1.builderT, Math.round(fin * 100)], ['Bramble Run', 5.092, 44], 'Bramble Run (c1) must stay Gold 5.092s at a 44% finish rate')
  eq(COURSES.reduce((a, c) => a + c.com.plans.length, 0), 244, 'all 244 community runs are checked above')
}
console.log(`PASS 1: ${COURSES.length} courses solvable, deterministic, pars monotonic, Gold logs exact, client == server, 244 community runs at their recorded times`)

// ---------- 2. the 21-day rotation: Dec 9-16 are the showcases, every slot verifies through the server ----------
eq(DAILY_POOL.length, 21, 'daily pool must hold 21 courses')
eq(new Set(DAILY_POOL).size, 21, 'daily pool must be distinct')
const day0 = Math.floor(Date.UTC(2026, 11, 9) / 86_400_000)
eq(SHOWCASE.map((_, i) => dailyIdFor(day0 + i)), SHOWCASE, 'Dec 9-16 must serve the 8 showcases in order')
function makeRedis() {
  const kv = new Map(), H = new Map(), Z = new Map()
  const hm = k => { if (!H.has(k)) H.set(k, new Map()); return H.get(k) }, zm = k => { if (!Z.has(k)) Z.set(k, new Map()); return Z.get(k) }
  const sorted = (k, rev) => [...zm(k).entries()].sort((a, b) => rev ? b[1] - a[1] : a[1] - b[1]).map(([member, score]) => ({member, score}))
  return {
    async get(k) { return kv.get(k) }, async set(k, v) { kv.set(k, String(v)) }, async del(k) { kv.delete(k); H.delete(k); Z.delete(k) }, async expire() {},
    async incrBy(k, n) { const v = Number(kv.get(k) || 0) + n; kv.set(k, String(v)); return v },
    async hGet(k, f) { return hm(k).get(f) }, async hMGet(k, fs0) { return fs0.map(f => hm(k).has(f) ? hm(k).get(f) : null) },
    async hSet(k, o) { for (const [f, v] of Object.entries(o)) hm(k).set(f, String(v)) }, async hGetAll(k) { return Object.fromEntries(hm(k)) },
    async hDel(k, fs0) { for (const f of fs0) hm(k).delete(f) }, async hIncrBy(k, f, n) { const v = Number(hm(k).get(f) || 0) + n; hm(k).set(f, String(v)); return v },
    async zAdd(k, ...it) { for (const x of it) zm(k).set(x.member, x.score) }, async zRem(k, ms) { for (const m of ms) zm(k).delete(m) },
    async zScore(k, m) { return zm(k).get(m) }, async zCard(k) { return zm(k).size },
    async zRank(k, m) { const i = sorted(k).findIndex(x => x.member === m); return i < 0 ? undefined : i },
    async zRange(k, a, b, o) { return sorted(k, o && o.reverse).slice(a, b < 0 ? undefined : b + 1) },
  }
}
const replies = []
let now = 0, user = {id: 'u0', name: 'tester0'}
const api = makeApi(makeRedis(), async () => user, () => 'Vineswing', {
  postId: () => 't3_daily', async reply(parentId, text) { const id = 't1_' + replies.length; replies.push({id, parentId, text}); return id },
  async flair() {}, async scores() { return {} },
}, () => now)
const summary = []
for (let i = 0; i < 21; i++) {
  now = Date.UTC(2026, 11, 9 + i, 12)
  user = {id: 'u' + i, name: 'tester' + i}
  const ini = await api.init(), c = byId[ini.dailyId]
  ok(!!c, `day ${i}: unknown daily ${ini.dailyId}`)
  // the Gold log submits, verifies and lands at exactly the Gold time; one tick slower is still a finish but not Gold
  const res = await api.submitRun({id: c.id, log: c.builderLog, h: 'none'})
  ok(res.ok, `day ${i} ${c.id}: Gold log rejected: ${res.error}`)
  eq(res.t, c.builderT, `day ${i} ${c.id}: server time ${res.t} != Gold ${c.builderT}`)
  eq(res.rank, 1, `day ${i}: first submit must rank #1`)
  const co = await api.postCallout({id: c.id, log: c.builderLog, h: 'none'})
  ok(co.ok, `day ${i} ${c.id}: Gold call-out rejected: ${co.error}`)
  ok(replies[replies.length - 1].text.startsWith('🥇'), `day ${i}: Gold run must post as 🥇`)
  const C = VS.compile(c), r = VS.runLog(C, c.builderLog)
  summary.push(`${new Date(now).toISOString().slice(5, 10)} ${c.id.padEnd(11)} ${c.title.padEnd(22)} gold ${c.builderT.toFixed(2)} silver ${(c.builderT * 1.25).toFixed(2)} · gold run ${r.hooks} grabs ${r.skips} skips ${r.perfects} perfect`)
}
console.log('PASS 2: 21 daily slots, Dec 9-16 = showcases, every Gold log verifies server-side at the exact Gold time')
console.log('  ' + summary.slice(0, 8).join('\n  '))

// ---------- 3. Sky Skip (sim.js) ----------
{
  // a single pod at (600, 300); fly past it right underneath, not holding
  const C = VS.compile({len: 3000, items: [{t: 'peg', x: 600, y: 300}, {t: 'peg', x: 900, y: 300}]})
  const fly = (y, over) => { const s = VS.newState(); Object.assign(s, {started: true, x: 595, y, vx: 900, vy: 0}, over || {}); return s }
  let s = fly(420), ev = VS.step(C, s, false)
  eq([ev, s.nSkip, s.chain, s.flow], ['skip', 1, 1, 0], 'passing an in-range pod is a skip (stat only: flow stays 0)')
  const s2 = fly(420); VS.step(C, s2, false); eq([s2.x, s2.y, s2.vx, s2.vy], [s.x, s.y, s.vx, s.vy], 'skip is deterministic')
  // zero physics drift: the same flight with no pods in reach moves identically (a skip changes no speed, flow or position)
  const C0 = VS.compile({len: 3000, items: [{t: 'peg', x: 600, y: -900}]}), s0 = fly(420); VS.step(C0, s0, false)
  eq([s0.x, s0.y, s0.vx, s0.vy, s0.flow, s0.nSkip], [s.x, s.y, s.vx, s.vy, s.flow, 0], 'a skip is stat-only: identical physics to no skip')
  // the second pod in the same flight chains
  for (let n = 0; n < 60 && s.nSkip < 2; n++) VS.step(C, s, false)
  eq([s.nSkip, s.chain, s.flow], [2, 2, 0], 'skips in one flight chain (flow untouched)')
  s = fly(300 + VS.RANGE + 30); ev = VS.step(C, s, false)
  eq([ev, s.nSkip], [null, 0], 'a pod out of grab range is not a skip')
  s = fly(420, {lastHook: 0}); VS.step(C, s, false)
  eq(s.nSkip, 0, 'the pod you just swung from is not a skip')
  s = fly(420, {lock: true}); VS.step(C, s, true)
  eq(s.nSkip, 0, 'no skip while still holding after a twig snap (locked out)')
  s = fly(420); VS.step(C, s, false); s.x = 595; s.vx = 900; VS.step(C, s, false)
  eq(s.nSkip, 1, 'each pod counts once')
  s = fly(420, {flow: 3}); VS.step(C, s, false)
  eq([s.nSkip, s.flow], [1, 3], 'a skip never adds flow (Flow stays a chain of Perfect releases)')
  // grabbing resets the chain
  s = fly(420); VS.step(C, s, false); ev = null
  for (let n = 0; n < 40 && ev !== 'hook'; n++) ev = VS.step(C, s, true)
  eq([ev, s.chain], ['hook', 0], 'a grab resets the skip chain')
}
// on real courses: the strip shows one 💨 per skip, and the server-side stats agree with the client
{
  let withSkips = 0
  for (const c of COURSES) {
    const C = VS.compile(c), r = VS.runLog(C, c.builderLog), strip = VS.runStrip(C, c.builderLog)
    eq(strip.filter(k => k === 'S').length, r.skips, `${c.id}: strip skips != run skips`)
    if (r.skips) withSkips++
  }
  ok(withSkips >= COURSES.length / 2, `skips should be part of most Gold lines (got ${withSkips}/${COURSES.length})`)
  console.log(`PASS 3: sky skip unit rules + ${withSkips}/${COURSES.length} Gold runs skip pods, strip matches`)
}

// ---------- 4. acorn surge ----------
{
  const C = VS.compile({len: 3000, items: [{t: 'peg', x: 290, y: 250}, {t: 'acorn', x: 600, y: 400}]})
  const s = VS.newState(); Object.assign(s, {started: true, x: 590, y: 400, vx: 800, vy: -100, lastHook: 0})
  const vx0 = s.vx, vy0 = s.vy + VS.G * VS.DT, ev = VS.step(C, s, false)
  eq(ev, 'acorn', 'touching an acorn fires the surge')
  ok(Math.abs(s.vx - vx0 * VS.ACORN_SURGE) < 1e-9 && Math.abs(s.vy - vy0 * VS.ACORN_SURGE) < 1e-9, 'acorn surge multiplies velocity')
  eq([VS.bits(s.acorns), s.flow], [1, 1], 'acorn collected once, +1 flow')
  const vx1 = s.vx; VS.step(C, s, false)
  ok(Math.abs(s.vx - vx1) < 1e-9, 'an acorn only surges once')
  console.log('PASS 4: acorn surge x' + VS.ACORN_SURGE + ', +1 flow, once per acorn')
}

// ---------- 5. live splits + near miss (pure helpers the run screen uses) ----------
{
  const c = byId.c1, C = VS.compile(c), g = VS.runLog(C, c.builderLog, {path: true})
  const xs = [0.25, 0.5, 0.75].map(f => VS.START.x + (C.len - VS.START.x) * f)
  const ts = xs.map(x => VS.pathTimeAt(g.path, x))
  ok(ts.every(t => t != null && t > 0 && t < g.t) && ts[0] < ts[1] && ts[1] < ts[2], 'split times are inside the run and increasing')
  // the interpolated split matches stepping the exact replay to within one path sample (1/30 s)
  const s = VS.newState(); let hold = false, li = 0, n = 0
  for (; n < 120 * 60 && s.x < xs[1]; n++) { while (li < c.builderLog.length && c.builderLog[li] <= n) { hold = !hold; li++ } VS.step(C, s, hold) }
  ok(Math.abs(ts[1] - s.t) <= 4 * VS.DT + 1e-9, `split interpolation ${ts[1]} vs exact ${s.t}`)
  ok(Math.abs(VS.pathTimeAt([0, 0, -1, 30, 0, -1, 60, 0, -1], 45) - (6 * VS.DT + VS.DT)) < 1e-12, 'pathTimeAt interpolates linearly on the run clock')
  eq(VS.pathTimeAt([0, 0, -1, 30, 0, -1], 99), null, 'pathTimeAt: never reached')
  // near miss: callout beats gold beats rival beats PB; centisecond maths like medals
  eq(VS.nearMiss([{k: 'gold', t: 5.0, mine: 5.11}]), {k: 'gold', d: 0.11, who: null}, 'gold near miss')
  eq(VS.nearMiss([{k: 'gold', t: 5.0, mine: 5.004}]), null, 'same centisecond as Gold IS Gold, not a miss')
  eq(VS.nearMiss([{k: 'gold', t: 5.0, mine: 5.36}]), null, 'beyond 0.35s is not a near miss')
  eq(VS.nearMiss([{k: 'callout', t: 5.2, mine: 5.2, tie: true, who: 'u/x'}, {k: 'gold', t: 5.0, mine: 5.2}]), {k: 'callout', d: 0, who: 'u/x'}, 'a tie with a call-out is still a miss, and outranks Gold')
  eq(VS.nearMiss([null, {k: 'gold', t: 5.0, mine: 6}, {k: 'best', t: 5.9, mine: 6}]), {k: 'best', d: 0.1, who: null}, 'falls through to the first stake in range')
  console.log(`PASS 5: splits ${ts.map(t => t.toFixed(2)).join('/')}s on c1 Gold run, near-miss priority + cents`)
}

// ---------- 6. call-out tags are enforced from the verified replay (regression: whip/grab/mushroom tags) ----------
{
  const day = DAILY_POOL.map((id, i) => ({id, i})).find(({id}) => { const c = byId[id], C = VS.compile(c), r = VS.runLog(C, c.builderLog); return r.whips >= 1 && r.skips >= 1 })
  ok(!!day, 'need a daily Gold run with a whip and a skip')
  const c = byId[day.id], C = VS.compile(c), r = VS.runLog(C, c.builderLog)
  now = Date.UTC(2026, 11, 9 + day.i, 15)
  const tryTag = async (rule, who) => { user = {id: 'tag_' + who, name: 'tag_' + who}; return api.postCallout({id: c.id, log: c.builderLog, h: 'none', rule}) }
  ok((await tryTag({k: 'whips', n: r.whips}, 'w1')).ok, `${c.id}: a run with ${r.whips} whips must be allowed the "${r.whips}+ whips" tag`)
  eq((await tryTag({k: 'whips', n: r.whips + 1}, 'w2')).status, 422, 'claiming more whips than the run has is rejected')
  ok((await tryTag({k: 'skips', n: r.skips}, 's1')).ok, `${r.skips}+ sky skips tag accepted`)
  ok(replies[replies.length - 1].text.includes('sky skips') && replies[replies.length - 1].text.includes('💨'), 'skip tag + 💨 strip appear in the comment')
  eq((await tryTag({k: 'skips', n: r.skips + 1}, 's2')).status, 422, 'claiming more skips than the run has is rejected')
  eq((await tryTag({k: 'hooks', n: r.hooks - 1}, 'h1')).status, 422, '"N grabs or fewer" is enforced')
  if (r.bounces) eq((await tryTag({k: 'nomush', n: 0}, 'm1')).status, 422, '"no mushrooms" is enforced')
  console.log(`PASS 6: call-out tags enforced server-side on ${c.id} (${r.whips} whips, ${r.skips} skips, ${r.hooks} grabs, ${r.bounces} bounces)`)
}

// ---------- 7. THE DIVE: calibrated thresholds, entry-corridor safety, anti-sandbagging, & live-loop vs verifyDive parity ----------
{
  // Every daily pool course's own Gold log must cleanly breach its calibrated wallThreshold (94% of Gold impact, no low cap)
  for (const id of DAILY_POOL) {
    const c = byId[id], C = VS.compile(c), wv = VS.wallThreshold(c, C), r = VS.runLog(C, c.builderLog)
    ok(wv >= 760 && wv <= 2400, `${id}: wallThreshold ${wv} out of [760, 2400]`)
    ok(r.done && r.impact >= wv, `${id}: Gold log impact ${r.impact} must breach calibrated wall ${wv}`)
  }
  // Graceful truncation on crack-count desync: if leg 0 finishes slowly without breaching, verifyDive keeps leg 0 clear & sets cracked=true
  {
    const c0 = byId.c1, C0 = VS.compile(c0), wv0 = VS.wallThreshold(c0, C0)
    let slow0 = null
    for (let dt = 2; dt <= 60 && !slow0; dt += 2) {
      const cand = c0.builderLog.slice(); cand[cand.length - 1] += dt
      const r0 = VS.runLog(C0, cand); if (r0.done && r0.impact < wv0) slow0 = cand
    }
    ok(!!slow0, 'found slow c1 finish below 94% Gold wall')
    const trunc = VS.verifyDive([byId.c1, byId.c6], [slow0, [0, 20]], 0)
    ok(trunc.ok && trunc.depth === 0 && trunc.cracked === true, 'crack desync truncates gracefully at leg 0 without dropping Today finish')
  }
  // breachNeeded: cracks only lower Layer 0; Layers 1..3 NEVER drop (anti-sandbagging!)
  eq(VS.breachNeeded(1000, 0, 0), 1000, 'layer 0 crack 0 = base')
  eq(VS.breachNeeded(1000, 1, 0), 840, 'layer 0 crack 1 = 84% base')
  eq(VS.breachNeeded(1000, 2, 0), 0, 'layer 0 crack 2 = guaranteed breach')
  eq(VS.breachNeeded(1000, 2, 1), 1000, 'layer 1 ignores cracks')
  eq(VS.breachNeeded(1000, 2, 2), 1000, 'layer 2 ignores cracks')

  // 18-tick (150ms) human reaction delay entry corridor survival across ALL 21 DAILY_POOL courses
  let corridorChecked = 0
  for (const id of DAILY_POOL) {
    const dc = VS.diveCourse(byId[id]), C = VS.compile(dc)
    for (const y of [260, 370, 480]) for (const vx of [980, 1500]) for (const vy of [-460, 0, 200]) for (const holdEnd of [false, true]) {
      const s = VS.newState({x: 70, y, vx, vy, flow: 2, boost: 0.25, lock: holdEnd})
      let survived = false
      for (let n = 0; n < 240 && !s.dead && !s.done; n++) {
        // player releases if holding, then reacts at tick 18 (150ms) and grabs an entry pod
        const h = holdEnd ? (n < 6 ? true : n >= 18) : (n >= 18)
        VS.step(C, s, h)
        if (s.hook >= 0 && s.x >= 200) { survived = true; break }
      }
      ok(survived && !s.dead, `${id} entry corridor died at y=${y} vx=${vx} vy=${vy} holdEnd=${holdEnd}`)
      corridorChecked++
    }
  }

  // Exact live play.js boundary swap vs VS.verifyDive parity check across 2 layers (c1 -> c6)
  const rawCourses = [byId.c1, byId.c6, byId.bonus_night, byId.c5]
  const layers = rawCourses.map((rc, i) => i === 0 ? rc : VS.diveCourse(rc))
  const compiled = layers.map(lc => VS.compile(lc))
  // Run layer 0 using c1's exact Gold log, then derive carry s0 and step layer 1 with live play.js swap rules (`log = []; lastHold = false; n = 0`)
  const legs = []
  let s = VS.newState(), log = [], lastHold = false, n = 0, li = 0, hold = false, totalLiveT = 0
  for (; n < 120 * 60 && !s.dead && !s.done; n++) {
    while (li < rawCourses[0].builderLog.length && rawCourses[0].builderLog[li] <= n) { hold = !hold; li++ }
    if (hold !== lastHold) { log.push(n); lastHold = hold }
    const ev = VS.step(compiled[0], s, hold)
    if (ev === 'finish') {
      legs.push(log.slice()); totalLiveT += s.t
      const s0 = VS.deriveCarry(s, hold)
      s = VS.newState(s0); log = []; lastHold = false; n = 0
      break
    }
  }
  // Drive layer 1 for 180 ticks holding at tick 12, releasing at tick 70, holding at tick 110 until thorns or finish
  for (; n < 120 * 60 && !s.dead && !s.done; n++) {
    const hNow = (n >= 12 && n < 70) || (n >= 110 && n < 150)
    if (hNow !== lastHold) { log.push(n); lastHold = hNow }
    VS.step(compiled[1], s, hNow)
  }
  if (log.length > 0) { legs.push(log.slice()); totalLiveT += s.t }
  const ver = VS.verifyDive(rawCourses, legs, 0)
  ok(ver.ok, `verifyDive failed: ${ver.error}`)
  eq(ver.depth, 1, 'live 2-leg dive must verify depth 1')
  ok(Math.abs(ver.totalT - Math.round(totalLiveT * 1000) / 1000) < 1e-6, `live totalT ${totalLiveT} != verifyDive ${ver.totalT}`)
  eq(ver.legs[1].y, Math.round(s.y), 'layer 1 final y matches byte-for-byte')
  console.log(`PASS 7: THE DIVE — all 21 daily walls calibrated, ${corridorChecked}/${corridorChecked} 150ms entry corridors survived, live swap == verifyDive byte-identical`)
}

// ---------- 8. THREAD VINES never change an existing route (they only catch falls) ----------
{
  let placed = 0, routes = 0, sims = 0, rescued = 0, tried = 0, tvRel = 0
  for (const id of DAILY_POOL) {
    const c = byId[id], C = VS.compile(c), zs = VS.vineZones(c)
    eq(zs.length, VS.VINE_SLOTS, `${id}: 3 stretches`)
    // one vine per stretch, hung where a real-looking fall would put it (stretch centre as the fall)
    const vines = []
    for (const Z of zs) { const p = VS.placeVine(c, (Z.x0 + Z.x1) / 2, C); if (p) { vines.push({id: `${id}_${Z.z}`, x: p.x, y: p.y}); placed++ } }
    const cv = VS.withVines(c, vines), CV = VS.compile(cv)
    eq(VS.withVines(c, []), c, `${id}: no vines -> same course object`)
    eq(CV.hooks.length - C.hooks.length, vines.length, `${id}: vines append after every course hook`)
    for (let i = 0; i < C.hooks.length; i++) eq(VS.vineNo(CV, i), VS.vineNo(C, i), `${id}: vine numbers unchanged by Thread Vines`)
    // Gold + every community plan + a sample of simulated attempts replay identically with all 3 vines hung
    const g0 = VS.runLog(C, c.builderLog), g1 = VS.runLog(CV, c.builderLog)
    eq([g1.done, g1.t, g1.skips, g1.hooks, g1.tvg.length], [g0.done, g0.t, g0.skips, g0.hooks, 0], `${id}: Gold run untouched by vines`)
    for (const pl of c.com.plans) {
      const a = VS.runPlan(C, pl), b = VS.runPlan(CV, pl); routes++
      eq([b.done, b.t, b.skips], [a.done, a.t, a.skips], `${id}: community route changed by a vine`)
    }
    for (const p of c.com.players.slice(0, 12)) {
      if (p.sd == null) continue
      const a = VS.simAttempt(C, c.com.plans[p.pi] || c.builderPlan, {seed: p.sd, skill: p.sk}, 0), b = VS.simAttempt(CV, c.com.plans[p.pi] || c.builderPlan, {seed: p.sd, skill: p.sk}, 0)
      sims++
      if (a.done) eq([b.done, b.t], [a.done, a.t], `${id}: a finishing attempt was hijacked by a vine`)
      else if (b.done || (b.x !== a.x)) rescued++
    }
    // and vines DO catch falls: a late press after letting go too early
    const L = c.builderLog
    for (let k = 1; k < L.length; k += 2) for (const w of [30, 50]) {
      const lg = L.slice(0, k + 1).concat([L[k] + w]), r0 = VS.runLog(C, lg)
      if (!r0.dead) continue
      tried++; if (VS.runLog(CV, lg).tvg.length) rescued++
      // a vine is a rescue, never a launcher: take it in hand and let go at once, from every tick it holds you. That release
      // is never graded (no Perfect, no +flow, no x1.10 speed).
      const s = VS.newState(); let hold = false, li = 0
      for (let n = 0; n < 6000 && !s.dead && !s.done; n++) {
        while (li < lg.length && lg[li] <= n) { hold = !hold; li++ }
        VS.step(CV, s, hold)
        if (s.hook >= 0 && CV.hooks[s.hook].tv) {
          for (const q of [1, 3, 9]) {
            const t2 = JSON.parse(JSON.stringify(s)), p0 = t2.perfects, f0 = t2.flow
            for (let j = 0; j < q; j++) VS.step(CV, t2, true)
            if (!(t2.hook >= 0 && CV.hooks[t2.hook].tv)) continue
            const sp0 = Math.hypot(t2.vx, t2.vy), ev = VS.step(CV, t2, false)
            if (ev !== 'release') continue
            eq([t2.perfects, t2.flow], [p0, f0], `${id}: a Thread Vine release was graded`); tvRel++
            ok(Math.hypot(t2.vx, t2.vy) <= sp0 * 1.0001 + 40, `${id}: a Thread Vine release boosted speed`)
          }
          break
        }
      }
    }
  }
  ok(placed >= DAILY_POOL.length * 2, `vines place in most stretches (${placed}/${DAILY_POOL.length * 3})`)
  ok(rescued > 0 && tried > 0, 'vines catch some falls')
  ok(tvRel > 0, 'vine-release grading was exercised')
  console.log(`PASS 8: THREAD VINES — ${placed}/${DAILY_POOL.length * 3} stretches hang a vine; Gold + ${routes} community routes + ${sims} finishing attempts untouched; ${rescued} falls caught`)
}
console.log(`ALL SIM + COURSE TESTS PASSED (${checks} checks)`)
