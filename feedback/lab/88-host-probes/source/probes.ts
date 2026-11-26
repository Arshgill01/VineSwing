import {redis, settings} from '@devvit/web/server'

/** F15: read the global boolean setting saved as the string "false". */
export async function probeF15(): Promise<void> {
  try {
    await redis.del('probe:f1:balance')
    await redis.del('probe:f11:board')
    const value = await settings.get('flag')
    console.log(`PROBE F15 typeof=${typeof value} value=${JSON.stringify(value)}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F15 threw ${message}`)
  }
}
