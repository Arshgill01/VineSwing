# 37 — getTopPosts JSDoc

## Hypothesis

`getTopPosts` is documented as top posts. Its example calls `getTopPosts`.

## Steps

Read `RedditClient.d.ts` and `RedditClient.js` for `getTopPosts` in `@devvit/reddit@0.15.6`. Read `Post.getTopPosts`. No posts were fetched. No browser was opened.

## Expected

The comment says top. The example calls `getTopPosts`. The implementation asks for the top sort.

## Actual

The declaration and the JavaScript comment both say "Get a list of controversial posts". The example calls `reddit.getControversialPosts`. `RedditClient.getTopPosts` returns `Post.getTopPosts(options)`. That method calls `getSortedPosts` with `sort: 'top'`. `getControversialPosts` uses `sort: 'controversial'`.

Calling `getTopPosts` still requests the top sort. Copying the example calls the other method.

On the same client, `getRisingPosts` says "Get a list of hot posts". Its example calls `getRisingPosts`. `Post.getRisingPosts` calls `Listings.Rising`. A search of the 2026-11-25 Discord export found no `getTopPosts` mention.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

The `getTopPosts` JSDoc in `@devvit/reddit`. The method implementation uses the top sort.
