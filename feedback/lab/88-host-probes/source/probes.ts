import {reddit, redis} from '@devvit/web/server'

function body(bytes: number): {b: string} {
  const fixed = '{"b":""}'.length
  return {b: 'a'.repeat(Math.max(0, bytes - fixed))}
}

/** F17: one custom post, setPostData at 2048 and 2049 bytes, then delete it. */
export async function probeF17(): Promise<void> {
  const run = await redis.incrBy('probe:f17b:runs', 1)
  if (run > 1) {
    console.log(`PROBE F17 skip run=${run}`)
    return
  }
  let postId = ''
  try {
    const post = await reddit.submitCustomPost({title: 'breaklab probe f17'})
    postId = post.id
    const small = body(2048)
    const large = body(2049)
    const smallLen = Buffer.byteLength(JSON.stringify(small))
    const largeLen = Buffer.byteLength(JSON.stringify(large))
    let smallResult = 'ok'
    let largeResult = 'ok'
    try {
      await post.setPostData(small)
      const stored = await post.getPostData()
      smallResult = `stored=${stored ? Buffer.byteLength(JSON.stringify(stored)) : 'missing'}`
    } catch (error) {
      smallResult = `threw ${(error instanceof Error ? error.message : String(error)).slice(0, 400)}`
    }
    try {
      await post.setPostData(large)
      const stored = await post.getPostData()
      largeResult = `stored=${stored ? Buffer.byteLength(JSON.stringify(stored)) : 'missing'}`
    } catch (error) {
      largeResult = `threw ${(error instanceof Error ? error.message : String(error)).slice(0, 400)}`
    }
    console.log(`PROBE F17 post=${postId} small=${smallLen}:${smallResult} large=${largeLen}:${largeResult}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(`PROBE F17 threw ${message.slice(0, 200)}`)
  } finally {
    if (postId) {
      try {
        const post = await reddit.getPostById(postId)
        await post.delete()
        console.log(`PROBE F17 deleted=${postId}`)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.log(`PROBE F17 delete-failed ${postId} ${message.slice(0, 160)}`)
      }
    }
  }
}
