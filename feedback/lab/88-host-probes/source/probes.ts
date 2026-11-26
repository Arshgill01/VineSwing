import {redis} from '@devvit/web/server'

async function one(url: string): Promise<string> {
  try {
    const response = await fetch(url)
    return `status=${response.status} url=${response.url}`
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return `threw ${message.slice(0, 200)}`
  }
}

/** F16: fetch a host that is not on permissions.http, and an http URL. */
export async function probeF16(): Promise<void> {
  try {
    const run = await redis.incrBy('probe:f16b:runs', 1)
    if (run > 2) {
      console.log(`PROBE F16 skip run=${run}`)
      return
    }
    const unlisted = await one('https://not-on-the-list.example/x')
    console.log(`PROBE F16 run=${run} unlisted=${unlisted}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F16 threw ${message}`)
  }
}
