# 50 — Flair template text

## Hypothesis

`FlairTemplate.createUserFlairTemplate` forwards `text` longer than 64 characters to `Flair.FlairTemplate`.

## Steps

[`flair.mjs`](flair.mjs) stubs `Flair.FlairTemplate` and records the request. It calls `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub` and `text` of 65 `f` characters. The stub returns a template object so the constructor can finish. Two runs. No browser was opened.

## Expected

The call throws before `FlairTemplate`. The request says `text` is no longer than 64 characters.

## Actual

Both runs agreed. The request `text` length is 65. `subreddit` is `testsub`. `flairType` is `USER_FLAIR`. `maxEmojis` is 10. The call returns template id `flair-1`. `reddit.createUserFlairTemplate` calls this method.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`FlairTemplate.createUserFlairTemplate` on `@devvit/reddit@0.15.6`. It copies `text` onto `FlairTemplate`.
