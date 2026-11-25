# 07 — `zRange` by score returns at most 1000 members

## Hypothesis

A sorted set of 1005 members is fully visible through `zRange`, because the caller did not pass a limit.

## Steps

[`zrange.test.js`](zrange.test.js) `zAdd`s 1005 members, then:

- `zRange(key, '-inf', '+inf', { by: 'score' })`
- `zRange(key, 0, -1)`
- `zRange` by score with `limit: { offset: 0, count: 1005 }`

Run under `createDevvitTest()` / `@devvit/redis@0.15.6`. Two processes, and the default-truncation case is also repeated inside the file. No upload.

## Expected

All three reads return 1005 members. `zCard` is 1005.

## Actual

`zCard` is 1005. Rank `zRange(key, 0, -1)` returns 1005. Score `zRange` without a limit returns **1000**. The same call with `limit.count: 1005` returns 1005.

`RedisClient.zRange` starts from `count: 1000` and, when `options.by` is `score` or `lex` and no limit is passed, sends that count. Rank queries set `count` to 0, which is why they are complete. The caller is not told that 5 members were dropped.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client. The default is applied before the plugin call, so a hosted sorted set will see the same request.
