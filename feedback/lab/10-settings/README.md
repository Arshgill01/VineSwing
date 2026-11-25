# 10 — Settings samples, and boolean app settings read back as strings

## Hypothesis

The settings page's `devvit.json` examples parse, and `settings.get` returns the values the page reads. A global boolean that arrives as the string `"false"` is read back as `false`.

## Steps

1. [`parse-settings.mjs`](parse-settings.mjs) parses the page's four `settings` objects with CLI 0.15.6 `parseAppConfigJson`, wrapped with `name` and `server: {}`. It then repeats the opening sample without `defaultValue` on the secret, a secret with `isSecret: false` and `defaultValue: ""`, and a secret with no default. Two processes.
2. [`settings.test.js`](settings.test.js) was run from `feedback/lab/03-devvit-test/` under `createDevvitTest({ settings: { apiKey, welcomeMessage, enabledFeatures } })`. It calls `settings.get` from `@devvit/web/server` the way the page does. Two vitest processes. The file is stored here so lab 03 stays the original suite.
3. [`settings-bool.mjs`](settings-bool.mjs) calls the published `cleanAppSettings` with `fieldType: STRING` and the string values `false`, `true`, `0`, `""`, `150`, and `nope`. The app definition says `enabled` is boolean and `maxTokens` is number. Two processes.

No upload. Existing apps were not modified.

## Expected

Every documented settings object parses. `settings.get("apiKey")` is the configured string. A string `"false"` on a boolean app setting becomes `false`.

## Actual

The help-text sample and the number validation sample parse. The opening sample and the complete example do not. Both put `defaultValue: ""` on a setting with `isSecret: true`. The error is `settings.global.apiKey is not exactly one from` the six setting subschemas. It does not mention `defaultValue` or `isSecret`. The same opening sample parses after `defaultValue` is removed. `isSecret: false` with `defaultValue: ""` parses. `GlobalStringSetting` says that when `isSecret` is true, `defaultValue` must not be present.

`settings.get` in the harness returned `sk-test`, the welcome string, and `["welcome"]`. That sample does not throw. Not a finding.

`cleanAppSettings` sets `boolValue` to `Boolean(stringValue)`. Both processes turned `"false"`, `"true"`, and `"0"` into `true`. `""` became `false`. `"150"` became the number 150. `"nope"` became `NaN`. The function comment says app settings come back as strings for booleans and numbers and that this conversion is the repair. The host payload was not captured here.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit schema and the settings page for the secret examples. Devvit client for `Boolean(stringValue)`. The harness read is the in-memory mock.
