import {context, reddit, redis} from '@devvit/web/server'

/** F58: three host reads. The flair template is deleted in this run. */
export async function probeF58(): Promise<void> {
  const run = await redis.incrBy('probe:f58:runs', 1)
  if (run > 1) {
    console.log(`PROBE F58 skip run=${run}`)
    return
  }
  const sub = context.subredditName || 'breaklab_probe_dev'
  try {
    const conv = await reddit.modMail.getConversations({limit: 101, subreddits: [sub]})
    const count = conv.conversations ? Object.keys(conv.conversations).length : -1
    console.log(`PROBE F58 conversations=ok count=${count}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F58 conversations=threw ${message.slice(0, 300)}`)
  }
  try {
    const posts = await reddit.getHotPosts({subredditName: sub, pageSize: 101}).get(1)
    console.log(`PROBE F58 hot=ok count=${posts.length}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F58 hot=threw ${message.slice(0, 300)}`)
  }
  let flairId = ''
  try {
    const flair = await reddit.createPostFlairTemplate({
      subredditName: sub,
      text: 'probe',
      backgroundColor: 'nope',
    })
    flairId = flair.id
    console.log(`PROBE F58 flair=ok id=${flair.id} color=${flair.backgroundColor}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F58 flair=threw ${message.slice(0, 300)}`)
  } finally {
    if (flairId) {
      try {
        await reddit.deleteFlairTemplate(sub, flairId)
        console.log(`PROBE F58 flair-deleted=${flairId}`)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.log(`PROBE F58 flair-delete-failed ${flairId} ${message.slice(0, 200)}`)
      }
    }
  }
}
