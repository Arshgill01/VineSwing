# 49 — Ban duration lower bound

## Hypothesis

`User.createRelationship` with `duration` 0 still sends that value to `Users.Friend`.

## Steps

[`zero.mjs`](zero.mjs) stubs `Users.Friend` and records the request. It calls `User.createRelationship` with `type` `banned`, `subredditName` `testsub`, `username` `spez`, `banReason` `spam`, and `duration` 0. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `Friend`. `FriendRequest` says `duration` is an integer between 1 and 999.

## Actual

Both runs agreed. The request `duration` is 0. `banReason` is `spam`. `type` is `banned` and `name` is `spez`. The call returns. This is the same duration range as F44, so it is added there.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`User.createRelationship` on `@devvit/reddit@0.15.6`. It copies `duration` onto `Friend`.
