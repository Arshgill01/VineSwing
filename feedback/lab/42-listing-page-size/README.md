# 42 — Listing page size

## Hypothesis

`getHotPosts` with `pageSize` 101 sends a `Hot` request `limit` above 100.

## Steps

[`page.mjs`](page.mjs) stubs `Listings.Hot` and records the request. It calls `reddit.getHotPosts({ subredditName: 'memes', pageSize: 101, limit: 1 })` and reads one page. The stub returns an empty listing. Two runs. No browser was opened.

## Expected

The `Hot` request `limit` is 100, or the call throws before `Hot`. `GetHotRequest` says the maximum is 100.

## Actual

Both runs agreed. The request `limit` is 101. `subreddit` is `memes`. The keys are `g`, `limit`, `show`, and `subreddit`. The returned listing has 0 posts. `Listing` passes `pageSize` as `limit`. `MoreChildren` clamps a comment page to 100. This run did not call it.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Listing` on `@devvit/reddit@0.15.6`, measured through `Post.getHotPosts`.
