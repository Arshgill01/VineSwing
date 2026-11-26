# 43 — Comment listing page size

## Hypothesis

`Comment.getComments` with `pageSize` 101 sends a `Comments` request `limit` greater than 100.

## Steps

[`page.mjs`](page.mjs) stubs `Listings.Comments` and records the request. It calls `Comment.getComments({ postId: 't3_abc', pageSize: 101, limit: 1 })` and reads one page. The stub returns an empty comment listing. Two runs. No browser was opened.

## Expected

The `Comments` request `limit` is not greater than 100. `MoreChildren` clamps its own page to 100.

## Actual

Both runs agreed. The request `limit` is 101. `article` is `abc`. `truncate` is absent. The keys are `article`, `comment`, `depth`, `limit`, and `sort`. The returned listing has 0 comments. This is the same `Listing` page size as F40, so it is added there. `GetCommentsRequest` does not say `limit` maximum is 100. It says `limit` is the maximum per sub-tree, and `truncate` (range 0-50) is the total. `MoreChildren` was not called.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Listing` on `@devvit/reddit@0.15.6`, measured through `Comment.getComments`. `MoreChildren` is a different request and still clamps to 100.
