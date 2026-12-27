# Tạo ../../di-chuyen.js từ dữ liệu OSRM (t*.json: đường giữa mọi cặp cửa hàng; r*/c*.json: lưới đường) và sông (Nominatim).
# Cách dùng: python3 build.py <thư mục chứa các file json>
import json,sys,math,pathlib,collections
H=pathlib.Path(__file__).parent;sys.path.insert(0,str(H));from stores import S
D=pathlib.Path(sys.argv[1]);K=8000;C=math.cos(math.radians(10.8));LA,LO=10.886,106.600;W,HH=1010,1250
P=lambda p:(round((p[0]-LO)*K*C,1),round((LA-p[1])*K,1))
def simp(p,e):
    if len(p)<3:return p
    (ax,ay),(bx,by)=p[0],p[-1];L=math.hypot(bx-ax,by-ay);d=[(abs((by-ay)*(x-ax)-(bx-ax)*(y-ay))/L if L else math.hypot(x-ax,y-ay)) for x,y in p[1:-1]]
    i=max(range(len(d)),key=d.__getitem__)
    return [p[0],p[-1]] if d[i]<e else simp(p[:i+2],e)[:-1]+simp(p[i+1:],e)
def path(p,e=.8):
    p=[(round(x),round(y)) for x,y in simp(p,e)];s=f'M{p[0][0]} {p[0][1]}';q=p[0]
    r=[f'{b[0]-a[0]} {b[1]-a[1]}' for a,b in zip(p,p[1:]) if a!=b]
    return s+('l'+' '.join(r) if r else '')
legs=lambda n:json.load(open(D/n))['routes'][0]['legs']
tour=json.load(open(D/'tour.json'));L=legs('t0.json')+legs('t1.json');pairs={}
for (i,j),l in zip(zip(tour,tour[1:]),L):
    g=[P(c) for s in l['steps'] for c in s['geometry']['coordinates']]
    pairs[S[i][0]+'>'+S[j][0]]={'m':round(l['distance']),'d':path(g)}
assert len(pairs)==len(S)*(len(S)-1)
cnt=collections.Counter();chains=[];nm=collections.Counter()
for f in sorted(D.glob('[rc][0-9].json'))+[D/'t0.json',D/'t1.json']:
    for l in legs(f.name):
        for s in l['steps']:
            c=s['geometry']['coordinates'];n=s.get('name') or s.get('ref') or ''
            nm[n]+=s['distance']
            if len(c)>1 and s['distance']>120 and not n.lower().startswith(('hẻm','ngõ')): chains.append((n,c))
seen=set();out={'major':[],'minor':[]};big={n for n,d in nm.items() if d>9000 and n}
for n,c in chains:
    cur=[]
    def flush():
        if len(cur)>1:out['major' if n in big else 'minor'].append(path([P(x) for x in cur],1.2))
    for a,b in zip(c,c[1:]):
        k=tuple(sorted((tuple(a),tuple(b))))
        if k in seen: flush();cur=[]
        else:
            seen.add(k)
            if not cur:cur=[a]
            cur.append(b)
    flush()
wj=json.load(open(D/'water.json'))
def lines(q,name=None):
    r=[]
    for x in wj.get(q,[]):
        if x['class'] not in('waterway','aeroway','leisure') or (name and name not in x['name']):continue
        g=x['geojson'];c=g['coordinates'];t=g['type']
        r+= [c] if t=='LineString' else c if t in('MultiLineString','Polygon') else [y for z in c for y in z]
    return r
def clip(ls,e=1.5):
    o=[]
    for l in ls:
        cur=[]
        for p in map(P,l):
            if -60<p[0]<W+60 and -60<p[1]<HH+60:cur.append(p)
            else:
                if len(cur)>1:o.append(path(cur,e))
                cur=[]
        if len(cur)>1:o.append(path(cur,e))
    return ''.join(o)
lab=[(106.655,10.8185,'Sân bay Tân Sơn Nhất'),(106.676,10.842,'Gò Vấp'),(106.632,10.858,'Quận 12'),(106.6235,10.786,'Tân Phú'),(106.6555,10.801,'Tân Bình'),(106.679,10.8035,'Phú Nhuận'),(106.704,10.806,'Bình Thạnh'),(106.676,10.780,'Quận 3'),(106.699,10.773,'Quận 1'),(106.661,10.7665,'Quận 10'),(106.6485,10.7625,'Quận 11'),(106.665,10.7535,'Quận 5'),(106.655,10.7385,'Quận 8'),(106.703,10.7575,'Quận 4'),(106.714,10.7335,'Quận 7')]
q={'NTT','PH','NAT'}
data=dict(size=[W,HH],stores=[dict(c=c,n=n,a=a,x=round(P((lo,la))[0]),y=round(P((lo,la))[1]),**({'q':1} if c in q else {})) for c,n,a,la,lo in S],pairs=pairs,
 major=''.join(out['major']),minor=''.join(out['minor']),river=clip(lines('Saigon River')),canal=clip([l for k in('Kênh Tẻ','Kênh Đôi','Rạch Bến Nghé','Kênh Tham Lương','Kênh Tàu Hủ','Kênh Nhiêu Lộc','Rạch Thị Nghè') for l in lines(k)]),
 air=clip(lines('Sân bay quốc tế Tân Sơn Nhất')),park=clip(lines('Hoàng Văn Thụ công viên')+lines('Công viên Gia Định')),
 labels=[[round(P((x,y))[0]),round(P((x,y))[1]),t]+(['w'] if t.startswith('Sông') else []) for x,y,t in lab])
js='/* Tệp tạo tự động bởi tai-lieu/di-chuyen/build.py. Sửa ui.js, ui.css hoặc stores.py rồi chạy lại. */\nconst MV_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\nconst MV_CSS='+json.dumps((H/'ui.css').read_text())+';\n'+(H/'ui.js').read_text().replace('${CSS}','${MV_CSS}')
(H.parent.parent/'di-chuyen.js').write_text(js);print(len(js)//1024,'KB; đường lớn:',len(big));print(sorted(big)[:60])
for l,f in((0,'t0'),(1,'t1')):print([round(w['distance']) for w in json.load(open(D/(f+'.json')))['waypoints']][:12])
print('DD>SVH',pairs['DD>SVH']['m'],'NAT>NTT',pairs['NAT>NTT']['m'])
