"""Local-only D22 regression. CHROMIUM_PATH can point to installed Chromium."""
import json, os, pathlib, socket, subprocess, sys, time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent
with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.5)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
  ctx=b.new_context(viewport={'width':1440,'height':920},reduced_motion='reduce',accept_downloads=True)
  page=ctx.new_page();errors=[];outside=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   if r.request.url.startswith(url):r.continue_()
   else:outside.append(r.request.url);r.abort()
  page.route('**/*',route)
  def go(h):
   page.goto(url+h);page.wait_for_function('document.querySelector("main").innerHTML.length>10')
   assert not errors,errors
  def backup():
   go('#progress/0')
   with page.expect_download() as dl:page.locator('button[onclick="portable.download()"]').click()
   return json.loads(dl.value.path().read_bytes())
  def import_json(v,confirm=True):
   page.locator('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   if confirm:
    page.wait_for_selector('dialog[open] .primary');page.locator('dialog[open] .primary').click()
   else:
    page.wait_for_function("document.querySelector('#copyStatus').textContent.includes('Не удалось прочитать')")
  def snapshot():
   return page.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))")
  go('#home/0')
  assert page.locator('#todayTitle').inner_text()=='Сегодня'
  assert page.locator('.world-today .primary').count()==1
  assert page.locator('.world-today .primary').get_attribute('href')=='#lesson/0'
  assert page.locator('.today-repeat').count()==0
  assert page.locator('.world-district-art').count()==8
  # Timer remains optional, actual existing journal path resumes.
  page.locator('.today-actions button').click();page.wait_for_selector('#clock')
  assert page.locator('#clock').get_attribute('data-running')=='true'
  page.wait_for_timeout(1200);page.locator('#clock .run').click()
  assert page.locator('#clock').get_attribute('data-running')=='false'
  page.locator('#body0 .mark').click()
  go('#home/0');assert 'В работе' in page.locator('.today-meta').inner_text()
  assert page.locator('.world-today .primary').get_attribute('href')=='#lesson/0'
  page.locator('.world-today .primary').click();page.wait_for_selector('#body1:not([hidden])')
  page.locator('#switchView').focus();page.keyboard.press('Enter')
  assert page.locator('body').evaluate("(e)=>e.classList.contains('focused')")
  assert page.locator('.instruction:not([hidden])').count()==1
  assert page.locator('.guided .aim').is_visible()
  assert page.locator('.coach-bar a[download]').is_visible()
  for width in [360,768,1440]:
   page.set_viewport_size({'width':width,'height':920});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
  page.locator('#switchView').click()
  assert not page.locator('body').evaluate("(e)=>e.classList.contains('focused')")
  go('#excel/lesson/0');assert page.locator('.where-command').count()>0
  # Verified visual hook with a synthetic browser-only catalog item; no false screenshot.
  page.evaluate("""()=>{window.skillCatalog={version:1,items:[{id:'excel:0',skills:['keys'],minutes:25,goal:'Test',visuals:[{step:0,title:'Тест иллюстрации',alt:'Синтетический тест',src:'assets/test.png',path:'Данные'}]}]};render()}""")
  # Test the structural accessible hook; set a local synthetic image URI only in DOM, never commit it.
  pic=page.locator('.verified-visual').first;assert pic.count()==1
  pic.locator('summary').click();pic.locator('img').evaluate("(e)=>e.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jM7YAAAAASUVORK5CYII='")
  pic.locator('[data-visual-zoom]').click();assert page.locator('dialog[open] .btn').count()==1
  page.keyboard.press('Escape');page.wait_for_selector('.verified-visual-dialog',state='detached')
  # Complete the synthetic route for optional tasks, all actual checks use real teaching data.
  page.evaluate("""()=>{let done=l=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]));let v=mentor.read();v.advanced=v.advanced.map(()=>[1,1,0,100,mentor.today()-4]);v.finalStep=5;v.cards[0]=[1,mentor.today()-1,0];mentor.write(v)}""")
  go('#home/0');assert 'Маршрут завершён' in page.locator('.today-meta').inner_text()
  assert page.locator('.today-repeat').count()==1 and page.locator('.world-today .primary').count()==1
  page.locator('.world-today .primary').click();page.wait_for_selector('#transfer-pivot-0[open]')
  go('#progress/0');assert page.locator('.product-progress progress').count()==1
  assert page.locator('.skill-group').count()==5 and page.locator('.skill-group[open]').count()==0
  assert 'процент владения' in page.locator('.product-progress').inner_text()
  score=page.evaluate('JSON.stringify([totals().xp,goal.before(),campaign.state().count,advanced.count()])')
  # Validate actual 21 table checks, some first assisted and some independent.
  for kind,n in [('pivot',16),('dax',5)]:
   for i in range(n):
    go(('#pivot/' if kind=='pivot' else '#lab/')+str(i+1));key=f'{kind}:{i}';prefix=f'transfer-{kind}-{i}'
    d=page.locator('#'+prefix);d.locator(':scope > summary').click()
    if i%2:d.locator('details.world-level > summary').click();page.wait_for_function("(x)=>transferProgress.read(x[0],x[1]).maxHint===1",arg=[kind,i])
    if i==0:
     page.locator('#'+prefix+'-input').fill(page.evaluate("([k,i])=>{let c=transferCases[k][i],r=c.table.map(x=>[...x]);r[1][r[1].length-1]+=999;return r.map(x=>x.join('\\t')).join('\\n')}",[kind,i]))
     d.locator('.btn.primary').click();assert page.locator('#'+prefix+'-feedback').evaluate("(e)=>e.classList.contains('warn')")
    text=page.evaluate("([k,i])=>transferCases[k][i].table.map(r=>r.join('\\t')).join('\\n')",[kind,i])
    page.locator('#'+prefix+'-input').fill(text);d.locator('.btn.primary').click()
    assert page.locator('#'+prefix+'-feedback').evaluate("(e)=>e.classList.contains('check')"),key
    r=page.evaluate("([k,i])=>transferProgress.read(k,i)",[kind,i]);assert r['passed'] and r['independent']==(not i%2) and r['attempts']==(2 if i==0 else 1),r
    if i==0:
     d.locator('details.world-level > summary').click();page.wait_for_function("(x)=>transferProgress.read(x[0],x[1]).maxHint===1",arg=[kind,i])
     assert page.evaluate("([k,i])=>transferProgress.read(k,i).independent",[kind,i])
  # Execute all 8 SQL optional results on real/hidden SQLite datasets.
  for i in range(8):
   go('#lab/'+str(i+6));d=page.locator('#sqlTransfer');d.locator(':scope > summary').click()
   if i%2:d.locator('.world-level > summary').click();page.wait_for_function("(i)=>transferProgress.read('sql',i).maxHint===1",arg=i)
   page.locator('#transferQuery').fill('SELECT 999 AS wrong');page.locator('#transferRun').click()
   page.wait_for_function("document.querySelector('#transferSqlResult').classList.contains('warn')")
   page.locator('#transferQuery').fill(page.evaluate('i=>sqlTransferCases[i][3]',i));page.locator('#transferRun').click()
   page.wait_for_function("document.querySelector('#transferSqlResult').classList.contains('check')")
   r=page.evaluate("i=>transferProgress.read('sql',i)",i);assert r['passed'] and r['independent']==(not i%2) and r['attempts']==2,r
  assert page.evaluate('Object.keys(mentor.read().transferPractice).length')==29
  assert page.evaluate('JSON.stringify([totals().xp,goal.before(),campaign.state().count,advanced.count()])')==score
  page.reload();assert page.evaluate('Object.values(mentor.read().transferPractice).filter(r=>r.firstSuccess).length')==29
  # Test later failed check and post-pass help do not downgrade first confirmation.
  r0=page.evaluate("transferProgress.read('sql',0)")
  page.evaluate("transferProgress.hint('sql',0,1);transferProgress.submit('sql',0,0,false)")
  r1=page.evaluate("transferProgress.read('sql',0)")
  assert r1['firstSuccess']==r0['firstSuccess'] and r1['successDay']==r0['successDay'] and r1['maxHint']==1 and r1['lastScore']==0
  # Failure is atomic, cannot claim successful confirmation without a saved record.
  old=page.evaluate("JSON.stringify(mentor.read().transferPractice)")
  page.evaluate("""()=>{window._set=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){if(k==='mentor-1:guest')throw new DOMException('quota','QuotaExceededError');return _set.call(this,k,v)}}""")
  assert page.evaluate("transferProgress.submit('sql',0,100,true)") is None
  assert page.evaluate("JSON.stringify(mentor.read().transferPractice)")==old
  page.evaluate("()=>{Storage.prototype.setItem=_set}")
  # Synthetic per-account keys; account changes from asynchronous SQL cannot cross-write.
  guest=page.evaluate('JSON.stringify(mentor.read().transferPractice)')
  page.evaluate("user='qa-user-A';transferProgress.submit('pivot',0,100,true);user='qa-user-B'")
  assert page.evaluate("Object.keys(mentor.read().transferPractice).length")==0
  assert page.evaluate("transferProgress.submit('pivot',0,100,true,'qa-user-A')") is None
  page.evaluate("user='qa-user-A'");assert page.evaluate("transferProgress.read('pivot',0).passed")
  page.evaluate("""()=>{user='qa-quota';let lo=0,hi=8*1024*1024;while(hi-lo>64){const mid=(lo+hi)>>1;try{localStorage.setItem('qa-quota-fill','x'.repeat(mid));lo=mid}catch{hi=mid}}}""")
  assert page.evaluate("transferProgress.submit('pivot',0,100,true)") is None
  assert page.evaluate("localStorage.getItem('mentor-1:qa-quota')") is None
  page.evaluate("localStorage.removeItem('qa-quota-fill')")
  assert page.evaluate("transferProgress.submit('pivot',0,100,true).passed")
  page.evaluate("user=null");assert page.evaluate("JSON.stringify(mentor.read().transferPractice)")==guest
  saved=backup();assert len(saved['mentor']['transferPractice'])==29
  # Preserve unrelated keys and private art; never write a personal image in QA.
  page.evaluate("localStorage.setItem('learning-world-art:hero:guest','qa-local-art');localStorage.setItem('qa-other','untouched')")
  old=page.evaluate("JSON.stringify(mentor.read().transferPractice)")
  malformed=json.loads(json.dumps(saved));malformed['mentor']['transferPractice']['unknown:0']={}
  before=snapshot();import_json(malformed,False);assert snapshot()==before
  # Old version-1 JSON lacks the new field; restore original 90 quest records.
  legacy=json.loads(json.dumps(saved));del legacy['mentor']['transferPractice']
  import_json(legacy);page.wait_for_function("typeof mentor!=='undefined' && typeof world!=='undefined' && typeof data!=='undefined' && Object.keys(mentor.read().transferPractice).length===0")
  assert page.evaluate("campaign.state().count+advanced.count()")==90
  assert page.evaluate("localStorage.getItem('learning-world-art:hero:guest')")=='qa-local-art'
  # Inject a mid-transaction storage failure and check every original byte unchanged.
  page.wait_for_selector('#copyFile',state='attached')
  before=snapshot()
  page.evaluate("""()=>{window._set=Storage.prototype.setItem;window._calls=0;Storage.prototype.setItem=function(k,v){if(++_calls===2)throw new DOMException('quota','QuotaExceededError');return _set.call(this,k,v)}}""")
  import_json(saved);page.wait_for_function("document.querySelector('#copyStatus').textContent.includes('Замена прервана')")
  page.evaluate("()=>{Storage.prototype.setItem=_set}");assert snapshot()==before
  import_json(saved);page.wait_for_function("typeof mentor!=='undefined' && typeof world!=='undefined' && typeof data!=='undefined' && Object.keys(mentor.read().transferPractice).length===29")
  assert page.evaluate("JSON.stringify(mentor.read().transferPractice)")==old
  assert page.evaluate("localStorage.getItem('qa-other')")=='untouched'
  assert page.evaluate("localStorage.getItem('learning-world-art:hero:guest')")=='qa-local-art'
  # Focus and map/collection remain reachable at all target widths.
  for width in [360,768,1440]:
   page.set_viewport_size({'width':width,'height':920})
   for h in ['#home/0','#progress/0','#hero/0','#pivot/1','#lab/6','#project/1','#advanced/1']:
    go(h);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,h)
    if h in ['#pivot/1','#lab/6','#project/1','#advanced/1']:
     page.locator('#switchView').click();assert page.locator('body').evaluate("e=>e.classList.contains('focused')")
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,h,'focused')
     page.locator('#switchView').click()
  assert not errors and not outside,(errors,outside)
  print('PASS Today novice/resume/complete, optional recall and timer; skill evidence; focus 360/768/1440 and keyboard; visual hook zoom; 29 actual optional checks + failures; immutable first confirmation, no XP; reload, invalid backup, old/new JSON, atomic failure, account isolation; map/wardrobe preserved; zero external requests and page errors.')
  b.close()
finally:server.terminate();server.wait()
