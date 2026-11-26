# 54 — Flair text color

## Hypothesis

`FlairTemplate.createUserFlairTemplate` forwards `textColor` `blue` to `Flair.FlairTemplate`.

## Steps

[`color.mjs`](color.mjs) stubs `Flair.FlairTemplate` and records the request. It calls `FlairTemplate.createUserFlairTemplate` from JavaScript with `subredditName` `testsub`, `text` `hi`, and `textColor` `blue`. The stub returns `textColor` `dark` so the response parser can finish. Two runs. No browser was opened.

## Expected

The call throws before `FlairTemplate`. `asFlairTextColor` allows only `light` and `dark`.

## Actual

Both runs agreed. The request `textColor` is `blue`. `text` is `hi`. `subreddit` is `testsub`. The call returns template id `flair-1`. The type is `'light' | 'dark'`. The color check runs when the response is read.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`FlairTemplate.createUserFlairTemplate` on `@devvit/reddit@0.15.6`. It copies `textColor` onto `FlairTemplate`.
