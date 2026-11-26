# Verdicts — m22 rejudge (INLINE: written by the main thread, not independent subagents; see RUBRIC §7, 2026-11-26)

**Why this match:** RUBRIC §5. Both finalists now have prototype evidence. Briarwood's original "would have stopped K of N"
replay failed in the prototype and is replaced by a forward forecast (measured in `prototypes/one-hedge/results/preview-test.md`).
Physics Parliament's free drafting failed in the prototype (36% of triples broken) and is replaced by a curated 7-law ballot.
Write-ups: `writeups/briarwood-v2.md` (420 words), `writeups/physics-parliament-v2.md` (412 words).
**Bias warning:** I wrote both concepts and both write-ups. Treat this as weaker evidence than m1–m21.

Order (m22 is even, pair 1): J1 and J3 see Briarwood v2 as A; J2 sees Physics Parliament v2 as A.

---
# J1 (Staff)
## Pair 1: Briarwood (A) vs Physics Parliament (B)
- Delightful UX: A · low · "Swipe: grab 3 apples, escape" plus a bonk tag is instantly legible. B's opener lost its best moment (Gravity Up was cut as broken), and its own evidence says clearing feels like luck.
- Polish: A · high · A deterministic grid, verified readable at 390px, against physics where even the curated 7-law set leaves 16 of 35 triples knife-edge and two laws are invisible until they act.
- Reddit-y: A · low · Every player plants a named hedge that tomorrow's racers hit and steers one shared par goal. B's community act is a vote from a fixed menu ("players choose but never author").
- Daily Content: B · low · "What law passed tonight?" is the stronger overnight cliffhanger; A's goal verdict is close behind.
- OVERALL: A
- Strongest reason: After both prototypes, A's core is proven readable and stable, while B had to cut the very laws that made it surprising, and its aiming still clears only 6–17% of the time under thumb noise.
- What would flip it: Evidence that B's four-flick, bulbs-only scoring makes clearing feel earned (≥50% clears for a careful player) while keeping one wow law.

# J2 (Scroller)
## Pair 1: Physics Parliament (A) vs Briarwood (B)
- Delightful UX: B · low · The hedgehog bonk is clear and cute in two seconds. A's curving ball is nice, but if I shatter 2 of 5 and can't tell why, I scroll on.
- Polish: B · high · B looks finished in its screenshots. A admits laws I can't see until they act.
- Reddit-y: B · low · "14 of 24 hedgehogs will bonk my sapling tomorrow" is a reason to come back and brag. A's Aye/Nay is a poll.
- Daily Content: A · low · I'd open tomorrow's post to see what law passed.
- OVERALL: B
- Strongest reason: B gives me a personal stake (my sapling, tomorrow's bonks) on top of an instantly clear game; A gives me a vote.
- What would flip it: Make A's opener as instantly clear and fair as B's, so the first run feels like skill, not luck.

# J3 (Engineer)
## Pair 1: Briarwood (A) vs Physics Parliament (B)
- Delightful UX: A · high · Prototype-verified: 37px cells, 11/11 swipes registered, no scroll. B's prototype shows bank shots needing 1–2° precision.
- Polish: A · high · A grid plus BFS plus nightly scheduler is low-risk; the remaining risks (caps, rooting order, forward forecast) are already simulated. B needs physics tuning, a nightly bot-check pipeline and a fallback when the voted triple fails it.
- Reddit-y: A · low · Both have real shared state; A's is contributed by every player, B's by the ballot.
- Daily Content: A · low · A's content self-generates with measured stability (par in band on 96–99% of simulated days). B's daily change is one law from a menu of 7, i.e. 35 possible triples.
- OVERALL: A
- Strongest reason: A survives a 12-day solo build; B's charm depends on exactly what the prototype showed is fragile.
- What would flip it: A prototype of B where a curated triple plays well under human thumbs on a real phone.

---
## Result
**Briarwood v2 3–0** (inline). Briarwood keeps the crown with its prototype evidence included. Physics Parliament lost ground
after prototyping: its main fix (a curated set) removes Gravity Up, the "wait, what?" moment that won it UX in m12, m13 and m15.
