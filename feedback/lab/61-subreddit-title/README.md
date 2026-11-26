# 61 — Subreddit title length

## Hypothesis

`Subreddit.updateSettings` forwards a `title` longer than 100 characters to `Subreddits.SiteAdmin`.

## Steps

[`title.mjs`](title.mjs) stubs `SiteAdmin` and records the request. It builds a `Subreddit` with `id` `2qjpg`, `displayName` `testsub`, `createdUtc` `1`, `subredditType` `public`, `title` `Old`, and `submissionType` `any`. It calls `updateSettings` with a `title` of 101 `t` characters. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `SiteAdmin`. The request says `title` is no longer than 100 characters.

## Actual

Both runs agreed. The request `title` length is 101. `sr` is `t5_2qjpg`. `name` is `testsub`. `type` is `public`. The call returns.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Subreddit.updateSettings` on `@devvit/reddit@0.15.6`. It copies `title` onto `SiteAdmin`.
