# Run: python -m pip install playwright openpyxl; python -m playwright install chromium; python astra-qa.py
# Optional CHROMIUM_PATH for an installed browser. Local only; isolated guest profile.
import json, pathlib, subprocess, time, sys, os, socket
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
from io import BytesIO
root=pathlib.Path(__file__).resolve().parent
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
  ctx=b.new_context(viewport={'width':1366,'height':900}); page=ctx.new_page(); errors=[]
  page.on('pageerror', lambda e: errors.append(str(e)))
  # Block remote requests; site works for a guest and no publication/auth calls.
  page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
  page.goto(url+'#home/0'); page.wait_for_function('typeof advanced !== "undefined" && document.querySelector("main").innerHTML.length > 10')
  print('Initial route OK:',page.title(),flush=True)
  assert not errors,errors
  page.evaluate('''() => {let done=(l)=>l.map(x=>({steps:Array(x.length-4).fill(true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,misses:0,errors:0}));localStorage.setItem('pqCourse1',JSON.stringify(done(pqLessons)));localStorage.setItem('xlCourse1',JSON.stringify(done(xlLessons)));localStorage.setItem('pivot-1:guest',JSON.stringify(pivotCases.map(()=>({steps:2,errors:0}))));localStorage.setItem('labs-1:guest',JSON.stringify(lab.cases.map(()=>({passed:true,errors:0}))));localStorage.setItem('project-1:guest',JSON.stringify([1,1,1,1,1]));let v=mentor.read();v.advanced=v.advanced.map(()=>[1,1,0,100,mentor.today()]);v.finalStep=5;mentor.write(v)}''')
  page.reload();page.wait_for_function('campaign.state().count===46')
  print('Prepared saved route:',page.evaluate('campaign.state().count+advanced.count()'),flush=True)
  urls=page.evaluate('campaign.state().list.map(x=>x.base).concat(Array.from({length:44},(_,i)=>"#advanced/"+(i+1)))')
  cat=page.evaluate('skillCatalog.items')
  routes=[]
  for u in urls:
   page.evaluate('(h)=>{history.replaceState(null,"",h);navigate()}',u)
   routes.append(page.evaluate("""()=>{let m=document.querySelector('main');return [document.title,m.innerText,m.textContent,Array.from(m.querySelectorAll('details')).length]}"""))
  assert not errors,errors
  import re
  assert len(urls)==len(cat)==len(routes)==len(set(urls))==len(set(t for t,*_ in routes))==90
  seen=set()
  for i,(x,u,(t,v,a,d)) in enumerate(zip(cat,urls,routes),1):
   k,n=x['id'].split(':'); n=int(n)
   assert u==dict(pq=f'#lesson/{n}',excel=f'#excel/lesson/{n}',pivot=f'#pivot/{n+1}',dax=f'#lab/{n+1}',sql=f'#lab/{n+6}',project=f'#project/{n+1}',advanced=f'#advanced/{n+1}')[k],u
   assert x['id'] not in seen and set(x['dependsOn'])<=seen and x['minutes'] in (20,25) and x['goal'] and x['skills']
   seen.add(x['id'])
   assert re.search(fr'Урок 0?{i} из 90\b',v),u
   assert d and re.search('провер',a,re.I) and re.search('подсказ|помощь|решени|принцип',a,re.I),u
   assert not re.search('=(ВПР|ЕСЛИ|СУММ|ИНДЕКС|СЧЁТ)',v),u
  print('90 unique lessons, labels, IDs, prerequisites, help/check text OK')
  if '--report' in sys.argv:
   with open(root/'AUDIT-90.md','w',encoding='utf8') as f:
    print('''# Аудит 90 занятий · 2.6
Исходная версия 058f2506. В 46 первых уроках счётчик показывал «из 46», затем «из 90». В рабочей ветке исправлена только подпись. Границы этапов и расчёт прогресса сохранены.

Проверка в Chromium на синтетическом завершённом профиле. Уникальность адресов и заголовков, порядок зависимостей, номер урока, цель и время в каталоге, наличие раскрываемых блоков и упоминаний помощи и проверки. Искали видимые готовые формулы с префиксами ВПР, ЕСЛИ, СУММ, ИНДЕКС и СЧЁТ. Минуты плановые. Это проверка структуры. Смысловую уникальность всех упражнений, доступность каждой команды Excel и фактическую длительность она не доказывает.

## Выбор следующей задачи

- 47, 48, 52 и 53 уже покрывают ведущие нули, пробелы, ошибки количества и дубли.
- 66 объединяет выгрузки с разным составом полей. 70 добавляет третий CSV одинаковой структуры и группирует по ПДМ.
- Новый кейс объединяет смену названий и порядка полей, проверку ошибок и замену файлов с той же парой имён. Два контрольных среза и отдельная самопроверка обновления. В основной маршрут не добавляется.

| № | ID | Урок | Адрес | Мин | Зависит от |
|---|---|---|---|---|---|''',file=f)
    for i,(x,u,(t,*_)) in enumerate(zip(cat,urls,routes),1):
     print('|',i,'|',x['id'],'|',t.split(' · ')[0],'|',u,'|',x['minutes'],'|',', '.join(x['dependsOn']) or '—','|',file=f)
finally:
 server.terminate();server.wait()
