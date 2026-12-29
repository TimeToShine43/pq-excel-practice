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
  import fitz
  cases=[
   ('#lesson/1',['Назначение','p-102','P-101'],['ПДМ','Цех 07','AB-007']),
   ('#excel/lesson/2',['p-103','P-106','7'],['p-009','P-004','12345678'])]
  state='JSON.stringify([data,mentor.read(),credits(),totals().xp,campaign.state().count])'
  def clear_of_timer(box):
   # Measure actual painted positions, not just CSS visibility.
   layout=box.evaluate("""async el=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const bottom=Math.max(...[...document.querySelectorAll('#clock,.coach-bar')].map(e=>e.getBoundingClientRect().bottom))
    const input=el.querySelector('input'),r=input.getBoundingClientRect()
    return [el.getBoundingClientRect().top-bottom,r.bottom<=innerHeight,
      document.elementFromPoint(r.left+r.width/2,r.top+3)===input,
      document.activeElement===el.querySelector('.ui35-where')]
   }""")
   assert 10<=layout[0]<=14 and all(layout[1:]),(p.url,p.viewport_size,layout)
  for route35,first,second in cases:
   go(route35)
   assert L('.ui35').count()==1
   assert not ev(r"performance.getEntriesByType('resource').some(x=>/ui35\/(mock|preview)/.test(x.name))")
   initial=ev(state)
   for step,answer in enumerate(first):
    ev('j=>{for(let k=0;k<3;k++) toggleStep(k,k===j)}',step)
    box=L(f'#body{step} .ui35')
    box.wait_for()
    assert L('.ui35').count()==1
    assert L('.ribbonMap:not(:has([data-move])):visible,.where-command:visible').count()==0
    assert L('.jump35:visible').count()==1
    for theme in ['light','dark']:
     ev('t=>document.documentElement.dataset.theme=t',theme)
     for w,h in [(1366,768),(1920,1080),(680,768),(360,800)]:
      p.set_viewport_size(dict(width=w,height=h))
      ev("window.scrollTo({top:0,behavior:'instant'})")
      fits()
      jump=L('.jump35:visible')
      assert jump.inner_text().startswith('Где кнопка?')
      rect=jump.bounding_box()
      if w>=680:assert rect['y']+rect['height']<=h,(route35,step,w,rect)
      jump.press('Enter')
      img=box.locator('.ui35-diagram')
      assert img.evaluate('async e=>{await e.decode();return e.naturalWidth>0}')
      assert img.is_visible()
      if w>=680:clear_of_timer(box)
      fits()
      assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
      box.locator('.ui35-where').click()
    field=box.locator('input')
    field.fill('bad-input')
    field.press('Enter')
    assert field.input_value()=='bad-input' and field.get_attribute('aria-invalid')=='true'
    assert not box.locator('.ui35-next').is_visible()
    box.locator('.ui35-help-row button').first.click()
    assert box.locator('.ui35-hint').is_visible()
    assert not box.locator('.ui35-solution').inner_text()
    field.fill(answer)
    field.press('Enter')
    assert field.get_attribute('aria-invalid')=='false'
    box.locator('.ui35-next').click()
    assert field.input_value()==''
    field.fill('second-bad')
    field.press('Enter')
    assert field.get_attribute('aria-invalid')=='true'
    field.fill(second[step])
    field.press('Enter')
    assert field.get_attribute('aria-invalid')=='false'
    box.locator('.ui35-help-row button').last.click()
    assert box.locator('.ui35-solution').inner_text().endswith(second[step])
    assert ev(state)==initial
   pdf=fitz.open(stream=p.pdf(format='A4'),filetype='pdf')
   paper=' '.join(page.get_text() for page in pdf)
   assert 'Готовый ответ:' not in paper and 'Проверить ответ' not in paper
   assert paper.count('Признак результата:')==3,(route35,paper.count('Признак результата:'))
   assert L('.ui35').count()==1
   L('#guideMode').select_option('2')
   assert L('.ui35').count()==0 and L('.jump35').count()==0
   L('#guideMode').select_option('0')
   assert L('.ui35').count()==1
   ev('pilot30.adaptExcel()')
   assert L('.ui35').count()==1
   L('#switchView').click()
   assert L('.ui35').count()==1
   L('#switchView').click()
   assert L('.ui35').count()==3 and L('.jump35:visible').count()==1
   assert ev(state)==initial
   go('#lesson/0')
   assert L('.ui35').count()==0 and L('.ribbonMap').count()>0
   go(route35)
   assert L('.ui35').count()==1
   ev('window.origUi=window.ui35;window.ui35=null')
   go(route35)
   assert L('.ui35').count()==0 and L('.ribbonMap:visible,.where-command:visible').count()>0
   ev('window.ui35=window.origUi;void 0')
   print('PASS',route35,'6 examples, 24 layout cases, A4, help modes, navigation, fallback')
  for route35,_,_ in cases:
   go(route35)
   p.set_viewport_size(dict(width=680,height=768))
   L('#clock .run').click()
   for focused in [False,True]:
    if focused:L('#switchView').click()
    for w in [680,1366]:
     p.set_viewport_size(dict(width=w,height=768))
     box=L('.ui35:visible').first
     where=box.locator('.ui35-where')
     field=box.locator('input')
     field.fill('черновик')
     jump=L('.jump35:visible').first
     jump.click()
     clear_of_timer(box)
     jump.press('Enter')
     assert where.get_attribute('aria-expanded')=='true'
     clear_of_timer(box)
     where.click()
     where.click()
     clear_of_timer(box)
     assert field.input_value()=='черновик'
     assert L('#clock').get_attribute('data-running')=='true'
     where.click()
   L('#clock .run').click()
   L('#switchView').click()
  print('PASS active clock, both lesson modes, 680 and 1366, shortcut, repeat, direct open and draft')
  go('#progress/0')
  with p.expect_download() as dl:L('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   L('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():L('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved)
  for key in ['career34','team32','office33']:old['mentor'].pop(key,None)
  restore(old)
  assert ev('mentor.read().career34')==0
  go('#lesson/1')
  assert L('.ui35').count()==1
  assert not errors and not external,(errors,external)
  print('PASS older JSON, no errors or external requests')
  b.close()
finally:
 server.terminate();server.wait()
