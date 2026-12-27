import json,sys,time,urllib.request
from stores import S
def get(pts,name):
    u='https://router.project-osrm.org/route/v1/driving/'+';'.join(f'{b:.5f},{a:.5f}' for a,b in pts)+'?steps=true&overview=false&geometries=geojson&continue_straight=false'
    for k in range(3):
        try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'store-distance-map/1.0'}),timeout=25));break
        except Exception as e: print(name,k,e);time.sleep(2);r=None
    if r: json.dump(r,open(name+'.json','w'));print(name,r['code'],len(r['routes'][0]['legs']),round(r['routes'][0]['distance']/1000))
    time.sleep(1.2)
n=len(S)
# chu trình đi qua mọi cặp có hướng đúng một lần (Hierholzer)
adj={i:[j for j in range(n) if j!=i] for i in range(n)};st=[0];c=[]
while st:
    if adj[st[-1]]: st.append(adj[st[-1]].pop())
    else: c.append(st.pop())
json.dump(c,open('tour.json','w'));P=[(s[3],s[4]) for s in S]
get([P[i] for i in c[:56]],'t0');get([P[i] for i in c[55:]],'t1')
if 'luoi' not in sys.argv: sys.exit()  # thêm tham số 'luoi' để lấy lại lưới đường nền
la=[10.722+.0095*i for i in range(18)];lo=[106.600+.0098*i for i in range(14)]
rows=[];[rows.extend([(a,b) for b in (lo if i%2 else lo[::-1])]) for i,a in enumerate(la)]
cols=[];[cols.extend([(a,b) for a in (la if i%2 else la[::-1])]) for i,b in enumerate(lo)]
for nm,g in(('r',rows),('c',cols)):
    for k in range(0,len(g)-1,84): get(g[k:k+85],nm+str(k//84))
