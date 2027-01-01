"""Recompute all 32 advanced table answers independently from source data.
Node only loads public data. Python operations deliberately do not call the site validator.
"""
import collections as co, datetime as dt, itertools as it, json, math, statistics as st, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent
raw=subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm');let c={};vm.createContext(c);vm.runInContext(fs.readFileSync('advanced-data.js','utf8')+';this.a=advancedData;',c);console.log(JSON.stringify(c.a))"],cwd=root)
cases=json.loads(raw)
def group(rows,key,value,fn=sum):
 d=co.defaultdict(list)
 for r in rows:d[key(r)].append(value(r))
 return [(k,fn(v)) for k,v in d.items()]
def val(r,*idx):return tuple(r[i] for i in idx)
def source(i):return [table[1:] for table in cases[i-1]['source'].values()]
def check(i,rows):assert sorted(map(tuple,rows))==sorted(map(tuple,cases[i-1]['table'][1:])),(i,rows,cases[i-1]['table'])
a,=source(1);check(1,group(a,lambda r:r[0],lambda r:r[2]))
a,=source(2);check(2,[(n,k.strip().upper(),q) for n,(k,q) in enumerate(a,1)])
a,b=source(3);d=dict(b);check(3,[(*k,v) for k,v in group(a,lambda r:(r[0],d.get(r[1].strip().lower(),'Уточнить')),lambda r:r[2])])
a,=source(4);check(4,[(k,n) for k,g,n in a if dt.date(2026,2,1)<=dt.date.fromisoformat(g)<dt.date(2026,3,1)])
a,b=source(5);d=dict(b);check(5,group(a,lambda r:r[0],lambda r:r[2]*d[r[1]]))
a,=source(6);check(6,[(k,'Число' if n.lstrip('-').isdigit() else 'Ошибка') for k,n in a])
a,=source(7);check(7,group(a,lambda r:r[0],lambda r:tuple(r[1:]),lambda v:'Одиночная' if len(v)==1 else 'Копия' if len(set(v))==1 else 'Конфликт'))
a,=source(8);check(8,[(k,b-a,'ОК' if b==a else 'Проверить') for k,a,b in a])
a,=source(9);check(9,group(a,lambda r:r[0],lambda r:r[3] if r[1]=='Сборка' and r[2].startswith('2026-02-') else 0))
a,=source(10);check(10,group(a,lambda r:r[0],lambda r:r[1]*r[2]))
a,b=source(11);d=dict(b);check(11,[(k,str(d.get(k,'Нет нормы'))) for k,_ in a])
a,b=source(12);d={k:{'А':x,'Б':y} for k,x,y in b};check(12,[(k,z,d[k][z]) for k,z,_ in a])
a,=source(13);check(13,[(k,math.ceil(q/u),math.ceil(q/u)*u) for k,q,u in a])
a,=source(14);check(14,[(k,max(0,(dt.date.fromisoformat(f)-dt.date.fromisoformat(p)).days)) for k,p,f in a])
a,=source(15);check(15,[(k,1+sum(other>q for _,other in a)) for k,q in a])
a,=source(16);a.sort(key=lambda r:r[1],reverse=True);n=0;t=sum(q for _,q in a);r=[]
for k,q in a:n+=q;r.append((k,n,'A' if n/t<=.8 else 'B' if n/t<=.95 else 'C'))
check(16,r)
a,=source(17);check(17,[(r[0],m,v) for r in a for m,v in zip(cases[16]['source']['План'][0][1:],r[1:])])
a,=source(18);r=[];w=None
for k,p,n in a:w=k or w;r.append((w,p,n))
check(18,r)
a,=source(19);check(19,[(*k.split('|'),n) for k,n in a])
a,b=source(20);check(20,[(k,'А',n,'Есть') for k,n,_ in a]+[(k,'Б',n,'Нет данных') for k,n in b])
a,b=source(21);check(21,set(map(tuple,a))-set(map(tuple,b)))
a,=source(22);check(22,[(k,*v) for k,v in group(a,lambda r:r[0],lambda r:r[1],lambda v:(len(v),min(v),max(v),sum(v)))])
a,b,c=source(23);d=dict(group(a,lambda r:val(r,0,1),lambda r:r[2]));check(23,[(w,k,d.get((w,k),0)) for [w],[k] in it.product(c,b)])
check(24,group(list(it.chain.from_iterable(source(24))),lambda r:r[0],lambda r:r[1]))
a,=source(25);check(25,[(k,*v) for k,v in group(a,lambda r:r[0],lambda r:r[2],lambda v:(len(v),sum(v)))])
a,=source(26);check(26,[(k,*v) for k,v in group(a,lambda r:r[0],lambda r:val(r,1,2),lambda v:(sum(n for n,p in v),round(sum(n*p for n,p in v)/sum(n for n,p in v),2)))])
a,=source(27);check(27,[(k,b-a,str(round(100*(b-a)/a)) if a else 'Нет базы') for k,a,b in a])
a,=source(28);check(28,[(k,sum(q for _,q in a[:i])) for i,(k,_) in enumerate(a,1)])
a,=source(29);check(29,[(k,'Нет спроса' if not st.mean(v) else 'X' if st.pstdev(v)/st.mean(v)<=.1 else 'Y' if st.pstdev(v)/st.mean(v)<=.25 else 'Z') for k,*v in a])
a,=source(30);check(30,[(k,*v,str(round(100*v[1]/v[0])) if v[0] else 'Нет плана') for k,v in group(a,lambda r:r[0],lambda r:val(r,1,2),lambda v:tuple(map(sum,zip(*v))))])
a,b=source(31);d=dict(b);check(31,group(a,lambda r:d[r[0]],lambda r:r[2]))
a,=source(32);total=sum(r[2] for r in a);check(32,[(k,n,round(100*n/total,2)) for k,n in group(a,lambda r:r[1],lambda r:r[2])])
print('All 32 advanced table answers independently recomputed from their data (not validator replay).')
