"""Reference oracle, not the site's validator. Run python lab23/test_lab23.py [--print]."""
import csv
import json
import os
import re
import sqlite3
import subprocess
import sys
from pathlib import Path
from decimal import Decimal
from collections import Counter

root = Path(__file__).resolve().parent
script = (root.parent / 'lab23-data.js').read_text(encoding='utf8')
data = json.loads(subprocess.check_output(['node','-e',script+'\nconsole.log(JSON.stringify(lab23Data))']))
case, = data['cases']
steps = case['steps']
assert data['version']==1 and case['id']=='stock-reconcile-01'
assert [s['id'] for s in steps]==['intake','clean','reconcile','refresh','explain']
assert len(steps[3]['checklist'])==len(steps[4]['reflection']['rubric'])==4
assert steps[4]['reflection']['autoGrade'] is False
files=set()
for step in steps:
    assert [h['level'] for h in step['hints']]==[1,2,3]
    assert all(h['text'].strip() for h in step['hints'])
    assert 20<=step['minutes']<=25 and step['skills']
    for f in step['files']:
        p=root.parent/f['url']
        assert p.parent==root and p.is_file()
        files.add(p.name)
assert len(files)==11

def source(name,columns):
    p=root/(name+'.csv')
    assert p.read_bytes().startswith(b'\xef\xbb\xbf')
    with p.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.reader(f,delimiter=';')
        assert next(reader)==columns
        rows=list(reader)
        assert all(len(r)==len(columns) for r in rows)
        return rows

db=sqlite3.connect(':memory:')
db.create_function('norm',1,lambda s:s.strip().upper())
db.executescript('''
CREATE TABLE names(alias TEXT PRIMARY KEY, purpose TEXT);
CREATE TABLE raw(w INT, base TEXT, op TEXT, pdm TEXT, target TEXT, qty INT);
CREATE TABLE draft(p TEXT,n TEXT,a INT,b INT,d INT,PRIMARY KEY(p,n));
''')
db.executemany('INSERT INTO names VALUES (?,?)',source('purposes',['Вариант','Назначение']))
db.executemany('INSERT INTO draft VALUES (?,?,?,?,?)',source('draft',['ПДМ','Назначение','А','Б','Разница']))
for week in (1,2):
    for letter,base in zip('ab','АБ'):
        for op,pdm,target,qty in source(letter+str(week),['Операция','ПДМ','Цель','Количество']):
            db.execute('INSERT INTO raw VALUES (?,?,?,?,?,?)',(week,base,op,pdm,target,int(qty) if qty else None))
db.executescript('''
CREATE VIEW distinct_ops AS SELECT DISTINCT * FROM raw;
CREATE VIEW totals AS
 SELECT w,base,norm(pdm) p,purpose n,sum(qty) q
 FROM distinct_ops JOIN names ON norm(target)=alias WHERE qty IS NOT NULL
 GROUP BY w,base,norm(pdm),purpose;
CREATE VIEW pair AS
 SELECT w,p,n,sum(CASE WHEN base='А' THEN q ELSE 0 END) a,
 sum(CASE WHEN base='Б' THEN q ELSE 0 END) b,
 CASE WHEN count(*)=2 THEN 'Обе' ELSE 'Только '||min(base) END presence
 FROM totals GROUP BY w,p,n;
CREATE VIEW changes AS
 SELECT p,n,coalesce(a,0) a,coalesce(b,0) b,coalesce(b-a,0) d,coalesce(presence,'Нет') side,
 CASE WHEN w IS NULL THEN 'Исчез' WHEN old=1 THEN 'Сохранён' ELSE 'Новый' END status
 FROM (SELECT p,n,min(w) old FROM pair GROUP BY p,n) LEFT JOIN
 (SELECT * FROM pair WHERE w=2) USING(p,n);
''')
def query(sql):
    return [list(row) for row in db.execute(sql)]

assert not query('SELECT * FROM raw LEFT JOIN names ON alias=norm(target) WHERE alias IS NULL')
assert not query('SELECT op FROM distinct_ops GROUP BY w,base,op HAVING count(*)>1')
assert not query('SELECT * FROM draft WHERE d<>b-a')
answers=[
 query("""SELECT base,count(*),count(*)-count(DISTINCT op),
 (SELECT op FROM raw r WHERE r.w=1 AND r.base=t.base GROUP BY op HAVING count(*)>1),
 sum(qty IS NULL),sum(qty=0),(SELECT count(*) FROM totals s WHERE w=1 AND s.base=t.base)
 FROM raw t WHERE w=1 GROUP BY base"""),
 query("SELECT base,p,n,q FROM totals WHERE w=1"),
 query("SELECT p,n,a,b,b-a,presence FROM pair WHERE w=1"),
 query("SELECT * FROM changes"),
 query("""SELECT p,n,c.a,c.b,c.d,c.d-r.d FROM changes c JOIN draft r USING(p,n)
 WHERE c.a<>r.a OR c.b<>r.b OR c.d<>r.d""")
]
assert query("SELECT p,n FROM draft EXCEPT SELECT p,n FROM pair WHERE w=2")==[]
assert query("SELECT p,n FROM pair WHERE w=2 EXCEPT SELECT p,n FROM draft")==[]
assert query("SELECT w,sum(a),sum(b),sum(b-a) FROM pair GROUP BY w ORDER BY w")==[[1,43,46,3],[2,41,43,2]]
assert query("SELECT sum(d) FROM draft")==[[26]]
assert sum(r[-1] for r in answers[-1])==-24
assert Counter(r[-1] for r in answers[3])=={'Новый':2,'Исчез':2,'Сохранён':6}
assert {r[0] for r in answers[3] if r[5].startswith('Только') and r[2]==r[3]==0}=={'P-103','P-105'}

def normalize(value,number):
    if value is None or isinstance(value,bool):
        raise ValueError
    s=str(value).strip()
    if not s:
        raise ValueError
    if not number:
        return s
    s=s.replace('−','-').replace(',','.')
    if not re.fullmatch(r'[+-]?[0-9]+(?:\.0+)?',s):
        raise ValueError
    return int(Decimal(s))

def accepts(spec,headers,rows):
    cols=spec['columns']
    if sorted(headers)!=sorted(cols):
        return False
    def indexed(fields,records):
        result={}
        for row in records:
            if len(row)!=len(fields):
                raise ValueError
            values={k:normalize(v,k in spec['numericColumns']) for k,v in zip(fields,row)}
            key=tuple(values[k] for k in spec['keyColumns'])
            if key in result:
                raise ValueError
            result[key]=values
        return result
    try:
        return indexed(headers,rows)==indexed(cols,spec['expectedRows'])
    except ValueError:
        return False

def examples(i):
    spec=steps[i]['submission']
    cols=spec['columns']
    rows=answers[i]
    assert sorted(rows)==sorted(spec['expectedRows'])
    yield 'exact',True,cols,rows
    alt=[[str(v).replace('-','−')+',00' if isinstance(v,int) else ' '+v+' ' for v in r[::-1]] for r in rows[::-1]]
    yield 'permuted',True,cols[::-1],alt
    yield 'duplicate',False,cols,rows+[rows[0]]
    yield 'missing',False,cols,rows[1:]
    yield 'wrong header',False,['?']+cols[1:],rows
    yield 'empty',False,cols,[]
    def change(row,col,x):
        copy=[r[:] for r in rows]
        copy[row][cols.index(col)]=x
        return copy
    for v in (None,'','0.001','1e2'):
        yield 'invalid number',False,cols,change(0,spec['numericColumns'][0],v)
    if i>=2:
        j=next(j for j,r in enumerate(rows) if r[4])
        yield 'sign',False,cols,change(j,'Разница',-rows[j][4])
    if i in (2,3):
        j=next(j for j,r in enumerate(rows) if r[0]=='P-105')
        yield 'zero is present',False,cols,change(j,'Наличие','Обе')
        yield 'blank for zero',False,cols,change(j,'Б','')
    if i==3:
        for label in ('Исчез','Новый'):
            j=next(j for j,r in enumerate(rows) if r[-1]==label)
            yield label,False,cols,change(j,'Статус','Сохранён')
    if i==4:
        yield 'draft unchanged',False,cols,change(0,'Б',24)
        yield 'correction sign',False,cols,change(0,'Поправка',-rows[0][-1])

counts=Counter()
fixtures=[]
for i,s in enumerate(steps):
    for name,ok,cols,rows in examples(i):
        assert accepts(s['submission'],cols,rows)==ok,(i,name)
        counts[ok]+=1
        fixtures.append(dict(step=s['id'],name=name,valid=ok,columns=cols,rows=rows))
if '--fixtures' in sys.argv:
    print(json.dumps(fixtures,ensure_ascii=False))
    sys.exit()
print('SQL vs JS:',[len(a) for a in answers], 'valid',counts[True],'invalid',counts[False])

if '--print' in sys.argv:
    import fitz
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
        page=browser.new_page()
        page.add_script_tag(content=script)
        assert page.evaluate('lab23Data')==data
        downloaded=set()
        for s in steps:
            page.goto((root/(s['id']+'.html')).as_uri())
            for width in (360,768,1440):
                page.set_viewport_size(dict(width=width,height=900))
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),s['id']
            assert page.locator('a').evaluate_all('a=>a.map(x=>x.getAttribute("href"))')==[
                Path(f['url']).name for f in s['files'] if f['url'].endswith('.csv')]
            for link in page.locator('a').all():
                filename=link.get_attribute('href')
                if filename in downloaded:
                    continue
                with page.expect_download() as download:
                    link.click()
                assert download.value.path().read_bytes()==(root/filename).read_bytes()
                downloaded.add(filename)
            pdf=fitz.open(stream=page.pdf(prefer_css_page_size=True),filetype='pdf')
            assert len(pdf)==1 and 'Учебные данные' in pdf[0].get_text(),s['id']
        assert len(downloaded)==6
        browser.close()
        print('Classic script, five A4 sheets, three widths, download paths OK')
