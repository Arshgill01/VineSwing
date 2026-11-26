# 63 — Subreddit header title length

## Hypothesis

`Subreddit.updateSettings` forwards a `headerTitle` longer than 500 characters to `Subreddits.SiteAdmin`.

## Steps

[`header.mjs`](header.mjs) stubs `SiteAdmin` and records the request. It builds a `Subreddit` with `id` `2qjpg`, `displayName` `testsub`, `createdUtc` `1`, `subredditType` `public`, `title` `Old`, and `submissionType` `any`. It calls `updateSettings` with a `headerTitle` of 501 `h` characters. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `SiteAdmin`. The request says `header_title` is no longer than 500 characters.

## Actual

Both runs agreed. The request `headerTitle` length is 501. `sr` is `t5_2qjpg`. The call returns.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Subreddit.updateSettings` on `@devvit/reddit@0.15.6`. It copies `headerTitle` onto `SiteAdmin`.
