// Vineswing server on Devvit Web: routes requests to the game logic (logic.ts) backed by Devvit Redis.
import {once} from 'node:events'
import type {IncomingMessage, ServerResponse} from 'node:http'
import {context, reddit, redis} from '@devvit/web/server'
import {type Db, makeApi, type User} from './logic.ts'

type Json = any

async function whoami(): Promise<User | null> {
  const id = context.userId
  if (!id) return null
  const name = await reddit.getCurrentUsername()
  return name ? {id, name} : null
}

// the only things the server does on Reddit for a player, and only when they tap for it
const acts = {
  async comment(text: string): Promise<string | null> {
    const id = context.postId
    if (!id) return null
    const c = await reddit.submitComment({id, text, runAs: 'USER'})
    return c.id
  },
  async flair(username: string, text: string): Promise<void> {
    const subredditName = context.subredditName
    if (!subredditName) return
    await reddit.setUserFlair({subredditName, username, text, backgroundColor: '#3f8a42', textColor: 'light'})
  },
}

const api = makeApi(redis as unknown as Db, whoami, () => context.subredditName || null, acts)

export async function onReq(req: IncomingMessage, rsp: ServerResponse): Promise<void> {
  try {
    const url = (req.url || '').split('?')[0]
    const out = await route(url, req)
    write(rsp, out.status || 200, out)
  } catch (err) {
    console.error(`server error; ${err instanceof Error ? err.stack : err}`)
    write(rsp, 500, {error: 'server error', status: 500})
  }
}

async function route(url: string, req: IncomingMessage): Promise<Json> {
  switch (url) {
    case '/api/init': return api.init()
    case '/api/save': return api.saveGame(await body(req))
    case '/api/run': return api.submitRun(await body(req))
    case '/api/course': return api.postCourse(await body(req))
    case '/api/sign': return api.addSign(await body(req))
    case '/api/vote': return api.voteSign(await body(req))
    case '/api/challenge': return api.postChallenge(await body(req))
    case '/api/answer': return api.answerChallenge(await body(req))
    case '/api/result': return api.postResult(await body(req))
    case '/api/fall': return api.recordFall(await body(req))
    case '/api/segvote': return api.voteSeg(await body(req))
    case '/internal/on/app/install': return onInstall()
    case '/internal/menu/new-post': return menuNewPost()
    default: return {error: 'not found', status: 404}
  }
}

const TITLE = 'Vineswing: hold to swing, let go to fly. Beat the Course of the Day'
const FALLBACK = {text: 'Vineswing is a swinging game. Open this post in the Reddit app or on new Reddit to play.'}

// one playtest post when the app is installed; mods can make another from the subreddit menu
async function onInstall(): Promise<Json> {
  if (!(await redis.get('post:created'))) {
    const post = await reddit.submitCustomPost({title: TITLE, textFallback: FALLBACK})
    await redis.set('post:created', post.id)
  }
  return {}
}

async function menuNewPost(): Promise<Json> {
  const post = await reddit.submitCustomPost({title: TITLE, textFallback: FALLBACK})
  return {showToast: {text: 'Vineswing post created', appearance: 'success'}, navigateTo: post.url}
}

async function body(req: IncomingMessage): Promise<Json> {
  const chunks: Uint8Array[] = []
  req.on('data', c => chunks.push(c))
  await once(req, 'end')
  const s = `${Buffer.concat(chunks)}`
  if (s.length > 2_000_000) throw Error('body too big')
  return s ? JSON.parse(s) : {}
}

function write(rsp: ServerResponse, status: number, json: Json): void {
  const s = JSON.stringify(json)
  rsp.writeHead(status, {'Content-Length': Buffer.byteLength(s), 'Content-Type': 'application/json'})
  rsp.end(s)
}
