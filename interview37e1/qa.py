"""Optional interview rehearsal real UI, isolated guest and synthetic accounts. No real API."""
import os,json,threading,functools,tempfile
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('I371_SCREENSHOTS',tempfile.mkdtemp()));OUT.mkdir(exist_ok=True,parents=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{srv.server_port}/'
uids={'qa-a@example.invalid':'i371-synthetic-a','qa-b@example.invalid':'i371-synthetic-b'};requests=[];unexpected=[]
cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,prefer','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
def respond(route,value,status=200):route.fulfill(status=status,content_type='application/json',headers=cors,body='' if status==204 else json.dumps(value))
def intercept(route):
 r=route.request
 if r.url.startswith(url):route.continue_();return
 u=urlsplit(r.url);requests.append((r.method,r.url,r.post_data or ''))
 if u.scheme!='https' or not u.netloc.endswith('.supabase.co'):unexpected.append(r.url);route.abort();return
 if r.method=='OPTIONS':respond(route,{},204);return
 if u.path=='/auth/v1/token':
  email=r.post_data_json['email'];uid=uids[email];respond(route,{'user':{'id':uid,'email':email},'access_token':'synthetic-'+uid,'refresh_token':'synthetic-refresh','expires_in':3600});return
 if u.path=='/auth/v1/logout':respond(route,{},204);return
 if u.path.startswith('/rest/v1/'):
  assert r.headers.get('authorization','').replace('Bearer synthetic-','') in uids.values();respond(route,[] if r.method=='GET' else {},200 if r.method=='GET' else 204);return
 unexpected.append(r.url);route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote'])
 p=b.new_page(viewport={'width':1366,'height':768},accept_downloads=True,reduced_motion='reduce')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',intercept);L=p.locator
 def state():return p.evaluate("JSON.stringify([campaign.state().count,advanced.count(),credits(),totals().xp,mentor.read()])")
 def go():p.goto(url+'#trainer/home');p.wait_for_selector('.e371-interview-entry')
 def open_i():L('.e371-interview-entry').click();p.wait_for_selector('#lwmDialog[open]');assert L('#e37Case').input_value()=='interview-1'
 def close_i():L('.lwm-x').click();p.wait_for_function("!document.querySelector('#lwmDialog').open")
 def choose(id):L('#e37Case').select_option(id);assert L('#e37Case').input_value()==id
 def login(email):
  if not L('#accountBox').evaluate('e=>e.open'):L('#account').click()
  L('#cloud input[type=email]').fill(email);L('#cloud input[type=password]').fill('synthetic-password');L('#cloud button.primary').click();p.wait_for_function('uid=>user===uid',arg=uids[email]);p.wait_for_selector('.e371-interview-entry');p.wait_for_timeout(250)
  if L('#accountBox').evaluate('e=>e.open'):L('#accountBox .dismiss').click()
 def logout():
  if not L('#accountBox').evaluate('e=>e.open'):L('#account').click()
  L('#cloud button').filter(has_text='Выйти').click();p.wait_for_function('user===null');p.wait_for_selector('.e371-interview-entry')
 go();before=state();assert L('.e37-practice').count()==1;assert L('.e371-interview-entry').count()==1;assert L('.e37-entry').count()==1
 for theme in ['dark','light']:
  p.evaluate('t=>document.documentElement.dataset.theme=t',theme)
  for width in [1366,680,360]:
   p.set_viewport_size(dict(width=width,height=768));assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   L('.e371-interview-entry').focus();p.keyboard.press('Enter');assert L('#lwmDialog').evaluate('e=>e.open')
   for id in ['interview-1','interview-2','interview-3']:
    choose(id);assert L('#e37RowsWrap').evaluate('e=>e.hidden');assert L('#lwmDialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert L('#e371Recall').evaluate('e=>!e.hidden&&!e.open');assert L('#e371Recall details').count()==2
    assert L('#lwmSample').evaluate('e=>e.hidden') and L('#lwmSteps details[open]').count()==0
    assert (L('#e371Next').evaluate('e=>e.hidden'))==(id=='interview-3')
    if width==1366 and id=='interview-1':p.screenshot(path=str(OUT/f'interview-{theme}.png'))
    if width==360 and id=='interview-3' and theme=='dark':p.screenshot(path=str(OUT/'interview-mobile.png'))
    L('#e371Recall>summary').click();L('#e371Recall details summary').first.click();assert L('#e371Recall details[open]').count()==1
    L('#lwmInput').fill('I compare item code and purpose. I would verify records.')
    L('#lwmAsk').click();assert 'Смысл (самопроверка)' in L('#lwmRubric').inner_text() and 'Английский (самопроверка)' in L('#lwmRubric').inner_text()
    assert 'Проверь честность опыта' in L('#lwmRubric').inner_text() and 'не подтверждает биографию' in L('#lwmRubric').inner_text()
    assert L('#lwmSample').evaluate('e=>e.hidden')
    L('#lwmExample').click();assert L('#lwmSample .e37-example').count()==2;assert 'Перепиши под собственный реальный опыт' in L('#lwmSample').inner_text()
   p.keyboard.press('Escape');p.wait_for_function("!document.querySelector('#lwmDialog').open")
   assert p.evaluate('document.activeElement.classList.contains("e371-interview-entry")')
 assert before==state()
 print('PASS 18 interview prompt/theme/layout cases, recall, optional examples, keyboard, no XP or progress changes')
 p.set_viewport_size(dict(width=1366,height=768));open_i();L('#lwmInput').fill('I match by PDM only. I saved 50% of processing time. I have fully automated the report.');L('#lwmAsk').click()
 assert 'Проверь, не потерялось ли назначение' in L('#lwmRubric').inner_text()
 assert 'Указано измеримое достижение' in L('#lwmRubric').inner_text() and 'выполненную' in L('#lwmRubric').inner_text()
 p.evaluate("document.documentElement.dataset.theme='dark'");L('.e371-checks').scroll_into_view_if_needed();p.screenshot(path=str(OUT/'interview-claims-check.png'))
 L('#lwmInput').fill('GUEST_INTERVIEW_SENTINEL I compare item code and purpose.');L('#lwmSaveDraft').click();assert 'Черновик сохранён' in L('#lwmSaveStatus').inner_text()
 L('#e371Next').click();assert L('#e37Case').input_value()=='interview-2';L('#lwmInput').fill('UNSAVED_INTERVIEW_TWO');L('#e371Next').click();assert L('#e37Case').input_value()=='interview-3';choose('interview-1');assert 'GUEST_INTERVIEW_SENTINEL' in L('#lwmInput').input_value()
 with p.expect_download() as dl:L('#lwmExport').click()
 assert dl.value.suggested_filename=='english37-interview-1-draft.txt' and 'GUEST_INTERVIEW_SENTINEL' in dl.value.path().read_text()
 close_i();L('.e37-entry').click();assert L('#e37Case').input_value()=='stock';assert 'GUEST_INTERVIEW_SENTINEL' not in L('#lwmInput').input_value();close_i()
 p.reload();p.wait_for_selector('.e371-interview-entry');open_i();assert 'GUEST_INTERVIEW_SENTINEL' in L('#lwmInput').input_value();choose('interview-2');assert L('#lwmInput').input_value()==''
 assert 'GUEST_INTERVIEW_SENTINEL' not in p.evaluate('JSON.stringify(portable.guest())')
 close_i();login('qa-a@example.invalid');open_i();assert L('#lwmInput').input_value()=='';L('#lwmInput').fill('ACCOUNT_A_INTERVIEW_SENTINEL I would verify records.');L('#lwmSaveDraft').click();close_i();logout()
 login('qa-b@example.invalid');open_i();assert L('#lwmInput').input_value()=='';close_i();logout();login('qa-a@example.invalid');open_i();assert 'ACCOUNT_A_INTERVIEW_SENTINEL' in L('#lwmInput').input_value()
 with p.expect_download() as backup:p.evaluate('void portable.download()')
 raw=backup.value.path().read_text();assert json.loads(raw) and all(t not in raw for t in ['GUEST_INTERVIEW_SENTINEL','ACCOUNT_A_INTERVIEW_SENTINEL','lw-english37-draft:'])
 assert not any(t in repr(requests) for t in ['GUEST_INTERVIEW_SENTINEL','ACCOUNT_A_INTERVIEW_SENTINEL','UNSAVED_INTERVIEW_TWO']) and not unexpected
 close_i();logout();p.close()
 print('PASS next/previous, local-only drafts per interview/owner, old assignment separate, actual backup/export, sign-in isolation, real content and achievement warnings')
 # Only mock Worker. Check context and advice guard for invented achievements.
 p=b.new_page(viewport={'width':1366,'height':768});p.route('**/*',intercept);p.on('pageerror',lambda e:errors.append(str(e)));L=p.locator
 p.add_init_script("""Object.defineProperty(navigator,'gpu',{configurable:true,value:{requestAdapter:async()=>({features:new Set(['shader-f16'])})}});
 const Real=window.Worker;window.Worker=class{constructor(path,o){if(!String(path).includes('mentor-pilot/worker.js'))return new Real(path,o);window.interviewMock=this;this.dead=false;this.sent=[]}
 postMessage(m){this.sent.push(m);if(m.type==='load')setTimeout(()=>!this.dead&&this.onmessage({data:{type:'ready'}}),10);if(m.type==='ask')setTimeout(()=>!this.dead&&this.onmessage({data:{type:'answer',id:m.id,text:window.reveal?'You saved 50% of processing time.':'Смысл: уточни проверку результата. Язык: используй would для плана.'}}),10)}
 terminate(){this.dead=true}};
 """)
 go();open_i();choose('interview-3');assert L('#lwmActivate').is_disabled();L('#lwmConsent').check();L('#lwmActivate').click();p.wait_for_function("document.querySelector('#lwmModelState').textContent==='Модель готова'")
 L('#lwmInput').fill('I would automate repeated steps and check the totals.');L('#lwmAsk').click();p.wait_for_function("!document.querySelector('#lwmAIResult').hidden")
 msg=p.evaluate('interviewMock.sent[1].messages');assert 'What would you do to reduce manual errors' in msg[0]['content'] and 'Тренировка собеседования' in msg[0]['content'];assert 'How do you match inventory records' not in msg[0]['content'] and 'For a recurring report, I would use' not in msg[0]['content'] and 'P-421' not in msg[0]['content'];assert 'I would automate repeated steps' in msg[1]['content']
 assert 'Смысл' in L('#lwmAIText').inner_text() and 'Язык' in L('#lwmAIText').inner_text()
 p.evaluate('window.reveal=true');L('#lwmAsk').click();p.wait_for_function("document.querySelector('#lwmStatus').textContent.includes('Ответ модели скрыт')")
 assert L('#lwmAIResult').evaluate('e=>e.hidden');assert 'неподтверждённый опыт' in L('#lwmStatus').inner_text()
 assert not unexpected and not errors,(unexpected,errors)
 close_i();p.wait_for_function('interviewMock.dead');p.close();b.close()
 print('PASS local-only mocked interview model, no task examples or other cases, fabricated achievement filtered, no forced model download or outside sends')
srv.shutdown()
