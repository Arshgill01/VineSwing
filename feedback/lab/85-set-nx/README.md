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

## Host

`r/breaklab_probe_dev`, `breaklab-probe` `v0.0.1.28`, twice. The probe set `probe:f66:note` to `first`, then set it to `second` with `{ nx: true }`. It set `probe:f66:absent` to `second` with `{ xx: true }` without a prior `set`. Raw lines:

```
PROBE F66 run=1 nx="" nxStored="first" xx="OK" xxStored="second"
PROBE F66 run=2 nx="" nxStored="first" xx="OK" xxStored="second"
```

The `nx` half matches the harness: the reply is `""` and the stored string stays `"first"`. That stays F66.

The `xx` half does not match the harness. The harness reply is `""` and the key is missing. The host reply is `OK` and the stored string is `"second"`. `RedisClient.set` sends `xx: true` when `nx` is not set, which is why the harness can reject the write. The host write is F69. The same `xx` write inside `watch` / `multi` / `exec` also stored `"second"` and `exec` was `["OK"]`. That line is in [lab 88](../88-host-probes/README.md).

Cleanup on `v0.0.1.29`, after those runs and the later skip-path deletes, read both keys and deleted them again:

```
PROBE F66 cleanup run=1 note=undefined absent=undefined noteAfter=undefined absentAfter=undefined
PROBE F66 cleanup run=2 note=undefined absent=undefined noteAfter=undefined absentAfter=undefined
```

## Evidence

[evidence/results.txt](evidence/results.txt)

[evidence/host.txt](evidence/host.txt)
