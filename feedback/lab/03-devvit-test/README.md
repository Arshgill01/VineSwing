# 03 — `@devvit/test` install and the guide's first samples

## Hypothesis

July's `@devvit/test` findings were a silent native Redis build, high audit findings through `redis-memory-server`, and no way to put a post id on a real web route. 0.15.6's manifest depends on `ioredis-mock` instead. Either the install is now ordinary and the post-id gap is closed, or the samples on the current testing guide still do not run.

## Steps

1. `npm install @devvit/test@0.15.6` alone in a clean directory (`/tmp/dt-b`).
2. Note the vitest peer. `@devvit/test` declares `peerDependencies.vitest = "*"`. Its own devDependency is `vitest@4.1.0`.
3. Install this lab with `vitest@5.1.2` (the version the peer resolves to today) plus `@devvit/web@0.15.6` and `hono@4.13.17`.
4. Run [`post-context.test.js`](post-context.test.js) twice with `vitest run`. The file calls a Hono route that returns `context.postId` from `@devvit/web/server`, then sets the headers fixture `devvit-post` and calls the route again. It also follows the guide's `{ redis }` fixture and calls `txn.get` before `multi()` on the real `@devvit/redis` client backed by the harness plugin.

## Expected

The guide's first test can `redis.set` / `redis.get`. `txn.get` before `multi()` returns `"42"` after `redis.set('bal', '42')`. Setting a post header, or a config field, makes `context.postId` equal `t3_breaklab`. Install does not download Redis and does not add a high advisory.

## Actual

Install of `@devvit/test@0.15.6` added 153 packages, audited **0 vulnerabilities**, and pulled `ioredis-mock@8.13.1`. No `redis-memory-server` and no Redis source download. The July native-build and test-package audit findings are fixed on this npm. The unversioned peer resolved to `vitest@5.1.2`, which installs. `vitest@4.1.0` and `vitest@4.1.10` each crash npm 10.9.9 with `Cannot read properties of null (reading 'edgesOut')` in clean directories (4.1.10 crashed twice). The current testing guide does not pin that version, so this crash is recorded as an npm/vitest resolver failure, not a Devvit runtime defect.

Both vitest runs passed the same five checks:

- The guide's `{ redis }` fixture is `undefined`. The mock exists at `mocks.redis` (`RedisMock`). `await redis.set(...)` as written in the guide throws before it stores anything.
- A Hono `GET /who` sees `userId: "t2_breaklab"` and `username: "breaklab"` from `createDevvitTest`, and `postId: null`.
- Assigning `headers['devvit-post'] = 't3_breaklab'` inside the test leaves the second response at `postId: null`. `Context()` in `@devvit/server` copies headers into metadata before the test body runs. `DevvitTestConfig` still has no `postId`, `commentId`, or `loid`.
- `redis.set` / `redis.get` through the imported `@devvit/redis` client returns `"42"`.
- `redis.watch` then `txn.get` rejects with `Transaction <id> must call multi() before executing commands`. The harness plugin throws that in `_queueOrRun` when `multiStarted` is false. The production `TxClient.get` does the opposite: it calls the plugin and returns the client (lab 01). Neither one returns the stored string. The documented read-check-write sample cannot be executed here, and it would not observe the value in production either.

`Context` already reads `Header.Post` when the header is present at construction (`server-context.js`). The missing piece is setting that header from `createDevvitTest` before `Context(headers)`.

## Evidence

- [evidence/results.txt](evidence/results.txt)
- Test source: [post-context.test.js](post-context.test.js)

## Ownership

Devvit owns the test config, the fixture list, the guide sample, and the transaction client/mock disagreement. npm owns the vitest 4 peer-resolution crash.
