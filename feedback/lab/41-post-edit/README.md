# 41 — Post and comment edit

## Hypothesis

`Post.edit` sends both bodies to `EditUserText`, or a call with neither body still reaches the plugin.

## Steps

[`edit.mjs`](edit.mjs) stubs `EditUserText` and records the request. It calls `Post.edit` with `text` and `richtext`, then with only `id`. `Comment.edit` gets the same two calls because it builds the same request. Two runs. No browser was opened.

## Expected

A call with both bodies throws before `EditUserText`. A call with neither body throws before `EditUserText`.

## Actual

Both runs agreed. `Post.edit` with both sends `thingId` `t3_abc`, `text` `plain`, `richtextJson` set to the document string, and `runAs` `0`. `Post.edit` with only the id sends `text` `''` and `richtextJson` undefined. `Comment.edit` sends the same bodies for `thingId` `t1_abc`. `CommentRequest` says `text` is ignored when `richtext_json` is set. After the plugin call, the post path throws `client.Info is not a function` and the comment path throws `Expected nonnullish value.`

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Post.edit` and `Comment.edit` on `@devvit/reddit@0.15.6`. Each sets `text` to `''` when `text` is absent, and sets `richtextJson` when `richtext` is present.
