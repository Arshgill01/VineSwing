# 13 — Cache helper TTL

## Hypothesis

The page's `cache()` call returns the current subreddit and does not call the loader again on the second read. A `ttl` of 0 expires immediately. A `ttl` of 1 second, which the page describes as about the shortest useful value, expires within about two seconds. The page states no byte size.

## Steps

[`cache.test.js`](cache.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. Two vitest processes. No upload.

1. Call `cache()` the way the page does: load `reddit.getCurrentSubreddit().name` with `ttl: 24 * 60 * 60`. The key is `current_subreddit_lab13` so it does not collide with the second test. The page's route returns 400 when `context.postId` is missing, which is F7, so this runs the `cache()` call rather than that route.
2. Call `cache()` with `ttl: 0`, read it again immediately, wait two seconds, and read it again. Do the same for `ttl: 1`. Wait until about eight seconds after the `ttl: 0` call and read it once more.

The page does not state a maximum value size, so there is no size case.

## Expected

The subreddit name comes back once, and the loader runs once. `ttl: 0` does not return the first value on the next call. `ttl: 1` does not return the first value two seconds later. A value older than its TTL is not returned.

## Actual

Both processes agreed. The subreddit call returned `testsub` twice and the loader ran once. That sample does not throw.

`ttl: 0` and `ttl: 1` each warn `Cache TTL cannot be less than 5 seconds! Updating ttl value to 5 seconds.` The stored entry's `expires` is 5000ms after the call. Two seconds later both keys still return the first value. About eight seconds after the `ttl: 0` call, the loader runs again and the new value is returned. A key past the rewritten five seconds is not kept.

`PromiseCache.cache` does `ttl * 1000` and, when that is below 5000, assigns 5000. The page says a TTL of about one second is the short case, and that the cache will not be served less often than the TTL you pass. The published JSDoc example also sets `ttl: 24 * 60 * 60 * 1000` and comments that this expires after one day. The type says `ttl` is seconds, so that number is 1000 days. The same snippet is `return await` inside a non-async function.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit cache client and the cache page. The five-second floor is applied before Redis. The host was not asked.
