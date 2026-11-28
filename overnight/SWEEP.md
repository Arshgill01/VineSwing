# Concept sweep 2 — 2026-11-28 (after REASSESSMENT)

## Gates (new; replace G1–G6 for this round)
- **A. Addictive solo core.** Arsh replays it unprompted; a loss makes you want one more. *Tested only with a toy, never with a pitch.*
- **R. Same-session Reddit-y.** In your first session you meet real redditors through their names, what they made and how they did. Not "tomorrow".
- **I. Inline-safe.** The feed card is tap-only. Gestures may live in expanded mode (`_direct_launch`).
- **C. Combination depth** (Arsh's filter). Choices interact; there's more than one good answer.
- **D. Distinct** from this round's field (Lumen, Fetch!, Yestermate, ThreadShift, Snip, Cubebound, Daily Siege, Raidyard).

## What made Clash Royale addictive (Arsh's reference) [judgment, from the game's design]
| Hook | What it does | Can we carry it to Reddit? |
|---|---|---|
| 3-minute matches | "Just one more" costs nothing | Yes |
| A real human on the other side, plus emotes | Losses sting and wins feel earned | **Async only.** Subs are too small for live matchmaking, especially during judging. Play against other redditors' recorded builds instead. |
| 8-card deck: counters, combos, elixir trades | Deep combinations from few parts, and every loss teaches something | Yes. This is the core. |
| Placement and timing skill | Mastery | Partly. A real-time battler is the riskiest thing to make feel good in 10 days. |
| Trophy ladder and arenas | Visible progress and loss aversion | Yes: a ladder inside the subreddit, plus flair |
| Chests and card unlocks | Variable reward, a reason to return | Lightly, as a daily rotating card pool |
| Clans: donations, wars | Social obligation | Yes, if the subreddit is the clan: a shared daily boss, team-ups |
| Watching top players' decks and copying them | Meta-learning and conversation | Yes: "copy u/x's build", comment debates |

**What this implies [judgment]:** the closest carry-over is an **async auto-battler against other redditors' builds**. Super Auto Pets and Backpack Battles prove the loop holds up commercially:
- you draft from a shop and arrange your units;
- your build fights a real player's snapshot automatically;
- lose, adjust, go again.

Your own snapshot becomes someone else's opponent within minutes. That gives same-session Reddit-y for free: every fight is against a named redditor. No one in this round's Discord field is doing it. The raid games (Raidyard, Trash Bandits) are a different loop. Trash Bandits' failure to place is the warning: the loop alone doesn't win, craft and readability do.

## Toy slate (built in this order; each is a ~60–90 s core loop with Briarwood-level craft, no Devvit layer)
1. **Garden auto-battler vs redditors' ghost teams.**
   - Shop of critters with interacting abilities, 5 board slots, short rounds.
   - Every opponent is a named redditor's build from today; your build joins the pool straight away.
   - Daily twist: today's critter pool and a weather modifier. Yesterday's champion team is today's boss for the whole subreddit.
2. **Lane duel** (closest to Clash Royale's real-time feel, and the riskiest):
   - tap a card, then tap a lane;
   - an elixir-style timer, 90 seconds against a ghost deck played by AI;
   - kept only if it feels good within a day.
3. **Switchyard, re-crafted** (Neon's concept; Arsh saw potential). Tap-placed track pieces, many valid solutions, and a wall of other players' solutions.

Kill rule: if Arsh doesn't replay a toy at least three times unprompted, it's out. Neon red-teams each surviving toy.

## What Reddit's most-played games add (Neon's survey: `research/09-reddit-top-games.md`; subscriber counts come from search-indexed pages because reddit.com blocks fetches, so treat them as approximate)
- **Player creations become posts other players play:** 10 of the top 16. Honk passed 300k subscribers *after* adding a level builder ([dev blog](https://developers.reddit.com/docs/blog/honk), checked). Its developer also made chook, a past hackathon winner. Others: Pixelary, Sword & Supper, Pocket Grids, Bunny Trials.
- **Progress that persists across posts:** Sword & Supper (a persistent character with XP and loot, missions posted by players), Farm Merge Valley, Honk and Meowi.
- **No top game has live 1v1.** Only Sword & Supper and BattleBirds offer real build-synergy depth. That's the open space Thicket aims at.
- **Previous-winners research vs this:** both point the same way (player content as posts). The winners research described what *judges* reward. This survey shows what *players* stay for: progress that persists, and creations that become posts.

## Toy 1 — Thicket (`prototypes/thicket/`): built 2026-11-28
- **Built:** a 6-round run with a shop (3 coins per critter, reroll for 1), 10 critters with interacting abilities, merges and levels, a deterministic battle with animation, sound and art, opponents who are named ghost redditors (preview their line before you fight), and today's standings.
- **Balance (bots, `balance.js`):** each critter's win rate when present is 38–48%. Draws are 18–20%, which is too high; tune later.
- **Not built yet:** the Reddit layer. Planned, from the survey:
  1. your best garden becomes a **challenge post** others try to beat, with a counter for how many redditors it beat;
  2. yesterday's champion becomes the subreddit's daily **boss**;
  3. **persistent** critter levels and trophies, plus subreddit flair.

## Verdict on Thicket — 2026-11-28, Arsh: "awful… 0 playability, 0 wanting to come back"
Killed. Lessons:
1. **No agency in the fight.** In an auto-battler you *watch*. Clash Royale hooks through real-time decisions (where and when you drop a card), and Thicket removed exactly that.
2. **Genre transplants invite "why not the original?"** Going full Clash Royale only sharpens that question.
3. **Twice now I designed from structure** (what judges reward, what the data says) instead of from a moment of fun. Next round starts from the *verb*: a crafted ~20-second feel test, judged by Arsh before any meta or Reddit layer is built.
Toy 2 (lane duel) is cancelled: it's a Clash clone, so it has the same problem.
