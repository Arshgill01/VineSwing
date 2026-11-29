# Vineswing on Reddit (Devvit Web)

This folder wraps the prototype in `../prototypes/vineswing` as a Devvit Web app. `npm run build` (`build.mjs`) produces:
- `public/splash.html`: the feed card (inline view). It shows the living preview of the Course of the Day and a Play button that opens the game full screen. Inline views take taps only, so the swing itself lives in expanded mode.
- `public/game.html`: the full game. The scripts, audio and font are separate files, because the web view allows no outside requests.
- `dist/server/index.cjs`: the server.

## What's real and what's simulated

The server code is `src/server/logic.ts`; it doesn't depend on Devvit, and the local tests run it against an in-memory Redis. What it handles:
- **Identity.** Your Reddit username is your name in the game.
- **Saves.** Progress is stored in Redis, so it follows you between devices. Each account on a shared device gets its own save.
- **Leaderboards.** Each course has one. A time counts only after the server replays the input log through `sim.js` and the run finishes.
- **Player-built courses and Pass the Vine parts.**
  - Each course is checked piece by piece, and the builder's clear is replayed before it's accepted.
  - For a relay part, the earlier parts must be unchanged.
  - Courses show up for every player in the game's Courses → Redditors tab.
  - The app never posts them to Reddit. That's deliberate: bursts of app-made posts are a ban trigger.
- **Signs.** These come from the fixed phrase kit (players can't write free text), with upvotes. Limits: 12 courses and 30 signs per player per day.
- **Sharing.** Share opens Reddit's share sheet. The shared link carries the course, so it opens straight into it.

Real players get a green dot. The other runners, Course of the Day picks, challenges and comments are still simulated, and real players' courses get no simulated comments.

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
