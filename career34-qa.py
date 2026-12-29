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
  panel=L('.career34')
  state='mentor.read().career34'
  wallet='JSON.stringify([campaign.state().count,credits(),totals().xp,goal.before(),purchases])'
  base=ev(wallet)
  def enter():
   panel.locator('summary').press('Enter')
   assert panel.evaluate('e=>e.open')
  def answer(n):
   if panel.locator('select').count():panel.locator('select').select_option(str(n))
   else:panel.locator('input').fill(str(n))
   panel.locator('button').click()
  def checksize():
   for theme in ['light','dark']:
    ev('t=>document.documentElement.dataset.theme=t',theme)
    for w in [360,768,1440]:
     p.set_viewport_size(dict(width=w,height=820));fits()
     assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  enter()
  assert ev(state)==0
  ev('window.orig34=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
  answer(17)
  assert ev(state)==0 and 'Не удалось' in panel.inner_text()
  ev('Storage.prototype.setItem=window.orig34;void 0')
  for i,(wrong,right) in enumerate([(24,17),(27,21),(1,3)]):
   checksize()
   answer(wrong)
   assert ev(state)==i and panel.locator('.feedback34').inner_text()
   answer(right)
   assert ev(state)==i+1 and ev(wallet)==base
   if i==1:assert 'Помощник аналитика' in panel.inner_text()
  p.reload();enter()
  assert ev(state)==3
  panel.locator('a').click()
  p.wait_for_url('**/#trainer/folder26/1')
  p.wait_for_selector('.folder26')
  ev('()=>{let v=mentor.read();v.folder26=3;mentor.write(v)}')
  go('#hero/0');enter();checksize()
  answer(0);assert ev(state)==3
  answer(1);assert ev(state)==4 and 'Аналитик по остаткам' in panel.inner_text()
  panel.locator('a').click()
  p.get_by_role('heading',name='Пополнение пяти складов').first.wait_for()
  ev('()=>{let v=mentor.read();v.finalStep=5;mentor.write(v)}')
  go('#hero/0');enter();checksize()
  nums=panel.locator('td:last-child').all_text_contents()
  diff=int(nums[1])-int(nums[0])
  answer(diff+1);assert ev(state)==4
  answer(diff);assert ev(state)==5 and 'Ведущий аналитик' in panel.inner_text()
  panel.locator('a').click()
  p.wait_for_selector('#report28')
  ev("user='separate'")
  assert ev(state)==0
  ev("user=null")
  go('#progress/0')
  with p.expect_download() as dl:L('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   L('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():L('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['career34']
  restore(old)
  assert ev(state)==0
  restore(saved)
  assert ev(state)==5
  assert not errors and not external,(errors,external)
  print('PASS 5 assignments, ranks, wrong answers, project links, quota, guest, JSON, 3 sizes and 2 themes')
  b.close()
finally:
 server.terminate();server.wait()
