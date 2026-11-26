# 86 — `set` with both `nx` and `xx` overwrites

## Hypothesis

`set` with both `nx: true` and `xx: true` leaves the existing value in place, or throws.

## Steps

[`both.test.js`](both.test.js) uses `@devvit/test`. It sets `note` to `first`, then sets `note` to `second` with both flags. Two vitest runs. No browser was opened. The host was not called.

## Expected

The stored value stays `first`, or the call throws. Redis rejects `SET` with both `NX` and `XX`.

## Actual

Both runs passed the observed result. The call returns `OK`. The stored value is `second`. `RedisClient.set` sends `nx: nx && !xx` and `xx: xx && !nx`, so both flags become false and the write is unconditional. `TxClient.set` forwards both flags. That path was not run.

Filed as F67.

## Evidence

[evidence/results.txt](evidence/results.txt)
