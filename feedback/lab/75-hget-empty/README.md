# 75 — Empty hash field on the test harness

## Hypothesis

`hGet` or `hGetAll` turns a stored `""` into `null` or drops the field.

## Steps

[`empty.test.js`](empty.test.js) uses `@devvit/test`. It sets hash field `body` to `""`, then reads `hGet`, `hGetAll`, and `hMGet`. Two vitest runs. No browser was opened. The host was not called.

## Expected

File only if `hGet` or `hGetAll` loses `""`. `hMGet` turning `""` into `null` is F59.

## Actual

Both runs passed. `hGet` is `""`. `hGetAll` is `{ body: "" }`. `hMGet` is `[null]`. That last value is the F59 conversion on a stored empty string, not a new method. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
