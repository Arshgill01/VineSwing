# 87 — `hSetNX` on an existing field returns 0

## Hypothesis

`hSetNX` of an existing field returns a truthy number or changes the field.

## Steps

[`nx.test.js`](nx.test.js) uses `@devvit/test`. It sets hash field `body` to `first`, then calls `hSetNX` with `second`. Two vitest runs. No browser was opened. The host was not called.

## Expected

File only if the return is truthy or the field changes.

## Actual

Both runs passed. The return is `0`. The field stays `first`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
