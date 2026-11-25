# 18 — Text fallback length

## Hypothesis

The page's text, markdown, and rich-text fallback shapes become a fallback string. A string of 40,000 characters is accepted. A string of 40,001 characters is rejected and the error names 40,000. Both documented `permissions` samples parse.

## Steps

[`parse-fallback.mjs`](parse-fallback.mjs) parses the two permissions samples with CLI 0.15.6 `parseAppConfigJson`. It passes the page's text, markdown, and rich-text shapes, plus 40,000 and 40,001 `a` characters, through `getCustomPostRichTextFallback`. That helper is what `submitCustomPost` and `setTextFallback` use immediately before the plugin call. The plugin was not called and no post was submitted. Two processes.

## Expected

The permissions samples parse. The three shapes produce a fallback string. 40,000 characters is returned. 40,001 characters throws, and the error includes `40000`.

## Actual

Both processes agreed. `permissions.reddit: true` parses as `enable: true`. The `asUser: ["SUBMIT_POST"]` sample parses, and the hydrated value is `[1]`, which is the proto value of `SUBMIT_POST`.

The text and markdown shapes are returned unchanged. The rich-text shape builds 187 characters and includes `Yay for text fallbacks!`. The page's rich-text block uses `RichTextBuilder` but its import line only imports `reddit`. `@devvit/web/server` does export `RichTextBuilder`. The shape was built with the class in scope, so this run did not throw `ReferenceError`.

A 40,000-character string and a 40,001-character string are both returned. `submitCustomPost` and `setTextFallback` pass that string on with no length check. The host was not asked. A support thread already reports `setTextFallback` failing once with a dependency error and then accepting the same body, including a 20,000-character probe. That failure was not re-run here.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit Reddit client. Host enforcement of the 40,000-character cap was not measured.
