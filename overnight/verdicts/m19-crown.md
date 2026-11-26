# Verdicts — m19-crown (verbatim judge output)

```json
{
 "J1": {
  "pair1": {
   "A": "wildwood",
   "B": "thornfield"
  }
 },
 "J2": {
  "pair1": {
   "A": "thornfield",
   "B": "wildwood"
  }
 },
 "J3": {
  "pair1": {
   "A": "wildwood",
   "B": "thornfield"
  }
 }
}```

---
# J1
## Pair 1: Wildwood (A) vs Thornfield (B)
- Delightful UX: A · low · A's first screen tells a phone judge both what to do and why ("Swipe: grab 3 apples, escape" plus "Goal: just right"), and its too easy / just right / too hard dial reads at a glance, while B's bare "Swipe." leaves the apples and the shared goal to be discovered.
- Polish: A · low · A judges a coarse band, so the many saplings planted each day and the generator fallback can land it reliably without the verdict feeling arbitrary; B's "exactly 11" can be missed by one through no one's fault, which looks like a rough edge in a demo week with few players.
- Reddit-y: B · low · An exact shared number gives the comment section a concrete scoreboard to rally around ("we're at par 13!") and a near-miss to argue about, which is slightly livelier than steering a three-position dial.
- Daily Content: B · low · B's "Goal par 11 — we grew par 12. So close." reveal gives each morning post more suspense and more variety in its targets than A's three-state verdict, which will probably say "just right" most days.
- OVERALL: A
- Strongest reason: The two concepts are almost identical, so the decision comes down to the first minute on a phone, and A's opening screen states the objective and the community goal while B's says only "Swipe."
- What would flip it: Give Thornfield's first screen the same contextual hint and visible goal ("Swipe: grab 3 apples, escape · Goal: par 11"), so its sharper exact-par target no longer costs it on onboarding.

---
# J2
## Pair 1: Thornfield (A) vs Wildwood (B)
- Delightful UX: B · low · On my phone at 11pm, "Swipe: grab 3 apples, escape." tells me the whole objective in one glance, while A's bare "Swipe." leaves me guessing what the apples are for, and the too easy / just right / too hard dial reads instantly where "tomorrow's par: exactly 11" needs me to already understand par.
- Polish: B · low · B's first screen explains itself with one contextual hint, which matches the brief's "immediately understandable" bar, though its "Goal: just right" header is slightly cryptic before you have played.
- Reddit-y: A · low · An exact shared number ("we're at par 13!") gives the comment section something concrete to argue and coordinate around, which beats the vaguer "the dial says too hard!"
- Daily Content: A · low · "Goal par 11 — we grew par 12. So close." is a sharper daily cliffhanger than a three-band dial, which is easy to land in "just right" and so creates less suspense about the morning reveal.
- OVERALL: B
- Strongest reason: The two concepts are nearly the same game, and the deciding difference for a cold scroller is that B's first ten seconds state the goal, so I actually start playing instead of scrolling past.
- What would flip it: Give Thornfield B's one-line objective hint ("Swipe: grab 3 apples, escape.") on the first screen; then its sharper exact-par goal would win outright.

---
# J3
## Pair 1: Wildwood (A) vs Thornfield (B)
- Delightful UX: A · low · A's first screen tells a cold judge the whole objective ("Swipe: grab 3 apples, escape") and shows the shared goal up front, and its Goldilocks dial (too easy / just right / too hard) reads instantly on a phone. B's bare "Swipe." and exact-par meter make a newcomer work out what they are aiming for.
- Polish: A · low · A's banded goal is forgiving to tune and survives the shortcuts a 12-day build forces. An exact par target is brittle: one sapling can move par by several steps, many planters overlap, and the meter's projection goes stale. B's shipped game would mostly report near-misses, or need heavy generator steering to ever land "exactly 11".
- Reddit-y: B · low · A concrete shared number gives sharper, more quotable coordination in comments ("we're at par 13!") and a clearer collective puzzle than a vague "too hard" band.
- Daily Content: B · low · A different exact par target each day, plus a precise verdict ("Goal par 11, we grew par 12. So close."), creates more day-to-day intrigue and variety than a band the community will usually land in.
- OVERALL: A
- Strongest reason: The two concepts are nearly identical, and A's goal band plus explicit first-swipe hint is the version that ships robustly and reads at a glance for a judge on a phone. B's exact-par goal adds sharpness that is fragile under real concurrency and tuning.
- What would flip it: Give Thornfield a goal-stating first hint and make its target a narrow par band (e.g. "par 10–12", with exact 11 as a bonus "perfect garden"). That keeps its concrete-number intrigue without the brittleness.
