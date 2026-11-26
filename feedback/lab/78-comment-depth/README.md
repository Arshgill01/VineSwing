# 78 — Comment depth drops the requested level

## Hypothesis

`getComments({ depth: 2 })` keeps a comment whose depth is 2.

## Steps

[`depth.mjs`](depth.mjs) stubs `Comments` with three comments, depths 0, 1, and 2. It calls `Comment.getComments({ postId: 't3_abc', depth: 2, pageSize: 10 }).get(10)` and walks replies. Two runs. No browser was opened. The host was not called.

## Expected

The three comments are returned. The filter comment says it removes comments beyond the maximum depth.

## Actual

Both runs agreed. The request `depth` is 2. The ids are `t1_c0` and `t1_c1`. `t1_c2` is missing. The comparison is `depth >= options.depth`.

Filed as F62.

## Evidence

[evidence/results.txt](evidence/results.txt)
