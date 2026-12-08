// Builds the Devvit app from the Vineswing prototype (../prototypes/vineswing):
//   public/  splash.html (feed card), game.html (expanded), js/*, audio/*, fonts/*, host.js
//   src/server/courses.json  every course the server can verify runs on
//   dist/server/index.cjs    the server bundle
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {build, transform} from 'esbuild'

const HERE = path.dirname(new URL(import.meta.url).pathname)
const G = path.join(HERE, '..', 'prototypes', 'vineswing')
const PUB = path.join(HERE, 'public')
fs.rmSync(PUB, {recursive: true, force: true})
for (const d of ['js', 'audio', 'fonts']) fs.mkdirSync(path.join(PUB, d), {recursive: true})

// Lightweight Reddit dataset: strips ~780KB of offline-only simulated players/falls & redundant builderPlan,
// and packs items into flat integer arrays + delta-encoded builderLogs (~60% smaller raw; hydrates exact VS_DATA in <0.3ms!)
const rawDataCtx = {window: {}}; vm.runInNewContext(fs.readFileSync(path.join(G, 'data.js'), 'utf8'), rawDataCtx)
const ITEM_T = ['peg', 'mush', 'pillar', 'acorn', 'hang', 'ball', 'leaf', 'bob', 'twig', 'knot']
const packedCourses = rawDataCtx.window.VS_DATA.courses.map(c => {
  const flatItems = []
  for (const it of c.items) {
    const ti = ITEM_T.indexOf(it.t)
    if (ti < 0) throw Error('unknown item type: ' + it.t)
    flatItems.push(ti, it.x)
    if (ti !== 1) flatItems.push(it.y) // mush always has y=720 (FLOOR)
    if (ti === 7) flatItems.push(it.a || 70) // bob amplitude
  }
  let dLog = null
  if (Array.isArray(c.builderLog)) {
    dLog = []
    let prev = 0
    for (const v of c.builderLog) { dLog.push(v - prev); prev = v }
  }
  const ex = {}
  if (c.fork) ex.fork = c.fork
  if (c.hand) ex.hand = c.hand
  if (c.relay) ex.relay = c.relay
  if (c.bonus) ex.bonus = c.bonus
  if (c.likeP != null) ex.likeP = c.likeP
  if (!dLog && c.builderPlan) ex.builderPlan = c.builderPlan
  const row = [c.id, c.title, c.kind || '', c.by, c.sky || 'day', c.len, flatItems, c.builderT, dLog]
  if (Object.keys(ex).length) row.push(ex)
  return row
})
const redditDataSrc = `(function(){var T=${JSON.stringify(ITEM_T)},P=${JSON.stringify(packedCourses)};window.VS_DATA={today:${JSON.stringify(rawDataCtx.window.VS_DATA.today)},courses:P.map(function(r){var f=r[6],it=[],i=0;while(i<f.length){var ti=f[i++],x=f[i++],o={t:T[ti],x:x,y:ti===1?720:f[i++]};if(ti===7)o.a=f[i++];it.push(o)}var dl=r[8],lg=null;if(dl){lg=[];var p=0;for(var j=0;j<dl.length;j++){p+=dl[j];lg.push(p)}}var c={id:r[0],title:r[1],kind:r[2]||undefined,by:r[3],sky:r[4],len:r[5],items:it,builderT:r[7],builderLog:lg};if(r[9])Object.assign(c,r[9]);return c})}})();\n`

const readG = f => fs.readFileSync(path.join(G, f), 'utf8')
const minJs = async src => (await transform(src, {loader: 'js', minify: true, target: 'es2020'})).code
const minCss = async css => (await transform(css, {loader: 'css', minify: true})).code

// Shared preloaded engine bundle (cached across splash.html -> game.html transition!)
const engineSrc = [
  readG('sim.js'), readG('social.js'), readG('kinds.js'), redditDataSrc, readG('render.js'),
  'window.__vsEngineDone=true;if(window.__vsEngineReady)window.__vsEngineReady();',
].join(';\n')
// Ultra-lean inline feed card (~3 KB vs 80 KB full app shell); shares cached engine.min.js + app.min.css with game.html!
const splashAppSrc = fs.readFileSync(path.join(HERE, 'src/client/splash.js'), 'utf8')
// Course builder (editor.js) is lazy-loaded on demand when Build/Edit/Remix/Extend is tapped — trims ~35KB off cold game.html load!
const gameAppSrc = [readG('backend.js'), readG('app.js'), readG('play.js')].join(';\n')
const editorSrc = readG('editor.js')
const bootSrc = fs.readFileSync(path.join(HERE, 'src/client/boot.js'), 'utf8')

fs.writeFileSync(path.join(PUB, 'js/engine.min.js'), await minJs(engineSrc))
fs.writeFileSync(path.join(PUB, 'js/splash-app.min.js'), await minJs(splashAppSrc))
fs.writeFileSync(path.join(PUB, 'js/game-app.min.js'), await minJs(gameAppSrc))
fs.writeFileSync(path.join(PUB, 'js/editor.min.js'), await minJs(editorSrc))
// Merge cfg + boot into a single CSP-safe script per page (eliminates 1 synchronous render-blocking HTTP request on cold boot!)
const cfgGame = 'window.VS_REDDIT=true;window.VS_FILES=["js/game-app.min.js"];window.VS_EDITOR_URL="js/editor.min.js";\n'
const cfgInline = 'window.VS_REDDIT=true;window.VS_INLINE=true;window.VS_FILES=["js/splash-app.min.js"];\n'
fs.writeFileSync(path.join(PUB, 'boot-game.js'), await minJs(cfgGame + bootSrc))
fs.writeFileSync(path.join(PUB, 'boot-inline.js'), await minJs(cfgInline + bootSrc))
fs.copyFileSync(path.join(HERE, 'src/client/fonts/nunito-latin.woff2'), path.join(PUB, 'fonts/nunito-latin.woff2'))
fs.copyFileSync(path.join(HERE, 'src/client/fonts/fraunces-latin.woff2'), path.join(PUB, 'fonts/fraunces-latin.woff2'))
fs.copyFileSync(path.join(HERE, 'src/client/fonts/fraunces-italic-latin.woff2'), path.join(PUB, 'fonts/fraunces-italic-latin.woff2'))

// audio: the files themselves (deferred past first paint / unlocked on tap), not base64
const M = JSON.parse(fs.readFileSync(path.join(G, 'audio/manifest.json'), 'utf8'))
for (const m of Object.values(M)) if (m && m.file) fs.copyFileSync(path.join(G, 'audio', m.file), path.join(PUB, 'audio', m.file))
fs.writeFileSync(path.join(PUB, 'audio/manifest.json'), JSON.stringify(M))

// pages: shared browser-cached minified CSS (0 B on warm splash -> game transition!), local fonts, parallel preload, zero external requests
const rawSrc = fs.readFileSync(path.join(G, 'index.src.html'), 'utf8')
const styleMatch = rawSrc.match(/<style>([\s\S]*?)<\/style>/)
const appCss = styleMatch ? (await minCss(styleMatch[1])).trim() : ''
fs.writeFileSync(path.join(PUB, 'app.min.css'), appCss)
const src = styleMatch ? rawSrc.replace(styleMatch[0], '<link rel="stylesheet" href="app.min.css">') : rawSrc
// Cold splash omits Fraunces italic @font-face (0 bytes fetched on feed impressions; prefetched on Play hover for game.html)
const fontBase = `@font-face{font-family:"Nunito";font-style:normal;font-weight:200 1000;font-display:swap;src:url(fonts/nunito-latin.woff2) format("woff2")}@font-face{font-family:"Fraunces";font-style:normal;font-weight:600;font-display:swap;src:url(fonts/fraunces-latin.woff2) format("woff2")}`
const fontItal = `@font-face{font-family:"Fraunces";font-style:italic;font-weight:400 700;font-display:swap;src:url(fonts/fraunces-italic-latin.woff2) format("woff2")}`
const page = inline => {
  const appFile = inline ? 'js/splash-app.min.js' : 'js/game-app.min.js'
  const fontCss = `<style>${inline ? fontBase : fontBase + fontItal}</style>`
  const extraPre = inline ? '' : '\n<link rel="preload" href="fonts/fraunces-italic-latin.woff2" as="font" type="font/woff2" crossorigin>'
  const preloads = `<link rel="preload" href="app.min.css" as="style">\n<link rel="preload" href="fonts/nunito-latin.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>${extraPre}\n<link rel="preload" href="js/engine.min.js" as="script">\n<link rel="preload" href="${appFile}" as="script">\n${fontCss}`
  let h = src.replace('<!--FONTS-->', preloads)
  if (!h.includes(fontCss)) throw Error('font swap failed')
  const bootFile = inline ? 'boot-inline.js' : 'boot-game.js'
  h = h.replace('<!--SCRIPTS-->', `<script src="${bootFile}"></script>\n<script src="js/engine.min.js" defer></script>\n<script type="module" src="host.js"></script>`)
  if (!h.includes(bootFile)) throw Error('scripts swap failed')
  return h
}
fs.writeFileSync(path.join(PUB, 'game.html'), page(false))
fs.writeFileSync(path.join(PUB, 'splash.html'), page(true))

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
