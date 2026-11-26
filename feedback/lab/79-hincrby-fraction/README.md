# 79 — Fractional `hIncrBy` and `incrBy`

## Hypothesis

`hIncrBy` of `1.5` returns `1.5`, or the call throws.

## Steps

[`fraction.test.js`](fraction.test.js) uses `@devvit/test`. It calls `hIncrBy('counts', 'n', 1.5)` and `incrBy('counter', 1.5)`, then reads the stored values. Two vitest runs. A separate encode/decode of `HIncrByRequest` and `IncrByRequest` uses value `1.5`. No browser was opened. The host was not called.

## Expected

The stored values are `1.5`, or the calls throw. Redis `HINCRBY` and `INCRBY` reject a non-integer.

## Actual

Both runs passed the observed result. `hIncrBy` returns `1` and `hGet` is `"1"`. `incrBy` returns `1` and `get` is `"1"`. The client forwards `1.5`. `RedisMock` calls `hincrby` and `incrby`, and those add `parseInt(increment, 10)`. Encoding the protobuf request and decoding it also yields `1`, because both `value` fields are `int64`. `zIncrBy` of `0.5` stayed `0.5` in lab 76.

Filed as F63.

## Evidence

[evidence/results.txt](evidence/results.txt)
