"""Run from the course root with Playwright, PyMuPDF, openpyxl and git."""
import os, json, subprocess, tempfile
from pathlib import Path
import fitz
from openpyxl import load_workbook
from playwright.sync_api import sync_playwright

def read(name):
    return Path(name).read_text(encoding="utf-8")

def rows(file):
    return [list(sheet.values)[1:] for sheet in load_workbook(file+'.xlsx')]

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-gpu'])
    page=browser.new_page()
    page.goto(Path('pq-2016.html').resolve().as_uri())
    for w in [360,768,1366]:
        page.set_viewport_size(dict(width=w,height=900))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),w
    books=page.locator('a[download]').evaluate_all('a=>a.map(x=>x.getAttribute("href"))')
    assert len(set(books))==12
    for book in books:
        assert load_workbook(book).worksheets[0].tables
    pdf=fitz.open(stream=page.pdf(prefer_css_page_size=True),filetype='pdf')
    assert len(pdf)==6,len(pdf)
    for i,p in enumerate(pdf,1):
        assert f'Case_0{i}.xlsx' in p.get_text() and f'Practice_PQ_{i}.xlsx' in p.get_text(),p.get_text()[:100]
    print('6 print pages, 3 widths, 12 books')
    for f in ['skill-catalog','lessons','results','excel','pivot-cases','sql-data','advanced-data']:
        page.add_script_tag(content=read(f+'.js'))
    items=page.evaluate('window.skillCatalog.items')
    assert page.evaluate('skillCatalog.version')==1
    known=set()
    for item in items:
        assert item['goal'] and item['skills'] and 20<=item['minutes']<=25
        assert set(item['dependsOn'])<=known and item['id'] not in known
        known.add(item['id'])
    assert known=={f'{k}:{i}' for k,n in dict(pq=6,excel=6,pivot=16,dax=5,sql=8,project=5,advanced=44).items() for i in range(n)}
    assert items[33]['id']=='sql:0'
    print('90 ids and prerequisite order')
    result=page.evaluate('pqResults')
    a,b=rows('Case_01')
    assert sorted(a+b)==sorted(map(tuple,result[0][1:]))
    assert [sum(r[2] for r in data) for data in [a,b]]==[44,51]
    assert sorted((x.strip().upper(),y.strip(),z) for x,y,z in rows('Case_02')[0])==sorted(map(tuple,result[1][1:]))
    assert sorted(set(rows('Case_03')[0]))==sorted(map(tuple,result[2][1:]))
    target,source=rows('Excel_01')
    for (x,y,*_),expected in zip(target,page.evaluate('xlResults[0].slice(1)'),strict=True):
        nums=[n for u,v,n in source if (x,y)==(u,v)]
        assert [x,y,sum(nums),len(nums)]==expected
    stock=rows('Case_06')[0]
    assert [len(set(r[0] for r in stock)),sum(r[2] for r in stock)]==page.evaluate('[pivotCases[0][6],pivotCases[0][10]]')
    assert page.evaluate('''() => {
      const a=advancedData[0], src=a.source['Коды'].slice(1)
      return a.table.slice(1).every(([k,n])=>src.filter(r=>r[0]===k).reduce((s,r)=>s+r[2],0)===n)
    }''')
    print('PQ 1–3, Excel 1, pivot 1, advanced 1: source totals match')
    # Exercise the integration on a temporary copy only.
    path=Path(tmp)/'guide.js'
    path.write_text(read('guide.js'))
    if 'workbookAdvice(' not in path.read_text():
        subprocess.run(['git','apply',str(Path('astra-feedback.patch').resolve())],cwd=tmp,check=True)
    page.add_script_tag(content=path.read_text())
    page.evaluate("""() => {
      document.body.innerHTML='<textarea id="input"></textarea><div id="feedback"></div>'
      window.page=1
      function test(x,i,edit,fragment){
        window.id=i;window.excel=x;window.results=x?xlResults:pqResults
        const rows=structuredClone(results[i]);edit(rows)
        const f=document.getElementById('feedback')
        f.textContent='';f.className='warn'
        document.getElementById('input').value=rows.map(r=>r.join('\\t')).join('\\n')
        guide.feedback()
        if(!f.textContent.includes(fragment))throw Error(fragment+' '+f.textContent)
      }
      test(true,0,r=>r[1][2]=23,'резерв')
      test(false,4,r=>r.push(r[1]),'При слиянии')
      test(false,4,r=>r[1][4]*=-1,'Знак')
      test(false,4,r=>r.pop(),'полное внешнее')
      test(true,0,r=>r[6][3]=0,'D7')
      test(false,4,r=>r[5][3]='','null')
      if(workbookAdvice('pq:4',{ok:true})!=='')throw Error('false alarm')
    }""")
    print('6 targeted corrections and correct-answer guard')
    browser.close()
