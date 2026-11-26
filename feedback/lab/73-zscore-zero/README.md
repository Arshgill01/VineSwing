# 73 — A score of 0 stays 0

## Hypothesis

`zScore` turns a stored score of 0 into `undefined`.

## Steps

[`score.test.js`](score.test.js) uses `@devvit/test`. It adds member `zero` with score 0, then reads `zScore` and `zRank`. A second `zScore` uses a member that was not added. Two vitest runs. No browser was opened. The host was not called.

## Expected

File only if score 0 comes back `undefined` or `null`.

## Actual

Both runs passed. Score is `0`. Rank is `0`. The missing member is `undefined`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
