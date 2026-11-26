# 84 — `getRange` stays inclusive

## Hypothesis

`getRange` from 1 to 3 of `hello` is not `ell`.

## Steps

[`range.test.js`](range.test.js) uses `@devvit/test`. It sets `word` to `hello`. It reads `getRange` from 1 to 3 and from -3 to -1. It then `setRange` at offset 1 with `i`. Two vitest runs. No browser was opened. The host was not called.

## Expected

File only if the 1-to-3 slice is not `ell`.

## Actual

Both runs passed. The 1-to-3 slice is `ell`. The -3-to--1 slice is `llo`. `setRange` returns `5` and the stored value is `hillo`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
