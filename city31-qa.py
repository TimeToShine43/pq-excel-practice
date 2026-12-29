"""Isolated guest profile, pilot tasks and original course checks."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=360,height=820),reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 p.set_default_timeout(5000)
 p.goto(Path(__file__).with_name('index.html').resolve().as_uri()+'#home/0')
 L=p.locator
 ev=p.evaluate
 def go(h):ev('h=>{history.replaceState(null,"",h);return navigate()}',h)
 def score():return ev('JSON.stringify([campaign.state().count,credits(),totals().xp,goal.before()])')
 def fits():
  for theme in ['light','dark']:
   ev('t=>document.documentElement.dataset.theme=t',theme)
   for w in [360,768,1440]:
    p.set_viewport_size(dict(width=w,height=820))
    assert ev('document.documentElement.scrollWidth<=innerWidth'),(theme,w)
 def mission(name,path):
  assert L('.world-today h2').first.inner_text()==name
  assert L('.world-today .primary').get_attribute('href')==path
  L('.journal31').click()
  assert L('.nowQuest h3').inner_text()==name
  assert L('.nowQuest .primary').get_attribute('href')==path
  L('.nowQuest button').press('Enter')
  p.wait_for_selector('[data-district="0"]:focus')
  assert not L('dialog[open]').count()
 start=score()
 mission('Вернуть вторую базу','#lesson/0')
 assert '95' not in L('.terminal31').inner_text()
 fits()
 assert start==score()
 for xl in [False,True]:
  prefix='#excel/' if xl else '#'
  if xl:mission('Отделить сборку от резерва','#excel/lesson/0')
  go(prefix+'lesson/0')
  ev('data[0].steps.fill(true);data[0].done=true;save()')
  go(prefix+'practice/0')
  ev("document.querySelector('#input').value='x';validateSheet()")
  assert not L('.questPop').count()
  ev(r"document.querySelector('#input').value=results[0].map(r=>r.join('\t')).join('\n');validateSheet()")
  assert L('.result31').count()==1,(errors,L('#feedback').inner_text()[:100])
  assert ('резерв' if xl else '95') in L('.result31').inner_text()
  assert L('.questPop a').last.get_attribute('href')==prefix+'solo/0'
  snapshot=score()
  if not xl:
   L('.questPop .journal31').click()
   L('.nowQuest button').click()
   p.wait_for_selector('[data-district="0"]:focus')
   assert L('.terminal31').get_attribute('data-state')=='joined'
   assert '95' in L('.terminal31').inner_text()
   go('#practice/0')
   ev(r"document.querySelector('#input').value=results[0].map(r=>r.join('\t')).join('\n')")
  else:L('.questPop button').first.click()
  ev('validateSheet()')
  assert score()==snapshot and not L('.questPop').count()
  ev('data[0].transfer=true;data[0].quiz=true;save()')
  go('#home/0')
 mission('Объяснить общий итог','#pivot/1')
 go('#pivot/1')
 for i,v in enumerate(['6','95']):
  L('#pv'+str(i)).fill(v)
  L('#pv'+str(i)).press('Enter')
  assert L('.questPop').count()==1
 assert 'Центр подготовки' in L('.result31').inner_text()
 go('#home/0')
 assert L('.terminal31').get_attribute('data-state')=='done'
 assert L('[data-district="1"]').get_attribute('aria-pressed')=='true'
 snap=score()
 loc=L('#world-location').get_attribute('style')
 L('[data-district="0"]').click()
 assert loc==L('#world-location').get_attribute('style')
 assert score()==snap
 fits()
 p.reload()
 assert L('.terminal31').get_attribute('data-state')=='done'
 assert score()==snap and not L('.questPop').count()
 assert not errors,errors
 print('Terminal q1/x1/p1, task links, map focus, real table checks, repeat, XP, badges and reload OK')
