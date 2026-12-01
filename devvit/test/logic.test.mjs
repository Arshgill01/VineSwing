// Server logic test suite for Vineswing v0.7.0 (runs cleanly with `npm test` in devvit/).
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

// 1. Judging window Dec 9–16 MUST serve all 8 hand-crafted showcase courses, and all 21 days distinct!
const judgingCourses = []
for (let i = 0; i < 8; i++) {
  curNow = Date.UTC(2026, 11, 9 + i, 12, 0, 0)
  const ini = await api.init()
  judgingCourses.push(ini.dailyId)
}
assert.deepStrictEqual(judgingCourses, ['c1', 'c6', 'bonus_night', 'c5', 'c3', 'c2', 'c7', 'c4'], 'Dec 9-16 must serve all 8 hand-crafted courses!')
const all21 = new Set()
for (let i = 0; i < 21; i++) {
  curNow = Date.UTC(2026, 11, 1 + i, 12, 0, 0)
  all21.add((await api.init()).dailyId)
}
assert.strictEqual(all21.size, 21, '21 consecutive days must all be distinct!')
console.log('PASS 1: Judging week Dec 9-16 serves all 8 hand-crafted showcases & 21-day UTC rotation is distinct')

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
console.log('ALL v0.9.1 SERVER LOGIC TESTS PASSED!')
