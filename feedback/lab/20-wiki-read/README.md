# 20 — Wiki reads

## Hypothesis

`reddit.getWikiPage` returns a page with `content`. A throw is the testing guide's wiki error.

## Steps

[`wiki-read.test.js`](wiki-read.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. Two vitest processes. It calls `reddit.isWikiV2Enabled('testsub')`, `reddit.getWikiPage` for `community-guide` with `wikiVersion: 'v2'`, and the two-argument v1 read. It does not call `update` or `createWikiPage`.

## Expected

The v2 read returns a page whose `content` is a string, or the call throws the testing guide's "Wiki is not implemented" error. The two-argument read does the same for v1.

## Actual

Both processes agreed. `context.subredditName` is `testsub`. The enrollment check, the v2 read, and the v1 read each throw `Reddit API plugin Wiki is not implemented in the test harness` and point at the testing guide. The testing guide's Reddit API table already says Wiki is not yet supported. No page was returned, so `content` and `revisionAuthorId` were not observed.

Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
