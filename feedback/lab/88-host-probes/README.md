# 88 — Host probes on breaklab-probe

App: `breaklab-probe`, owned by u/BrightyBrainiac. Project: `/home/deskline/work/breaklab-host/breaklab-probe`. Playtest subreddit: `r/breaklab_probe_dev` (the CLI created this name; the hyphen in the app name became an underscore). Version at the F1 lines: `v0.0.1.2`. No browser was opened. `fallstack`, `ReviewLock`, and `modmirror` were not used.

The server logs one `PROBE` line per check from `onAppInstall` and from the `probe` cron (`*/30 * * * * *`). Source for the F1 run is in [source/](source/).

## F1 — `txn.get` inside `multi()` / `exec()`

Client result, from [lab 01](../01-contract-recheck/README.md): `await txn.get` returns the transaction client. `Number.parseInt` of that object is `NaN`. The plugin value in that repro was `"42"`.

Host result, twice, after the log included the exec payload:

```
PROBE F1 get=object:TxClient sameAsTxn=true exec=array:1:["42"] after="42"
```

Match. The awaited `get` is the `TxClient`, the same object `watch` returned. `exec()` is `["42"]`. A later `redis.get` is `"42"`. The host does not give the guide's `await txn.get` a string. Status stays high. Rank stays 1.

## Evidence

[evidence/playtest-f1.log](evidence/playtest-f1.log)
