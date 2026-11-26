# 34 — Post submit fields

## Hypothesis

`Post.submit` sets `sr` and `richtextJson`, then spreads `opts` onto that object. The plugin request might still carry `subredditName` and `richtext`.

## Steps

[`post.mjs`](post.mjs) stubs `LinksAndComments.Submit`. It calls `reddit.submitPost` with `subredditName` `devvit`, `title` `Hello World`, and a richtext object. The stub records the object it receives and returns a post id. `Post.getById` then runs and the stub has no `Info` method. Two processes. No post was submitted. No browser was opened.

## Expected

The request has `sr` and `richtextJson`. It does not also keep `subredditName` or `richtext`.

## Actual

Both processes agreed. The object passed to `Submit` has keys `kind`, `richtext`, `richtextJson`, `runAs`, `sr`, `subredditName`, and `title`. `kind` is `self`. `sr` is `devvit`. `subredditName` is `devvit`. `title` is `Hello World`. `richtextJson` is the JSON document, and `richtext` is also present. `runAs` is `0`. The call then throws `client.Info is not a function` because the stub does not implement the follow-up read.

`SubmitRequest` declares `sr` and `richtextJson`. It does not declare `subredditName` or `richtext`. `SubmitRequest.fromJSON` copies only the declared fields. This run did not encode the request, so those extra keys were not shown on a wire payload. The mapped `sr` and `richtextJson` are set.

Not filed. The extra keys are on the object the client passes in, and the request type drops undeclared names when it is encoded with `fromJSON`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`@devvit/reddit` `Post.submit`. The spread copies `opts` after the mapped fields. The declared submit fields are still set.
