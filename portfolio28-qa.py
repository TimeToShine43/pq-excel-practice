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
  p.set_default_timeout(12000)
  path='#trainer/portfolio'
  go('#progress/0')
  p.locator('a[href="'+path+'"]').first.tap()
  p.wait_for_selector('h1:has-text("Как защитить проект")')
  assert not p.locator('#md28').count()
  ev("""()=>{const v=mentor.read();v.finalStep=4;v.folder26=2;v.model27=1;mentor.write(v)}""")
  go(path)
  assert not p.locator('#report28').count() and '8096' not in p.locator('main').inner_text()
  ev("""()=>{const v=mentor.read();v.finalStep=5;mentor.write(v)}""")
  go('#trainer/final')
  p.locator('#gradStatus a').tap()
  p.wait_for_selector('#report28')
  assert p.locator('#report28 section').count()==1
  assert p.locator('#report28 tr').count()==7
  def download():
   with p.expect_download() as dl:p.locator('#md28').tap()
   return dl.value.path().read_text()
  doc=download()
  assert 'Запад' in doc and '8096' in doc and '7906' in doc and '-190' in doc
  assert 'Самооценка' not in doc and 'Выдача по заявкам' not in doc
  ev("""()=>{const v=mentor.read();v.folder26=3;v.model27=2;mentor.write(v)
   const {caseId:id,steps,hint,submit,review}=lab23State
   hint(id,'clean',1)
   for(const step of steps){
    submit(id,step,true)
    review(id,step,{reviewed:[],note:'SECRET-NOTE-28',minutes:37,selfReviewed:true})
   }
   submit(id,'clean',false)
  }""")
  go(path)
  assert p.locator('#report28 section').count()==3
  ev("lab23State.submit(lab23State.caseId,'clean',true)")
  go(path)
  assert p.locator('#report28 section').count()==4
  stamp='JSON.stringify([mentor.read(),campaign.state().count,advanced.count(),totals().xp])'
  before=ev(stamp)
  p.locator('.p28-tools summary').tap()
  p.locator('.p28-tools select').first.select_option(index=3)
  for w in [360,768,1440]:
   p.set_viewport_size(dict(width=w,height=820));fits()
  doc=download()
  for text in ['Самооценка ученика','Самостоятельно','4 из 5','12','Заяв','Анализ запасов','Пополнение пяти складов','Контроль двух CSV']:
   assert text.lower() in doc.lower(),text
  assert not any(s in doc for s in ['SECRET-NOTE','37 мин','XP','Не оценивал','guest','из 90'])
  p.emulate_media(media='print')
  assert not p.locator('#md28').is_visible()
  pdf=p.pdf(format='A4',margin={k:'15mm' for k in ['left','right','top','bottom']})
  content=subprocess.check_output(['pdftotext','-layout','-','-'],input=pdf).decode()
  assert 'Анализ запасов' in content and 'Самооценка ученика' in content and '7906' in content,content[:190]
  assert 'Мой прогресс' not in content and 'SECRET-NOTE' not in content
  pages=[s for s in content.split('\f') if s.strip()]
  print('PDF pages',len(pages),[len(x) for x in pages])
  assert 1<=len(pages)<=3
  p.emulate_media(media='screen')
  assert ev(stamp)==before
  p.reload();p.wait_for_selector('#report28')
  assert 'Самооценка ученика' not in p.locator('#report28').inner_text()
  ev("user='separate'")
  p.locator('#md28').tap()
  assert 'заново' in p.locator('#report28').inner_text()
  go(path)
  assert not p.locator('#report28').count()
  assert not errors and not external,(errors,external)
  print('PASS 4 case gates, failed retry, private notes excluded, PDF and Markdown, self-review, 3 widths, isolation, unchanged state')
  b.close()
finally:
 server.terminate();server.wait()
