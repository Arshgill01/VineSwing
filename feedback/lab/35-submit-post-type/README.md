# 35 — submitPost sample type

## Hypothesis

The `submitPost` JSDoc sample typechecks. `RichTextBuilder.build()` returns a string, and `PostTextOptions.richtext` is `object | RichTextBuilder`.

## Steps

[`sample.ts`](sample.ts) is the JSDoc example. It is wrapped in an async function so the check is the `richtext` argument, not top-level `await`. [`tsconfig.json`](tsconfig.json) runs `tsc --strict` with `skipLibCheck` against `@devvit/reddit@0.15.6`. TypeScript is 7.0.2, the compiler bundled with the CLI. [`without-build.ts`](without-build.ts) is the same call without `.build()`. Two typechecks of the sample, then the control. No post was submitted. No browser was opened.

## Expected

The sample typechecks. `build()` returns `string`, and that string is not the richtext type, so a failure is a type error on `richtext`.

## Actual

Both sample runs agreed. `tsc` exits 1: `Type 'string' is not assignable to type 'undefined'` at the `richtext` property. `SubmitPostOptions` is a union. The self-post branch wants `object | RichTextBuilder`. The link and media branches set `richtext?: never`, so a string matches none of them. The control without `.build()` exits 0.

A search of the 2026-11-25 Discord export found no copy of this `.build()` sample.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The `submitPost` JSDoc example. The type rejects the string `.build()` returns. The builder itself is accepted.
