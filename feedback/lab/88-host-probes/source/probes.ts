import {cache, redis} from '@devvit/web/server'

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/** F10 past expiration, then F18 cache ttl of 1 second. Deletes the redis key. */
export async function probeF10(): Promise<void> {
  const run = await redis.incrBy('probe:f10:runs', 1)
  if (run > 2) {
    await redis.del('probe:f10:past')
    console.log(`PROBE F10 skip run=${run}`)
    return
  }
  const key = 'probe:f10:past'
  try {
    await redis.set(key, 'v', {expiration: new Date(Date.now() - 10_000)})
    const now = await redis.get(key)
    const when = await redis.expireTime(key)
    const delta = typeof when === 'number' ? when - Math.floor(Date.now() / 1000) : 'na'
    await sleep(2000)
    const later = await redis.get(key)
    console.log(
      `PROBE F10 run=${run} now=${JSON.stringify(now)} expireDelta=${delta} later=${JSON.stringify(later)}`,
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F10 threw ${message.slice(0, 200)}`)
  }
  let loads = 0
  try {
    const first = await cache(async () => {
      loads += 1
      return 'one'
    }, {key: `probe:f18:${run}`, ttl: 1})
    await sleep(2000)
    const second = await cache(async () => {
      loads += 1
      return 'two'
    }, {key: `probe:f18:${run}`, ttl: 1})
    console.log(`PROBE F18 run=${run} first=${first} second=${second} loads=${loads}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F18 threw ${message.slice(0, 200)}`)
  }
  await redis.del(key)
}
