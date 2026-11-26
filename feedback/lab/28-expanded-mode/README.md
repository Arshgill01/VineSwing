# 28 — Expanded mode

## Hypothesis

`requestExpandedMode` with a trusted click opens the documented `settings` entry. An entry name that is not configured is not emitted.

## Steps

The view-modes page was fetched again on 2026-11-26. It still shows `requestExpandedMode(event.nativeEvent, "settings", { title: "Settings" })` and says an invalid entry point name causes an error.

[`expand.mjs`](expand.mjs) parses that page's `post.entrypoints` object with `parseAppConfigJson` from CLI 0.15.6. It then imports `@devvit/client` 0.15.6 `requestExpandedMode`, stubs `parent.postMessage`, and sets `devvit.entrypoints` to absolute URLs for `default`, `game`, `leaderboard`, and `settings`. The runtime map is name to URL. It calls the documented settings request, the same call for `game`, the call with `not-an-entry`, and the settings call with `isTrusted: false`. Two processes. No browser was opened. No request was sent.

## Expected

The config parses with a `settings` entry. The documented call emits expanded mode for the settings URL and title `Settings`, and does not throw. `not-an-entry` throws, and no effect carries that name.

## Actual

Both processes agreed. The config parses. `settings` keeps `src/client/settings.html`. Its height is filled in as `tall`, and `inline` is `true`. The schema default height is `tall`. The schema says `inline` is deprecated and has no effect, which is already F2.

The documented call does not throw. It emits a click telemetry message, then a web-view effect with `immersiveMode` 2 (`IMMERSIVE_MODE`), `entryUrl` `https://example.invalid/settings.html`, and `title` `Settings`. `game` does the same for its URL. `not-an-entry` throws `no entrypoint named "not-an-entry"` after the click telemetry message. That message has no entry name, and there is no web-view effect. An untrusted click logs `Expanded mode effect ignored due to untrusted event`, emits the same click telemetry message, and throws `Untrusted event` with no web-view effect.

The host did not open a modal.

Not filed. The configured `settings` call does not throw, and the invalid name is not emitted.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client `requestExpandedMode`. The documented call matches the client. The invalid-name error matches the page.
