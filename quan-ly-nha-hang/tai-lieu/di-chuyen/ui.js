/* Mục "Di chuyển": bản đồ kéo – phóng to được, chọn cửa hàng để chỉ đường, tính km và thời gian.
   MV_DATA, MV_CSS do build.py tạo. index.html gọi PPXMove.view() rồi PPXMove.mount(). Không gọi mạng khi chạy. */
window.PPXMove=(()=>{
 const D=MV_DATA,K='ppx-di-chuyen.v1',ZONE=['DD','SVH','NKKN','HH','NAT'],[W,H]=D.size;
 const SP={thuong:['Giờ thường',24],cao:['Cao điểm',16],vang:['Đường vắng',32]};
 const by=c=>D.stores.find(s=>s.c===c),h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
 let st={sel:['DD','SVH','NKKN'],back:false,sp:'thuong'};
 try{const o=JSON.parse(localStorage.getItem(K));if(o&&Array.isArray(o.sel))st={sel:o.sel.filter((c,i,a)=>by(c)&&a.indexOf(c)===i),back:!!o.back,sp:SP[o.sp]?o.sp:'thuong'}}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};

 /* ---- quãng đường ---- */
 const m=(a,b)=>D.pairs[a+'>'+b].m,km=x=>x<950?Math.round(x/10)*10+' m':(x/1000).toFixed(1).replace('.',',')+' km',mins=x=>Math.max(1,Math.round(x/1000/SP[st.sp][1]*60));
 const tm=n=>n<60?n+' phút':Math.floor(n/60)+' giờ'+(n%60?' '+n%60+' phút':'');
 const legs=(a,b)=>{const r=a.slice(1).map((c,i)=>[a[i],c]);if(b&&a.length>1)r.push([a[a.length-1],a[0]]);return r};
 const len=a=>legs(a,st.back).reduce((t,[x,y])=>t+m(x,y),0),sumT=a=>legs(a,st.back).reduce((t,[x,y])=>t+mins(m(x,y)),0);
 function best(a){/* giữ điểm xuất phát, tìm thứ tự ngắn nhất */
  const n=a.length;if(n<3)return a;const f=Array.from({length:1<<n},()=>Array(n).fill(null));f[1][0]=[0,-1];
  for(let s=1;s<1<<n;s++)for(let i=0;i<n;i++){const x=f[s][i];if(x)for(let j=1;j<n;j++)if(!(s>>j&1)){const v=x[0]+m(a[i],a[j]),q=s|1<<j;if(!f[q][j]||v<f[q][j][0])f[q][j]=[v,i]}}
  let s=(1<<n)-1,e=-1,b=1/0;for(let i=1;i<n;i++){const v=f[s][i][0]+(st.back?m(a[i],a[0]):0);if(v<b){b=v;e=i}}
  const o=[];while(e>=0){o.unshift(a[e]);const p=f[s][e][1];s^=1<<e;e=p}return o}
 const GM='https://www.google.com/maps/dir/?api=1&travelmode=two-wheeler';
 const gmap=a=>{const q=c=>encodeURIComponent(by(c).g),p=st.back?[...a,a[0]]:a;return`${GM}&origin=${q(p[0])}&destination=${q(p[p.length-1])}${p.length>2?'&waypoints='+p.slice(1,-1).map(q).join('%7C'):''}`};
 const fromMe=a=>{const q=c=>encodeURIComponent(by(c).g);return`${GM}&destination=${q(a[a.length-1])}${a.length>1?'&waypoints='+a.slice(0,-1).map(q).join('%7C'):''}`};

 /* ---- hình bản đồ ---- */
 const dec=(s,k=0)=>{const n=s.split(' ').map(Number),p=[[n[k],n[k+1]]];for(let i=k+2;i<n.length;i+=2){const l=p[p.length-1];p.push([l[0]+n[i],l[1]+n[i+1]])}return p};
 const add=(P,p)=>{P.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)P.lineTo(p[i][0],p[i][1]);return P};
 const box=p=>p.reduce((b,[x,y])=>[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)],[1/0,1/0,-1/0,-1/0]);
 let G=null;
 function geo(){if(G)return G;const one=a=>a.reduce((P,s)=>add(P,dec(s)),new Path2D());
  const CELL=1500,cls=D.roads.map(a=>{const tiles=new Map(),named=[];for(const s of a){const p=dec(s,1),b=box(p),i=+s.slice(0,s.indexOf(' ')),k=Math.floor((b[0]+b[2])/2/CELL)+','+Math.floor((b[1]+b[3])/2/CELL);
    let t=tiles.get(k);if(!t)tiles.set(k,t={P:new Path2D(),b:[1/0,1/0,-1/0,-1/0]});add(t.P,p);t.b=[Math.min(t.b[0],b[0]),Math.min(t.b[1],b[1]),Math.max(t.b[2],b[2]),Math.max(t.b[3],b[3])];
    if(i>=0){let L=0;const c=[0];for(let j=1;j<p.length;j++)c.push(L+=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));named.push({n:D.names[i],p,b,c,L})}}
   named.sort((x,y)=>y.L-x.L);return{tiles:[...tiles.values()],named}});
  return G={cls,river:one(D.river),canal:one(D.canal),air:one(D.air),park:one(D.park),pair:{}}}
 const pair=k=>{const g=geo();if(!g.pair[k]){const p=dec(D.pairs[k].d);g.pair[k]={p,P:add(new Path2D(),p),b:box(p)}}return g.pair[k]};

 let v={x:W/2,y:H/2,s:.06},cv,cx,cw=0,ch=0,col={},raf=0,anim=0,obs=null,find=null,full=false;
 const MINS=()=>Math.min(cw/W,ch/H)*.75,MAXS=1.6;/* điểm ảnh trên mỗi đơn vị 1,39 m */
 const sx=x=>(x-v.x)*v.s+cw/2,sy=y=>(y-v.y)*v.s+ch/2;
 const clamp=()=>{v.s=Math.min(MAXS,Math.max(MINS(),v.s));v.x=Math.min(W,Math.max(0,v.x));v.y=Math.min(H,Math.max(0,v.y))};
 const ask=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})};
 function colors(){const c=getComputedStyle(document.getElementById('mv'));for(const k of['land','minor','road','case','hi','hicase','water','park','air','text','halo','rt','rtcase'])col[k]=c.getPropertyValue('--m-'+k).trim();col.font=c.getPropertyValue('--font-body')||'sans-serif'}
 function paint(){if(!cv||!cw||!cv.isConnected)return;const g=geo(),r=cv.width/cw,s=v.s,q=[v.x-cw/2/s,v.y-ch/2/s,v.x+cw/2/s,v.y+ch/2/s],see=b=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1];
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle=col.land;cx.fillRect(0,0,cv.width,cv.height);
  cx.setTransform(r*s,0,0,r*s,r*(cw/2-v.x*s),r*(ch/2-v.y*s));cx.lineCap=cx.lineJoin='round';
  const line=(P,c,px)=>{cx.strokeStyle=c;cx.lineWidth=px/s;cx.stroke(P)};
  cx.fillStyle=col.air;cx.fill(g.air);cx.fillStyle=col.park;cx.fill(g.park);
  line(g.canal,col.water,Math.max(2.5,32*s));line(g.river,col.water,Math.max(6,165*s));
  /* bề rộng đường theo mức phóng, mỗi cấp hiện dần khi phóng to */
  const w=[Math.max(2.2,17*s),Math.max(1.4,12*s),Math.max(.9,8.5*s),Math.max(.6,4.5*s)],on=[1,1,s>.05,s>.2],tiles=g.cls.map((c,i)=>on[i]?c.tiles.filter(t=>see(t.b)):[]);
  const edge=s>.11;for(const i of[3,2,1,0])for(const t of tiles[i]){if(edge&&i<3)line(t.P,i?col.case:col.hicase,w[i]+1.6)}
  for(const i of[3,2,1,0])for(const t of tiles[i])line(t.P,i?(edge&&i<3?col.road:col.minor):(edge?col.hi:col.hicase),w[i]);
  const L=legs(st.sel,st.back),rw=Math.max(5,Math.min(11,14*s));
  for(const[a,b]of L)line(pair(a+'>'+b).P,col.rtcase,rw+3);for(const[a,b]of L)line(pair(a+'>'+b).P,col.rt,rw);
  /* chữ */
  cx.setTransform(r,0,0,r,0,0);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
  const used=[];const free=(x,y,w,h)=>{const b=[x-w/2,y-h/2,x+w/2,y+h/2];if(used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]))return false;used.push(b);return true};
  for(const p of D.stores)used.push([sx(p.x)-22,sy(p.y)-44,sx(p.x)+22,sy(p.y)+20]);
  const put=(t,x,y,a,f,c)=>{cx.save();cx.translate(x,y);if(a)cx.rotate(a);cx.font=f;cx.lineWidth=3.5;cx.strokeStyle=col.halo;cx.strokeText(t,0,0);cx.fillStyle=c;cx.fillText(t,0,0);cx.restore()};
  if(s<.32)for(const[x,y,t]of D.labels){const X=sx(x),Y=sy(y);if(X<-40||X>cw+40||Y<0||Y>ch)continue;const f=`600 13px ${col.font}`;cx.font=f;if(free(X,Y,cx.measureText(t).width+8,18))put(t,X,Y,0,f,col.text)}
  let n=0;for(const[i,min]of[[0,.075],[1,.13],[2,.24],[3,.7]]){if(s<min)continue;const f=`500 ${i?11.5:12.5}px ${col.font}`,done={};cx.font=f;
   for(const c of g.cls[i].named){if(c.L*s<46)break;if(n>90)break;if(!see(c.b))continue;const tw=cx.measureText(c.n).width+10;if(c.L*s<tw)continue;
    const k=Math.max(1,Math.min(12,Math.floor(c.L*s/420)));for(let j=0;j<k;j++){const at=c.L*(j+.5)/k,e=at-tw/2/s,o=at+tw/2/s,[ax,ay]=along(c,e),[bx,by_]=along(c,o),X=sx((ax+bx)/2),Y=sy((ay+by_)/2);
     if(X<20||X>cw-20||Y<10||Y>ch-10)continue;if(Math.hypot(bx-ax,by_-ay)*s<tw*.93)continue;if((done[c.n]||[]).some(z=>Math.hypot(z[0]-X,z[1]-Y)<230))continue;
     let A=Math.atan2(by_-ay,bx-ax);if(A>Math.PI/2)A-=Math.PI;if(A<-Math.PI/2)A+=Math.PI;const bw=Math.abs(Math.cos(A))*tw+Math.abs(Math.sin(A))*15,bh=Math.abs(Math.sin(A))*tw+Math.abs(Math.cos(A))*15;
     if(!free(X,Y,bw,bh))continue;put(c.n,X,Y,A,f,col.text);(done[c.n]=done[c.n]||[]).push([X,Y]);n++}}}
  if(find){const X=sx(find.x),Y=sy(find.y);cx.beginPath();cx.arc(X,Y,9,0,7);cx.strokeStyle=col.rt;cx.lineWidth=4;cx.stroke();const f=`600 14px ${col.font}`;put(find.n,X,Y-20,0,f,col.text)}
  /* ghim và nhãn chặng là nút HTML, chỉ dời vị trí */
  const hit=[[cw-60,ch-226,cw,ch]],clash=b=>hit.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]),pins=[...document.querySelectorAll('#mv .mv-pin')],bubs=[...document.querySelectorAll('#mv .mv-bub')];
  for(const e of pins){const X=e._x=sx(+e.dataset.x),Y=e._y=sy(+e.dataset.y),o=e.classList.contains('on');e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;hit.push(o?[X-17,Y-48,X+17,Y]:[X-13,Y-38,X+13,Y])}
  const name=o=>{for(const e of pins)if(e.classList.contains('on')===o){const l=e.lastElementChild,w=l._w=l._w||l.offsetWidth,b=[e._x-w/2-2,e._y+3,e._x+w/2+2,e._y+21],no=clash(b);l.style.visibility=no?'hidden':'';if(!no)hit.push(b)}};
  name(true);
  for(const e of bubs){const X=sx(+e.dataset.x),Y=sy(+e.dataset.y),w=e._w=e._w||e.offsetWidth,o=[[10,-14],[-w-10,-14],[-w/2,-40],[-w/2,12]].find(([a,b])=>X+a>4&&X+a+w<cw-4&&!clash([X+a,Y+b,X+a+w,Y+b+27]));e.style.visibility=o?'':'hidden';if(o){hit.push([X+o[0],Y+o[1],X+o[0]+w,Y+o[1]+27]);e.style.transform=`translate(${(X+o[0]).toFixed(1)}px,${(Y+o[1]).toFixed(1)}px)`}}
  name(false);
  const bar=document.querySelector('#mv .mv-scale');if(bar){const u=1/(s/1.3914),o=[50,100,200,500,1000,2000,5000].reverse().find(z=>z/u<=110)||50;bar.style.width=o/u+'px';bar.textContent=o<1000?o+' m':o/1000+' km'}}
 function along(c,d){let i=1;while(i<c.c.length-1&&c.c[i]<d)i++;const t=(d-c.c[i-1])/((c.c[i]-c.c[i-1])||1),a=c.p[i-1],b=c.p[i];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 function go(x,y,s,quick){cancelAnimationFrame(anim);const a={...v},t0=performance.now(),b={x,y,s:Math.min(MAXS,Math.max(MINS(),s))};
  if(quick||matchMedia('(prefers-reduced-motion:reduce)').matches){v=b;clamp();return ask()}
  (function f(t){const p=Math.min(1,Math.max(0,(t-t0)/280)),e=1-(1-p)**3;v={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,s:a.s*(b.s/a.s)**e};clamp();paint();if(p<1)anim=requestAnimationFrame(f)})(t0)}
 function fit(quick){if(!cw)return;const L=legs(st.sel,st.back);let b=L.length?L.map(([a,c])=>pair(a+'>'+c).b):[];const use=st.sel.length===1?D.stores:st.sel.length?st.sel.map(by):D.stores;b=[...b,...use.map(s=>[s.x,s.y,s.x,s.y])];
  b=b.reduce((o,z)=>[Math.min(o[0],z[0]),Math.min(o[1],z[1]),Math.max(o[2],z[2]),Math.max(o[3],z[3])]);const l=46,rr=74,t=64,bt=44,s=Math.max(MINS(),Math.min((cw-l-rr)/(b[2]-b[0]||1),(ch-t-bt)/(b[3]-b[1]||1),.6));
  go((b[0]+b[2])/2+(rr-l)/2/s,(b[1]+b[3])/2+(bt-t)/2/s,s,quick)}
 const zoom=(f,X=cw/2,Y=ch/2,soft)=>{const s=Math.min(MAXS,Math.max(MINS(),v.s*f)),wx=v.x+(X-cw/2)/v.s,wy=v.y+(Y-ch/2)/v.s,x=wx-(X-cw/2)/s,y=wy-(Y-ch/2)/s;if(soft)go(x,y,s);else{cancelAnimationFrame(anim);v={x,y,s};clamp();ask()}};

 /* ---- bảng chỉ đường ---- */
 const TURN={d:'Xuất phát',l:'Rẽ trái',r:'Rẽ phải',s:'Đi thẳng',u:'Quay đầu',o:'Qua vòng xoay'},ARR={d:'•',l:'←',r:'→',s:'↑',u:'↶',o:'↻'};
 const stepsHtml=(a,b)=>`<details class="mv-st" data-leg="${a}>${b}"><summary>Chỉ dẫn từng ngã rẽ</summary><ol>${D.pairs[a+'>'+b].s.map(([k,n,d])=>`<li><i aria-hidden="true">${ARR[k]}</i><span>${TURN[k]}${n?(k==='d'?' trên ':k==='s'?' theo ':' vào ')+`<b>${h(n)}</b>`:''}</span><em class="num">${km(d)}</em></li>`).join('')}<li><i aria-hidden="true">●</i><span>Đến <b>${h(by(b).n)}</b></span><em></em></li></ol></details>`;
 function side(){
  const a=st.sel,L=legs(a,st.back),tot=len(a),b=best(a),saved=tot-len(b);
  const speed=`<div class="seg" role="group" aria-label="Tình trạng giao thông">${Object.entries(SP).map(([k,[n]])=>`<button class="${st.sp===k?'on':''}" aria-pressed="${st.sp===k}" data-mv="sp" data-k="${k}">${n}</button>`).join('')}</div>`;
  if(!a.length)return`<h2>Chọn cửa hàng</h2><p class="muted" style="margin:0">Bấm vào ghim trên bản đồ, theo thứ tự anh muốn đi. Chọn từ 2 cửa hàng là có đường đi.</p>`;
  if(a.length===1){const s0=by(a[0]),o=D.stores.filter(s=>s.c!==a[0]).map(s=>[s,m(a[0],s.c)]).sort((x,y)=>x[1]-y[1]),mx=o[o.length-1][1];
   return`<div><h2>${h(s0.n)}</h2><small class="muted">${h(s0.a)}</small></div><div class="row"><a class="btn pri" href="${fromMe(a)}" target="_blank" rel="noopener">Đi từ chỗ tôi đứng</a><button class="btn" data-mv="clear">Bỏ chọn</button></div><span class="lbl">Từ đây đến cửa hàng khác</span>${speed}<div class="mv-near">${o.map(([s,d])=>`<button data-mv="tog" data-c="${s.c}"><span>${h(s.n)}</span><b class="num">${km(d)} · ${tm(mins(d))}</b><i style="width:${d/mx*100}%"></i></button>`).join('')}</div>`}
  return`<div class="mv-tot"><b class="num">${tm(sumT(a))}</b><span class="num">${km(tot)}</span></div>${speed}
  <ol class="mv-list">${a.map((c,i)=>{const s=by(c),n=L[i];return`<li><span class="mv-no">${i+1}</span><button class="mv-n" data-mv="see" data-c="${c}"><b>${h(s.n)}</b><small>${h(s.a)}</small></button><span class="mv-b"><button class="icon-btn" data-mv="up" data-i="${i}" ${i?'':'disabled'} aria-label="Đưa ${h(s.n)} lên trước">↑</button><button class="icon-btn" data-mv="dn" data-i="${i}" ${i<a.length-1?'':'disabled'} aria-label="Đưa ${h(s.n)} ra sau">↓</button><button class="icon-btn" data-mv="tog" data-c="${c}" aria-label="Bỏ ${h(s.n)}">✕</button></span>${n?`<div class="mv-leg"><strong class="num">${tm(mins(m(...n)))} · ${km(m(...n))}${i===a.length-1?' · về '+h(by(a[0]).n):''}</strong>${stepsHtml(...n)}</div>`:''}</li>`}).join('')}</ol>
  ${saved>50?`<button class="btn pri" data-mv="best">Xếp lại thứ tự, bớt ${km(saved)}</button>`:''}
  <label class="mv-ck"><input type="checkbox" id="mv-back" data-mv="back" ${st.back?'checked':''}> Quay về điểm xuất phát</label>
  <div class="row"><a class="btn" href="${gmap(a)}" target="_blank" rel="noopener">Xem kẹt xe trên Google Maps</a><a class="btn" href="${fromMe(a)}" target="_blank" rel="noopener">Đi từ chỗ tôi đứng</a><button class="btn" data-mv="clear">Chọn lại</button></div>
  <small class="muted">Thời gian ước tính với tốc độ trung bình ${SP[st.sp][1]} km/h, chưa tính lúc dừng ở cửa hàng.</small>`}
 function mid(a,b){const {p}=pair(a+'>'+b);let T=0;const c=[0];for(let i=1;i<p.length;i++)c.push(T+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return along({p,c},T/2)}
 function draw(refit){const r=document.getElementById('mv');if(!r)return;
  const f=document.activeElement,k=f&&r.contains(f)&&f.dataset.mv?`[data-mv="${f.dataset.mv}"]${['c','k','i'].map(x=>f.dataset[x]!=null?`[data-${x}="${f.dataset[x]}"]`:'').join('')}`:null,bx=k&&f.closest('.mv-pick,.mv-pins,.mv-side'),open=[...r.querySelectorAll('.mv-st[open]')].map(e=>e.dataset.leg);
  const z=ZONE.length===st.sel.length&&ZONE.every(c=>st.sel.includes(c)),L=legs(st.sel,st.back);
  r.querySelector('.mv-pick').innerHTML=`<button class="mv-c z ${z?'on':''}" data-mv="zone" aria-pressed="${z}">Cả zone AM3</button>`+D.stores.map(s=>`<button class="mv-c ${st.sel.includes(s.c)?'on':''}" aria-pressed="${st.sel.includes(s.c)}" data-mv="tog" data-c="${s.c}">${h(s.n)}</button>`).join('');
  r.querySelector('.mv-pins').innerHTML=L.map(([a,b])=>{const[x,y]=mid(a,b);return`<span class="mv-bub num" data-x="${x}" data-y="${y}"><b>${tm(mins(m(a,b)))}</b> ${km(m(a,b))}</span>`}).join('')+D.stores.map(s=>{const i=st.sel.indexOf(s.c),on=i>=0;return`<button class="mv-pin ${on?'on':''}" data-x="${s.x}" data-y="${s.y}" data-mv="tog" data-c="${s.c}" aria-pressed="${on}" aria-label="${h(s.n)}${on?', điểm số '+(i+1):''}"><svg viewBox="0 0 28 38" aria-hidden="true"><path d="M14 37C10 27 2 23 2 13.5a12 12 0 0 1 24 0C26 23 18 27 14 37z"/>${on?`<text x="14" y="19">${i+1}</text>`:'<circle cx="14" cy="13.5" r="4.5"/>'}</svg><span>${h(s.n)}</span></button>`}).join('');
  const sd=r.querySelector('.mv-side');sd.innerHTML=side();sd.querySelectorAll('.mv-st').forEach(e=>{if(open.includes(e.dataset.leg))e.open=true});
  if(k){const e=(bx&&r.querySelector('.'+bx.classList[0]+' '+k))||r.querySelector(k);if(e)e.focus({preventScroll:true})}
  paint();if(refit)fit()}
 function act(e){const d=e.dataset,i=+d.i,a=st.sel;let refit=true;
  switch(d.mv){
   case'tog':st.sel=a.includes(d.c)?a.filter(c=>c!==d.c):[...a,d.c];break;
   case'sp':st.sp=d.k;refit=false;break;case'back':st.back=!st.back;break;case'clear':st.sel=[];break;
   case'zone':st.sel=best(ZONE);break;case'best':st.sel=best(a);break;
   case'up':case'dn':{const j=i+(d.mv==='up'?-1:1);if(a[j]==null)return;const n=[...a];[n[i],n[j]]=[n[j],n[i]];st.sel=n;break}
   case'see':{const s=by(d.c);return go(s.x,s.y,.7)}
   case'in':return zoom(1.8,cw/2,ch/2,1);case'out':return zoom(1/1.8,cw/2,ch/2,1);case'fit':return fit();
   case'full':full=!full;document.getElementById('mv').classList.toggle('full',full);e.setAttribute('aria-label',full?'Thu nhỏ bản đồ':'Mở rộng bản đồ');e.textContent=full?'✕':'⛶';setTimeout(fit,60);return;
   case'hit':return pick(d.t,d.n);default:return}
  if(refit)find=null;save();draw(refit)}

 /* ---- tìm cửa hàng, tên đường ---- */
 function look(q){const b=document.querySelector('#mv .mv-res'),t=flat(q.trim());if(!t){b.hidden=true;b.innerHTML='';return}
  const rank=n=>{const f=flat(n);return f.startsWith(t)?0:f.includes(' '+t)?1:f.includes(t)?2:9},R=[...D.stores.filter(s=>rank(s.n)<9||flat(s.a).includes(t)||flat(s.c).startsWith(t)).map(s=>['s',s.c,s.n,'Cửa hàng · '+s.a]),...[...new Set(D.names)].map(n=>[rank(n)+(/^(hẻm|ngõ)/i.test(n)?3:0),n]).filter(x=>x[0]<6).sort((x,y)=>x[0]-y[0]||x[1].length-y[1].length).slice(0,7).map(x=>['r',x[1],x[1],'Đường'])];
  b.innerHTML=R.length?R.map(([k,c,n,s])=>`<button data-mv="hit" data-t="${k}" data-n="${h(c)}"><b>${h(n)}</b><small>${h(s)}</small></button>`).join(''):'<p class="muted">Không thấy cửa hàng hay đường này trên bản đồ.</p>';b.hidden=false}
 function pick(t,n){const q=document.getElementById('mv-q');q.value='';look('');q.blur();
  if(t==='s'){const s=by(n);if(!st.sel.includes(n)){st.sel=[...st.sel,n];save()}draw();return go(s.x,s.y,Math.max(v.s,.35))}
  let c=null;for(const k of geo().cls)for(const x of k.named)if(x.n===n&&(!c||x.L>c.L))c=x;if(c){const[x,y]=along(c,c.L/2);find={x,y,n};go(x,y,Math.max(v.s,.45))}}

 /* ---- kéo, chụm, lăn chuột ---- */
 function hands(box){const P=new Map();let moved=0,last=0,lx=0,ly=0;const at=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);cv.setPointerCapture(e.pointerId);P.set(e.pointerId,at(e));if(P.size===1)moved=0;cv.classList.add('drag')});
  cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const n=at(e);
   if(P.size===1){v.x-=(n[0]-o[0])/v.s;v.y-=(n[1]-o[1])/v.s;moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);clamp()}
   else if(P.size===2){const z=[...P].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(o[0]-z[0],o[1]-z[1]),b=Math.hypot(n[0]-z[0],n[1]-z[1]);moved=99;v.x-=(n[0]-o[0])/2/v.s;v.y-=(n[1]-o[1])/2/v.s;if(a>8)zoom(b/a,(n[0]+z[0])/2,(n[1]+z[1])/2)}
   P.set(e.pointerId,n);ask()});
  const up=e=>{if(!P.delete(e.pointerId))return;if(!P.size)cv.classList.remove('drag');if(e.type==='pointerup'&&moved<6&&!P.size){const[X,Y]=at(e),t=e.timeStamp;if(t-last<320&&Math.hypot(X-lx,Y-ly)<30){zoom(2,X,Y,1);last=0}else{last=t;lx=X;ly=Y;if(find){find=null;ask()}}}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  box.addEventListener('wheel',e=>{e.preventDefault();const[X,Y]=at(e),d=e.deltaY*(e.deltaMode===1?18:1);zoom(Math.exp(-Math.max(-120,Math.min(120,d))*(e.ctrlKey?.01:.0028)),X,Y)},{passive:false});
  cv.addEventListener('keydown',e=>{const s=60/v.s,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(k){e.preventDefault();v.x+=k[0];v.y+=k[1];clamp();ask()}else if(e.key==='+'||e.key==='=')zoom(1.5,cw/2,ch/2,1);else if(e.key==='-')zoom(1/1.5,cw/2,ch/2,1)})}
 const recolor=()=>{if(document.getElementById('mv')){colors();paint()}};
 new MutationObserver(recolor).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',recolor);

 return{view:()=>`<style>${MV_CSS}</style><div id="mv" class="${full?'full':''}"><h1 class="mv-h1">Bản đồ di chuyển</h1>
  <div class="mv-top"><input type="search" id="mv-q" placeholder="Tìm cửa hàng hoặc tên đường" aria-label="Tìm cửa hàng hoặc tên đường" autocomplete="off"><div class="mv-res" hidden></div><div class="mv-pick" role="group" aria-label="Chọn cửa hàng"></div></div>
  <div class="mv-map"><canvas tabindex="0" role="img" aria-label="Bản đồ TP.HCM. Kéo để di chuyển, dùng phím mũi tên và + − để phóng."></canvas><div class="mv-pins"></div>
   <div class="mv-ctl"><button data-mv="full" aria-label="${full?'Thu nhỏ bản đồ':'Mở rộng bản đồ'}">${full?'✕':'⛶'}</button><button data-mv="fit" aria-label="Xem trọn tuyến">◎</button><button data-mv="in" aria-label="Phóng to">+</button><button data-mv="out" aria-label="Thu nhỏ">−</button></div>
   <div class="mv-scale num" aria-hidden="true"></div><small class="mv-src">© OpenStreetMap</small></div>
  <div class="mv-side" aria-live="polite"></div></div>`,
 mount(){const r=document.getElementById('mv'),b=r.querySelector('.mv-map');cv=b.querySelector('canvas');cx=cv.getContext('2d');cw=0;if(obs)obs.disconnect();colors();draw();
  let first=true;obs=new ResizeObserver(()=>{const w=b.clientWidth,H2=b.clientHeight;if(!w||!H2)return;cw=w;ch=H2;const d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=H2*d;if(first){first=false;fit(1)}else{clamp()}paint()});obs.observe(b);
  hands(b);r.addEventListener('click',e=>{const x=e.target.closest('[data-mv]');if(x)act(x)});
  const q=r.querySelector('#mv-q');q.addEventListener('input',()=>look(q.value));q.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=r.querySelector('.mv-res button');if(f)f.click()}else if(e.key==='Escape'){q.value='';look('')}})}}
})();
