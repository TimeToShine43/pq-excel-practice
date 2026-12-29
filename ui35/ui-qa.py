"""Standalone browser checks for the 3.5 panel. Requires playwright, PyMuPDF and Chromium."""
import os, threading, functools, tempfile
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import fitz
root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/ui35/preview.html'
answers={'pq:1':[('ПДМ','Назначение'),('AB-007','A B-008'),('AB-007','XY-009')],'excel:2':[('P-007','X-019'),('PD-004','AB-009'),('7','19')]}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote','--single-process'])
    page=browser.new_page(viewport={'width':1366,'height':768})
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url)
    def loc(s):return page.locator(s)
    def step(kind,i):
        loc('#lesson35').select_option(kind);loc('#step35 button').nth(i).click()
        assert loc('.ui35').count()==1
    def calls():return page.evaluate('({...ui35Mock.calls})')
    for kind,vals in answers.items():
        for i,(a,b) in enumerate(vals):
            step(kind,i)
            assert loc('.ui35-primary:visible').count()==1 and not loc('.ui35-locate').is_visible()
            old=calls();loc('.ui35-where').click()
            page.wait_for_function("document.querySelector('.ui35-diagram').naturalWidth>0")
            assert 'не скриншот' in loc('.ui35-caption').inner_text() and calls()==old
            loc('.ui35-btn[type=submit]').click();assert calls()==old
            assert loc('.ui35-input').get_attribute('aria-invalid')=='true'
            loc('.ui35-input').fill('WRONG');loc('.ui35-btn[type=submit]').click()
            assert loc('.ui35-input').input_value()=='WRONG' and not loc('.ui35-next').is_visible()
            loc('.ui35-help-row button').first.click();assert loc('.ui35-hint').is_visible() and not loc('.ui35-solution').is_visible()
            loc('.ui35-input').fill(a);loc('.ui35-input').press('Enter')
            assert loc('.ui35-feedback').get_attribute('data-kind')=='success'
            assert loc('.ui35-next').is_visible() and loc('.ui35-primary:visible').count()==1
            loc('.ui35-next').click();assert loc('.ui35-input').input_value()=='' and not loc('.ui35-next').is_visible()
            loc('.ui35-input').fill(b);loc('.ui35-input').press('Enter')
            assert loc('.ui35-feedback').get_attribute('data-kind')=='success'
            step(kind,i);old=calls();loc('.ui35-help-row button').last.click()
            assert loc('.ui35-solution').is_visible() and loc('.ui35-next').is_visible()
            assert calls()['solution']==old['solution']+1 and calls()['check']==old['check']
            loc('.ui35-next').click();assert not loc('.ui35-solution').is_visible()
    print('PASS six steps × two variants: error retention, hint, explicit solution, no lookup/check side effects')
    assert page.evaluate("""() => {let h=document.createElement('div'),b=document.createElement('p');b.textContent='Base';h.append(b);document.body.append(h);
    const c={id:'pq:1',step:0},a=ui35Mock,d=ui35.mount(h,a,c),e=ui35.mount(h,a,c);d();if(h.querySelectorAll('.ui35').length!==1)return false;
    ui35.mount(h,{...a,version:2},c);if(h.textContent!=='Base')return false;
    ui35.mount(h,{...a,get:()=>null},c);if(h.textContent!=='Base')return false;
    let f=ui35.mount(h,{...a,get:(...x)=>({...a.get(...x),title:'<img onerror=alert(1)>',prompt:'<script>bad</script>'}),check:()=>null},c);
    const t=h.querySelector('.ui35-title').textContent,i=h.querySelector('input');i.value='retained';h.querySelector('form').requestSubmit();
    const ok=t==='<img onerror=alert(1)>'&&i.value==='retained'&&h.querySelector('.ui35-feedback').textContent.includes('недоступна')&&!h.querySelector('.ui35-title img');f();e();h.remove();return ok}""")
    print('PASS lifecycle, unsupported contract, escaped text, failed API input retention')
    out=Path(os.environ.get('UI35_SCREENSHOTS',tempfile.mkdtemp()))
    out.mkdir(parents=True,exist_ok=True)
    for theme in ['dark','light']:
        page.evaluate("(t)=>document.documentElement.dataset.theme=t",theme)
        for w,h in [(1366,768),(1920,1080),(680,768),(360,800)]:
            page.set_viewport_size({'width':w,'height':h})
            for kind,vals in answers.items():
                for i in range(len(vals)):
                    step(kind,i)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),(theme,w,kind,i)
                    assert loc('.ui35-where').bounding_box()['y']<h,(theme,w,kind,i)
                    loc('.ui35-where').focus();page.keyboard.press('Enter')
                    assert loc('.ui35-locate').is_visible()
                    page.wait_for_function("document.querySelector('.ui35-diagram').naturalWidth>0")
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),(theme,w,kind,i,'opened')
                    if w==680:assert loc('.ui35-locate').bounding_box()['y']>=loc('.ui35-practice').bounding_box()['y']
                    assert loc('.ui35-primary:visible').count()==1
                    if (theme,w,kind,i) in [('dark',1366,'pq:1',1),('light',1920,'excel:2',0),('dark',680,'pq:1',2)]:
                        page.screenshot(path=str(out/f'Learning-World-3.5-{theme}-{w}.png'),full_page=True)
    print('PASS 48 layout/theme/width cases, keyboard activation and diagrams')
    page.set_viewport_size({'width':1366,'height':768});step('pq:1',1)
    loc('.ui35-help-row button').last.click()
    page.emulate_media(media='print');pdf=page.pdf(format='A4');doc=fitz.open(stream=pdf,filetype='pdf')
    printed='\n'.join(x.get_text() for x in doc)
    assert len(doc)==1 and 'Признак результата' in printed and 'Готовый ответ' not in printed and 'AB-007' not in printed,printed
    assert not errors,errors
    print('PASS A4 print hides solutions; no browser JS errors')
    browser.close()
server.shutdown()
