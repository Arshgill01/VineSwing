# 12 — Post data past the documented 2KB

## Hypothesis

`setPostData` keeps a JSON object of 2048 UTF-8 bytes and rejects 2049, with an error that names the 2KB limit. The page's small `submitCustomPost` sample runs.

## Steps

[`post-data.test.js`](post-data.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. It calls `reddit.submitCustomPost` with `{ challengeNumber: 42 }`, then `setPostData` with objects whose `JSON.stringify` UTF-8 length is 2048 and 2049, and reads each value back. Two vitest processes. No upload.

## Expected

2048 is stored. 2049 throws, and the message names the 2KB limit. The create sample returns the object it sent.

## Actual

Both processes stored 2048 and 2049 and returned those sizes. Neither write threw. The create sample read back `{ challengeNumber: 42 }`.

`Post.setPostData` forwards `developerData` to `EditCustomPost` with no length check. The harness mock stores that object with no length check. The only `2048` constant in the published packages, outside generated protos, is `maxAdPayloadBytes` for an ad payload.

The host was not asked. A hosted post may still reject 2049 bytes. The client and the harness will not.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client and the test mock. The host limit was not measured.
