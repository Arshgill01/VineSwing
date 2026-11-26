# 33 — Comment text and richtext

## Hypothesis

`submitComment` rejects a call that sets both `text` and `richtext`, and a call that sets neither. A richtext-only call sends the richtext.

## Steps

The JSDoc on `submitComment` says you must provide either `text` or `richtext`, but not both. `CommentSubmissionOptions` is a union of those two shapes.

[`body.mjs`](body.mjs) stubs `LinksAndComments.Comment` and calls `submitComment` three times: both fields, neither field, and richtext only. The richtext value is `{ document: [{ e: 'par', c: [{ e: 'text', t: 'Rich' }] }] }`. The id is `t1_1qgif` and `runAs` is `APP`. Two processes. No comment was submitted. No browser was opened.

## Expected

Both throws before the plugin. Neither throws before the plugin. Richtext only sends `richtextJson`.

## Actual

Both processes agreed. Both reaches the plugin with `text` `Hello world!` and `richtextJson` set to the JSON document. Neither reaches the plugin with `text` `''` and no document. Richtext only sends that document and `text` `''`. The client uses `'text' in options ? options.text : ''` and sets `richtextJson` when `'richtext' in options`. It does not require exactly one of them.

The 2026-11-25 Discord export has `submitComment` threads about `runAs: 'USER'` and richtext rendering. None describe this pair of bodies.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`@devvit/reddit` `Comment.submit`. The TypeScript union already excludes both and neither. The runtime does not.
