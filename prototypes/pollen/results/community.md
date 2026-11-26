Days per variant: 30. Players arrive one after another; each grows up to 6 flowers, all join the garden. Mix: 40% greedy, 40% noisy-greedy, 20% optimal. Values at the moment player k arrives.

### A. whole garden visible

| player k (N so far) | garden size | donors visible (unique) | par mean | days par=1 | days par<=2 | optimal routes (median) | par-keeping first donors (median) | 1-step greedy blooms | greedy crosses over par | 2-step lookahead blooms | lookahead over par |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40 | 40 (40) | 3.37 | 0/30 | 0/30 | 21 | 15 | 3% | 0.00 | 30% | 0.89 |
| 10 | 72 | 72 (48) | 2.33 | 1/30 | 21/30 | 6 | 11 | 93% | 0.04 | 93% | 0.00 |
| 50 | 164 | 164 (52) | 2.27 | 1/30 | 21/30 | 6 | 11 | 100% | 0.03 | 100% | 0.00 |
| 200 | 507 | 507 (60) | 2.27 | 1/30 | 21/30 | 6 | 11 | 100% | 0.03 | 100% | 0.00 |

All 200 sim players: 99% bloomed within 6; non-optimal players hit par 74% of the time.

### B. whole garden + target needs >=3 crosses even with every donor

| player k (N so far) | garden size | donors visible (unique) | par mean | days par=1 | days par<=2 | optimal routes (median) | par-keeping first donors (median) | 1-step greedy blooms | greedy crosses over par | 2-step lookahead blooms | lookahead over par |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40 | 40 (40) | 3.33 | 0/30 | 0/30 | 16 | 14 | 7% | 1.50 | 47% | 0.57 |
| 10 | 76 | 76 (50) | 3.07 | 0/30 | 0/30 | 174 | 42 | 93% | 0.00 | 93% | 0.00 |
| 50 | 197 | 197 (62) | 3.00 | 0/30 | 0/30 | 266 | 53 | 100% | 0.00 | 100% | 0.00 |
| 200 | 647 | 647 (86) | 3.00 | 0/30 | 0/30 | 445 | 82 | 100% | 0.00 | 100% | 0.00 |

All 200 sim players: 99% bloomed within 6; non-optimal players hit par 72% of the time.

### C. bed = 16 most recent flowers

| player k (N so far) | garden size | donors visible (unique) | par mean | days par=1 | days par<=2 | optimal routes (median) | par-keeping first donors (median) | 1-step greedy blooms | greedy crosses over par | 2-step lookahead blooms | lookahead over par |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40 | 16 (16) | 3.33 | 0/30 | 0/30 | 5 | 5 | 10% | 0.33 | 37% | 0.55 |
| 10 | 81 | 16 (3) | Infinity | 0/30 | 9/30 | 0 | 0 | 43% | 0.00 | 43% | 0.00 |
| 50 | 257 | 16 (2) | Infinity | 0/30 | 9/30 | 0 | 0 | 43% | 0.00 | 43% | 0.00 |
| 200 | 917 | 16 (2) | Infinity | 0/30 | 9/30 | 0 | 0 | 43% | 0.00 | 43% | 0.00 |

All 200 sim players: 43% bloomed within 6; non-optimal players hit par 38% of the time.

### D. fixed daily bed of 16 (sampled at day start)

| player k (N so far) | garden size | donors visible (unique) | par mean | days par=1 | days par<=2 | optimal routes (median) | par-keeping first donors (median) | 1-step greedy blooms | greedy crosses over par | 2-step lookahead blooms | lookahead over par |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40 | 16 (16) | 3.53 | 0/30 | 0/30 | 4 | 4 | 0% | - | 27% | 0.75 |
| 10 | 89 | 16 (16) | 3.53 | 0/30 | 0/30 | 4 | 4 | 0% | - | 40% | 0.50 |
| 50 | 310 | 16 (16) | 3.53 | 0/30 | 0/30 | 4 | 4 | 3% | 2.00 | 27% | 0.50 |
| 200 | 1133 | 16 (16) | 3.53 | 0/30 | 0/30 | 4 | 4 | 7% | 0.50 | 37% | 0.82 |

All 200 sim players: 21% bloomed within 6; non-optimal players hit par 0% of the time.
