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
  L=p.locator
  go('#hero/0')
  sel='.office33'
  panel=L(sel)
  state='mentor.read().office33'
  wallet='JSON.stringify([campaign.state().count,credits(),totals().xp,goal.before(),purchases])'
  assert ev(state)==[-1]*3
  def openroom():
   panel.locator('summary').press('Enter')
   assert panel.locator('details').evaluate('e=>e.open')
  openroom()
  def choose(label):
   panel.locator('.option33 button').filter(has_text=label).first.click()
  save=panel.locator('.primary')
  base=ev(wallet)
  choose('Мятная кружка')
  assert save.is_disabled()
  ev('office33.save()')
  assert ev(state)==[-1]*3
  panel.get_by_text('Отменить',exact=True).click()
  assert ev(wallet)==base
  for w in [360,768,1440]:
   p.set_viewport_size(dict(width=w,height=820))
   fits()
   assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  ev("""()=>{data[0].verified=true;save();render()}""")
  assert ev('credits()')==30
  openroom()
  panel.locator('.option33').filter(has_text='Мятная кружка').first.locator('.buy33').click()
  p.wait_for_selector('.market')
  assert 'Мятная кружка' in L('.portrait').first.inner_text()
  assert ev('credits()')==30
  L('button[onclick="purchase()"]').click()
  assert ev('credits()')==20
  assert ev('claim(0)')=='owned' and ev('credits()')==20
  go('#hero/0')
  openroom()
  choose('Мятная кружка')
  assert save.is_enabled()
  ev('window.orig33=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
  save.click()
  assert 'Не удалось' in L('.note33').inner_text() and ev(state)==[-1]*3
  ev('Storage.prototype.setItem=window.orig33;void 0')
  save.click()
  assert ev(state)==[8,-1,-1]
  p.reload()
  assert 'Мятная кружка' in L('.room33>svg').get_attribute('aria-label')
  ev("""()=>{let done=l=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}))
   localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)))
   localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))))
   localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))))
   localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]))}""")
  p.reload()
  ev('world.chooseCompanion(0)')
  assert L('.partner33').count()==1
  assert '8/8' in L('.rack33').inner_text()
  base=ev(wallet)
  openroom()
  for zone,name in enumerate(['Второй монитор','Диплом','Макет модели']):
   L('.tabs33 button').nth(zone).click()
   choose(name)
  save.click()
  assert ev(state)==[3,7,5] and ev(wallet)==base
  assert 'Заверши район' not in panel.inner_text()
  assert panel.locator('.grid33').last.locator('.option33').count()==3
  for theme in ['light','dark']:
   ev('t=>document.documentElement.dataset.theme=t',theme)
   for w in [360,768,1440]:
    p.set_viewport_size(dict(width=w,height=820));fits()
  L('.room33').screenshot(path='/tmp/office33.png')
  panel.get_by_text('Убрать предмет').click()
  save.click()
  assert ev(state)==[3,7,-1] and ev(wallet)==base
  ev("user='separate'")
  assert ev(state)==[-1]*3
  ev("user=null")
  go('#progress/0')
  with p.expect_download() as dl:L('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   L('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():L('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['office33']
  restore(old)
  assert ev(state)==[-1]*3
  restore(saved)
  assert ev(state)==[3,7,-1] and ev(wallet)==base
  ev('localStorage.setItem(ledgerKey(),JSON.stringify([0,1,2,3,4,5,6,7]))')
  p.reload()
  go('#hero/0')
  openroom()
  assert L('.initial33').inner_text().strip()
  base=ev(wallet)
  seen=[]
  for zone in range(3):
   L('.tabs33 button').nth(zone).click()
   options=panel.locator('.grid33').first.locator('button[data-item]')
   for btn in options.all():
    n=int(btn.get_attribute('data-item'))
    seen.append(n)
    btn.click()
    assert btn.get_attribute('aria-pressed')=='true'
    if ev(state)[zone]!=n:save.click()
    assert ev(state)[zone]==n and ev(wallet)==base
  assert sorted(seen)==list(range(16))
  assert not errors and not external,(errors,external)
  print('PASS preview, cancel, purchase, existing rewards, 3 slots, guest isolation, quota, old/new JSON, 3 sizes and 2 themes')
  b.close()
finally:
 server.terminate();server.wait()
