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
  link='#trainer/mini24/reconcile'
  state='mentor.read().reconcile25'
  course='JSON.stringify([campaign.state().count,advanced.count(),totals().xp,mentor.read().mini24,mentor.read().lab23,mentor.read().transferPractice])'
  before=ev(course)
  ev('mentor.today=()=>21000')
  go('#trainer/home')
  p.locator('a[href="'+link+'"]').tap()
  p.wait_for_selector('#reconForm')
  def widths():
   for w in [360,768,1440]:
    p.set_viewport_size(dict(width=w,height=800))
    fits()
   p.set_viewport_size(dict(width=360,height=800))
  widths()
  src=p.locator('textarea[readonly]').input_value().splitlines()
  data={}
  for line in src[1:]:
   base,code,use,q=line.split('\t')
   row=data.setdefault((code,use),{})
   row[base]=row.get(base,0)+int(q)
  lines=['\t'.join(map(str,[*key,v.get('ERP','—'),v.get('Омега',''),v.get('ERP',0)-v.get('Омега',0)])) for key,v in reversed(list(data.items()))]
  assert len(lines)==6
  report='\n'.join(lines)
  check=lambda s:ev('s=>reconcile25.check(s)',s)
  assert check(report)==''
  from openpyxl import load_workbook
  from io import BytesIO
  with p.expect_download() as dl:p.locator('#stock25').tap()
  wb=load_workbook(BytesIO(dl.value.path().read_bytes()))
  assert wb.sheetnames==['База'] and wb.active.tables['Stock1'].ref=='A1:D13'
  assert ['\t'.join(map(str,row)) for row in wb.active.values]==src
  sheet=wb.create_sheet('Итог')
  sheet.append(['ПДМ','Назначение','ERP','Омега','Разница'])
  for line in lines:sheet.append([s or None for s in line.split('\t')])
  buf=BytesIO()
  wb.save(buf)
  p.locator('.bookImport summary').tap()
  p.locator('.bookImport input').set_input_files(dict(name='test.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=buf.getvalue()))
  p.locator('.sheetPick button').tap()
  assert check(p.locator('#report25').input_value())==''
  widths()
  # Existing five-column generator must still work.
  import base64
  legacy=ev("""()=>new Promise((resolve,reject)=>{
    const w=new Worker('workbook-worker.js')
    w.onerror=reject
    w.onmessage=({data})=>{if(data.result){resolve(btoa(String.fromCharCode(...data.result)));w.terminate()}}
    w.postMessage({seed:22,level:0})
  })""")
  oldbook=load_workbook(BytesIO(base64.b64decode(legacy)))
  assert len(oldbook.sheetnames)==2 and all(s.max_column==5 and s.max_row==21 for s in oldbook)
  assert check('ПДМ\tНазначение\tERP\tОмега\tРазница\r\n'+report)==''
  assert check('1') is None
  for bad in [report+'\n'+lines[0],report.replace('—','0'),report.replace('-1','1'),report.replace('Сборка','Резерв'),report.replace('15','12'),'\n'.join(lines[:-1])]:
   assert check(bad)
  def submit(text,i):
   p.locator('[name=answer]').fill(text)
   p.locator('[name=pair]').nth(i).check()
   p.locator('#reconForm .primary').tap()
   return p.locator('#miniResult').inner_text()
  assert 'позиций' in submit(lines[0],2)
  assert 'столбца' in submit(report,0)
  ev('window.orig25=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
  assert 'Не удалось' in submit(report,2)
  ev('Storage.prototype.setItem=window.orig25;void 0')
  assert ev(state)==[dict(tries=2,done=None)]
  assert 'Верно' in submit(report,2)
  assert ev(course)==before
  ev("user='separate'")
  assert ev(state)==[]
  ev("user=null")
  go('#progress/0')
  with p.expect_download() as dl:p.locator('button[onclick="portable.download()"]').click()
  saved=json.loads(dl.value.path().read_bytes())
  def restore(v):
   p.locator('#copyFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(v,ensure_ascii=False).encode()})
   with p.expect_navigation():p.locator('dialog[open] .primary').click()
   p.wait_for_selector('#copyFile',state='attached')
  old=copy.deepcopy(saved);del old['mentor']['reconcile25']
  assert saved['mentor']['reconcile25']==[dict(tries=3,done=21000)]
  restore(old)
  assert ev(state)==[]
  restore(saved)
  assert ev(state)==saved['mentor']['reconcile25']
  ev('mentor.today=()=>21006')
  go(link)
  assert not p.locator('#reconForm').count()
  ev('mentor.today=()=>21007')
  go('#home/0')
  assert p.locator('.today-repeat a').get_attribute('href')==link
  p.locator('.mini-switch button').first.tap()
  assert p.locator('.world-today .primary').get_attribute('href')==link
  go('#trainer/repeat')
  p.locator('a[href="'+link+'"]').tap()
  p.wait_for_selector('#reconForm')
  widths()
  assert 'знак' in submit('3',1) or 'порядок' in p.locator('#miniResult').inner_text()
  assert 'столбца' in submit('-3',0)
  assert 'Верно' in submit('−3',1)
  assert ev(state)[1]==dict(tries=3,done=21007)
  assert ev(course)==before
  go('#home/0')
  assert not p.locator('a[href="'+link+'"]').count()
  go(link)
  assert not p.locator('#reconForm').count()
  assert not errors and not external,(errors,external)
  print('PASS 6 pairs, TSV, errors, profile, failed write, JSON, days 6/7, repeat, no XP, 3 widths')
  b.close()
finally:
 server.terminate();server.wait()
