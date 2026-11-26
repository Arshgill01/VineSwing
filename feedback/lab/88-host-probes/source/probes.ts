import {redis} from '@devvit/web/server'

function describe(value: unknown): string {
  if (
    value == null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) {
    const parts = value.slice(0, 6).map(item => {
      if (
        item == null ||
        typeof item === 'string' ||
        typeof item === 'number' ||
        typeof item === 'boolean'
      ) {
        return JSON.stringify(item)
      }
      if (typeof item === 'object') return item.constructor?.name ?? 'object'
      return typeof item
    })
    return `array:${value.length}:[${parts.join(',')}]`
  }
  if (typeof value === 'object') {
    return `object:${value.constructor?.name ?? 'Object'}`
  }
  return typeof value
}

/** F1: txn.get inside multi/exec. Logs one line. Does not throw. */
export async function probeF1(): Promise<void> {
  const key = 'probe:f1:balance'
  try {
    await redis.set(key, '42')
    const txn = await redis.watch(key)
    await txn.multi()
    const got = await txn.get(key)
    const executed = await txn.exec()
    const after = await redis.get(key)
    console.log(
      `PROBE F1 get=${describe(got)} sameAsTxn=${got === txn} exec=${describe(executed)} after=${describe(after)}`,
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F1 threw ${message}`)
  }
}
