# 06 — Redis expiration edge values

## Hypothesis

`redis.set(..., { expiration: Date })` stores that deadline. A date in the past deletes the key or throws. `expire(0)` and `expire(-1)` are rejected rather than applied silently.

## Steps

[`ttl.test.js`](ttl.test.js) runs inside `createDevvitTest()` against `@devvit/redis@0.15.6` and the harness mock. The file lived in lab 03 for the run, because that project has the installed dependencies, and was moved here afterwards. Two in-process repeats of the past-date, zero, and negative cases. No upload.

## Expected

A past `Date` does not leave a readable value. `expire(0)` and `expire(-1)` do not look like success-with-deletion unless the docs say they delete.

## Actual

The client rewrites any expiration under 1 second to 1 second before the plugin sees it (`RedisClient.set`). A date 10 seconds in the past still `get`s `"v"`, and `expireTime` is about one second ahead. The same result on the second repeat. A date one hour ahead is about 3600 seconds ahead. No TTL reports `expireTime` `-1` (key exists, no expiry).

`expire(0)` and `expire(-1)` delete the key in this harness (`get` is null, `expireTime` is `-2`). The client passes the number through with no check. That deletion is the mock's Redis behavior, not a hosted result. `expire(1)` keeps the key for about one second.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The 1-second clamp is Devvit client code, so it will happen on the host too. The zero and negative `expire` deletions are the in-memory mock only.
