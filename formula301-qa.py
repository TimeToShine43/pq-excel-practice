from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 p.set_default_timeout(5000)
 p.goto(Path(__file__).with_name('index.html').resolve().as_uri()+'#excel/lesson/0')
 L=p.locator
 L('#body0').wait_for()
 state=lambda:p.evaluate('JSON.stringify([data,mentor.read(),totals().xp])')
 before=state()
 for j,col in enumerate('CD',1):
  L(f'#step{j} .stepTitle').click()
  box=L(f'#body{j} .refs301')
  box.locator('summary').press('Enter')
  field=box.locator('input')
  def check(s,msg):
   field.fill(s)
   field.press('Enter')
   assert msg in box.locator('[role=status]').inner_text(),(s,box.inner_text())
   assert field.input_value()==s
   assert not L(f'#body{j} .formula code').is_visible()
  formula=p.evaluate('j=>xlLessons[0][j+3][3]',j)
  check(formula,'подходят')
  check(formula.replace('$A$2','A2'),'сдвинется')
  check(formula.replace(';A2',';$A$2'),'закреплён')
  check(formula.replace(';B2',';A2'),'назначения')
  check(formula.replace('$B$2:$B$9','$A$2:$A$9'),'уже проверен')
  check(formula.replace('$B$9','$B$8'),'строки 9')
  check('20','знаком =')
  check('=SUMIFS(1;2,3)','разделитель' if j==1 else 'операции')
  check('=1+1','скобки')
  box.locator('select').select_option(col+'3')
  check(formula,'строки 2')
  check(('=SUMIFS(База!C$2:C$9,' if j==1 else '=COUNTIFS(')+"'База'!B$2:B$9, Итог!$B3, База!$A$2:$A$9,A3)",'подходят')
  for w in [360,768,1440]:
   p.set_viewport_size(dict(width=w,height=820))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert state()==before and not errors,errors
 print('22 checks OK, 3 widths, no solution, unchanged lesson and XP')
