# 48 — Ban note length

## Hypothesis

`User.createRelationship` forwards a `note` longer than 300 characters to `Users.Friend`.

## Steps

[`note.mjs`](note.mjs) stubs `Users.Friend` and records the request. It calls `User.createRelationship` with `type` `banned`, `subredditName` `testsub`, `username` `spez`, `duration` 1, `banReason` `spam`, and a `note` of 301 `n` characters. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `Friend`. `FriendRequest` says `note` is no longer than 300 characters.

## Actual

Both runs agreed. The request `note` length is 301. `duration` is 1. `banReason` is `spam`. `type` is `banned` and `name` is `spez`. The call returns. `reddit.banUser` copies `options.note` onto that field.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`User.createRelationship` on `@devvit/reddit@0.15.6`. It copies `note` onto `Friend`.
