# 53 — Flair background color

## Hypothesis

`FlairTemplate.createUserFlairTemplate` forwards `backgroundColor` `nope` to `Flair.FlairTemplate`.

## Steps

[`color.mjs`](color.mjs) stubs `Flair.FlairTemplate` and records the request. It calls `FlairTemplate.createUserFlairTemplate` with `subredditName` `testsub`, `text` `hi`, and `backgroundColor` `nope`. The stub returns `backgroundColor` `transparent` so the response parser can finish. Two runs. No browser was opened.

## Expected

The call throws before `FlairTemplate`. `asFlairBackgroundColor` accepts `transparent` or `#` plus six hex digits.

## Actual

Both runs agreed. The request `backgroundColor` is `nope`. `text` is `hi`. `subreddit` is `testsub`. The call returns template id `flair-1`. `CreateFlairTemplateOptions.backgroundColor` is typed as `string`. The color check runs when the response is read.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`FlairTemplate.createUserFlairTemplate` on `@devvit/reddit@0.15.6`. It copies `backgroundColor` onto `FlairTemplate`.
