# 68 — Transaction rank `zRange` still sends `count` 1000

## Hypothesis

`TxClient.zRange` keeps the default `count` of 1000 for a rank range. `RedisClient.zRange` sets that `count` to 0 unless `by` is `score` or `lex`.

## Steps

[`zrange.mjs`](zrange.mjs) stubs `ZRange` and `Watch`. It calls `redis.zRange('board', 0, -1)` and, after `redis.watch('board')`, `txn.zRange('board', 0, -1)`. No `by` and no `limit`. The stub returns one member. Two runs. No browser was opened. The host was not called.

## Expected

Both requests send `count` 0, because neither call asked for a score or lex limit.

## Actual

Both runs agreed. The `RedisClient` request has `count` 0, `byScore` false, `start` `0`, `stop` `-1`, and the call returns the member array. The `TxClient` request has `count` 1000 and `byScore` false. That call returns the transaction client.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`TxClient.zRange` on `@devvit/redis@0.15.6`. It does not take the rank branch that sets `count` to 0. Returning the client is F1, not a new finding. The `count` of 1000 is the same cap as F11.
