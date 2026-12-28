# Run: python -m pip install playwright openpyxl; python -m playwright install chromium; python astra-qa.py
# Optional CHROMIUM_PATH for an installed browser. Local only; isolated guest profile.
import json, pathlib, subprocess, time, sys, os, socket
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
from io import BytesIO
root=pathlib.Path(__file__).resolve().parent
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
  ctx=b.new_context(viewport={'width':1366,'height':900}); page=ctx.new_page(); errors=[]
  page.on('pageerror', lambda e: errors.append(str(e)))
  # Block remote requests; site works for a guest and no publication/auth calls.
  page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
  page.goto(url+'#home/0'); page.wait_for_function('typeof advanced !== "undefined" && document.querySelector("main").innerHTML.length > 10')
  print('Initial route OK:',page.title(),flush=True)
  assert not errors,errors
  page.evaluate('''() => {let done=(l)=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]));let v=mentor.read();v.advanced=v.advanced.map(()=>[1,1,0,100,mentor.today()]);v.finalStep=5;mentor.write(v)}''')
  page.reload();page.wait_for_function('campaign.state().count===46')
  print('Prepared saved route:',page.evaluate('campaign.state().count+advanced.count()'),flush=True)
  urls=page.evaluate('campaign.state().list.map(x=>x.base).concat(Array.from({length:44},(_,i)=>"#advanced/"+(i+1)))')
  for u in urls:
   page.evaluate('(u)=>{location.hash=u;render()}',u)
   page.wait_for_timeout(20)
   assert page.locator('main').inner_text().strip(),u
   assert not errors,(u,errors)
  print('Routes rendered:',len(urls),flush=True)
  assert page.evaluate('campaign.state().count+advanced.count()')==90
  # Compare original checks, three-level help and validate all independent workbooks and results.
  data=page.evaluate('''() => ({pivot:transferCases.pivot,dax:transferCases.dax,sql:sqlTransferCases,original:sqlCases,advanced:advanced.cases.filter(c=>c.reference).map(c=>c.reference),project:finalRows,diploma:[diploma.source(0),diploma.source(1)]})''')
  for kind in ['pivot','dax']:
   for i,c in enumerate(data[kind]):
    arr=page.evaluate('([kind,i])=>Array.from(advanced.workbook(transferCases[kind][i]))',[kind,i]); wb=load_workbook(BytesIO(bytes(arr)))
    assert list(wb['Итог'].values)==[tuple(c['table'][0])],(kind,i)
    for sheet,rows in c['source'].items():
     assert list(wb[sheet].values)==list(map(tuple,rows)) and len(wb[sheet].tables)==1,(kind,i,sheet)
    tests=page.evaluate('''([kind,i])=>{const c=transferCases[kind][i],s=t=>t.map(r=>r.join('\\t')).join('\\n'),check=t=>guide.auditTable(s(t),c.table,c.key,-1);const good=check(c.table);const missing=check(c.table.slice(0,-1));const dup=check([...c.table,c.table[1]]);const bad=c.table.map(r=>[...r]);bad[1][bad[1].length-1]+=777;const wrong=check(bad);return [good.ok,!missing.ok&&missing.missing>0,!dup.ok&&dup.dup>0,!wrong.ok&&wrong.wrong>0]}''',[kind,i])
    assert all(tests),(kind,i,tests)
  print('New XLSX and table validators: 21 books, 84 positive/negative checks',flush=True)
  # Optional exercise through rendered UI: check correctness without hint; saved course untouched.
  page.evaluate('()=>{location.hash="#pivot/1";render()}');page.wait_for_selector('#transfer-pivot-0')
  assert page.locator('main .world-hints details').count()==3
  assert page.locator('main .world-hints details[open]').count()==0
  before=page.evaluate('JSON.stringify([pivots.read(),lab.read(),capstone.read(),mentor.read().advanced])')
  page.locator('#transfer-pivot-0 > summary').click();page.locator('#transfer-pivot-0-input').fill('ПДМ\tОстаток\nN-201\t999');page.locator('#transfer-pivot-0 button.btn.primary').click();assert 'Пропущено' in page.locator('#transfer-pivot-0-feedback').inner_text()
  page.locator('#transfer-pivot-0-input').fill('\n'.join('\t'.join(map(str,row)) for row in data['pivot'][0]['table']));page.locator('#transfer-pivot-0 button.btn.primary').click();assert 'Подтверждено без подсказки' in page.locator('#transfer-pivot-0-status').inner_text()
  assert before==page.evaluate('JSON.stringify([pivots.read(),lab.read(),capstone.read(),mentor.read().advanced])')
  page.evaluate('()=>{location.hash="#lab/6";render()}');page.wait_for_selector('#query');assert page.locator('#query').input_value()==''
  assert page.locator('main .world-hints details[open]').count()==0
  # Actual worker + WASM; all SQL reference solutions and negative cases, not mock SQL.
  r=page.evaluate('''async()=>{const check=data=>new Promise((resolve,reject)=>{let w=new Worker('query-worker.js?v=56'),t=setTimeout(()=>{w.terminate();reject(Error('worker timeout'))},10000);w.onmessage=e=>{clearTimeout(t);w.terminate();resolve(e.data)};w.onerror=e=>{clearTimeout(t);w.terminate();reject(Error(e.message))};w.postMessage(data)});let outcomes=[];for(let i=0;i<sqlCases.length;i++){outcomes.push([...(await Promise.all([check({i,query:sqlCases[i][4]}),check({i,query:'SELECT 999 AS wrong'})])).map(r=>!!r.issue)])}for(let i=0;i<sqlTransferCases.length;i++){outcomes.push([...(await Promise.all([check({i,practice:true,query:sqlTransferCases[i][3]}),check({i,practice:true,query:'SELECT 999 AS wrong'})])).map(r=>!!r.issue)])}for(const c of advanced.cases.filter(c=>c.reference)){outcomes.push([...(await Promise.all([check({i:-1,reference:c.reference,query:c.reference}),check({i:-1,reference:c.reference,query:'SELECT 999 AS wrong'})])).map(r=>!!r.issue)])}return outcomes}''')
  assert all(x==[False,True] for x in r),r
  print('SQL WASM worker:',len(r),'cases x correct/incorrect =',len(r)*2,'checks',flush=True)
  # UI transfer SQL as input, after reference exercise completion.
  page.locator('#sqlTransfer > summary').click()
  page.locator('#transferQuery').fill('SELECT 999 AS wrong');page.locator('#transferRun').click();page.wait_for_function("document.querySelector('#transferSqlResult').classList.contains('warn')")
  page.locator('#sqlTransfer .world-level > summary').click();page.wait_for_function("document.querySelector('#transferSqlStatus').textContent.includes('Подсказка открыта')")
  page.locator('#transferQuery').fill(data['sql'][0][3]);page.locator('#transferRun').click();page.wait_for_function("document.querySelector('#transferSqlResult').classList.contains('check')")
  assert 'с подсказкой' in page.locator('#transferSqlStatus').inner_text()
  assert before==page.evaluate('JSON.stringify([pivots.read(),lab.read(),capstone.read(),mentor.read().advanced])')
  print('SQL transfer UI: rejected error, tracked hint, accepted correct query without changing saved route',flush=True)
  # Audit original advanced help and 32 generated books, with answer-sheet/validator checks.
  assert page.evaluate('advancedHelp.titles().length')==44
  for i in range(32):
   good=page.evaluate("i=>{const c=advanced.cases[i];return guide.auditTable(c.table.map(r=>r.join('\\t')).join('\\n'),c.table,c.key,-1).ok}",i)
   assert good,i
   arr=page.evaluate('i=>Array.from(advanced.workbook(i))',i); wb=load_workbook(BytesIO(bytes(arr)));assert wb['Итог'].max_row==1,i
  print('Existing 44 advanced guides and 32 generated workbooks checked',flush=True)
  # JSON export/import in same isolated context; course, advanced and lab records remain intact.
  page.evaluate('()=>{location.hash="#progress/0";render()}')
  with page.expect_download() as downloaded:page.get_by_text('Скачать JSON',exact=True).click()
  backup=pathlib.Path(downloaded.value.path()).read_bytes();saved=json.loads(backup)
  assert saved['version']==1 and sum(r[0] for r in saved['mentor']['advanced'])==44
  assert sum(r['steps']==2 for r in saved['pivot'])==16 and sum(r['passed'] for r in saved['labs'])==13
  page.evaluate('localStorage.clear()');page.reload();page.wait_for_selector('#copyFile',state='attached')
  page.locator('#copyFile').set_input_files({'name':'test-backup.json','mimeType':'application/json','buffer':backup})
  page.wait_for_selector('dialog[open] .primary');page.locator('dialog[open] .primary').click();page.wait_for_function('typeof campaign!=="undefined" && typeof advanced!=="undefined" && typeof data!=="undefined" && campaign.state().count+advanced.count()===90')
  assert before==page.evaluate('JSON.stringify([pivots.read(),lab.read(),capstone.read(),mentor.read().advanced])')
  print('JSON export/import: existing 90-route progress retained',flush=True)
  # Check project table accepts correct, rejects missing, duplicate and wrong sign.
  project=page.evaluate("()=>{const t=[['ПДМ','Назначение','План','Факт','Отклонение'],...finalRows],s=x=>x.map(r=>r.join('\\t')).join('\\n');const bad=t.map(r=>[...r]);bad[1][4]*=-1;return [capstone.compareTable(s(t)),capstone.compareTable(s(t.slice(0,-1))),capstone.compareTable(s([...t,t[1]])),capstone.compareTable(s(bad))]}")
  assert project[0]=='' and 'Пропущено' in project[1] and 'Дубль' in project[2] and 'знак' in project[3],project
  page.evaluate('()=>{localStorage.setItem("project-1:guest",JSON.stringify([0,0,0,0,0]));location.hash="#project/2";render()}');page.locator('#finalAnswer').fill('78157');page.locator('form:has(#finalAnswer) button.primary').click();assert 'предыдущие' in page.locator('#projectStatus').inner_text()
  print('Project table: correct, missing, duplicate, wrong sign; blocked out-of-order stage',flush=True)
  # Five diploma stages: direct local render inside the existing workArea, real checker.
  page.evaluate('()=>{let v=mentor.read();v.finalStep=0;mentor.write(v);location.hash="#trainer/final";render()}');page.wait_for_selector('#gradStatus',state='attached')
  day1,day2=data['diploma']
  for i in range(5):
   if i<2:page.locator('input[name=number]').fill(str(day1['raw' if i==0 else 'unique']))
   elif i<4:
    page.locator('#gradTable').fill('\n'.join('\t'.join(map(str,row)) for row in (day1 if i==2 else day2)['table']))
   else:
    page.locator('input[name=place]').fill(day2['leader']);page.locator('input[name=qty]').fill(str(day2['max']));page.locator('input[name=change]').fill(str(day2['total']-day1['total']));page.locator('form textarea').fill('Сравнены снимки двух дней. Проверены ключи и объёмы.')
   page.locator('form:has(button:has-text("Проверить этап")) button.primary').click();assert page.evaluate('mentor.read().finalStep')==i+1, (i,page.locator('#gradStatus').inner_text())
   if i<4:page.locator('#gradStatus button').click()
  print('Diploma: 5/5 actual submissions accepted',flush=True)
  print('Uncaught page errors:',len(errors),flush=True); assert not errors,errors
  b.close()
finally:
 server.terminate()
d=data

import collections as co
from datetime import date,timedelta
def book(n):
 return [list(s.values)[1:] for s in load_workbook(root/(n+'.xlsx'),read_only=True)]
def agg(rs,k,v):
 out=co.defaultdict(int)
 for r in rs:out[k(r)]+=v(r)
 return dict(out)
p=book('Case_06')[0];q=book('Practice_PQ_6')[0];x=book('Boss_XL')[0];a,b=book('Case_01');
S=lambda rows,condition=lambda x:True,col=2:sum(r[col] for r in rows if condition(r))
by=agg(p,lambda r:r[0],lambda r:r[2]);xs=agg(x,lambda r:r[0],lambda r:r[2]);shift=agg(q,lambda r:r[3],lambda r:r[2]); purpos=agg(x,lambda r:r[1],lambda r:r[2]);
check=[(len(by),sum(by.values())),(S(p,lambda r:r[0]=='P-101' and r[3]=='А'),S(p,lambda r:r[3]=='Б')),(len({r[1] for r in p if r[0]=='P-101'}),S(p,lambda r:r[0]=='P-101' and r[1]=='Сборка')),(sorted(by.values(),reverse=True)[2],sum(sorted(by.values(),reverse=True)[:3])),(sum(r[3]=='Вечер' for r in q),shift['Вечер']/sum(r[3]=='Вечер' for r in q)),(sum(shift.values()),round(shift['Вечер']*100/sum(shift.values()),2)),(shift['Утро'],shift['Вечер']-shift['Утро']),(len({(date(2026,1,1)+timedelta(days=7*i)).month for i in range(len(q))}),sum(r[2] for i,r in enumerate(q) if (date(2026,1,1)+timedelta(days=7*i)).month==1)),(shift['День'],S(q,lambda r:r[1]=='Резерв' and r[3]=='Вечер')),(S(q,lambda r:r[1]=='Ремонт'),max(agg([r for r in q if r[1]=='Ремонт'],lambda r:r[3],lambda r:r[2]).values())),(S(x,lambda r:r[1]=='Сборка',3),S(x)-S(x,col=3)),(sum(r[1]=='Ремонт' for r in x),S(x,lambda r:r[0]=='P-118' and r[1]=='Ремонт')),(sum(v>2500 for v in xs.values()),min(v for v in xs.values() if v>2500)),(sum(xs.values()),sum(xs.values())+27),(purpos['Сборка'],purpos['Сборка']-purpos['Ремонт']),(S(a+b),S(b,lambda r:r[0]=='P-101' and r[1]=='Сборка')-S(a,lambda r:r[0]=='P-101' and r[1]=='Сборка'))]
expected=[(6,95),(23,51),(2,38),(11,70),(6,6),(77,46.75),(19,17),(4,24),(22,15),(36,15),(24907,115198),(1699,545),(4,2529),(190547,190574),(64061,132),(95,-2)]
for i,(c,e) in enumerate(zip(check,expected),1): assert c==e,(i,c,e)
print('32 original pivot checkpoints independently recomputed from real XLSX')
raw=sum(book('Boss_PQ'),[]); unique={r[0]:r for r in raw}; assert len(raw)==5000 and len(unique)==4850
plan=agg([r for r in unique.values() if 'P-101'<=r[1].strip().upper()<='P-190'],lambda r:(r[1].strip().upper(),r[2]),lambda r:r[3])
fact=agg([r for r in x if 'P-111'<=r[0]<='P-200'],lambda r:(r[0],r[1]),lambda r:r[2]-r[3]);keys=plan.keys()|fact.keys();assert len(plan)==len(fact)==270 and len(keys)==300
expected_rows={tuple(r[:2]):r[2:] for r in d['project']}; assert expected_rows=={k:[plan.get(k,0),fact.get(k,0),fact.get(k,0)-plan.get(k,0)] for k in keys};assert sum(plan.values())==78157 and sum(fact.values())==103890 and sum(fact.get(k,0)-plan.get(k,0) for k in keys if k[1]=='Сборка')==9342
assert plan.keys()-fact.keys() and fact.keys()-plan.keys() and any(r[2]<0 for r in expected_rows.values()) and any(r[2]>0 for r in expected_rows.values())
print('Capstone: 10,000 rows, 150 copies removed, 300 composite keys, both one-sided sets and both signs; all reference values matched')
for day,y in enumerate(d['diploma']):
 rs=[r for rows in y['files'].values() for r in rows[1:]];uniq={r[0]:r for r in rs};assert len(rs)==y['raw'] and len(uniq)==y['unique'] and len(rs)>len(uniq)
 stores={r[1] for r in rs};norm={r[0]:r[2] for r in y['catalog'][1:]};qty=agg(uniq.values(),lambda r:(r[1],r[2].strip().upper()),lambda r:r[3]);reserve=agg(uniq.values(),lambda r:(r[1],r[2].strip().upper()),lambda r:r[4]);out={}
 for k in [(s,p) for s in stores for p in norm]:
  q,r=qty.get(k,0),reserve.get(k,0);avail=q-r;out[k]=[q,r,norm[k[1]],avail,max(0,norm[k[1]]-avail)]
 actual={tuple(r[:2]):r[2:] for r in y['table'][1:]};assert out==actual and len(out)==400 and set(out)-set(qty)
 order=agg(y['table'][1:],lambda r:r[0],lambda r:r[6]);assert max(order,key=order.get)==y['leader'] and max(order.values())==y['max'] and sum(order.values())==y['total']
 print('Diploma day',day+1,': raw',len(rs),'unique',len(uniq),'missing pairs',len(set(out)-set(qty)),'order',y['total'])
assert d['diploma'][0]['total']!=d['diploma'][1]['total'];print('Diploma refresh: 800 rows across two snapshots verified')
