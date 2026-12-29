"""Synthetic sign-in/logout, mentor isolation, no remote access."""
import os,json,threading,functools
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=srv.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{srv.server_port}/'
uids={'qa-a@example.invalid':'mentor-synthetic-a','qa-b@example.invalid':'mentor-synthetic-b'};requests=[];unexpected=[]
cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,prefer','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
def respond(route,value,status=200):route.fulfill(status=status,content_type='application/json',headers=cors,body='' if status==204 else json.dumps(value))
def intercept(route):
 r=route.request
 if r.url.startswith(url):route.continue_();return
 u=urlsplit(r.url)
 requests.append((r.method,r.url,r.post_data or ''))
 if u.scheme!='https' or not u.netloc.endswith('.supabase.co'):unexpected.append(r.url);route.abort();return
 if r.method=='OPTIONS':respond(route,{},204);return
 if u.path=='/auth/v1/token':
  email=r.post_data_json['email'];uid=uids[email];respond(route,{'user':{'id':uid,'email':email},'access_token':'synthetic-'+uid,'refresh_token':'synthetic-refresh','expires_in':3600});return
 if u.path=='/auth/v1/logout':respond(route,{},204);return
 if u.path.startswith('/rest/v1/'):
  assert r.headers.get('authorization','').replace('Bearer synthetic-','') in uids.values();respond(route,[] if r.method=='GET' else {},200 if r.method=='GET' else 204);return
 unexpected.append(r.url);route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']);p=b.new_page(viewport={'width':1366,'height':768});err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',intercept);p.goto(url+'#trainer/home');p.wait_for_selector('.lwm-entry');L=p.locator
 def open_mentor():L('.lwm-entry').click();p.wait_for_selector('#lwmDialog[open]')
 def close_mentor():L('.lwm-x').click();p.wait_for_function("!document.querySelector('#lwmDialog').open")
 def login(email):
  if not L('#accountBox').evaluate('e=>e.open'):L('#account').click()
  L('#cloud input[type=email]').fill(email);L('#cloud input[type=password]').fill('synthetic-password');L('#cloud button.primary').click();p.wait_for_function('uid=>user===uid',arg=uids[email]);p.wait_for_selector('.lwm-entry');p.wait_for_timeout(300)
  if L('#accountBox').evaluate('e=>e.open'):L('#accountBox .dismiss').click()
 def logout():
  if not L('#accountBox').evaluate('e=>e.open'):L('#account').click()
  L('#cloud button').filter(has_text='Выйти').click();p.wait_for_function('user===null');p.wait_for_selector('.lwm-entry')
 def state():return p.evaluate("JSON.stringify([campaign.state().count,advanced.count(),credits(),totals().xp,mentor.read()])")
 before=state();open_mentor();L('#lwmInput').fill('GUEST_MENTOR_SENTINEL');close_mentor();open_mentor();assert L('#lwmInput').input_value()=='GUEST_MENTOR_SENTINEL';close_mentor();assert state()==before
 login('qa-a@example.invalid');open_mentor();assert L('#lwmInput').input_value()=='';before=state();L('#lwmInput').fill('почему сумм если не учитывает назначение ACCOUNT_A_SENTINEL');L('#lwmAsk').click();assert 'Два условия вместо одного' in L('#lwmResult').inner_text();assert 'СУММЕСЛИМН' in L('#lwmResult').inner_text();assert 'ACCOUNT_A_SENTINEL' not in L('#lwmResult').inner_text();assert state()==before
 for width in (1366,680,360):
  p.set_viewport_size(dict(width=width,height=768));assert L('#lwmDialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert L('#lwmInput').is_visible()
 close_mentor();open_mentor();assert 'ACCOUNT_A_SENTINEL' in L('#lwmInput').input_value();close_mentor();p.set_viewport_size(dict(width=1366,height=768));logout();open_mentor();assert L('#lwmInput').input_value()=='';close_mentor()
 login('qa-b@example.invalid');open_mentor();assert L('#lwmInput').input_value()=='';before=state();L('[data-topic=en]').click();L('#lwmInput').fill('ACCOUNT_B_SENTINEL The ERP balance is higher.');L('#lwmAsk').click();assert 'Самопроверка' in L('#lwmResult').inner_text();assert state()==before
 assert all('MENTOR_SENTINEL' not in repr(x) and 'ACCOUNT_A_SENTINEL' not in repr(x) and 'ACCOUNT_B_SENTINEL' not in repr(x) for x in requests)
 assert all(x not in p.evaluate('JSON.stringify([localStorage,sessionStorage])') for x in ['GUEST_MENTOR_SENTINEL','ACCOUNT_A_SENTINEL','ACCOUNT_B_SENTINEL'])
 assert not unexpected and not err,(unexpected,err)
 print('PASS guest/A/B actual sign-in and logout, no prompt storage or network, no progress writes, three widths, no model download')
 p.close();b.close()
srv.shutdown()
