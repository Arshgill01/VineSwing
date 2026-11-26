# Findings

Ranked by (impact on a broad class of apps) × (strength of evidence). Re-checked on Devvit 0.15.6, Linux, Node v22.23.5. Rank rebuilt 2026-11-26: unchecked request fields are one Low finding, F58. July 2026 Fallstack notes are leads, not results.

Evidence boundary: this VM has no logged-in Reddit browser session. Nothing below depends on an in-Reddit iframe.

## Rank

| Rank | ID | One line | Severity | Status |
| --- | --- | --- | --- | --- |
| 1 | F1 | Transaction reads discard the value the guide tells you to parse | High | Confirmed on host 2026-11-26 |
| 2 | F8 | Testing guide's first Redis sample throws; `txn.get` before `multi()` throws too | High | Confirmed |
| 3 | F11 | Score `zRange`, and a transaction rank range, stop at 1000 members | High | Confirmed on host 2026-11-26 |
| 4 | F12 | Realtime client rejects the documented channel names and steals suffix channels | High | Server send ok on host 2026-11-26. Client connect not opened |
| 5 | F15 | A global boolean stored as the string `"false"` is read back as `true` | High | Confirmed on host 2026-11-26 |
| 6 | F69 | `set` with `xx` on a missing key creates it and returns `OK` | High | Confirmed on host 2026-11-26. Harness does not create it |
| 7 | F7 | `@devvit/test` still cannot set `context.postId` on a real route | High | Confirmed |
| 8 | F2 | New-app quickstart, READMEs, engines, and scripts disagree | High | Confirmed |
| 9 | F14 | Settings page's secret examples are rejected, and the error does not say why | High | Confirmed |
| 10 | F6 | Every current starter audits high through `@devvit/cli` | High | Confirmed |
| 11 | F68 | `devvit new` on a remote machine waits for a localhost redirect | Moderate | Confirmed (CLI). Portal does not show a code |
| 12 | F38 | User listing methods drop `sort` and `timeframe` | Moderate | Confirmed (client). No posts fetched |
| 13 | F41 | `getComments` sends `pageSize` as the per-subtree limit and omits `truncate` | Moderate | Confirmed (client). No comments fetched |
| 14 | F62 | `getComments` drops a comment whose depth equals the requested depth | Moderate | Confirmed (client). Plugin returned the comment |
| 15 | F18 | A cache TTL under 5 seconds is rewritten to 5 seconds | Moderate | Confirmed on host 2026-11-26 |
| 16 | F10 | `set` with a past expiration Date keeps the key for 1 second | Moderate | Confirmed on host 2026-11-26. `expireTime` was 0 |
| 17 | F66 | A failed `set` with `nx` returns an empty string | Moderate | Confirmed on host 2026-11-26 for `nx` |
| 18 | F67 | `set` with both `nx` and `xx` overwrites the key | Moderate | Confirmed (harness). Host not called |
| 19 | F63 | `hIncrBy` and `incrBy` store `1.5` as `1` | Moderate | Confirmed on host 2026-11-26 |
| 20 | F64 | `approve()` leaves `spam` true on the post and the comment | Moderate | Same object stays spam on host. Fresh read is not spam |
| 21 | F59 | `mGet` and `hMGet` turn an empty string into null | Moderate | Confirmed on host 2026-11-26. `get` keeps `""` |
| 22 | F65 | `del` and `expire` drop the 0-or-1 result Redis returns | Moderate | Confirmed (harness). Host not called |
| 23 | F60 | `updateSettings` resets unexposed settings and drops `communityIcon` | Moderate | Confirmed (client). Host not measured |
| 24 | F61 | `edited` and `isEdited()` return a timestamp where the type says boolean | Moderate | Confirmed (client). Host not called |
| 25 | F29 | The forms page's first `showForm` sample throws `fields is not iterable` | Moderate | Confirmed (client). Host not observed |
| 26 | F13 | Menu-actions page's first sample omits the required `label` | Moderate | Confirmed |
| 27 | F16 | Host denies an unlisted fetch and an `http://` URL; the schema still accepts a wildcard | Moderate | Host rejects 2026-11-26. Client still forwards |
| 28 | F3 | Redis guide menu example fails the current schema | Moderate | Confirmed |
| 29 | F30 | View-modes sample entries are missing when the built HTML the page draws exists | Moderate | Confirmed (CLI). Upload skips the check |
| 30 | F31 | Omitting `post.dir` checks `public` while the Vite plugin writes `dist/client` | Moderate | Confirmed (schema and CLI). No upload |
| 31 | F32 | Vite server sample points at `index.ts` while the build output is `index.cjs` | Moderate | Confirmed (schema and CLI). No upload |
| 32 | F24 | `listOptedInUsers()` throws, and the documented cursor is rejected as an account id | Moderate | Confirmed (client and harness). Host not called |
| 33 | F34 | The `submitPost` sample calls `.build()`, and that string is not a richtext value | Moderate | Confirmed (types). No post submitted |
| 34 | F36 | The `getTopPosts` comment and example describe controversial posts | Moderate | Confirmed (docs). No posts fetched |
| 35 | F37 | Hot and rising examples pass `timeframe`, and those types do not have it | Moderate | Confirmed (types). No posts fetched |
| 36 | F28 | The config schema says `asUser` is unused, and `submitCustomPost` requires it | Moderate | Confirmed (schema and client). Host not called |
| 37 | F23 | `navigateTo` emits an ftp URL and a javascript URL | Moderate | Confirmed (client). Host dialog not observed |
| 38 | F26 | `showToast` accepts `error` and `warning` and emits them as neutral | Moderate | Confirmed (client). Host not observed |
| 39 | F20 | Payments sample is not JSON, and the product schema accepts products the page forbids | Moderate | Confirmed (schema). Host review not measured |
| 40 | F9 | Schema accepts any string as a cron schedule, including empty | Moderate | Confirmed |
| 41 | F25 | The streak sample counts a day as 26 hours and still updates a 25-hour-old post | Moderate | Confirmed (docs) |
| 42 | F4 | Same Redis page says both 30 and 20 concurrent transactions | Moderate | Confirmed (docs). Runtime cap not measured |
| 43 | F22 | External-endpoint samples read `msg.text()` when the response is `rsp` | Moderate | Confirmed (docs). No request sent |
| 44 | F5 | Live changelog stops at 0.15.4; registry latest is 0.15.6 | Moderate | Confirmed |
| 45 | F58 | Client SDKs forward values their own request types forbid | Moderate | Host accepted three rows on 2026-11-26. Flair `nope` came back `transparent` |

## Discord, top 15

Checked against the 2026-11-25 Discord export. The export has no role field, so a match is not marked staff. Known means a message describes this bug. A nearby mention of the same API is not Known.

| Rank | ID | Result |
| --- | --- | --- |
| 1 | F1 | New. No `txn.get`, `TxClient`, or `deductBalance` message. |
| 2 | F8 | New. No `must call multi` or `{ redis }` fixture message. |
| 3 | F11 | New. A 2026-08-27 message reports `zRange` by rank with `reverse` returning the wrong page size. It does not describe a score range stopping at 1000. |
| 4 | F12 | New. No `connectRealtime` or invalid-channel message. |
| 5 | F15 | New. No `cleanAppSettings` message. |
| 6 | F16 | New. Domain threads are about approval and wildcards the policy refuses. They do not describe the schema accepting those strings, or `fetch` forwarding an unlisted host and an `http://` URL. |
| 7 | F7 | New. `postId` messages are about storing a post id. None describe `@devvit/test` leaving `context.postId` null. |
| 8 | F2 | New. No `type-check` message. A 2026-06-22 Node 22 thread is a playtest upload timeout, not the quickstart versus README split. |
| 9 | F14 | New. `isSecret` messages are about the field existing or being set. None describe the sample failing because `isSecret` and `defaultValue` are combined. |
| 10 | F6 | Known. A developer on 2026-11-10 reported `npm audit` high after installing `devvit@latest`. A 2026-05-22 office-hours message already gave a `tmp` override to clear audit warnings. The export does not name `isomorphic-git`. |
| 11 | F38 | New. No `getPostsByUser` message. |
| 12 | F41 | New. The one `truncate` message is about community highlight titles, not `getComments`. |
| 13 | F18 | New. No `Cache TTL` message. |
| 14 | F10 | New. `expire` messages are about pruning and about passing milliseconds instead of seconds. None describe a past `Date` becoming a 1-second TTL. |
| 15 | F29 | New. `showForm` messages are menu forms and an iOS submit drop. None describe `fields is not iterable`. |

## F1 — `TxClient` read methods drop the plugin response

- Surface: `@devvit/redis` transactions, which shared-state games use for balances, inventory, votes, and single-winner claims.
- Severity: high. A TypeScript app fails to compile the documented example. A JavaScript app follows it and writes `NaN`.
- Status: confirmed on host 2026-11-26, on `r/breaklab_probe_dev`, with no viewer. `await txn.get` inside `multi()` is the `TxClient`. `exec()` returns `["42"]`. The key stays `"42"`. Same result as the published client. Two host lines agreed after the log included the exec payload.
- Lab: [lab/01-contract-recheck](lab/01-contract-recheck/README.md). Raw runs: [txn-get-repro.txt](lab/01-contract-recheck/evidence/txn-get-repro.txt). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: install `@devvit/redis@0.15.6`, construct `TxClient` with a plugin whose `Get` returns `{ value: "42" }`, call `txn.get(key)`, then `Number.parseInt` the result the way the [Redis guide](https://developers.reddit.com/docs/capabilities/server/redis) balance example does. Repeat once. Both runs return the client object, and the parse is `NaN`. `hGet` and `mGet` do the same. The published `get` is `await plugin.Get(...); return this`. The declaration says `get(key: string): Promise<this>` on `TxClient` and `Promise<string | undefined>` on `RedisClient`. The same `Promise<this>` pattern covers the other transaction reads (`hGet`, `mGet`, `zScore`, `zRange`, `hGetAll`, and the rest of `TxClient` in `RedisClient.d.ts`).
- Expected: `await txn.get(key)` is the current string, so a balance of `"42"` parses as `42`.
- Actual: the RPC runs, the response is ignored, and the caller receives the transaction client. `Number.parseInt` of that object is `NaN`. On the host, `sameAsTxn` was true and `exec()` was `["42"]`, so the stored string is available from `exec()` and not from the awaited `get`. Strict `tsc` on the guide's parse line reports `Argument of type 'TxClientLike' is not assignable to parameter of type 'string'` ([lab 04 typecheck](lab/04-schema-cron/evidence/deduct-typecheck.txt)).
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
- Status: confirmed on host 2026-11-26. A `Date` ten seconds in the past left the key readable on the immediate `get`. `expireTime` returned `0`, not a timestamp about one second ahead. Two seconds later `get` was `undefined`. Two runs agreed. The key was deleted.
- Lab: [lab/06-redis-ttl](lab/06-redis-ttl/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: `redis.set(key, 'v', { expiration: new Date(Date.now() - 10_000) })`, then `get` and `expireTime`.
- Expected: the key is already expired, so `get` is empty, or the call throws.
- Actual: `get` returns `"v"`. `expireTime` is about one second in the future. `RedisClient.set` does `if (expiration < 1) expiration = 1`. A one-hour Date is honored (about 3600 seconds). `expire(0)` and `expire(-1)` deleted the key in the mock only. That part is not a host claim.
- Impact: session, offer, and cooldown code that sets an absolute expiry in the past will keep serving the value for another second, and any sub-second TTL is silently lengthened.
- Suggested fix: if the computed TTL is below 1 second, delete the key or reject the call. Do not store it under a different TTL. Document the choice.
- Acceptance test: a `Date` ten seconds in the past makes the following `get` return undefined, or the `set` throws. A `Date` one hour ahead still round-trips.

## F11 — Score `zRange` silently stops at 1000 members

- Surface: Redis sorted sets. Leaderboards and matchmaking use `zRange` by score.
- Severity: high for any board with more than 1000 members. A rank range on `RedisClient` is not capped. The same rank range on `TxClient` still sends `count` 1000.
- Status: confirmed on host 2026-11-26 for the score range. On `r/breaklab_probe_dev`, `zAdd` stored 1005 members and score `zRange` from `-inf` to `+inf` with no limit returned 1000. Two runs agreed. The key was deleted. The transaction rank range was not re-run on the host.
- Lab: [lab/07-zrange-limit](lab/07-zrange-limit/README.md) and [lab/68-txn-zrange](lab/68-txn-zrange/README.md). Host score range: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: `zAdd` 1005 members, then `zRange` by score across the whole range with no limit.
- Expected: 1005 members. The caller did not set a limit.
- Actual: 1000 members, no error. `RedisClient.zRange` defaults `count` to 1000 and sends it when `by` is `score` or `lex` and `options.limit` is omitted. For a rank range it sets `count` to 0, and that call returned all 1005. `TxClient.zRange` does not clear that default. A rank range with no `by` and no `limit` reaches `ZRange` with `count` 1000 and `byScore` false, while the same call on `RedisClient` sends `count` 0. The transaction call then returns the client, which is F1. Two runs agreed. The host was not called for the transaction request.
- Impact: a leaderboard, queue, or price book past 1000 entries looks complete and is short. Rank scans do not have this cap, so two ways of reading the same set disagree.
- Suggested fix: omit the limit unless the caller passed one. If a default cap stays, throw when the set is larger, or return a cursor. Do not drop the tail.
- Acceptance test: 1005 members, `zRange` by score from `-inf` to `+inf` with no limit, returns 1005. The same call with an explicit limit still honors that limit.

## F12 — Realtime client rejects the documented channel names and steals suffix channels

- Surface: `@devvit/realtime` `connectRealtime`, which live posts use to receive `realtime.send`.
- Severity: high. The overview samples throw before a socket exists. Two channels where one name ends with the other can cross-deliver, and the longer channel can miss its own message.
- Status: confirmed on the published client, twice. On the host, `realtime.send('my-channel', { ok: true })` returned without throwing, twice, on 2026-11-26. No browser was opened, so `connectRealtime` was not re-run. The documented pair still cannot meet if the client rejects the name the server accepts.
- Lab: [lab/08-realtime](lab/08-realtime/README.md). Raw runs: [results.txt](lab/08-realtime/evidence/results.txt). Host send: [lab/88-host-probes](lab/88-host-probes/README.md).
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
- Status: confirmed on host 2026-11-26. `devvit settings set flag` stored the characters `false` as a string field. Two reads of `settings.get('flag')` on `r/breaklab_probe_dev` returned boolean `true`. Before that command, the same read was `undefined`. The raw plugin payload was not logged. The value the app receives is `true`.
- Lab: [lab/10-settings](lab/10-settings/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: call `cleanAppSettings` with an app definition `{ name: "enabled", type: "boolean" }` and a STRING field whose `stringValue` is `"false"`.
- Expected: `boolValue` is `false`.
- Actual: `boolValue` is `true`, because the code assigns `Boolean(stringValue)`. Any non-empty string is `true`, including `"false"` and `"0"`. `""` becomes `false`. A number field `"150"` becomes `150`. `"nope"` becomes `NaN`. The harness `settings.get` path did return the strings and the array the page reads. That part is not this defect.
- Impact: a global kill switch, feature flag, or moderation toggle stored as the string `"false"` is read as on. The client applies this before the app sees the value.
- Suggested fix: map `"true"` / `"1"` to `true` and `"false"` / `"0"` / `""` to `false`. Leave any other string unchanged or throw. Do not call `Boolean()` on the string.
- Acceptance test: a STRING field `"false"` on a boolean app setting becomes `boolValue: false`. `"true"` becomes `true`. `"0"` becomes `false`.

## F16 — The HTTP allowlist is not enforced where the page says it is

- Surface: `permissions.http` and `fetch`, which apps use for webhooks and third-party APIs.
- Severity: moderate. The host denies an unlisted domain and an `http://` URL, so the forbidden request does not complete. The schema still rejects `http: true` and still accepts a wildcard. The published client still forwards both requests.
- Status: host rejects, 2026-11-26, on `r/breaklab_probe_dev`. `permissions.http.domains` was `example.org` only. `https://example.com/` returned 200. That host is on the global list. `https://not-on-the-list.example/x` threw `PERMISSION_DENIED` twice. `http://example.com/` threw `Fetch access is only allowed for https URLs` twice. The client-side forward and the schema results from lab 11 are unchanged.
- Lab: [lab/11-http-allowlist](lab/11-http-allowlist/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: parse `{ permissions: { http: true } }` and `{ permissions: { http: { domains: ["*.example.com"] } } }`. Then call the server fetch polyfill for `https://not-on-the-list.example/x` and `http://example.com/api/data`, and call the webview `fetch` for `https://external-api.com/data` and a same-origin `/user-data`.
- Expected: `http: true` parses, because the page says that form still works. `*.example.com`, `https://api.example.com`, and `api.example.com/webhooks` fail. The server plugin does not receive the unlisted host or the `http://` URL. The client wrapper does not forward an external URL or a path that does not start with `/api/`.
- Actual: `http: true` fails with `permissions.http is not of a type(s) object`. The documented `domains` array parses. So do the wildcard, the protocol, the path, and `""`. The domain item schema is an unconstrained string. The server polyfill forwarded all three URLs to `Fetch`, including the unlisted host and `http://`. It never reads `permissions.http.domains`. The webview `fetch` forwarded `https://external-api.com/data` with no `Authorization` header, and forwarded `https://webview.reddit.com/user-data` with the bearer token. `/api/user-data` was forwarded too. The test harness throws the same "not allowed in tests" error for `example.com` and for the unlisted host. The testing guide already says every fetch throws until it is mocked, so that part is not a new defect. The page also says an app must request every domain even when it is globally allowed, and that the global list can be fetched by any app.
- Impact: a config the page says is valid does not validate, and a config the page says is invalid does. Server code can hand the plugin an `http://` URL or a host that was never listed. Client code can call an external URL, and a same-origin path outside `/api/` still receives the app bearer token.
- Suggested fix: accept `http: true` or remove that sentence. Reject domain strings that are not bare hostnames. Before the server plugin call, require `https` and a host in the app list or the global list. In the webview wrapper, refuse a different origin and a same-origin path that does not start with `/api/`.
- Acceptance test: `permissions.http: true` parses, or the page no longer says it does. `*.example.com`, `https://api.example.com`, and `api.example.com/webhooks` fail `parseAppConfigJson`. The server polyfill does not call `Fetch` for `http://example.com` or for a host absent from the app list and the global list. The webview `fetch` does not call through for `https://external-api.com/data` or for a same-origin `/user-data`.

## F17 — Merged into F58

Post data of 2049 bytes is a row of F58. The client stores it. On the host, 2026-11-26, both a 2048-byte JSON object and a 2049-byte JSON object were rejected. The host reported sizes 2096 and 2097 against a limit of 2000 bytes. Both posts were deleted. Lab: [lab/12-post-data](lab/12-post-data/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).


## F18 — A cache TTL under 5 seconds is rewritten to 5 seconds

- Surface: `cache()` from `@devvit/cache`, which live scores and shared reads use to avoid a fetch per player.
- Severity: moderate. The page says a TTL of about one second is the short case. The client serves that value for five seconds and does not throw.
- Status: confirmed on host 2026-11-26. `cache()` with `ttl: 1` returned the first value again two seconds later, and the loader ran once. Two runs agreed. A wait past five seconds was not measured on the host.
- Lab: [lab/13-cache](lab/13-cache/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: `cache(loader, { key, ttl: 1 })`, call it again two seconds later.
- Expected: the second call runs the loader. The page says the cached response is voided when the TTL passes, and that a one-second TTL is the short case. A `ttl` of 0 does not return the first value again.
- Actual: both calls warn `Cache TTL cannot be less than 5 seconds! Updating ttl value to 5 seconds.` The stored `expires` is 5000ms after the call. Two seconds later the first value is still returned and the loader has not run again. The same happens for `ttl: 0`. About eight seconds after the `ttl: 0` call, the loader runs and the new value is returned, so a key past the rewritten five seconds is not kept. The page's one-day sample returned `testsub` twice from one loader call. `PromiseCache.cache` multiplies `ttl` by 1000 and replaces anything under 5000 with 5000. The published JSDoc example uses `ttl: 24 * 60 * 60 * 1000` and says that expires after one day. The type says seconds, so that number is 1000 days, and the snippet is `return await` in a non-async function. The page states no maximum value size.
- Impact: a score, price, or presence cache that asks for one second is five seconds stale, and the only signal is a console warning. Copying the JSDoc example asks for 1000 days.
- Suggested fix: honor a one-second TTL, or change the page so the minimum is five seconds and `cache()` throws if the caller passes less. Fix the JSDoc example to `ttl: 24 * 60 * 60` inside an async function.
- Acceptance test: `ttl: 1` runs the loader again on a call made two seconds later. `ttl: 24 * 60 * 60` still returns the cached value one minute later. The JSDoc example typechecks.

## F19 — Merged into F58

A non-image upload, a data URL over 20 MB, and an off-Reddit image URL are a row of F58. The host was not asked. Lab: [lab/14-media](lab/14-media/README.md).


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

## F21 — Merged into F58

A 40,001-character text fallback is a row of F58. The plugin was not called. Lab: [lab/18-text-fallback](lab/18-text-fallback/README.md).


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

## F27 — Merged into F58

A 901-byte blob key is a row of F58. No object was uploaded. Lab: [lab/25-blob](lab/25-blob/README.md).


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

## F33 — Merged into F58

`submitComment` with both bodies, and with neither, is a row of F58. No comment was submitted. Lab: [lab/33-comment-body](lab/33-comment-body/README.md).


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

## F35 — Merged into F58

`submitPost` with both bodies, and with neither, is a row of F58. No post was submitted. Lab: [lab/36-post-body](lab/36-post-body/README.md).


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

## F39 — Merged into F58

`Post.edit` and `Comment.edit` with both bodies, and with neither, are a row of F58. Nothing was edited. Lab: [lab/41-post-edit](lab/41-post-edit/README.md).


## F40 — Merged into F58

`getHotPosts` and `getComments` forwarding `pageSize` 101 as `limit` is a row of F58. F41 stays separate: `pageSize` is sent as the per-subtree limit and `truncate` is omitted. Lab: [lab/42-listing-page-size](lab/42-listing-page-size/README.md) and [lab/43-comment-page-size](lab/43-comment-page-size/README.md).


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

## F42 — Merged into F58

`tempBanConversation` duration 1000 is a row of F58. No user was banned. Lab: [lab/45-temp-ban-duration](lab/45-temp-ban-duration/README.md).


## F43 — Merged into F58

`muteConversation` `numHours` 24 is a row of F58. No user was muted. Lab: [lab/46-mute-hours](lab/46-mute-hours/README.md).


## F44 — Merged into F58

Ban duration 0 and 1000, and a 101-character reason, are a row of F58. No user was banned. Lab: [lab/47-ban-limits](lab/47-ban-limits/README.md) and [lab/49-ban-duration-zero](lab/49-ban-duration-zero/README.md).


## F45 — Merged into F58

A 301-character ban note is a row of F58. No user was banned. Lab: [lab/48-ban-note](lab/48-ban-note/README.md).


## F46 — Merged into F58

Flair template text of 65 characters is a row of F58. No template was created. Lab: [lab/50-flair-text](lab/50-flair-text/README.md).


## F47 — Merged into F58

`maxEmojis` 0 and 11 are a row of F58. No template was created. Lab: [lab/51-flair-emojis](lab/51-flair-emojis/README.md) and [lab/52-flair-emoji-zero](lab/52-flair-emoji-zero/README.md).


## F48 — Merged into F58

Flair background color `nope` is a row of F58. No template was created. Lab: [lab/53-flair-color](lab/53-flair-color/README.md).


## F49 — Merged into F58

Flair text color `blue` is a row of F58. No template was created. Lab: [lab/54-flair-text-color](lab/54-flair-text-color/README.md).


## F50 — Merged into F58

A 101-character private-message subject is a row of F58. No message was sent. Lab: [lab/55-pm-subject](lab/55-pm-subject/README.md).


## F51 — Merged into F58

A 101-character modmail subject is a row of F58. No message was sent. Lab: [lab/56-modmail-subject](lab/56-modmail-subject/README.md).


## F52 — Merged into F58

Modmail `limit` 0 and 101 are a row of F58. No conversations were fetched. Lab: [lab/57-modmail-limit](lab/57-modmail-limit/README.md) and [lab/58-modmail-limit-zero](lab/58-modmail-limit-zero/README.md).


## F53 — Merged into F58

Modmail `sort` `hot` is a row of F58. No conversations were fetched. Lab: [lab/59-modmail-sort](lab/59-modmail-sort/README.md).


## F54 — Merged into F58

Modmail `state` `nope` is a row of F58. No conversations were fetched. Lab: [lab/60-modmail-state](lab/60-modmail-state/README.md).


## F55 — Merged into F58

Lab 61, a 101-character subreddit title, is a row of F58. It does not have its own finding. No subreddit was changed. Lab: [lab/61-subreddit-title](lab/61-subreddit-title/README.md).


## F56 — Merged into F58

Lab 62, subreddit `type` `nope`, is a row of F58. Same mechanism as lab 61. No subreddit was changed. Lab: [lab/62-subreddit-type](lab/62-subreddit-type/README.md).


## F57 — Merged into F58

Lab 63, a 501-character header title, is a row of F58. Same mechanism as lab 61. No subreddit was changed. Lab: [lab/63-header-title](lab/63-header-title/README.md).


## F58 — `@devvit/reddit` and the client SDKs don't validate requests against their own types or documented limits

- Surface: `@devvit/reddit` and the other client SDKs, on the way into a plugin call.
- Severity: moderate. The client still forwards values its types forbid. On the host, `getConversations({ limit: 101 })` returned 4 conversations and did not throw, `getHotPosts` with `pageSize` 101 returned an empty page and did not throw, and a flair template with background `nope` was created with `backgroundColor` `transparent`. The template was deleted. The post-data row is the opposite: the host rejects it. These three calls are enough to move this off Low. It stays the last rank because the reads may have been clamped and the only stored change was a color rewritten to `transparent`.
- Status: three rows confirmed on host 2026-11-26, on `r/breaklab_probe_dev`. `getConversations({ limit: 101 })` returned 4 conversations and did not throw. `getHotPosts({ pageSize: 101 })` returned 0 posts and did not throw. `createPostFlairTemplate` with `backgroundColor: 'nope'` returned `transparent`, and that template was deleted. `setPostData` of 2048 and 2049 JSON bytes was rejected, as recorded above. The other rows are still unmeasured.
- What would raise it: a host response that accepts the bad value, or a host error the client swallows. Until then this stays low.
- Suggested fix: check the request's own limits and enums in the client before the plugin call, and use the same checks in `@devvit/test`.
- Acceptance test: one row below throws before the plugin and names the limit. The in-range value still reaches the plugin. Do not add a new finding id for another field on this mechanism.

F41 is not in this table. `getComments` sends `pageSize` as the per-subtree `limit` and omits `truncate`. That is a different bug from an uncapped number.

| Old ID | Method | Value sent | Documented or typed limit | Lab |
| --- | --- | --- | --- | --- |
| F17 | `setPostData` | JSON of 2048 and 2049 bytes | page says 2KB. Host limit message says 2000 bytes, and it counted 2096 and 2097 | [lab/12-post-data](lab/12-post-data/README.md), [lab/88-host-probes](lab/88-host-probes/README.md) |
| F19 | `media.upload` and rich-text image | `type: 'pdf'`, data URL over 20 MB, `example.com` image | image or gif, 20 MB, Reddit-hosted | [lab/14-media](lab/14-media/README.md) |
| F21 | text fallback | 40,001 characters | 40,000 | [lab/18-text-fallback](lab/18-text-fallback/README.md) |
| F27 | blob object key | 901 bytes | 900 bytes | [lab/25-blob](lab/25-blob/README.md) |
| F33 | `submitComment` | both bodies, and neither | `text` or `richtext`, not both | [lab/33-comment-body](lab/33-comment-body/README.md) |
| F35 | `submitPost` | both bodies, and neither | `text` and `richtext_json` cannot both be set | [lab/36-post-body](lab/36-post-body/README.md) |
| F39 | `Post.edit`, `Comment.edit` | both bodies, and neither | `text` or `richtext` | [lab/41-post-edit](lab/41-post-edit/README.md) |
| F40 | `getHotPosts`, `getComments` | `pageSize` 101 as `limit` | `GetHotRequest` maximum 100. Host `getHotPosts` did not throw and returned 0 posts | [lab/42-listing-page-size](lab/42-listing-page-size/README.md), [lab/43-comment-page-size](lab/43-comment-page-size/README.md), [lab/88-host-probes](lab/88-host-probes/README.md) |
| F42 | `tempBanConversation` | duration 1000 | maximum 999 days | [lab/45-temp-ban-duration](lab/45-temp-ban-duration/README.md) |
| F43 | `muteConversation` | `numHours` 24 | 72, 168, or 672 | [lab/46-mute-hours](lab/46-mute-hours/README.md) |
| F44 | `banUser` | duration 0 and 1000; reason length 101 | duration 1–999; reason at most 100 | [lab/47-ban-limits](lab/47-ban-limits/README.md), [lab/49-ban-duration-zero](lab/49-ban-duration-zero/README.md) |
| F45 | `banUser` note | 301 characters | at most 300 | [lab/48-ban-note](lab/48-ban-note/README.md) |
| F46 | `createUserFlairTemplate` text | 65 characters | at most 64 | [lab/50-flair-text](lab/50-flair-text/README.md) |
| F47 | `createUserFlairTemplate` `maxEmojis` | 0 and 11 | integer 1–10 | [lab/51-flair-emojis](lab/51-flair-emojis/README.md), [lab/52-flair-emoji-zero](lab/52-flair-emoji-zero/README.md) |
| F48 | `createUserFlairTemplate` background | `nope` | 6-digit hex or `transparent`. Host created the template and `backgroundColor` was `transparent`. Deleted afterwards | [lab/53-flair-color](lab/53-flair-color/README.md), [lab/88-host-probes](lab/88-host-probes/README.md) |
| F49 | `createUserFlairTemplate` text color | `blue` | `light` or `dark` | [lab/54-flair-text-color](lab/54-flair-text-color/README.md) |
| F50 | `sendPrivateMessage` subject | 101 characters | at most 100 | [lab/55-pm-subject](lab/55-pm-subject/README.md) |
| F51 | `createConversation` subject | 101 characters | at most 100 | [lab/56-modmail-subject](lab/56-modmail-subject/README.md) |
| F52 | `getConversations` limit | 0 and 101 | integer 1–100. Host `limit: 101` did not throw and returned 4 conversations | [lab/57-modmail-limit](lab/57-modmail-limit/README.md), [lab/58-modmail-limit-zero](lab/58-modmail-limit-zero/README.md), [lab/88-host-probes](lab/88-host-probes/README.md) |
| F53 | `getConversations` sort | `hot` | `recent`, `mod`, `user`, `unread` | [lab/59-modmail-sort](lab/59-modmail-sort/README.md) |
| F54 | `getConversations` state | `nope` | fixed state list | [lab/60-modmail-state](lab/60-modmail-state/README.md) |
| F55 | `updateSettings` title | 101 characters | at most 100 | [lab/61-subreddit-title](lab/61-subreddit-title/README.md) |
| F56 | `updateSettings` type | `nope` | eight named types | [lab/62-subreddit-type](lab/62-subreddit-type/README.md) |
| F57 | `updateSettings` header title | 501 characters | at most 500 | [lab/63-header-title](lab/63-header-title/README.md) |

## F59 — `mGet` and `hMGet` turn an empty string into null

- Surface: `redis.mGet` and `redis.hMGet` on `@devvit/redis`. Apps use them to read several keys or hash fields at once. `redis.get` is the single-key read.
- Severity: moderate. A stored empty string comes back as missing. `get` of the same plugin value stays `""`.
- Status: confirmed, twice, on `@devvit/redis@0.15.6`, and twice on `r/breaklab_probe_dev` at `v0.0.1.37`. A stored `""` came back from `get` as `""` and from `mGet` as `[null]`. `hGet` was `""` and `hMGet` was `[null]`. The keys were missing on the cleanup read. A search of the 2026-11-25 Discord export found no `mGet` or `hMGet` mention. Lab 75 then stored `""` with `hSet` on the test harness: `hGet` stayed `""`, `hGetAll` kept the field, and `hMGet` was `[null]`. Rank 21.
- Lab: [lab/67-mget-empty](lab/67-mget-empty/README.md). Harness check: [lab/75-hget-empty](lab/75-hget-empty/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: stub `Get` to return `{ value: "" }`, `MGet` to return `{ values: ["", "kept"] }`, and `HMGet` to return `{ values: [""] }`. Call `redis.get`, `redis.mGet`, and `redis.hMGet`.
- Expected: `get` is `""`. `mGet` is `["", "kept"]`. `hMGet` is `[""]`.
- Actual: `get` is `""`. `mGet` is `[null, "kept"]`. `hMGet` is `[null]`. `mGet` and `hMGet` use `value || null`. `get` and `hGet` use `value ?? undefined`. The test mock encodes a missing Redis value as `""` before the client sees it, so on that path a missing key and an empty string become the same `null`.
- Impact: a blank name, an empty note, or a cleared field read with `mGet` or `hMGet` looks absent. Code that treats `null` as "not set" can overwrite a value the app stored on purpose. `get` of that same key still returns `""`.
- Suggested fix: keep `""`. Map a missing value to `null` only when the plugin marks it missing, the way `get` already separates `""` from nil.
- Acceptance test: `mGet` of a plugin value `["", "kept"]` returns `["", "kept"]`. `hMGet` of `[""]` returns `[""]`. `get` of `""` still returns `""`.

## F60 — `updateSettings` sends a SiteAdmin body that is not the merged settings

- Surface: `Subreddit.updateSettings` on `@devvit/reddit`. The method comment says current settings are the base and omitted fields stay unchanged.
- Severity: moderate. The request can turn off settings the caller did not pass, and it can omit a setting the caller did pass. The host was not called, so this run did not change a subreddit.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The plugin was stubbed. Known. The 2026-11-25 export has support tickets about `updateSettings` changing settings the call did not pass, and about `communityIcon` not changing the icon. No message text is copied here.
- Lab: [lab/71-update-settings-defaults](lab/71-update-settings-defaults/README.md).
- Minimal repro: stub `SubredditAbout` with `allowImages: true` and description `sidebar text`. Call `updateSettings({ title: 'New Title', communityIcon: 'https://example.com/icon.png' })`.
- Expected: the request changes the title and the icon. Fields the caller did not pass stay out of the body, or keep the values already on the subreddit.
- Actual: the title is `New Title`. `description` and `publicDescription` are both `sidebar text`. `allowImages` stays `true`. The same body sets `allowTop` false, `crowdControlLevel` 0, `showMedia` false, `welcomeMessageEnabled` false, `wikiEditKarma` 0, and `wikimode` `""`. `communityIcon` is not on the request. After the call, `subreddit.settings.communityIcon` is the URL. `subredditSettingsToSiteAdminRequest` copies a subset of settings, writes the sidebar text into `publicDescription`, and fills the rest of the SiteAdmin fields with `false`, `0`, or `""`.
- Impact: one settings change can reset crowd control, welcome messages, wiki mode, and media preview, and it can leave the icon, banner, and flair flags unchanged on the host while the local object shows the new value. F55 through F57 are the separate case of an out-of-range title, type, or header title being forwarded. Those stay in F58.

## F61 — `edited` and `isEdited()` return a timestamp

- Surface: `Post.edited`, `Post.isEdited()`, `Comment.edited`, and `Comment.isEdited()` on `@devvit/reddit`. The types say `boolean`. The comments say whether the body has been edited.
- Severity: moderate. `value === true` is false for an edited post. A truthy check still passes, because a timestamp is not `false`. The host was not called.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The listing plugin was stubbed with the Reddit `edited` shape: `false`, or a Unix time. A search of the 2026-11-25 Discord export found no `isEdited` mention.
- Lab: [lab/74-post-edited](lab/74-post-edited/README.md).
- Minimal repro: build a post whose listing child has `edited: 1700000000`. Read `post.edited` and `post.isEdited()`. Construct a comment with the same `edited` value.
- Expected: both calls return `true`. `false` stays `false`.
- Actual: both calls return `1700000000`. `typeof` is `number`. `false` stays `false`. The constructor stores `data.edited ?? false` with no boolean conversion. Post and comment share that line.
- Impact: code that records an edit only when `edited === true` or `isEdited() === true` treats an edited post or comment as never edited. The time is still there for code that expects the raw Reddit field, but that code disagrees with the published type.

## F62 — `getComments` drops a comment at the requested depth

- Surface: `Comment.getComments({ depth })` on `@devvit/reddit`. The same listing backs `post.comments` when no depth is passed.
- Severity: moderate. The deepest comment the caller asked for is missing. The plugin returned it. The host was not called.
- Status: confirmed, twice, on `@devvit/reddit@0.15.6`. The comments plugin was stubbed. A search of the 2026-11-25 Discord export found no message about this depth filter. One ticket asks how to walk from a nested comment to the root. That is a different question.
- Lab: [lab/78-comment-depth](lab/78-comment-depth/README.md).
- Minimal repro: stub `Comments` with three comments at depths 0, 1, and 2. Call `getComments({ postId: 't3_abc', depth: 2 }).get(10)`.
- Expected: all three comments are present. The source comment says the filter is for comments beyond the maximum depth.
- Actual: the request sends `depth` 2. The listing contains `t1_c0` and `t1_c1`. `t1_c2` is absent. The filter is `child.data.depth >= options.depth`, so a comment at the requested depth is treated as past it.
- Impact: an app that asks for two levels of replies gets one. F41 is the separate case of `pageSize` being sent as the per-subtree limit.

## F63 — `hIncrBy` and `incrBy` store 1.5 as 1

- Surface: `redis.hIncrBy` and `redis.incrBy` on `@devvit/redis`. Both take a `number`. `redis.zIncrBy` is the float score command.
- Severity: moderate. The counter moves by 1 when the caller added 1.5, and nothing throws.
- Status: confirmed on host 2026-11-26, twice, on `r/breaklab_probe_dev`. `hIncrBy` returned `1` and `hGet` was `"1"`. `incrBy` returned `1` and `get` was `"1"`. Neither call threw. The keys were deleted. Rank stays 18.
- Lab: [lab/79-hincrby-fraction](lab/79-hincrby-fraction/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md). `zIncrBy` of `0.5` stayed `0.5` in [lab/76-zincrby-fraction](lab/76-zincrby-fraction/README.md).
- Minimal repro: `await redis.hIncrBy('counts', 'n', 1.5)` and `await redis.incrBy('counter', 1.5)` on `@devvit/test`.
- Expected: the stored values are `1.5`, or the calls throw. Redis `HINCRBY` and `INCRBY` reject a non-integer.
- Actual: `hIncrBy` returns `1` and `hGet` is `"1"`. `incrBy` returns `1` and `get` is `"1"`. `RedisClient` forwards `1.5`. `RedisMock` calls `hincrby` and `incrby`, which add `parseInt(increment, 10)`. The protobuf `value` fields are `int64`, so an encoded request is `1` as well. The mock's `hincrbyfloat` and `incrbyfloat` are not used.
- Impact: a fractional counter update is stored as the whole number below it. Code that adds `1.5` per event undercounts, and a later read cannot tell the fraction was dropped.

## F64 — `approve()` leaves `spam` true

- Surface: `Post.approve()` and `Comment.approve()` on `@devvit/reddit`. Both comments say the call updates this instance's moderation state.
- Severity: moderate. After an approve, the object the app still holds says the post is spam. A fresh read of the same post does not.
- Status: confirmed on host 2026-11-26 for a post. After `remove(true)` and `approve()`, the same object was `spam=true approved=true removed=false`. `getPostById` was `spam=false approved=true removed=false`. The post was deleted. A comment was not approved on the host. Rank stays 19.
- Lab: [lab/82-approve-spam](lab/82-approve-spam/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: build a post and a comment with `spam: true` and `removed: true`. Stub `Approve`. Call `approve()` on each.
- Expected: `approved` is true, `removed` is false, and `spam` is false.
- Actual: `approved` is true and `removed` is false. `spam` stays true on that object. Both methods set `approved` and `removed` and do not write `spam`. `remove(true)` is what sets `spam`. On the host, the fresh post is not spam.
- Impact: a moderator app that approves a filtered or spam-removed item, then checks `post.spam` on that same object, still treats it as spam. A later fetch of the post sees `spam` false. A comment was not measured on the host.

## F65 — `del` and `expire` drop the count

- Surface: `redis.del` and `redis.expire` on `@devvit/redis`. Redis `DEL` returns how many keys were removed. Redis `EXPIRE` returns `1` when it sets a timeout and `0` when it does not. `hDel` returns its count.
- Severity: moderate. The key is deleted, and the timeout is set, but the caller cannot tell that from a no-op. The host was not called.
- Status: confirmed, twice, on the `@devvit/test` harness in `@devvit/redis@0.15.6`. The published types are `Promise<void>`. A search of the 2026-11-25 Discord export found no `redis.del` mention.
- Lab: [lab/83-del-count](lab/83-del-count/README.md).
- Minimal repro: `set` `note` to `kept`, `del` it, and `get` it. `set` `ttl` to `kept`, `expire` it for 60 seconds, and `get` it. `del` a key that was never set.
- Expected: `del` of `note` is `1`. `del` of the missing key is `0`. `expire` is `1`.
- Actual: every call returns `undefined`. `get` of `note` is `undefined`. `get` of `ttl` is still `"kept"`. `RedisMock.Del` computes the deleted count. `RedisClient.del` does not read the response. `expire` is the same shape.
- Impact: deleting a missing key and deleting a real key look the same. An app cannot branch on "this id was stored" versus "it was already gone." `hDel` still returns the number of fields removed.

## F66 — A failed `nx` `set` returns an empty string

- Surface: `redis.set` with `nx` on `@devvit/redis`. A plain `set` returns `OK`. The `xx` write on a missing key is F69.
- Severity: moderate. `nx` does not replace an existing key. The return value is `""`. `"" != null` is true, so a check for a null reply treats the rejection as a write.
- Status: confirmed, twice, on the `@devvit/test` harness in `@devvit/redis@0.15.6`, and twice on `r/breaklab_probe_dev` at `v0.0.1.28`. The host `nx` call returned `""` and left `first`. A search of the 2026-11-25 Discord export found no `nx` set mention. Rank 17.
- Lab: [lab/85-set-nx](lab/85-set-nx/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: `set('note', 'first')`, then `set('note', 'second', { nx: true })`.
- Expected: the `nx` call returns null. `note` stays `first`.
- Actual: the first `set` returns `OK`. The `nx` call returns `""`. `note` stays `first`. `RedisClient.set` returns `response.value`. `RedisMock` stores `res ?? ''`, and a nil `SET` reply is null before that line. On the host the same `nx` call returned `""` and the stored string stayed `"first"`.
- Impact: a lock or a create-if-absent check that treats any non-null string as success will proceed after the write was rejected. A check for `OK` still works. `""` is also falsy, so `if (await redis.set(..., { nx: true }))` does not take the success branch.

## F67 — `set` with both `nx` and `xx` overwrites the key

- Surface: `redis.set(key, value, { nx: true, xx: true })` on `@devvit/redis`. `nx` means set only when the key is missing. `xx` means set only when the key exists.
- Severity: moderate. The existing value is replaced. The call returns `OK` and does not throw. The host was not called.
- Status: confirmed, twice, on the `@devvit/test` harness in `@devvit/redis@0.15.6`. A search of the 2026-11-25 Discord export found no message about passing both flags. F66 is a lone `nx` flag, where the write is rejected and the reply is `""`. A lone `xx` on the host creates the key (F69).
- Lab: [lab/86-set-nx-xx](lab/86-set-nx-xx/README.md).
- Minimal repro: `set('note', 'first')`, then `set('note', 'second', { nx: true, xx: true })`.
- Expected: the stored value stays `first`, or the call throws. Redis rejects `SET` with both `NX` and `XX`.
- Actual: the call returns `OK`. The stored value is `second`. `RedisClient.set` sends `nx: nx && !xx` and `xx: xx && !nx`, so both flags become false and the write is unconditional. `TxClient.set` forwards both flags. That path was not run.
- Impact: a caller who sets both guards, expecting the write to be refused, replaces the stored value. A lock or a create-if-absent check that also passes `xx` does not protect the old value.

## F68 — `devvit new` on a remote machine waits for a localhost redirect

- Surface: `devvit new` / `devvit init` when the CLI is not running in a web container.
- Severity: moderate. A same-machine browser finishes the wizard. A browser on another machine cannot reach the listener, so a remote shell cannot create the app through this path.
- Status: confirmed on CLI 0.15.6. The 2026-11-26 init of `breaklab-probe` completed only after the redirect was replayed to the listener on this VM. A search of the 2026-11-25 Discord export found no message about this wizard. Nearby notes about `devvit new` are other bugs.
- Lab: [lab/65-host-boundary](lab/65-host-boundary/README.md).
- Minimal repro: from a machine whose browser cannot open its own `localhost`, run `devvit new` with no code. The CLI prints a `developers.reddit.com/new` URL whose `redirect_url` is `http://localhost:<port>/?state=...`.
- Expected: the wizard finishes, or it shows a code the `devvit new <code>` argument can accept.
- Actual: `isWebContainer()` is true only when `SHELL` is `/bin/jsh` and `process.versions.webcontainer` is set. That path asks you to paste a code. Every other platform calls `getCodeThroughRedirectURL`, which listens on a random localhost port and puts that URL in `redirect_url`. The request handler accepts the query only when `state` matches. The portal, opened on another machine, does not complete against that listener. The page reports that it is unable to connect and does not show a code. Replaying the redirect with curl to the listener on this VM made the init continue. `Init.args.code` exists, so a code would skip the wizard. The portal did not provide one.
- Impact: app creation from a remote VM, a container, or an SSH session stops at the wizard unless the browser is on that same machine. Upload and playtest stay blocked until some other path registers the app.

## F69 — `set` with `xx` on a missing key creates it

- Surface: `redis.set(key, value, { xx: true })` on the playtest host. `SetOptions.xx` is documented as "Only set the key if it already exists."
- Severity: high. The key is created, and the call returns `OK`. An app that updates a record only when it already exists inserts a new one and treats the insert as a successful update. `@devvit/test` hides this: the same call returns `""` and leaves the key missing.
- Status: confirmed, twice, on `r/breaklab_probe_dev` at `breaklab-probe` `v0.0.1.28` (Devvit 0.15.6). A search of the 2026-11-25 Discord export found no Redis `set` `xx` message. Rank 6.
- Lab: [lab/85-set-nx](lab/85-set-nx/README.md). Host: [lab/88-host-probes](lab/88-host-probes/README.md).
- Minimal repro: delete `absent` if it exists. `set('absent', 'second', { xx: true })`, then `get('absent')`.
- Expected: the call returns null, or the client's nil reply. `get` is `undefined`. Redis `SET XX` does not create a missing key.
- Actual: both host runs logged `xx="OK"` and `xxStored="second"`. `RedisClient.set` sends `xx: options?.xx === true && !options.nx`, so this call is `xx: true` and `nx: false`. The harness result for the same call is `xx=""` and `absent=undefined`. The `nx` half of the same host run left the existing value in place (F66). F67 is the client clearing both flags when they are passed together. This call passed `xx` alone. The same write inside `watch` / `multi` / `exec` on `v0.0.1.31` logged `before=undefined exec=["OK"] stored="second"`, twice. `TxClient.set` forwards `xx: true`. The key `probe:f69:absent` was missing on the cleanup read.
- Impact: a session refresh, a score update, or a "touch this row only if the player already joined" writes a row for a player who has no row, and the `OK` reply tells the app the update happened. A test on `@devvit/test` still passes.
- Suggested fix: the host `Set` handler should apply `xx` the way Redis `SET XX` does, and return a nil reply when the key is missing. The client already sends the flag for a lone `xx`.
- Acceptance test: on a playtest install, `del` a fresh key, `set` it with `{ xx: true }`, and `get` it. The reply is nil and `get` is `undefined`. Repeat that `set` inside `watch` / `multi` / `exec`. `exec` contains null for that command and `get` is `undefined`. The same call under `@devvit/test` also leaves the key missing. `set` with `{ nx: true }` on an existing key still leaves the old value in place.

## Fixed since the July 2026 report

- App name length. The configuration page and the schema both say 3–20. Length 20 parses. Length 21 fails with `name does not meet maximum length of 20`. Do not resubmit the 16-vs-20 finding.
- `devvit build` is no longer recommended. The command is still absent (`Command build not found`), and so is `devvit validate`. The page now says playtest, upload, and publish validate the config. Those commands can upload. A local non-mutating validator is still missing; it is not listed as its own finding until we hit a bad config that is expensive to discover.

- `@devvit/test@0.15.6` no longer downloads or vendors Redis. A clean install audits 0 vulnerabilities and uses `ioredis-mock`. Do not resubmit the July native-build or `redis-memory-server` audit findings. `vitest@4.1.0` (the package's own devDependency) and `vitest@4.1.10` crash npm 10.9.9 with `edgesOut` in a clean directory. `vitest@5.1.2`, which the `vitest: "*"` peer installs, does not. That crash is npm's peer walk, not a Devvit runtime failure. The testing guide does not pin 4.1.10.

## Not yet findings
- Docs say unpublished Redis installs cap at 100 MB and published installs at 5 GB. A separate quota notice in the November support export cited 7 GB. Not reproduced here, and the raw message is not part of this repo.
- Hosted playtest, log streaming, and a real WebSocket are untested. No logged-in browser session is available for iframe checks. The in-memory `realtime.send` path and the client `connectRealtime` filter were exercised in lab 08. Host delivery of those messages was not.
