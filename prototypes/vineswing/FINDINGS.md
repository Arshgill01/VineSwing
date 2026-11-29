# Vineswing: the full loop (prototype)

Open `index.html`. It is one self-contained file and works offline on a phone or desktop (hold = mouse, touch or Space; R restarts).

## What's in it

- **The run:** the swing verb from feel test A.
  - Extra pieces: hanging brambles, thorn balls, gust leaves (speed boost), bob pegs (move up and down), and acorns (optional pickups).
  - Instant retry, plus a restart button.
  - Medals: Finished; Silver (within 25% of the builder's time); Gold (beat the builder).
- **Today:** the Course of the Day.
  - An animated preview of the #1 runner's ghost.
  - Streak, a countdown, and Yesterday's result.
  - "Copy result for the comments", shaped like a Wordle share.
- **Courses:** the subreddit's posts, sorted Hot / New / Top / Hardest.
  - Every course is a post, with a thumbnail of the whole course.
  - Each card shows runners, finish rate and likes.
- **Post page:** the in-game view of one post.
  - Leaderboard, top comments and a remix button.
  - When you play it, you race up to five ghosts: the builder, the player just ahead of you, #1, your best run, and someone who fell.
  - Marks show where the crowd fell.
- **Build:** the course editor.
  - Tap to place, drag to move, drag empty space to scroll; zoom; undo; copy; delete.
  - Drag the finish gate to set the length.
  - A reach ring shows how far a vine reaches from the selected peg.
  - Your last test attempt is drawn as a dotted line, and your falls are marked.
  - **You must clear the course to post it**, and your clear becomes the builder time.
  - Post → it appears in the feed. Simulated redditors start playing it within seconds, and you get notifications: first finish, "beat your builder time", rage-quits, milestones.
- **You:** level and XP.
  - Leveling unlocks builder pieces (Lv 2 hanging, 3 thorn ball, 4 gust leaf, 5 bob peg).
  - Leveling also unlocks hats, which show on your ghost. The crown is reserved for creators whose course gets featured.
  - "Skip to tomorrow" simulates the night: a new Course of the Day (possibly yours), rivals beating your times, and your posts filling up.

## What's real and what's simulated

- **Real:**
  - The physics.
  - The editor and the clear check.
  - Replays: every run is stored as a tiny input plan and re-simulated deterministically. The game checks that your logged run replays to the identical time.
- **Simulated:** the other people.
  - 49 generated courses. Each one was solved by a planner bot before it was allowed in.
  - 50–300 simulated players per course. Each retries with human-like timing noise and gets steadier with each try, and each has a name and a hat.
  - Your own posts are played by bots using jittered copies of your clearing run. So a mean course really does get a low finish rate and rage-quits.
- **Nothing leaves the device.** State is stored in localStorage; reset it in You → Reset.

## Why it ports to Devvit cleanly (design, not yet built)

- **A run is a plan.** A plan is a list of `[hold, wait]` tick pairs, so a 6-second run is about 20 numbers. Because physics uses only `+ − × ÷ √`, the server can re-simulate the plan to verify the time. That makes the leaderboards cheat-resistant at almost no cost.
- **The same plans are the ghosts.** No path data needs to be stored.
- **Posts:**
  - Course of the Day is a daily scheduled post.
  - A player's course becomes a post when it's published (`submitCustomPost` with the course JSON).
- **Redis keys:**
  - `course:{id}` holds the course.
  - `lb:{id}` is a sorted set of times.
  - `plan:{id}:{user}` holds the best plan for each user.
  - `falls:{id}` is a histogram of where players fell.
- **The crowd's notes** (first finish, someone beating your time) map to the server's stored state; how they get delivered is still open.
- **Inline vs expanded:** inline mode only allows a tap, so the feed card and post page work inline. The run and the editor need expanded mode.

## Honest caveats

- **The planner bots are good**, so leaderboard tops sit around 4–5 s. A first human finish ranks low, which is realistic but harsh.
- **The new-creator boost is a design choice.** A first-time creator's course gets a 1.6× boost toward Course of the Day if it plays well (≥20 plays, 20–90% finish rate). It makes the "you got featured" moment reachable in the demo.
- **The comments are templates** keyed to the course's stats.
- **Not yet validated:**
  - whether building on a phone is fun;
  - whether people actually want to post.
  
  That is the test.

## Files

- `sim.js`: engine (physics, plans, planner, simulated players).
- `gen.js`: builds `data.js`, the simulated community (`node gen.js`, about 45 s).
- `render.js`: drawing.
- `backend.js`: the simulated server.
- `app.js`: shell, tabs and post pages.
- `play.js`: the run.
- `editor.js`: the course editor.
- `build.js`: produces `index.html`.
- `headless.js`: a full phone tour with a bot. It plays the daily course, then builds, clears and posts a course, waits for sims, and skips a day. Shots go to `shots/`.
