"""Local-only D23 test. Uses synthetic fixture when Astra content isn't present;
actual content/answers/downloads automatically when lab23-data.js is integrated."""
import io,json,os,pathlib,socket,subprocess,sys,time,urllib.parse,zipfile
from playwright.sync_api import sync_playwright
from openpyxl import Workbook,load_workbook
root=pathlib.Path(__file__).resolve().parent
actual=(root/'lab23-data.js').exists()
case='stock-reconcile-01'
ids=['intake','clean','reconcile','refresh','explain']
fixture={'version':1,'cases':[{'id':case,'title':'Тестовая синтетическая задача','brief':'Только тестовая фикстура.','steps':[{'id':s,'title':'Спринт '+str(i+1),'goal':'Проверь таблицу','minutes':20,'skills':['keys','reconcile'],'files':[],'hints':[{'level':n,'text':'Тестовый уровень '+str(n)} for n in range(1,4)],'submission':{'type':'table','columns':['ПДМ','Назначение','А','Б','Разница'],'keyColumns':['ПДМ','Назначение'],'expectedRows':[['0012','Сборка',5,0,5],['0012','Ремонт',None,4,-4],['12','Склад',0,0,0]],'checklist':['Проверил обновление','Сохранил книгу'] if i in (3,4) else [],'reflection':{'prompt':'Причина и дальнейшее действие'} if i==4 else None}} for i,s in enumerate(ids)]}]}
with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/';server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def tsv(cols,rows):return '\n'.join('\t'.join('' if x is None else str(x).lower() if isinstance(x,bool) else str(x) for x in r) for r in [cols,*rows])
try:
 time.sleep(.5)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
  ctx=b.new_context(viewport={'width':1440,'height':920},reduced_motion='reduce',accept_downloads=True);page=ctx.new_page();errors=[];outside=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  def route(r):
   if r.request.url.startswith(url):r.continue_()
   else:outside.append(r.request.url);r.abort()
  page.route('**/*',route)
  def go(h):
   page.goto(url+h);page.wait_for_function('document.querySelector("main").innerHTML.length>10')
   assert not errors,errors
  if not actual:
   go('#trainer/home');assert 'готовится' in page.locator('.lab23-entry').inner_text()
   go('#trainer/lab23');assert 'не подключены' in page.locator('main').inner_text()
   assert page.evaluate('Object.keys(mentor.read().lab23).length')==0
   page.add_init_script('window.lab23Data='+json.dumps(fixture,ensure_ascii=False))
   page.reload()
  go('#trainer/home');assert page.locator('.lab23-entry a').get_attribute('href')=='#trainer/lab23'
  page.locator('.lab23-entry a').click();page.wait_for_selector('.lab23-work')
  assert page.locator('.lab23-step').count()==5 and page.locator('.lab23-step.locked').count()==4
  assert page.locator('.lab23-hints details[open]').count()==0
  data=page.evaluate('lab23UI.data()');assert data['id']==case and [s['id'] for s in data['steps']]==ids
  # Attempt to skip locked stages: route resolves to current stage with no fake mark.
  go('#trainer/lab23/explain');assert page.locator('.lab23-step[aria-current=step]').get_attribute('href').endswith('/intake')
  assert page.evaluate('Object.keys(mentor.read().lab23).length')==0
  # Seed one preexisting course/optional check and art marker in local test only.
  page.evaluate("""()=>{let a=clean([],pqLessons);a[0]={...a[0],started:true,done:true,verified:true,transfer:true,quiz:true,independent:true,steps:a[0].steps.map(()=>true)};localStorage.setItem('pqCourse1',JSON.stringify(a));transferProgress.submit('pivot',0,100,true);localStorage.setItem('learning-world-art:hero:guest','qa-art-placeholder');localStorage.setItem('qa-other','untouched')}""")
  page.reload();page.wait_for_selector('.lab23-work')
  before=page.evaluate('JSON.stringify([campaign.state().count,advanced.count(),totals().xp,goal.before(),mentor.read().transferPractice,mentor.read().world])')
  # Missing workbook input does not create attempt. Exact valid/invalid tests
  # include row order, composite keys, repeated/missing keys, null vs zero.
  first_table=next((s for s in data['steps'] if s['submission']['type']=='table'),None);assert first_table
  for s in data['steps']:
   if s['submission']['type']!='table':continue
   spec=page.evaluate('s=>lab23Validator.spec(s)',s['submission']);cols=spec['cols'];rows=spec['rows'];keys=spec['keys']
   good=tsv(cols,list(reversed(rows)))
   assert page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[good,s['submission']]),s['id']
   assert not page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[tsv(cols,rows+[rows[0]]),s['submission']])
   assert not page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[tsv(cols,rows[1:]),s['submission']])
   bad=[list(r) for r in rows];bad[0][keys[0]]='ZZ-IMPOSSIBLE'
   assert not page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[tsv(cols,bad),s['submission']])
   numeric=next(((i,j) for i,r in enumerate(rows) for j,v in enumerate(r) if j not in keys and isinstance(v,(int,float)) and not isinstance(v,bool)),None)
   if numeric:
    i,j=numeric;bad=[list(r) for r in rows];bad[i][j]=(0 if rows[i][j] else 123) if rows[i][j] else 123
    if bad[i][j]==rows[i][j]:bad[i][j]=999
    assert not page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[tsv(cols,bad),s['submission']])
   nullzero=next(((i,j) for i,r in enumerate(rows) for j,v in enumerate(r) if j not in keys and (v is None or v==0 and not isinstance(v,bool))),None)
   if nullzero:
    i,j=nullzero;bad=[list(r) for r in rows];bad[i][j]=0 if rows[i][j] is None else None
    assert not page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[tsv(cols,bad),s['submission']])
  if actual:
   fixtures=json.loads(subprocess.check_output([sys.executable,str(root/'lab23/test_lab23.py'),'--fixtures'],cwd=root))
   got=[]
   for f in fixtures:
    # Preserve missing cells and exact types through the user-facing text format.
    sub=next(s['submission'] for s in data['steps'] if s['id']==f['step'])
    result=page.evaluate('([t,s])=>lab23Validator.check(t,s).ok',[tsv(f['columns'],f['rows']),sub])
    assert result==f['valid'],(f['step'],f['name'],result,f)
    got.append(result)
   assert len(got)==61 and sum(got)==10
   print('Astra oracle fixtures on real browser validator: 10 accepted, 51 rejected')
  # Explicit cross-cutting null/zero and two-key text-code fixture independent of content.
  probe={'type':'table','columns':['PDM','Purpose','Qty'],'keyColumns':['PDM','Purpose'],'expectedRows':[['0012','A',None],['0012','B',0],['12','A',3]]}
  assert page.evaluate('s=>lab23Validator.check("PDM\\tPurpose\\tQty\\n0012\\tA\\t\\n0012\\tB\\t0\\n12\\tA\\t3",s).ok',probe)
  assert not page.evaluate('s=>lab23Validator.check("PDM\\tPurpose\\tQty\\n0012\\tA\\t0\\n0012\\tB\\t\\n12\\tA\\t3",s).ok',probe)
  # Complete every stage through the actual workbook/paste or self-check UI.
  count_tables=0
  for i,s in enumerate(data['steps']):
   go('#trainer/lab23/'+s['id']);page.wait_for_selector('.lab23-work')
   assert page.locator('.lab23-step[aria-current=step]').get_attribute('href').endswith('/'+s['id'])
   if i%2:
    page.locator('.lab23-hints [data-level="2"] summary').click()
    assert page.evaluate("([c,k])=>lab23State.read(c,k).maxHint",[case,s['id']])==2
   if s['submission']['type']=='table':
    count_tables+=1;spec=page.evaluate('s=>lab23Validator.spec(s)',s['submission']);cols=spec['cols'];rows=spec['rows']
    page.locator('#lab23-grade').click();assert page.locator('#lab23-feedback').evaluate("e=>e.classList.contains('warn')")
    assert page.evaluate("([c,k])=>lab23State.read(c,k).attempts",[case,s['id']])==0
    bad=[list(r) for r in rows];bad[0][spec['keys'][0]]='BAD-KEY'
    page.locator('#lab23-input').fill(tsv(cols,bad));page.locator('#lab23-grade').click()
    assert page.locator('#lab23-feedback').evaluate("e=>e.classList.contains('warn')")
    if i==0:
     # File submitted through production book.field/read using actual expected rows in a test workbook.
     wb=Workbook();ws=wb.active;ws.title='Итог';ws.append(cols)
     for r in reversed(rows):ws.append(r)
     stream=io.BytesIO();wb.save(stream)
     page.locator('.bookImport > summary').click();page.locator('.bookImport input[type=file]').set_input_files({'name':'test-result.xlsx','mimeType':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','buffer':stream.getvalue()})
     page.wait_for_selector('.sheetPick button');page.locator('.sheetPick button').click()
     assert page.locator('#lab23-input').input_value().strip()
    else:page.locator('#lab23-input').fill(tsv(cols,list(reversed(rows))))
    page.locator('#lab23-grade').click()
    assert page.locator('#lab23-feedback').evaluate("e=>e.classList.contains('check')"),page.locator('#lab23-feedback').inner_text()
    r=page.evaluate("([c,k])=>lab23State.read(c,k)",[case,s['id']]);assert r['attempts']==2 and r['firstSuccess']==('assisted' if i%2 else 'independent'),r
    if i==0:
     page.locator('.lab23-hints [data-level="3"] summary').click();assert page.evaluate("([c,k])=>lab23State.read(c,k).firstSuccess",[case,s['id']])=='independent'
     page.locator('#lab23-input').fill(tsv(cols,bad));page.locator('#lab23-grade').click()
     assert page.evaluate("([c,k])=>lab23State.read(c,k).firstSuccess",[case,s['id']])=='independent'
   page.locator('#lab23-note').fill('Синтетическая заметка: источник, результат, проверка.')
   page.locator('#lab23-minutes').fill('21')
   if page.get_by_role('button',name='Отметить самопроверку').count():
    for cb in page.locator('.lab23-check input').all():cb.check()
    page.get_by_role('button',name='Отметить самопроверку').click()
    assert 'Самопроверка отмечена' in page.locator('#lab23-review-status').inner_text()
   else:
    page.get_by_role('button',name='Сохранить заметку').click()
    assert 'Заметка сохранена' in page.locator('#lab23-review-status').inner_text()
   assert page.evaluate("([c,k])=>lab23State.read(c,k).minutes",[case,s['id']])==21
   assert page.locator('#lab23-next a').count()==1
   if i<4:assert page.locator('.lab23-steps a[href$="/'+ids[i+1]+'"]').count()==1
   page.reload();page.wait_for_selector('.lab23-work');assert page.locator('#lab23-note').input_value().startswith('Синтетическая')
  assert page.evaluate("lab23UI.progress(lab23UI.data()).done")==5
  assert page.evaluate('JSON.stringify([campaign.state().count,advanced.count(),totals().xp,goal.before(),mentor.read().transferPractice,mentor.read().world])')==before
  original=page.evaluate('JSON.stringify(mentor.read().lab23)')
  go('#progress/0');assert page.locator('.lab23-preview').count()==1
  assert '5 / 5' in page.locator('.lab23-preview summary').inner_text()
  # Account isolation / stale action guard and actual storage quota failure recovery.
  page.evaluate("user='qa-L23-A';lab23State.submit('stock-reconcile-01','intake',true);user='qa-L23-B'")
  assert page.evaluate('Object.keys(mentor.read().lab23).length')==0
  assert page.evaluate("lab23State.submit('stock-reconcile-01','intake',true,'qa-L23-A')") is None
  page.evaluate("""()=>{user='qa-L23-quota';let lo=0,hi=8*1024*1024;while(hi-lo>64){const mid=(lo+hi)>>1;try{localStorage.setItem('qaL23-fill','x'.repeat(mid));lo=mid}catch{hi=mid}}}""")
  assert page.evaluate("lab23State.submit('stock-reconcile-01','intake',true)") is None
  assert page.evaluate("localStorage.getItem('mentor-1:qa-L23-quota')") is None
  page.evaluate("localStorage.removeItem('qaL23-fill')");assert page.evaluate("lab23State.submit('stock-reconcile-01','intake',true).firstSuccess")=='independent'
  page.evaluate("user=null");assert page.evaluate('JSON.stringify(mentor.read().lab23)')==original
  go('#progress/0')
  with page.expect_download() as dl:page.locator('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes());assert len(saved['mentor']['lab23'][case])==5 and 'qa-art-placeholder' not in json.dumps(saved)
  snapshot=lambda:page.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))")
  def restore(v,valid=True):
   page.locator('#copyFile').set_input_files({'name':'qa.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   if valid:page.wait_for_selector('dialog[open] .primary');page.locator('dialog[open] .primary').click()
   else:page.wait_for_function("document.querySelector('#copyStatus').textContent.includes('Не удалось прочитать')")
  malformed=json.loads(json.dumps(saved));malformed['mentor']['lab23'][case]['unknown']={}
  before_bad=snapshot();restore(malformed,False);assert snapshot()==before_bad
  legacy=json.loads(json.dumps(saved));del legacy['mentor']['lab23']
  restore(legacy);page.wait_for_function("typeof mentor!=='undefined' && typeof world!=='undefined' && typeof data!=='undefined' && Object.keys(mentor.read().lab23).length===0")
  assert page.evaluate("JSON.stringify([campaign.state().count,advanced.count(),totals().xp,goal.before(),mentor.read().transferPractice,mentor.read().world])")==before
  page.wait_for_selector('#copyFile',state='attached');before_bad=snapshot()
  page.evaluate("""()=>{window._set=Storage.prototype.setItem;window._calls=0;Storage.prototype.setItem=function(k,v){if(++_calls===2)throw new DOMException('quota','QuotaExceededError');return _set.call(this,k,v)}}""")
  restore(saved);page.wait_for_function("document.querySelector('#copyStatus').textContent.includes('Замена прервана')")
  page.evaluate("()=>{Storage.prototype.setItem=_set}");assert snapshot()==before_bad
  restore(saved);page.wait_for_function("typeof mentor!=='undefined' && typeof world!=='undefined' && typeof data!=='undefined' && Object.keys(mentor.read().lab23).length===1")
  assert page.evaluate('JSON.stringify(mentor.read().lab23)')==original
  assert page.evaluate("localStorage.getItem('learning-world-art:hero:guest')")== 'qa-art-placeholder' and page.evaluate("localStorage.getItem('qa-other')")=='untouched'
  # All steps and Practice at targeted desktop/mobile widths. Keyboard toggling compact.
  for width in [360,768,1440]:
   page.set_viewport_size({'width':width,'height':900})
   for h in ['#trainer/home','#progress/0','#hero/0',*[f'#trainer/lab23/{s}' for s in ids]]:
    go(h);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,h)
    if h.startswith('#trainer/lab23'):
     page.locator('#switchView').focus();page.keyboard.press('Enter')
     assert page.locator('body').evaluate("e=>e.classList.contains('focused')")
     assert page.locator('.lab23-goal').is_visible() and page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,h)
     page.locator('#switchView').click()
  # Inspect every actual lesson file and print material through local HTTP only.
  if actual:
   paths={f['url'] for s in data['steps'] for f in s['files']}
   for path in paths:
    resp=ctx.request.get(url+urllib.parse.quote(path,safe='/'));assert resp.ok,path;raw=resp.body();assert len(raw)>0,path
    if path.lower().endswith('.xlsx'):assert load_workbook(io.BytesIO(raw)).worksheets,path
    elif path.lower().endswith('.zip'):
     with zipfile.ZipFile(io.BytesIO(raw)) as z:assert z.testzip() is None and z.namelist(),path
    elif path.lower().endswith('.csv'):assert len(raw.decode('utf-8-sig').splitlines())>1,path
    elif path.lower().endswith('.html'):
     printpage=ctx.new_page();printpage.goto(url+urllib.parse.quote(path,safe='/'));assert len(printpage.pdf(prefer_css_page_size=True))>1000;printpage.close()
   print('Verified actual files:',len(paths))
  assert not errors and not outside,(errors,outside)
  print('PASS', 'actual Astra content' if actual else 'synthetic fixture only', '5 stages; '+str(count_tables)+' checked tables; XLSX/TSV, negative tests/composite keys/zero/null; first confirmation immutable, no XP; reload, notes, self-check, old/new JSON, invalid/rollback, UID/quota, 360/768/1440, keyboard and compact; no external requests/page errors.')
  b.close()
finally:server.terminate();server.wait()
