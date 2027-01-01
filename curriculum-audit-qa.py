"""B1: end-to-end local guest result submission and independent workbook audit.
Requires Python playwright, openpyxl, a Chromium executable via CHROMIUM_PATH.
No external traffic, existing user progress, Excel installation or user account.
"""
from pathlib import Path
import collections, csv, io, json, os, socket, subprocess, sys, time
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
root=Path(__file__).resolve().parent
def read(n, sheet=None):
 w=load_workbook(root/(n+'.xlsx'),read_only=True)
 s=w[sheet] if sheet else w.worksheets[0]
 return list(s.values)[1:]
def grouped(rows,keys,amount):
 d=collections.defaultdict(int)
 for row in rows:d[tuple(row[k] for k in keys)]+=row[amount]
 return d
def exact(actual, expected):
 assert sorted(map(tuple,actual))==sorted(map(tuple,expected)),(actual,expected)
def export(rows,sep=';',quote=csv.QUOTE_ALL,ending='\r\n'):
 f=io.StringIO();csv.writer(f,delimiter=sep,quoting=quote,lineterminator=ending).writerows(rows);return f.getvalue()
with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.35)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
  page=b.new_page(viewport={'width':1366,'height':900})
  page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url+'#lesson/0');page.wait_for_function('typeof guide!=="undefined"&&typeof advanced!=="undefined"')
  p,x=page.evaluate('[pqResults,xlResults]')
  a,brows=read('Case_01','База_А'),read('Case_01','База_Б')
  exact(p[0][1:],a+brows)
  exact(p[1][1:],[(k.strip().upper(),g.strip(),n) for k,g,n in read('Case_02')])
  exact(p[2][1:],set(read('Case_03')))
  exact(p[3][1:],[(*k,n) for k,n in grouped(read('Case_04'),[0,1],2).items()])
  aa=grouped(read('Case_05','База_А'),[0,1],2);bb=grouped(read('Case_05','База_Б'),[0,1],2)
  exact(p[4][1:],[(*k,aa.get(k,0),bb.get(k,0),aa.get(k,0)-bb.get(k,0)) for k in aa.keys()|bb.keys()])
  aa=grouped([r for r in read('Case_06') if r[-1]=='А'],[1],2);bb=grouped([r for r in read('Case_06') if r[-1]=='Б'],[1],2)
  exact(p[5][1:],[(*k,aa[k],bb[k],aa[k]+bb[k]) for k in aa])
  src=read('Excel_01','База')
  exact(x[0][1:],[(*r[:2],sum(s[2] for s in src if s[:2]==r[:2]),sum(s[:2]==r[:2] for s in src)) for r in read('Excel_01','Итог')])
  cat={k:n for n,k in read('Excel_02','Каталог')}
  exact(x[1][1:],[(k,cat.get(k,'Не найден')) for k,_ in read('Excel_02','Итог')])
  exact(x[2][1:],[(i,k.strip().upper(),int(n.replace(' ','').replace('\xa0',''))) for i,(k,n) in enumerate(read('Excel_03','Импорт'),1)])
  count=collections.Counter();r=[]
  for k,code,n,*_ in read('Excel_04'):
   count[k]+=1;r.append((k,code,n,count[k],n if count[k]==1 else 0))
  exact(x[3][1:],r)
  r=[]
  for k,stock,reserve,minimum,*_ in read('Excel_05'):
   a=stock-reserve;need=max(0,minimum-a)
   r.append((k,stock,reserve,minimum,a,need,'Проверить' if a<0 else 'Заказ' if need else 'Норма'))
  exact(x[4][1:],r)
  aa=grouped(read('Excel_06','СкладА'),[0,1],2);bb=grouped(read('Excel_06','СкладБ'),[0,1],2)
  exact(x[5][1:],[(*k,aa.get(k,0),bb.get(k,0),aa.get(k,0)-bb.get(k,0),'Только Б' if k not in aa else 'Только А' if k not in bb else 'Разница' if aa[k]!=bb[k] else 'Совпало') for k in aa.keys()|bb.keys()])
  print('12 basic workbook result tables independently recomputed from actual source XLSX',flush=True)
  # Same real parser/checker routes with TSV (literal copy) and quoted CSV; preserve key text.
  for k,suite in enumerate([p,x]):
   for i,table in enumerate(suite):
    record=page.evaluate('''([k,i,t,c])=>{excel=!!k;results=k?xlResults:pqResults;return [compare(t,i),compare(c,i)]}''',[k,i,export(table,'\t'),export(table)])
    assert record==[[],[]],(k,i,record)
  cases=page.evaluate('cases')
  for i,c in enumerate(cases):
   table=c['table'];text=export(table)
   assert page.evaluate('([txt,i])=>audit(txt,cases[i])',[text,i]) is None
   minus=text.replace('"-','"−')
   assert page.evaluate('([txt,i])=>audit(txt,cases[i])',[minus,i]) is None
  checks=page.evaluate('''()=>{
   const t=[['Код','Название','Количество'],['0007','Болт; М8 "А"',1000],['007','A, B',-3]];
   const s='sep=;\\r\\n"Код";"Название";"Количество"\\r\\n"0007";"Болт; М8 ""А""";"1 000"\\r\\n"007";"A, B";"−3"';
   const good=guide.auditTable(s,t,[0],2),
    bad=guide.auditTable(s.replace('0007','7'),t,[0],2),
    missing=guide.auditTable(s.replace('"−3"','""'),t,[0],2),
    hex=guide.auditTable(s.replace('1 000','0x3e8'),t,[0],2),
    malformed=guide.auditTable(s.slice(0,-1),t,[0],2);
   return [good.ok,!bad.ok,!missing.ok,!hex.ok,!!malformed.problem]
  }''')
  assert all(checks),checks
  print('12 main TSV+CSV, 12 solo CSV+Unicode-minus, advanced common parser: quoted text, leading-zero key, empty vs zero, hex and malformed rejection PASS',flush=True)
  # Actual user input/file upload route for a fresh guest, no progress fixture.
  page.reload();page.goto(url+'#practice/0');page.wait_for_selector('#input')
  text=export(p[0])
  for label,blob in [('cp1251.csv',text.encode('cp1251')),('utf16.txt',text.encode('utf-16')),('utf8.csv',text.encode('utf-8-sig'))]:
   page.locator('.filePick input').set_input_files({'name':label,'mimeType':'text/plain','buffer':blob})
   page.wait_for_function('document.querySelector("#feedback").className==="check"')
   assert 'Все строки' in page.locator('#feedback').inner_text()
  page.locator('.filePick input').set_input_files({'name':'wrong.xlsx','mimeType':'application/octet-stream','buffer':b'PK\x03\x04'})
  page.wait_for_function('document.querySelector("#feedback").textContent.includes("Открой XLSX")')
  assert page.evaluate('data[0].verified')
  print('real file input: CP1251, UTF-16 BOM, UTF-8 BOM accepted, XLSX guidance and verified mark retained',flush=True)
  assert not errors,errors
  b.close()
finally:server.terminate()
