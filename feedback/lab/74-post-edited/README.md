# 74 — `edited` stays a timestamp

## Hypothesis

`post.edited` and `post.isEdited()` are booleans, matching their types.

## Steps

[`edited.mjs`](edited.mjs) stubs `Listings.Hot`. One post has `edited` `1700000000`. The next has `edited` `false`. A `Comment` is constructed with `edited` `1700000000`. The same script runs twice. No browser was opened. The host was not called.

## Expected

`edited` and `isEdited()` are `true` or `false`. The types are `boolean`.

## Actual

Both runs agreed. A post edited at `1700000000` keeps that number on `edited` and `isEdited()`. `typeof` is `number`. `false` stays `false`. The comment does the same. `edited === true` is false for the edited post and the edited comment.

Filed as F61.

## Evidence

[evidence/results.txt](evidence/results.txt)
