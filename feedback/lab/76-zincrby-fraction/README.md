# 76 — A half-point score stays a half point

## Hypothesis

`zIncrBy` of `0.5` does not come back as `0.5`.

## Steps

[`fraction.test.js`](fraction.test.js) uses `@devvit/test`. It adds member `p` at score `0`, increments by `0.5`, and reads `zScore`. Two vitest runs. No browser was opened. The host was not called.

## Expected

File only if the score is not `0.5`.

## Actual

Both runs passed. `zIncrBy` returns `0.5`. `zScore` is `0.5`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
