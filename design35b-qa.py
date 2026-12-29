"""Actual site design checks; isolated local browser, optional private art never saved in repo."""
import os, threading, functools, tempfile
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
out=Path(os.environ.get('DESIGN35B_SCREENSHOTS',tempfile.mkdtemp()))
out.mkdir(exist_ok=True,parents=True)
routes={'route':'#home/0','practice':'#trainer/home','progress':'#progress/0','office':'#hero/0'}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
 p=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
 errors=[];external=[];p.on('pageerror',lambda e: errors.append(str(e)))
 def route(r):
  if r.request.url.startswith(url):r.continue_()
  else:external.append(r.request.url);r.abort()
 p.route('**/*',route)
 def go(h):
  p.goto(url+h);p.wait_for_function('document.querySelector("main").textContent.trim().length>20')
  assert not errors,errors
 def fits():
  return p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 def theme(t):
  p.evaluate('t=>document.documentElement.dataset.theme=t',t)
 def state():
  return p.evaluate("JSON.stringify([campaign.state().count,advanced.count(),credits(),totals().xp,mentor.read()])")
 for theme_name in ['dark','light']:
  for name,h in routes.items():
   go(h);theme(theme_name);before=state()
   for w,hgt in [(1366,768),(1920,1080),(680,768),(360,800)]:
    p.set_viewport_size(dict(width=w,height=hgt))
    assert fits(),(name,theme_name,w,p.evaluate('document.documentElement.scrollWidth'))
    assert p.locator('main h1').count()>=1
    if name=='practice':
     assert p.locator('.world-practice-modes > article,.world-practice-modes > section').count()==3
     for path in ['#trainer/run','#trainer/office','#trainer/repeat','#trainer/final','#trainer/lab23','#trainer/folder26','#trainer/model27','#trainer/mini24/reconcile']:
      assert p.locator('main a[href^="'+path+'"]').count()>=1,path
    elif name=='route':
     assert p.locator('.world-district-art').count()==8
     if w>=1366:assert p.locator('.world-map').bounding_box()['y']<hgt
    elif name=='progress':
     assert p.locator('.product-progress progress').count()==1
     assert p.locator('.skill-group').count()==5
    else:
     assert p.locator('.office33').count()==1
     assert p.locator('.world-preset').count()==6 and p.locator('.world-companion').count()==5
     assert p.locator('.room33>svg').count()==1
    if w==1366:
     p.screenshot(path=str(out/f'LW35b-{name}-{theme_name}-1366.png'),full_page=False)
     if name in ['route','practice','progress']:
      p.screenshot(path=str(out/f'LW35b-{name}-{theme_name}-full.png'),full_page=True)
   assert state()==before,(name,'UI altered progress')
 print('PASS 32 actual page/theme/width cases and real entry points, no state writes')
 go('#trainer/home')
 p.locator('main a[href="#trainer/run"]').first.focus()
 p.keyboard.press('Enter');p.wait_for_selector('#workArea')
 go('#hero/0')
 p.locator('.office33 summary').press('Enter')
 assert p.locator('.office33 details').evaluate('e=>e.open')
 p.locator('.option33 button[data-item]').first.click()
 assert p.locator('.note33').inner_text().startswith('Примерка')
 p.locator('.office33').get_by_text('Отменить',exact=True).click()
 print('PASS keyboard navigation to actual training and decoration preview/cancel')
 # The pilot still scrolls to the action below the existing sticky toolbar.
 for r in ['#lesson/1','#excel/lesson/2']:
  go(r)
  for w in [1366,680]:
   p.set_viewport_size(dict(width=w,height=768))
   j=p.locator('.jump35:visible');j.press('Enter')
   assert p.locator('.ui35-diagram').is_visible() and fits()
   offset=p.evaluate("""()=>{let panel=document.querySelector('.ui35'),clock=[...document.querySelectorAll('#clock,.coach-bar')].filter(e=>e.getClientRects().length&&['sticky','fixed'].includes(getComputedStyle(e).position));return panel.getBoundingClientRect().top-Math.max(0,...clock.map(e=>e.getBoundingClientRect().bottom))}""")
   assert offset>=-1,offset
 print('PASS pilot shortcut and sticky toolbar')
 # Optional private pack in a fresh throwaway isolated profile, local file only.
 private=os.getenv('DESIGN35B_PRIVATE_ART')
 if private:
  go('#hero/0')
  p.locator('#worldArtPackInput').set_input_files(private)
  p.wait_for_function("document.querySelector('#worldArtStatus')?.textContent.includes('установлено')")
  p.evaluate("""()=>{let done=l=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));
   localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));
   localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));
   localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));
   localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]))}""")
  p.reload();p.evaluate('world.chooseCompanion(0)')
  p.wait_for_selector('.partner33 img')
  assert p.locator('.worker33').count()==0
  assert p.locator('.cabinet35-hero-card img.world-hero-art').evaluate('async e=>{await e.decode();return e.naturalWidth>0}')
  assert p.locator('.partner33 img').evaluate('async e=>{await e.decode();return e.naturalWidth>0}')
  p.set_viewport_size(dict(width=1366,height=768));theme('dark');p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
  p.screenshot(path=str(out/'LW35b-office-private-art.png'),full_page=False)
  print('PASS private pack in isolated profile; no external requests')
 assert not errors and not external,(errors,external)
 b.close()
server.shutdown()
