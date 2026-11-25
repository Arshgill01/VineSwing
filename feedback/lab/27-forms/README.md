# 27 — Forms

## Hypothesis

The first documented `showForm` call emits a form. A field marked `required: true` keeps that flag on the effect.

## Steps

[`form.mjs`](form.mjs) imports the browser `showForm` and stubs `parent.postMessage`. The stub records the message and answers with no `formSubmitted` payload, which is a cancel. It calls the page's first sample, the same string field at the top level, the multi-step required string, and the image sample that sets `required: true`. Two processes. No browser was opened.

## Expected

The first sample emits a field named `name` and does not throw. Cancel resolves to `null`. The required string and the required image include `required: true`.

## Actual

Both processes agreed. The first sample throws `TypeError: fields is not iterable` and emits no message. The client reads `fields` on the argument. The sample nests that array under `form` and passes initial values as `data`. The same string field at the top level is emitted with field id `name`, type `0` (`STRING`), and label `Name`. The required string and the required image are emitted with `required: true`. Canceling those calls resolves to `{ action: 'CANCELED' }`.

The host did not open a dialog.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client `showForm`, and the forms page's first sample. The required flag is copied for string and image fields.
