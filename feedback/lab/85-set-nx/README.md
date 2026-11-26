# 85 — A rejected conditional `set` returns `""`

## Hypothesis

`set` with `nx` on an existing key returns null, or throws, and leaves the old value in place.

## Steps

[`nx.test.js`](nx.test.js) uses `@devvit/test`. It sets `note` to `first`. It sets `note` to `second` with `nx: true`. It sets `absent` to `second` with `xx: true`. Two vitest runs. No browser was opened. The host was not called.

## Expected

The rejected calls return null. `note` stays `first`. `absent` is not created.

## Actual

Both runs passed the observed result. The first `set` returns `OK`. The `nx` call returns `""` and `note` stays `first`. The `xx` call returns `""` and `absent` is missing. `RedisMock` uses `res ?? ''` for the SET reply, so a nil reply becomes an empty string. `RedisClient.set` returns `response.value`.

Filed as F66.

## Evidence

[evidence/results.txt](evidence/results.txt)
