"""Isolated browser tests. Requires Playwright and Chromium. Synthetic profiles only."""
import copy,json,os,pathlib,socket,subprocess,sys,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0))
 port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.5)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
  ctx=b.new_context(has_touch=True,reduced_motion='reduce',viewport={'width':360,'height':800})
  p=ctx.new_page()
  errors=[];external=[]
  p.set_default_timeout(6000)
  p.on('pageerror',lambda e: errors.append(str(e)))
  def route(r):
   if r.request.url.startswith(url):r.continue_()
   else:external.append(r.request.url);r.abort()
  p.route('**/*',route)
  ev=p.evaluate
  def go(path):
   ev('h=>{history.replaceState(null,"",h);return navigate()}',path)
   assert not errors,errors
  def fits():
   assert ev('document.documentElement.scrollWidth<=innerWidth'),p.url
  p.goto(url+'#home/0')
  p.wait_for_selector('#todayTitle')
  assert p.locator('.world-district').count()==8
  assert p.locator('.world-district>.stamp29').count()==0
  ev("data[0].started=true;data[0].steps.fill(true);data[0].done=true")
  go('#home/0')
  assert not p.locator('.world-district>.stamp29').count()
  ev("data[0].verified=true")
  go('#home/0')
  assert p.locator('.world-district.lit29').count()==1
  assert p.locator('.world-district.gold29').count()==0
  p.locator('.reward29').tap()
  p.wait_for_selector('#album29[open]')
  assert p.locator('.card29').count()==8 and p.locator('[data-pin]').count()==1
  assert p.locator('.world-preset').count()==6 and p.locator('.world-companion').count()==5
  def sizes():
   for w in [360,390,540,760,768,980,1024,1199,1200,1280,1440]:
    p.set_viewport_size(dict(width=w,height=820));fits()
    assert ev("""()=>{const rect=n=>n.getBoundingClientRect()
      const labels=[...document.querySelectorAll('.world-district-label')].map(rect)
      if(!labels.length)return true
      const map=rect(document.querySelector('.world-map'))
      if(!labels.every(x=>x.left>=map.left&&x.right<=map.right))return false
      return [...document.querySelectorAll('.world-district>.stamp29')].map(rect).every(a=>labels.every(b=>a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right))}"""),w
   p.set_viewport_size(dict(width=360,height=820))
  sizes()
  before='JSON.stringify([campaign.state().count,advanced.count(),totals().xp,mentor.read().world.outfit,mentor.read().world.preset,mentor.read().world.companion])'
  base=ev(before)
  pin='mentor.read().world.pin29'
  ev('window.orig29=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
  p.locator('[data-pin="0"]').tap()
  assert ev(pin)==-1 and 'Не удалось' in p.locator('#album29 [role=status]').inner_text()
  ev('Storage.prototype.setItem=window.orig29;void 0')
  p.locator('[data-pin="0"]').press('Enter')
  assert ev(pin)==0 and ev(before)==base
  go('#home/0')
  assert 'Первая поставка' in p.locator('.pin29').inner_text()
  ev("user='separate'")
  assert ev(pin)==-1
  ev("user=null")
  ev('''() => {let done=(l)=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]));let v=mentor.read();v.advanced=v.advanced.map(()=>[1,1,0,100,mentor.today()]);v.finalStep=5;mentor.write(v)}''')
  p.reload();p.wait_for_selector('.world-district')
  assert ev(pin)==0
  assert p.locator('.world-district.gold29').count()==8
  sizes()
  assert ev("""[...document.querySelectorAll('.world-district')].every(x=>x.querySelector('.stamp29').getBoundingClientRect().bottom<=x.querySelector('.world-district-label').getBoundingClientRect().top)""")
  p.locator('[data-district="6"]').tap()
  assert 'Все квесты' in p.locator('.reward29').inner_text()
  p.locator('.reward29').tap();p.wait_for_selector('#album29[open]')
  assert p.locator('.card29.gold29').count()==8
  sizes()
  base=ev(before)
  p.locator('[data-pin="6"]').tap()
  assert ev(pin)==6 and p.locator('[data-pin][aria-pressed=true]').count()==1
  p.locator('[data-pin="6"]').tap()
  assert ev(pin)==-1
  p.locator('[data-pin="3"]').tap()
  assert ev(pin)==3 and ev(before)==base
  assert ev('world.normalize({outfit:[0,0,0,0],companion:-1}).pin29')==-1
  assert ev('()=>{try{world.normalize({...mentor.read().world,pin29:8});return false}catch{return true}}')
  go('#progress/0')
  with p.expect_download() as dl:p.locator('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   p.locator('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():p.locator('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['world']['pin29']
  restore(old)
  assert ev(pin)==-1
  restore(saved)
  assert ev(pin)==3
  go('#hero/0')
  assert not p.locator('#album29[open]').count()
  assert not errors and not external,(errors,external)
  print('PASS 8 district rewards, verification gates, map, album, pin, XP and wardrobe, profile, JSON old/new, write errors, widths')
  b.close()
finally:
 server.terminate();server.wait()
