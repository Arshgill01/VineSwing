# 83 — `del` and `expire` return nothing

## Hypothesis

`del` of one existing key returns `1`.

## Steps

[`del.test.js`](del.test.js) uses `@devvit/test`. It sets `note`, deletes it, and reads it back. It sets `ttl`, calls `expire(ttl, 60)`, and reads it back. It also deletes a key that was never set. Two vitest runs. No browser was opened. The host was not called.

## Expected

`del` of the existing key returns `1`. `del` of a missing key returns `0`. `expire` returns `1`.

## Actual

Both runs passed the observed result. `del` of `note` returns `undefined`, and the following `get` is `undefined`. `del` of `missing` returns `undefined`. `expire` returns `undefined`, and `get` is still `"kept"`. The published types are `Promise<void>`. `RedisMock.Del` computes the deleted count and the client does not read it. `hDel` does return `response.value`.

Filed as F65.

## Evidence

[evidence/results.txt](evidence/results.txt)
