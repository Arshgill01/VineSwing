import {redis} from '@devvit/web/server'

const key = 'probe:f69:absent'

/** F69: xx inside a transaction on a missing key. Deletes the key. */
export async function probeF69(): Promise<void> {
  try {
    const run = await redis.incrBy('probe:f69:runs', 1)
    if (run > 2) {
      await redis.del(key)
      console.log(`PROBE F69 skip run=${run}`)
      return
    }
    await redis.del(key)
    const before = await redis.get(key)
    const txn = await redis.watch(key)
    await txn.multi()
    await txn.set(key, 'second', {xx: true})
    const execResult = await txn.exec()
    const stored = await redis.get(key)
    console.log(
      `PROBE F69 run=${run} before=${JSON.stringify(before)} exec=${JSON.stringify(execResult)} stored=${JSON.stringify(stored)}`,
    )
    await redis.del(key)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F69 threw ${message.slice(0, 300)}`)
  }
}
