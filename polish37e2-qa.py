"""Screen polish only: actual entry points, isolated Chromium, no network/real profile.
CHROMIUM_PATH=/tmp/chromium python polish37e2-qa.py (optional POLISH_SCREENS dir).
"""
import os,threading,functools,tempfile,json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
OUT=Path(os.environ.get('POLISH_SCREENS',tempfile.mkdtemp()));OUT.mkdir(exist_ok=True,parents=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{srv.server_port}/'
records=[];external=[];errors=[]
# Route paths taken from current app, not fabricated pages. Locked route remains locked in guest.
routes={'route':'#home/0','practice':'#trainer/home','progress':'#progress/0','office':'#hero/0','excel':'#excel/lesson/0','pq':'#lesson/4','pilot-excel':'#excel/lesson/2','pilot-pq':'#lesson/1','lab':'#trainer/lab23','folder':'#trainer/folder26/1','model':'#trainer/model27/excel','locked':'#advanced/44','repeat':'#trainer/repeat','review':'#review/0','training':'#trainer/run','work':'#trainer/office','portfolio':'#trainer/portfolio','dictionary':'#trainer/home','mentor':'#trainer/home','english':'#trainer/home','interview':'#trainer/home','account':'#trainer/home','theme':'#trainer/home','career':'#hero/0','collection':'#hero/0'}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']);p=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');p.set_default_timeout(10000);p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else (external.append(r.request.url),r.abort()));L=p.locator
 def state():return p.evaluate('JSON.stringify([campaign.state().count,advanced.count(),credits(),totals().xp,mentor.read()])')
 def go(h):p.goto(url+'?audit='+str(len(records))+h);p.wait_for_function('document.querySelector("main").textContent.trim().length>20');assert p.evaluate('location.hash')==h
 def fit():
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  for d in L('dialog[open]').all():assert d.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
 for name,h in routes.items():
  for theme in ['dark','light']:
   for width,height in [(1366,768),(1920,1080),(680,768),(360,800)]:
    p.set_viewport_size(dict(width=width,height=height));go(h);p.evaluate('t=>document.documentElement.dataset.theme=t',theme);before=state()
    if name=='dictionary':L('.e37-practice-actions button').filter(has_text='Справочник').click();p.wait_for_selector('.deskDialog[open]');assert L('.e37-term').count()==30;assert L('.e37-term-list').evaluate('e=>getComputedStyle(e).overflowY==="visible"');L('.deskDialog input[type=search]').fill('SUMIFS');assert L('.e37-term').count()==1;L('.deskDialog input[type=search]').fill('')
    if name=='mentor':L('.lwm-entry').click();p.wait_for_selector('#lwmDialog[open]');L('#lwmInput').fill('Почему СУММЕСЛИ не учитывает назначение?');L('#lwmAsk').click();assert 'СУММЕСЛИМН' in L('#lwmResult').inner_text();assert L('.lwm-topics').evaluate('e=>getComputedStyle(e).gridTemplateColumns.split(" ").length===3');assert L('#lwmActivate').is_disabled();L('#lwmDialog').evaluate('e=>e.scrollTop=e.scrollHeight');assert L('.lwm-x').evaluate('e=>{let r=e.getBoundingClientRect(),d=e.closest("dialog").getBoundingClientRect();return r.top>=d.top && r.bottom<=d.bottom}');L('#lwmDialog').evaluate('e=>e.scrollTop=0')
    if name in ['english','interview']:
     L('.e37-entry' if name=='english' else '.e371-interview-entry').click();p.wait_for_selector('#lwmDialog[open]');cases=['stock','difference','manager'] if name=='english' else ['interview-1','interview-2','interview-3']
     for case in cases:
      L('#e37Case').select_option(case);assert L('#e37Prompt').is_visible();L('#lwmInput').fill('I would verify movement records.');L('#lwmAsk').click();assert L('#lwmRubric').is_visible() and L('#lwmSample').evaluate('e=>e.hidden');assert L('#lwmActivate').is_disabled();fit()
     L('#e37Case').select_option(cases[0])
    if name=='account':L('#account').click();p.wait_for_selector('#accountBox[open]');assert L('#cloud input[type=email]').is_visible()
    if name=='theme':L('#mode').click();assert L('#modes').is_visible()
    if name=='career':L('.career34 summary').click();assert L('.career34').evaluate('e=>e.open')
    if name=='collection':L('.cabinet35-collection-nav button').first.click();assert L('.world-preset').count()==6 and L('.world-companion').count()==5
    fit();assert before==state(),(name,width,theme,'state change')
    if width in [1366,360] or (name in ['route','practice','pilot-excel','office'] and width in [1920,680]):p.screenshot(path=str(OUT/f'{name}-{theme}-{width}.png'))
    records.append(dict(name=name,width=width,theme=theme,title=L('main h1').first.inner_text() if L('main h1').count() else None))
  print('PASS 8 screen combinations',name,flush=True)
 # Actual user shortcuts and sticky timer clamp at each primary study width.
 for h in ['#lesson/1','#excel/lesson/2']:
  for width in [1366,680,360]:
   p.set_viewport_size(dict(width=width,height=768));go(h);L('.jump35:visible').press('Enter');assert L('.ui35-diagram:visible').count()>=1;fit();offset=p.evaluate('''()=>{let panel=[...document.querySelectorAll('.ui35')].find(e=>e.getClientRects().length),clock=[...document.querySelectorAll('#clock,.coach-bar')].filter(e=>e.getClientRects().length&&['sticky','fixed'].includes(getComputedStyle(e).position));return panel.getBoundingClientRect().top-Math.max(0,...clock.map(e=>e.getBoundingClientRect().bottom))}''');assert offset>=-1,offset
   L('#switchView').click();fit();assert p.evaluate('document.body.classList.contains("focused")');L('#switchView:visible').first.click();assert not p.evaluate('document.body.classList.contains("focused")')
 # Existing keyboard entry and actual room preview/cancel.
 go('#trainer/home');L('main a[href="#trainer/run"]').first.focus();p.keyboard.press('Enter');p.wait_for_selector('#workArea')
 go('#hero/0');L('.office33 summary').press('Enter');L('.option33 button[data-item]').first.click();assert L('.note33').inner_text().startswith('Примерка');L('.office33').get_by_text('Отменить',exact=True).click()
 # Print stylesheet not changed: pilot shortcut, mentor and hidden solutions remain absent.
 go('#excel/lesson/2');p.emulate_media(media='print');assert not L('.jump35:visible').count() and not L('.lwm-entry:visible').count();p.pdf(path=str(OUT/'pilot-print.pdf'),format='A4');p.emulate_media(media='screen')
 assert not errors and not external,(errors,external);b.close()
(OUT/'audit.json').write_text(json.dumps(records,ensure_ascii=False,indent=2));print('PASS',len(records),'screen combinations, 6 pilot focus checks, keyboard room/route actions, print, no network/errors');srv.shutdown()
