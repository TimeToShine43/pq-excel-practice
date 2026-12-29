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
  from openpyxl import load_workbook
  from io import BytesIO
  from collections import Counter
  book=load_workbook('Boss_XL.xlsx',read_only=True)
  rows=list(book['Остатки'].values)[1:]
  total=sum(x[2] for x in rows)
  assembly=[r for r in rows if r[1]=='Сборка']
  answers=[total,len(set(x[0] for x in rows)),sum(x[2]-x[3] for x in assembly),
    sum(x[2] for x in rows if x[:2]==('P-118','Ремонт')),round(100*sum(x[2] for x in assembly)/total,2)]
  assert answers==ev('lab.cases.slice(0,5).map(x=>x[5])'),answers
  groups,share=ev('advanced.cases.slice(30,32)')
  lookup=dict(groups['source']['Каталог'][1:])
  counts=Counter()
  for code,_,qty in groups['source']['Остатки'][1:]:counts[lookup[code]]+=qty
  assert counts==dict(groups['table'][1:])
  counts=Counter()
  for _,store,qty in share['source']['Остатки'][1:]:counts[store]+=qty
  assert [[k,v,100*v/sum(counts.values())] for k,v in sorted(counts.items())]==share['table'][1:]
  print('DAX and model: 5000 rows, 5 measures and 2 advanced answer tables OK')
  # Both anti-join formulations must match on the visible and control dataset.
  checks=ev("""async()=>{const run=query=>new Promise((resolve,reject)=>{
    const w=new Worker('query-worker.js?v=27')
    w.onmessage=e=>{w.terminate();resolve(e.data.issue||'')}
    w.onerror=reject;w.postMessage({i:5,query})
  })
  const q=advanced.cases[36].reference
  return [await run(q),await run(q.replace(' AND b.purpose=a.purpose',''))]}""")
  assert not checks[0] and checks[1],checks
  before='JSON.stringify([campaign.state().count,advanced.count(),totals().xp,mentor.read().folder26,mentor.read().lab23,mentor.read().mini24])'
  baseline=ev(before)
  link='#trainer/model27/'
  state='mentor.read().model27'
  go(link+'sql')
  assert not p.locator('#check27').count()
  go('#trainer/home')
  p.locator('a[href="'+link+'excel"]').tap()
  p.wait_for_selector('#download27')
  def checkWidth():
   assert not p.locator('.model27 details[open]').count()
   p.locator('.model27 details').evaluate_all('ds=>ds.forEach(d=>d.open=true)')
   for w in [360,768,1440]:
    p.set_viewport_size(dict(width=w,height=800))
    fits()
   p.set_viewport_size(dict(width=360,height=800))
  checkWidth()
  with p.expect_download() as dl:p.locator('#download27').tap()
  wb=load_workbook(BytesIO(dl.value.path().read_bytes()))
  assert wb.sheetnames==['Заявки','Выдачи','Итог']
  assert [list(s.tables) for s in wb]==[['Input1'],['Input2'],[]]
  def compute(orders,issues):
   shipped=Counter();need=Counter();left=Counter()
   for code,n in issues:shipped[code]+=n
   for code,k,n in orders:
    need[k]+=n
    left[k]+=max(0,n-shipped[code])
   return [[k,need[k],left[k]] for k in sorted(need)]
  result=compute(list(wb['Заявки'].values)[1:],list(wb['Выдачи'].values)[1:])
  assert result==sorted(ev('model27Data.submission.expectedRows'))
  header=list(next(wb['Итог'].values))
  def fillExcel(table):
   p.locator('#answer27').fill('\n'.join('\t'.join(map(str,row)) for row in [header]+table))
   p.locator('#check27').tap()
  for bad in [result[:-1],result+result[:1],[*result[:-1],['Сборка',18,2]]]:
   fillExcel(bad)
   assert ev(state)==0 and 'Совпало' in p.locator('#miniResult').inner_text()
  ev('window.orig27=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};void 0')
  fillExcel(result)
  assert ev(state)==0 and 'не удалось' in p.locator('#miniResult').inner_text()
  ev('Storage.prototype.setItem=window.orig27;void 0')
  for row in result:wb['Итог'].append(row)
  buf=BytesIO();wb.save(buf)
  p.locator('.bookImport input').set_input_files(dict(name='test.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=buf.getvalue()))
  p.locator('.sheetPick button').tap()
  p.locator('#check27').tap()
  assert ev(state)==1
  p.reload();p.wait_for_selector('#check27')
  assert ev(state)==1
  go(link+'sql')
  checkWidth()
  def query(q):
   p.locator('#answer27').fill(q)
   p.locator('#check27').tap()
   p.wait_for_function('!document.querySelector("#check27").disabled',timeout=15000)
   return p.locator('#miniResult').inner_text()
  good=ev('model27Data.query')
  for q in ['select 1','select oops from orders',good.replace('LEFT JOIN','JOIN'),good.replace('SUM(qty)','SUM(DISTINCT qty)'),good.replace('SUM(MAX(0, o.need - COALESCE(s.shipped, 0)))','MAX(0,SUM(o.need)-SUM(COALESCE(s.shipped,0)))')]:
   assert query(q) and ev(state)==1,q
  fixed=' UNION ALL '.join(f"SELECT '{k}' AS purpose,{v} AS requested,{z} AS remaining" for k,v,z in result)
  assert 'другой выгрузке' in query(fixed) and ev(state)==1
  assert 'обе проверки' in query(good) and ev(state)==2
  alt="""SELECT purpose, SUM(need) requested, SUM(MAX(0, need - IFNULL((SELECT SUM(qty) FROM issues i WHERE i.order_id=o.order_id),0))) remaining FROM orders o GROUP BY purpose"""
  assert 'обе проверки' in query(alt)
  hidden=ev('model27Data.control')
  assert compute(**hidden)==[['Резерв',4,4],['Ремонт',10,5],['Сборка',12,6]]
  assert ev(before)==baseline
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
  old=copy.deepcopy(saved);del old['mentor']['model27']
  restore(old)
  assert ev(state)==0
  restore(saved)
  assert ev(state)==2
  assert not errors and not external,(errors,external)
  print('PASS XLSX, TSV, SQLite WASM, 2 correct and 6 incorrect queries, JSON, widths, XP, storage')
  b.close()
finally:
 server.terminate();server.wait()
