# 01 — Current-release contract recheck

Re-verify the July 2026 Fallstack contract findings against Devvit **0.15.6** on this Linux VM, and keep only breaks that still reproduce.

## Environment

Recorded in [`evidence/environment.txt`](evidence/environment.txt) at 2026-11-25T16:17:17Z.

- Ubuntu, Linux 7.0.0-1018-gcp, x86_64
- Node v22.23.5, npm 10.9.9
- `devvit` CLI 0.15.6, logged in as u/BrightyBrainiac
- Schema parser: `@devvit/shared-types` shipped inside the installed CLI
- Redis client under test: `@devvit/redis@0.15.6`

No Reddit iframe was opened. These checks are docs, schema, templates, and the published client.

## Hypothesis

Several July findings (transaction reads, changelog drift, starter/docs contradictions, a nonexistent `devvit build`, a 16-character name limit) would either still fail on 0.15.6 or would have been fixed. The useful outcome is a short list of breaks a maintainer can still reproduce, plus an explicit fixed list so we do not resubmit stale criticism.

## Steps

1. Compare `npm view devvit time` with the live changelog and the versioned changelog URLs.
2. Parse the live config schema with the CLI's `parseAppConfigJson` for the Redis guide's `menuActions` example and for name lengths 16, 20, and 21.
3. Read `RedisClient.d.ts` / `RedisClient.js` from the published `@devvit/redis@0.15.6` tarball.
4. Run [`repro/txn-get.mjs`](repro/txn-get.mjs) twice. It stands up `TxClient` with a plugin whose `Get` / `HGet` / `MGet` return a stored `"42"`, then applies the guide's `Number.parseInt(currentRaw, 10)` line.
5. Diff the current React, Phaser, and bare templates (`main` on 2026-11-25) against the quickstart and their own READMEs.

## Expected

- `txn.get` / `txn.hGet` / `txn.mGet` return the plugin value `"42"`. The guide's parse step yields `42`.
- The Redis guide's menu example validates. The concurrency limit is one number.
- The changelog lists 0.15.6. Starter READMEs, `package.json`, and the quickstart describe the same Node version, the same server stack, and a script that exists.

## Actual

`txn.get`, `txn.hGet`, and `txn.mGet` each called the plugin and then returned the `TxClient` instance. The guide's parse step produced `NaN` on both runs. See [`evidence/txn-get-repro.txt`](evidence/txn-get-repro.txt).

```text
{"label":"run-1","pluginReturned":"42","pluginCalls":["Get","HGet","MGet"],"getReturnedConstructor":"TxClient","getReturnedSameObject":true,"hGetReturnedSameObject":true,"mGetReturnedSameObject":true,"documentedParseInt":"NaN","documentedParseIsNaN":true}
{"label":"run-2", ... same result ...}
```

The published implementation does this for `get` (and the same `return this` after the RPC for the other read methods):

```js
async get(key) {
  await plugin.Get({ key, transactionId }, metadata);
  return this;
}
```

`RedisClient.get` on the non-transaction client returns `Promise<string | undefined>`. `TxClient.get` is declared `Promise<this>`. Every other read on `TxClient` (`hGet`, `mGet`, `zScore`, `zRange`, `hGetAll`, …) is also `Promise<this>`.

Other contract results:

- Live schema accepts names of length 16 and 20 and rejects length 21 (`name does not meet maximum length of 20`). The configuration page now says 3–20. The July 16-vs-20 contradiction is fixed.
- `devvit build` and `devvit validate` still return `Command not found`. The configuration page no longer tells developers to run `devvit build`. Validation is documented as a side effect of `playtest`, `upload`, and `publish`.
- The Redis guide's `menuActions` array is rejected: `config is not allowed to have the additional property "menuActions"`. The current shape `menu.items` validates. Evidence: [`evidence/schema-validation.txt`](evidence/schema-validation.txt).
- The same Redis page says transactions are limited to **30** concurrent blocks in the shared-state section and **20** in the platform-limits table (and again "20 (default)" on the `multi` row).
- npm published `devvit@0.15.6` on 2026-11-23. The current changelog page's release headings stop at 0.15.4 (2026-11-16). `https://developers.reddit.com/docs/0.15/changelog` is 404. Versioned pages for 0.13 and 0.14 do exist and now include 0.13.7–0.13.11 and 0.14.0–0.14.8, so the July "changelog ends at 0.13.6" claim is stale. Evidence: [`evidence/changelog-and-versions.txt`](evidence/changelog-and-versions.txt).
- Quickstart still says the React example uses Express and that Node **24.18.0+** is required. Current React and Phaser templates depend on Hono, not Express. Their READMEs say Node **22**. Their `package.json` `engines.node` is **>=24.0.0**. The CLI's own engines field is `>=20`, and the CLI's node check only enforces that.
- React and Phaser READMEs still say `` `npm run type-check` `` type-checks, lints, and prettifies. That script is absent (`npm error Missing script: "type-check"`). The real script is `test:types`, which is only `tsc --build`. Lint and Prettier are separate scripts. Evidence: [`evidence/template-scripts.txt`](evidence/template-scripts.txt).
- React (`a080d869`) and Phaser (`537cb845`) `devvit.json` still set `"inline": true`. The live schema marks `inline` deprecated, default true, and "has no effect".
- Those templates pin `devvit`, `@devvit/web`, and `@devvit/start` at **0.15.4** while the registry latest is **0.15.6**, which has no changelog entry.

## Ownership

Devvit owns the Redis client, the schema, the changelog, the quickstart, and the first-party templates. No app code was involved.

## Not claimed

- The hosted Redis plugin might still return the value inside `exec()`. This repro shows the pre-`multi()` read the guide tells people to use does not surface that value.
- Whether the real concurrency cap is 20 or 30 was not measured.
- Template `npm install` / `npm audit` is the next experiment, not this one.
- `@devvit/test@0.15.6` no longer lists `redis-memory-server` in its npm dependencies. That only says the July native-build dependency is gone from the manifest. The install has not been run yet.
