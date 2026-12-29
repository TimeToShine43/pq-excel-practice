"""Private scene UI regression. Synthetic guest; no remote requests.
Optional paths ART_V1/ART_V2 to actual private packs outside the checkout.
"""
import base64, io, json, os, threading, functools, tempfile
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
out=Path(os.environ.get('OFFICE35B_SCREENSHOTS',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
def image(size,color):
 stream=io.BytesIO();Image.new('RGB',size,color).save(stream,'PNG')
 return 'data:image/png;base64,'+base64.b64encode(stream.getvalue()).decode()
art=image((64,64),'#39746a')
pose_work=image((160,90),'#375561')
pose_think=image((160,90),'#756b51')
v1={'schema':'learning-world-art-pack','version':1,'assets':{**{'outfit-'+str(i):art for i in range(6)},**{'companion-'+str(i):art for i in range(5)}}}
v2={'schema':'learning-world-art-pack','version':2,'poses':{'office-work-0':pose_work,'office-think-0':pose_think}}
def upload(val):
 return val if isinstance(val,str) else {'name':'test.json','mimeType':'application/json','buffer':json.dumps(val).encode()}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
 p=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
 errors=[];external=[];p.on('pageerror',lambda e: errors.append(str(e)))
 def route(r):
  if r.request.url.startswith(url):r.continue_()
  else:external.append(r.request.url);r.abort()
 p.route('**/*',route)
 def go():
  p.goto(url+'#hero/0');p.wait_for_selector('.office33')
  assert not errors,errors
 def scene():return p.locator('.room33 [data-office-scene]').get_attribute('data-office-scene')
 def state():return p.evaluate("JSON.stringify([campaign.state().count,advanced.count(),credits(),totals().xp,mentor.read()])")
 def open_art(pack):
  p.locator('#worldArtPackInput').set_input_files(upload(pack))
  p.wait_for_function("document.querySelector('#worldArtStatus')?.textContent.includes('установлено')")
 def pose(name):
  p.locator('button[data-office-pose="'+name+'"]').press('Enter')
  assert scene()=='office-'+name+'-0',scene()
  assert p.locator('button[data-office-pose="'+name+'"]').get_attribute('aria-pressed')=='true'
 def screenshot(name):
  p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
  p.screenshot(path=str(out/name),full_page=False)
 go()
 assert scene()=='neutral' and p.locator('.worker33').count()==0
 p.set_viewport_size(dict(width=1920,height=1080));p.evaluate("document.documentElement.dataset.theme='dark'");screenshot('office35b-intern-guest.png')
 base=state()
 open_art(os.getenv('ART_V1') or v1)
 assert scene()=='neutral' and p.locator('.cabinet35-hero-card').count()==1
 assert state()==base
 open_art(os.getenv('ART_V2') or v2)
 assert state()==base and p.locator('.worker33').count()==0
 assert scene() in ['office-work-0','office-think-0']
 for theme in ['dark','light']:
  p.evaluate('t=>document.documentElement.dataset.theme=t',theme)
  for w,h in [(1366,768),(1920,1080),(680,768),(360,800)]:
   p.set_viewport_size(dict(width=w,height=h))
   for name in ['work','think']:
    pose(name)
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(theme,w,name)
    assert p.locator('.room33>svg').evaluate('e=>e.getBoundingClientRect().width>0')
    assert state()==base
    if w==1920 and theme=='dark':screenshot('office35b-intern-'+name+'.png')
    if w==1366 and theme=='dark':screenshot('office35b-intern-'+name+'-1366.png')
 print('PASS 16 pose × theme × width cases; keyboard; unchanged XP/mentor')
 # A locked item's preview remains selected while switching pose.
 p.locator('.office33 summary').press('Enter')
 p.locator('.option33 button[data-item]').first.click()
 assert p.locator('.note33').inner_text().startswith('Примерка')
 before=p.locator('.option33 button[aria-pressed=true]').first.get_attribute('data-item')
 pose('work');pose('think')
 assert p.locator('.office33 details').evaluate('e=>e.open') and p.locator('.option33 button[aria-pressed=true]').first.get_attribute('data-item')==before
 p.locator('.office33').get_by_text('Отменить',exact=True).click()
 assert state()==base
 print('PASS pose switch preserves decoration preview and Cancel')
 # Unlock another outfit in synthetic test data; never display the default outfit's pose in it.
 p.evaluate("""()=>{let done=l=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));
 localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));
 localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));
 localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));
 localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]))}""")
 p.reload();p.evaluate('world.wearPreset(1)')
 assert scene()=='neutral' and p.locator('.cabinet35-hero-card').count()==1
 assert not p.locator('button[data-office-pose="work"]:not([disabled])').count()
 p.evaluate('world.wearPreset(0)');pose('work')
 p.evaluate('world.chooseCompanion(0)')
 assert p.locator('.partner33 img').count()==1 and p.locator('.worker33').count()==0
 # Legacy v1 re-import must not delete scene data.
 old=p.evaluate("localStorage.getItem('learning-world-art:office-work-0:guest')")
 open_art(os.getenv('ART_V1') or v1);assert old==p.evaluate("localStorage.getItem('learning-world-art:office-work-0:guest')")
 pose('think')
 # Explicit removal is cosmetic and affects only the selected key.
 before=state()
 p.locator('.pose33-remove').click()
 assert p.evaluate("localStorage.getItem('learning-world-art:office-think-0:guest')===null")
 assert old==p.evaluate("localStorage.getItem('learning-world-art:office-work-0:guest')") and state()==before
 assert scene() in ['neutral','office-work-0']
 open_art(os.getenv('ART_V2') or v2)
 pose('think')
 p.goto(url+'#progress/0')
 with p.expect_download() as dl:p.locator('button[onclick="portable.download()"]').click()
 backup=Path(dl.value.path()).read_text()
 assert 'office-work-0' not in backup and 'office-think-0' not in backup and 'data:image' not in backup
 p.evaluate("user='separate';history.replaceState(null,'','#hero/0');navigate()")
 assert scene()=='neutral' and p.locator('.worker33').count()==0
 assert not errors and not external,(errors,external)
 print('PASS outfit-aware fallback, companion, v1 preserves poses, backup privacy, UID isolation and zero external requests')
 b.close()
server.shutdown()
