# 62 — Subreddit type

## Hypothesis

`Subreddit.updateSettings` forwards a `type` that `SiteAdmin` does not list.

## Steps

[`type.mjs`](type.mjs) stubs `SiteAdmin` and records the request. It builds a `Subreddit` with `id` `2qjpg`, `displayName` `testsub`, `createdUtc` `1`, `subredditType` `public`, `title` `Old`, and `submissionType` `any`. It calls `updateSettings({ type: 'nope' })` from JavaScript. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `SiteAdmin`. The request says `type` is one of `gold_restricted`, `archived`, `restricted`, `private`, `employees_only`, `gold_only`, `public`, or `user`.

## Actual

Both runs agreed. The request `type` is `nope`. `sr` is `t5_2qjpg`. `name` is `testsub`. `title` stays `Old`. The call returns. TypeScript's `SubredditType` union rejects `nope`, so this is the JavaScript path.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Subreddit.updateSettings` on `@devvit/reddit@0.15.6`. It copies `options.type` onto `SiteAdmin` without `asSubredditType`.
