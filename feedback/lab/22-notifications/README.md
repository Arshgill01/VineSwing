# 22 — Notification list and enqueue

## Hypothesis

The best-practices page's `listOptedInUsers()` returns the first opted-in users. The call with the page's cursor returns a page of users. `enqueue` with the documented recipients returns without throwing. `optInCurrentUser` succeeds.

## Steps

The overview has no code sample, so the samples are the ones on the best-practices page. [`notifications.test.js`](notifications.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. Two vitest processes. It calls `listOptedInUsers()` before and after `optInCurrentUser()`, calls `listOptedInUsers` with the page's cursor, and calls `enqueue` with the three documented recipients. Nothing was sent to a real user.

## Expected

`listOptedInUsers()` returns at most 1000 users. The cursor call returns users, or an empty page if nobody has opted in, without throwing. `optInCurrentUser` reports success. `enqueue` returns a result and does not throw.

## Actual

Both processes agreed. `optInCurrentUser` returns `{ success: true, message: '' }`. `listOptedInUsers()` throws `TypeError: Cannot read properties of undefined (reading 'after')` before and after that opt-in. The client forwards the missing argument, and the harness reads `request.after`.

The page's cursor `1764876078573:t2_ltrlsg7l` throws `Expected account id to start with t2_, got 1764876078573:t2_ltrlsg7l`. The harness passes that cursor through `T2()`. The page and the published options type say a missing cursor starts at the earliest opt-in. This call threw before that rule could apply.

`enqueue` does not throw. It returns `successCount` 0 and `failureCount` 3, one error per documented recipient: `user has not opted in to receive push notifications`. Those ids were not opted in. No notification left the harness.

The page says the list returns usernames. No list was returned, so that field was not observed. The published response type names `userIds`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit notifications client and the test harness. A hosted list call was not made.
