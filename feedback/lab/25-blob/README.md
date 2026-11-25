# 25 — Blob path length

## Hypothesis

The client rejects an object key longer than 900 bytes. A caller-supplied Bucket is replaced with the installation bucket.

## Steps

[`path.mjs`](path.mjs) loads `@devvit/blob@0.15.6` with GetConfig stubbed. The stub returns bucket `reddit-owned-bucket` and path prefix `install-prefix`. A serialize middleware records `Bucket`, the key's UTF-8 length, and the prefix, then throws before the HTTP handler. The commands are a short `PutObject`, a 900-byte key, a 901-byte key, and a `ListObjectsV2` prefix. Each caller passes Bucket `caller-supplied-bucket`. The same process parses `permissions.blob: true`. Two processes. No object was uploaded.

## Expected

The short key is prefixed and its Bucket is `reddit-owned-bucket`. The 901-byte key throws, and the error includes `900`. The 900-byte key is forwarded only if the prefixed key is still within 900 bytes.

## Actual

Both processes agreed. None of the commands throw a length error. The caller Bucket is replaced. `notes/today.txt` is forwarded as 30 bytes and starts with `install-prefix/`. The 900-byte key is forwarded as 915 bytes. The 901-byte key is forwarded as 916 bytes. The list prefix `notes/` is forwarded as 21 bytes and starts with `install-prefix/`. The middleware assigns the installation bucket and prepends the prefix. It does not read the byte length. `permissions.blob: true` parses as `true`. The FAQ says that permission could cause a build failure. The schema does not reject it.

The host was not called.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client `@devvit/blob`. The Bucket override matches the page. The missing length check does not. S3 was not called.
