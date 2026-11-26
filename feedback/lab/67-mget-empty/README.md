# 67 — Multi-get turns an empty string into null

## Hypothesis

`redis.mGet` and `redis.hMGet` replace a plugin value of `""` with `null`. `redis.get` of the same value stays `""`.

## Steps

[`mget.mjs`](mget.mjs) stubs `Get`, `MGet`, and `HMGet`. `Get` returns `{ value: "" }`. `MGet` returns `{ values: ["", "kept"] }`. `HMGet` returns `{ values: [""] }`. It calls `redis.get`, `redis.mGet`, and `redis.hMGet` inside `runWithContext`. Two runs. No browser was opened. The host was not called.

## Expected

`get` returns `""`. `mGet` returns `["", "kept"]`. `hMGet` returns `[""]`.

## Actual

Both runs agreed. `get` is the empty string. `mGet` is `null` then `"kept"`. `hMGet` is `null`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`RedisClient.mGet` and `RedisClient.hMGet` on `@devvit/redis@0.15.6`. Each maps with `value || null`. `get` and `hGet` use `value ?? undefined`.
