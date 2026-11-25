# 11 — HTTP allowlist in the schema and the fetch clients

## Hypothesis

The HTTP page's domain list parses. `http: true`, which the page still allows, parses. A wildcard, a protocol, and a path do not. Server `fetch` sends `https://example.com` and does not send a host outside the list or an `http://` URL. The client wrapper refuses an external URL and a same-origin path that does not start with `/api/`.

## Steps

1. [`parse-http.mjs`](parse-http.mjs) parses the documented `permissions.http.domains` sample, `permissions.http: true`, `*.example.com`, `https://api.example.com`, `api.example.com/webhooks`, an empty string, and `enable: true` with no domains. Two processes. CLI 0.15.6 `parseAppConfigJson`.
2. [`http-forward.mjs`](http-forward.mjs) installs the published server fetch polyfill over a plugin that records `Fetch`. It requests `https://example.com/api/data` (on the global list and in the page sample), `https://not-on-the-list.example/x`, and `http://example.com/api/data`. It then calls `@devvit/web-view-scripts` `fetch` with an external URL, a same-origin `/user-data`, and a same-origin `/api/user-data`. Two processes.
3. [`http.test.js`](http.test.js) was run from lab 03's harness. It fetches the allowed sample host and the unlisted host. Two vitest processes. The file is stored here so lab 03 stays the original suite.

No upload. Existing apps were not modified.

## Expected

The documented domain list parses. `http: true` parses. Wildcard, protocol, and path fail. The plugin records only `https://example.com/api/data`. The client wrapper does not call through for the external URL or for `/user-data`.

## Actual

The documented domain list parses. `enable: true` with no domains parses. `http: true` fails with `permissions.http is not of a type(s) object`. The page says apps can still configure `http: true`.

`*.example.com`, `https://api.example.com`, `api.example.com/webhooks`, and `""` all parse. The page says wildcards, protocols, and paths are not allowed. The domain item schema is an unconstrained string.

The server polyfill forwarded all three URLs, including the unlisted host and `http://`. It does not read `permissions.http.domains` and it does not require `https`. The client wrapper forwarded the external URL with no `Authorization` header, and it forwarded `/user-data` with `Authorization: Bearer …`. The page says client code cannot fetch external domains and that an app-server path must start with `/api/`.

The harness throws the same "not allowed in tests" error for `example.com` and for the unlisted host. The testing guide already says every fetch throws until it is mocked, so that throw is not a new defect. The two published global lists contain the same 33 names.

Support threads already tell developers that review rejects wildcards. This lab did not submit a domain for review, and it did not open a webview, so it does not claim the host completes these requests.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit schema, the HTTP page, and the two published fetch implementations. Host review and webview CSP were not measured.
