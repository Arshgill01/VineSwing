# 30 — Default client directory

## Hypothesis

Omitting `post.dir` still finds `splash.html` when that file is at `dist/client/splash.html`, the directory the Vite guide says the plugin writes.

## Steps

[`dir.mjs`](dir.mjs) parses a config whose only post field is `entrypoints.default.entry` set to `splash.html`. `post.dir` is omitted. The script writes only `dist/client/splash.html`, then calls CLI 0.15.6 `validateConfig` in Static mode and Dynamic mode. Two processes. The temp directory is removed. No upload. No browser.

## Expected

The parsed directory is the schema default. Static mode does not report that directory or `splash.html` missing while `dist/client/splash.html` exists.

## Actual

Both processes agreed. The parsed `post.dir` is `public`, and the entry stays `splash.html`. Static mode reports `` `config.post.dir` (public) `` and `` `config.post.entrypoints.default.entry` (splash.html) ``. The probes are `public` and `public/splash.html`. Both are absent. `dist/client/splash.html` exists and is not probed. Dynamic mode returns an empty list.

The schema default for `post.dir` is `public`. The schema description says every file in that directory is uploaded. The Vite guide says the plugin always writes `dist/client`, including when `post.dir` is something else, and its sample sets `dir` to `dist/client`. `server.dir` defaults to `dist/server`, which matches that plugin path. A search of the 2026-11-25 Discord export found `dist/client` in other threads. None of those threads describe this default.

`AssetUploader` reads `project.clientDir`, which is `post.dir`. This run did not upload.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The config schema default for `post.dir`. Static validation and the asset uploader both use that value. The Vite plugin's fixed output directory is already stated on the Vite guide.
