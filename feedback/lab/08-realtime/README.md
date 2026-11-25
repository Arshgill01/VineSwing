# 08 — Realtime send fan-out and `connectRealtime` channel matching

## Hypothesis

`realtime.send` of 50 messages on one channel comes back from `mocks.realtime` in order, with no duplicates and no silent cap. The testing guide's sample stores `{ foo: "bar" }` at `data.msg`. The realtime overview's client samples can subscribe to the channel names they print.

## Steps

Run from `feedback/lab/03-devvit-test/`, which already has `@devvit/web@0.15.6`, `@devvit/realtime@0.15.6`, and `@devvit/test@0.15.6`. The sources live in this folder so lab 03's suite stays the original five tests.

1. [`realtime.test.js`](realtime.test.js) under `createDevvitTest()`. Send `{ i: 0..49 }` on `board` and read `mocks.realtime.getSentMessagesForChannel`. Run the guide sample `realtime.send("my-channel", { foo: "bar" })`. Call `realtime.send` with the one argument from the `RealtimeClient.send` JSDoc. Two vitest processes, plus the same four checks twice inside the file.
2. [`client-channel.mjs`](client-channel.mjs). Stub `parent.postMessage` and `addEventListener`, import the published `connectRealtime`, and deliver one window message per channel. Subscribe to `room` and `gameroom` in both orders. Deliver `gameroom`, `room`, and `darkroom`. Then call `connectRealtime` with the overview's sample names. Two node processes.
3. [`jsdoc-send.ts`](jsdoc-send.ts) is the published JSDoc example. `tsc --noEmit --skipLibCheck --strict`.

No upload. The account's existing apps were not modified.

## Expected

50 messages, indexes 0 through 49, once each. The guide sample's `data.msg` is `{ foo: "bar" }`. `connectRealtime({ channel: 'my-channel' })` connects, because the overview only forbids `:`. A message on `gameroom` is delivered to the `gameroom` listener and not to `room`. The JSDoc example typechecks.

## Actual

The harness half matches the expectation. Both processes kept all 50 messages in order. The guide sample stored `{ foo: "bar" }` at `data.msg`. There is no cap at 50. That part is not a finding.

The client does not match the overview, and two channels that share a suffix do not stay separate.

`connectRealtime` throws unless the name is letters, digits, and underscores. The overview samples `my-channel`, `user-updates`, `live-chat`, and `game-updates` each throw `invalid channel name`. `notifications`, `scores`, and a post id `t3_abc123` are accepted. Server `realtime.send('my-channel', ...)` still stores the message, so the documented server sample and the documented client sample cannot meet.

Delivery keeps the message when `event.channel.endsWith(subscribedName)`, then writes `event.channel = subscribedName` on that same event. Subscribe to `room` first, then `gameroom`: the `room` listener receives the `gameroom` payload, the `darkroom` payload, and its own, and `gameroom` receives nothing. Subscribe to `gameroom` first: `gameroom` receives its own payload, and `room` receives that same payload plus `room` and `darkroom`. Both node processes printed the same JSON.

The JSDoc on `RealtimeClient.send` calls `realtime.send` with only the message object. The signature is `(channel, msg)`. Copied into `jsdoc-send.ts`, tsc 7.0.2 reports `Expected 2 arguments, but got 1`. At runtime that call stores the object as the channel and leaves `data.msg` undefined.

The in-file comment says `endsWith` strips a host namespace. It also matches a different channel that happens to end with the subscribed name, and the assignment changes the event for every later listener.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client and the realtime overview. The character check and the `endsWith` assignment run in `connectRealtime` before any host round-trip. The 50-send result is only the in-memory mock. Hosted WebSocket delivery was not observed.
