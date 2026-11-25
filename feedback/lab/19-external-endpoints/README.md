# 19 — External endpoint config and error samples

## Hypothesis

The page's `externalEndpoints` example parses. A path that is not under `/external/`, a scope other than `install` or `global`, and a name with a space are rejected. The fetch samples' failure branch reads the response body.

## Steps

[`parse-external.mjs`](parse-external.mjs) parses the documented endpoints, then the shapes the page's path and scope rules exclude. The published block is a `server` property, so the successful case wraps it with `name`. [`error-path.mjs`](error-path.mjs) runs the failure branch as published: `rsp` is the response, and the next line reads `msg.text()`. Two processes each. No external request was sent and nothing was uploaded.

## Expected

The documented endpoints parse. `/api/...`, scope `callback`, a spaced name, and `/external/` with no path fail. An omitted `scopes` list becomes install. On a failed response, the sample reads that response's body and includes the status in the thrown error.

## Actual

Both processes agreed.

The raw block is not a JSON document, because it begins with `"server"`. The object it describes parses. `onCommentProcessed` hydrates to scope `1` (`SCOPE_INSTALL`). `onImageGenerated` hydrates to scope `2` (`SCOPE_GLOBAL`). A path outside `/external/`, scope `callback`, a spaced name, and `/external/` with no further path are rejected.

An explicit `scopes: []` parses and stays empty. The page does not say an empty list is invalid, so that was not filed. Omitted scopes become install. Both `install` and `global` together parse, which matches the page's statement that an endpoint declares the scopes it supports.

One comment in the callback section writes `/external/on/comment-processed`. The declared route and the handler use `/external/on/comment/processed`. The schema accepts either path. That mismatch was not filed.

All three fetch samples handle `!rsp.ok` by calling `msg.text()`. `msg` is never declared. Both runs throw `ReferenceError: msg is not defined` before `.catch` can run. No HTTP status is reported.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit external-endpoints page. The schema rejected the path and scope shapes the page excludes.
