# Lấp đoạn còn thiếu của các đường dài: tìm đường giữa hai đầu mút gần nhau của cùng một tên đường. Chạy trong thư mục dữ liệu.
import json,glob,collections,math,os
src=open('fetch.py').read();exec(src[:src.index('n=len(S)')])
E=collections.defaultdict(set)
for f in glob.glob('[rcghk][0-9]*.json')+['t0.json','t1.json']:
    for l in json.load(open(f))['routes'][0]['legs']:
        for s in l['steps']:
            n=(s.get('name') or '').strip();c=[tuple(x) for x in s['geometry']['coordinates']]
            if n and not n.lower().startswith(('hẻm','ngõ')):
                for a,b in zip(c,c[1:]):
                    if a!=b:E[n].add((min(a,b),max(a,b)))
d=lambda a,b:math.hypot((a[0]-b[0])*.982,a[1]-b[1])*111320
J=[]
for n,es in E.items():
    if sum(d(*e) for e in es)<1500:continue
    par={}
    def r(x):
        while par.setdefault(x,x)!=x:x=par[x]
        return x
    deg=collections.Counter()
    for a,b in es:par[r(a)]=r(b);deg[a]+=1;deg[b]+=1
    ends=[x for x in deg if deg[x]==1];c=[]
    for i,a in enumerate(ends):
        for b in ends[i+1:]:
            g=d(a,b)
            if 25<g<1600 and r(a)!=r(b):c.append((g,a,b))
    for g,a,b in sorted(c):
        if r(a)!=r(b):par[r(a)]=r(b);J.append((g,a,b))
print(len(J),'đoạn hở');J.sort(key=lambda j:(round(j[1][1]/.02),j[1][0]))
pts=[(p[1],p[0]) for g,a,b in J for p in (a,b,a)]
k=len(glob.glob('k*.json'))
for i in range(0,len(pts),90):
    if i//90<20:get(pts[i:i+90],f'k{k+i//90:02d}')
