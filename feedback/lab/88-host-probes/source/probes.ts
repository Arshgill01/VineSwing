import {realtime, redis} from '@devvit/web/server'

/** F12: server realtime.send on a hyphenated channel. Does not open a client. */
export async function probeF12(): Promise<void> {
  try {
    const run = await redis.incrBy('probe:f12:runs', 1)
    if (run > 2) {
      console.log(`PROBE F12 skip run=${run}`)
      return
    }
    await realtime.send('my-channel', {ok: true})
    console.log(`PROBE F12 run=${run} send=ok`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F12 threw ${message.slice(0, 200)}`)
  }
}
