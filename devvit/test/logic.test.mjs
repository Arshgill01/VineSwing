// Server logic test suite for Vineswing v1.0.0-rc1 (runs cleanly with `npm test` in devvit/).
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const {collectScores, makeApi} = require(path.join(ROOT, 'devvit/dist/logic.cjs'))
const VS = require(path.join(ROOT, 'prototypes/vineswing/sim.js'))

const sandbox = {VS}
new Function('window', 'VS', fs.readFileSync(path.join(ROOT, 'prototypes/vineswing/data.js'), 'utf8'))(sandbox, VS)
const coursesArr = sandbox.VS_DATA.courses
const coursesMap = Object.fromEntries(coursesArr.map(c => [c.id, c]))

function planToLog(C, plan) {
  const s = VS.newState(), log = []
  let i = 0, hold = true, lastHold = false, since = 0, phase = 'press', r = 0, g = 0
  for (let n = 0; n < 120 * 40 && !s.dead && !s.done; n++) {
    if (hold !== lastHold) { log.push(n); lastHold = hold }
    const ev = VS.step(C, s, hold)
    if (ev === 'hook') { const d = plan[i] || [60, 0]; r = d[0]; g = d[1]; phase = 'hooked'; since = 0; continue }
    since++
    if (phase === 'hooked' && since >= r) { hold = false; phase = 'air'; since = 0; i++; if (i >= plan.length) phase = 'out' }
    else if (phase === 'air' && since >= g) { hold = true; phase = 'press' }
  }
  return log
}

function makeRedis() {
  const kv = new Map(), hashes = new Map(), zsets = new Map(), ttls = new Map()
  return {
    ttls,
    async get(k) { return kv.has(k) ? kv.get(k) : undefined },
    async set(k, v) { kv.set(k, String(v)) },
    async del(k) { kv.delete(k); hashes.delete(k); zsets.delete(k) },
    async expire(k, s) { ttls.set(k, s) },
    async incrBy(k, n) { const v = Number(kv.get(k) || 0) + n; kv.set(k, String(v)); return v },
    async hGet(k, f) { const h = hashes.get(k); return h ? h.get(f) : undefined },
    async hMGet(k, fields) { const h = hashes.get(k); return fields.map(f => (h && h.has(f)) ? h.get(f) : null) },
    async hSet(k, obj) { if (!hashes.has(k)) hashes.set(k, new Map()); const h = hashes.get(k); for (const [f, v] of Object.entries(obj)) h.set(f, String(v)) },
    async hGetAll(k) { const h = hashes.get(k); const o = {}; if (h) for (const [f, v] of h.entries()) o[f] = v; return o },
    async hDel(k, fields) { const h = hashes.get(k); if (h) for (const f of fields) h.delete(f) },
    async hIncrBy(k, f, n) { if (!hashes.has(k)) hashes.set(k, new Map()); const h = hashes.get(k); const v = Number(h.get(f) || 0) + n; h.set(f, String(v)); return v },
    async zAdd(k, ...items) { if (!zsets.has(k)) zsets.set(k, new Map()); const z = zsets.get(k); for (const it of items) z.set(it.member, it.score) },
    async zRem(k, members) { const z = zsets.get(k); if (z) for (const m of members) z.delete(m) },
    async zScore(k, m) { const z = zsets.get(k); return z && z.has(m) ? z.get(m) : undefined },
    async zCard(k) { const z = zsets.get(k); return z ? z.size : 0 },
    async zRank(k, m) { const z = zsets.get(k); if (!z || !z.has(m)) return undefined; const arr = [...z.entries()].sort((a, b) => a[1] - b[1]); return arr.findIndex(x => x[0] === m) },
    async zRange(k, start, stop, opts) { const z = zsets.get(k); if (!z) return []; const arr = [...z.entries()].sort((a, b) => opts && opts.reverse ? b[1] - a[1] : a[1] - b[1]).map(([member, score]) => ({member, score})); return arr.slice(start, stop < 0 ? undefined : stop + 1) },
  }
}

const db = makeRedis()
let curNow = Date.UTC(2026, 11, 9, 12, 0, 0) // Dec 9, 2026 (Start of judging week!)
let curUser = {id: 'u_alice', name: 'alice'}
let curPostId = 't3_postA'
let nextCmt = 1, scoreCalls = 0
const replies = [], flairs = [], commentScores = {}
const acts = {
  postId: () => curPostId,
  async reply(parentId, text) { const id = 't1_c' + (nextCmt++); replies.push({id, parentId, text, by: curUser.name}); commentScores[id] = 1; return id },
  async flair(user, text) { flairs.push({user, text}) },
  async scores(_ids, stickyId) { scoreCalls++; return {...commentScores, __sticky: stickyId ? 1 : 0} },
}
const api = makeApi(db, async () => curUser, () => 'Vineswing', acts, () => curNow)

// 1. Judging window Dec 9–16 MUST serve all 8 hand-crafted showcase courses, Dec 2 spotlights c1, and all 21 live days (Dec 9–29) are distinct!
curNow = Date.UTC(2026, 11, 2, 12, 0, 0)
assert.strictEqual((await api.init()).dailyId, 'c1', 'Dec 2 pre-judging playtest serves c1 Bramble Run')
const judgingCourses = []
for (let i = 0; i < 8; i++) {
  curNow = Date.UTC(2026, 11, 9 + i, 12, 0, 0)
  const ini = await api.init()
  judgingCourses.push(ini.dailyId)
}
assert.deepStrictEqual(judgingCourses, ['c1', 'c6', 'bonus_night', 'c5', 'c3', 'c2', 'c7', 'c4'], 'Dec 9-16 must serve all 8 hand-crafted courses!')
const all21 = new Set()
for (let i = 0; i < 21; i++) {
  curNow = Date.UTC(2026, 11, 9 + i, 12, 0, 0)
  all21.add((await api.init()).dailyId)
}
assert.strictEqual(all21.size, 21, '21 consecutive live days (Dec 9-29) must all be distinct!')
console.log('PASS 1: Dec 2 serves c1, judging week Dec 9-16 serves all 8 hand-crafted showcases, & 21-day UTC rotation is distinct')

// 2. Per-day daily board + true yesterdayWinner + UTC streaks
curNow = Date.UTC(2026, 11, 9, 12, 0, 0)
const runDaily = async (user, planIdx = 0) => {
  curUser = user
  const ini = await api.init()
  const c = coursesMap[ini.dailyId], C = VS.compile(c)
  const log = planToLog(C, c.com.plans[Math.min(planIdx, c.com.plans.length - 1)])
  return {res: await api.submitRun({id: c.id, log, h: 'sprig'}), c, C, log, ini}
}
const r1 = await runDaily({id: 'u_alice', name: 'alice'}, 0)
assert.strictEqual(r1.res.streak, 1)
assert.strictEqual(flairs.length, 0, 'Flair MUST NOT be written before user opts in!')
curNow = Date.UTC(2026, 11, 10, 12, 0, 0)
const r2 = await runDaily({id: 'u_alice', name: 'alice'}, 0)
assert.strictEqual(r2.res.streak, 2)
assert.strictEqual(r2.ini.yesterdayWinner.n, 'alice', 'True yesterdayWinner from lb:d:{d-1}')
curNow = Date.UTC(2026, 11, 12, 12, 0, 0) // skipped Dec 11
const rSkip = await runDaily({id: 'u_alice', name: 'alice'}, 0)
assert.strictEqual(rSkip.res.streak, 1)
assert.strictEqual(rSkip.res.bestStreak, 2)
console.log('PASS 2: Per-day daily board, true yesterdayWinner, UTC streaks, & zero unopted flair')

// 3. Post-scoped Call-outs, daily-only guard, prototype pollution guard, 60s score cache, & /api/splash
curNow = Date.UTC(2026, 11, 9, 14, 0, 0) // Dec 9 = c1
curPostId = 't3_postA'
await api.setDailySticky('t1_stickyA')
const c1 = coursesMap.c1, C1 = VS.compile(c1)
const logsC1 = c1.com.plans.map(p => { const l = planToLog(C1, p); const r = VS.runLog(C1, l); return {log: l, r} }).filter(x => x.r.done).sort((a, b) => a.r.t - b.r.t)
const fast = logsC1[0], slow = logsC1[logsC1.length - 1]

// Non-daily course rejected for Call-out
curUser = {id: 'u_alice', name: 'alice'}
const nonDaily = await api.postCallout({id: 'c6', log: planToLog(VS.compile(coursesMap.c6), coursesMap.c6.com.plans[0]), h: 'sprig'})
assert.strictEqual(nonDaily.status, 400, 'Non-daily course must be rejected from daily Call-out thread')

// Prototype pollution rule `{k:'constructor'}` safely ignored (no 500!)
const protoCheck = await api.postCallout({id: 'c1', log: slow.log, h: 'sprig', rule: {k: 'constructor', n: 0}})
assert.strictEqual(protoCheck.ok, true)
assert.strictEqual(protoCheck.entry.rule, null)
const aliceCmtId = protoCheck.entry.id
assert.strictEqual(replies[replies.length - 1].parentId, 't1_stickyA')

// Post B is completely isolated from Post A's thread!
curPostId = 't3_postB'
const iniB = await api.init()
assert.strictEqual(iniB.thread.length, 0, 'Post B must NOT see Post A thread entries!')
curPostId = 't3_postA'

// Bob beats Alice and replies directly to Alice's comment
curUser = {id: 'u_bob', name: 'bob'}
const bobSlow = await api.postCallout({id: 'c1', log: slow.log, h: 'acorn', targetId: aliceCmtId})
assert.strictEqual(bobSlow.status, 422)
const bobFast = await api.postCallout({id: 'c1', log: fast.log, h: 'acorn', targetId: aliceCmtId})
assert.strictEqual(bobFast.ok, true)
assert.strictEqual(replies[replies.length - 1].parentId, aliceCmtId)

// Thread's Pick + 60s Redis score cache
commentScores[bobFast.entry.id] = 11
commentScores[aliceCmtId] = 4
const scBefore = scoreCalls
const iniA1 = await api.init()
assert.strictEqual(iniA1.pickId, bobFast.entry.id)
assert.strictEqual(scoreCalls, scBefore + 1)
const iniA2 = await api.init()
assert.strictEqual(scoreCalls, scBefore + 1, 'Second init() within 60s must hit Redis cache, not Reddit API!')
const spl = await api.splash()
assert.strictEqual(spl.holder.n, 'bob')
assert.strictEqual(spl.threadCount, 2)
assert.strictEqual(scoreCalls, scBefore + 1, '/api/splash must NEVER call Reddit scores API!')

// deleteComment cleans up exact postKey:day entry
await api.deleteComment(aliceCmtId)
assert(!(await api.init()).thread.some(e => e.id === aliceCmtId))
console.log('PASS 3: Post-scoped Call-outs, daily-only guard, prototype guard, 60s score cache, /api/splash, & deleteComment')

// 4. Verified falls + markdown sanitization + mod removeCourse + opt-in flair
const badFall = await api.recordFall({id: 'c1', log: fast.log})
assert.strictEqual(badFall.status, 422)
const f1 = await api.recordFall({id: 'c1', log: [0, 3]})
assert.strictEqual(f1.ok, true)
assert.strictEqual(f1.falls[0].n, 1)

// Markdown injection stripped from user course title!
const pc = await api.postCourse({course: {id: 'ptest123', title: '[click](https://evil.com)*', len: c1.len, sky: 'day', items: c1.items, builderLog: fast.log}, h: 'acorn'})
assert.strictEqual(pc.ok, true)
assert(!pc.course.title.includes('[') && !pc.course.title.includes('('), 'Markdown chars must be stripped from course title! Got: ' + pc.course.title)
assert.strictEqual((await api.listUserCourses()).length, 1)
await api.removeCourse('ptest123')
assert.strictEqual((await api.listUserCourses()).length, 0, 'Mod removeCourse must remove player course')

// Opt-in flair only writes after setFlairOptIn(true), and official courses only count for gold!
const goldCourse = coursesArr.find(c => c.builderT && c.com && c.com.plans && c.com.plans.some(p => { const r = VS.runPlan(VS.compile(c), p); return r.done && r.t <= c.builderT }))
const gPlan = goldCourse.com.plans.find(p => { const r = VS.runPlan(VS.compile(goldCourse), p); return r.done && r.t <= goldCourse.builderT })
await api.submitRun({id: goldCourse.id, log: planToLog(VS.compile(goldCourse), gPlan), h: 'acorn'})
assert.strictEqual(flairs.length, 0, 'Still zero flair writes until user opts in!')
await api.setFlairOptIn({enabled: true})
assert.strictEqual(flairs.length, 1)
assert(flairs[0].text.includes('🥇 1 gold'), 'Opted-in user gets official gold flair! Got: ' + flairs[0].text)
console.log('PASS 4: Verified falls, title markdown sanitization, mod removeCourse, & opt-in official flair')

// 5. Real @devvit/reddit Listing-shaped nested Comment.replies.children + quota refund + on-demand sticky + Pick visibility
{
  const wanted = new Set(['t1_d1', 't1_d2', 't1_d3'])
  const devvitTree = {
    children: [
      {
        id: 't1_d1', score: 4,
        replies: {
          children: [
            {
              id: 't1_d2', score: 17,
              replies: {children: [{id: 't1_d3', score: 9, replies: {children: []}}]},
            },
          ],
        },
      },
    ],
  }
  const scoresOut = {}
  collectScores(devvitTree, wanted, scoresOut)
  assert.deepStrictEqual(scoresOut, {t1_d1: 4, t1_d2: 17, t1_d3: 9}, 'collectScores MUST traverse Devvit Listing .replies.children at depth 1, 2, 3!')

  // On-demand sticky + quota refund on failed reply
  const db2 = makeRedis()
  let failReply = true, stickyCreated = 0
  const acts2 = {
    postId: () => 't3_fresh',
    async ensureSticky(pid, d) { stickyCreated++; await db2.set(`sticky:${pid}:${d}`, 't1_auto_sticky'); return 't1_auto_sticky' },
    async reply(parentId) { if (failReply) return null; return 't1_ok_' + parentId },
    async flair() {},
    async scores() { return {} },
  }
  const api2 = makeApi(db2, async () => ({id: 'u_z', name: 'zoe'}), () => 'Vineswing', acts2, () => Date.UTC(2026, 11, 9, 0, 1, 0))
  const failed = await api2.postCallout({id: 'c1', log: fast.log, h: 'sprig'})
  assert.strictEqual(failed.status, 502)
  assert.strictEqual(stickyCreated, 1, 'Missing sticky must be created on demand right after 00:00 UTC!')
  // Quota must be refunded on failure -> 6 subsequent calls should ALL succeed!
  failReply = false
  for (let i = 0; i < 6; i++) {
    const ok = await api2.postCallout({id: 'c1', log: fast.log, h: 'sprig'})
    assert.strictEqual(ok.ok, true, `Call ${i + 1}/6 should succeed after refunded failure!`)
  }
  const seventh = await api2.postCallout({id: 'c1', log: fast.log, h: 'sprig'})
  assert.strictEqual(seventh.status, 429, '7th successful comment must hit daily limit')

  // Pick visibility guarantee: when 25 entries exist and the slowest entry (#25) has highest score, it MUST be in returned 20!
  const d9 = Math.floor(Date.UTC(2026, 11, 9, 0, 1, 0) / 86_400_000)
  const fakeScores = {}
  for (let i = 1; i <= 25; i++) {
    const id = 't1_bulk_' + i
    await db2.hSet(`co:t3_fresh:${d9}`, {[id]: JSON.stringify({id, cid: 'c1', by: 'u' + i, t: 5 + i * 0.1, log: fast.log, h: 'none', day: d9, at: i, score: 1})})
    fakeScores[id] = i === 25 ? 42 : 2
  }
  acts2.scores = async () => fakeScores
  const iniBulk = await api2.init()
  assert.strictEqual(iniBulk.pickId, 't1_bulk_25')
  assert(iniBulk.thread.some(e => e.id === 't1_bulk_25'), 'Thread Pick MUST be present in the returned 20 entries!')

  // B1: Opening an older dated post (Dec 9 Bramble Run) on Dec 12 MUST still serve Dec 9's course, board, & thread!
  const dec9 = Math.floor(Date.UTC(2026, 11, 9, 12, 0, 0) / 86_400_000)
  await api2.bindPostDay('t3_fresh', dec9)
  const apiArchive = makeApi(db2, async () => ({id: 'u_z', name: 'zoe'}), () => 'Vineswing', acts2, () => Date.UTC(2026, 11, 12, 12, 0, 0))
  const iniArch = await apiArchive.init()
  assert.strictEqual(iniArch.dailyId, 'c1', 'Dec 9 post opened on Dec 12 MUST still serve Dec 9 Bramble Run (c1)!')
  assert.strictEqual(iniArch.isArchive, true)
  assert.strictEqual(iniArch.todayTitle, 'Whip It', 'Archive banner points to Dec 12 actual course (Whip It)!')
  assert(iniArch.thread.length > 0, 'Dec 9 Call-out thread stays intact on Dec 9 post!')
  const splArch = await apiArchive.splash()
  assert.strictEqual(splArch.dailyId, 'c1')
  assert.strictEqual(splArch.isArchive, true)
  // Thread & sticky TTLs must be >= 30 days so Dec 9's post stays populated through Dec 16+!
  const coTtl = db2.ttls.get(`co:t3_fresh:${dec9}`)
  assert(coTtl >= 30 * 86_400, 'Thread TTL must be >= 30 days! Got: ' + coTtl)
}
console.log('PASS 5: Devvit Listing.replies.children, on-demand sticky, quota refund, Pick visibility, 90-day TTL, & dated post archive isolation verified!')

// 6. Shared daily folklore: real Nemesis Vine (empty, below threshold, dedupe, real share, archive isolation)
const SOC = require(path.join(ROOT, 'prototypes/vineswing/social.js'))
const FAKE_NAMES = ['clrke', 'maya_swings', 'moss_vole']
{
  const db3 = makeRedis()
  let u3 = {id: 'u_ann', name: 'ann'}, pid3 = 't3_nemA', now3 = Date.UTC(2026, 11, 9, 15, 0, 0)
  const replies3 = []
  const acts3 = {
    postId: () => pid3,
    async reply(parentId, text) { const id = 't1_n' + (replies3.length + 1); replies3.push({id, parentId, text, by: u3.name}); return id },
    async flair() {},
    async scores() { return {} },
  }
  const api3 = makeApi(db3, async () => u3, () => 'Vineswing', acts3, () => now3)
  const as = (id, name) => { u3 = {id, name} }
  const dec9 = Math.floor(Date.UTC(2026, 11, 9) / 86_400_000)
  await api3.bindPostDay('t3_nemA', dec9)

  // Death logs on c1: prefixes of a finishing log that end on a release, grouped by the vine they fell from
  const byVine = new Map()
  for (const src of logsC1) for (let L = 2; L < src.log.length; L += 2) {
    const lg = src.log.slice(0, L), rr = VS.runLog(C1, lg)
    if (!rr.dead) continue
    const hk = VS.lastVine(C1, lg)
    if (hk >= 0 && !byVine.has(hk)) byVine.set(hk, lg)
  }
  const vines = [...byVine.keys()]
  assert(vines.length >= 2, 'need falls from at least two different vines')
  const [vA, vB] = vines, fallA = byVine.get(vA), fallB = byVine.get(vB)

  // Empty: no falls -> no Nemesis anywhere
  assert.strictEqual((await api3.init()).nemesis, null)
  assert.strictEqual((await api3.splash()).nemesis, null)

  // Below threshold: two real fallers (one falls 3x on the same vine: deduped per player) -> still nothing
  as('u_ann', 'ann'); for (let i = 0; i < 3; i++) assert.strictEqual((await api3.recordFall({id: 'c1', log: fallA})).ok, true)
  as('u_bob', 'bob'); const fb = await api3.recordFall({id: 'c1', log: fallA})
  assert.strictEqual(fb.nemesis, null, 'Nemesis must stay hidden below 3 real fallers')
  // O(1) counters: ann's three falls from vine A count once; two distinct fallers so far
  assert.strictEqual(await db3.hGet(`fldc:${dec9}`, String(vA)), '2', 'Repeat falls on one vine count once per player')
  assert.strictEqual(await db3.get(`fldn:${dec9}`), '2', 'fldn counts each faller once (on their first vine fall of the day)')
  assert.strictEqual(await db3.hGet(`fldu:${dec9}`, `ann:${vA}`), '3', 'per-player dedupe guard')

  // Third real faller -> Nemesis named, as a share of today's real runners
  as('u_cat', 'cat'); const fc = await api3.recordFall({id: 'c1', log: fallA})
  assert(fc.nemesis, 'Nemesis appears at 3 real fallers')
  assert.strictEqual(fc.nemesis.hk, vA)
  assert.strictEqual(fc.nemesis.vine, VS.vineNo(C1, vA))
  assert.deepStrictEqual([fc.nemesis.n, fc.nemesis.runners, fc.nemesis.pct], [3, 3, 100])
  // A finisher who never fell still counts as a runner (denominator), and falls elsewhere don't steal the crown
  as('u_dan', 'dan'); assert.strictEqual((await api3.submitRun({id: 'c1', log: fast.log, h: 'none'})).ok, true)
  as('u_eve', 'eve'); await api3.recordFall({id: 'c1', log: fallB})
  const nem = (await api3.init()).nemesis
  assert.deepStrictEqual([nem.hk, nem.n, nem.fallers, nem.runners, nem.pct], [vA, 3, 4, 5, 60])
  assert.strictEqual(SOC.nemesisLine(nem), `Vine #${nem.vine} has claimed 60% of today's runners`)
  assert.strictEqual((await api3.splash()).nemesis.pct, 60, '/api/splash carries the real Nemesis')
  // A fall on a non-daily course never touches today's folklore
  as('u_fay', 'fay'); const nd = await api3.recordFall({id: 'c6', log: [0, 3]})
  assert.strictEqual(nd.nemesis, null)
  assert.strictEqual((await api3.init()).nemesis.runners, 5)

  // Archive isolation: the Dec 9 post opened on Dec 12 keeps Dec 9's Nemesis; a Dec 12 post has its own (empty) folklore
  now3 = Date.UTC(2026, 11, 12, 9, 0, 0)
  assert.strictEqual((await api3.init()).nemesis.pct, 60, 'Dec 9 post keeps Dec 9 folklore')
  pid3 = 't3_nemD12'; await api3.bindPostDay('t3_nemD12', dec9 + 3)
  const d12 = await api3.init()
  assert.strictEqual(d12.dailyId, 'c5')
  assert.strictEqual(d12.nemesis, null, 'Dec 12 post must not inherit Dec 9 falls')
  // Yesterday's recap (for the next sticky) is all real: winner + Nemesis
  const f9 = await api3.folklore(dec9)
  assert(f9.line.includes('dan won') && f9.line.includes(`Vine #${nem.vine}`), 'Recap line: ' + f9.line)
  assert(!/u\//.test(f9.line), 'The app-posted recap never u/-mentions anyone: ' + f9.line)
  assert.strictEqual(await api3.folklore(dec9 + 5), null, 'No recap for a day nobody played')
  console.log('PASS 6: Nemesis Vine aggregation (empty / below threshold / dedupe / real share), splash, recap, & postday isolation')

  // 7. Dethrone & rivalry chain: real margins, reply depth, round counter, Wordle-style duel strip in the comment
  now3 = Date.UTC(2026, 11, 9, 16, 0, 0); pid3 = 't3_nemA'
  await api3.setDailySticky('t1_stkN', dec9, 't3_nemA')
  const distinct = []
  for (const x of logsC1) if (!distinct.some(y => Math.round(y.r.t * 100) === Math.round(x.r.t * 100))) distinct.push(x)
  assert(distinct.length >= 3, 'need three distinct finishing times on c1')
  const [lFast, lMid, lSlow] = [distinct[0], distinct[1], distinct[distinct.length - 1]]

  // Empty thread splash: honest first-time state, no names at all
  const spl0 = await api3.splash()
  assert.strictEqual(spl0.holder && spl0.holder.fromThread, false, 'board holder only, no thread yet')
  as('u_ann', 'ann')
  const a1 = await api3.postCallout({id: 'c1', log: lSlow.log, h: 'sprig'})
  assert.strictEqual(a1.ok, true)
  assert.deepStrictEqual([a1.entry.depth, a1.entry.rally, a1.entry.dethroned, a1.entry.first], [0, 0, null, true])
  assert(a1.text.includes('First ghost of the day'), a1.text)
  assert.strictEqual(replies3.at(-1).parentId, 't1_stkN')

  now3 += 7_200_000 + 14 * 60_000 // ann holds #1 for 2h 14m
  as('u_bob', 'bob')
  const b1 = await api3.postCallout({id: 'c1', log: lMid.log, h: 'acorn', targetId: a1.entry.id})
  assert.strictEqual(b1.ok, true)
  const m1 = +(a1.entry.t - b1.entry.t).toFixed(2)
  assert.strictEqual(b1.entry.beatBy, m1)
  assert.deepStrictEqual([b1.entry.depth, b1.entry.rally], [1, 1])
  assert.deepStrictEqual(b1.entry.dethroned, {n: 'ann', by: m1})
  assert(b1.text.startsWith(`👑 Took #1 from u/ann by **${m1.toFixed(2)}s**, ending a 2h 14m reign.`), b1.text)
  assert(b1.text.includes(`\`me\` ${SOC.stripRow(VS.runStrip(C1, lMid.log), 12)} ${b1.entry.t.toFixed(2)}s  \n\`vs\` ${SOC.stripRow(VS.runStrip(C1, lSlow.log), 12)} ${a1.entry.t.toFixed(2)}s`), 'Head-to-head 12-symbol aligned strip rows')
  assert.strictEqual(SOC.held(1_000_000, 1_000_000 + 3_600_000), '1h', 'exact hours omit 0m')
  assert.strictEqual(SOC.held(1_000_000, 1_000_000 + 3_660_000), '1h 1m')
  // the dethroned redditor is named once (the headline), with zero em-dashes and zero redundant lines
  assert(!b1.text.includes('—'), 'no em-dash slop: ' + b1.text)
  assert(!b1.text.includes('held it for'), 'no second "New #1 ... u/ann held it" line: ' + b1.text)
  assert.strictEqual(replies3.at(-1).parentId, a1.entry.id, 'Reply lands under the beaten comment')

  as('u_ann', 'ann')
  const a2 = await api3.postCallout({id: 'c1', log: lFast.log, h: 'sprig', targetId: b1.entry.id})
  assert.strictEqual(a2.ok, true)
  assert.deepStrictEqual([a2.entry.depth, a2.entry.rally, a2.entry.dethroned.n], [2, 2, 'bob'])
  assert(a2.text.includes('🔁 Round 2, u/bob. Back in front by'), a2.text)
  const ini7 = await api3.init()
  assert.strictEqual(ini7.throneId, a2.entry.id, 'Fastest run wears the crown')
  assert.deepStrictEqual(SOC.rivalries(ini7.thread).map(r => [r.a, r.b, r.rally]), [['ann', 'bob', 2]])
  assert.strictEqual(ini7.thread.find(e => e.id === a2.entry.id).depth, 2)
  // Slower reply to a non-crown entry: beats target, takes no crown
  as('u_cat', 'cat')
  const slowBeat = await api3.postCallout({id: 'c1', log: lMid.log, h: 'none', targetId: a1.entry.id})
  assert.strictEqual(slowBeat.ok, true)
  assert.strictEqual(slowBeat.entry.dethroned, null)
  assert(slowBeat.text.startsWith('⚔️ '), slowBeat.text)

  // Splash with a real Call-out: names the real #1 ghost to beat
  const spl1 = await api3.splash()
  assert.deepStrictEqual([spl1.holder.n, spl1.holder.fromThread, spl1.holder.id], ['ann', true, a2.entry.id])
  assert.strictEqual(spl1.threadCount, 4)
  // Zero fake players anywhere in what the server returns
  const blob = JSON.stringify([spl0, spl1, ini7, d12, replies3])
  for (const n of FAKE_NAMES) assert(!blob.includes(n), 'simulated name leaked: ' + n)
  // every username appears at most once per comment (no double pings), and no comment carries filler folklore
  for (const r of replies3) {
    for (const n of ['ann', 'bob', 'cat', 'dan', 'eve']) assert((r.text.match(new RegExp(`\\b${n}\\b`, 'g')) || []).length <= 1, `${n} named twice: ${r.text}`)
    assert(!r.text.includes('Cleared Vine'), 'no filler "Cleared Vine #N" line: ' + r.text)
  }
  console.log('PASS 7: Dethrone margin, reply depth, rivalry rounds, duel strip comment text, crown, deduped mentions, & real-only /api/splash')

  // 8. "Take it back" (A2): replies that beat MY ghost and that I haven't answered, computed over ALL entries
  as('u_ann', 'ann'); now3 += 60_000
  // bob and cat both beat ann's first ghost (a1); ann answered bob already (a2 is ann's reply to b1) but never cat
  const co8 = (await api3.init()).calledOut
  assert.deepStrictEqual(co8.map(e => [e.id, e.by, e.myT, e.beatBy]), [[slowBeat.entry.id, 'cat', a1.entry.t, slowBeat.entry.beatBy]], 'only the unanswered reply that beat ann')
  assert(Array.isArray(co8[0].log) && co8[0].log.length, 'carries the verified log to race straight away')
  as('u_bob', 'bob'); assert.deepStrictEqual((await api3.init()).calledOut.map(e => e.by), ['ann'], 'bob was beaten back by ann and has not answered')
  as('u_cat', 'cat'); assert.deepStrictEqual((await api3.init()).calledOut, [], 'nobody beat cat')
  // Bulk: 30 extra slow top-level ghosts push the reply out of the visible 20, and calledOut still finds it
  for (let i = 0; i < 30; i++) { as('u_bulk' + i, 'bulk' + i); now3 += 1000; await db3.hSet(`co:t3_nemA:${dec9}`, {['t1_bk' + i]: JSON.stringify({id: 't1_bk' + i, cid: 'c1', by: 'bulk' + i, t: 9 + i / 10, log: lSlow.log, h: 'none', day: dec9, at: now3, parentId: null, beatUser: null, beatBy: null, score: 1})}) }
  await db3.hSet(`co:t3_nemA:${dec9}`, {t1_late: JSON.stringify({id: 't1_late', cid: 'c1', by: 'zed', t: 11.8, log: lSlow.log, h: 'none', day: dec9, at: now3, parentId: 't1_bk29', beatUser: 'bulk29', beatBy: 0.1, score: 1})})
  as('u_bulk29', 'bulk29')
  const ini8 = await api3.init()
  assert(!ini8.thread.some(e => e.id === 't1_late'), 'the reply is outside the visible 20')
  assert.deepStrictEqual(ini8.calledOut.map(e => e.id), ['t1_late'], 'calledOut is computed from ALL entries')
  assert.strictEqual(ini8.threadCount, 35, 'init threadCount reports full count, not capped at 20')
  const spl8 = await api3.splash()
  assert.strictEqual(spl8.threadCount, 35, 'splash threadCount reports full count, not capped at 20')
  assert.strictEqual(spl8.calledOut && spl8.calledOut.id, 't1_late', 'splash surfaces "Take it back" on the feed card')
  // answering it clears the banner; a logged-out viewer always gets an empty list
  as('u_ann', 'ann'); const ans = await api3.postCallout({id: 'c1', log: lFast.log, h: 'sprig', targetId: slowBeat.entry.id})
  assert.strictEqual(ans.ok, true); assert.deepStrictEqual(ans.calledOut, [], 'answering the call-out clears it (returned with the post)')
  assert.strictEqual(ans.threadCount, 36, 'postCallout returns updated full threadCount')
  assert.deepStrictEqual((await api3.init()).calledOut, [])
  assert.strictEqual((await api3.splash()).calledOut, null, 'splash clears calledOut once answered')
  const apiAnon = makeApi(db3, async () => null, () => 'Vineswing', acts3, () => now3)
  assert.deepStrictEqual((await apiAnon.init()).calledOut, [], 'logged out: empty calledOut')
  assert.strictEqual((await apiAnon.splash()).calledOut, null, 'logged out: null splash calledOut')
  console.log('PASS 8: "Take it back" on Today + feed splash, full threadCount (35+), answered replies drop out, logged-out empty')

  // 10. Ancestor inclusion (fast reply whose parent is outside top 20) & hundredth-second throne/sort parity
  {
    const db10 = makeRedis(), d10 = Math.floor(Date.UTC(2026, 11, 9) / 86_400_000)
    const api10 = makeApi(db10, async () => ({id: 'u10', name: 'viewer'}), () => 'Vineswing', {postId: () => 't3_anc', async reply() { return 't1_r' }, async flair() {}, async scores() { return {} }}, () => Date.UTC(2026, 11, 9, 12))
    await api10.bindPostDay('t3_anc', d10)
    // 25 top-level entries: t1_slow is #25 (9.90s), and t1_fast_reply (4.90s) is a reply directly to t1_slow!
    // Plus two tied-at-hundredths leaders: t1_early (5.104s at t=100) vs t1_later (5.101s at t=200) -> both 5.10s, t1_early wins!
    await db10.hSet(`co:t3_anc:${d10}`, {
      t1_early: JSON.stringify({id: 't1_early', cid: 'c1', by: 'early', t: 5.104, log: lFast.log, h: 'none', day: d10, at: 100, parentId: null, score: 1}),
      t1_later: JSON.stringify({id: 't1_later', cid: 'c1', by: 'later', t: 5.101, log: lFast.log, h: 'none', day: d10, at: 200, parentId: null, score: 1}),
      t1_slow: JSON.stringify({id: 't1_slow', cid: 'c1', by: 'slowp', t: 9.9, log: lSlow.log, h: 'none', day: d10, at: 300, parentId: null, score: 1}),
      t1_fast_reply: JSON.stringify({id: 't1_fast_reply', cid: 'c1', by: 'speedy', t: 5.12, log: lFast.log, h: 'none', day: d10, at: 400, parentId: 't1_slow', beatUser: 'slowp', beatBy: 4.78, score: 1}),
    })
    for (let i = 0; i < 22; i++) {
      await db10.hSet(`co:t3_anc:${d10}`, {['t1_m' + i]: JSON.stringify({id: 't1_m' + i, cid: 'c1', by: 'm' + i, t: 6 + i / 20, log: lMid.log, h: 'none', day: d10, at: 500 + i, parentId: null, score: 1})})
    }
    const ini10 = await api10.init(), spl10 = await api10.splash()
    assert.strictEqual(ini10.throneId, 't1_early', 'throne ties at hundredths go to earlier poster')
    assert.strictEqual(ini10.thread[0].id, 't1_early', 'row #1 matches throneId at hundredths')
    assert.strictEqual(spl10.holder.id, 't1_early', 'splash holder matches throneId')
    assert(ini10.thread.some(e => e.id === 't1_fast_reply'), 'fast reply is visible')
    assert(ini10.thread.some(e => e.id === 't1_slow'), 'slow parent outside top 20 is pulled in as ancestor so reply is never orphaned')
    assert.strictEqual(ini10.threadCount, 26, 'full threadCount includes all 26 entries')
    console.log('PASS 10: Ancestor inclusion beyond top 20 + hundredth-second throne/sort parity')
  }
}

// 9. Nemesis Vine is O(1): reading it touches a fixed handful of keys, however many redditors fell today
{
  const reads = []
  const base = makeRedis(), spy = Object.fromEntries(Object.keys(base).filter(k => typeof base[k] === 'function').map(k => [k, async (...a) => { if (/^(get|hGet|hGetAll|hMGet|zRange|zCard|zScore)$/.test(k)) reads.push(k + ' ' + a[0]); return base[k](...a) }]))
  let u9 = {id: 'u9_0', name: 'p0'}
  const api9 = makeApi(spy, async () => u9, () => 'Vineswing', {postId: () => 't3_n9', async reply() { return 't1_x' }, async flair() {}, async scores() { return {} }}, () => Date.UTC(2026, 11, 9, 15))
  const d9 = Math.floor(Date.UTC(2026, 11, 9) / 86_400_000)
  await api9.bindPostDay('t3_n9', d9)
  const C1n = VS.compile(coursesMap.c1)
  const deaths = []
  for (const src of [coursesMap.c1.builderLog]) for (let L = 2; L < src.length; L += 2) { const lg = src.slice(0, L), rr = VS.runLog(C1n, lg); if (rr.dead && rr.lastHook >= 0) deaths.push(lg) }
  assert(deaths.length >= 1, 'need a death log on c1')
  // lastHook (one replay) agrees with the folklore helper
  for (const lg of deaths) assert.strictEqual(VS.runLog(C1n, lg).lastHook, VS.lastVine(C1n, lg))
  const readsFor = async () => { reads.length = 0; const nm = await api9.nemesisFor(d9, 'c1'); return {nm, keys: reads.slice()} }
  for (let i = 0; i < 5; i++) { u9 = {id: 'u9_' + i, name: 'p' + i}; await api9.recordFall({id: 'c1', log: deaths[0]}) }
  const small = await readsFor()
  for (let i = 5; i < 400; i++) { u9 = {id: 'u9_' + i, name: 'p' + i}; await api9.recordFall({id: 'c1', log: deaths[i % deaths.length]}) }
  const big = await readsFor()
  assert(small.nm && big.nm, 'Nemesis named')
  assert.strictEqual(big.nm.fallers, 400)
  assert.deepStrictEqual(big.keys, small.keys, 'same reads at 5 and 400 fallers: ' + big.keys.join(', '))
  assert(big.keys.every(k => /(fldn|fldc|rnrn):/.test(k)), 'reads only the counters: ' + big.keys.join(', '))
  assert(!big.keys.some(k => /fldu|fldv|rnr:/.test(k)), 'never scans per-player hashes')
  console.log(`PASS 9: Nemesis Vine reads ${big.keys.length} counter keys at 5 and at 400 fallers (O(1)), one replay per verified fall`)
}

// 11. Earlier all-time finishers (lb:c1 from v0.4.0) merge seamlessly into Today's board & splash without polluting yesterdayWinner/folklore
{
  const db11 = makeRedis()
  let u11 = {id: 'u_new', name: 'new_runner'}
  const api11 = makeApi(db11, async () => u11, () => 'vineswingg_dev', {postId: () => 't3_dev11', async reply() { return 't1_11' }, async flair() {}, async scores() { return {} }}, () => Date.UTC(2026, 11, 2, 20, 0, 0))
  const C1 = VS.compile(coursesMap.c1)
  const sampleLog = coursesMap.c1.builderLog
  // Seed 7 real earlier players directly in lb:c1 / log:c1 (exact v0.4.0 Redis layout, empty lb:d:{today})
  for (let i = 0; i < 7; i++) {
    const name = 'og_player_' + (i + 1)
    const t = +(5.2 + i * 0.25).toFixed(3)
    await db11.zAdd('lb:c1', {member: name, score: t})
    await db11.hSet('log:c1', {[name]: JSON.stringify({log: sampleLog, h: 'sprig', ac: 2})})
  }
  await db11.hSet('lbids', {c1: '1'})

  const ini11 = await api11.init()
  assert.strictEqual(ini11.dailyId, 'c1')
  assert.strictEqual(ini11.realN.c1, 7, 'init realN.c1 surfaces all 7 earlier finishers')
  assert.strictEqual(ini11.real.c1.length, 7, 'init real.c1 carries all 7 earlier verified ghosts')
  assert.strictEqual(ini11.real.c1[0].n, 'og_player_1')
  assert.strictEqual(ini11.dailyCount, 0, 'dailyCount stays honestly 0 before anyone runs today')
  assert.strictEqual(ini11.allTimeCount, 7)

  const spl11 = await api11.splash()
  assert.strictEqual(spl11.holder.n, 'og_player_1')
  assert.strictEqual(spl11.holder.allTime, true)
  assert.strictEqual(spl11.allTimeCount, 7)
  assert.strictEqual(spl11.dailyCount, 0)

  const cd11 = await api11.courseData({id: 'c1'})
  assert.strictEqual(cd11.total, 7)
  assert.strictEqual(cd11.board.length, 7)

  // New runner beats all 7 today -> merged board has 8, rank #1 of 8, today:1 for new_runner & earlier:1 for og_players
  const sub11 = await api11.submitRun({id: 'c1', log: sampleLog, h: 'acorn'})
  assert.strictEqual(sub11.ok, true)
  assert.strictEqual(sub11.rank, 1)
  assert.strictEqual(sub11.total, 8)
  assert.strictEqual(sub11.board.length, 8)
  assert.strictEqual(sub11.board[0].n, 'new_runner')
  assert.strictEqual(sub11.board[0].today, 1)
  assert.strictEqual(sub11.board[1].n, 'og_player_1')
  assert.strictEqual(sub11.board[1].earlier, 1)
  // Folklore on an unplayed day stays strictly null (all-time never leaks into daily folklore)
  assert.strictEqual(await api11.folklore(Math.floor(Date.UTC(2026, 11, 1) / 86_400_000)), null)
  console.log('PASS 11: Earlier v0.4.0 all-time finishers (lb:c1) surface cleanly in init/splash/board/submitRun without polluting daily folklore')
}

// 12. THE DIVE: chained verification, Layer-0-only 3-strike cracks, anti-sandbagging, distinct breaches, 16-bin scars,
//     unified throttled post flair, archive arrival comments, & 2-reporter UGC auto-hide + mod resolution
{
  const db12 = makeRedis()
  const flairsSet = [], diveReplies = []
  let u12 = {id: 'u_d1', name: 'diver_one'}
  const day12 = Math.floor(Date.UTC(2026, 11, 10) / 86_400_000) // Dec 10 (c6 today, c1 yesterday!)
  const api12 = makeApi(db12, async () => u12, () => 'vineswingg_dev', {
    postId: () => 't3_dec10',
    async reply(parentId, text) { const id = 't1_d_' + diveReplies.length; diveReplies.push({id, parentId, text}); return id },
    async flair() {},
    async setPostFlair(postId, text, bg) { flairsSet.push({postId, text, bg}) },
    async scores() { return {} },
  }, () => Date.UTC(2026, 11, 10, 14, 0, 0))

  await api12.bindDayPost(day12, 't3_dec10', 'https://reddit.com/r/vineswingg_dev/comments/dec10')
  await api12.bindDayPost(day12 - 1, 't3_dec09', 'https://reddit.com/r/vineswingg_dev/comments/dec09')
  await api12.setDailySticky('t1_sticky_dec09', day12 - 1, 't3_dec09')
  // Legacy bare-string post:day key compatibility check
  await db12.set(`post:day:${day12 - 2}`, 't3_legacy_dec08')
  const legPost = await api12.dayPost(day12 - 2)
  assert.strictEqual(legPost.postId, 't3_legacy_dec08', 'legacy bare postId string reads cleanly')

  const cToday = coursesMap[api12.dailyIdFor(day12)] // c6
  const C0 = VS.compile(cToday)
  const wv0 = VS.wallThreshold(cToday, C0), wvCrack1 = VS.breachNeeded(wv0, 1, 0)
  // Find a very slow finish (impact < 0.84 * baseWv) so Try #1 -> crack 1, Try #2 -> crack 2, Try #3 -> guaranteed breach!
  let slowLog = null
  const base = cToday.builderLog.slice()
  for (let dt = 2; dt <= 80 && !slowLog; dt += 2) {
    const cand = base.slice(); cand[cand.length - 1] = cand[cand.length - 1] + dt
    const chk = VS.runLog(C0, cand)
    if (chk.done && chk.impact < wvCrack1) slowLog = cand
  }
  if (!slowLog) {
    // Release late on second-to-last swing too to drop flow/speed cleanly below 84%
    for (let d1 = 4; d1 <= 40 && !slowLog; d1 += 4) for (let d2 = 4; d2 <= 60 && !slowLog; d2 += 4) {
      const cand = base.slice()
      if (cand.length >= 3) cand[cand.length - 3] += d1
      cand[cand.length - 1] += d2
      const chk = VS.runLog(C0, cand)
      if (chk.done && chk.impact < wvCrack1) slowLog = cand
    }
  }
  assert(slowLog, 'constructed a slow finishing log below crack-1 threshold')
  const deathLog = [0, 8]
  assert.strictEqual(VS.runLog(C0, deathLog).dead, true, 'death log dies')

  // 1. Thorns death returns 422 and NEVER increments cracks!
  const deadRes = await api12.submitDive({legs: [deathLog]})
  assert.strictEqual(deadRes.status, 422, 'death on layer 0 rejected')
  assert.strictEqual((await api12.init()).dive.cracks, 0, 'thorns death must never add a crack')

  // 2. Slow finish #1 cracks wall 0 -> 1; Slow finish #2 cracks wall 1 -> 2; Try #3 GUARANTEES breach even with slowLog!
  const cr1 = await api12.submitDive({legs: [slowLog], h: 'sprig'})
  assert.strictEqual(cr1.ok, true); assert.strictEqual(cr1.depth, 0); assert.strictEqual(cr1.cracked, true); assert.strictEqual(cr1.cracks, 1)
  const cr2 = await api12.submitDive({legs: [slowLog], h: 'sprig'})
  assert.strictEqual(cr2.ok, true); assert.strictEqual(cr2.depth, 0); assert.strictEqual(cr2.cracks, 2)
  // Anti-sandbagging check: on Try #3 (cracks === 2), slowLog breaches Layer 0 into Layer 1 (depth 1)!
  const br3 = await api12.submitDive({legs: [slowLog], h: 'sprig'})
  assert.strictEqual(br3.ok, true); assert.strictEqual(br3.depth, 1, 'Try #3 guarantees Layer 0 breach')
  assert.strictEqual(br3.cleanCount, 0, 'cracked breach is not a Clean Breach')

  // 3. Clean fast breach by diver_two -> outranks diver_one (higher cleanCount at same depth, or faster!), updates distinct counter + 16-bin scars + archive flair
  u12 = {id: 'u_d2', name: 'diver_two'}
  const fastBr = await api12.submitDive({legs: [cToday.builderLog], h: 'acorn'})
  assert.strictEqual(fastBr.ok, true); assert.strictEqual(fastBr.depth, 1); assert.strictEqual(fastBr.cleanCount, 1)
  // Replaying by diver_two must NOT inflate distinct-user breach counter!
  await api12.submitDive({legs: [cToday.builderLog], h: 'acorn'})
  const ini12 = await api12.init()
  assert.strictEqual(ini12.dive.breaches, 2, 'distinct-user breach counter counts diver_one + diver_two once each (2, not 3)')
  assert.strictEqual(ini12.dive.board[0].n, 'diver_two', 'Clean Breach outranks cracked breach at same depth')
  assert.strictEqual(ini12.dive.board[1].n, 'diver_one')
  const scarsYest = ini12.dive.spine[1].scars
  assert.strictEqual(scarsYest.length, 16, '16-bin altitude scar histogram')
  assert.strictEqual(scarsYest.reduce((a, b) => a + b, 0), 2, 'scars recorded once per distinct breaching user (no replay inflation!)')
  assert(flairsSet.some(f => f.postId === 't3_dec10' && !f.text.includes(',') && f.text.length <= 64), 'unified daily post flair set cleanly with no commas <= 64 chars')
  assert(flairsSet.some(f => f.postId === 't3_dec09' && f.text.includes('broke in')), 'yesterday archive post flair updated with incoming breach count')
  const flairCountBefore = flairsSet.length
  await api12.composeDailyFlair(day12)
  assert.strictEqual(flairsSet.length, flairCountBefore, '5-minute atomic Redis flair throttle prevents repeat Reddit API writes')
  assert.strictEqual(await db12.get(`fldirty:${day12}`), '1', 'throttled flair marks fldirty so it flushes once window expires')
  await db12.del('flth:t3_dec10')
  await api12.init()
  assert.strictEqual(flairsSet.length, flairCountBefore + 1, 'dirty flair flushed automatically on next init after throttle expiry')

  // 4. Opt-in Arrival Comment lands inside yesterday's REAL archive post sticky (t1_sticky_dec09) & dedupes per user/targetDay!
  const cmtRes = await api12.postDiveComment({})
  assert.strictEqual(cmtRes.ok, true)
  assert.strictEqual(cmtRes.inArchive, true)
  assert.strictEqual(diveReplies[diveReplies.length - 1].parentId, 't1_sticky_dec09', 'arrival comment posted under yesterday archive sticky')
  assert(diveReplies[diveReplies.length - 1].text.includes('Crashed in from Dec 10 in **') && diveReplies[diveReplies.length - 1].text.includes('Clean break.'), 'formatted via SOC.diveCommentText: ' + diveReplies[diveReplies.length - 1].text)
  assert(diveReplies[diveReplies.length - 1].text.includes("Today's wall is in the newest post"), 'archive dive comment points to newest post, not current archive game')
  const nonArchText = SOC.diveCommentText({dates: ['Dec 10', 'Dec 9'], depth: 1, totalT: 5.25, clean: true, inArchive: false})
  assert(nonArchText.startsWith('💥 Broke through to Dec 9 in **5.25s**.') && !nonArchText.includes('Crashed in from'), 'non-archive dive comment never lies about crashing in from today: ' + nonArchText)
  const bedrockText = SOC.diveCommentText({dates: ['Dec 10', 'Dec 9', 'Dec 8', 'Dec 7'], depth: 4, bedrock: true, totalT: 19.4, clean: true, inArchive: true})
  assert(bedrockText.includes('Three walls, all clean.') && !bedrockText.includes('Four walls'), 'Bedrock comment counts 3 walls accurately: ' + bedrockText)
  const planPathRes = VS.runPlan(VS.compile(coursesMap.c1), coursesMap.c1.com.plans[0], {path: true})
  assert(Array.isArray(planPathRes.hooks) && planPathRes.hooks.length > 0, 'runPlan({path:true}) returns cc.hooks array so plan-based ghosts draw vines')
  const cmtDup = await api12.postDiveComment({})
  assert.strictEqual(cmtDup.status, 409, 'duplicate arrival comment on same archive post blocked')

  // 5. Reportable UGC: 2 distinct reporters auto-hide a player course, mod dismiss restores, mod remove deletes
  const mk2 = await api12.postCourse({course: {id: 'prep02', title: 'Reportable Track', len: coursesMap.c1.len, sky: 'day', items: coursesMap.c1.items, builderLog: coursesMap.c1.builderLog}})
  assert.strictEqual(mk2.ok, true)
  u12 = {id: 'u_r1', name: 'rep1'}; const r1 = await api12.reportUgc({id: 'prep02', reason: 'Spam or duplicate'})
  assert.strictEqual(r1.ok, true); assert.strictEqual(r1.hidden, false)
  u12 = {id: 'u_r2', name: 'rep2'}; const r2 = await api12.reportUgc({id: 'prep02', reason: 'Spam or duplicate'})
  assert.strictEqual(r2.ok, true); assert.strictEqual(r2.hidden, true, '2 distinct reporters auto-hide UGC')
  assert(!(await api12.init()).ucourses.some(c => c.id === 'prep02'), 'hidden UGC filtered from init() feed')
  assert.strictEqual((await api12.listReports()).length, 1)
  await api12.resolveReport('prep02', 'dismiss')
  assert((await api12.init()).ucourses.some(c => c.id === 'prep02'), 'dismissing reports restores UGC')
  await api12.resolveReport('prep02', 'remove')
  assert(!(await api12.init()).ucourses.some(c => c.id === 'prep02'), 'removing UGC deletes course permanently')
  console.log('PASS 12: THE DIVE — chained verify, Layer-0 3-strike cracks, anti-sandbagging, distinct breaches, 16-bin scars, throttled unified flair, archive arrival comments, & UGC reporting')
}

// 13. THREAD VINES: "Fall. Comment. Become the vine." — verified falls, 1 comment/day, top-voted per stretch hangs,
// rescue-only grabs, fraying/snapping, golden/withered, deleted stubs, Pure clears, stale/forged claims, native 🌿 adoption,
// comment-failure fallback, archive freeze, Dive layer 0, and ghost replay of vine-assisted runs.
{
  const db13 = makeRedis()
  let now13 = Date.UTC(2026, 11, 30, 15, 0, 0) // Dec 30 2026 -> c1 again (21-day cycle)
  let me13 = {id: 't2_ann', name: 'ann'}
  let post13 = 't3_vines', failReply = false, nextId = 1
  const posted = [], sc13 = {}
  const acts13 = {
    postId: () => post13,
    async reply(parentId, text) { if (failReply) throw Error('USER_REQUIRED'); const id = 't1_v' + (nextId++); posted.push({id, parentId, text, by: me13.name}); sc13[id] = 1; return id },
    async flair() { },
    async scores(ids) { const o = {}; for (const id of ids) if (id in sc13) o[id] = sc13[id]; return o },
  }
  const api13 = makeApi(db13, async () => me13, () => 'vineswingg_dev', acts13, () => now13)
  const d13 = Math.floor(now13 / 86_400_000)
  const c1 = coursesMap.c1, C1 = VS.compile(c1)
  assert.strictEqual((await api13.init()).dailyId, 'c1')
  const clearCache = () => db13.del(`tvsc:${d13}`)

  // empty day: no vines, 3 open stretches, nothing fake
  let ini = await api13.init()
  assert(ini.vines && ini.vines.vines.length === 0 && ini.vines.zones.length === 3 && ini.vines.open, 'empty day: 3 open stretches, zero vines')
  assert.deepStrictEqual(ini.bridge, [], 'no fake bridge from yesterday')

  // a verified fall at ~977px (stretch 1) is required to hang a vine
  const fall = [0, 76, 82, 138, 173]
  assert(VS.runLog(C1, fall).dead)
  assert.strictEqual((await api13.hangVine({id: 'c1', log: c1.builderLog, text: 'hi'})).status, 422, 'a finished run cannot hang a vine')
  assert.strictEqual((await api13.hangVine({id: 'c1', log: fall, text: '   '})).status, 400, 'empty text refused')
  assert.strictEqual((await api13.hangVine({id: 'c2', log: fall, text: 'x'})).status, 400, 'only today\'s course')
  const fr = await api13.recordFall({id: 'c1', log: fall})
  assert(fr.ok && fr.vines && fr.vines.zones[0].fell === 1, 'a verified fall counts toward its stretch')
  const h1 = await api13.hangVine({id: 'c1', log: fall, text: '  press  EARLY\non the 3rd pod   '})
  assert(h1.ok && h1.posted && h1.vine.id === posted[0].id, 'ann hangs a vine as her own comment')
  assert.strictEqual(posted[0].parentId, 't3_vines', 'vine comments are top-level on today\'s post')
  assert(posted[0].text.startsWith('🌿 press EARLY on the 3rd pod') && /stretch 1 of 3/.test(posted[0].text), 'comment leads with her words + one context line')
  assert.deepStrictEqual([h1.vine.x, h1.vine.y, h1.vine.z], [827, 660, 0], 'placed just before the fall, its tuft low in the falling band, validated against Gold')
  assert(h1.vines.vines.length === 1 && h1.vines.vines[0].by === 'ann' && h1.vines.mine.vine.hanging, 'it hangs immediately (only comment in its stretch)')
  assert.strictEqual((await api13.hangVine({id: 'c1', log: fall, text: 'again'})).status, 409, 'ONE vine per player per day')
  const vineA = h1.vines.vines[0]
  assert.strictEqual(await db13.hGet(`tvseen:${d13}`, vineA.id), '827,660', 'served vines are remembered for verification')

  // Gold route is untouched by the vine (Pure clear), and a Pure clear is counted once per player
  me13 = {id: 't2_bob', name: 'bob'}
  const pr = await api13.submitRun({id: 'c1', log: c1.builderLog, tv: [vineA]})
  assert(pr.ok && pr.pure === true && !pr.savedBy && Math.abs(pr.t - c1.builderT) < 1e-6, 'Gold clear with vines hanging = Pure, same time')
  await api13.submitRun({id: 'c1', log: c1.builderLog, tv: [vineA]})
  assert.strictEqual((await api13.vines()).vines.pure, 1, 'Pure counted once per player')

  // a vine-rescued run: falls, grabs ann's vine, swings out and finishes (slow!)
  const CV = VS.compile(VS.withVines(c1, [vineA]))
  function rescueBot(r0, gap, mh) {
    const s = VS.newState(), log = []; let hold = false, li = 0, ph = 'pre', since = 0, last = false
    for (let n = 0; n < 120 * 40 && !s.dead && !s.done; n++) {
      if (ph === 'pre') { while (li < fall.length && fall[li] <= n) { hold = !hold; li++ } if (li >= fall.length && s.hook >= 0 && CV.hooks[s.hook].tv) { ph = 'vine'; since = 0 } }
      else if (ph === 'vine') { if (++since >= r0) { hold = false; ph = 'air'; since = 0 } }
      else if (ph === 'air') { if (++since >= gap) { hold = true; ph = 'press' } }
      else if (ph === 'press') { if (s.hook >= 0) { ph = 'hooked'; since = 0 } }
      else if (ph === 'hooked') { if (++since >= mh && VS.grade(s.vx, s.vy) === 2) { hold = false; ph = 'air'; since = 0 } }
      if (hold !== last) { log.push(n); last = hold }
      VS.step(CV, s, hold)
    }
    return s.done ? log : null
  }
  let rescue = null
  for (let r0 = 10; r0 < 140 && !rescue; r0 += 4) for (const gap of [2, 5, 8, 12, 16]) { for (const mh of [8, 14, 20, 28]) { rescue = rescueBot(r0, gap, mh); if (rescue) break } if (rescue) break }
  assert(rescue, 'some rescue line exists from ann\'s vine to the finish')
  const rr = VS.runLog(CV, rescue)
  assert(rr.done && rr.tvg.length === 1 && rr.t > c1.builderT * 1.3, 'the rescue finishes but is slow (vines help, never trivialize)')
  assert(!VS.runLog(C1, rescue).done, 'the same inputs do NOT finish without the vine')
  me13 = {id: 't2_cat', name: 'cat'}
  const sr = await api13.submitRun({id: 'c1', log: rescue, tv: [vineA]})
  assert(sr.ok && sr.pure === false && sr.savedBy[0] === vineA.id, 'a vine-assisted clear verifies and credits the vine')
  const row = (await api13.courseData({id: 'c1'})).board.find(x => x.n === 'cat')
  assert(row && row.v === 1 && row.tv[0].id === vineA.id, 'board row carries the vine so its ghost replays exactly')
  assert(VS.runLog(VS.compile(VS.withVines(c1, row.tv)), row.log).done, 'ghost replay with stored vines finishes')
  let st = (await api13.vines()).vines
  assert(st.vines[0].grabs === 1 && st.vines[0].saves === 1, 'grab counted + 1 run saved')

  // forged / stale claims: never trusted. A forged vine falls back to the bare course
  const forged = await api13.submitRun({id: 'c1', log: rescue, tv: [{id: 'fake', x: vineA.x, y: vineA.y}]})
  assert.strictEqual(forged.status, 422, 'forged vine claim cannot verify a vine-assisted run')
  const moved = await api13.submitRun({id: 'c1', log: rescue, tv: [{id: vineA.id, x: vineA.x + 33, y: vineA.y}]})
  assert.strictEqual(moved.status, 422, 'moved vine claim refused')
  assert((await api13.submitRun({id: 'c1', log: c1.builderLog, tv: [{id: 'fake', x: 1, y: 1}]})).ok, 'a run that never needed a vine still verifies on a bad claim')

  // a second faller in the same stretch queues behind ann; upvotes decide who hangs
  me13 = {id: 't2_dan', name: 'dan'}
  await api13.recordFall({id: 'c1', log: fall})
  const h2 = await api13.hangVine({id: 'c1', log: fall, text: 'it is the rhythm, not the speed'})
  assert(h2.ok && h2.vines.vines.length === 1 && h2.vines.vines[0].by === 'ann' && h2.vines.zones[0].queue === 1 && h2.vines.zones[0].next === 'dan', 'dan queues behind ann (max 1 vine per stretch)')
  assert(h2.vines.mine.vine && !h2.vines.mine.vine.hanging && h2.vines.mine.vine.ahead === 1, 'dan sees he is 1 behind')
  sc13[h2.vine.id] = 6; await clearCache()
  st = (await api13.vines()).vines
  assert(st.vines[0].by === 'dan' && st.vines.length === 1, 'upvoted comment takes the stretch')
  // golden at +10: stronger vine
  sc13[h2.vine.id] = 12; await clearCache()
  st = (await api13.vines()).vines
  assert(st.vines[0].gold && st.vines[0].cap === VS.VINE_CAP_GOLD, 'golden vine at +10 holds 40 grabs')
  // withered at -2 drops out -> ann is back
  sc13[h2.vine.id] = -3; await clearCache()
  st = (await api13.vines()).vines
  assert(st.vines[0].by === 'ann', 'downvoted vine withers; next in line hangs')
  // fraying: each player counts at most 3 grabs per vine per day; the vine snaps at its cap and leaves a stub
  await db13.hSet(`tvg:${d13}`, {[vineA.id]: String(VS.VINE_CAP)})
  st = (await api13.vines()).vines
  assert(st.vines.length === 0 && st.stubs.some(x => x.why === 'snapped' && x.by === 'ann'), 'ann\'s vine snapped after 25 grabs (stub stays); dan is withered so the stretch is open')
  sc13[h2.vine.id] = 2; await clearCache()
  st = (await api13.vines()).vines
  assert(st.vines[0].by === 'dan', 'recovered score -> dan hangs again')
  // deleted comment -> vine comes down, stub stays
  await api13.deleteComment(h2.vine.id)
  st = (await api13.vines()).vines
  assert(st.vines.length === 0 && st.stubs.some(x => x.why === 'deleted'), 'deleted vine comment comes down and leaves a stub')
  // rate guard on fraying
  me13 = {id: 't2_eve', name: 'eve'}
  await db13.hSet(`tvg:${d13}`, {[vineA.id]: '0'})
  // (directly exercise the per-player cap through repeated verified runs)
  for (let i = 0; i < 5; i++) await api13.submitRun({id: 'c1', log: rescue, tv: [vineA]})
  assert.strictEqual(+(await db13.hGet(`tvg:${d13}`, vineA.id)), 3, 'one player can fray a vine by at most 3 grabs a day')

  // comment failure -> in-game vine (name only, no unmoderated text); a later native 🌿 comment adopts it
  me13 = {id: 't2_fay', name: 'fay'}
  const fallZ2 = (() => { for (let k = 7; k < c1.builderLog.length; k += 2) for (const w of [20, 30, 45, 60]) { const lg = c1.builderLog.slice(0, k + 1).concat([c1.builderLog[k] + w]); const r = VS.runLog(C1, lg); if (r.dead && VS.vineZoneOf(c1, r.x) === 2 && VS.placeVine(c1, r.x, C1)) return lg } return null })()
  assert(fallZ2, 'found a fall in stretch 3')
  await api13.recordFall({id: 'c1', log: fallZ2})
  failReply = true
  const h3 = await api13.hangVine({id: 'c1', log: fallZ2, text: 'secret words'})
  failReply = false
  assert(h3.ok && !h3.posted && h3.vine.id === 'g_t2_fay', 'comment failed -> in-game vine')
  const gv = h3.vines.vines.find(v => v.by === 'fay')
  assert(gv && gv.text === '' && gv.score === 0, 'in-game vine never shows unmoderated text')
  // onCommentCreate fires sub-wide: a 🌿 comment on some other post never becomes a vine
  await api13.adoptVineComment({comment: {id: 't1_elsewhere', postId: 't3_other', parentId: 't3_other', body: '🌿 wrong post'}, author: {id: 't2_fay', name: 'fay'}})
  assert(!(await db13.hGet(`tvc:${d13}`, 't1_elsewhere')) && (await db13.hGet(`tvu:${d13}`, 't2_fay')) === 'g_t2_fay', 'a 🌿 comment on an unrelated post is ignored')
  await db13.set(`post:day:${d13}`, 't3_vines') // today's Course of the Day post (the dayPost lookup path)
  await api13.adoptVineComment({comment: {id: 't1_native1', postId: 't3_vines', parentId: 't3_vines', body: '🌿 secret words'}, author: {id: 't2_fay', name: 'fay'}})
  st = (await api13.vines()).vines
  assert(st.vines.find(v => v.z === 2).id === 't1_native1' && !(await db13.hGet(`tvc:${d13}`, 'g_t2_fay')), 'native 🌿 comment adopts the failed vine')
  // native path ignores: replies, non-🌿 comments, people who never fell, people who already hung one
  await api13.adoptVineComment({comment: {id: 't1_n2', postId: 't3_vines', parentId: 't1_x', body: '🌿 reply'}, author: {id: 't2_gus', name: 'gus'}})
  await api13.adoptVineComment({comment: {id: 't1_n3', postId: 't3_vines', parentId: 't3_vines', body: 'nice game'}, author: {id: 't2_fay', name: 'fay'}})
  await api13.adoptVineComment({comment: {id: 't1_n4', postId: 't3_vines', parentId: 't3_vines', body: '🌿 never fell'}, author: {id: 't2_hal', name: 'hal'}})
  await api13.adoptVineComment({comment: {id: 't1_n5', postId: 't3_vines', parentId: 't3_vines', body: '🌿 second'}, author: {id: 't2_ann', name: 'ann'}})
  for (const id of ['t1_n2', 't1_n3', 't1_n4', 't1_n5']) assert(!(await db13.hGet(`tvc:${d13}`, id)), `native comment ${id} correctly ignored`)

  // regressions from the adversarial pass: a call-out (it starts with 🌿 too) is never adopted as a vine
  me13 = {id: 't2_jon', name: 'jon'}
  await api13.recordFall({id: 'c1', log: fall})
  await api13.adoptVineComment({comment: {id: 't1_co9', postId: 't3_vines', parentId: 't3_vines', body: '🌿 **7.50s** on **Bramble Run**\n\nbeat me'}, author: {id: 't2_jon', name: 'jon'}})
  assert(!(await db13.hGet(`tvc:${d13}`, 't1_co9')), 'a call-out comment is never adopted as a vine')
  assert.strictEqual((await api13.hangVine({id: 'c1', log: fall, text: '\u3164\u2060\ufeff\u00ad'})).status, 400, 'an invisible-only tip is refused')
  { // a double tap (or two tabs) posts exactly one comment and hangs one vine
    const n0 = posted.length
    const two = await Promise.all([api13.hangVine({id: 'c1', log: fall, text: 'ask u/spez https://x.test'}), api13.hangVine({id: 'c1', log: fall, text: 'two'})])
    assert(posted.length === n0 + 1 && two.filter(r => r.ok).length === 1 && two.some(r => r.status === 409), 'a double tap posts exactly one comment')
    const body = posted[posted.length - 1].text
    assert(!/https?:/.test(body) && /u\\\/spez/.test(body), 'links dropped and u/ never pings from a vine comment')
  }
  { // a forged claim stacking two vines in one stretch is refused
    const vv = (await api13.vines()).vines.vines, a = vv[0]
    const twin = {id: 't1_twin', x: a.x + 40, y: a.y}
    await db13.hSet(`tvseen:${d13}`, {[twin.id]: `${twin.x},${twin.y}`})
    const r2 = await api13.submitRun({id: 'c1', log: c1.builderLog, tv: [a, twin]})
    assert(r2.ok && !r2.savedBy, 'a two-in-one-stretch claim falls back to the bare course')
    await db13.hDel(`tvseen:${d13}`, [twin.id])
  }

  // Dive: layer 0 carries today's vines; a vine claim is validated the same way
  me13 = {id: 't2_ivy', name: 'ivy'}
  { const v0 = (await api13.vines()).vines.vines.find(q => /^t1_/.test(q.id)); if (v0) { sc13[v0.id] = 12; await db13.del(`tvsc:${d13}`) } }
  const vNow = (await api13.vines()).vines.vines
  const dv = await api13.submitDive({legs: [c1.builderLog], tv: vNow})
  assert(dv.ok, 'Dive verifies with today\'s vines on layer 0')

  // tomorrow: yesterday's bridge is shown; yesterday's post is frozen (no new vines)
  now13 += 86_400_000
  ini = await api13.init()
  assert(ini.vines.vines.length === 0 && ini.bridge.length >= 1 && ini.bridge.some(b => b.by === 'fay'), 'next day starts empty, yesterday\'s bridge remembered')
  await api13.bindPostDay('t3_vines', d13)
  const arch = await api13.hangVine({id: 'c1', log: fall, text: 'late'})
  assert.strictEqual(arch.status, 400, 'archive post vines are frozen')
  // the archive keeps each vine's final score (▲ and ★) instead of resetting to 1 once live reads stop
  const archV = (await api13.vines()).vines.vines
  for (const v of vNow.filter(q => /^t1_/.test(q.id))) {
    const a2 = archV.find(q => q.id === v.id)
    assert(a2 && a2.score === v.score && a2.gold === v.gold, `archive keeps ${v.id} at ▲${v.score}`)
  }
  assert(vNow.some(q => /^t1_/.test(q.id) && q.score !== 1), 'archive check covers a non-default score')
  { // nothing on a past day's post moves its vines: no grabs, no Pure count, no falls
    me13 = {id: 't2_kim', name: 'kim'}
    const before = (await api13.vines()).vines
    await api13.submitRun({id: 'c1', log: c1.builderLog, tv: archV})
    await api13.recordFall({id: 'c1', log: fall, tv: archV})
    const after = (await api13.vines()).vines
    assert(after.pure === before.pure && JSON.stringify(after.zones.map(z => z.fell)) === JSON.stringify(before.zones.map(z => z.fell)) && JSON.stringify(after.vines.map(v => v.grabs)) === JSON.stringify(before.vines.map(v => v.grabs)), 'archive vines stay frozen')
  }
  console.log('PASS 13: THREAD VINES — fall-gated 1/day comment vines, top-voted per stretch, rescue-only grabs (Gold untouched), golden/withered/snapped/deleted, Pure, forged claims, native 🌿 + failure fallback, Dive, frozen archive')
}
// ---------- 14. 👑 EVERY POST HAS ONE OWNER: take it, defend it, own the sub's history ----------
{
  const db14 = makeRedis()
  let now14 = Date.UTC(2026, 11, 30, 15, 0, 0), me14 = {id: 't2_ann', name: 'ann'}
  const flairs = []
  const api14 = makeApi(db14, async () => me14, () => 'vineswingg_dev', {postId: () => 't3_own', async reply() { return 't1_o' }, async flair() { }, async scores() { return {} }, async setPostFlair(_p, text) { flairs.push(text) }}, () => now14)
  const d14 = Math.floor(now14 / 86_400_000), c1 = coursesMap.c1, C1 = VS.compile(c1), L = c1.builderLog
  const ann = {id: 't2_ann', name: 'ann'}, bob = {id: 't2_bob', name: 'bob'}, cat = {id: 't2_cat', name: 'cat'}
  // two real finishing runs slower than Gold (a release a few ticks off), slowest first
  const slow = []
  for (let k = 1; k < L.length && slow.length < 2; k += 2) for (const dd of [4, 8, 12, -4, -8]) {
    const lg = L.slice(); lg[k] += dd
    if ((k + 1 < lg.length && lg[k] >= lg[k + 1]) || lg[k] <= lg[k - 1]) continue
    const r = VS.runLog(C1, lg)
    if (r.done && r.t > c1.builderT + 0.03 && !slow.some(x => Math.abs(x.t - r.t) < 0.02)) { slow.push({lg, t: r.t}); break }
  }
  slow.sort((a, b) => b.t - a.t)
  assert(slow.length === 2, 'found two distinct slower finishing runs')
  let r = await api14.submitRun({id: 'c1', log: slow[0].lg})
  assert(r.ok && r.own && r.own.took && r.own.from === null && r.owner.by === 'ann' && r.owner.mine && r.owned.mine === 1, 'the first finisher owns the post')
  me14 = bob
  r = await api14.submitRun({id: 'c1', log: slow[0].lg})
  assert(r.own.held && r.own.by === 'ann' && r.own.defenses === 1 && r.own.gap === 0, 'a tie never takes the post: it is a defense')
  r = await api14.submitRun({id: 'c1', log: slow[0].lg})
  assert.strictEqual(r.own.defenses, 1, 'one defense per challenger per reign (no farming)')
  me14 = cat
  const f = await api14.recordFall({id: 'c1', log: [0, 76, 82, 138, 173]})
  assert(f.own && f.own.held && f.own.defenses === 2, 'falling on the owner\'s course is a defense too')
  me14 = bob
  r = await api14.submitRun({id: 'c1', log: slow[1].lg})
  assert(r.own.took && r.own.from === 'ann' && r.own.broke === 2 && r.owner.by === 'bob' && r.owner.defenses === 0, 'bob takes the post, breaking ann\'s 2-defense reign')
  me14 = ann
  r = await api14.submitRun({id: 'c1', log: slow[0].lg})
  assert(r.own.held && r.own.by === 'bob' && r.own.defenses === 1 && r.own.gap > 0 && r.owned.mine === 0, 'ann is now a challenger: her run defends bob\'s reign')
  { // the dethroned owner hears about it next time they open the post (feed card + Today), and only them, with postId/url to reclaim
    await db14.set(`post:day:${d14}`, JSON.stringify({postId: 't3_own', url: 'https://reddit.com/r/vineswingg_dev/comments/own'}))
    const iA = await api14.init(), sA = await api14.splash()
    assert(iA.lost.length === 1 && iA.lost[0].by === 'bob' && iA.lost[0].day === d14 && iA.lost[0].dateStr && iA.lost[0].postId === 't3_own' && iA.lost[0].url && sA.lost.length === 1, 'ann sees "u/bob took your post" with postId/url: ' + JSON.stringify(iA.lost))
    me14 = cat; assert.strictEqual((await api14.init()).lost.length, 0, 'cat never owned it: nothing lost'); me14 = ann
  }
  me14 = bob
  r = await api14.submitRun({id: 'c1', log: L})
  assert(r.own.kept && r.own.improved && r.owner.by === 'bob' && r.owner.defenses === 1, 'the owner going faster keeps the same reign')
  assert(flairs.some(t => /👑 u\/(ann|bob) owns it/.test(t)), 'post flair names the owner: ' + JSON.stringify(flairs))
  // the Dive records layer 0 the same way
  me14 = cat
  const dv = await api14.submitDive({legs: [slow[1].lg]})
  assert(dv.ok && dv.own && dv.own.held && dv.own.by === 'bob', 'a Dive run on today\'s course contests the post too')
  // next day: yesterday's post stays up for grabs from its own (archive) post
  now14 += 86_400_000
  await api14.bindPostDay('t3_own', d14)
  me14 = ann
  r = await api14.submitRun({id: 'c1', log: L})
  assert(r.own.held && r.own.by === 'bob', 'Gold ties bob on the archive post (no take on a tie)')
  me14 = cat
  const ini = await api14.init()
  assert(ini.owner && ini.owner.by === 'bob' && ini.owner.defenses >= 2 && ini.dive.spine[0].owner.by === 'bob', 'init + spine carry the post owner')
  me14 = bob
  assert.strictEqual((await api14.init()).owned.mine, 1, 'bob owns 1 of the sub\'s posts')
  { // two steals at the same instant (or one redditor on two devices): the faster run always ends up owning the post
    const dbR = makeRedis(), nowR = Date.UTC(2027, 0, 5, 12, 0, 0), dR = Math.floor(nowR / 86_400_000)
    const mk = n => makeApi(dbR, async () => ({id: 't2_' + n, name: n}), () => 'vineswingg_dev', {postId: () => 't3_race', async reply() { return 't1_r' }, async flair() { }, async scores() { return {} }, async setPostFlair() { }}, () => nowR)
    const idR = mk('zed').dailyIdFor(dR)
    const cR = coursesMap[idR], CR = VS.compile(cR), LR = cR.builderLog, sl = []
    for (let k = 1; k < LR.length && sl.length < 2; k += 2) for (const dd of [4, 8, 12, -4, -8]) {
      const lg = LR.slice(); lg[k] += dd
      if ((k + 1 < lg.length && lg[k] >= lg[k + 1]) || lg[k] <= lg[k - 1]) continue
      const rr = VS.runLog(CR, lg)
      if (rr.done && rr.t > cR.builderT + 0.03 && !sl.some(x => Math.abs(x.t - rr.t) < 0.02)) { sl.push({lg, t: rr.t}); break }
    }
    sl.sort((a, b) => b.t - a.t)
    const own0 = await mk('zed').submitRun({id: idR, log: LR.slice(0, 3)}) // no finish: nobody owns it yet
    assert(!own0.own, 'an unfinished run owns nothing')
    const [slowR, fastR] = await Promise.all([mk('sly').submitRun({id: idR, log: sl[0].lg}), mk('fox').submitRun({id: idR, log: sl[1].lg})])
    const fin = await mk('zed').init()
    assert(slowR.ok && fastR.ok && fin.owner && fin.owner.by === 'fox' && Math.abs(fin.owner.t - sl[1].t) < 0.002, 'concurrent steals: the faster run owns it: ' + JSON.stringify([slowR.own, fastR.own, fin.owner]))
  }
  console.log('PASS 14: 👑 POST OWNERSHIP — first finisher owns, ties defend, 1 defense per challenger per reign, falls defend, steals break reigns, Dive + archive posts contest, flair + spine + init')
}
console.log('ALL v2.0.0 SERVER LOGIC TESTS PASSED!')
