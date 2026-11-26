# 55 — Private message subject

## Hypothesis

`reddit.sendPrivateMessage` forwards a `subject` longer than 100 characters to `PrivateMessages.Compose`.

## Steps

[`subject.mjs`](subject.mjs) stubs `PrivateMessages.Compose` and records the request. It calls `reddit.sendPrivateMessage` with `to` `spez`, `text` `hello`, and a `subject` of 101 `s` characters. The stub returns an empty object. Two runs. No browser was opened.

## Expected

The call throws before `Compose`. `ComposeRequest` says `subject` is no longer than 100 characters.

## Actual

Both runs agreed. The request `subject` length is 101. `to` is `spez`. `text` is `hello`. `fromSr` is `''`. The call returns.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`PrivateMessage.send` on `@devvit/reddit@0.15.6`. It copies `subject` onto `Compose`.
