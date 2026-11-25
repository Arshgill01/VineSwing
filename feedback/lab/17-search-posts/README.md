# 17 — Search posts

## Hypothesis

The page's `subreddit.searchPosts` sample returns posts with `id` and `title`. A throw is either an empty listing or the harness error the testing guide already documents for listings.

## Steps

[`search-posts.test.js`](search-posts.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. Two vitest processes. It calls the page's `searchAnnouncements` options on the current subreddit, and `reddit.searchPosts` with `subredditName` set to that subreddit's name. It then consumes each listing with `for await`. No submit, comment, vote, or message.

## Expected

Each call returns a listing. Consuming it yields posts with `id` and `title`, returns no posts, or throws the testing guide's listings error.

## Actual

Both processes agreed. `searchPosts` returns a `Listing` before any fetch. The first `for await` step throws `Reddit API plugin Listings is not implemented in the test harness` and points at the testing guide. The same error happens for `subreddit.searchPosts` and `reddit.searchPosts`. The testing guide's Reddit API table already says Listings is not yet supported. No post was returned, so `id` and `title` were not observed.

Not filed. The published `Listing` constructor uses `Infinity` when `limit` is omitted and `100` when `pageSize` is omitted, which matches the table. The sample under test passed `limit: 20`, so that default was not executed.

## Evidence

[evidence/results.txt](evidence/results.txt)
