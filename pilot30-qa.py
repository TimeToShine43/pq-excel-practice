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
 box=L('#body1 .pilot30')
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
