import {redis} from '@devvit/web/server'

/** F66: nx on an existing key, and xx on a missing key. Deletes both keys. */
export async function probeF66(): Promise<void> {
  try {
    const run = await redis.incrBy('probe:f66:runs', 1)
    if (run > 2) {
      await redis.del('probe:f66:note')
      await redis.del('probe:f66:absent')
      console.log(`PROBE F66 skip run=${run}`)
      return
    }
    await redis.del('probe:f66:note')
    await redis.del('probe:f66:absent')
    await redis.set('probe:f66:note', 'first')
    const nx = await redis.set('probe:f66:note', 'second', {nx: true})
    const nxStored = await redis.get('probe:f66:note')
    const xx = await redis.set('probe:f66:absent', 'second', {xx: true})
    const xxStored = await redis.get('probe:f66:absent')
    console.log(
      `PROBE F66 run=${run} nx=${JSON.stringify(nx)} nxStored=${JSON.stringify(nxStored)} xx=${JSON.stringify(xx)} xxStored=${JSON.stringify(xxStored)}`,
    )
    await redis.del('probe:f66:note')
    await redis.del('probe:f66:absent')
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F66 threw ${message.slice(0, 300)}`)
  }
}
