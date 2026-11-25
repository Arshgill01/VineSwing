# 24 — Toast appearances

## Hypothesis

The documented string and success object are emitted. An appearance other than `neutral` or `success` is rejected.

## Steps

[`toast.mjs`](toast.mjs) imports `showToast` and stubs `parent.postMessage`. It calls the page's string, the success object, the processed success object, and the error string. It then calls objects whose appearance is `neutral`, `error`, and `warning`. Two processes. No browser was opened.

## Expected

The documented calls emit a toast and do not throw. `success` is the success appearance. `neutral` is the neutral appearance. `error` and `warning` throw, and the error names `neutral` or `success`.

## Actual

Both processes agreed. None of the calls throw. The string toasts are emitted with `text` and no appearance field. `appearance: 'success'` is emitted as `1`, which is `SUCCESS`. `appearance: 'neutral'` is emitted as `0`, which is `NEUTRAL`. `appearance: 'error'` and `appearance: 'warning'` are also emitted as `0`. The client sets the appearance to `1` only when the string is exactly `success`, and otherwise sets `0`.

The host did not render a toast.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client `showToast`. Host rendering was not observed.
