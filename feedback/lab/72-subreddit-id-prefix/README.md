# 72 — Subreddit id prefix

## Hypothesis

`Subreddit` stores `t5_${data.id}` and then checks that the result starts with `t5_`. An about payload whose `id` is already `t5_abc` becomes `t5_t5_abc`.

## Steps

[`id.mjs`](id.mjs) stubs `SubredditAbout`. One response uses `id` `abc`. The next uses `id` `t5_abc`. Two runs. No browser was opened. The host was not called.

## Expected

File only if the prefixed id is stored as `t5_t5_abc`.

## Actual

Both runs agreed. `abc` becomes `t5_abc`. `t5_abc` becomes `t5_t5_abc` and does not throw.

Not filed. `SubredditAboutResponse_AboutData` has both `id` and `name`. The constructor prefixes `id`. On Reddit's about payload, `id` is the raw id and `name` is the `t5_` id. `User` accepts either shape. `Post` and `Comment` prefix the same way this constructor does. Doubling shows up when the raw field is given a full id. That is the wrong field, not a second bug.

## Evidence

[evidence/results.txt](evidence/results.txt)
