# 51 — Flair emoji cap

## Hypothesis

`FlairTemplate.createUserFlairTemplate` forwards `maxEmojis` 11 to `Flair.FlairTemplate`.

## Steps

[`emoji.mjs`](emoji.mjs) stubs `Flair.FlairTemplate` and records the request. It calls `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub`, `text` `hi`, and `maxEmojis` 11. The stub returns a template object so the constructor can finish. Two runs. No browser was opened.

## Expected

The call throws before `FlairTemplate`. `FlairTemplateRequest` says `maxEmojis` is an integer between 1 and 10.

## Actual

Both runs agreed. The request `maxEmojis` is 11. `text` is `hi`. `subreddit` is `testsub`. `flairType` is `USER_FLAIR`. The call returns template id `flair-1`. The type of `maxEmojis` is `number`. The default of 10 applies only when the option is omitted.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`FlairTemplate.createUserFlairTemplate` on `@devvit/reddit@0.15.6`. It copies `maxEmojis` onto `FlairTemplate`.
