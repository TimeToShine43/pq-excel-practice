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
  p.wait_for_selector('#todayTitle')
  assert not L('.event32').count()
  ev('mentor.today=()=>22000;mini24State.save(mini24State.items()[0],"guest",true);render()')
  assert not L('.event32').count()
  ev('mentor.today=()=>22001;render()')
  assert L('.today-repeat').count()==1
  path=L('.event32 a').get_attribute('href')
  assert path.endswith('m-composite-02')
  before=ev('JSON.stringify(mentor.read())')
  L('.event32 button').click()
  ev('render()')
  assert not L('.event32').count() and before==ev('JSON.stringify(mentor.read())')
  L('.mini-switch button').first.tap()
  assert L('.world-today .primary').get_attribute('href')==path
  go('#hero/0')
  L('.jump32').press('Enter')
  assert L('#teamHead32:focus').count()==1
  assert not L('.team32').count()
  ev('world.chooseCompanion(0)')
  assert not L('.team32').count()
  ev("""()=>{for(const [k,l] of [['pqCourse1',pqLessons],['xlCourse1',xlLessons]]){
   const rows=clean([],l);rows.forEach(x=>x.quiz=true);localStorage.setItem(k,JSON.stringify(rows))}}""")
  p.reload()
  p.wait_for_selector('.world-companion')
  score='JSON.stringify([campaign.state().count,credits(),totals().xp,goal.before()])'
  baseline=ev(score)
  state='mentor.read().team32'
  def choose(i):
   L('.world-companion button[aria-pressed]').nth(i).click()
   assert L('.team32').get_attribute('data-role')==str(i)
  for i,answers in enumerate([[4+5,3,3],[1,6+6,6+6+4],[4,5+7,5+7+6],[2,1,3],[4-9,3,8+4+6-3-9-6-2]]):
   choose(i)
   L('.jump32').press('Enter')
   assert L('.team32:focus').count()==1
   for j,x in enumerate(answers):
    field=L('.team32 input')
    field.fill('99');field.press('Enter')
    assert field.input_value()=='99' and ev(state)['done'][i]==j
    field.fill(str(x))
    if i==0 and j==0:
     ev('window.old32=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
     field.press('Enter')
     assert 'Не удалось' in L('.team32 [role=status]').inner_text()
     ev('Storage.prototype.setItem=window.old32;void 0')
     L('.mute32').click()
     assert not L('.speech32').first.is_visible() and field.input_value()==str(x)
     L('.mute32').click()
     for w in [360,768,1440]:
      p.set_viewport_size(dict(width=w,height=820));fits()
     p.set_viewport_size(dict(width=360,height=820))
    field.press('Enter')
    assert ev(state)['done'][i]==j+1
    assert 'Верно' in L('.team32 [role=status]').inner_text()
    if not j:assert L('.team32 details').is_visible()
   L('.equip32').click()
   assert L('.pin32').is_visible() and ev(state)['pin']==i
  assert ev(score)==baseline
  p.reload()
  assert L('.pin32').is_visible() and ev(state)['done']==[3]*5
  L('.equip32').click()
  assert ev(state)['pin']==-1
  ev("user='separate'")
  assert ev(state)['done']==[0]*5
  ev("user=null")
  go('#progress/0')
  with p.expect_download() as dl:L('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   L('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():L('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['team32']
  restore(old)
  assert ev(state)['done']==[0]*5
  restore(saved)
  assert ev(state)['done']==[3]*5 and ev(score)==baseline
  assert not errors and not external,(errors,external)
  print('PASS 15 missions, incorrect answers, 5 pins, mute, quota, unlocks, scheduled event, skip, profiles, old/new JSON, unchanged XP')
  b.close()
finally:
 server.terminate();server.wait()
