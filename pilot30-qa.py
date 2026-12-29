from pathlib import Path
import os, subprocess
from openpyxl import load_workbook
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
def records(file,name):
 return list(load_workbook(root/(file+'.xlsx'),read_only=True)[name].values)[1:]
a,b=[records('Case_01','База_'+v) for v in 'АБ']
assert [(len(r),sum(x[2] for x in r)) for r in (a,b)]==[(6,44),(6,51)]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
 p=browser.new_page(reduced_motion='reduce',viewport=dict(width=360,height=800))
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 L=p.locator
 def go(route):
  p.goto((root/'index.html').as_uri()+route)
  p.wait_for_selector('.pilot30',state='attached')
 def state():return p.evaluate('JSON.stringify([data,mentor.read(),totals().xp])')
 def fits():
  for theme in ['light','dark']:
   p.evaluate('t=>document.documentElement.dataset.theme=t',theme)
   for w in [360,768,1440]:
    p.set_viewport_size(dict(width=w,height=820))
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(theme,w)
 def paper():
  return subprocess.check_output(['pdftotext','-','-'],input=p.pdf(format='A4')).decode()
 go('#lesson/0')
 before=state()
 for i in range(4):
  if i:L(f'#step{i} .stepTitle').click()
  box=L(f'#body{i} .pilot30')
  box.locator('summary').first.press('Enter')
  for j in range(4 if i==2 else 3):
   box.locator('select').select_option(str(j))
   assert len(box.locator('p').first.inner_text())>45
  fits()
 assert state()==before
 doc=paper()
 assert doc.count("Проверка.")>=4 and "Не вижу кнопку" not in doc
 print("PQ OK")
 assert not errors,errors
 go('#excel/lesson/0')
 before=state()
 L('#step1 .stepTitle').click()
 box=L('#body1 .pilot30:has(.transfer30)')
 box.locator('summary').press('Enter')
 rows=records('Excel_01','База')
 assert p.evaluate('formula25.rows')==list(map(list,rows))
 extra=box.locator('[type=checkbox]').nth(2)
 extra.check()
 box.locator('button').first.click()
 assert 'код с A2' in box.locator('[role=status]').first.inner_text()
 extra.uncheck()
 for i,r in enumerate(rows):
  if r[:2]==('P-101','Сборка'):box.locator('[type=checkbox]').nth(i).check()
 for i,cases in enumerate([[(23,'резерв'),(2,'операции'),(20,'Верно')],[(20,'критерии'),(11,'Сумма верна')],[(2,'Верно')]]):
  for v,msg in cases:
   field=box.locator('input[type=text]').nth(i)
   field.fill(str(v))
   box.locator('button').nth(int(i>0)).click()
   assert field.input_value()==str(v) and msg in box.locator('[role=status]').nth(int(i>0)).inner_text()
 assert state()==before and not L('#body1 .formula code').is_visible()
 fits()
 doc=paper()
 assert 'Какие строки попадут' not in doc and 'отметь строки' in doc
 print('Excel OK')
 src=records('Case_06','Остатки')
 assert len(src)==12 and len(set(x[0] for x in src))==6 and sum(x[2] for x in src)==95
 go('#pivot/1')
 box=L('.pilot30')
 box.locator('summary').press('Enter')
 before=state()
 for i,v,msg in [(0,'Строки','Количество'),(1,'Значения','записи'),(2,'Количество','записи'),(2,'Сумма','Верно')]:
  box.locator('select').nth(i).select_option(label=v)
  box.locator('button').click()
  assert msg in box.locator('[role]').inner_text()
 assert state()==before
 fits()
 assert '95' not in L('.pivotWork').inner_text()
 for i,v in [(0,6),(1,12),(1,95)]:
  L(f'#pv{i}').fill(str(v))
  L(f'#pv{i}').press('Enter')
  if v==12:
   assert 'Сначала проверь' in L('#part1 [role=status]').inner_text()
   assert L('#pv1').input_value()=='12'
 assert 'Объясни' in L('#pivotEnd').inner_text()
 doc=paper()
 assert 'Case_06' in doc and 'Размести код' in doc
 assert not errors,errors
 print('Pivot OK')
 # A single disputed key, one-sided keys, and a genuine zero.
 check=lambda text:p.evaluate('v=>reconcile25.check(v)',text)
 report=['K-41\tСборка\t15\t16\t-1','K-41\tРезерв\t6\t0\t6','K-42\tРемонт\t0\t—\t0','K-43\tСборка\t4\t4\t0','K-44\tРемонт\t9\t9\t0','K-42\tРезерв\t—\t7\t-7']
 assert not check('\n'.join(report))
 for i,source in [(2,'только в ERP'),(5,'только в Омеге'),(0,'в обеих базах')]:
  msg=check('\n'.join(report[:i]+report[i+1:]))
  assert source in msg and ' · ' in msg
 assert 'k-41' in check('\n'.join(report+[report[0]])).lower()
 assert 'нулём' in check('\n'.join(report).replace('—','0'))
 go('#excel/lesson/0')
 L('#step1 .stepTitle').click()
 box=L('#body1 .pilot30:has(.transfer30)')
 box.locator('summary').first.click()
 for i in [0,5]:box.locator('input[type=checkbox]').nth(i).check()
 box.locator('input[type=text]').first.fill('20')
 box.locator('button').first.click()
 L('#body1 .formula summary').click()
 L('#body1 .formula summary').click()
 for i,v in enumerate(['11','2'],1):box.locator('input[type=text]').nth(i).fill(v)
 box.locator('button').nth(1).click()
 extra=box.locator('.transfer30 details')
 extra.locator('summary').click()
 for v,msg in [('17','резерв'),('13','Верно')]:
  extra.locator('input').fill(v)
  extra.locator('button').click()
  assert msg in extra.locator('[role]').inner_text()
 assert not p.evaluate('data[0].independent')
 for i in [0,1]:
  p.evaluate("""i=>{mentor.today=()=>22000+i;mini24State.save(mini24State.items().filter(t=>t.family==='sumifs')[i],'guest',true);render()}""",i)
  assert L('#body1 .world-level').first.evaluate('el=>el.open')==(i==0)
 assert not errors,errors
 print('Adaptive help OK')
 # A guest returning to a partially completed lesson in an older save.
 ev=p.evaluate
 ev("localStorage.clear()")
 p.goto((root/'index.html').as_uri()+'#home/0')
 p.reload()
 main=L('.world-today .primary')
 assert main.get_attribute('href')=='#lesson/0'
 assert 'следующий шаг' in L('.today-reason').inner_text()
 ev("""()=>{const r=clean([],xlLessons);r[0].steps[0]=true;r[0].started=true;localStorage.setItem('xlCourse1',JSON.stringify(r))}""")
 for _ in range(2):
  p.reload()
  assert main.count()==1 and main.get_attribute('href')=='#excel/lesson/0'
  assert 'уже начал' in L('.today-reason').inner_text()
 main.click()
 p.wait_for_selector('#body1:visible')
 ev("location.hash='#home/0'")
 p.wait_for_selector('.today-reason')
 ev("""()=>{mentor.today=()=>22000;mini24State.save(mini24State.items()[0],'guest',true)
  mentor.today=()=>22005
  const m=mentor.read();m.reconcile25=[{tries:1,done:21996}];mentor.write(m);render()}""")
 assert main.get_attribute('href')=='#excel/lesson/0'
 L('.mini-switch button').first.click()
 assert main.get_attribute('href')=='#trainer/mini24/m-composite-02'
 ev("""()=>{const m=mentor.read();m.reconcile25=[{tries:1,done:21992}];mentor.write(m);render()}""")
 L('.mini-switch button').first.click()
 assert main.get_attribute('href')=='#trainer/mini24/reconcile'
 ev("""()=>{Object.assign(data[0],{started:true,verified:true,transfer:true,quiz:false})
  const m=mentor.read();m.cards[0]=[1,21990,0];mentor.write(m);render()}""")
 assert main.get_attribute('href')=='#review/0'
 assert L('.today-repeat a').get_attribute('href')=='#trainer/mini24/reconcile'
 fits()
 assert not errors,errors
 print('Resume, reload, overdue priority, distinct next actions OK')
 # Delayed full report, independently aggregated from the actual displayed TSV.
 ev("""()=>{const m=mentor.read();m.reconcile25=[{tries:1,done:21992},{tries:1,done:22000}];mentor.write(m);location.hash=reconcile25.path}""")
 L('#full30 > summary').click()
 before=state()
 raw=L('#source30').input_value().splitlines()[1:]
 sums={}
 ids=set()
 for line in raw:
  base,code,use,q,batch=line.split('\t')
  assert batch not in ids
  ids.add(batch)
  pair=sums.setdefault((code,use),{})
  pair[base]=pair.get(base,0)+int(q)
 assert len(ids)==12 and len(sums)==6
 result=['\t'.join(map(str,[*key,r.get('ERP','—'),r.get('Омега','—'),r.get('ERP',0)-r.get('Омега',0)])) for key,r in sums.items()]
 answer='\n'.join(reversed(result))
 form=L('#full30 form')
 def submit30(value,msg,ok=False):
  L('#answer30').fill(value)
  form.locator('button').click()
  assert msg in form.locator('[role]').inner_text(),form.locator('[role]').inner_text()
  assert form.locator('details').is_visible()==ok
  assert L('#answer30').input_value()==value
 submit30(answer.replace('12\t10','6\t10'),'E02 и E06')
 submit30(answer.replace('—','0'),'нулём')
 submit30(answer.replace('12\t10\t2','12\t10\t-2'),'знак')
 for i in [i for i,line in enumerate(result) if '—' in line]:
  submit30('\n'.join(result[:i]+result[i+1:]),'только в')
 submit30(answer,'совпадают',True)
 form.locator('summary').press('Enter')
 assert '−4' in form.inner_text()
 fits()
 assert state()==before and not errors,errors
 print('New weekly case: 12 batches, 6 pairs, one-sided rows, zeros, sign, equal batches, no credit OK')
