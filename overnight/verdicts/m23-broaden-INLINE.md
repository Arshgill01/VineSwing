# Verdicts — m23, broadening round 11 (INLINE: main thread; weaker evidence, see RUBRIC §7)

Night Garden (`writeups/night-garden.md`, 390 words, no prototype) vs Briarwood v2 (`writeups/briarwood-v2.md`, 420 words; its
prototype evidence leads with the bad finding, as RUBRIC §2 requires when only one side has a prototype).
Order (m23 is odd, pair 1): J1 and J3 see Night Garden as A; J2 sees Briarwood v2 as A.
**Bias warning:** I wrote both and want the broadening to succeed (it would retire the recurring risk), so I've tried to judge against that wish.

# J1 (Staff)
## Pair 1: Night Garden (A) vs Briarwood (B)
- Delightful UX: B · low · A is fresher (owls, gaze cones, moonlight), but turning cones are a rule to learn before the first step. B's swipe is understood instantly.
- Polish: B · high · B is prototyped and stable; A's cone timing, time-dependent solver and stealth readability on a phone are untested.
- Reddit-y: A · low · "u/x's owl caught me twice" is a more personal, comment-worthy trace than a bonked hedge, and a catch-rate goal is easier to rally around than par.
- Daily Content: A · low · A shared "4 in 10 caught" goal plus owls retiring every three nights gives a slightly more dramatic reveal.
- OVERALL: B (2–2; the UX tie-break)
- Strongest reason: same structure, but B's first ten seconds are proven, while A asks a tired judge to learn a timing rule first.
- What would flip it: an A prototype where a first-timer clears the first night without reading anything.

# J2 (Scroller)
## Pair 1: Briarwood (A) vs Night Garden (B)
- Delightful UX: A · low · A swipe-roll beats tap-tap-tap stepping for an 11pm thumb.
- Polish: A · high · A has screenshots that look finished.
- Reddit-y: B · low · Getting caught by a named owl stings in a way I'd comment about.
- Daily Content: B · low · I'd check whether we hit "4 in 10 caught".
- OVERALL: A (2–2; the UX tie-break)
- Strongest reason: A feels better under the thumb in the first ten seconds.
- What would flip it: make B's movement a swipe (slide until the next safe shadow).

# J3 (Engineer)
## Pair 1: Night Garden (A) vs Briarwood (B)
- Delightful UX: B · high · B's input and readability are verified at 390px; A's cones must stay legible at 37px cells with several overlapping.
- Polish: B · high · B's sims (par band, forecast honesty, goal hit rate) already exist; A needs a solver over (cell, step mod 4) states, cone tuning, and new forecast and goal sims.
- Reddit-y: A · low · Named owls that catch you edge out named hedges you bonk.
- Daily Content: B · low · B's goal mechanism is measured (53–69% exact hits); A's is not.
- OVERALL: B
- Strongest reason: A redoes all the risk retirement B has already done, for a fresher skin on the same structure.
- What would flip it: the same simulations run on A with equally good numbers.

## Result
**Briarwood v2 holds, 3–0 (inline).** Night Garden won Reddit-y with all three personas and Daily with two. It is the best answer so far to the
"familiar verb" risk, and the clear backup if Arsh weighs that risk above build risk (MORNING §6).
Rounds without a new champion: 1 (after rounds 9–10's run of new champions).
