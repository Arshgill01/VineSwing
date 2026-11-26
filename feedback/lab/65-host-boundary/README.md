# 65 — Host deploy without a browser

## Question

Can the logged-in CLI upload a new throwaway app and install it on a private test subreddit without the browser wizard?

## Command

Empty directory `/tmp/devvit-new-probe`. No portal code.

```
timeout 12 devvit new
```

Exit 124. The process was still waiting. Enter was not pressed, so the CLI did not open a browser. The `state` query value is redacted.

## Output

```
Please open Reddit to continue:

https://developers.reddit.com/new?source=linux&skip_oauth=true&redirect_url=http%3A%2F%2Flocalhost%3A41097%2F%3Fstate%3DREDACTED

Press enter to open this link immediately...
```

## Why this blocks

`devvit new` with no code calls `getCodeThroughRedirectURL` in `@devvit/cli@0.15.6` `dist/commands/init.js`. This machine is not a web container, so the copy-paste wizard is not used. The command starts a localhost listener and waits for the portal to redirect a code back. `devvit upload` and `devvit playtest` can install onto a subreddit of fewer than 200 subscribers, and playtest can create `r/[app-name]_dev`, but playtest errors with "Your app doesn't exist yet" until `devvit init` has registered the app. `devvit list apps` for u/BrightyBrainiac shows only `fallstack`, `ReviewLock`, and `modmirror`. Those were not uploaded, installed, or playtested.

No host result below this line is from Reddit's backend.
