# 39 — Hot listing request

## Hypothesis

`getHotPosts({ location: 'US' })` omits that location from `Listings.Hot`, or a `timeframe` the type rejects is still forwarded.

## Steps

[`hot.mjs`](hot.mjs) stubs `Listings.Hot` and records the request. The first call passes `location: 'US'`. The second also passes `timeframe: 'day'`. Each call stops after one page. The stub returns an empty listing, so no post is built. Two runs. No browser was opened.

## Expected

`location` is omitted, or `timeframe` is present on the request. Either result is filed.

## Actual

Both runs agreed. Neither result holds. The request keys are `g`, `limit`, `show`, and `subreddit`. `g` is `US`. `subreddit` is `memes`. `show` is `all`. `timeframe` and `t` are absent. The returned listing has 0 posts. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Post.getHotPosts` on `@devvit/reddit@0.15.6`. It sets `g` from `opts.location` and does not read `timeframe`.
