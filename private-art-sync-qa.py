"""Actual app with fully intercepted synthetic Supabase responses. No real API."""
import base64,io,json,threading,functools,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/'
keys=[f'outfit-{i}' for i in range(6)]+[f'companion-{i}' for i in range(5)]+['office-work-0','office-think-0']
def image(color,size=(16,16)):
 b=io.BytesIO();Image.new('RGB',size,color).save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def pack(color):
 return {'schema':'learning-world-art-pack','version':2,'assets':{k:image(color) for k in keys[:-2]},'poses':{k:image(color,(32,18)) for k in keys[-2:]}}
rows={};requests=[];claims=[];flags={'offline':False,'hold':False};held=[]
mail_a='qa-a@example.invalid';mail_b='qa-b@example.invalid'
uid_a='synthetic-owner-a';uid_b='synthetic-owner-b';claim='A'*43
cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,prefer','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
def reply(r,value,status=200):r.fulfill(status=status,content_type='application/json',headers=cors,body=json.dumps(value))
def intercept(r):
 q=r.request
 if q.url.startswith(url):r.continue_();return
 if not q.url.startswith('https://gofosmqgxrzcnponvdry.supabase.co/'):r.abort();return
 from urllib.parse import urlsplit
 u=urlsplit(q.url);path=u.path;query=u.query
 if q.method=='OPTIONS':reply(r,{},204);return
 auth=q.headers.get('authorization','');uid={'Bearer mocked-a':uid_a,'Bearer mocked-b':uid_b}.get(auth)
 if path=='/auth/v1/token':
  mail=q.post_data_json.get('email')
  owner=uid_a if mail==mail_a else uid_b
  access='mocked-a' if owner==uid_a else 'mocked-b'
  reply(r,{'user':{'id':owner,'email':mail},'access_token':access,'refresh_token':'mock-refresh','expires_in':3600});return
 if path.startswith('/rest/v1/lw_private_art') or path.endswith('/lw_claim_private_art'):
  assert uid, 'guest request'
  requests.append((uid,path,query))
  if flags['offline']:r.abort();return
  if path.endswith('/lw_claim_private_art'):
   assert q.method=='POST' and q.post_data_json=={'claim_token':claim}
   claims.append(uid);rows[uid]={'revision':1,'pack':pack('blue')};reply(r,True);return
  assert q.method=='GET'
  if query=='select=revision':reply(r,[{'revision':rows[uid]['revision']}] if uid in rows else []);return
  assert query=='select=revision,pack'
  if flags['hold']:held.append((r,uid));return
  reply(r,[rows[uid]] if uid in rows else []);return
 if path=='/auth/v1/logout':reply(r,{},204);return
 if path.startswith('/rest/v1/'):reply(r,[]);return
 r.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
 p=b.new_page(viewport={'width':1366,'height':768});errors=[];p.on('pageerror',lambda e: errors.append(str(e)));p.route('**/*',intercept)
 L=p.locator
 def get(k,uid=uid_a):return p.evaluate("k=>localStorage.getItem(k)",'learning-world-art:'+k+':'+uid)
 def put(k,value,uid=uid_a):p.evaluate("([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v)",['learning-world-art:'+k+':'+uid,value])
 def marker(uid=uid_a):return p.evaluate("k=>JSON.parse(localStorage.getItem(k))",'learning-world-art-sync:'+uid)
 def wait_marker(n):p.wait_for_function("([k,n])=>JSON.parse(localStorage.getItem(k)||'{}').revision===n",arg=['learning-world-art-sync:'+uid_a,n])
 def login(mail):
  L('#account').click();L('#cloud input[type=email]').fill(mail);L('#cloud input[type=password]').fill('synthetic-password')
  L('#cloud button[type=submit],#cloud button.primary').first.click()
  p.wait_for_function("()=>user!==null")
  p.wait_for_selector('#privateArtPanel:not([hidden])')
 def logout():
  L('#account').click();L('#cloud button').filter(has_text='Выйти').click();p.wait_for_function("()=>user===null")
 p.goto(url+'#art-claim/'+claim);p.wait_for_selector('#privateArtPanel:not([hidden])')
 assert p.evaluate('location.hash')=='#hero/0' and not requests and not claims
 assert claim not in p.evaluate("JSON.stringify([localStorage,sessionStorage,document.body.innerText,location.href])")
 login(mail_b);assert not claims and mail_b in L('#privateArtStatus').inner_text()
 logout();assert not claims
 login(mail_a);assert not claims and mail_a in L('#privateArtStatus').inner_text()
 manual=image('red');put('outfit-1',manual);put('outfit-5',pack('blue')['assets']['outfit-5'])
 L('#privateArtActions button').filter(has_text='Подключить').click()
 wait_marker(1)
 assert claims==[uid_a] and get('outfit-1')==manual
 assert get('outfit-0')==pack('blue')['assets']['outfit-0']
 assert marker()['hashes']['outfit-1'] is None and marker()['hashes']['outfit-5'] is not None
 assert all(get(k,uid_b) is None for k in keys)
 print('PASS claim strip, guest no requests, explicit account confirmation, login owner, initial missing-only import')
 # Existing manual edits/deletions survive revision; unchanged cloud art advances.
 put('outfit-2',manual);put('outfit-3',None)
 rows[uid_a]={'revision':2,'pack':pack('green')}
 L('.office33 summary').press('Enter');L('.option33 button[data-item]').first.click()
 assert L('.note33').inner_text().startswith('Примерка')
 p.evaluate('privateArtSync.refresh()');wait_marker(2)
 assert L('.office33 details').evaluate('e=>e.open') and L('.note33').inner_text().startswith('Примерка')
 L('.office33').get_by_text('Отменить',exact=True).click()
 assert get('outfit-0')==pack('green')['assets']['outfit-0'] and get('outfit-5')==pack('green')['assets']['outfit-5'] and get('outfit-1')==manual and get('outfit-2')==manual and get('outfit-3') is None
 # No repeated large pack fetch at same revision.
 before=len([x for x in requests if x[-1]=='select=revision,pack'])
 p.evaluate('privateArtSync.refresh()');p.wait_for_timeout(200)
 assert len([x for x in requests if x[-1]=='select=revision,pack'])==before
 print('PASS revision poll, no duplicate pack download, manual override and deletion protected')
 # Edit during network fetch; latest local choice wins.
 rows[uid_a]={'revision':3,'pack':pack('yellow')};flags['hold']=True
 p.evaluate('void privateArtSync.refresh()')
 for _ in range(100):
  if held:break
  p.wait_for_timeout(20)
 assert held
 put('outfit-4',manual);r,uid=held.pop(0);flags['hold']=False;reply(r,[rows[uid]])
 wait_marker(3);assert get('outfit-4')==manual and get('outfit-0')==pack('yellow')['assets']['outfit-0']
 # Fail after some selected writes. Marker and all data roll back.
 snapshot=[get(k) for k in keys];old_marker=marker()
 rows[uid_a]={'revision':4,'pack':pack('purple')}
 p.evaluate("""()=>{window.prevSet=Storage.prototype.setItem;let bad=true;Storage.prototype.setItem=function(k,v){if(bad&&k==='learning-world-art:companion-1:synthetic-owner-a'){bad=false;throw Error('quota')}return window.prevSet.call(this,k,v)}}""")
 p.evaluate('privateArtSync.refresh()')
 assert marker()==old_marker and [get(k) for k in keys]==snapshot
 p.evaluate('Storage.prototype.setItem=window.prevSet;void 0')
 flags['offline']=True;p.evaluate('privateArtSync.refresh()')
 assert [get(k) for k in keys]==snapshot
 flags['offline']=False
 print('PASS local edit during fetch, quota rollback, offline leaves local images')
 # Hold A response, switch account, then release it; old session cannot write.
 flags['hold']=True
 p.evaluate('void privateArtSync.refresh()')
 for _ in range(100):
  if held:break
  p.wait_for_timeout(20)
 assert held
 logout();login(mail_b)
 old=marker();r,uid=held.pop(0);flags['hold']=False;reply(r,[rows[uid]])
 p.wait_for_timeout(400)
 assert marker()==old and [get(k) for k in keys]==snapshot
 assert all(get(k,uid_b) is None for k in keys)
 # In-app subsequent claim fragment stripped with no POST until click.
 p.evaluate("(x)=>location.hash='art-claim/'+x",claim)
 p.wait_for_function("location.hash==='#hero/0'")
 assert len(claims)==1
 assert not errors,errors
 print('PASS account/session race, guest isolation, in-app token strip; no browser JS errors')
 b.close()
server.shutdown()
