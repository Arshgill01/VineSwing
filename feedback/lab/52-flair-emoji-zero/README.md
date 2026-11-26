# 52 — Flair emoji lower bound

## Hypothesis

`FlairTemplate.createUserFlairTemplate` with `maxEmojis` 0 sends 0, and the default of 10 does not replace it.

## Steps

[`zero.mjs`](zero.mjs) stubs `Flair.FlairTemplate` and records the request. It calls `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub`, `text` `hi`, and `maxEmojis` 0. The stub returns a template object with `maxEmojis` 10 so the constructor can finish. Two runs. No browser was opened.

## Expected

The call throws before `FlairTemplate`, or the request `maxEmojis` is 10. `FlairTemplateRequest` says `maxEmojis` is an integer between 1 and 10.

## Actual

Both runs agreed. The request `maxEmojis` is 0. `text` is `hi`. `subreddit` is `testsub`. The call returns template id `flair-1`. This is the same range as F47, so it is added there.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`FlairTemplate.createUserFlairTemplate` on `@devvit/reddit@0.15.6`. The default `maxEmojis = 10` applies only when the option is `undefined`.
