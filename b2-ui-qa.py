"""Actual local entry points, no real account, no external traffic/model downloads.
CHROMIUM_PATH=/tmp/chromium python b2-ui-qa.py"""
import functools,json,os,tempfile,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
 ctx=browser.new_context(viewport={'width':1366,'height':768},accept_downloads=True,reduced_motion='reduce')
 errors=[];external=[];ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else (external.append(r.request.url),r.abort()))
 p=ctx.new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:errors.append(str(e)))
 L=p.locator
 def go(route):
  p.goto(base+route)
  p.wait_for_function('document.querySelector("main").textContent.trim().length>20')
 def fit():
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 go('#lesson/0')
 for width in [1366,680,360]:
  p.set_viewport_size(dict(width=width,height=800))
  for j in range(4):
   box=L(f'#body{j}')
   if not box.is_visible():L(f'#step{j} .stepTitle').click()
   assert box.locator('.pilot30[data-step]').count()==1
   assert box.locator('.deskHelp').count()==0
   panel=box.locator('.pilot30[data-step]')
   if not panel.evaluate('d=>d.open'):panel.locator('summary').first.press('Enter')
   assert len(panel.locator('.pilot30-fallback').inner_text())>45
   for i in range(4 if j==2 else 3):
    panel.locator('select').select_option(str(i));assert len(panel.locator('p[role=status]').inner_text())>45
   fit()
  L('#guideMode').select_option('2')
  assert L('.pilot30[data-step]:visible').count()==0
  L('#guideMode').select_option('0')
  assert L('.pilot30[data-step]:visible').count()==4
 print('PASS 4 steps × 3 widths, one help control, every window-specific answer, static fallback, independent mode')
 # User workflow: mark step, persistence, download JSON, import preview/cancel bad JSON,
 # and restore an earlier generated copy. No account requests or real personal files.
 p.set_viewport_size(dict(width=1366,height=768));go('#lesson/0')
 assert L('#body0').is_visible()
 L('#body0 .mark').click();assert p.evaluate('data[0].steps[0]')
 L('#clock .run').click();p.wait_for_timeout(1200);L('#clock .run').click()
 assert p.evaluate('journal.read().log.xa0.ongoing')>=1
 go('#progress/0')
 with p.expect_download() as downloaded:L('.copyBox button').filter(has_text='Скачать JSON').click()
 backup=Path(downloaded.value.path()).read_bytes();assert json.loads(backup)['pq'][0]['steps'][0]
 p.reload();assert L('#offlinePack').count()==1
 p.evaluate('(()=>{let a=JSON.parse(localStorage.pqCourse1);a[0].steps[0]=false;localStorage.pqCourse1=JSON.stringify(a)})()')
 p.reload()
 L('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':backup})
 p.wait_for_selector('dialog.copyBox[open]');L('dialog.copyBox .primary').click();p.wait_for_load_state('load');p.wait_for_function('JSON.parse(localStorage.pqCourse1)[0].steps[0]')
 L('#copyFile').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
 p.wait_for_function('document.querySelector("#copyStatus").textContent.includes("Не удалось")')
 assert p.evaluate('JSON.parse(localStorage.pqCourse1)[0].steps[0]')
 print('PASS step persistence, sprint timer pause, actual JSON export, guest import, invalid import retains progress')
 # Explicit offline: no registration or cache before user action.
 assert p.evaluate('navigator.serviceWorker.getRegistrations().then(rs=>rs.length)')==0
 assert p.evaluate('caches.keys().then(rs=>rs.length)')==0
 L('#offlinePack button').first.click()
 p.wait_for_function('document.querySelector("#offlinePack [role=status]").textContent.includes("Офлайн-копия готова")',timeout=90000)
 entries=p.evaluate('''async()=>{const keys=await caches.keys();return (await Promise.all(keys.map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url)))).flat()}''')
 assert len(entries)>100 and all(u.startswith(base) for u in entries)
 assert not any('supabase' in u or 'private-art-db' in u or 'https:' in u or 'huggingface' in u for u in entries)
 # No arbitrary request/content added by browsing.
 p.evaluate("fetch('README.md?private-test=1').then(r=>r.text())")
 assert p.evaluate('caches.keys().then(async ks=>(await (await caches.open(ks[0])).keys()).length)')==len(entries)
 p.wait_for_function('navigator.serviceWorker.controller!==null')
 ctx.set_offline(True);p.reload();p.wait_for_function('document.querySelector("#offlinePack")')
 assert p.evaluate("""()=>fetch('index.html',{headers:{authorization:'Bearer synthetic-local-test'}}).then(()=>false,()=>true)""")
 assert p.evaluate("""()=>fetch('index.html',{method:'POST',body:'synthetic-local-test'}).then(()=>false,()=>true)""")
 assert p.evaluate("""()=>fetch('README.md?private-test=1').then(()=>false,()=>true)""")
 assert p.evaluate('JSON.parse(localStorage.pqCourse1)[0].steps[0]')
 go('#lesson/0');assert L('#body1').is_visible();fit()
 with p.expect_download() as d:L('.resources a[download]').first.click()
 assert Path(d.value.path()).read_bytes()[:2]==b'PK'
 go('#trainer/home');L('main .lwm-entry').click();L('#lwmInput').fill('Почему СУММЕСЛИ не учитывает назначение?');L('#lwmAsk').click()
 assert 'СУММЕСЛИМН' in L('#lwmResult').inner_text() and L('#lwmActivate').is_disabled()
 L('.lwm-x').click()
 # Actual Web Worker and Wasm SQL on both fixture sets, completely offline.
 ans=p.evaluate('''()=>new Promise((resolve,reject)=>{const w=new Worker('query-worker.js?v=58');let timer=setTimeout(()=>{w.terminate();reject(Error('worker timeout'))},15000);w.onmessage=e=>{clearTimeout(timer);w.terminate();resolve(e.data)};w.onerror=e=>{clearTimeout(timer);reject(Error(e.message))};w.postMessage({i:0,query:sqlCases[0][4]})})''')
 assert 'issue' not in ans and ans.get('result',{}).get('values'),ans
 print('PASS offline reload, persisted guest state, real XLSX download, static mentor, SQL worker, public-only cache',len(entries))
 ctx.set_offline(False);go('#progress/0')
 # Cache eviction then explicit repair and removal without touching progress.
 p.evaluate('caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k))))')
 p.reload();p.wait_for_function('document.querySelector("#offlinePack [role=status]").textContent.includes("ещё не подготовлена")')
 L('#offlinePack button').first.click();p.wait_for_function('document.querySelector("#offlinePack [role=status]").textContent.includes("Офлайн-копия готова")',timeout=90000)
 L('#offlinePack button').nth(1).click();p.wait_for_function('document.querySelector("#offlinePack [role=status]").textContent.includes("удалена")')
 assert p.evaluate('caches.keys().then(ks=>ks.length)')==0 and p.evaluate('JSON.parse(localStorage.pqCourse1)[0].steps[0]')
 print('PASS evicted cache repair and explicit removal preserve guest progress')
 assert not errors and not external,(errors,external)
 browser.close()
srv.shutdown()
