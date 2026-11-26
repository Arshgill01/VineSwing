# 38 — Hot and rising examples

## Hypothesis

The `getHotPosts` and `getRisingPosts` examples typecheck. Both pass `timeframe: 'day'`.

## Steps

[`sample.ts`](sample.ts) is those two examples, wrapped in an async function. [`tsconfig.json`](tsconfig.json) runs `tsc --strict` with `skipLibCheck` against `@devvit/reddit@0.15.6`. TypeScript is 7.0.2. Two runs. No posts were fetched. No browser was opened.

## Expected

`timeframe` is accepted on both calls, or the examples do not pass it.

## Actual

Both runs agreed. `getHotPosts` reports `timeframe` does not exist on `GetHotPostsOptions`. `getRisingPosts` reports `timeframe` does not exist on `GetPostsOptions`. `GetHotPostsOptions` adds `location`. `GetPostsOptions` is `subredditName` plus the listing fields. `GetPostsOptionsWithTimeframe`, used by `getTopPosts` and `getControversialPosts`, is the type that has `timeframe`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The `getHotPosts` and `getRisingPosts` examples. The types do not include `timeframe`.
