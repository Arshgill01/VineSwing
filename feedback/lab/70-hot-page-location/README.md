# 70 — Hot listing second page keeps location

## Hypothesis

The second page of `getHotPosts({ location: 'US' })` drops `g` or `subreddit`.

## Steps

[`page.mjs`](page.mjs) stubs `Listings.Hot`. The first response has one post and `after` `t3_next`. The second response has one post and an empty `after`. `getHotPosts({ subredditName: 'testsub', location: 'US', pageSize: 1 }).get(2)` reads both pages. Two runs. No browser was opened. The host was not called.

## Expected

If the listing drops location after the first page, the second request has no `g` or no `subreddit`.

## Actual

Both runs agreed. Page one is `g` `US`, `subreddit` `testsub`, `after` null, `limit` 1. Page two is `g` `US`, `subreddit` `testsub`, `after` `t3_next`, `limit` 1. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
