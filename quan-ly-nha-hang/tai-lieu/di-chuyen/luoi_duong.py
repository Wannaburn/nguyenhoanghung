import re
src=open('fetch.py').read();exec(src[:src.index('n=len(S)')])
la=[10.7235+.0045*i for i in range(37)];lo=[106.6025+.0045*i for i in range(28)]
rows=[];[rows.extend([(a,b) for b in (lo if i%2 else lo[::-1])]) for i,a in enumerate(la)]
cols=[];[cols.extend([(a,b) for a in (la if i%2 else la[::-1])]) for i,b in enumerate(lo)]
import os
for nm,g in(('g',rows),('h',cols)):
    for k in range(0,len(g)-1,84):
        if not os.path.exists(f'{nm}{k//84:02d}.json'): get(g[k:k+85],f'{nm}{k//84:02d}')
print('XONG')
