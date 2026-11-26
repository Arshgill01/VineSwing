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

## F11 — Score `zRange` of 1005 members

Client result, from [lab 07](../07-zrange-limit/README.md): `zCard` was 1005. Score `zRange` from `-inf` to `+inf` with no limit returned 1000.

Host result, twice, on `v0.0.1.4`:

```
PROBE F11 run=1 added=1005 card=1005 range=1000
PROBE F11 run=2 added=1005 card=1005 range=1000
```

Match. The sorted set held 1005 members and the unlimited score range returned 1000. The key was deleted on run 2. The transaction rank range was not re-run. Status stays high. Rank stays 3.

## F15 — A boolean setting saved as `"false"`

Client result, from [lab 10](../10-settings/README.md): `cleanAppSettings` assigns `Boolean(stringValue)`, so the string `"false"` becomes `true`.

Host result: `devvit settings set flag` accepted the characters `false`. The CLI sends that as `stringValue`. Before the command, `settings.get('flag')` was `undefined`. After it, two reads agreed:

```
PROBE F15 typeof=boolean value=true
```

Match. The app receives `true`. The raw plugin message was not logged. Status stays high. Rank stays 5.

## F16 — Fetch allowlist on the host

Client result, from [lab 11](../11-http-allowlist/README.md): the server polyfill forwarded `https://not-on-the-list.example/x` and `http://example.com/`. `example.com` is on the global list. The schema accepts a wildcard and rejects `permissions.http: true`.

Host result, twice each, with `permissions.http.domains` set to `example.org` only:

```
PROBE F16 run=1 https=status=200 url=https://example.com/ http=threw 2 UNKNOWN: Fetch access is only allowed for https URLs: http://example.com/
PROBE F16 run=1 unlisted=threw 7 PERMISSION_DENIED: HTTP request to domain: not-on-the-list.example is not allowed
```

Differ. The host completes `https://example.com/` and denies the unlisted domain and the `http://` URL. The client still forwards those two. Severity is now moderate. Rank is 26.

## F12 — Server `realtime.send` on `my-channel`

Client result, from [lab 08](../08-realtime/README.md): `connectRealtime` throws on `my-channel`. The server send in the mock stored the payload.

Host result, twice:

```
PROBE F12 run=1 send=ok
PROBE F12 run=2 send=ok
```

The server send did not throw. `connectRealtime` was not opened. No browser. Rank stays 4. Severity stays high.

## F10 and F18 — Past expiration and a one-second cache

Client result: a past `Date` keeps the value and `expireTime` is about one second ahead ([lab 06](../06-redis-ttl/README.md)). `cache()` with `ttl: 1` still returns the first value two seconds later ([lab 13](../13-cache/README.md)).

Host result, twice:

```
PROBE F10 run=1 now="v" expireDelta=-1795711019 later=undefined
PROBE F18 run=1 first=one second=one loads=1
```

`expireDelta` is `expireTime` minus the unix second. That difference equals the negative unix second, so `expireTime` was `0`. The key was readable immediately and missing after two seconds. The cache loader ran once. Rank stays 15 for F10 and 14 for F18. Severity stays moderate.

## F58 — Three host requests

Client result: `getConversations({ limit: 101 })`, `getHotPosts` with `pageSize` 101, and a flair background of `nope` are forwarded. The types forbid them.

Host result, once:

```
PROBE F58 conversations=ok count=4
PROBE F58 hot=ok count=0
PROBE F58 flair=ok id=f448e5de-e9b7-11f1-b26d-2e8a98065f47 color=transparent
PROBE F58 flair-deleted=f448e5de-e9b7-11f1-b26d-2e8a98065f47
```

The two reads did not throw. The flair color came back `transparent`, and the template was deleted. F58 moves from low to moderate and stays rank 44.

## F17 — `setPostData` at 2048 and 2049 bytes

Client result, from [lab 12](../12-post-data/README.md): both sizes were stored. Neither write threw.

Host result, one post, then a second post for the full error text. Both posts were deleted.

```
PROBE F17 post=t3_1y65jn8 small=2048:threw ... custom post data size 2096 exceeds the limit of 2000 bytes large=2049:threw ... custom post data size 2097 exceeds the limit of 2000 bytes
PROBE F17 deleted=t3_1y65jn8
```

Differ. The host rejects both. The JSON string is 48 bytes smaller than the size the host reports. The limit in the error is 2000 bytes. This stays a row of F58. It does not raise that finding.

## F63 — `hIncrBy` and `incrBy` of 1.5

Client result, from [lab 79](../79-hincrby-fraction/README.md): both calls return `1` and the stored strings are `"1"`.

Host result, twice, on `v0.0.1.24`:

```
PROBE F63 run=1 hIncrBy=1 hGet="1" incrBy=1 get="1"
PROBE F63 run=2 hIncrBy=1 hGet="1" incrBy=1 get="1"
```

Match. The host stores `1`. Rank stays 18. Severity stays moderate. The keys were deleted.

## F64 — `approve()` after `remove(true)`

Client result, from [lab 82](../82-approve-spam/README.md): `approve()` sets `approved` true and `removed` false, and leaves `spam` true on that object.

Host result, one post, then deleted:

```
PROBE F64 post=t3_1y65vwa afterRemove=spam=true approved=false removed=true same=spam=true approved=true removed=false fresh=spam=false approved=true removed=false
PROBE F64 deleted=t3_1y65vwa
```

The same object still says spam. The fresh read does not. Rank stays 19. Severity stays moderate. A comment was not approved.

## F66 and F69 — `nx` reply and `xx` on a missing key

Harness result, from [lab 85](../85-set-nx/README.md): `nx` on an existing key returns `""` and leaves `first`. `xx` on a missing key returns `""` and does not create it.

Host result, twice, on `v0.0.1.28`:

```
PROBE F66 run=1 nx="" nxStored="first" xx="OK" xxStored="second"
PROBE F66 run=2 nx="" nxStored="first" xx="OK" xxStored="second"
```

The `nx` half matches. The reply is `""` and the stored string is `"first"`. F66 stays moderate. Rank is 17.

The `xx` half differs. The reply is `OK` and the stored string is `"second"`. `RedisClient.set` sends `xx: true` for this call. Filed as F69, rank 6, high.

Cleanup on `v0.0.1.29` read both keys, deleted them, and read them again:

```
PROBE F66 cleanup run=1 note=undefined absent=undefined noteAfter=undefined absentAfter=undefined
PROBE F66 cleanup run=2 note=undefined absent=undefined noteAfter=undefined absentAfter=undefined
```

`source/probes.ts` is the `v0.0.1.28` probe. The running app was then switched to the cleanup reads.

The same `xx` write inside `watch` / `multi` / `exec`, twice, on `v0.0.1.31`. The key was deleted before the transaction. `TxClient.set` forwards `xx: true`.

```
PROBE F69 run=1 before=undefined exec=["OK"] stored="second"
PROBE F69 run=2 before=undefined exec=["OK"] stored="second"
```

Same finding. The transaction created the key and `exec` was `["OK"]`. Cleanup on `v0.0.1.32`:

```
PROBE F69 cleanup run=1 before=undefined after=undefined
PROBE F69 cleanup run=2 before=undefined after=undefined
```

`source/probe-f69-txn.ts` is that transaction probe.

## `hSetNX` on an existing field

Harness result, from [lab 87](../87-hsetnx/README.md): the return is `0` and the field stays `first`.

Host result, twice, on `v0.0.1.34`:

```
PROBE HSETNX run=1 nx=0 stored="first"
PROBE HSETNX run=2 nx=0 stored="first"
```

Match. Not filed. Cleanup on `v0.0.1.35` read `body` as `undefined` before and after `del`, twice. The key `probe:hsetnx:note` is absent.

## F59 — empty string through `get` and `mGet`

Client result, from [lab 67](../67-mget-empty/README.md): `get` keeps `""`. `mGet` and `hMGet` map `value || null`.

Host result, twice, on `v0.0.1.37`:

```
PROBE F59 run=1 get="" mGet=[null] hGet="" hMGet=[null]
PROBE F59 run=2 get="" mGet=[null] hGet="" hMGet=[null]
```

Match. Rank is 21. Severity stays moderate. Cleanup on `v0.0.1.38` read both keys as `undefined` before and after `del`, twice. `probe:f59:note` and `probe:f59:hash` are absent.

## Evidence

[evidence/playtest-f1.log](evidence/playtest-f1.log)

[evidence/playtest-f11.log](evidence/playtest-f11.log)

[evidence/playtest-f15.log](evidence/playtest-f15.log)

[evidence/playtest-f16.log](evidence/playtest-f16.log)

[evidence/playtest-f12.log](evidence/playtest-f12.log)

[evidence/playtest-f17.log](evidence/playtest-f17.log)

[evidence/playtest-f63.log](evidence/playtest-f63.log)

[evidence/playtest-f64.log](evidence/playtest-f64.log)

[evidence/playtest-f66.log](evidence/playtest-f66.log)

[evidence/playtest-f69.log](evidence/playtest-f69.log)
