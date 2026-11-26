# 87 — `hSetNX` on an existing field returns 0

## Hypothesis

`hSetNX` of an existing field returns a truthy number or changes the field.

## Steps

[`nx.test.js`](nx.test.js) uses `@devvit/test`. It sets hash field `body` to `first`, then calls `hSetNX` with `second`. Two vitest runs. No browser was opened. The host was not called.

## Expected

File only if the return is truthy or the field changes.

## Actual

Both runs passed. The return is `0`. The field stays `first`. Not filed.

## Host

`r/breaklab_probe_dev`, `breaklab-probe` `v0.0.1.34`, twice. `hSet` stored `body` as `first`. `hSetNX` of `second` returned `0`. `hGet` stayed `"first"`.

```
PROBE HSETNX run=1 nx=0 stored="first"
PROBE HSETNX run=2 nx=0 stored="first"
```

Matches the harness. Not filed. Cleanup on `v0.0.1.35` read the field as `undefined` before and after `del`:

```
PROBE HSETNX cleanup run=1 before=undefined after=undefined
PROBE HSETNX cleanup run=2 before=undefined after=undefined
```

## Evidence

[evidence/results.txt](evidence/results.txt)

[evidence/host.txt](evidence/host.txt)
