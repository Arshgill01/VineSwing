"""Build isolated judge packets.
usage: python3 make_packets.py <match_id> <outroot> <first:second> [<first:second> ...]
'first' is the champion / higher seed. Position-bias rule (RUBRIC §3): for pair index i (1-based),
'first' is A for J1 and J3 when (match_parity + i) is even, and for J2 the other way round. Match parity comes
from the numeric part of match_id."""
import sys, os, shutil, re, json
here = os.path.dirname(os.path.abspath(__file__))
wd = os.path.join(here, '..', 'writeups')
mid, root, pairs = sys.argv[1], sys.argv[2], [p.split(':') for p in sys.argv[3:]]
parity = int(re.sub(r'\D', '', mid) or 0) % 2
manifest = {}
for j in ['J1', 'J2', 'J3']:
    d = os.path.join(root, mid, j); os.makedirs(d, exist_ok=True)
    for f in ['brief.md', 'staff.md', 'judge-instructions.md']:
        shutil.copy(os.path.join(here, f), d)
    shutil.copy(os.path.join(here, f'persona-{j}.md'), os.path.join(d, 'persona.md'))
    for i, (first, second) in enumerate(pairs, 1):
        first_is_A = ((parity + i) % 2 == 1)
        if j == 'J2': first_is_A = not first_is_A
        a, b = (first, second) if first_is_A else (second, first)
        shutil.copy(os.path.join(wd, a + '.md'), os.path.join(d, f'pair{i}-A.md'))
        shutil.copy(os.path.join(wd, b + '.md'), os.path.join(d, f'pair{i}-B.md'))
        manifest.setdefault(j, {})[f'pair{i}'] = {'A': a, 'B': b}
json.dump(manifest, open(os.path.join(root, mid, 'manifest.json'), 'w'), indent=1)
print(json.dumps(manifest, indent=1))
