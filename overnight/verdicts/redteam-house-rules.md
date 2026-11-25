# Post-mortem: House Rules (no placement)

## 1. Why it lost

**R1. On the phone it looked like a generic space dodge-and-collect game with a poll attached (40%).** The judge sees a glowing comet picking up dots in a starfield. That reads as the crowded reaction family ("over too quick"), close to "space shooter" on the NOT list. The only differentiator is the law strip, which is small text above a busy arena at 390px. Forty-five seconds of steering is shallow, and the parchment ledger and neon arena look like two different apps, which invites the "vibecoded" reading.

**R2. The judging-week ruleset was illegible or broken, with no way to patch it (30%).** By Dec 9–16 the laws had stacked past a dozen. The judge played "Laws 3, 9, 14, 17, 21…" with no idea what the base game was or which law caused which effect. That fails "legible, fair… easy to get the hang of", and a fixed tutorial can't cover rules that change every day. A degenerate combination lasted 24 hours, maybe on a judge's day, and the no-updates rule meant nobody could fix it.

**R3. The "parliament" was a ghost poll (35%).** In a sub with fewer than 200 members the bars read "2–1". The community act is a tap on one of three predefined options, a low-agency form in the moderately crowded poll family. The judge's vote changes nothing they can see in the session; it pays off tomorrow, and judges rarely come back. Next to UGC winners (BridgeDit, Sketchy) and Daily Siege's voted maps, it looked thin.

## 2. Can a 12-day build fix these?

- **R1: partly.** Replace the comet and starfield with an arena inside the ledger aesthetic (ink creatures on parchment). Make laws visible in play: each affected object wears its law's seal. Structurally, though, the depth lives in law combinations across days, and a judge sees only one day.
- **R2: yes.** Use a fixed 3–4-slot constitution in which each new law must replace one. Cut the pool to about 15 laws. Have a headless bot play every pair and triple and strike proposals that fail thresholds for variance and boredom. Show a one-line "what changed today" card before the first run.
- **R3: mostly structural.** Seed a believable ledger with named proposers and repeals, pin a comment thread for each proposal, and make the top scorer's swap prominent. The one-day lag before a vote pays off can't be built away.

## 3. The single highest-leverage change

**"Test-drive the bill."** On the result card, each of the three proposals becomes playable as a 15-second practice run under tomorrow's would-be rules, showing your score for each, and then you vote. In one session the judge gets three twists, sees the depth that comes from combinations, and casts an informed vote. The comments get real arguments ("Bill B breaks routing, scored 300"). Pair it with the capped constitution.

## 4. "Seen before" or NOT-looking-for risks

- **Comet/space arcade:** reads as near "space shooters" and as the crowded reaction family.
- **Community votes on tomorrow's content:** Daily Siege (map vote) and StickWobble (weekly vote) did it, and Nomic and "Twitch Plays" are known precedents.
- **Collective shared state without a skill loop:** the Hook-round family, in which nothing placed.
- **AI slop:** parchment and wax seals is a stock AI-generated theme, and a stacked list of laws breaks "fit the UI in the viewport".
