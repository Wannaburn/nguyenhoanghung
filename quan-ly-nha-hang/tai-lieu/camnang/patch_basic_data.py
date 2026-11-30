# Đổ dữ liệu Basic Skill (basic_skill.js) vào index.html, thêm phần mở đầu và thẻ tình huống.
import pathlib
R=pathlib.Path(__file__).resolve().parents[2];P=R/'index.html';s=P.read_text(encoding='utf-8')
def rep(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
rep('const BASIC=[];\n',(R/'tai-lieu/camnang/basic_skill.js').read_text(encoding='utf-8'))
rep("return poster('Basic Skill · Lưu đồ',esc(cur.t),`${cur.who?esc(cur.who)+' · ':''}${cur.steps.length} bước`,seg+flow+std,",
 "const intro=cur.intro?`<p class=\"bs-intro\">${esc(cur.intro)}</p>`:'';\n const cases=cur.cases?`<span class=\"lbl\">Tình huống thường gặp</span><div class=\"ana-grid\">${cur.cases.map(([n,d],i)=>`<div class=\"ana-c\"><div class=\"ana-h\"><span class=\"ana-n\">${i+1}</span><h3>${esc(n)}</h3></div><ul>${d.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`:'';\n return poster('Basic Skill · Lưu đồ',esc(cur.t),`${cur.who?esc(cur.who)+' · ':''}${cur.steps.length} bước`,seg+intro+flow+std+cases,")
rep(".bs-flow{",".bs-intro{margin:0;padding:10px 14px;border-left:4px solid var(--accent);background:var(--accent-soft);border-radius:0 8px 8px 0;font-size:.9rem}\n.bs-flow{")
P.write_text(s,encoding='utf-8');print('ok')
