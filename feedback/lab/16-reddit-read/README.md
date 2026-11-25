# 16 — Reddit API reads

## Hypothesis

`reddit.getCurrentSubreddit()` returns an id and a name. `reddit.getPostById('t3_abc123')` returns a post with `id` and `title` once that post exists. `reddit.getCommentById('t1_xyz789')` returns a comment with `parentId`. `permissions.reddit: true` parses.

## Steps

[`reddit-read.test.js`](reddit-read.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. Two vitest processes. It reads the current subreddit, calls `getPostById('t3_abc123')` before and after `mocks.reddit.linksAndComments.addPost`, and calls `getCommentById('t1_xyz789')`. A separate `parseAppConfigJson` call checks `permissions.reddit: true`. No submit, comment, vote, or message.

## Expected

The current subreddit has `id` and `name`. The page's post sample returns `id` and `title` for `t3_abc123` if that post exists, and says the post is missing if it does not. A comment read returns `parentId`. `reddit: true` parses.

## Actual

Both processes agreed. `getCurrentSubreddit()` returned `id` `t5_testsub`, `name` `testsub`, and `title` `testsub`. The unseeded `getPostById('t3_abc123')` threw `no post t3_abc123`. After the harness seed, the same call returned `id` `t3_abc123` and `title` `Hello`. `getCommentById('t1_xyz789')` threw `not found`. The harness `Info` mock only returns posts, and there is no comment seed, so `parentId` was not observed. `permissions.reddit: true` parses as `enable: true`, `scope: user`.

Not filed. The post and comment ids on the page are placeholders. The client reports a missing record, and the seeded post has the fields the page prints. A missing comment store in the harness is an evidence boundary for `parentId`, not a host result.

## Evidence

[evidence/results.txt](evidence/results.txt)
