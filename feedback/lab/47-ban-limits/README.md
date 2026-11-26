# 47 — Subreddit ban limits

## Hypothesis

`User.createRelationship` forwards a `duration` above 999 or a `banReason` longer than 100 characters to `Users.Friend`.

## Steps

[`ban.mjs`](ban.mjs) stubs `Users.Friend` and records the request. It calls `User.createRelationship` with `type` `banned`, `subredditName` `testsub`, `username` `spez`, `duration` 1000, and a `banReason` of 101 `x` characters. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `Friend`. `FriendRequest` says `duration` is an integer between 1 and 999, and `banReason` is no longer than 100 characters.

## Actual

Both runs agreed. The request `duration` is 1000. `banReason` length is 101. `type` is `banned`, `subreddit` is `testsub`, and `name` is `spez`. The keys are `banReason`, `duration`, `name`, `permissions`, `subreddit`, and `type`. The call returns. `reddit.banUser` copies `options.duration` and `options.reason` onto `duration` and `banReason`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`User.createRelationship` on `@devvit/reddit@0.15.6`. It copies the remaining options onto `Friend`.
