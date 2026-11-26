# 40 — User listing sort

## Hypothesis

`getPostsByUser` omits `sort` or `timeframe` from `Users.UserWhere`. `UserWhereRequest` has `sort` and `t`.

## Steps

[`user.mjs`](user.mjs) stubs `UserWhere` and records the request. It calls `getPostsByUser`, `getCommentsByUser`, and `getCommentsAndPostsByUser` with `username` `spez`, `sort` `new`, and `timeframe` `day`. The extra two calls use the same options and the same plugin method. Each call stops after one page. The stub returns an empty listing. Two runs. No browser was opened.

## Expected

Each request sets `sort` to `new` and `t` to `day`.

## Actual

Both runs agreed. All three requests omit `sort`, `timeframe`, and `t`. `getPostsByUser` sends `where` `submitted`. `getCommentsByUser` sends `where` `comments`. `getCommentsAndPostsByUser` sends `where` `overview`. Each also sends `username` `spez` and `limit` `1`. The returned listings have 0 items.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`Post.getPostsByUser`, `Comment.getCommentsByUser`, and `User.getOverview` on `@devvit/reddit@0.15.6`. Each builds `UserWhere` from `username`, `where`, and the page fields.
