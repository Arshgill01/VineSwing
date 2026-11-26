import {redis} from '@devvit/web/server'

/** F63: hIncrBy and incrBy of 1.5. Deletes both keys after the log line. */
export async function probeF63(): Promise<void> {
  const hash = 'probe:f63:hash'
  const counter = 'probe:f63:counter'
  try {
    const run = await redis.incrBy('probe:f63:runs', 1)
    if (run > 2) {
      await redis.del(hash)
      await redis.del(counter)
      console.log(`PROBE F63 skip run=${run}`)
      return
    }
    await redis.del(hash)
    await redis.del(counter)
    const h = await redis.hIncrBy(hash, 'n', 1.5)
    const hStored = await redis.hGet(hash, 'n')
    const n = await redis.incrBy(counter, 1.5)
    const nStored = await redis.get(counter)
    console.log(
      `PROBE F63 run=${run} hIncrBy=${h} hGet=${JSON.stringify(hStored)} incrBy=${n} get=${JSON.stringify(nStored)}`,
    )
    await redis.del(hash)
    await redis.del(counter)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F63 threw ${message.slice(0, 300)}`)
    await redis.del(hash).catch(() => undefined)
    await redis.del(counter).catch(() => undefined)
  }
}
