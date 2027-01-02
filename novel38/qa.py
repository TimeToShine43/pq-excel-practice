from pathlib import Path
import os,threading,functools,json
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
  page=browser.new_page(viewport={'width':390,'height':844});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  page.goto(url+'#trainer/home');page.locator('.n38-entry button').wait_for()
  before=page.evaluate('JSON.stringify({stats:totals(),core:mentor.courses()})')
  page.locator('.n38-entry button').click()
  d=page.locator('.n38-dialog');assert d.is_visible();assert d.locator('.n38-chapter').count()==6;assert d.get_by_text('Откроется после:',exact=False).count()==5;d.get_by_role('button',name='Читать',exact=True).click()
  assert d.get_by_text('Сцена 1 из 3').is_visible();d.get_by_role('button',name='Далее →').click();d.get_by_role('button',name='Сопоставить столбцы и типы данных').click()
  assert d.get_by_text('И код начинается с нуля',exact=False).is_visible()
  assert page.evaluate('mentor.read().novel.chapters.monday.choice')=='structure'
  assert page.evaluate('JSON.stringify({stats:totals(),core:mentor.courses()})')==before
  page.keyboard.press('Escape');d.wait_for(state='detached')
  assert page.locator('.n38-entry button').evaluate('(e)=>e===document.activeElement')
  page.reload();page.locator('.n38-entry button').click();d=page.locator('.n38-dialog')
  assert d.get_by_text('Сцена 3 из 3').is_visible();d.get_by_role('button',name='← Назад').click()
  d.get_by_role('button',name='Уточнить площадки и время выгрузки',exact=False).click();assert d.get_by_text('Утренние остатки двух разных площадок',exact=False).is_visible()
  assert d.get_by_role('link',name='Открыть задачу: Объединение остатков →').get_attribute('href')=='#lesson/0'
  d.get_by_role('button',name='Завершить главу').click();assert d.get_by_text('Прочитано · 2–4 мин').is_visible()
  d.get_by_role('button',name='Перечитать').click();d.get_by_role('button',name='Пропустить главу').click();d.get_by_role('button',name='Перечитать',exact=True).click()
  assert d.get_by_text('Сцена 1 из 3').is_visible();page.keyboard.press('Escape')
  assert page.evaluate('JSON.stringify({stats:totals(),core:mentor.courses()})')==before
  assert page.evaluate('portable.guest().mentor.novel.chapters.monday.read') is True
  assert page.evaluate('(()=>{let v=portable.guest(); delete v.mentor.novel; return portable.parse(v).mentor.novel.active===null})()')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('.n38-entry button').click();assert page.locator('.n38-dialog').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
  page.keyboard.press('Escape');d.wait_for(state='detached');page.goto(url+'#home/0');page.locator('#todayTitle').wait_for()
  assert page.locator('.today-actions a').is_visible() and page.locator('.today-actions a').get_attribute('href')=='#lesson/0'
  # Old backup preview and restore preserve story if the old schema didn't contain it.
  page.goto(url+'#progress/0');page.locator('#copyFile').wait_for(state='attached')
  old=page.evaluate('(()=>{let v=portable.guest(); delete v.mentor.novel; return JSON.stringify(v)})()')
  page.locator('#copyFile').set_input_files({'name':'old.json','mimeType':'application/json','buffer':old.encode()})
  page.get_by_role('button',name='Заменить прогресс').click();page.wait_for_load_state('domcontentloaded');page.locator('#copyFile').wait_for(state='attached')
  assert page.evaluate('mentor.read().novel.chapters.monday.read')
  assert page.evaluate('JSON.stringify({stats:totals(),core:mentor.courses()})')==before
  # Synthetic progress fixture only in this test context: existing check flags
  # (not newly earned rewards) unlock the second chapter independently of story.
  page.evaluate('(()=>{let v=clean([],pqLessons); v[0].done=v[0].verified=v[0].transfer=v[0].quiz=true; v[0].steps=v[0].steps.map(()=>true);localStorage.setItem("pqCourse1",JSON.stringify(v))})()')
  page.goto(url+'#trainer/home');page.reload();page.locator('.n38-entry button').click()
  d=page.locator('.n38-dialog');d.get_by_role('button',name='Оглавление').click()
  assert d.locator('.n38-chapter').nth(1).get_by_role('button',name='Читать').is_visible()
  assert d.locator('.n38-chapter').nth(2).get_by_text('Откроется после:',exact=False).is_visible()
  d.locator('.n38-chapter').nth(1).get_by_role('button',name='Читать').click();assert d.get_by_text('Двадцать три или двадцать',exact=True).count()>0
  # The completed choice is context; a review of the previous chapter must not change its callback.
  assert d.get_by_text('Хорошо, что ты спросил время.',exact=False).is_visible()
  def toc():d.get_by_role('button',name='Оглавление').click()
  def open_chapter(i):d.locator('.n38-chapter').nth(i).get_by_role('button').click()
  toc();open_chapter(0);toc();open_chapter(1)
  assert d.get_by_text('Хорошо, что ты спросил время.',exact=False).is_visible()
  toc();open_chapter(0);d.get_by_role('button',name='Далее →').click();d.get_by_role('button',name='Сопоставить столбцы и типы данных').click();toc();open_chapter(1)
  assert d.get_by_text('Хорошо, что ты спросил время.',exact=False).is_visible()
  assert not d.get_by_text('Ты сохранил ноль в начале кода.',exact=False).count()
  toc();open_chapter(0);d.get_by_role('button',name='Далее →').click();d.get_by_role('button',name='Сопоставить столбцы и типы данных').click();d.get_by_role('button',name='Завершить главу').click();open_chapter(1)
  assert d.get_by_text('Ты сохранил ноль в начале кода.',exact=False).is_visible()
  assert not d.get_by_text('Хорошо, что ты спросил время.',exact=False).count()
  # Import a genuine v1-style completed record with no completedChoice field.
  toc();page.keyboard.press('Escape');d.wait_for(state='detached')
  page.evaluate("""() => {let m=mentor.read();delete m.novel.chapters.monday.completedChoice;localStorage.setItem('mentor-1:guest',JSON.stringify(m))}""")
  page.reload();page.locator('.n38-entry button').click();d=page.locator('.n38-dialog');open_chapter(1)
  assert d.get_by_text('Ты сохранил ноль в начале кода.',exact=False).is_visible()
  page.keyboard.press('Escape');d.wait_for(state='detached')
  # All existing learning gates completed in a disposable local browser fixture.
  page.evaluate('''() => {let done=(l)=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));}''')
  page.set_viewport_size({'width':1366,'height':768});page.reload();page.locator('.n38-entry button').click();d=page.locator('.n38-dialog');d.get_by_role('button',name='Оглавление').click()
  complete_before=page.evaluate('JSON.stringify({stats:totals(),core:campaign.state().count})')
  for i in range(6):
   chapter=d.locator('.n38-chapter').nth(i);assert chapter.get_by_role('button').count()==1
   chapter.get_by_role('button').click()
   d.get_by_role('button',name='Далее →').click();d.locator('.n38-choice button').nth(i%2).click()
   assert d.locator('.n38-line a').count()==1
   if i==4:assert d.locator('.n38-line a').get_attribute('href')=='#trainer/lab23'
   d.get_by_role('button',name='Завершить главу').click()
  assert page.evaluate('Object.values(mentor.read().novel.chapters).filter(r=>r.read).length')==6
  assert page.evaluate('JSON.stringify({stats:totals(),core:campaign.state().count})')==complete_before
  assert page.evaluate('''()=>{const uid='novel-test-profile',previous=user,snap=portable.guest(),guest=localStorage.getItem('mentor-1:guest');try{user=uid;if(!guestMigrationLocal.apply(uid,snap).ok)return false;const v=mentor.read();return Object.values(v.novel.chapters).filter(r=>r.read).length===6&&localStorage.getItem('mentor-1:guest')===guest}finally{user=previous}}''')
  page.keyboard.press('Escape');d.wait_for(state='detached')
  page.goto(url+'#progress/0');page.get_by_role('button',name='Подготовить работу без сети').click()
  page.get_by_text('Офлайн-копия 3.8.10 готова.',exact=False).wait_for(timeout=60000)
  page.context.set_offline(True);page.goto(url+'#trainer/home');page.reload();page.locator('.n38-entry button').wait_for()
  page.locator('.n38-entry button').click();d=page.locator('.n38-dialog');assert d.locator('.n38-chapter').count()==6
  assert d.get_by_text('Прочитано · 2–4 мин').count()==6
  assert not errors,errors
  print('PASS 390px mobile/1366 desktop, both branches, focus, resume, replay, skip, old backup, all six chapters, actual offline reload, no XP')

  browser.close()
finally:server.shutdown()
