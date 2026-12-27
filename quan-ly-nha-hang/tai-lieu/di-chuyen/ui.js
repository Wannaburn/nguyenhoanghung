/* Mục "Di chuyển": bản đồ cửa hàng Papaxốt, chọn 2–4 (hoặc nhiều hơn) điểm để ra quãng đường và thời gian.
   MV_DATA do build.py tạo: đường đi thật theo OpenStreetMap / OSRM. index.html gọi PPXMove.view() và PPXMove.mount(). */
window.PPXMove=(()=>{
 const D=MV_DATA,K='ppx-di-chuyen.v1',ZONE=['DD','SVH','NKKN','HH','NAT'];
 const SP={thuong:['Giờ thường',24],cao:['Cao điểm',16],vang:['Đường vắng',32]};
 const by=c=>D.stores.find(s=>s.c===c),h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let st={sel:['DD','SVH','NKKN'],back:false,sp:'thuong'};
 try{const o=JSON.parse(localStorage.getItem(K));if(o&&Array.isArray(o.sel))st={sel:o.sel.filter((c,i,a)=>by(c)&&a.indexOf(c)===i),back:!!o.back,sp:SP[o.sp]?o.sp:'thuong'}}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
 const m=(a,b)=>D.pairs[a+'>'+b].m,km=x=>(x/1000).toFixed(1).replace('.',',')+' km',mins=x=>Math.max(1,Math.round(x/1000/SP[st.sp][1]*60));
 const tm=n=>n<60?n+' phút':Math.floor(n/60)+' giờ'+(n%60?' '+n%60+' phút':'');
 const legs=(a,b)=>{const r=a.slice(1).map((c,i)=>[a[i],c]);if(b&&a.length>1)r.push([a[a.length-1],a[0]]);return r};
 const len=a=>legs(a,st.back).reduce((t,[x,y])=>t+m(x,y),0);
 function best(a){/* giữ điểm xuất phát; thử mọi thứ tự khi ít điểm, nhiều điểm thì đảo đoạn (2-opt) */
  if(a.length<3)return a;let b=a,bl=len(a);
  if(a.length<=8){(function go(p,r){if(!r.length){const l=len(p);if(l<bl-1){bl=l;b=p}return}r.forEach((c,i)=>go([...p,c],r.filter((_,j)=>j!==i)))})([a[0]],a.slice(1));return b}
  for(let on=true;on;){on=false;for(let i=1;i<a.length-1;i++)for(let j=i+1;j<a.length;j++){const n=[...b.slice(0,i),...b.slice(i,j+1).reverse(),...b.slice(j+1)],l=len(n);if(l<bl-1){b=n;bl=l;on=true}}}
  return b}
 function gmap(a){const q=c=>encodeURIComponent((by(c).c==='ATP'?'':'Papaxốt ')+by(c).a+', TP.HCM'),p=st.back?[...a,a[0]]:a;
  return`https://www.google.com/maps/dir/?api=1&origin=${q(p[0])}&destination=${q(p[p.length-1])}${p.length>2?'&waypoints='+p.slice(1,-1).map(q).join('%7C'):''}&travelmode=two-wheeler`}
 function map(){
  const L=legs(st.sel,st.back),[W,H]=D.size;
  return`<svg class="mv-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Bản đồ TP.HCM với các cửa hàng Papaxốt">
  <rect width="${W}" height="${H}" class="mv-land"/><path d="${D.park}" class="mv-park"/><path d="${D.air}" class="mv-air"/><path d="${D.canal}" class="mv-canal"/><path d="${D.river}" class="mv-river"/>
  <path d="${D.minor}" class="mv-minor"/><path d="${D.major}" class="mv-major"/>
  ${D.labels.map(([x,y,t,k])=>`<text x="${x}" y="${y}" class="mv-t ${k||''}">${t}</text>`).join('')}
  ${L.map(([a,b])=>`<path d="${D.pairs[a+'>'+b].d}" class="mv-r0"/>`).join('')}${L.map(([a,b],i)=>`<path d="${D.pairs[a+'>'+b].d}" class="mv-r ${st.back&&i===L.length-1?'back':''}"/>`).join('')}
  ${[...D.stores].sort((a,b)=>st.sel.includes(a.c)-st.sel.includes(b.c)).map(s=>{const i=st.sel.indexOf(s.c),on=i>=0,w=s.c.length*20+34,o=on?20:12,R=s.x>W-200;
   return`<g class="mv-s ${on?'on':''}" data-mv="tog" data-c="${s.c}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${h(s.n)}${on?', điểm số '+(i+1):''}"><circle cx="${s.x}" cy="${s.y}" r="46" class="hit"/><rect x="${R?s.x-w-o:s.x+o}" y="${s.y-19}" width="${w}" height="38" rx="19" class="tag"/><text x="${R?s.x-w/2-o-3:s.x+w/2+o+3}" y="${s.y+9}" class="code">${s.c}</text><circle cx="${s.x}" cy="${s.y}" r="${on?25:15}" class="dot"/>${on?`<text x="${s.x}" y="${s.y+10}" class="no">${i+1}</text>`:''}</g>`}).join('')}
  </svg><small class="muted">Dữ liệu đường: © người đóng góp OpenStreetMap, chỉ đường OSRM.</small>`}
 function side(){
  const a=st.sel,L=legs(a,st.back),tot=len(a),b=best(a),saved=tot-len(b);
  const speed=`<div class="seg" role="group" aria-label="Tình trạng giao thông">${Object.entries(SP).map(([k,[n]])=>`<button class="${st.sp===k?'on':''}" aria-pressed="${st.sp===k}" data-mv="sp" data-k="${k}">${n}</button>`).join('')}</div>`;
  if(!a.length)return`<div class="panel"><h2>Chọn cửa hàng</h2><p class="muted" style="margin:0">Bấm vào cửa hàng trên bản đồ hoặc ở danh sách trên, theo thứ tự anh muốn đi.</p></div>`;
  if(a.length===1){const o=D.stores.filter(s=>s.c!==a[0]).map(s=>[s,m(a[0],s.c)]).sort((x,y)=>x[1]-y[1]),mx=o[o.length-1][1];
   return`<div class="panel"><h2>Từ ${h(by(a[0]).n)} đến các cửa hàng</h2>${speed}<div class="mv-near">${o.map(([s,d])=>`<button data-mv="tog" data-c="${s.c}"><span>${h(s.n)}</span><b class="num">${km(d)} · ${tm(mins(d))}</b><i style="width:${d/mx*100}%"></i></button>`).join('')}</div><small class="muted">Bấm thêm một cửa hàng để vẽ đường đi.</small></div>`}
  const tt=L.reduce((t,[x,y])=>t+mins(m(x,y)),0);
  return`<div class="panel"><div class="mv-tot"><div><b class="num">${km(tot)}</b><small>tổng quãng đường</small></div><div><b class="num">${tm(tt)}</b><small>thời gian chạy xe</small></div></div>${speed}
  <ol class="mv-list">${a.map((c,i)=>{const s=by(c),n=L[i];return`<li><span class="mv-no">${i+1}</span><div class="mv-n"><b>${h(s.n)}</b><small>${h(s.a)}${s.q?' · vị trí gần đúng':''}</small></div><span class="mv-b"><button class="icon-btn" data-mv="up" data-i="${i}" ${i?'':'disabled'} aria-label="Đưa ${h(s.n)} lên trước">↑</button><button class="icon-btn" data-mv="dn" data-i="${i}" ${i<a.length-1?'':'disabled'} aria-label="Đưa ${h(s.n)} ra sau">↓</button><button class="icon-btn" data-mv="tog" data-c="${c}" aria-label="Bỏ ${h(s.n)}">✕</button></span>${n?`<div class="mv-leg num">${km(m(...n))} · ${tm(mins(m(...n)))}${n[1]===a[0]?' · về '+h(by(a[0]).n):''}</div>`:''}</li>`}).join('')}</ol>
  ${saved>50?`<button class="btn pri" data-mv="best">Xếp lại thứ tự, bớt ${km(saved)}</button>`:a.length>2?'<small class="muted">Thứ tự này đã là ngắn nhất tính từ điểm đầu.</small>':''}
  <label class="mv-ck"><input type="checkbox" id="mv-back" data-mv="back" ${st.back?'checked':''}> Quay về điểm xuất phát</label>
  <div class="row"><a class="btn" href="${gmap(a)}" target="_blank" rel="noopener">Mở Google Maps</a><button class="btn" data-mv="clear">Chọn lại</button></div>
  <small class="muted">Thời gian là ước tính với tốc độ trung bình ${SP[st.sp][1]} km/h, chưa tính thời gian dừng ở cửa hàng. Bấm Google Maps để xem kẹt xe thực tế.</small></div>`}
 function draw(){const r=document.getElementById('mv');if(!r)return;
  const f=document.activeElement,k=f&&r.contains(f)&&f.dataset.mv?`[data-mv="${f.dataset.mv}"]${['c','k','i'].map(x=>f.dataset[x]!=null?`[data-${x}="${f.dataset[x]}"]`:'').join('')}`:null,box=f&&f.closest&&f.closest('.mv-pick,.mv-map,.mv-side');
  const z=ZONE.length===st.sel.length&&ZONE.every(c=>st.sel.includes(c));
  r.querySelector('.mv-pick').innerHTML=D.stores.map(s=>`<button class="mv-c ${st.sel.includes(s.c)?'on':''}" aria-pressed="${st.sel.includes(s.c)}" data-mv="tog" data-c="${s.c}">${h(s.n)}</button>`).join('')+`<button class="mv-c z ${z?'on':''}" data-mv="zone">Cả zone AM3</button>`;
  r.querySelector('.mv-map').innerHTML=(st.sel.length>1?`<p class="mv-sum num"><b>${km(len(st.sel))}</b> · ${tm(legs(st.sel,st.back).reduce((t,[x,y])=>t+mins(m(x,y)),0))}</p>`:'')+map();r.querySelector('.mv-side').innerHTML=side();
  if(k){const e=(box&&r.querySelector('.'+box.classList[0]+' '+k))||r.querySelector(k);if(e)e.focus({preventScroll:true})}}
 function act(e){const d=e.dataset,i=+d.i,a=st.sel;
  if(d.mv==='tog')st.sel=a.includes(d.c)?a.filter(c=>c!==d.c):[...a,d.c];
  else if(d.mv==='sp')st.sp=d.k;else if(d.mv==='back')st.back=!st.back;else if(d.mv==='clear')st.sel=[];
  else if(d.mv==='zone')st.sel=best(ZONE);else if(d.mv==='best')st.sel=best(a);
  else if(d.mv==='up'||d.mv==='dn'){const j=i+(d.mv==='up'?-1:1);if(a[j]==null)return;const n=[...a];[n[i],n[j]]=[n[j],n[i]];st.sel=n}
  save();draw()}
 return{view:()=>`<style>${CSS}</style><div id="mv"><div class="head"><div><span class="lbl">Bản đồ di chuyển</span><h1>Đi giữa các cửa hàng mất bao lâu?</h1><p>Chọn 2, 3, 4 cửa hàng theo thứ tự muốn đi. App tính quãng đường từng chặng và tổng cộng.</p></div></div><div class="mv-pick" role="group" aria-label="Chọn cửa hàng"></div><div class="mv-g"><div class="mv-map"></div><div class="mv-side" aria-live="polite"></div></div></div>`,
 mount(){const r=document.getElementById('mv');draw();r.addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(b)act(b)});r.addEventListener('keydown',e=>{const g=e.target.closest('g[data-mv]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();act(g)}})}}
})();
