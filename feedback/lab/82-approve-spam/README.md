# 82 — `approve()` leaves `spam` set

## Hypothesis

Approving a spam post clears `spam` on the local instance.

## Steps

[`approve.mjs`](approve.mjs) builds a post with `spam: true` and `removed: true`, and a comment with the same flags. `Approve` is stubbed. It calls `approve()` on each. Two runs. No browser was opened. The host was not called. Nothing was approved on Reddit.

## Expected

`approved` is true, `removed` is false, and `spam` is false. The method comment says the call updates this instance's moderation state.

## Actual

Both runs agreed. For the post and the comment, `approved` is true, `removed` is false, and `spam` stays true. `approve()` sets `approved` and `removed` and does not write `spam`.

Filed as F64.

## Evidence

[evidence/results.txt](evidence/results.txt)
