# 44 — Comment truncate

## Hypothesis

`getComments` with `pageSize` 10 omits `truncate` and sends that 10 as `limit`.

## Steps

[`page.mjs`](page.mjs) stubs `Listings.Comments` and records the request. It calls `Comment.getComments({ postId: 't3_abc', pageSize: 10, limit: 1 })` and reads one page. The stub returns an empty comment listing. Two runs. No browser was opened.

## Expected

The request sets `truncate` to the total for the page, or `pageSize` is documented as the maximum per sub-tree.

## Actual

Both runs agreed. The request `limit` is 10. `article` is `abc`. `truncate` is absent. The keys are `article`, `comment`, `depth`, `limit`, and `sort`. The returned listing has 0 comments. The JSDoc says `pageSize` is the number of comments per request. `GetCommentsRequest` says `limit` is the maximum in each sub-tree and `truncate` (range 0-50) is the total. The example `pageSize` of 100 is above that range, so it cannot be `truncate`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Comment.getComments` on `@devvit/reddit@0.15.6`. The `Comments` request sets `limit` from the page size and does not set `truncate`.
