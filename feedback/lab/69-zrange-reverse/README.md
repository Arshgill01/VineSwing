# 69 — Reverse rank pages on the test harness

## Hypothesis

A reverse rank page of 25 is followed by a second page whose length is the rest of the set, not 25.

## Steps

[`reverse.test.js`](reverse.test.js) uses `@devvit/test` the same way as lab 07. It adds 997 members with scores 0 through 996. It reads `zRange(key, 0, 24, { by: 'rank', reverse: true })` and `zRange(key, 25, 49, { by: 'rank', reverse: true })`. It also reads two score pages of 25 with `reverse: true`. Two vitest runs. No browser was opened. The host was not called.

## Expected

If the reported pagination bug is in this client and harness, the second rank page is not 25 items.

## Actual

Both runs agreed. `zCard` is 997. Both rank pages have length 25. The first member is `p996` score 996. The second page starts at `p971` score 971. The two score pages match those same heads and lengths. The harness does not show the short-first-page, long-second-page report.

Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
