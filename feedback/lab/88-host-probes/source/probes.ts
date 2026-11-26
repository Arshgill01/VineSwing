import {redis} from '@devvit/web/server'

/** F11: score zRange of 1005 members with no limit. Runs twice, then deletes the key. */
export async function probeF11(): Promise<void> {
  const key = 'probe:f11:board'
  try {
    await redis.del('probe:f1:balance')
    const run = await redis.incrBy('probe:f11:runs', 1)
    if (run > 2) {
      await redis.del(key)
      console.log(`PROBE F11 skip run=${run}`)
      return
    }
    await redis.del(key)
    const members = Array.from({length: 1005}, (_, index) => ({
      member: `m${index}`,
      score: index,
    }))
    const added = await redis.zAdd(key, ...members)
    const card = await redis.zCard(key)
    const range = await redis.zRange(key, '-inf', '+inf', {by: 'score'})
    const count = Array.isArray(range) ? range.length : -1
    console.log(`PROBE F11 run=${run} added=${added} card=${card} range=${count}`)
    if (run === 2) await redis.del(key)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F11 threw ${message}`)
  }
}
