# 67 — Multi-get turns an empty string into null

## Hypothesis

`redis.mGet` and `redis.hMGet` replace a plugin value of `""` with `null`. `redis.get` of the same value stays `""`.

## Steps

[`mget.mjs`](mget.mjs) stubs `Get`, `MGet`, and `HMGet`. `Get` returns `{ value: "" }`. `MGet` returns `{ values: ["", "kept"] }`. `HMGet` returns `{ values: [""] }`. It calls `redis.get`, `redis.mGet`, and `redis.hMGet` inside `runWithContext`. Two runs. No browser was opened. The host check is below.

## Expected

`get` returns `""`. `mGet` returns `["", "kept"]`. `hMGet` returns `[""]`.

## Actual

Both runs agreed. `get` is the empty string. `mGet` is `null` then `"kept"`. `hMGet` is `null`.

## Host

`r/breaklab_probe_dev`, `breaklab-probe` `v0.0.1.37`, twice. `set` stored `""`. `hSet` stored field `body` as `""`.

```
PROBE F59 run=1 get="" mGet=[null] hGet="" hMGet=[null]
PROBE F59 run=2 get="" mGet=[null] hGet="" hMGet=[null]
```

Matches the client mapping. `get` and `hGet` keep `""`. `mGet` and `hMGet` return `null`. Stays F59. Cleanup on `v0.0.1.38`:

```
PROBE F59 cleanup run=1 get=undefined hGet=undefined getAfter=undefined hGetAfter=undefined
PROBE F59 cleanup run=2 get=undefined hGet=undefined getAfter=undefined hGetAfter=undefined
```

## Evidence

[evidence/results.txt](evidence/results.txt)

[evidence/host.txt](evidence/host.txt)

## Ownership

`RedisClient.mGet` and `RedisClient.hMGet` on `@devvit/redis@0.15.6`. Each maps with `value || null`. `get` and `hGet` use `value ?? undefined`.
