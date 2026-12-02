// Builds the Devvit app from the Vineswing prototype (../prototypes/vineswing):
//   public/  splash.html (feed card), game.html (expanded), js/*, audio/*, fonts/*, host.js
//   src/server/courses.json  every course the server can verify runs on
//   dist/server/index.cjs    the server bundle
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {build} from 'esbuild'

const HERE = path.dirname(new URL(import.meta.url).pathname)
const G = path.join(HERE, '..', 'prototypes', 'vineswing')
const PUB = path.join(HERE, 'public')
fs.rmSync(PUB, {recursive: true, force: true})
for (const d of ['js', 'audio', 'fonts']) fs.mkdirSync(path.join(PUB, d), {recursive: true})

const GAME = ['sim.js', 'social.js', 'kinds.js', 'data.js', 'render.js', 'backend.js', 'app.js', 'play.js', 'editor.js']
const INLINE = ['sim.js', 'social.js', 'kinds.js', 'data-splash.js', 'render.js', 'backend.js', 'app.js']
for (const f of GAME) fs.copyFileSync(path.join(G, f), path.join(PUB, 'js', f))
fs.copyFileSync(path.join(HERE, 'src/client/boot.js'), path.join(PUB, 'boot.js'))
fs.copyFileSync(path.join(HERE, 'src/client/fonts/nunito-latin.woff2'), path.join(PUB, 'fonts/nunito-latin.woff2'))

// Lightweight splash dataset: strips ~848KB of offline simulated players/falls so the feed card loads fast!
const rawDataCtx = {window: {}}; vm.runInNewContext(fs.readFileSync(path.join(G, 'data.js'), 'utf8'), rawDataCtx)
const splashCourses = rawDataCtx.window.VS_DATA.courses.map(c => ({
  id: c.id, title: c.title, kind: c.kind, by: c.by, sky: c.sky, len: c.len,
  fork: c.fork, items: c.items, hand: c.hand, relay: c.relay, builderT: c.builderT, builderPlan: c.builderPlan, builderLog: c.builderLog,
}))
fs.writeFileSync(path.join(PUB, 'js/data-splash.js'), `window.VS_DATA = ${JSON.stringify({today: rawDataCtx.window.VS_DATA.today, courses: splashCourses})};\n`)

// audio: the files themselves (fetched on the first tap), not base64
const M = JSON.parse(fs.readFileSync(path.join(G, 'audio/manifest.json'), 'utf8'))
for (const m of Object.values(M)) if (m && m.file) fs.copyFileSync(path.join(G, 'audio', m.file), path.join(PUB, 'audio', m.file))
fs.writeFileSync(path.join(PUB, 'audio/manifest.json'), JSON.stringify(M))

// pages: the prototype's page with a local font and external scripts (Reddit's web view allows no outside requests)
const src = fs.readFileSync(path.join(G, 'index.src.html'), 'utf8')
const font = `<style>@font-face { font-family:"Nunito"; font-style:normal; font-weight:200 1000; font-display:swap; src:url(fonts/nunito-latin.woff2) format("woff2"); }</style>`
const page = (files, inline) => {
  let h = src.replace(/<link rel="preconnect"[^\n]*\n/, '').replace(/<link href="https:\/\/fonts.googleapis.com[^\n]*\n/, font + '\n')
  if (!h.includes(font)) throw Error('font swap failed')
  const cfg = `<script src="${inline ? 'cfg-inline.js' : 'cfg-game.js'}"></script>`
  h = h.replace('<!--SCRIPTS-->', `${cfg}\n<script src="boot.js"></script>\n<script type="module" src="host.js"></script>`)
  if (!h.includes('boot.js')) throw Error('scripts swap failed')
  return h
}
fs.writeFileSync(path.join(PUB, 'cfg-game.js'), `window.VS_REDDIT = true; window.VS_FILES = ${JSON.stringify(GAME.map(f => 'js/' + f))};\n`)
fs.writeFileSync(path.join(PUB, 'cfg-inline.js'), `window.VS_REDDIT = true; window.VS_INLINE = true; window.VS_FILES = ${JSON.stringify(INLINE.map(f => 'js/' + f))};\n`)
fs.writeFileSync(path.join(PUB, 'game.html'), page(GAME, false))
fs.writeFileSync(path.join(PUB, 'splash.html'), page(INLINE, true))

// the courses the server verifies against
const ctx = {window: {}}; vm.runInNewContext(fs.readFileSync(path.join(G, 'data.js'), 'utf8'), ctx)
const courses = {}
for (const c of ctx.window.VS_DATA.courses) courses[c.id] = {id: c.id, title: c.title, len: c.len, items: c.items, relay: c.relay, fork: c.fork, bonus: c.bonus, builderT: c.builderT, builderLog: c.builderLog, by: c.by}
fs.writeFileSync(path.join(HERE, 'src/server/courses.json'), JSON.stringify(courses))

await build({entryPoints: [path.join(HERE, 'src/client/host.ts')], bundle: true, format: 'esm', target: 'es2020', platform: 'browser', outfile: path.join(PUB, 'host.js'), minify: true, logLevel: 'warning'})
// the game logic on its own, for the local test server (fake Redis)
await build({entryPoints: [path.join(HERE, 'src/server/logic.ts')], bundle: true, format: 'cjs', target: 'node22', platform: 'node', outfile: path.join(HERE, 'dist/logic.cjs'), logLevel: 'warning'})
await build({entryPoints: [path.join(HERE, 'src/server/index.ts')], bundle: true, format: 'cjs', target: 'node22', platform: 'node', outfile: path.join(HERE, 'dist/server/index.cjs'), minify: true, logLevel: 'warning'})
const size = d => fs.readdirSync(d, {recursive: true}).reduce((a, f) => { const p = path.join(d, f); return a + (fs.statSync(p).isFile() ? fs.statSync(p).size : 0) }, 0)
console.log('courses', Object.keys(courses).length, '· public', (size(PUB) / 1024 / 1024).toFixed(2), 'MB · server', (fs.statSync(path.join(HERE, 'dist/server/index.cjs')).size / 1024).toFixed(0), 'KB')
