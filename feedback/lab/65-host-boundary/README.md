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

## Unblocked on 2026-11-26

Arsh registered `breaklab-probe` for u/BrightyBrainiac. The project is `/home/deskline/work/breaklab-host/breaklab-probe`. `devvit list apps` now includes it with 0 installs. `fallstack`, `ReviewLock`, and `modmirror` were not used.

The CLI still waits on a localhost redirect. `getCodeFromWizard` uses the copy-paste prompt only when `isWebContainer()` is true (`SHELL` `/bin/jsh` and `process.versions.webcontainer`). On this Linux VM it uses `getCodeThroughRedirectURL`: a localhost listener, and `redirect_url` pointing at that listener. A browser on another machine cannot open that port. The portal reports that it is unable to connect and does not show a code, even though `devvit new <code>` accepts one. The redirect URL from Arsh's browser was replayed with curl to the VM listener. The init then extracted the template. The log, with the state redacted, is [evidence/devvit-new.log](evidence/devvit-new.log).

A search of the 2026-11-25 Discord export found no message about this wizard. Filed as F68.
