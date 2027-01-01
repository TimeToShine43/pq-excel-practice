"""Destructive test only in an isolated disposable local source copy."""
import os,tempfile,shutil,threading,functools,re
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as td:
 dest=Path(td)/'pq-excel-practice';shutil.copytree(ROOT,dest,ignore=shutil.ignore_patterns('.git','__pycache__'))
 class Quiet(SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
 srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=td));threading.Thread(target=srv.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{srv.server_port}/pq-excel-practice/'
 orig=(dest/'offline-worker.js').read_text()
 def update(version,newfile):
  (dest/'offline-worker.js').write_text(re.sub(r"const VERSION='[^']+';",f"const VERSION='{version}';",orig).replace('"index.html",',f'"index.html",\n  "{newfile}",'))
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
  ctx=b.new_context();ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=ctx.new_page();p.goto(base+'#progress/0');p.locator('#offlinePack button').first.click();p.wait_for_function('document.querySelector("#offlinePack [role=status]").textContent.includes("Офлайн-копия готова")',timeout=90000)
  old=p.evaluate('caches.keys()');assert len(old)==1
  p.wait_for_timeout(1200)
  update('failed-release','file-does-not-exist.js');p.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>null)')
  for i in range(120):
   ready=p.evaluate('navigator.serviceWorker.getRegistration().then(r=>!!r.active&&!r.installing&&!r.waiting)')
   if ready and p.evaluate('caches.keys()')==old:break
   p.wait_for_timeout(250)
  else:raise AssertionError('failed install left wrong cache')
  ctx.set_offline(True);p.reload();assert p.locator('#offlinePack').count()==1;print('PASS failed update leaves previous complete offline snapshot')
  ctx.set_offline(False)
  (dest/'release-marker.js').write_text('const versionMarker=38;')
  p.wait_for_timeout(1200)
  update('valid-release','release-marker.js')
  p.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>null)')
  for i in range(120):
   ks=p.evaluate('caches.keys()')
   if len(ks)==1 and ks[0].endswith(':valid-release'):break
   p.wait_for_timeout(250)
  else:raise AssertionError(('old cleanup did not finish',ks))
  for i in range(120):
   if p.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.active?.state==="activated"&&!r.installing&&!r.waiting&&navigator.serviceWorker.controller?.state==="activated")'):break
   p.wait_for_timeout(250)
  else:raise AssertionError('new worker not activated')
  p.wait_for_timeout(1200)
  assert p.evaluate('caches.keys()')==ks
  ctx.set_offline(True);p.reload();p.wait_for_selector('#offlinePack')
  assert p.evaluate("fetch('release-marker.js').then(r=>r.text())")=='const versionMarker=38;'
  print('PASS valid snapshot update keeps only new version and serves it offline')
  b.close()
 srv.shutdown()
