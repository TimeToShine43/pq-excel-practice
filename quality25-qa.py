"""Regression tests for the first lessons and previously saved exercise links."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
import os
root=Path(__file__).resolve().parent
book=load_workbook(root/'Excel_01.xlsx',read_only=True)
records=list(book['База'].values)[1:]
target=list(book['Итог'].values)[1][:2]
matches=[i for i,r in enumerate(records,2) if r[:2]==target]
qty=sum(r[2] for r in records if r[:2]==target)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':820},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 p.set_default_timeout(5000)
 p.goto((root/'index.html').as_uri()+'#excel/lesson/0')
 p.wait_for_selector('#body0')
 def go(path):
  p.evaluate("h=>{history.replaceState(null,'',h);return navigate()}",path)
 def fits():
  for width in [360,768,1440]:
   p.set_viewport_size(dict(width=width,height=820))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  p.set_viewport_size(dict(width=360,height=820))
 assert 'Фильтр' in p.locator('#body0 .mapPage:visible').inner_text()
 before=p.evaluate('JSON.stringify([data,mentor.read(),totals().xp])')
 for j in [1,2]:
  p.locator(f'#step{j} .stepTitle').tap()
  box=p.locator(f'#body{j} .arg25')
  box.locator('summary').press('Enter')
  assert not p.locator(f'#body{j} .formula code').is_visible()
  assert [[str(i),*map(str,r)] for i,r in enumerate(records,2)]==[tr.locator('th,td').all_text_contents() for tr in box.locator('tbody tr').all()]
  fields=box.locator('select')
  assert fields.count()==(5 if j==1 else 4)
  box.locator('button').tap()
  assert 'Выбери' in box.locator('[role=status]').inner_text()
  for part,value in enumerate([3,1,1,2,2]):
   if j==2 and part==0:continue
   field=box.locator(f'[data-part="{part}"]')
   field.select_option(index=3 if part in [2,4] else 4)
   box.locator('button').tap()
   assert field.get_attribute('aria-invalid')=='true'
   assert field.evaluate("""el=>el===document.activeElement && el.closest('label').nextElementSibling===document.getElementById(el.getAttribute('aria-describedby'))""")
   field.select_option(index=value)
  box.locator('button').tap()
  assert [int(t) for t in box.locator('.hit th').all_text_contents()]==matches
  assert str(qty if j==1 else len(matches)) in box.locator('[role=status]').inner_text()
  fits()
  fields.first.select_option(index=0)
  assert box.locator('.hit').count()==0
  assert not p.locator(f'#body{j} .formula code').is_visible()
 assert before==p.evaluate('JSON.stringify([data,mentor.read(),totals().xp])')
 print('Excel_01 source rows, 9 field corrections, 2 results, no credit, 3 widths OK')
 go('#lesson/0')
 p.locator('#step1 .stepTitle').click()
 p.locator('#body1 [data-move="1"]').click()
 assert 'Excel 2016 · Импорт данных' in p.locator('#body1 .mapPage:visible').inner_text()
 for lesson in [1,2]:
  go('#lesson/'+str(lesson))
  assert 'Из таблицы' in p.locator('#body0 .mapPage:visible').inner_text()
  p.locator('#body0 [data-move="1"]').tap()
  assert 'Редактор Power Query' in p.locator('#body0 .mapPage:visible').inner_text()
  fits()
 print('Excel/PQ transitions OK')
 go('#trainer/mini24/m-composite-01')
 p.evaluate("mentor.today=()=>21000;mini24State.save(mini24Data.items[0],'guest',true);render()")
 assert not p.locator('#miniCard .primary').count()
 p.evaluate("mentor.today=()=>21001;render()")
 p.locator('#miniCard .primary').tap()
 p.wait_for_selector('#miniForm')
 assert p.url.endswith('m-composite-02')
 assert not errors,errors
 print('Saved link before and after due date OK')
 b.close()
