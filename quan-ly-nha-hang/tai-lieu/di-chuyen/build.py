# Tạo ../../di-chuyen.js từ dữ liệu OSRM và Nominatim (bản đồ vector tự vẽ trên canvas).
#   t*.json  đường đi giữa mọi cặp cửa hàng (fetch.py) · g*/h*/r*/c*.json  lưới đường (luoi_duong.py, fetch.py luoi) · water.json  sông, sân bay, công viên
# Cách dùng: python3 build.py <thư mục chứa các file json>
import json,sys,math,pathlib,collections,unicodedata
H=pathlib.Path(__file__).parent;sys.path.insert(0,str(H));from stores import S
sys.setrecursionlimit(20000)
D=pathlib.Path(sys.argv[1]);K=80000;C=math.cos(math.radians(10.8));LA,LO=10.900,106.590
W,HH=round(.150*K*C),round(.190*K)   # 1 đơn vị ≈ 1,39 m
P=lambda p:((p[0]-LO)*K*C,(LA-p[1])*K)
def simp(p,e):
    if len(p)<3:return p
    (ax,ay),(bx,by)=p[0],p[-1];L=math.hypot(bx-ax,by-ay);d=[(abs((by-ay)*(x-ax)-(bx-ax)*(y-ay))/L if L else math.hypot(x-ax,y-ay)) for x,y in p[1:-1]]
    i=max(range(len(d)),key=d.__getitem__)
    return [p[0],p[-1]] if d[i]<e else simp(p[:i+2],e)[:-1]+simp(p[i+1:],e)
def enc(p,e=2.5):
    p=[(round(x),round(y)) for x,y in simp(p,e)];o=[*p[0]]
    for a,b in zip(p,p[1:]):
        if a!=b:o+=[b[0]-a[0],b[1]-a[1]]
    return ' '.join(map(str,o))
legs=lambda f:json.load(open(f))['routes'][0]['legs']
ALLEY=('hẻm','ngõ','ngách')
# --- đường đi giữa các cửa hàng + chỉ dẫn
MOD={'left':'l','slight left':'l','sharp left':'l','right':'r','slight right':'r','sharp right':'r','uturn':'u','straight':'s'}
def steps(l):
    o=[]
    for s in l['steps']:
        t=s['maneuver']['type'];n=(s.get('name') or s.get('ref') or '').strip();d=s['distance']
        if t=='arrive':continue
        k='d' if t=='depart' else 'o' if t in('roundabout','rotary') else MOD.get(s['maneuver'].get('modifier','straight'),'s')
        if o and (d<15 or (n and n==o[-1][1] and (k=='s' or t not in('turn','end of road'))) or (not n and k=='s') or t.startswith('exit')): o[-1][2]+=d;continue
        o.append([k,n,d])
    return [[k,n,round(d)] for k,n,d in o]
tour=json.load(open(D/'tour.json'));L=legs(D/'t0.json')+legs(D/'t1.json');pairs={}
for (i,j),l in zip(zip(tour,tour[1:]),L):
    g=[]
    for s in l['steps']:
        for c in s['geometry']['coordinates']:
            p=P(c)
            if not g or g[-1]!=p:g.append(p)
    pairs[S[i][0]+'>'+S[j][0]]={'m':round(l['distance']),'d':enc(g,1.5),'s':steps(l)}
assert len(pairs)==len(S)*(len(S)-1)
# --- lưới đường: gom cạnh theo tên rồi nối thành đường liền
E=collections.defaultdict(set);best={}
for f in sorted(D.glob('[rcghk][0-9]*.json'))+[D/'t0.json',D/'t1.json']:
    for l in legs(f):
        for s in l['steps']:
            n=(s.get('name') or s.get('ref') or '').strip();c=[tuple(x) for x in s['geometry']['coordinates']]
            for a,b in zip(c,c[1:]):
                if a==b:continue
                k=(min(a,b),max(a,b))
                if k not in best or (n and not best[k]):best[k]=n
for k,n in best.items():E[n].add(k)
def dist(a,b):return math.hypot((a[0]-b[0])*C,a[1]-b[1])*111320
def join(es):
    adj=collections.defaultdict(list)
    for a,b in es:adj[a].append(b);adj[b].append(a)
    left=set(es);out=[]
    key=lambda a,b:(min(a,b),max(a,b))
    def walk(a):
        p=[a]
        while True:
            q=[b for b in adj[p[-1]] if key(p[-1],b) in left]
            if not q:return p
            if len(p)>1:
                ux,uy=p[-1][0]-p[-2][0],p[-1][1]-p[-2][1]
                q.sort(key=lambda b:-((b[0]-p[-1][0])*ux+(b[1]-p[-1][1])*uy)/(math.hypot(b[0]-p[-1][0],b[1]-p[-1][1])))
            left.discard(key(p[-1],q[0]));p.append(q[0])
    for a in sorted(adj,key=lambda x:(len(adj[x])!=1,x)):
        while any(key(a,b) in left for b in adj[a]):out.append(walk(a))
    return out
names=[];roads=[[],[],[],[]]
for n,es in sorted(E.items()):
    tot=sum(dist(a,b) for a,b in es);al=n.lower().startswith(ALLEY)
    if n and al and tot<60:continue
    k=3 if al or not n else 0 if tot>4500 else 1 if tot>1500 else 2
    idx=-1
    if n:names.append(n);idx=len(names)-1
    for c in join(es):
        if sum(dist(a,b) for a,b in zip(c,c[1:]))<(60 if n and not al else 45):continue
        q=[P(x) for x in c]
        if all(x<-200 or x>W+200 or y<-200 or y>HH+200 for x,y in q):continue
        roads[k].append(f'{idx} '+enc(q,2.5))
wj=json.load(open(D/'water.json'))
def lines(q):
    r=[]
    for x in wj.get(q,[]):
        if x['class'] not in('waterway','aeroway','leisure'):continue
        g=x['geojson'];c=g['coordinates'];t=g['type']
        r+= [c] if t=='LineString' else c if t in('MultiLineString','Polygon') else [y for z in c for y in z]
    return r
def clip(ls,e=6):
    o=[]
    for l in ls:
        cur=[]
        for p in map(P,l):
            if -900<p[0]<W+900 and -900<p[1]<HH+900:cur.append(p)
            else:
                if len(cur)>1:o.append(enc(cur,e))
                cur=[]
        if len(cur)>1:o.append(enc(cur,e))
    return o
lab=[(106.655,10.8185,'Sân bay Tân Sơn Nhất'),(106.676,10.842,'Gò Vấp'),(106.632,10.858,'Quận 12'),(106.6235,10.786,'Tân Phú'),(106.6555,10.801,'Tân Bình'),(106.679,10.8035,'Phú Nhuận'),(106.704,10.806,'Bình Thạnh'),(106.676,10.780,'Quận 3'),(106.699,10.773,'Quận 1'),(106.661,10.7665,'Quận 10'),(106.6485,10.7625,'Quận 11'),(106.665,10.7535,'Quận 5'),(106.655,10.7385,'Quận 8'),(106.703,10.7575,'Quận 4'),(106.714,10.7335,'Quận 7'),(106.633,10.750,'Quận 6'),(106.608,10.768,'Bình Tân')]
r=lambda la,lo:[round(v) for v in P((lo,la))]
data=dict(size=[W,HH],stores=[dict(c=c,n=n,a=a,g=f'{la},{lo}',x=r(la,lo)[0],y=r(la,lo)[1]) for c,n,a,la,lo in S],pairs=pairs,names=names,roads=roads,
 river=clip(lines('Saigon River')),canal=clip([l for k in('Kênh Tẻ','Kênh Đôi','Rạch Bến Nghé','Kênh Tham Lương','Kênh Tàu Hủ','Kênh Nhiêu Lộc','Rạch Thị Nghè') for l in lines(k)]),
 air=clip(lines('Sân bay quốc tế Tân Sơn Nhất')),park=clip(lines('Hoàng Văn Thụ công viên')+lines('Công viên Gia Định')),labels=[[*r(y,x),t] for x,y,t in lab])
js='/* Tệp tạo tự động bởi tai-lieu/di-chuyen/build.py. Sửa ui.js, ui.css hoặc stores.py rồi chạy lại. */\nconst MV_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\nconst MV_CSS='+json.dumps((H/'ui.css').read_text(),ensure_ascii=False)+';\n'+(H/'ui.js').read_text()
(H.parent.parent/'di-chuyen.js').write_text(js)
print(len(js.encode())//1024,'KB ·',len(names),'tên đường · số đoạn theo cấp',[len(x) for x in roads])
