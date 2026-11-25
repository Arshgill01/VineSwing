# 21 — Navigation URL checks

## Hypothesis

The page's `https` examples are emitted. `ftp://example.com/file` and `javascript:alert(1)` are rejected because a URL must be http or https and must have a domain.

## Steps

[`navigate.mjs`](navigate.mjs) imports `navigateTo` and stubs `parent.postMessage`. It calls the three documented `https` URLs, then `ftp://example.com/file`, `javascript:alert(1)`, `http://`, and `not a url`. Two processes. No browser was opened.

## Expected

The YouTube URL and both Reddit URLs are emitted unchanged. `ftp` and `javascript` throw, and the error says the URL must be http or https. `http://` and `not a url` throw because they are not valid URLs with a domain.

## Actual

Both processes agreed. The three documented URLs are posted unchanged. `ftp://example.com/file` and `javascript:alert(1)` are posted too. `navigateTo` only rejects a string that `new URL` cannot parse. `http://` and `not a url` throw `TypeError: Invalid URL`. A `javascript:` URL has no host and is still emitted.

The host confirmation dialog was not observed. A support thread already reports `navigateTo` returning without error for an https Reddit comment URL while the webview stays on the page. That host behavior was not re-run.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit client `navigateTo`. Host handling of the emitted URL was not measured.
