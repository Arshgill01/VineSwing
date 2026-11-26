import {reddit, redis} from '@devvit/web/server'

function flags(post: {spam: boolean; approved: boolean; removed: boolean}): string {
  return `spam=${post.spam} approved=${post.approved} removed=${post.removed}`
}

/** F64: one post, remove as spam, approve, compare the same object with a fresh read, then delete. */
export async function probeF64(): Promise<void> {
  const run = await redis.incrBy('probe:f64:runs', 1)
  if (run > 1) {
    console.log(`PROBE F64 skip run=${run}`)
    return
  }
  let postId = ''
  try {
    const post = await reddit.submitCustomPost({title: 'breaklab probe f64'})
    postId = post.id
    await post.remove(true)
    const afterRemove = flags(post)
    await post.approve()
    const same = flags(post)
    const fresh = await reddit.getPostById(postId)
    console.log(`PROBE F64 post=${postId} afterRemove=${afterRemove} same=${same} fresh=${flags(fresh)}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F64 threw ${message.slice(0, 300)}`)
  } finally {
    if (postId) {
      try {
        const post = await reddit.getPostById(postId)
        await post.delete()
        console.log(`PROBE F64 deleted=${postId}`)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.log(`PROBE F64 delete-failed ${postId} ${message.slice(0, 200)}`)
      }
    }
  }
}
