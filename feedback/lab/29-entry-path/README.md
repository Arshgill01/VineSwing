# 29 — Entry path

## Hypothesis

The view-modes sample's `settings` entry is present when the built file is `dist/client/settings.html`, which is the path that page's file tree shows.

## Steps

[`entry-path.mjs`](entry-path.mjs) parses the page's `post` object with `parseAppConfigJson` from CLI 0.15.6. The object sets `dir` to `dist/client` and `settings.entry` to `src/client/settings.html`. The script writes only `dist/client/preview.html`, `game.html`, `leaderboard.html`, and `settings.html`, then calls `validateConfig` in Static mode and Dynamic mode. It also loads that directory with `Project.new` and runs `devvit logs`. A second config changes each entry to its basename. Two processes. The temp directory is removed. No upload. No browser.

## Expected

Static mode reports no missing entry. `dist/client/settings.html` exists, and the page's tree shows that file. Dynamic mode also reports nothing.

## Actual

Both processes agreed. Static mode reports all four entries missing, including `` `config.post.entrypoints.settings.entry` (src/client/settings.html) ``. The check looks at `dist/client/src/client/settings.html`. `dist/client/settings.html` exists. That joined path does not. Dynamic mode returns an empty list. `Project.new` throws `Your devvit.json references files that don't exist` and names `src/client/settings.html`. `devvit logs` exits 1 with the same text. The basename config, `settings.html` under `dist/client`, passes Static mode.

The Vite guide says an entry must not include a `src/` prefix, and its sample uses `splash.html`. The view-modes sample includes the prefix and still draws a flat `dist/client` tree. A search of the 2026-11-25 Discord export found no `src/client` mention.

Upload, playtest, and publish call project init in Dynamic mode, so they skip this file check.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The view-modes sample. CLI `validateConfig` joins `post.dir` and `entry`, which matches the schema note that an entry path is relative to the web view directory. The sample's paths are not those files.
