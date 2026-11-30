# Cẩm nang: thêm tab "Basic Skill" (quy trình vận hành cơ bản), đổi tab Kiến thức ngành thành "Management Skill".
import pathlib
R=pathlib.Path(__file__).resolve().parents[2];P=R/'index.html';s=P.read_text(encoding='utf-8')
def rep(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
rep("if(!['dl','vh','qd','nganh'].includes(U.hbTab))U.hbTab='dl';","if(!['dl','vh','qd','basic','nganh'].includes(U.hbTab))U.hbTab='dl';")
rep("['qd','Quy định công ty'],['nganh','Kiến thức ngành']];","['qd','Quy định công ty'],['basic','Basic Skill'],['nganh','Management Skill']];")
rep('<span class="lbl">Kiến thức ngành</span><span class="v">${md}/10 module</span>','<span class="lbl">Management Skill</span><span class="v">${md}/10 module</span>')
rep("{dl:hbDeadline,vh:hbOps,qd:hbRules,nganh:hbIndustry}[U.hbTab]()","{dl:hbDeadline,vh:hbOps,qd:hbRules,basic:hbBasic,nganh:hbIndustry}[U.hbTab]()")
rep("poster('Mẫu 02 · Lộ trình','Lộ trình kiến thức ngành · Module 7 → 16'","poster('Management Skill · Mẫu 02 Lộ trình','Kiến thức ngành · Module 7 → 16'")
js='''/* Basic Skill: quy trình vận hành cơ bản tại cửa hàng.
   Mỗi quy trình: {id, t: tên, who: vị trí, src: nguồn, steps: [[tên bước, [chi tiết…]]], std: [tiêu chuẩn / lưu ý]} */
const BASIC=[];
function hbBasic(){
 if(!BASIC.length)return poster('Basic Skill · Lưu đồ','Quy trình vận hành cơ bản','Các quy trình làm việc hằng ngày tại cửa hàng: order tại quầy, phục vụ, bếp, thu ngân…',
  `<div class="empty">Chưa có quy trình. Nội dung sẽ lấy từ các quy trình anh Hưng soạn (order tại quầy, quy trình PPX).</div>`,'Nguồn: quy trình PPX do anh Hưng cung cấp.');
 const cur=BASIC.find(x=>x.id===U.bsId)||BASIC[0];
 const seg=`<div class="seg">${BASIC.map(x=>`<button class="${x===cur?'on':''}" data-act="bs-p" data-k="${x.id}">${esc(x.t)}</button>`).join('')}</div>`;
 const flow=`<ol class="bs-flow">${cur.steps.map(([n,d],i)=>`<li><span class="bs-n">${i+1}</span><div><b>${esc(n)}</b>${d&&d.length?`<ul>${d.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div></li>`).join('')}</ol>`;
 const std=cur.std&&cur.std.length?`<div class="ana-c red"><div class="ana-h"><span class="ana-n">!</span><h3>Tiêu chuẩn & lưu ý</h3></div><ul>${cur.std.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';
 return poster('Basic Skill · Lưu đồ',esc(cur.t),`${cur.who?esc(cur.who)+' · ':''}${cur.steps.length} bước`,seg+flow+std,'Nguồn: '+esc(cur.src||'quy trình PPX'));
}
'''
rep("function vHandbook(){",js+"function vHandbook(){")
rep("    case 'hb-tab':U.hbTab=ds.k;break;","    case 'hb-tab':U.hbTab=ds.k;break;\n    case 'bs-p':U.bsId=ds.k;break;")
css='''.bs-flow{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0}
.bs-flow>li{display:grid;grid-template-columns:40px minmax(0,1fr);gap:12px;position:relative;padding-bottom:16px}
.bs-flow>li:not(:last-child)::before{content:"";position:absolute;left:19px;top:40px;bottom:0;border-left:3px solid var(--line)}
.bs-n{width:40px;height:40px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font:700 1.05rem var(--font-head)}
.bs-flow>li>div{border:1px solid var(--line);border-radius:10px;padding:10px 14px;background:var(--surface)}
.bs-flow b{font-family:var(--font-head)}.bs-flow ul{margin:6px 0 0;padding-left:18px;font-size:.88rem}
'''
m='@media (max-width:820px){.ana-grid'
rep(m,css+m)
P.write_text(s,encoding='utf-8');print('ok')
