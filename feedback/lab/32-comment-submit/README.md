# 32 — Comment submit

## Hypothesis

The `submitComment` JSDoc sample reaches the comments plugin with its id, text, and `runAs`.

## Steps

[`comment.mjs`](comment.mjs) imports `reddit` from `@devvit/web` 0.15.6 and stubs `LinksAndComments.Comment`. The stub records the request and returns one comment thing. It calls the sample inside `runWithContext`:

```ts
reddit.submitComment({ id: 't1_1qgif', text: 'Hello world!', runAs: 'APP' })
```

Two processes. No comment was submitted. No browser was opened.

## Expected

The call reaches the plugin. The request keeps the id `t1_1qgif`, the text `Hello world!`, and `runAs` `APP`. It does not throw before the plugin.

## Actual

Both processes agreed. The call does not throw. The plugin request keys are `thingId`, `text`, `richtextJson`, and `runAs`. `thingId` is `t1_1qgif`. `text` is `Hello world!`. `runAs` is `0`, which is `APP`, and the property is present. The returned comment id is `t1_reply` and its body is `Hello world!`.

Not filed. The id is sent as `thingId`. The text and `runAs` are on the request.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`@devvit/reddit` `Comment.submit`. The sample matches the client.
