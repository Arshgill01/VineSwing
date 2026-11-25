import json,re,sys,os,collections
root=sys.argv[1]; m=sys.argv[2]
man=json.load(open(os.path.join(root,m,'manifest.json')))
res=collections.defaultdict(list)
for j,pairs in man.items():
    txt=open(os.path.join(root,m,j,'verdicts.md')).read()
    for blk in re.split(r'^## ',txt,flags=re.M)[1:]:
        n=re.match(r'Pair (\d+)',blk).group(1)
        o=re.search(r'OVERALL:\s*\**\s*([AB])',blk).group(1)
        p=pairs[f'pair{n}']
        key=tuple(sorted([p['A'],p['B']]))
        crit=re.findall(r'- (Delightful UX|Polish|Reddit-y|Daily Content):\s*\**\s*([AB])',blk)
        res[key].append((j,p[o],{c:p[w] for c,w in crit}))
for k,v in res.items():
    c=collections.Counter(w for _,w,_ in v)
    print(' vs '.join(k),'=>',dict(c))
    for j,w,cr in v: print('   ',j,w,'|',' '.join(f"{c[:6]}:{x[:10]}" for c,x in cr.items()))
