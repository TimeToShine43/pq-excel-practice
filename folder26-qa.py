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
  import csv,sqlite3,zipfile,io
  from openpyxl import Workbook
  root26='#trainer/folder26/'
  before=ev('JSON.stringify([campaign.state().count,advanced.count(),totals().xp,mentor.read().lab23,mentor.read().mini24])')
  go(root26+'3')
  assert not p.locator('#check26').count()
  go('#trainer/home')
  p.locator('a[href="'+root26+'1"]').tap()
  with p.expect_download() as dl:p.locator('#zip26').tap()
  db=sqlite3.connect(':memory:')
  db.execute('create table stock(day,file,code text,purpose,q integer)')
  with zipfile.ZipFile(dl.value.path()) as z:
   assert len(z.namelist())==4
   for path in z.namelist():
    day,name=path.split('/')
    for r in csv.DictReader(z.read(path).decode('utf-8').splitlines(),delimiter=';'):
     q=r.get('Количество',r.get('Шт'))
     db.execute('insert into stock values(?,?,?,?,?)',(day,name,r.get('ПДМ',r.get('Код')),r.get('Назначение',r.get('Цель')),int(q) if q.isdigit() else None))
  control=list(db.execute("select file,count(*),sum(q is null) from stock where day='A' group by file"))
  reports=[list(db.execute("select code,purpose,sum(q),count(*) from stock where q is not null and day=? group by code,purpose order by code desc",(day,))) for day in 'AB']
  assert [sum(r[2] for r in rows) for rows in reports]==[22,22]
  assert list(db.execute('select day,file from stock where q is null order by day'))==[('A','north.csv'),('B','south.csv')]
  def tsv(rows):return '\n'.join('\t'.join(map(str,row)) for row in rows)
  state='mentor.read().folder26'
  for i,rows in enumerate([control]+reports):
   go(root26+str(i+1))
   headers=['Файл','Строк','Ошибок'] if not i else ['ПДМ','Назначение','Шт','Партий']
   p.locator('.folder26 details:not(.bookImport)').evaluate_all('ds=>ds.forEach(d=>d.open=true)')
   for w in [360,768,1440]:
    p.set_viewport_size(dict(width=w,height=800))
    fits()
   p.emulate_media(media='print')
   assert p.locator('.folder26 h1').is_visible() and not p.locator('#zip26').is_visible()
   p.emulate_media(media='screen')
   def send(x):
    p.locator('#answer26').fill(tsv([headers]+x))
    p.locator('#check26').tap()
   wrong=[list(r) for r in rows]
   wrong[0][-1]+=1
   for x in [rows[:-1],rows+rows[:1],wrong]+([reports[0]] if i==2 else []):
    send(x)
    assert 'Совпало' in p.locator('#miniResult').inner_text() and ev(state)==i
   if i==0:
    ev('window.orig26=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
    send(rows)
    assert 'Не удалось' in p.locator('#miniResult').inner_text() and ev(state)==0
    ev('Storage.prototype.setItem=window.orig26;void 0')
   if i==1:
    wb=Workbook()
    for row in [headers]+rows:wb.active.append(row)
    buf=io.BytesIO();wb.save(buf)
    p.locator('.bookImport summary').tap()
    p.locator('.bookImport input').set_input_files(dict(name='test.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=buf.getvalue()))
    p.locator('.sheetPick button').tap()
    p.locator('#check26').tap()
   else:send(rows)
   if i==2:
    p.locator('#finish26').tap()
    assert ev(state)==2
    for box in p.locator('#self26 input').all():box.check()
    p.locator('#finish26').tap()
   assert ev(state)==i+1
   p.reload();p.wait_for_selector('#check26')
   assert ev(state)==i+1
  assert ev('JSON.stringify([campaign.state().count,advanced.count(),totals().xp,mentor.read().lab23,mentor.read().mini24])')==before
  ev("user='separate'")
  assert ev(state)==0
  ev("user=null")
  go('#progress/0')
  with p.expect_download() as dl:p.locator('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   p.locator('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():p.locator('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['folder26']
  restore(old)
  assert ev(state)==0
  restore(saved)
  assert ev(state)==3
  assert not errors and not external,(errors,external)
  print('PASS ZIP → SQLite, 2 snapshots, 3 stages, stale report, XLSX/TSV, manual confirmation, print, widths, storage, XP, JSON')
  b.close()
finally:
 server.terminate();server.wait()
