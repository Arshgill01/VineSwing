# 80 — Flair richtext keeps the text

## Hypothesis

A listing flair richtext span `{ e: 'text', t: 'Hello' }` loses the text.

## Steps

[`flair.mjs`](flair.mjs) stubs `Listings.Hot` with `linkFlairText` `Hello` and that richtext span. It reads `post.flair`. Two runs. No browser was opened. The host was not called.

## Expected

File only if `text` is missing or not `Hello`.

## Actual

Both runs agreed. `flair.text` is `Hello`. `richtext[0]` is `{ elementType: 'text', text: 'Hello' }`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
