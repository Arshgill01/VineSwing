# Findings

Ranked by (impact on a broad class of apps) × (strength of evidence). Re-checked on Devvit 0.15.6, Linux, Node v22.23.5, 2026-11-25. July 2026 Fallstack notes are leads, not results.

Evidence boundary: this VM has no logged-in Reddit browser session. Nothing below depends on an in-Reddit iframe.

## Rank

| Rank | ID | One line | Severity | Status |
| --- | --- | --- | --- | --- |
| 1 | F1 | Transaction reads discard the value the guide tells you to parse | High | Confirmed |
| 2 | F8 | Testing guide's first Redis sample throws; `txn.get` before `multi()` throws too | High | Confirmed |
| 3 | F7 | `@devvit/test` still cannot set `context.postId` on a real route | High | Confirmed |
| 4 | F6 | Every current starter audits high through `@devvit/cli` | High | Confirmed |
| 5 | F12 | Realtime client rejects the documented channel names and steals suffix channels | High | Confirmed |
| 6 | F11 | Score `zRange` without a limit returns 1000 members and drops the rest | High | Confirmed |
| 7 | F15 | A global boolean stored as the string `"false"` is read back as `true` | High | Confirmed (client). Host payload not captured |
| 8 | F16 | HTTP allowlist rules are not what the schema or the fetch clients enforce | High | Confirmed (client and schema). Host review not measured |
| 9 | F2 | New-app quickstart, READMEs, engines, and scripts disagree | High | Confirmed |
| 10 | F14 | Settings page's secret examples are rejected, and the error does not say why | High | Confirmed |
| 11 | F3 | Redis guide menu example fails the current schema | Moderate | Confirmed |
| 12 | F13 | Menu-actions page's first sample omits the required `label` | Moderate | Confirmed |
| 13 | F30 | View-modes sample entries are missing when the built HTML the page draws exists | Moderate | Confirmed (CLI). Upload skips the check |
| 14 | F31 | Omitting `post.dir` checks `public` while the Vite plugin writes `dist/client` | Moderate | Confirmed (schema and CLI). No upload |
| 15 | F32 | Vite server sample points at `index.ts` while the build output is `index.cjs` | Moderate | Confirmed (schema and CLI). No upload |
| 16 | F29 | The forms page's first `showForm` sample throws `fields is not iterable` | Moderate | Confirmed (client). Host not observed |
| 17 | F33 | `submitComment` forwards both bodies, and neither body still reaches the plugin | Moderate | Confirmed (client). No comment submitted |
| 18 | F35 | `submitPost` sends both bodies, and a post with neither body still reaches the plugin | Moderate | Confirmed (client). No post submitted |
| 19 | F39 | `Post.edit` and `Comment.edit` send both bodies, and an edit with neither body still reaches the plugin | Moderate | Confirmed (client). No post or comment edited |
| 20 | F38 | User listing methods drop `sort` and `timeframe` | Moderate | Confirmed (client). No posts fetched |
| 21 | F34 | The `submitPost` sample calls `.build()`, and that string is not a richtext value | Moderate | Confirmed (types). No post submitted |
| 22 | F36 | The `getTopPosts` comment and example describe controversial posts | Moderate | Confirmed (docs). No posts fetched |
| 23 | F37 | Hot and rising examples pass `timeframe`, and those types do not have it | Moderate | Confirmed (types). No posts fetched |
| 24 | F20 | Payments sample is not JSON, and the product schema accepts products the page forbids | Moderate | Confirmed (schema). Host review not measured |
| 25 | F4 | Same Redis page says both 30 and 20 concurrent transactions | Moderate | Confirmed (docs). Runtime cap not measured |
| 26 | F5 | Live changelog stops at 0.15.4; registry latest is 0.15.6 | Moderate | Confirmed |
| 27 | F17 | Post data of 2049 bytes is stored, with no 2KB check in the client | Moderate | Confirmed (client and harness). Host not measured |
| 28 | F21 | A 40,001-character text fallback is forwarded with no cap check | Moderate | Confirmed (client). Host not measured |
| 29 | F40 | `getHotPosts` and `getComments` forward `pageSize` 101 as `limit` | Moderate | Confirmed (client). No posts or comments fetched |
| 30 | F41 | `getComments` sends `pageSize` as the per-subtree limit and omits `truncate` | Moderate | Confirmed (client). No comments fetched |
| 31 | F44 | A subreddit ban forwards duration 0 and 1000, and a 101-character reason | Moderate | Confirmed (client). No user banned |
| 32 | F45 | A subreddit ban forwards a 301-character note | Moderate | Confirmed (client). No user banned |
| 33 | F46 | A user flair template forwards text of 65 characters | Moderate | Confirmed (client). No template created |
| 34 | F47 | A user flair template forwards `maxEmojis` 0 and 11 | Moderate | Confirmed (client). No template created |
| 35 | F48 | A user flair template forwards background color `nope` | Moderate | Confirmed (client). No template created |
| 36 | F49 | A user flair template forwards text color `blue` | Moderate | Confirmed (client). No template created |
| 37 | F50 | A private message forwards a 101-character subject | Moderate | Confirmed (client). No message sent |
| 38 | F51 | A modmail conversation forwards a 101-character subject | Moderate | Confirmed (client). No message sent |
| 39 | F52 | A modmail conversation list forwards `limit` 0 and 101 | Moderate | Confirmed (client). No conversations fetched |
| 40 | F53 | A modmail conversation list forwards `sort` `hot` | Moderate | Confirmed (client). No conversations fetched |
| 41 | F54 | A modmail conversation list forwards `state` `nope` | Moderate | Confirmed (client). No conversations fetched |
| 42 | F55 | A subreddit settings update forwards a 101-character title | Moderate | Confirmed (client). No subreddit changed |
| 43 | F56 | A subreddit settings update forwards `type` `nope` | Moderate | Confirmed (client). No subreddit changed |
| 44 | F57 | A subreddit settings update forwards a 501-character header title | Moderate | Confirmed (client). No subreddit changed |
| 45 | F42 | `tempBanConversation` forwards a duration of 1000 days | Moderate | Confirmed (client). No user banned |
| 46 | F43 | `muteConversation` forwards `numHours` 24 | Moderate | Confirmed (client). No user muted |
| 47 | F24 | `listOptedInUsers()` throws, and the documented cursor is rejected as an account id | Moderate | Confirmed (client and harness). Host not called |
| 48 | F25 | The streak sample counts a day as 26 hours and still updates a 25-hour-old post | Moderate | Confirmed (docs) |
| 49 | F9 | Schema accepts any string as a cron schedule, including empty | Moderate | Confirmed |
| 50 | F18 | A cache TTL under 5 seconds is rewritten to 5 seconds | Moderate | Confirmed |
| 51 | F23 | `navigateTo` emits an ftp URL and a javascript URL | Moderate | Confirmed (client). Host dialog not observed |
| 52 | F19 | Media upload accepts a non-image type, a file over 20 MB, and a non-Reddit image URL | Moderate | Confirmed (client and harness). Host not measured |
| 53 | F10 | `set` with a past expiration Date keeps the key for 1 second | Moderate | Confirmed |
| 54 | F28 | The config schema says `asUser` is unused, and `submitCustomPost` requires it | Moderate | Confirmed (schema and client). Host not called |
| 55 | F22 | External-endpoint samples read `msg.text()` when the response is `rsp` | Moderate | Confirmed (docs). No request sent |
| 56 | F26 | `showToast` accepts `error` and `warning` and emits them as neutral | Moderate | Confirmed (client). Host not observed |
| 57 | F27 | A 901-byte blob key is forwarded with no 900-byte check | Moderate | Confirmed (client). No object uploaded |

## F1 — `TxClient` read methods drop the plugin response

- Surface: `@devvit/redis` transactions, which shared-state games use for balances, inventory, votes, and single-winner claims.
- Severity: high. A TypeScript app fails to compile the documented example. A JavaScript app follows it and writes `NaN`.
- Status: confirmed on 0.15.6. Same defect as the July 2026 report. Not fixed.
- Lab: [lab/01-contract-recheck](lab/01-contract-recheck/README.md). Raw runs: [txn-get-repro.txt](lab/01-contract-recheck/evidence/txn-get-repro.txt).
- Minimal repro: install `@devvit/redis@0.15.6`, construct `TxClient` with a plugin whose `Get` returns `{ value: "42" }`, call `txn.get(key)`, then `Number.parseInt` the result the way the [Redis guide](https://developers.reddit.com/docs/capabilities/server/redis) balance example does. Repeat once. Both runs return the client object, and the parse is `NaN`. `hGet` and `mGet` do the same. The published `get` is `await plugin.Get(...); return this`. The declaration says `get(key: string): Promise<this>` on `TxClient` and `Promise<string | undefined>` on `RedisClient`. The same `Promise<this>` pattern covers the other transaction reads (`hGet`, `mGet`, `zScore`, `zRange`, `hGetAll`, and the rest of `TxClient` in `RedisClient.d.ts`).
- Expected: `await txn.get(key)` is the current string, so a balance of `"42"` parses as `42`.
- Actual: the RPC runs, the response is ignored, and the caller receives the transaction client. `Number.parseInt` of that object is `NaN`. Strict `tsc` on the guide's parse line reports `Argument of type 'TxClientLike' is not assignable to parameter of type 'string'` ([lab 04 typecheck](lab/04-schema-cron/evidence/deduct-typecheck.txt)).
- Impact: the official read-check-write example cannot be copied into a working app. Every game that spends points, claims a unique reward, or enforces one action per user is aimed at this API.
- Suggested fix: before `multi()`, return the decoded plugin value from transaction reads, using the same shapes as `RedisClient`. If reads are only meant to arrive via `exec()`, change the return type so the example cannot typecheck, and show the supported pattern in the guide. Do not leave a guide that parses the client object.
- Acceptance test: with a fake or local plugin that stores `user:1:balance = "42"`, the guide's `deductBalance` snippet typechecks, observes `42`, and after a successful `exec` the stored balance is `"32"` for a cost of `10`. A second call with cost `50` returns false and leaves `"42"` in place. `hGet` and `mGet` return their values too.

## F2 — The new-app golden path contradicts itself

- Surface: first app creation. React, Phaser, and bare templates, plus the quickstart.
- Severity: high for a new developer. None of these stop a determined install, and together they make the documented first hour untrustworthy.
- Status: confirmed. The Express-vs-Hono and `type-check` mismatches were already reported in July. The Node version split is new.
- Lab: [lab/01-contract-recheck](lab/01-contract-recheck/README.md). Script evidence: [template-scripts.txt](lab/01-contract-recheck/evidence/template-scripts.txt).
- Pins: `reddit/devvit-template-react` `a080d869` (2026-11-17), `devvit-template-phaser` `537cb845`, `devvit-template-bare` `51e9aab`. All three `package.json` files require `node >=24.0.0` and pin the Devvit packages at 0.15.4.
- Expected: one Node version, one server stack, and every command the README names exists and does what it says.
- Actual:
  - Quickstart requires Node **24.18.0+** and says the React example uses **Express**.
  - React and Phaser READMEs say **Node 22** and **Hono**. Their dependencies include `hono`, not `express`.
  - `engines.node` on all three templates is **>=24.0.0**. The installed CLI engines field is **>=20**, and the CLI only enforces that. This VM is Node 22.23.5, which the READMEs request and the template engines reject.
  - React and Phaser READMEs say `npm run type-check` type-checks, lints, and prettifies. npm reports `Missing script: "type-check"`. `test:types` is `tsc --build` only.
  - React and Phaser still set `"inline": true`. The schema says that field is deprecated and has no effect.
- Lab 02 addition: on Node v22.23.5, `npm install` warns `EBADENGINE` and then `test:types` and `build` exit 0 for React, Phaser, and bare. The engines field does not describe a build that fails. It describes a build that succeeds with a warning. See [lab/02-template-install](lab/02-template-install/README.md).
- Impact: every new web app starts from these templates. A developer on the Node version the README names is outside the engines range the package declares, and the validation command the README names does not exist. The install still builds.
- Suggested fix: generate the quickstart stack paragraph, the README command list, and `engines` from the template repo in CI. Delete `inline` from the templates or stop calling it deprecated. Pin templates to the same stable version the changelog documents.
- Acceptance test: a clean clone of each current template on the Node version its README names completes `npm install`, `npm run type-check` (or the README names the real script), and `npm run build`. The quickstart names only frameworks present in that template's dependencies.

## F3 — Redis guide menu example is not valid `devvit.json`

- Surface: copying the Redis guide into an app config.
- Severity: moderate. The failure is immediate and the message is clear, but the first server example on the Redis page does not validate.
- Status: confirmed against the schema bundled in CLI 0.15.6.
- Lab: [schema-validation.txt](lab/01-contract-recheck/evidence/schema-validation.txt).
- Minimal repro: `parseAppConfigJson` on a config whose only extra field is the guide's `menuActions` array (`label`, `endpoint`, `forUserType`, `location`).
- Expected: the documented example validates, or the page shows `menu.items`.
- Actual: `config is not allowed to have the additional property "menuActions"`. The same item under `menu.items` validates.
- Impact: anyone wiring a menu-triggered Redis check from the current guide hits a schema error before the Redis call exists.
- Suggested fix: render guide samples through the published schema. Replace `menuActions` with `menu.items`.
- Acceptance test: the JSON object in the Redis guide's menu section passes `parseAppConfigJson` from the matching CLI version.

## F4 — Transaction concurrency is 30 in prose and 20 in the table

- Surface: Redis capacity planning for any app that uses `watch` / `multi` / `exec`.
- Severity: moderate. Developers cannot tell which limit to design for. The true cap was not measured in this pass.
- Status: confirmed documentation contradiction. Runtime value unknown.
- Lab: [lab/01-contract-recheck](lab/01-contract-recheck/README.md). Source page: [Redis](https://developers.reddit.com/docs/capabilities/server/redis), retrieved 2026-11-25.
- Expected: one limit.
- Actual: the shared-state section says "30 concurrent transaction blocks per installation". The platform-limits table says "20 concurrent transaction blocks". The `multi` row says "Max concurrent transactions per installation: 20 (default)".
- Impact: games that protect every spend or vote with a transaction will either over-limit themselves or hit a cap they did not budget for. Which one is not knowable from the page.
- Suggested fix: publish a single constant, and make the guide quote it. Add the overflow error text to the page.
- Acceptance test: the string "30 concurrent" no longer appears unless a test opens 30 transactions and documents the result. The table, the `multi` row, and the prose match.

## F5 — Stable 0.15.6 is not in the changelog

- Surface: upgrade decisions. The quickstart and CLI both say to move to latest.
- Severity: moderate. 0.15.6 is one stable release ahead of the page (0.15.5 was never published). This is smaller than the July gap, and the old gap is partly fixed.
- Status: confirmed.
- Lab: [changelog-and-versions.txt](lab/01-contract-recheck/evidence/changelog-and-versions.txt).
- Expected: `devvit@0.15.6`, published 2026-11-23, has a changelog entry, even if the entry says there were no developer-facing changes.
- Actual: the current [changelog](https://developers.reddit.com/docs/changelog) headings run 0.15.0 through 0.15.4 (16 November 2026). `https://developers.reddit.com/docs/0.15/changelog` returns 404. Older lines do exist: `/docs/0.13/changelog` includes 0.13.7–0.13.11 and `/docs/0.14/changelog` includes 0.14.0–0.14.8. A developer who only opens the current page cannot see those, and cannot see 0.15.6 at all.
- Impact: templates still pin 0.15.4. Latest is 0.15.6 with no release notes, so "update to latest" has no migration story. The July claim that the changelog ended at 0.13.6 should not be resubmitted.
- Suggested fix: publish the 0.15.6 note, and link the versioned 0.11–0.14 changelogs from the current page. Fail the release if the registry version has no matching heading.
- Acceptance test: `npm view devvit version` is one of the release headings on `https://developers.reddit.com/docs/changelog`.

## F6 — Current starters install with two high advisories through the CLI

- Surface: `npm install` of every current first-party web starter, and the global CLI.
- Severity: high for any project with a zero-high audit gate. The vulnerable packages are CLI code, not the uploaded game bundle. Players do not execute `inquirer` or `git.init`.
- Status: confirmed. The `tmp` path is the July finding, still present on template pin 0.15.4 and on CLI 0.15.6. `isomorphic-git` is an additional high on both.
- Lab: [lab/02-template-install](lab/02-template-install/README.md). Summary: [audit-summary.txt](lab/02-template-install/evidence/audit-summary.txt).
- Minimal repro: clone `reddit/devvit-template-bare` at `51e9aab`, `npm install`, `npm audit`. Then `npm ls tmp isomorphic-git --prefix` the global `devvit@0.15.6` install.
- Expected: a starter the docs tell new developers to use installs with no high advisory, and `npm audit fix` does not point at an ancient major.
- Actual: bare reports 2 high, 2 moderate, 2 low. React and Phaser report the same two highs plus moderate `minimatch` via their eslint devDependencies (14 total).
  - `tmp@0.0.33` (GHSA-ph9p-34f9-6g65) through `inquirer@9.1.4 > external-editor@3.1.0`. `inquirer` is imported by `devvit init`.
  - `isomorphic-git@1.33.1` (GHSA-9qw7-j9xw-fv9c, range `<=1.38.5`) through `@devvit/cli`. The only dist call site is `git.init()` when a new project has no `.git`. No clone or checkout call was found, so this is not a demonstrated checkout exploit.
  - `npm audit fix --force` resolves the CLI findings to `devvit@1.0.0`, published 2022-02-15, which is semver-greater than 0.15.6 and is a downgrade.
  - Registry versions outside the advisory ranges: `tmp@0.2.7`, `isomorphic-git@1.44.19`. Those bumps were not applied or test-run here.
- Impact: the first install of a new app fails a high-severity audit before the developer writes code. The automated fix offered by npm would replace the current CLI with the 2022 `1.0.0` release.
- Suggested fix: bump `inquirer` past 9.3.7 (July's targeted check used 9.3.8) and bump `isomorphic-git` past 1.38.5. Gate template CI on `npm audit --audit-level=high`. Stop suggesting `devvit@1.0.0` as the fix; that version number is a trap because it was published before 0.12.
- Acceptance test: a clean install of the bare template and of `devvit@<current>` reports zero high advisories, `devvit --version` prints that current version, and `devvit init`'s local `git.init` still creates a repository.

## F7 — Test config still cannot set a post id

- Surface: `@devvit/test` against a real `@devvit/web` route that reads `context.postId`.
- Severity: high for any test of a post-scoped handler. Playtest remains the only place those routes see a post.
- Status: confirmed on 0.15.6. Same gap as July. Re-run twice.
- Lab: [lab/03-devvit-test](lab/03-devvit-test/README.md).
- Minimal repro: `createDevvitTest({ username: 'breaklab', userId: 't2_breaklab' })`, request a Hono route that returns `context.postId`, then set `headers['devvit-post'] = 't3_breaklab'` and request it again.
- Expected: the route sees `t3_breaklab`, because `Context()` already maps `Header.Post` onto `postId` when the header exists at construction.
- Actual: both responses are `{ postId: null, userId: "t2_breaklab", username: "breaklab" }`. `DevvitTestConfig` has username, user id, subreddit, settings, and internal `appConfig` only. `setup()` calls `Context(headers)` before the test body, so a later write to the headers fixture is copied too late.
- Impact: post-scoped saves, comments, and forms cannot be integration-tested through the public harness. User and subreddit context do work.
- Suggested fix: add `postId` (and comment id / loid) to `DevvitTestConfig`, write them onto the headers object, and call `Context(headers)` after that. A one-line fixture mutation is not enough.
- Acceptance test: the Hono route above returns `postId: "t3_breaklab"` when the config includes that id. Omitting it still yields null.

## F8 — The testing guide's first Redis sample does not run

- Surface: `@devvit/test` Redis, which the testing guide presents as a working fixture.
- Severity: high. The first sample throws. The transaction sample the Redis guide teaches cannot be run here either, and it fails differently from production.
- Status: confirmed. Two vitest processes, two in-process repeats of each check.
- Lab: [lab/03-devvit-test](lab/03-devvit-test/README.md).
- Minimal repro: install `@devvit/test@0.15.6` with the vitest it pulls (`5.1.2`). Run `test('...', async ({ redis }) => { await redis.set('my-key', 'hello world') })` as the guide shows. Separately, `await redis.set('bal','42'); const txn = await redis.watch('bal'); await txn.get('bal')`.
- Expected: the fixture `set` stores the value. `txn.get` returns `"42"`.
- Actual: the `{ redis }` fixture is `undefined` (`mocks.redis` is the `RedisMock`). Calling `.set` on it throws. The imported `@devvit/redis` client can `set`/`get` and returns `"42"`. `txn.get` before `multi()` rejects with `must call multi() before executing commands` because the mock's `_queueOrRun` refuses commands until `multiStarted`. Lab 01 showed the production client does not throw there: it calls the plugin and returns itself. A test that passes against this mock does not describe production, and the documented test does not run.
- Impact: every developer who copies the testing guide's first Redis example gets a crash. Every developer who then copies the Redis guide's balance example cannot observe the balance in the harness, and would compute `NaN` against the production client.
- Suggested fix: pass a client with `set`/`get`/`watch` as the `redis` fixture the guide names. Before `multi()`, return the stored value from transaction reads in both the client and the mock. Add the guide sample as a CI test.
- Acceptance test: the guide's `redis.set` / `redis.get` example passes under `createDevvitTest()`. After `set('bal','42')`, `await (await redis.watch('bal')).get('bal')` equals `"42"` in the harness and against the production client.

## F9 — A cron schedule is any string

- Surface: `scheduler.tasks.*.cron` in `devvit.json`, which scheduled games rely on.
- Severity: moderate. A bad schedule is not rejected before upload. This pass did not upload, so it does not show whether the host later drops the task.
- Status: confirmed against the schema in CLI 0.15.6.
- Lab: [lab/04-schema-cron](lab/04-schema-cron/README.md).
- Minimal repro: `parseAppConfigJson` with `scheduler.tasks.bad = { endpoint: '/internal/cron/bad', cron: 'not a cron' }` and again with `cron: ''`.
- Expected: the schema rejects values that are not five- or six-field cron. The configuration page says the CLI validates against this schema before upload.
- Actual: both parse. `0 * * * *` and `*/30 * * * * *` also parse. `CronSchedule` has examples and no pattern. Nothing else in the CLI dist parses cron. An endpoint of `/api/cron/bad` does fail, and the message is `not exactly one from [subschema 0],[subschema 1],<#/$defs/InternalEndpoint>` rather than the `/internal/` rule. `@devvit/test` also stores those strings: `scheduler.runJob({ name: 'tick', cron: 'not a cron' })` and `cron: ''` both return an id and `listJobs()` echoes them back. A valid cron is listed and not run, which the testing guide already says. Lab: [lab/05-scheduler-harness](lab/05-scheduler-harness/README.md).
- Impact: a typo in a daily cleanup or economy tick is invisible at the only local validation step. The developer finds out after upload, if at all.
- Suggested fix: give `CronSchedule` a pattern (or a small parser) for five- and six-field cron, and make oneOf failures name the field rule that failed.
- Acceptance test: `cron: 'not a cron'` and `cron: ''` fail validation with a message that includes the task name and `cron`. `0 * * * *` and `*/30 * * * * *` still pass.

## F10 — A past expiration Date becomes a 1-second TTL

- Surface: `redis.set(key, value, { expiration: Date })`.
- Severity: moderate. Data the caller tried to expire in the past stays readable. No error.
- Status: confirmed, twice, on `@devvit/redis@0.15.6` through the test harness. The rewrite happens in the client before the plugin call, so the host receives 1 second too.
- Lab: [lab/06-redis-ttl](lab/06-redis-ttl/README.md).
- Minimal repro: `redis.set(key, 'v', { expiration: new Date(Date.now() - 10_000) })`, then `get` and `expireTime`.
- Expected: the key is already expired, so `get` is empty, or the call throws.
- Actual: `get` returns `"v"`. `expireTime` is about one second in the future. `RedisClient.set` does `if (expiration < 1) expiration = 1`. A one-hour Date is honored (about 3600 seconds). `expire(0)` and `expire(-1)` deleted the key in the mock only. That part is not a host claim.
- Impact: session, offer, and cooldown code that sets an absolute expiry in the past will keep serving the value for another second, and any sub-second TTL is silently lengthened.
- Suggested fix: if the computed TTL is below 1 second, delete the key or reject the call. Do not store it under a different TTL. Document the choice.
- Acceptance test: a `Date` ten seconds in the past makes the following `get` return undefined, or the `set` throws. A `Date` one hour ahead still round-trips.

## F11 — Score `zRange` silently stops at 1000 members

- Surface: Redis sorted sets. Leaderboards and matchmaking use `zRange` by score.
- Severity: high for any board with more than 1000 members. Rank ranges are not affected.
- Status: confirmed. Two processes, plus two in-file repeats. `zCard` was 1005, rank `zRange(key, 0, -1)` returned 1005, score `zRange(key, '-inf', '+inf', { by: 'score' })` returned 1000. `limit: { offset: 0, count: 1005 }` returned 1005.
- Lab: [lab/07-zrange-limit](lab/07-zrange-limit/README.md).
- Minimal repro: `zAdd` 1005 members, then `zRange` by score across the whole range with no limit.
- Expected: 1005 members. The caller did not set a limit.
- Actual: 1000 members, no error. `RedisClient.zRange` defaults `count` to 1000 and sends it when `by` is `score` or `lex` and `options.limit` is omitted. The cap is applied before the plugin call.
- Impact: a leaderboard, queue, or price book past 1000 entries looks complete and is short. Rank scans do not have this cap, so two ways of reading the same set disagree.
- Suggested fix: omit the limit unless the caller passed one. If a default cap stays, throw when the set is larger, or return a cursor. Do not drop the tail.
- Acceptance test: 1005 members, `zRange` by score from `-inf` to `+inf` with no limit, returns 1005. The same call with an explicit limit still honors that limit.

## F12 — Realtime client rejects the documented channel names and steals suffix channels

- Surface: `@devvit/realtime` `connectRealtime`, which live posts use to receive `realtime.send`.
- Severity: high. The overview samples throw before a socket exists. Two channels where one name ends with the other can cross-deliver, and the longer channel can miss its own message.
- Status: confirmed on 0.15.6, twice, by calling the published client. The testing-guide send sample does work. A search of the 2026-11-25 Discord export found no `connectRealtime` and no `invalid channel name`. Not filed as known-elsewhere.
- Lab: [lab/08-realtime](lab/08-realtime/README.md). Raw runs: [results.txt](lab/08-realtime/evidence/results.txt).
- Minimal repro: import `connectRealtime` from `@devvit/realtime@0.15.6` `client/realtime.js`. Call it with `my-channel`. Then subscribe to `room` and `gameroom`, and deliver one message event whose channel is `gameroom`.
- Expected: `my-channel` connects. The overview only forbids `:`. A `gameroom` message is delivered to the `gameroom` listener and not to `room`.
- Actual: `my-channel`, `user-updates`, `live-chat`, and `game-updates` throw `invalid channel name "..."; channels may only contain letters, numbers, and underscores`. `notifications`, `scores`, and `t3_abc123` are accepted. Server `realtime.send('my-channel', { foo: 'bar' })` still stores that payload, so the documented pair cannot meet. The client keeps an event when `event.channel.endsWith(subscribedName)` and then sets `event.channel = subscribedName` on that event. Subscribe `room` then `gameroom`: `room` receives the `gameroom` payload, the `darkroom` payload, and its own; `gameroom` receives nothing. The other registration order delivers the `gameroom` payload to both listeners. The `RealtimeClient.send` JSDoc calls `send` with one argument. Copied out, `tsc` reports `Expected 2 arguments, but got 1`. At runtime that call stores the object as the channel and leaves `data.msg` undefined.
- 50 `realtime.send` calls on one channel came back in order with no duplicates. That is the in-memory mock. It is not this defect.
- Impact: every copy of the realtime overview fails on the client. A live board that uses both `room` and `gameroom`, or any shorter name that is a suffix of another, mixes those streams and can drop the longer channel when the shorter listener was registered first.
- Suggested fix: match the subscribed name exactly, or match a known namespace prefix plus a delimiter, and copy the channel instead of writing it back onto the shared event. Accept the character set the overview describes, or change the overview and every sample to letters, digits, and underscores. Change the JSDoc to `realtime.send(channel, msg)`.
- Acceptance test: `connectRealtime({ channel: 'my-channel', onMessage() {} })` returns a connection, or the overview samples use a name that call accepts. With listeners on `room` and `gameroom` in either order, a message on `gameroom` reaches only `gameroom`, and a message on `room` reaches only `room`. The JSDoc example typechecks.

## F13 — The menu-actions page's first sample omits `label`

- Surface: `devvit.json` `menu.items`, which installed apps use to add post, comment, and subreddit actions.
- Severity: moderate. The first sample on the menu page does not parse. The error names the missing field. The second sample on the same page parses.
- Status: confirmed. Two parses with CLI 0.15.6 `parseAppConfigJson`. An older Discord thread said this page's `forUserType` default was everyone. The page retrieved 2026-11-25 says `moderator`, and the schema default is `moderator`. That older mismatch is not a current finding.
- Lab: [lab/09-forms-menu-triggers](lab/09-forms-menu-triggers/README.md).
- Minimal repro: parse the menu-actions page's first `menu.items` object, wrapped with a name and `server: {}`. The item has `description`, `endpoint`, and `location: "post"`.
- Expected: the sample parses. A developer can copy the first block on the page.
- Actual: `menu.items[0] requires property "label"`. The same item with `label` added parses. The page's second sample, which includes `label`, parses. All five `forms` maps on the forms page parse. The triggers sample parses. `feed`, `admin`, a non-`/internal/` endpoint, an unknown trigger name, and a form key starting with a digit are rejected. A bad `location` is rejected as `not exactly one from [subschema 0],[subschema 1]` and the message does not list `comment`, `post`, or `subreddit`.
- Impact: the first thing the menu page tells you to paste is not a valid menu item. The property table on that page does not mention `label` either.
- Suggested fix: add `label` to the first sample and to the property table. When `location` fails, name the allowed values instead of the subschema indexes.
- Acceptance test: the first sample on `https://developers.reddit.com/docs/capabilities/client/menu-actions` parses with `parseAppConfigJson`. A `location` of `feed` fails with a message that lists `comment`, `post`, and `subreddit`.

## F14 — The settings page's secret examples do not parse

- Surface: `devvit.json` `settings.global`, which apps use for API keys.
- Severity: high. The first settings block on the page fails, and so does the complete example. The error lists subschemas and does not name the rule.
- Status: confirmed. Two parses with CLI 0.15.6 `parseAppConfigJson`.
- Lab: [lab/10-settings](lab/10-settings/README.md).
- Minimal repro: parse the page's first `settings` object. `apiKey` is `type: "string"`, `isSecret: true`, `defaultValue: ""`.
- Expected: the sample parses. The page tells you to copy it, including the empty default.
- Actual: `settings.global.apiKey is not exactly one from` the six setting subschemas. The same object parses when `defaultValue` is removed. `isSecret: false` with `defaultValue: ""` parses. A secret with no default parses. The help-text sample and the number sample parse. `GlobalStringSetting` has `if isSecret const true` / `then not required defaultValue`, so a secret is not allowed to carry a default. The complete example's `openaiApiKey` fails the same way.
- Impact: an app that copies the settings page fails config validation before upload, and the message does not say to remove `defaultValue`.
- Suggested fix: remove `defaultValue` from the secret samples and say that secrets have no default, or allow an empty default. Name that rule in the error instead of the subschema list.
- Acceptance test: the first `settings` block on `https://developers.reddit.com/docs/capabilities/server/settings-and-secrets` parses with `parseAppConfigJson`. A secret that still includes `defaultValue` fails with a message that contains `defaultValue`.

## F15 — `cleanAppSettings` turns the string `"false"` into `true`

- Surface: `@devvit/settings` `cleanAppSettings`, which rewrites global app settings the plugin returned as strings.
- Severity: high for any global boolean. `"false"`, `"true"`, and `"0"` all become `true`.
- Status: confirmed on the published 0.15.6 function, twice. The function comment says app settings come back as strings for booleans and numbers. This lab did not capture a host payload. A November support export describes a global boolean setting; the raw message is not in this repo.
- Lab: [lab/10-settings](lab/10-settings/README.md).
- Minimal repro: call `cleanAppSettings` with an app definition `{ name: "enabled", type: "boolean" }` and a STRING field whose `stringValue` is `"false"`.
- Expected: `boolValue` is `false`.
- Actual: `boolValue` is `true`, because the code assigns `Boolean(stringValue)`. Any non-empty string is `true`, including `"false"` and `"0"`. `""` becomes `false`. A number field `"150"` becomes `150`. `"nope"` becomes `NaN`. The harness `settings.get` path did return the strings and the array the page reads. That part is not this defect.
- Impact: a global kill switch, feature flag, or moderation toggle stored as the string `"false"` is read as on. The client applies this before the app sees the value.
- Suggested fix: map `"true"` / `"1"` to `true` and `"false"` / `"0"` / `""` to `false`. Leave any other string unchanged or throw. Do not call `Boolean()` on the string.
- Acceptance test: a STRING field `"false"` on a boolean app setting becomes `boolValue: false`. `"true"` becomes `true`. `"0"` becomes `false`.

## F16 — The HTTP allowlist is not enforced where the page says it is

- Surface: `permissions.http` and `fetch`, which apps use for webhooks and third-party APIs.
- Severity: high. The form the page still documents does not parse. The client wrappers forward the requests the page says are forbidden.
- Status: confirmed on CLI 0.15.6 and the published fetch functions, twice. Support threads already say review rejects wildcards. This lab did not submit a domain and did not open a webview, so it does not claim the host completes the request. The two global lists on the current HTTP pages are the same 33 names.
- Lab: [lab/11-http-allowlist](lab/11-http-allowlist/README.md).
- Minimal repro: parse `{ permissions: { http: true } }` and `{ permissions: { http: { domains: ["*.example.com"] } } }`. Then call the server fetch polyfill for `https://not-on-the-list.example/x` and `http://example.com/api/data`, and call the webview `fetch` for `https://external-api.com/data` and a same-origin `/user-data`.
- Expected: `http: true` parses, because the page says that form still works. `*.example.com`, `https://api.example.com`, and `api.example.com/webhooks` fail. The server plugin does not receive the unlisted host or the `http://` URL. The client wrapper does not forward an external URL or a path that does not start with `/api/`.
- Actual: `http: true` fails with `permissions.http is not of a type(s) object`. The documented `domains` array parses. So do the wildcard, the protocol, the path, and `""`. The domain item schema is an unconstrained string. The server polyfill forwarded all three URLs to `Fetch`, including the unlisted host and `http://`. It never reads `permissions.http.domains`. The webview `fetch` forwarded `https://external-api.com/data` with no `Authorization` header, and forwarded `https://webview.reddit.com/user-data` with the bearer token. `/api/user-data` was forwarded too. The test harness throws the same "not allowed in tests" error for `example.com` and for the unlisted host. The testing guide already says every fetch throws until it is mocked, so that part is not a new defect. The page also says an app must request every domain even when it is globally allowed, and that the global list can be fetched by any app.
- Impact: a config the page says is valid does not validate, and a config the page says is invalid does. Server code can hand the plugin an `http://` URL or a host that was never listed. Client code can call an external URL, and a same-origin path outside `/api/` still receives the app bearer token.
- Suggested fix: accept `http: true` or remove that sentence. Reject domain strings that are not bare hostnames. Before the server plugin call, require `https` and a host in the app list or the global list. In the webview wrapper, refuse a different origin and a same-origin path that does not start with `/api/`.
- Acceptance test: `permissions.http: true` parses, or the page no longer says it does. `*.example.com`, `https://api.example.com`, and `api.example.com/webhooks` fail `parseAppConfigJson`. The server polyfill does not call `Fetch` for `http://example.com` or for a host absent from the app list and the global list. The webview `fetch` does not call through for `https://external-api.com/data` or for a same-origin `/user-data`.

## F17 — Post data of 2049 bytes is stored

- Surface: `reddit.submitCustomPost` / `post.setPostData`. Interactive posts use this for state that ships with the post.
- Severity: moderate. The page says the maximum is 2KB. The client stores 2049 bytes and does not throw.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6` through the test harness. The host was not asked, so a hosted post may still reject the write.
- Lab: [lab/12-post-data](lab/12-post-data/README.md).
- Minimal repro: `submitCustomPost` a post, then `setPostData` with a JSON object whose UTF-8 `JSON.stringify` length is 2049, then `getPostData`.
- Expected: the write throws, and the error names the 2KB limit. 2048 is kept.
- Actual: 2048 and 2049 are both stored and read back at those sizes. `Post.setPostData` sends `developerData` to `EditCustomPost` with no length check. The harness mock stores it with no length check. The create sample `{ challengeNumber: 42 }` also round-trips, so the sample itself does not throw. The only `2048` constant in the published packages, outside generated protos, is `maxAdPayloadBytes` for an ad payload.
- Impact: a pixel board, save file, or other post-scoped blob can pass local tests at sizes the page says are illegal. The developer finds the limit at playtest, or not at all if the host does not enforce it either.
- Suggested fix: measure the UTF-8 size of the serialized `developerData` in `setPostData` and `submitCustomPost`, reject anything over 2048 bytes, and use that same error in the harness. Say whether 2KB means 2000 or 2048, and whether the splash wrapper counts.
- Acceptance test: 2048 UTF-8 bytes of JSON round-trips. 2049 throws an error that includes `2048` or `2KB`. The stored value is unchanged after the rejected write.

## F18 — A cache TTL under 5 seconds is rewritten to 5 seconds

- Surface: `cache()` from `@devvit/cache`, which live scores and shared reads use to avoid a fetch per player.
- Severity: moderate. The page says a TTL of about one second is the short case. The client serves that value for five seconds and does not throw.
- Status: confirmed, twice, on `@devvit/cache@0.15.6` through the test harness. A search of the 2026-11-25 Discord export found no `Cache TTL`. The host was not asked.
- Lab: [lab/13-cache](lab/13-cache/README.md).
- Minimal repro: `cache(loader, { key, ttl: 1 })`, call it again two seconds later.
- Expected: the second call runs the loader. The page says the cached response is voided when the TTL passes, and that a one-second TTL is the short case. A `ttl` of 0 does not return the first value again.
- Actual: both calls warn `Cache TTL cannot be less than 5 seconds! Updating ttl value to 5 seconds.` The stored `expires` is 5000ms after the call. Two seconds later the first value is still returned and the loader has not run again. The same happens for `ttl: 0`. About eight seconds after the `ttl: 0` call, the loader runs and the new value is returned, so a key past the rewritten five seconds is not kept. The page's one-day sample returned `testsub` twice from one loader call. `PromiseCache.cache` multiplies `ttl` by 1000 and replaces anything under 5000 with 5000. The published JSDoc example uses `ttl: 24 * 60 * 60 * 1000` and says that expires after one day. The type says seconds, so that number is 1000 days, and the snippet is `return await` in a non-async function. The page states no maximum value size.
- Impact: a score, price, or presence cache that asks for one second is five seconds stale, and the only signal is a console warning. Copying the JSDoc example asks for 1000 days.
- Suggested fix: honor a one-second TTL, or change the page so the minimum is five seconds and `cache()` throws if the caller passes less. Fix the JSDoc example to `ttl: 24 * 60 * 60` inside an async function.
- Acceptance test: `ttl: 1` runs the loader again on a call made two seconds later. `ttl: 24 * 60 * 60` still returns the cached value one minute later. The JSDoc example typechecks.

## F19 — Media upload does not apply the page's type, size, or host rules

- Surface: `media.upload` and rich-text images. Apps use these to show screenshots and covers.
- Severity: moderate. The documented image upload works. A type the page does not list, a data URL over 20 MB, and an image URL that is not on Reddit are all accepted.
- Status: confirmed, twice, on `@devvit/media@0.15.6` and `@devvit/shared-types` rich text through the test harness. The host was not asked. `permissions.media: true` parses.
- Lab: [lab/14-media](lab/14-media/README.md).
- Minimal repro: `media.upload({ url, type: 'pdf' })`, `media.upload` of a data URL longer than 20,971,520 bytes, and `RichTextBuilder.image({ mediaUrl: 'https://example.com/not-reddit.png' })`.
- Expected: `pdf` throws. The oversized URL throws and the error names 20 MB. The rich-text image throws because the URL is not hosted on Reddit. The page's `type: 'image'` sample returns an `i.redd.it` URL.
- Actual: the image sample returns `media-1` and `https://i.redd.it/bogus-for-testing/media-1.png`. `type: 'video'` returns an `.mp4` URL. The page's input type is `'image' | 'gif'`; the published options type also allows `'video'`. `type: 'pdf'` returns an `.png` URL. A 20,971,543-byte data URL is stored and returns an `i.redd.it` URL. `MediaClient.upload` forwards the options and does not measure them. The harness mock turns every upload into an `i.redd.it` URL and maps an unknown type to png. The rich-text document contains `https://example.com/not-reddit.png`. `makeImage` only checks that `mediaUrl` is non-empty.
- Impact: a local test will green-light a PDF, a file over the stated cap, and an off-Reddit image. The developer finds the real rejection at playtest, or not at all if the host does not enforce it either.
- Suggested fix: reject a type other than `image` and `gif` unless video is documented. Reject a data URL whose payload is over 20 MB, and name that limit. Reject an image `mediaUrl` whose host is not a Reddit media host. Make the harness fail the same cases.
- Acceptance test: the documented PNG upload still returns an `i.redd.it` URL. `type: 'pdf'` throws. A data URL of 20,971,521 bytes throws an error that includes `20`. `mediaUrl: 'https://example.com/not-reddit.png'` throws an error that says the image must be hosted on Reddit.

## F20 — The payments sample is not JSON, and the product schema skips the page's limits

- Surface: `devvit.json` payments config and `products.json`. Every app that sells a product starts here.
- Severity: moderate. The product example itself parses. The published `devvit.json` sample does not, and several products the page forbids parse cleanly.
- Status: confirmed, twice, with CLI 0.15.6 `parseAppConfigJson` and `validateProductsJSON`. A search of the 2026-11-25 Discord export for `products.json`, `accountingType`, and `fulfillOrder` found no thread. Host review was not run.
- Lab: [lab/15-payments](lab/15-payments/README.md).
- Minimal repro: pass the payments add page's `devvit.json` block, including its `//` comment, to `parseAppConfig`. Then parse a product whose description is 150 `a` characters, whose metadata key is `devvit-flag`, and a second product with the same sku.
- Expected: the sample parses. A description of 150 characters fails and the error names 150. A display name of 50 characters fails. Metadata key `devvit-flag`, a key or value longer than 30 characters, and a key containing a space fail. Two products with sku `god_mode` fail. An icon path ending in `.jpg` fails. The page's gold prices still fail when they are not in the list.
- Actual: `parseAppConfig` throws `cannot parse config JSON` at the comment. After the comment is removed and the block is given a `name` and `server`, `productsFile: "./products.json"` loads sku `god_mode`. The inline example parses too. The schema then accepts a 150-character and a 250-character description (251 fails; the schema maximum is 250, the page says fewer than 150), a 50-character display name (51 fails; the page says fewer than 50), metadata key `devvit-flag`, a 31-character key, a 31-character value, a key containing a space, two `god_mode` products, a product with no description, and `products/extra_life_icon.jpg`. Eleven metadata keys fail. Prices 10 and 2501 fail with the gold enum. The attribute table's `image` is rejected as an additional property; the example's `images` is the name that parses.
- Impact: copying the payments block into `devvit.json` fails before any product check. A product that violates the published length, metadata, uniqueness, and PNG rules still passes the schema a developer runs locally. The rejection, if it happens, waits until review.
- Suggested fix: publish the `devvit.json` sample as JSON, with no comment. Set description `maxLength` to 149 and display name `maxLength` to 49. Reject a metadata key or value outside 30 characters, outside `[A-Za-z0-9-]`, or starting with `devvit-`. Reject a repeated sku. Require `description`, or mark it optional on the page. Reject an icon path that does not end in `.png`. Keep the gold enum and the 10-key cap, which already match the page.
- Acceptance test: the uncommented product example still parses. `parseAppConfig` of the published sample does not throw a JSON syntax error. A 150-character description fails with an error that includes `150`. Metadata key `devvit-flag` fails and the error names that prefix. A second product with the same sku fails. `products/extra_life_icon.jpg` fails. Price 10 still fails.

## F21 — Text fallback does not enforce the 40,000-character cap

- Surface: `submitCustomPost` and `post.setTextFallback`. Custom posts use this text for old Reddit, search, and moderation.
- Severity: moderate. The documented text, markdown, and rich-text shapes do produce a fallback string. A string longer than the page's cap is forwarded anyway.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6` `getCustomPostRichTextFallback`, the function both methods pass through immediately before the plugin call. The plugin was not called. A support thread already reports `setTextFallback` failing once with a dependency error and then accepting the same body, including a 20,000-character probe. That host failure was not re-run.
- Lab: [lab/18-text-fallback](lab/18-text-fallback/README.md).
- Minimal repro: call `getCustomPostRichTextFallback({ text: 'a'.repeat(40001) })`.
- Expected: 40,000 characters is returned. 40,001 characters throws, and the error includes `40000`. The page's text and markdown strings are returned. The rich-text sample builds. Both permissions samples parse.
- Actual: 40,000 and 40,001 characters are both returned. `submitCustomPost` and `setTextFallback` copy that string into the plugin request and do not measure it. The text and markdown samples are returned unchanged. The rich-text sample builds 187 characters and includes the heading. Its published import line only imports `reddit`, while the block uses `RichTextBuilder`. `@devvit/web/server` does export `RichTextBuilder`. `permissions.reddit: true` and `asUser: ["SUBMIT_POST"]` both parse. The hydrated `asUser` value is `[1]`, the proto value of `SUBMIT_POST`.
- Impact: a local check cannot tell a developer that the fallback is over the stated cap. Old-Reddit and indexing consumers are the ones that hit the limit, if the host enforces it.
- Suggested fix: reject a text fallback, and a built rich-text fallback, longer than 40,000 characters, and include `40000` in the error. Add `RichTextBuilder` to the rich-text sample's import.
- Acceptance test: a 40,000-character string is still returned. A 40,001-character string throws an error that includes `40000`. The page's text, markdown, and rich-text shapes still produce a fallback string. The rich-text sample imports `RichTextBuilder`.

## F22 — External-endpoint error samples call `msg.text()` on an undeclared variable

- Surface: the external-endpoints page's three `fetch` samples. Apps that send work to another service copy the failure branch.
- Severity: moderate. The success path does not use `msg`. The failure path throws `ReferenceError` and hides the HTTP status.
- Status: confirmed, twice, by running the published failure branch. No request was sent. A search of the 2026-11-25 Discord export for `getCallbackUrl`, `external.devvit.net`, and `msg.text()` found no report of this sample. The documented `externalEndpoints` object parses. Paths outside `/external/` and a scope of `callback` are rejected.
- Lab: [lab/19-external-endpoints](lab/19-external-endpoints/README.md).
- Minimal repro: with `const rsp = { ok: false, status: 500, statusText: 'bad' }`, run `const text = await msg.text().catch(() => '')`.
- Expected: the sample reads `rsp` and throws an error that includes the status code and the body.
- Actual: all three samples declare `rsp` and then call `msg.text()`. `msg` is not defined. The evaluation throws `ReferenceError: msg is not defined` before `.catch` runs.
- Impact: a failed callback or managed-token call surfaces as a missing variable. The status and body the sample was written to report are never read.
- Suggested fix: change each `msg.text()` to `rsp.text()`.
- Acceptance test: when `rsp.ok` is false, the sample throws an error whose message includes `500` and does not throw `ReferenceError`.

## F23 — `navigateTo` does not enforce http, https, or a domain

- Surface: `navigateTo` from `@devvit/web/client`. Apps use it to open Reddit pages and external sites.
- Severity: moderate. The documented https URLs are emitted. An ftp URL and a `javascript:` URL are emitted as well.
- Status: confirmed, twice, with `parent.postMessage` stubbed. No browser was opened. A support thread already reports `navigateTo` returning without error for an https Reddit comment URL while the webview stays put. That host result was not re-run.
- Lab: [lab/21-navigation](lab/21-navigation/README.md).
- Minimal repro: call `navigateTo('javascript:alert(1)')` and `navigateTo('ftp://example.com/file')` where `parent.postMessage` records the effect.
- Expected: the YouTube URL and the two Reddit URLs are emitted unchanged. `ftp://example.com/file` and `javascript:alert(1)` throw, and the error says the URL must be http or https and must have a domain. `http://` and `not a url` throw.
- Actual: the three documented https URLs are posted unchanged. `ftp://example.com/file` and `javascript:alert(1)` are posted too. `navigateTo` only checks that `new URL` can parse the string. `http://` and `not a url` throw `TypeError: Invalid URL`. A `javascript:` URL has an empty host and is still emitted.
- Impact: the client will ask the host to open a URL the page says is not allowed. Whether the host shows the external-link dialog or follows a `javascript:` URL was not measured.
- Suggested fix: before emitting the effect, reject a URL whose protocol is not `http:` or `https:`, and reject a URL with an empty host. Name that rule in the error.
- Acceptance test: the three documented https URLs are still emitted. `navigateTo('ftp://example.com/file')` and `navigateTo('javascript:alert(1)')` throw an error that includes `https`. `http://` still throws.

## F24 — The notification list samples throw before they return users

- Surface: `notifications.listOptedInUsers`. Games that send reminders page the opted-in audience with this call.
- Severity: moderate. Opt-in succeeds. Both documented list calls throw. The documented `enqueue` returns opt-in failures and does not throw.
- Status: confirmed, twice, on `@devvit/notifications@0.15.6` through the test harness. No notification was sent. A search of the 2026-11-25 Discord export for `listOptedInUsers()` found no thread. The notifications overview has no code sample; these calls are the best-practices page's samples.
- Lab: [lab/22-notifications](lab/22-notifications/README.md).
- Minimal repro: call `notifications.listOptedInUsers()`. Then call `notifications.listOptedInUsers({ after: '1764876078573:t2_ltrlsg7l', limit: 100 })`.
- Expected: the no-argument call returns the first opted-in users, at most 1000. The cursor call returns the following page, or starts at the earliest opt-in when the cursor is unknown, and does not throw.
- Actual: both the no-argument call and the same call after a successful `optInCurrentUser` throw `TypeError: Cannot read properties of undefined (reading 'after')`. The client passes the missing argument through. The harness reads `request.after`. The page's cursor throws `Expected account id to start with t2_, got 1764876078573:t2_ltrlsg7l` because the harness wraps `after` in `T2()`. `enqueue` of the three documented recipients returns `successCount` 0 and `failureCount` 3, each with `user has not opted in to receive push notifications`.
- Impact: the list sample cannot be copied into a test. A developer cannot page opted-in users with the cursor the page prints.
- Suggested fix: default the list request to `{}`. Treat a missing or unknown cursor as the start of the list. Accept the documented cursor string. Do not require `after` itself to be a `t2_` id.
- Acceptance test: after `optInCurrentUser`, `listOptedInUsers()` returns that user and does not throw. `listOptedInUsers({ after: '1764876078573:t2_ltrlsg7l', limit: 100 })` does not throw. An unknown cursor still includes the earliest opted-in user.

## F25 — The streak sample treats a 25-hour-old post as still current

- Surface: the adding-streaks page's "old posts" guard. Games that copy it decide whether a finished post still changes today's streak.
- Severity: moderate. A post from the last 24 hours is not skipped. A post created 25 hours earlier is not skipped either.
- Status: confirmed, twice, by evaluating the published expression. No notification was sent.
- Lab: [lab/23-streak-day](lab/23-streak-day/README.md).
- Minimal repro: `Math.ceil((25 * 60 * 60 * 1000) / (1000 * 60 * 60 * 26))`.
- Expected: that value is greater than 1, so the update returns. A 23-hour-old post and a 24-hour-old post stay on the update path. A 27-hour-old post returns.
- Actual: 23, 24, 25, and 26 hours all produce `diffDays` 1, and `1 > 1` is false, so the update continues. 27 hours produces `diffDays` 2 and returns. The divisor is 93,600,000 ms, which is 26 hours. A 24-hour day is 86,400,000 ms. The first skipped age is just past 26 hours.
- Impact: a game that copies the sample can still change today's streak from a post that is already a day old, for up to two extra hours.
- Suggested fix: divide by `1000 * 60 * 60 * 24`.
- Acceptance test: a 25-hour-old post produces a value greater than 1 and is skipped. A 23-hour-old post and a 24-hour-old post are not skipped. A post one millisecond older than 24 hours is skipped.

## F26 — `showToast` treats every appearance other than `success` as neutral

- Surface: `showToast` from `@devvit/web/client`. Apps use it to confirm a save or show a failure.
- Severity: moderate. The documented string and success object are emitted. `error` and `warning` are emitted too, as neutral.
- Status: confirmed, twice, with `parent.postMessage` stubbed. No browser was opened. A search of the 2026-11-25 Discord export for `showToast(` found no thread. The host did not render a toast.
- Lab: [lab/24-toasts](lab/24-toasts/README.md).
- Minimal repro: call `showToast({ text: 'Saved', appearance: 'error' })` where `parent.postMessage` records the effect.
- Expected: the documented string and the success object are emitted. `appearance: 'neutral'` is neutral. `appearance: 'error'` and `appearance: 'warning'` throw, and the error names `neutral` or `success`.
- Actual: the string `'Operation completed successfully!'` is emitted with `text` and no appearance field. `appearance: 'success'` is emitted as `1` (`SUCCESS`). `appearance: 'neutral'`, `'error'`, and `'warning'` are all emitted as `0` (`NEUTRAL`). The client uses `appearance === 'success' ? 1 : 0`.
- Impact: a typo or an unsupported appearance still shows a gray toast. The caller gets no error telling them the only styles are neutral and success.
- Suggested fix: accept only `neutral` and `success`. Reject any other appearance, and name those two values in the error.
- Acceptance test: the documented string and success object are still emitted. `showToast({ text: 'Saved', appearance: 'error' })` throws an error that includes `success`. `appearance: 'neutral'` still emits neutral.

## F27 — A 901-byte blob key is forwarded with no 900-byte check

- Surface: `@devvit/blob` `newS3Client`. Apps that store replays, saves, or logs use the object key as a path.
- Severity: moderate. A short key is prefixed, and a caller-supplied Bucket is replaced. A key longer than 900 bytes is forwarded too.
- Status: confirmed, twice, on `@devvit/blob@0.15.6`. GetConfig was stubbed. The S3 send was stopped before the network. No object was uploaded. A search of the 2026-11-25 Discord export for the 900-byte limit and for `newS3Client` found no defect thread. `permissions.blob: true` parses. The FAQ says that permission could cause a build failure, and the schema does not reject it, so that is not a separate finding.
- Lab: [lab/25-blob](lab/25-blob/README.md).
- Minimal repro: send `PutObject` with Bucket `caller-supplied-bucket` and a key of 901 `a` characters. Record the command input after the blob middleware and throw before the HTTP handler.
- Expected: the Bucket is the installation bucket. The key is prefixed with the install path. A key of 901 bytes throws, and the error includes `900`. `notes/today.txt` is still prefixed.
- Actual: the Bucket becomes `reddit-owned-bucket`. `notes/today.txt` is forwarded as 30 bytes and starts with `install-prefix/`. A 900-byte key is forwarded as 915 bytes. A 901-byte key is forwarded as 916 bytes. The middleware assigns `input.Bucket = config.bucket` and prepends the path prefix. It does not read the byte length.
- Impact: a path over the published 900-byte limit is handed to S3 with the install prefix added. The caller gets no error that names the limit. This run does not show whether S3 would reject the key.
- Suggested fix: after prefixing, reject a Key or Prefix whose UTF-8 byte length is greater than 900, and include `900` in the error. Keep replacing Bucket.
- Acceptance test: a 901-byte key throws an error that includes `900`. `notes/today.txt` is still prefixed. A caller-supplied Bucket is still replaced with the installation bucket.

## F28 — The config schema says `asUser` is unused, and `submitCustomPost` requires it

- Surface: `permissions.reddit.asUser` and `reddit.submitCustomPost({ runAs: 'USER' })`. Games use this to create a post on the player's account.
- Severity: moderate. The documented permission list parses, and `runAs: 'USER'` is forwarded. The schema tells you not to set that list.
- Status: confirmed, twice. The user-actions plugin was stubbed. No post was submitted. Support threads already show the client error that asks for `asUser`, and separate host denials after that permission is set. Those host denials were not re-run. A search of the 2026-11-25 Discord export for the schema sentence found no thread.
- Lab: [lab/26-user-actions](lab/26-user-actions/README.md).
- Minimal repro: `parseAppConfigJson` on `permissions.reddit.asUser` set to `SUBMIT_POST`, `SUBMIT_COMMENT`, and `SUBSCRIBE_TO_SUBREDDIT`. Then call `submitCustomPost` with `runAs: 'USER'` and the documented `userGeneratedContent` while `getPermissions()` returns no `asUser` scopes.
- Expected: the three strings parse. The schema description names them as the way to enable a user post. The documented call reaches the plugin with `runAs` set to the user. An empty scope list throws an error that includes `SUBMIT_POST`.
- Actual: the three strings parse as `[1, 2, 3]`, and `scope` defaults to `user`. The schema description says the values are not currently in use and tells you to set `scope` to `user` instead. With `SUBMIT_POST` granted, the documented call reaches the plugin with `runAs` 1, the title, the subreddit, and the documented text. The stub returned no post id, so the client then threw `post submission failed`. With no `asUser` scope, the same call throws before the plugin: set `permissions.reddit.asUser` to `SUBMIT_POST`. Omitting `userGeneratedContent` also throws before the plugin.
- Impact: a developer who follows the schema, which the configuration page treats as authoritative, leaves `asUser` unset. The documented user post then throws, and the error tells them to set the field the schema said was unused.
- Suggested fix: change the `asUser` description so it names `SUBMIT_POST`, `SUBMIT_COMMENT`, and `SUBSCRIBE_TO_SUBREDDIT` as the values that enable `runAs: 'USER'`. Do not tell the reader to use `scope` instead.
- Acceptance test: the documented list still parses as those three scopes. `submitCustomPost` with `runAs: 'USER'` and `userGeneratedContent` still sends `runAs` 1. The `asUser` description no longer says the field is unused. A call with no `asUser` scope still throws an error that includes `SUBMIT_POST`.

## F29 — The forms page's first `showForm` sample throws `fields is not iterable`

- Surface: `showForm` from `@devvit/web/client`. Apps use it to collect a name, a score, or an image before writing state.
- Severity: moderate. The first sample throws before a form is emitted. A field passed at the top level, including `required: true` on a string and an image, is emitted.
- Status: confirmed, twice, on the browser client. `parent.postMessage` was stubbed. No browser was opened. A search of the 2026-11-25 Discord export for `showForm(` found a thread about iOS dropping submitted values. That host behavior was not re-run, and it is not this throw.
- Lab: [lab/27-forms](lab/27-forms/README.md).
- Minimal repro: call `showForm` with `{ form: { fields: [{ type: 'string', name: 'name', label: 'Name' }] }, data: { name: 'Default value' } }`.
- Expected: the call emits a form whose field id is `name`. Cancel resolves to `null`. A string and an image with `required: true` keep that flag on the effect.
- Actual: the documented call throws `TypeError: fields is not iterable` and emits nothing. The client reads `fields` on the argument, and the sample nests them under `form`. The same string at the top level is emitted with field id `name`, type `0` (`STRING`), and label `Name`. A required string and the page's required image are emitted with `required: true`. Canceling the flat form resolves to `{ action: 'CANCELED' }`, which is truthy, so the sample's `if (result)` branch runs on cancel and `result.name` is absent.
- Impact: copying the first client sample throws before the dialog opens. A caller who reaches the flat shape still cannot treat cancel as `null` or read the submitted name off the top-level result.
- Suggested fix: accept the documented `{ form, data }` argument, and apply `data` as the initial field values. On cancel, resolve `null`. On submit, resolve the values object. Keep copying `required` for string and image fields.
- Acceptance test: the first sample emits a field named `name` and does not throw. Cancel resolves to `null`. The image sample's `required: true` is still present on the effect.

## F30 — The view-modes sample looks for HTML under `dist/client/src/client/`

- Surface: `post.entrypoints` on the view-modes page, and every CLI command that loads the project in Static mode (`logs`, `install`, `view`, `settings`, `update app`).
- Severity: moderate. The sample parses. `devvit logs` then exits 1 even though the HTML file the same page draws is on disk. Upload, playtest, and publish use Dynamic mode and skip the file check.
- Status: confirmed, twice, on CLI 0.15.6. No upload. A search of the 2026-11-25 Discord export found no `src/client` mention.
- Lab: [lab/29-entry-path](lab/29-entry-path/README.md).
- Minimal repro: use the page's `post` object (`dir` `dist/client`, `settings.entry` `src/client/settings.html`, and the same prefix on `default`, `game`, and `leaderboard`). Write only `dist/client/preview.html`, `game.html`, `leaderboard.html`, and `settings.html`. Call `validateConfig` in Static mode, then `devvit logs`.
- Expected: Static mode reports no missing entry. The page's file tree shows `dist/client/settings.html`. The Vite guide says an entry must not include a `src/` prefix, and its sample is `splash.html`.
- Actual: Static mode reports all four entries missing, including `` `config.post.entrypoints.settings.entry` (src/client/settings.html) ``. The probed path is `dist/client/src/client/settings.html`. `dist/client/settings.html` exists. Dynamic mode returns an empty list. `Project.new` and `devvit logs` both say `Your devvit.json references files that don't exist` and name `src/client/settings.html`. Changing each entry to its basename makes Static mode return an empty list.
- Impact: an app that copies the multiple-entry sample and builds the flat files that page shows cannot run Static CLI commands. The error names a path that does not match the tree on the same page. Upload does not catch it.
- Suggested fix: change the view-modes entries to `preview.html`, `game.html`, `leaderboard.html`, and `settings.html`. Keep joining `post.dir` and `entry` in Static mode, which matches the schema note that an entry path is relative to the web view directory.
- Acceptance test: with those four files only under `dist/client`, `validateConfig` in Static mode on the page's sample returns no missing entry, and `devvit logs` does not exit on a missing entry. The Vite guide's `splash.html` sample still passes.

## F31 — The default client directory is `public`, and the Vite plugin writes `dist/client`

- Surface: `post.dir` on every web view app. The directory is what Static CLI checks look at, and it is the directory `AssetUploader` reads.
- Severity: moderate. The Vite guide's own sample sets `dir` to `dist/client`, so copying that sample avoids this. Omitting the field, which the schema allows, points the CLI at `public`.
- Status: confirmed, twice, on CLI 0.15.6. No upload. The 2026-11-25 Discord export mentions `dist/client` in other threads, including a Windows file-lock report and configs that set `dir` themselves. None of those describe this default.
- Lab: [lab/30-default-client-dir](lab/30-default-client-dir/README.md).
- Minimal repro: `parseAppConfigJson` on a config whose post object only sets `entrypoints.default.entry` to `splash.html`. Write `dist/client/splash.html` and no `public` directory. Call `validateConfig` in Static mode.
- Expected: the default directory is `dist/client`, because that is the only client directory the Vite guide says the plugin writes. Static mode does not report `splash.html` missing.
- Actual: the parsed `post.dir` is `public`. Static mode reports `` `config.post.dir` (public) `` and `` `config.post.entrypoints.default.entry` (splash.html) ``. The probes are `public` and `public/splash.html`. `dist/client/splash.html` exists and is not probed. Dynamic mode returns an empty list, so upload, playtest, and publish do not report it. The schema description of `post.dir` says every file in that directory is uploaded. `server.dir` defaults to `dist/server`, which matches the plugin. `AssetUploader` uses `project.clientDir`.
- Impact: an app that leaves `post.dir` unset fails Static commands such as `devvit logs`, and the uploader's client path is `public` rather than the directory the official build writes. The Vite page already says the plugin ignores `post.dir`. The schema default does not match that path.
- Suggested fix: change the `post.dir` default to `dist/client`. Keep the Vite plugin's output directory and the schema default on the same path.
- Acceptance test: a config that omits `post.dir` and sets the default entry to `splash.html` parses with `post.dir` `dist/client`. With only `dist/client/splash.html` present, Static `validateConfig` returns no missing post file.

## F32 — The Vite server sample names `index.ts`, and the build output is `index.cjs`

- Surface: `server.entry` for every app with a server. Static CLI checks and the playtest watcher both use this path.
- Severity: moderate. The sample parses. Static mode then says the server file is missing when the file the same page says the plugin writes is on disk. Upload, playtest, and publish skip that check during init.
- Status: confirmed, twice, on CLI 0.15.6. No upload. The 2026-11-25 Discord export includes configs that set `server.entry` to `index.cjs`. It does not describe the guide sample failing this check.
- Lab: [lab/31-server-bundle](lab/31-server-bundle/README.md).
- Minimal repro: parse the Vite guide's server object (`dir` `dist/server`, `entry` `index.ts`). Write only `dist/server/index.cjs`. Call `validateConfig` in Static mode. Repeat with `server: {}`.
- Expected: Static mode accepts `dist/server/index.cjs`, because that is the server build output named on the Vite guide. The sample entry and the schema default are that filename.
- Actual: the sample stays `index.ts`. Static mode reports `` `config.server` (dist/server/index.ts) ``. `dist/server/index.cjs` exists and is not probed. `server: {}` parses as `dist/server` and `index.js`, and Static mode reports `` `config.server` (dist/server/index.js) ``. Dynamic mode returns an empty list. In `playtest.js`, the watcher returns without uploading when `server.dir` joined with `server.entry` is not a file. This run did not start playtest.
- Impact: copying the Vite guide's server block, then building the `index.cjs` that page describes, makes Static commands report a missing server. The schema default `index.js` misses the same built file. A developer who instead sets `index.cjs`, which is what shipped configs in the export do, is outside both the sample and the default.
- Suggested fix: change the Vite sample and the `server.entry` default to `index.cjs`. Keep Static validation on `server.dir` plus `server.entry`.
- Acceptance test: the Vite sample and a `server: {}` config both parse with entry `index.cjs`. With only `dist/server/index.cjs` present, Static `validateConfig` returns no missing server file.

## F33 — `submitComment` forwards both bodies and an empty body

- Surface: `reddit.submitComment`. Games use it for chat, replies, and score posts.
- Severity: moderate. The TypeScript union already requires `text` or `richtext` and not both. The JavaScript client does not. A call with both, and a call with neither, reach the plugin.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The comments plugin was stubbed. No comment was submitted. The 2026-11-25 Discord export has `submitComment` threads about `runAs: 'USER'` and richtext rendering. None describe this pair of bodies.
- Lab: [lab/33-comment-body](lab/33-comment-body/README.md).
- Minimal repro: stub `LinksAndComments.Comment`. Call `submitComment` with `id: 't1_1qgif'`, `text: 'Hello world!'`, and a richtext object. Call it again with only the id. Call it again with only the richtext object.
- Expected: both throws before the plugin, and the error names `text` and `richtext`. Neither throws before the plugin. Richtext only sends `richtextJson` and does not throw.
- Actual: both reaches the plugin with `text` `Hello world!` and `richtextJson` set to the JSON document. Neither reaches the plugin with `text` `''` and no richtext document. Richtext only sends that JSON and `text` `''`. The client uses `'text' in options ? options.text : ''` and sets `richtextJson` when `'richtext' in options`. It does not check that exactly one is set. `CommentSubmissionOptions` is a union of the two shapes.
- Impact: a JavaScript caller can submit two bodies, or an empty text, and get no error from the client. This run does not show which body Reddit would keep.
- Suggested fix: before `Comment()`, throw if both are set and if neither is set. Name `text` and `richtext` in the error. Keep sending a richtext-only body.
- Acceptance test: the both call throws before the plugin and the error includes `text` and `richtext`. The neither call throws before the plugin. The richtext-only call still sends `richtextJson`.

## F34 — The `submitPost` sample builds a string the type does not accept

- Surface: `reddit.submitPost`. Apps use it for text posts, link posts, and the first post a game creates.
- Severity: moderate. The JSDoc example does not typecheck. The same call without `.build()` does. No post was submitted.
- Status: confirmed, twice, with TypeScript 7.0.2 and `@devvit/reddit@0.15.6`, `strict` on. A search of the 2026-11-25 Discord export found no copy of this `.build()` sample.
- Lab: [lab/35-submit-post-type](lab/35-submit-post-type/README.md).
- Minimal repro: typecheck the `submitPost` JSDoc example. It passes `richtext: new RichTextBuilder().heading(...).codeBlock(...).build()`.
- Expected: the sample typechecks. `RichTextBuilder.build()` returns `string`. `PostTextOptions.richtext` is `object | RichTextBuilder`.
- Actual: `tsc` reports `Type 'string' is not assignable to type 'undefined'` on the `richtext` property. `SubmitPostOptions` is a union. The self-post branch wants `object | RichTextBuilder`. The link and media branches set `richtext?: never`, so a string matches none of them and the error names `undefined`. The same arguments without `.build()` typecheck. The example is wrapped in an async function so the check is the argument, not top-level `await`.
- Impact: a typed app cannot copy the first `submitPost` example. Removing `.build()` makes the example match the type. `richtextToString` already calls `build()` when it receives a builder, and it returns a string argument unchanged. This lab did not call the plugin.
- Suggested fix: delete `.build()` from the JSDoc example. Keep `PostTextOptions.richtext` as `object | RichTextBuilder`.
- Acceptance test: the JSDoc sample typechecks under `tsc --strict`. The same call with the builder, and without `.build()`, still typechecks.

## F35 — `submitPost` sends both bodies, and a post with neither body still reaches the plugin

- Surface: `reddit.submitPost` for self posts. Games use it to publish a recap, a result, or a text announcement.
- Severity: moderate. `SubmitRequest` says `text` and `richtext_json` cannot both be set. The client sends both. A title with no body is also sent as a self post.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. `LinksAndComments.Submit` was stubbed. No post was submitted. The follow-up `Post.getById` threw `client.Info is not a function` because the stub has no `Info` method. A search of the 2026-11-25 Discord export found no thread with the request type's "cannot both be set" sentence.
- Lab: [lab/36-post-body](lab/36-post-body/README.md).
- Minimal repro: stub `Submit`. Call `submitPost` with `title` `Hello World`, `text` `plain`, and a richtext object. Call it again with the title and no body.
- Expected: both throws before the plugin, and the error names `text` and `richtext`. Neither throws before the plugin. A richtext-only or text-only call still sends that one body.
- Actual: both reaches `Submit` with `kind` `self`, `text` `plain`, and `richtextJson` set to the JSON document. Neither reaches `Submit` with `kind` `self`, no `text`, and an empty `richtextJson`. The client sets `richtextJson` when `'richtext' in opts`, then spreads `opts`, which copies `text` onto the same object. It does not check that exactly one body is set. The log's "neither reaches the plugin" is read as in lab 33: a body-less call that still arrives is the break.
- Impact: a JavaScript caller can submit two bodies, or a self post with no body, and get no error from the client. This run does not show which body Reddit would keep, or whether an empty self post is rejected by the host.
- Suggested fix: before `Submit()`, throw if both `text` and `richtext` are set, and if a self post has neither. Name those fields in the error. Do not spread `text` onto a request that already has `richtextJson`.
- Acceptance test: the both call throws before `Submit()` and the error includes `text` and `richtext`. The neither call throws before `Submit()`. A call with only `text` still sends `text` and does not send `richtextJson`.

## F36 — The `getTopPosts` example calls `getControversialPosts`

- Surface: `reddit.getTopPosts`. Apps use it for leaderboards and "what is popular here" lists.
- Severity: moderate. Calling `getTopPosts` still requests `sort: 'top'`. Copying the example calls `getControversialPosts` instead.
- Status: confirmed on `@devvit/reddit@0.15.6` in both `RedditClient.d.ts` and `RedditClient.js`. No posts were fetched. A search of the 2026-11-25 Discord export found no `getTopPosts` mention.
- Lab: [lab/37-top-posts-jsdoc](lab/37-top-posts-jsdoc/README.md).
- Minimal repro: open the `getTopPosts` JSDoc. Read the summary line and the example. Then read `Post.getTopPosts`.
- Expected: the summary says top. The example calls `getTopPosts`. The implementation uses the top sort.
- Actual: the summary says "Get a list of controversial posts". The example calls `reddit.getControversialPosts`. `RedditClient.getTopPosts` returns `Post.getTopPosts(options)`, and that method passes `sort: 'top'`. `getControversialPosts` passes `sort: 'controversial'`. On the same client, `getRisingPosts` says "Get a list of hot posts" while its example calls `getRisingPosts`, and `Post.getRisingPosts` calls `Listings.Rising`.
- Impact: a developer who copies the example fetches controversial posts and labels them as top. A developer who calls `getTopPosts` despite the comment still gets the top sort.
- Suggested fix: change the `getTopPosts` summary to top posts and change the example to `reddit.getTopPosts`. Change the `getRisingPosts` summary to rising posts. Leave both implementations on their current sorts.
- Acceptance test: the `getTopPosts` summary contains "top" and does not contain "controversial". Its example calls `getTopPosts`. `Post.getTopPosts` still passes `sort: 'top'`. The `getRisingPosts` summary contains "rising".

## F37 — Hot and rising examples pass a `timeframe` their types do not have

- Surface: `reddit.getHotPosts` and `reddit.getRisingPosts`. Apps use them for a live feed of a subreddit.
- Severity: moderate. The examples do not typecheck. The methods themselves were not called.
- Status: confirmed, twice, with TypeScript 7.0.2 and `@devvit/reddit@0.15.6`, `strict` on. No posts were fetched.
- Lab: [lab/38-hot-rising-type](lab/38-hot-rising-type/README.md).
- Minimal repro: typecheck the `getHotPosts` example and the `getRisingPosts` example. Both pass `timeframe: 'day'`.
- Expected: `timeframe` is part of `GetHotPostsOptions` and `GetPostsOptions`, or the examples omit it.
- Actual: `tsc` reports `timeframe` does not exist on `GetHotPostsOptions`, and does not exist on `GetPostsOptions`. `GetHotPostsOptions` adds `location`. `GetPostsOptionsWithTimeframe`, used by `getTopPosts` and `getControversialPosts`, is the type that includes `timeframe`.
- Impact: a typed app cannot copy either example. Hot and rising feeds do not take a timeframe in the type. The examples tell the reader that they do.
- Suggested fix: remove `timeframe` from the `getHotPosts` and `getRisingPosts` examples. Keep `timeframe` on `getTopPosts` and `getControversialPosts`.
- Acceptance test: both examples typecheck under `tsc --strict`. `GetHotPostsOptions` still has no `timeframe`. `GetPostsOptionsWithTimeframe` still has `timeframe`.

## F38 — User listing methods drop `sort` and `timeframe`

- Surface: `reddit.getPostsByUser`, `reddit.getCommentsByUser`, and `reddit.getCommentsAndPostsByUser`. Apps use them for a profile, a comment history, or a mixed overview.
- Severity: moderate. Each option is on the public type and on `UserWhereRequest` (`sort` and `t`). The requests leave both off.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The stub returned an empty listing. No posts or comments were fetched. A search of the 2026-11-25 Discord export found no `getPostsByUser` mention.
- Lab: [lab/40-user-posts-sort](lab/40-user-posts-sort/README.md).
- Minimal repro: call each method with `username: 'spez'`, `sort: 'new'`, and `timeframe: 'day'`. Record the `UserWhere` request.
- Expected: the request sets `sort` to `new` and `t` to `day`.
- Actual: `getPostsByUser` sends `username` `spez`, `where` `submitted`, and `limit` `1`. `getCommentsByUser` sends `where` `comments`. `getCommentsAndPostsByUser` sends `where` `overview`. None of the three requests has `sort`, `timeframe`, or `t`.
- Impact: a typed call that asks for new posts from the last day still gets the default user listing. The same drop applies to comments and to the overview.
- Suggested fix: pass `sort: opts.sort` and `t: opts.timeframe` on each `UserWhere` call when the caller set them.
- Acceptance test: a call with `sort: 'new'` and `timeframe: 'day'` reaches `UserWhere` with `sort` `new` and `t` `day`. A call that omits both still omits `sort` and `t`.

## F39 — `Post.edit` and `Comment.edit` send both bodies, and an edit with neither body still reaches the plugin

- Surface: `Post.edit` and `Comment.edit`. Apps use them to replace a post or comment body.
- Severity: moderate. A call with no body still calls `EditUserText` with `text` `''`. A call with both bodies sends both.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No post or comment was edited. `Comment.edit` was included because it builds the same `EditUserText` request.
- Lab: [lab/41-post-edit](lab/41-post-edit/README.md).
- Minimal repro: call `Post.edit` and `Comment.edit` with both `text` and `richtext`, then with only an id.
- Expected: both throws before `EditUserText`. Neither throws before `EditUserText`. The type is a union of `text` or `richtext`.
- Actual: both reaches the plugin with `text` `plain` and `richtextJson` set to the document string. Neither reaches the plugin with `text` `''` and `richtextJson` undefined. `thingId` is `t3_abc` for the post and `t1_abc` for the comment. `runAs` is `0`. The post docs say the edit runs as the app account, and the comment type says edit ignores `runAs`, so that value is expected. `CommentRequest` says that when `richtext_json` is set, `text` is ignored. After the plugin call, `Post.edit` throws `client.Info is not a function` and `Comment.edit` throws `Expected nonnullish value.`
- Impact: a JavaScript call that forgets the body still sends an empty replacement. A call that passes both sends the markdown beside the rich text. The host ignores `text` in that case. The client does not reject either call.
- Suggested fix: before `EditUserText()`, throw if both `text` and `richtext` are set, and if neither is set. Do not send `text: ''` when the caller passed no body.
- Acceptance test: the both call throws before `EditUserText()` and the error names `text` and `richtext`. The neither call throws before `EditUserText()`. A call with only `text` still sends `text` and does not send `richtextJson`.

## F40 — Listing page size 101 is forwarded as `limit`

- Surface: `reddit.getHotPosts` and `reddit.getComments`. The shared `Listing` type sends `pageSize` as the request `limit`. Apps use it to page a feed or a comment thread.
- Severity: moderate. `GetHotRequest` says the maximum `limit` is 100. The client forwards 101. `GetCommentsRequest` does not state that maximum for `limit`. The same page size is still forwarded there.
- Status: confirmed, twice for each call, on `@devvit/reddit@0.15.6`. Each stub returned an empty listing. No posts or comments were fetched. The host was not called.
- Lab: [lab/42-listing-page-size](lab/42-listing-page-size/README.md) and [lab/43-comment-page-size](lab/43-comment-page-size/README.md).
- Minimal repro: call `getHotPosts({ subredditName: 'memes', pageSize: 101 })` and read one page. Call `Comment.getComments({ postId: 't3_abc', pageSize: 101 })` and read one page.
- Expected: the `Hot` request `limit` is 100, or the call throws before `Hot`. The `Comments` request does not send `limit` 101.
- Actual: the `Hot` request keys are `g`, `limit`, `show`, and `subreddit`. `limit` is `101`. `subreddit` is `memes`. The `Comments` request sends `article` `abc` and `limit` `101`. `truncate` is absent. `Listing` defaults `pageSize` to 100 and passes `this.pageSize` as `limit` with no maximum check. `MoreChildren` clamps a later comment page to 100. That path was not called. `GetCommentsRequest` says `limit` is the maximum per sub-tree and `truncate` (range 0-50) is the total.
- Impact: a page size above the Hot maximum is sent as-is. The comment listing sends the same uncapped page size as `limit`. A host that rejects that limit fails the fetch. A host that silently caps it returns a different page than the app asked for. Neither host was measured.
- Suggested fix: in `Listing`, reject or clamp `pageSize` above 100 before the fetch. Keep the default of 100.
- Acceptance test: `getHotPosts` with `pageSize` 101 throws before `Hot`, or the `Hot` request `limit` is 100. `getComments` with `pageSize` 101 does not send `limit` 101. `pageSize` 100 still sends `limit` 100.

## F41 — `getComments` sends `pageSize` as the per-subtree limit and omits `truncate`

- Surface: `reddit.getComments`. Apps use it to read a thread.
- Severity: moderate. The JSDoc says `pageSize` is the number of comments per request. `GetCommentsRequest` says `limit` is the maximum in each sub-tree, and `truncate` (range 0-50) is the total. The request sets `limit` and omits `truncate`.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The stub returned an empty listing. No comments were fetched. A search of the 2026-11-25 Discord export found no `getComments` mention.
- Lab: [lab/44-comment-truncate](lab/44-comment-truncate/README.md).
- Minimal repro: call `Comment.getComments({ postId: 't3_abc', pageSize: 10 })` and read one page.
- Expected: the request sets `truncate` to the total the page asked for, or the JSDoc says `pageSize` is the maximum per sub-tree.
- Actual: the request keys are `article`, `comment`, `depth`, `limit`, and `sort`. `article` is `abc`. `limit` is `10`. `truncate` is absent. The example `pageSize` of 100 cannot be `truncate`, because that field's range stops at 50. One response can still include more than `pageSize` comments, because `limit` applies at each level. The host was not called.
- Impact: a caller who asks for 10 comments per request does not put a total of 10 on the request. Nested replies are capped per level instead.
- Suggested fix: change the `pageSize` description to the maximum per sub-tree. Send `truncate` only when the caller asks for a total, and keep that value in 0-50.
- Acceptance test: the `getComments` JSDoc says `pageSize` is per sub-tree. A call with `pageSize` 10 still sends `limit` 10. A documented total, if one is added, arrives as `truncate` and is not above 50.

## F42 — `tempBanConversation` forwards a duration above 999 days

- Surface: `reddit.modMail.tempBanConversation`. Apps use it to turn a modmail ban into a temporary ban.
- Severity: moderate. The method and `TempBanRequest` both say the maximum duration is 999 days. The client forwards 1000.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No user was banned. The host was not called. A search of the 2026-11-25 Discord export found no `tempBanConversation` mention.
- Lab: [lab/45-temp-ban-duration](lab/45-temp-ban-duration/README.md).
- Minimal repro: call `tempBanConversation({ conversationId: 'abcdef', duration: 1000 })`.
- Expected: the call throws before `TempBan`, and the error says 999.
- Actual: `TempBan` receives `conversationId` `abcdef` and `duration` `1000`. The request keys are those two names. The JS field is `conversationId`, which matches `TempBanRequest`.
- Impact: a ban length the docs forbid is sent as-is. A host that rejects it fails the action. A host that clamps or accepts it does not match the documented maximum. Neither was measured.
- Suggested fix: reject a `duration` above 999, or below 1, before `TempBan()`. Keep 999.
- Acceptance test: `duration` 1000 throws before `TempBan` and the error includes `999`. `duration` 42 still sends `42`. `duration` 999 still sends `999`.

## F43 — `muteConversation` forwards 24 hours

- Surface: `reddit.modMail.muteConversation`. Apps use it to mute the non-mod user on a modmail conversation.
- Severity: moderate. The method, the type, and `MuteConversationRequest` allow only 72, 168, or 672 hours. A JavaScript call still sends 24.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No user was muted. The host was not called. The TypeScript parameter is `72 | 168 | 672`, so a typed call cannot pass 24. A search of the 2026-11-25 Discord export found no `muteConversation` mention.
- Lab: [lab/46-mute-hours](lab/46-mute-hours/README.md).
- Minimal repro: call `muteConversation({ conversationId: 'abcdef', numHours: 24 })` from JavaScript.
- Expected: the call throws before `MuteConversation`.
- Actual: `MuteConversation` receives `conversationId` `abcdef` and `numHours` `24`. The request keys are those two names.
- Impact: a mute length outside the allowed set is sent as-is when the caller is not checked by TypeScript. A host that rejects it fails the action. A host that accepts it mutes for a length the docs forbid. Neither was measured.
- Suggested fix: reject `numHours` unless it is 72, 168, or 672 before `MuteConversation()`.
- Acceptance test: `numHours` 24 throws before `MuteConversation` and the error names the three allowed values. `numHours` 72 still sends `72`.

## F44 — A subreddit ban forwards duration 0 and 1000, and a 101-character reason

- Surface: `reddit.banUser` and `subreddit.banUser`. Both call `User.createRelationship`, which calls `Users.Friend`. Apps use this to ban a user from a community.
- Severity: moderate. `FriendRequest` says `duration` is an integer between 1 and 999, and `banReason` is no longer than 100 characters. The client forwards 0, 1000, and 101.
- Status: confirmed, twice for each call, on `@devvit/reddit@0.15.6`. No user was banned. The host was not called. A search of the 2026-11-25 Discord export found no `banReason` mention.
- Lab: [lab/47-ban-limits](lab/47-ban-limits/README.md) and [lab/49-ban-duration-zero](lab/49-ban-duration-zero/README.md).
- Minimal repro: call `User.createRelationship` with `type` `banned`, `duration` 1000, and a `banReason` of 101 characters. Call it again with `duration` 0 and `banReason` `spam`.
- Expected: both calls throw before `Friend`.
- Actual: the first `Friend` request has `duration` 1000 and `banReason` of length 101. The second has `duration` 0 and `banReason` `spam`. Both use `type` `banned`, `subreddit` `testsub`, and `name` `spez`. `reddit.banUser` copies `options.duration` and `options.reason` onto those two fields.
- Impact: a ban length outside 1–999, and a reason the request type forbids, are sent as-is. A host that rejects them fails the ban. A host that stores them keeps a ban the docs do not allow. Neither was measured.
- Suggested fix: reject `duration` outside 1–999 and `banReason` longer than 100 characters before `Friend()`.
- Acceptance test: `duration` 0 and `duration` 1000 throw before `Friend`, and the error includes `1` and `999`. A `banReason` of 101 characters throws before `Friend` and the error includes `100`. `duration` 1 with a reason of 100 characters still reaches `Friend`.

## F45 — A subreddit ban forwards a 301-character note

- Surface: `reddit.banUser` and `User.createRelationship`. Apps use the note as the private mod record on a ban.
- Severity: moderate. `FriendRequest` says `note` is no longer than 300 characters. The client forwards 301.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No user was banned. The host was not called. The same call used `duration` 1 and `banReason` `spam`, both inside the documented limits.
- Lab: [lab/48-ban-note](lab/48-ban-note/README.md).
- Minimal repro: call `User.createRelationship` with `type` `banned`, `duration` 1, `banReason` `spam`, and a `note` of 301 characters.
- Expected: the call throws before `Friend`.
- Actual: `Friend` receives `note` of length 301, `duration` 1, and `banReason` `spam`. `name` is `spez` and `type` is `banned`. `reddit.banUser` copies `options.note` onto that field.
- Impact: a mod note the request type forbids is sent as-is. A host that rejects it fails the ban. A host that stores it keeps a note longer than the documented cap. Neither was measured.
- Suggested fix: reject a `note` longer than 300 characters before `Friend()`.
- Acceptance test: a `note` of 301 characters throws before `Friend` and the error includes `300`. A `note` of 300 characters still reaches `Friend`.

## F46 — A user flair template forwards text of 65 characters

- Surface: `reddit.createUserFlairTemplate`. It calls `FlairTemplate.createUserFlairTemplate`, which calls `Flair.FlairTemplate`. Apps use it to add a user flair template.
- Severity: moderate. The request says `text` is no longer than 64 characters. The client forwards 65.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No template was created on the host. A search of the 2026-11-25 Discord export found no `FlairTemplate` mention.
- Lab: [lab/50-flair-text](lab/50-flair-text/README.md).
- Minimal repro: call `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub` and `text` of 65 characters.
- Expected: the call throws before `FlairTemplate`.
- Actual: the request `text` length is 65. `subreddit` is `testsub`. `flairType` is `USER_FLAIR`. `maxEmojis` is 10, which is inside the documented 1–10 range.
- Impact: flair text the request type forbids is sent as-is. A host that rejects it fails template creation. A host that stores it keeps a label longer than 64 characters. Neither was measured.
- Suggested fix: reject `text` longer than 64 characters before `FlairTemplate()`.
- Acceptance test: `text` of 65 characters throws before `FlairTemplate` and the error includes `64`. `text` of 64 characters still reaches `FlairTemplate`.

## F47 — A user flair template forwards `maxEmojis` 0 and 11

- Surface: `reddit.createUserFlairTemplate`. It calls `FlairTemplate.createUserFlairTemplate`, which calls `Flair.FlairTemplate`. Apps use it to cap emoji in a user flair template.
- Severity: moderate. `FlairTemplateRequest` says `maxEmojis` is an integer between 1 and 10. The type is `number`, so TypeScript accepts 0 and 11. The client forwards both.
- Status: confirmed, twice for each call, on `@devvit/reddit@0.15.6`. No template was created on the host. A search of the 2026-11-25 Discord export found no `maxEmojis` mention.
- Lab: [lab/51-flair-emojis](lab/51-flair-emojis/README.md) and [lab/52-flair-emoji-zero](lab/52-flair-emoji-zero/README.md).
- Minimal repro: call `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub`, `text` `hi`, and `maxEmojis` 11. Call it again with `maxEmojis` 0.
- Expected: both calls throw before `FlairTemplate`.
- Actual: the first request `maxEmojis` is 11. The second is 0. Both use `text` `hi` and `subreddit` `testsub`. The client default of 10 applies only when `maxEmojis` is omitted. It does not replace 0.
- Impact: an emoji cap outside 1–10 is sent as-is. A host that rejects it fails template creation. A host that stores 0 allows no emoji, and a host that stores 11 allows more than the documented maximum. Neither was measured.
- Suggested fix: reject `maxEmojis` outside 1–10 before `FlairTemplate()`. Keep the default of 10.
- Acceptance test: `maxEmojis` 0 and `maxEmojis` 11 throw before `FlairTemplate`, and the error includes `1` and `10`. An omitted `maxEmojis` still sends `10`. `maxEmojis` 1 still sends `1`.

## F48 — A user flair template forwards background color `nope`

- Surface: `reddit.createUserFlairTemplate`. It calls `FlairTemplate.createUserFlairTemplate`, which calls `Flair.FlairTemplate`.
- Severity: moderate. `FlairTemplateRequest` says `background_color` is a 6-digit hex color. `asFlairBackgroundColor` accepts `transparent` or `#` plus six hex digits, and that check runs when reading the response. The outgoing request is not checked. `CreateFlairTemplateOptions.backgroundColor` is typed as `string`.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No template was created on the host.
- Lab: [lab/53-flair-color](lab/53-flair-color/README.md).
- Minimal repro: call `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub`, `text` `hi`, and `backgroundColor` `nope`.
- Expected: the call throws before `FlairTemplate`.
- Actual: the request `backgroundColor` is `nope`. `text` is `hi`. `subreddit` is `testsub`. The stub returned `transparent` so the response parser could finish.
- Impact: a background color the client itself rejects on the way back is still sent. A host that rejects it fails template creation. A host that stores it keeps a color the client cannot read back. Neither was measured.
- Suggested fix: run `asFlairBackgroundColor` on the caller value before `FlairTemplate()`.
- Acceptance test: `backgroundColor` `nope` throws before `FlairTemplate` and the error includes `Invalid flair background color`. `backgroundColor` `#FFC0CB` and `transparent` still reach `FlairTemplate`.

## F49 — A user flair template forwards text color `blue`

- Surface: `reddit.createUserFlairTemplate`. It calls `FlairTemplate.createUserFlairTemplate`, which calls `Flair.FlairTemplate`.
- Severity: moderate. `asFlairTextColor` allows only `light` and `dark`, and that check runs when reading the response. The type is `'light' | 'dark'`. A JavaScript call still sends `blue`.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No template was created on the host.
- Lab: [lab/54-flair-text-color](lab/54-flair-text-color/README.md).
- Minimal repro: call `FlairTemplate.createUserFlairTemplate` from JavaScript with `subredditName` `testsub`, `text` `hi`, and `textColor` `blue`.
- Expected: the call throws before `FlairTemplate`.
- Actual: the request `textColor` is `blue`. `text` is `hi`. `subreddit` is `testsub`. The stub returned `textColor` `dark` so the response parser could finish.
- Impact: a text color the client itself rejects on the way back is still sent when the caller is not checked by TypeScript. A host that stores it keeps a color the client cannot read back. The host was not called.
- Suggested fix: run `asFlairTextColor` on the caller value before `FlairTemplate()`.
- Acceptance test: `textColor` `blue` throws before `FlairTemplate` and the error includes `Invalid flair text color`. `textColor` `dark` still reaches `FlairTemplate`.

## F50 — A private message forwards a 101-character subject

- Surface: `reddit.sendPrivateMessage`. It calls `PrivateMessage.send`, which calls `PrivateMessages.Compose`. Apps use it to message a user.
- Severity: moderate. `ComposeRequest` says `subject` is no longer than 100 characters. The client forwards 101.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No message was sent. The host was not called. A search of the 2026-11-25 Discord export found `sendPrivateMessage` mentions about when to use the method, not about subject length.
- Lab: [lab/55-pm-subject](lab/55-pm-subject/README.md).
- Minimal repro: call `reddit.sendPrivateMessage` with `to` `spez`, `text` `hello`, and a `subject` of 101 characters.
- Expected: the call throws before `Compose`.
- Actual: `Compose` receives `to` `spez`, `text` `hello`, `fromSr` `''`, and `subject` of length 101. `PrivateMessage.sendAsSubreddit` copies `subject` the same way. That method was not called.
- Impact: a subject the request type forbids is sent as-is. A host that rejects it fails the message. A host that stores it keeps a subject longer than 100 characters. Neither was measured.
- Suggested fix: reject a `subject` longer than 100 characters before `Compose()`.
- Acceptance test: a `subject` of 101 characters throws before `Compose` and the error includes `100`. A `subject` of 100 characters still reaches `Compose`.

## F51 — A modmail conversation forwards a 101-character subject

- Surface: `reddit.modMail.createConversation`. It calls `NewModmail.CreateConversation`. Apps use it to open a modmail thread.
- Severity: moderate. The method and `CreateConversationRequest` both say `subject` is at most 100 characters. The client forwards 101.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No message was sent. The host was not called.
- Lab: [lab/56-modmail-subject](lab/56-modmail-subject/README.md).
- Minimal repro: call `createConversation` with `subredditName` `askReddit`, `body` `hello`, `to` `null`, and a `subject` of 101 characters.
- Expected: the call throws before `CreateConversation`.
- Actual: the request `subject` length is 101. `srName` is `askReddit`. `body` is `hello`. `isAuthorHidden` is `false`. `to` is present and `undefined`, because a caller `to` of `null` is written as `undefined`.
- Impact: a subject the request type forbids is sent as-is. A host that rejects it fails the conversation. A host that stores it keeps a subject longer than 100 characters. Neither was measured.
- Suggested fix: reject a `subject` longer than 100 characters before `CreateConversation()`.
- Acceptance test: a `subject` of 101 characters throws before `CreateConversation` and the error includes `100`. A `subject` of 100 characters still reaches `CreateConversation`.

## F52 — A modmail conversation list forwards `limit` 0 and 101

- Surface: `reddit.modMail.getConversations`. It calls `NewModmail.GetConversations`. Apps use it to list modmail.
- Severity: moderate. `GetConversationsRequest` says `limit` is an integer between 1 and 100. The default in that comment is 25. The client forwards 0 and 101.
- Status: confirmed, twice for each call, on `@devvit/reddit@0.15.6`. The stub returned no conversations. The host was not called.
- Lab: [lab/57-modmail-limit](lab/57-modmail-limit/README.md) and [lab/58-modmail-limit-zero](lab/58-modmail-limit-zero/README.md).
- Minimal repro: call `getConversations({ limit: 101 })`. Call it again with `limit` 0.
- Expected: both calls throw before `GetConversations`, or the request `limit` is inside 1–100.
- Actual: the first request `limit` is 101. The second is 0. On the first call, `after`, `entity`, `sort`, and `state` are present and `undefined` because the caller omitted them.
- Impact: a page size outside 1–100 is sent as-is. A host that rejects it fails the list. A host that caps it returns a different page than the app asked for. Neither was measured.
- Suggested fix: reject `limit` outside 1–100 before `GetConversations()`. Use 25 when the caller omits it, matching the request comment.
- Acceptance test: `limit` 0 and `limit` 101 throw before `GetConversations`, and the error includes `1` and `100`. `limit` 25 still sends `25`. `limit` 1 still sends `1`.

## F53 — A modmail conversation list forwards `sort` `hot`

- Surface: `reddit.modMail.getConversations`. It calls `NewModmail.GetConversations`. Apps use the sort to order a modmail inbox.
- Severity: moderate. The type and `GetConversationsRequest` allow only `recent`, `mod`, `user`, and `unread`. A JavaScript call still sends `hot`.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The stub returned no conversations. The host was not called. A search of the 2026-11-25 Discord export found no `getConversations` mention.
- Lab: [lab/59-modmail-sort](lab/59-modmail-sort/README.md).
- Minimal repro: call `getConversations({ sort: 'hot' })` from JavaScript.
- Expected: the call throws before `GetConversations`.
- Actual: the request `sort` is `hot`. `limit` is `undefined` because the caller omitted it.
- Impact: a sort the type forbids is sent as-is when the caller is not checked by TypeScript. A host that rejects it fails the list. A host that ignores it returns a different order than the app asked for. Neither was measured.
- Suggested fix: reject `sort` unless it is `recent`, `mod`, `user`, or `unread` before `GetConversations()`.
- Acceptance test: `sort` `hot` throws before `GetConversations` and the error names the four allowed values. `sort` `recent` still sends `recent`.

## F54 — A modmail conversation list forwards `state` `nope`

- Surface: `reddit.modMail.getConversations`. It calls `NewModmail.GetConversations`. Apps use the state to filter a modmail inbox.
- Severity: moderate. The type and `GetConversationsRequest` allow a fixed set of state names. `nope` is not one of them. A JavaScript call still sends it.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The stub returned no conversations. The host was not called.
- Lab: [lab/60-modmail-state](lab/60-modmail-state/README.md).
- Minimal repro: call `getConversations({ state: 'nope' })` from JavaScript.
- Expected: the call throws before `GetConversations`.
- Actual: the request `state` is `nope`.
- Impact: a filter the type forbids is sent as-is when the caller is not checked by TypeScript. A host that rejects it fails the list. A host that ignores it returns an unfiltered page. Neither was measured.
- Suggested fix: reject `state` unless it is one of `all`, `new`, `inprogress`, `archived`, `appeals`, `join_requests`, `highlighted`, `mod`, `notifications`, `inbox`, `filtered`, or `default` before `GetConversations()`.
- Acceptance test: `state` `nope` throws before `GetConversations`. `state` `new` still sends `new`.

## F55 — A subreddit settings update forwards a 101-character title

- Surface: `subreddit.updateSettings`. It calls `Subreddits.SiteAdmin`. Apps use it to rename a community.
- Severity: moderate. The `SiteAdmin` request says `title` is no longer than 100 characters. The client forwards 101.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No subreddit was changed. The host was not called.
- Lab: [lab/61-subreddit-title](lab/61-subreddit-title/README.md).
- Minimal repro: build a `Subreddit` and call `updateSettings` with a `title` of 101 characters.
- Expected: the call throws before `SiteAdmin`.
- Actual: the request `title` length is 101. `sr` is `t5_2qjpg`. `name` is `testsub`. `type` is `public`.
- Impact: a title the request type forbids is sent as-is. A host that rejects it fails the update. A host that stores it keeps a title longer than 100 characters. Neither was measured.
- Suggested fix: reject a `title` longer than 100 characters before `SiteAdmin()`.
- Acceptance test: a `title` of 101 characters throws before `SiteAdmin` and the error includes `100`. A `title` of 100 characters still reaches `SiteAdmin`.

## F56 — A subreddit settings update forwards `type` `nope`

- Surface: `subreddit.updateSettings`. It calls `Subreddits.SiteAdmin`. Apps use it to change a community's visibility.
- Severity: moderate. The `SiteAdmin` request says `type` is one of `gold_restricted`, `archived`, `restricted`, `private`, `employees_only`, `gold_only`, `public`, or `user`. JavaScript still sends `nope`.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No subreddit was changed. The host was not called.
- Lab: [lab/62-subreddit-type](lab/62-subreddit-type/README.md).
- Minimal repro: build a `Subreddit` and call `updateSettings({ type: 'nope' })` from JavaScript.
- Expected: the call throws before `SiteAdmin`.
- Actual: the request `type` is `nope`. `sr` is `t5_2qjpg`. `name` is `testsub`. `title` stays `Old`.
- Impact: a type the request does not list is sent as-is. A host that rejects it fails the update. A host that stores it can set a type the client cannot read back. Neither was measured. TypeScript's `SubredditType` union rejects `nope`, so this is the JavaScript path.
- Suggested fix: reject `type` unless it is one of those eight names before `SiteAdmin()`.
- Acceptance test: `type` `nope` throws before `SiteAdmin`. `type` `public` still sends `public`.

## F57 — A subreddit settings update forwards a 501-character header title

- Surface: `subreddit.updateSettings`. It calls `Subreddits.SiteAdmin`. Apps use `headerTitle` for the community header.
- Severity: moderate. The `SiteAdmin` request says `header_title` is no longer than 500 characters. The client forwards 501.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. No subreddit was changed. The host was not called. A search of the 2026-11-25 Discord export found no `headerTitle` or `header_title` mention.
- Lab: [lab/63-header-title](lab/63-header-title/README.md).
- Minimal repro: build a `Subreddit` and call `updateSettings` with a `headerTitle` of 501 characters.
- Expected: the call throws before `SiteAdmin`.
- Actual: the request `headerTitle` length is 501. `sr` is `t5_2qjpg`.
- Impact: a header title the request type forbids is sent as-is. A host that rejects it fails the update. A host that stores it keeps a header longer than 500 characters. Neither was measured.
- Suggested fix: reject a `headerTitle` longer than 500 characters before `SiteAdmin()`.
- Acceptance test: a `headerTitle` of 501 characters throws before `SiteAdmin` and the error includes `500`. A `headerTitle` of 500 characters still reaches `SiteAdmin`.

## Fixed since the July 2026 report

- App name length. The configuration page and the schema both say 3–20. Length 20 parses. Length 21 fails with `name does not meet maximum length of 20`. Do not resubmit the 16-vs-20 finding.
- `devvit build` is no longer recommended. The command is still absent (`Command build not found`), and so is `devvit validate`. The page now says playtest, upload, and publish validate the config. Those commands can upload. A local non-mutating validator is still missing; it is not listed as its own finding until we hit a bad config that is expensive to discover.

- `@devvit/test@0.15.6` no longer downloads or vendors Redis. A clean install audits 0 vulnerabilities and uses `ioredis-mock`. Do not resubmit the July native-build or `redis-memory-server` audit findings. `vitest@4.1.0` (the package's own devDependency) and `vitest@4.1.10` crash npm 10.9.9 with `edgesOut` in a clean directory. `vitest@5.1.2`, which the `vitest: "*"` peer installs, does not. That crash is npm's peer walk, not a Devvit runtime failure. The testing guide does not pin 4.1.10.

## Not yet findings
- Docs say unpublished Redis installs cap at 100 MB and published installs at 5 GB. A separate quota notice in the November support export cited 7 GB. Not reproduced here, and the raw message is not part of this repo.
- Hosted playtest, log streaming, and a real WebSocket are untested. No logged-in browser session is available for iframe checks. The in-memory `realtime.send` path and the client `connectRealtime` filter were exercised in lab 08. Host delivery of those messages was not.
