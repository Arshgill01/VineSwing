# Vineswing on Reddit (Devvit Web)

This folder wraps the prototype in `../prototypes/vineswing` as a Devvit Web app. `npm run build` (`build.mjs`) produces:
- `public/splash.html`: the feed card (inline view). It shows the living preview of the Course of the Day and a Play button that opens the game full screen. Inline views take taps only, so the swing itself lives in expanded mode.
- `public/game.html`: the full game. The scripts, audio and font are separate files, because the web view allows no outside requests.
- `dist/server/index.cjs`: the server.

## What's real and what's simulated

The server handles three things:
- **Identity.** Your Reddit username is your name in the game.
- **Saves.** Your progress is stored in Redis, so it follows you between devices.
- **Leaderboards.** Each course has one. A time counts only after the server replays your input log through the same deterministic physics (`sim.js`) and the run actually finishes.

In-game boards mark real redditors with a green dot and list them separately under "Redditors only". Everything else is still the prototype's simulated community: the other runners, Course of the Day picks, posting courses, Pass the Vine, signs and challenges. Testers should be told this.

## Upload

The upload follows the account-safety rules in `../AGENTS.md`:
- Arsh's account only;
- one subreddit;
- no bursts.

The app is `vineswingg` ("vineswing" was taken). Its playtest sub is r/vineswingg_dev, live from v0.1.1 (Nov 29). On install, the app makes one post (`onAppInstall`, guarded by the Redis key `post:created`). Moderators can make another from the subreddit menu with "New Vineswing post".

```
npm run build
devvit upload              # private upload; can be installed only on a sub with <200 members
devvit install vineswingg_dev   # the one playtest sub (Devvit made it on first upload)
```

The font is Nunito (SIL Open Font License). The audio is CC0; see `../prototypes/vineswing/audio/CREDITS.md`.
