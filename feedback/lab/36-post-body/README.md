# 36 — Post text and richtext

## Hypothesis

`submitPost` rejects a call that sets both `text` and `richtext`. `SubmitRequest` says those two fields cannot both be set. A call with neither does not reach the plugin.

## Steps

[`body.mjs`](body.mjs) stubs `LinksAndComments.Submit`. It calls `submitPost` with `subredditName` `devvit`, `title` `Hello World`, `text` `plain`, and a richtext object. It then calls the same title with neither body. The stub returns a post id. `Post.getById` then throws because the stub has no `Info` method. Two processes. No post was submitted. No browser was opened.

The log's second clause, "neither reaches the plugin", is read the same way as lab 33: the break is a body-less call that still reaches the plugin. A throw before the plugin would match the rule.

## Expected

Both throws before the plugin. Neither throws before the plugin. The request does not carry both `text` and `richtextJson`.

## Actual

Both processes agreed. Both reaches `Submit` with `text` `plain` and `richtextJson` set to the JSON document. `kind` is `self`. Neither reaches `Submit` with no `text` and `richtextJson` empty. `kind` is still `self`. Each call then throws `client.Info is not a function`.

`SubmitRequest` says `text` and `richtext_json` cannot both be set, and that `richtextJson` is used when `kind` is `self`. A search of the 2026-11-25 Discord export found no thread with that sentence.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`@devvit/reddit` `Post.submit`. The request type already states the rule. The client does not enforce it.
