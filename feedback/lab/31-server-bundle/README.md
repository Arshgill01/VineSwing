# 31 — Server bundle name

## Hypothesis

The Vite guide's server sample is present when the built file is `dist/server/index.cjs`, which is the output that page names.

## Steps

[`bundle.mjs`](bundle.mjs) parses the guide's server object, `dir` `dist/server` and `entry` `index.ts`, with CLI 0.15.6 `parseAppConfigJson`. It writes only `dist/server/index.cjs`, then calls `validateConfig` in Static mode and Dynamic mode. A second config is `server: {}`, so the schema defaults apply. Two processes. The temp directory is removed. No upload. No browser.

## Expected

Static mode does not report the server entry missing. `dist/server/index.cjs` exists. The schema default entry is either that file or a name the guide says the plugin writes.

## Actual

Both processes agreed. The sample stays `dist/server` and `index.ts`. Static mode reports `` `config.server` (dist/server/index.ts) ``. The probe is `dist/server/index.ts`. `dist/server/index.cjs` exists. `index.ts` and `index.js` do not. Dynamic mode returns an empty list. `server: {}` parses as `dist/server` and `index.js`, and Static mode reports `` `config.server` (dist/server/index.js) ``.

The Vite guide sample uses `index.ts`. The same page says the server build output is `dist/server/index.cjs`. The schema default entry is `index.js`. The 2026-11-25 Discord export includes configs that set `server.entry` to `index.cjs`. It does not describe this sample failing the Static check.

Upload, playtest, and publish initialize the project in Dynamic mode, so they skip this check. The playtest watcher returns without uploading when `server.dir` plus `server.entry` is not a file. This run did not start playtest.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The Vite guide's server sample, and the schema default `server.entry`. Static validation checks the configured path. The file the guide says the plugin writes is `index.cjs`.
