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
  tasks=ev('mini24Data.items')
  assert len(tasks)==8
  before=ev('JSON.stringify([campaign.state().count,advanced.count(),totals().xp,goal.before(),mentor.read().transferPractice,mentor.read().lab23,mentor.read().recall,mentor.read().cards])')
  def short():
   p.locator('.mini-switch button').first.tap()
   return p.locator('.world-today .primary').get_attribute('href')
  prefix='#trainer/mini24/'
  assert short()==prefix+tasks[0]['id']
  assert 'знакомство' in p.locator('.today-main').inner_text()
  p.locator('.mini-switch button').last.press('Enter')
  assert p.locator('.world-today .primary').get_attribute('href')=='#lesson/0'
  for w in (360,768,1440):
   p.set_viewport_size(dict(width=w,height=820))
   for path in ('#home/0','#trainer/repeat','#progress/0'):
    go(path);fits()
   for i,x in enumerate(tasks):
    ev("i=>{user='layout'+i}",i)
    ev("mentor.today=()=>21000")
    if i%2:
     ev('i=>mini24State.save(mini24Data.items[i-1],user,true)',i)
     ev('mentor.today=()=>21001')
    go(prefix+x['id']);fits()
    assert p.locator('#miniForm').count()==1
    assert x['explanation'] not in p.locator('main').inner_text()
    ev('localStorage.removeItem("mentor-1:"+user);user=null')
  print('3 widths, 8 cards, home, practice and progress OK')
  p.set_viewport_size(dict(width=360,height=800))
  ev('mentor.today=()=>21000')
  go(prefix+tasks[0]['id'])
  p.locator('#miniForm .primary').tap()
  assert not ev('mentor.read().mini24')
  p.locator('a:text("Пропустить")').tap();p.wait_for_selector('.mini-list')
  assert not ev('mentor.read().mini24')
  go(prefix+tasks[0]['id'])
  ev("window.setOrig=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('quota')};void 0")
  p.locator('input[name=answer]').fill('13')
  p.locator('#miniForm .primary').tap()
  assert 'Не удалось' in p.locator('#miniResult').inner_text() and not ev('mentor.read().mini24')
  ev('Storage.prototype.setItem=window.setOrig;void 0')
  p.locator('#miniHelp').tap();p.reload();p.wait_for_selector('#miniForm')
  assert p.locator('#miniHint').inner_text()==tasks[0]['hint']
  ev('mentor.today=()=>21000')
  for i,t in enumerate(tasks):
   s=t['submission']
   for correct in (False,True):
    ev("o=>{user=o?null:'wrong'}",correct)
    ev('d=>{mentor.today=()=>d}',21000+i%2)
    go(prefix+t['id'])
    if s['type']=='number':
     p.locator('[name=answer]').fill(str(s['expected'] if correct else 99).replace('-','−')+',0')
    else:
     option=next(o for o in s['options'] if (o['id']==s['correctId'])==correct)
     p.locator('[value="'+option['id']+'"]').tap()
    p.locator('#miniForm .primary').press('Enter')
    assert t['explanation'] in p.locator('#miniResult').inner_text(),p.locator('#miniResult').inner_text()
    fits()
    r=ev('id=>mentor.read().mini24[id]',t['id'])
    assert r['first']['ok']==correct and r['attempts']==1 and r['first']['help']==(i==0 and correct)
    assert r['due']==21000+i%2+(3 if correct and i%2 and i!=1 else 1)
    assert ev('i=>mini24State.save(mini24Data.items[i],mini24State.owner(),true)',i) is None
  assert ev('JSON.stringify([campaign.state().count,advanced.count(),totals().xp,goal.before(),mentor.read().transferPractice,mentor.read().lab23,mentor.read().recall,mentor.read().cards])')==before
  print('8 correct + 8 wrong, help, skip, reload, failed writes, no XP or course changes OK')
  assert ev("['',' ',null,'1x','1e1','0.1.1'].every(v=>mini24.grade(mini24Data.items[0],v)===null)")
  assert ev("mini24.grade(mini24Data.items[5],'-8.0')")
  ev('mentor.today=()=>21002')
  assert ev('mini24.pick(null).path')==prefix+tasks[0]['id']
  ev('mini24State.save(mini24Data.items[0],"guest",true)')
  assert ev('mentor.read().mini24["m-composite-01"].success.help')
  ev('mentor.today=()=>21004')
  assert ev('mini24State.save(mini24Data.items[2],"guest",true).due')==21011
  ev("user='retry';mentor.today=()=>21000;mini24State.save(mini24Data.items[0],user,false);mentor.today=()=>21001")
  assert ev("mini24.pick(null).path")==prefix+tasks[1]['id']
  ev("user='fresh'")
  assert not ev('mentor.read().mini24')
  assert ev('mini24State.save(mini24Data.items[0],"retry",true)') is None
  ev("user=null")
  go('#progress/0')
  assert 'спустя 3 дн.' in p.locator('.mini24').text_content()
  with p.expect_download() as dl:p.locator('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  assert len(saved['mentor']['mini24'])==8 and 'wrong' not in json.dumps(saved['mentor']['mini24'])
  def restore(v):
   p.locator('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():p.locator('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['mini24']
  restore(old)
  assert not ev('mentor.read().mini24')
  restore(saved)
  assert ev('mentor.read().mini24')==saved['mentor']['mini24']
  print('1/3/7, first success, isolation, JSON old/new OK')
  ev("user='cases';data[2].errors=1")
  assert ev('mini24.pick(null).path')==prefix+tasks[2]['id']
  ev("data[2].errors=0;data[4].verified=true")
  assert ev('mini24.pick(null).path')==prefix+tasks[4]['id']
  ev("let m24=mentor.read();m24.cards[4]=[1,mentor.today()-1,0];mentor.write(m24)")
  go('#home/0')
  assert short()=='#review/4'
  ev("let m24=mentor.read();m24.advanced[0]=[1,1,0,100,mentor.today()-5];mentor.write(m24)")
  go('#home/0')
  assert short()=='#recall/1'
  ev("user='manual';data[4].verified=false;data[2].hinted=true")
  assert 'подсказка' in ev('mini24.pick(null).reason')
  ev('data[2].hinted=false')
  go(prefix+tasks[0]['id'])
  p.locator('[name=answer]').fill('2')
  p.locator('#miniSign').tap()
  assert p.locator('[name=answer]').input_value()=='-2'
  ev("user='switched'")
  p.locator('#miniForm .primary').tap()
  assert not ev('mentor.read().mini24')
  ev("user=null")
  p.route('**/mini24-data.js*',lambda route:route.abort())
  p.reload()
  p.wait_for_selector('.mini24')
  assert 'недоступна' in p.locator('.mini24').inner_text()
  assert ev('mentor.read().mini24')==saved['mentor']['mini24']
  assert not errors and not external,(errors,external)
  print('Evidence, normal and advanced priority, no remote access or JS errors OK')
  b.close()
finally:
 server.terminate();server.wait()
