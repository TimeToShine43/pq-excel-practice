"""Actual browser and synthetic local profiles. No live Supabase access.

CHROMIUM_PATH=/path/to/chromium python guest-migration-qa.py
"""
import copy, json, os, threading, functools
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
# Plain synthetic identities, deterministic passwords; no real user data.
uids={k:f'00000000-0000-4000-8000-{i:012d}' for i,k in enumerate(['fresh','remote','local','quota','preflight','retry','other','cancel','art-quota'],1)}
tables={k:{} for k in ('pq_devices','excel_devices','practice_outfits','practice_rewards')}
requests=[];unexpected=[];fail_get=set();fail_post=set()
cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,prefer','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
def reply(route,value,status=200):
    route.fulfill(status=status,content_type='application/json',headers=cors,body='' if status==204 else json.dumps(value))
def intercept(route):
    req=route.request
    if req.url.startswith(url): route.continue_();return
    u=urlsplit(req.url);path=u.path;query=parse_qs(u.query)
    if u.scheme!='https' or not u.netloc.endswith('.supabase.co'):
        unexpected.append(req.url);route.abort();return
    if req.method=='OPTIONS':reply(route,{},204);return
    uid=req.headers.get('authorization','').replace('Bearer mock-','')
    if path=='/auth/v1/token':
        mail=req.post_data_json['email'];name=mail.split('@')[0]
        if name not in uids:
            unexpected.append(path);reply(route,{},401);return
        owner=uids[name]
        reply(route,{'user':{'id':owner,'email':mail},'access_token':'mock-'+owner,'refresh_token':'mock-refresh','expires_in':3600});return
    if path=='/auth/v1/logout':
        reply(route,{},204);return
    assert uid in uids.values(),(uid,path)
    if path=='/rest/v1/lw_private_art' and req.method=='GET':
        requests.append((uid,'art',req.method,None));reply(route,[]);return
    if path.startswith('/rest/v1/'):
        table=path.rsplit('/',1)[1]
        if table not in tables:
            unexpected.append((path,req.method));reply(route,{},404);return
        value=req.post_data_json if req.method=='POST' else None
        requests.append((uid,table,req.method,copy.deepcopy(value)))
        if req.method=='GET':
            assert query.get('owner',[f'eq.{uid}'])==[f'eq.{uid}'],(uid,query)
            if (uid,table) in fail_get:reply(route,{},503);return
            reply(route,list(tables[table].get(uid,{}).values()));return
        if req.method=='POST':
            if (uid,table) in fail_post:reply(route,{},503);return
            vals=value if isinstance(value,list) else [value]
            rows=tables[table].setdefault(uid,{})
            for v in vals:
                assert v['owner']==uid,(v,uid)
                if table.endswith('_devices'): rows[v['device']]={'device':v['device'],'lessons':v['lessons']}
                elif table=='practice_outfits':rows['gear']={'gear':v['gear']}
                elif table=='practice_rewards':rows[v['item']]={'item':v['item']}
            reply(route,{},204);return
    unexpected.append((req.url,req.method));route.abort()
# Full valid local fixture: normalized courses and every durable feature. Most
# states are generated at their actual schema boundaries, not patched into UI.
SEED="""() => {
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v)), d=mentor.today()
 const rows=defs=>clean(defs.map((x,i)=>({steps:x.slice(3,-1).map(()=>true),started:true,verified:true,done:true,transfer:true,quiz:true,independent:true,hinted:i%2===0,misses:i+1,errors:i+2})),defs)
 const pq=rows(pqLessons),xl=rows(xlLessons);xl[0].errors=17;
 write('pqCourse1',pq);write('xlCourse1',xl)
 write('pivot-1:guest',pivotCases.map((x,i)=>({steps:2,errors:i+1})))
 write('labs-1:guest',lab.cases.map((x,i)=>({passed:true,errors:i+3})))
 write('project-1:guest',[1,1,1,1,1])
 write('fox-v1:guest',{gear:[6,5,4,3],pending:false})
 write('trophies-v1:guest',[0,1,2,3,4,5,6,7,8,9])
 write('journal-1:guest',{skin:4,log:{xa0:{total:733,ongoing:29,last:704,best:600,runs:2},a44:{total:120,ongoing:0,last:120,best:120,runs:1}}})
 const v=mentor.read();v.career34=5;v.office33=[8,13,15];v.team32={done:[3,3,3,3,3],quiet:true,pin:2};v.folder26=3;v.model27=2;v.reconcile25=[{tries:3,done:d-8},{tries:2,done:d}]
 v.world={outfit:[0,0,0,0],companion:4,preset:5,pin29:7};v.finalStep=5;v.bosses=255;v.badge=8;v.sky=8;v.extension=63;v.aura=6;v.decor=3;v.unlocked=7
 v.advanced=v.advanced.map((x,i)=>[1,i+1,i%2,100,d-3]);v.recall=v.recall.map((x,i)=>[2,d+3,i,1,100]);v.cards=v.cards.map((x,i)=>[1,d+1,i]);v.drills=v.drills.map((x,i)=>[2,1,i,4]);v.goalDays=[[d-1,15],[d,40]]
 v.assess=v.assess.map((x,i)=>({attempts:2,first:50,latest:100,day:d,errors:[1,0,0,0,0],open:[0],method:i%2===0}))
 v.history=[{kind:1,seed:1234,level:2,misses:1,seconds:145,mode:1,hint:0,date:d-1,first:80}]
 v.active={kind:0,seed:4321,level:3,misses:1,seconds:60,mode:0,hint:1,date:d,first:50}
 v.transferPractice=Object.fromEntries(transferProgress.ids.map((k,i)=>[k,{attempts:2,firstScore:30,lastScore:100,maxHint:i%2,firstSuccess:i%2?'assisted':'independent',successDay:d,lastDay:d}]))
 v.mini24=Object.fromEntries(mini24State.items().map((item,i)=>{let day=d-(i%2?0:3),rec={day,ok:true,help:false};return [item.id,{attempts:1,hints:0,pending:false,first:rec,last:rec,success:rec,rank:1,due:day+1,gap:0}]}))
 v.lab23={[lab23State.caseId]:Object.fromEntries(lab23State.steps.map((k,i)=>[k,{attempts:2,maxHint:i%2,firstSuccess:i%2?'assisted':'independent',successDay:d,lastCheck:'pass',lastDay:d,selfReviewed:true,reviewed:['synthetic-check'],note:'QA note '+i,minutes:20+i,startedDay:d-1,updatedDay:d}]))}
 if(!mentor.write(v))throw Error('fixture rejected')
 localStorage.setItem('practice.theme','dark')
 const image=color=>{let c=document.createElement('canvas');c.width=16;c.height=16;let g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,16,16);return c.toDataURL('image/png')};
 localStorage.setItem('learning-world-art:outfit-0:guest',image('red'));localStorage.setItem('learning-world-art:companion-0:guest',image('blue'))
 localStorage.setItem('practice.saved','2026-01-01T10:00:00.000Z')
}"""
def raw(page):
    return page.evaluate("Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))")
def guest_raw(page):
    return {k:v for k,v in raw(page).items() if k.endswith(':guest') or k in ('pqCourse1','xlCourse1')}
def account_raw(page,uid):
    return {k:v for k,v in raw(page).items() if k.endswith(':'+uid)}
def remote_snapshot(uid):
    return copy.deepcopy({k:v.get(uid,{}) for k,v in tables.items()})
def course_post_count(uid):
    return len([r for r in requests if r[0]==uid and r[1].endswith('_devices') and r[2]=='POST'])
def backup(page):
    if page.locator('#accountBox').evaluate('e=>e.open'):page.keyboard.press('Escape')
    page.evaluate("location.hash='#progress/0'");page.wait_for_selector('button[onclick="portable.download()"]')
    with page.expect_download() as dl:page.locator('button[onclick="portable.download()"]').click()
    saved=json.loads(dl.value.path().read_bytes());saved.pop('created',None)
    assert 'data:image' not in json.dumps(saved)
    return saved
def login(page,name):
    if not page.locator('#accountBox').evaluate('e=>e.open'):page.locator('#account').click()
    page.locator('#cloud input[type=email]').fill(name+'@example.invalid')
    page.locator('#cloud input[type=password]').fill('synthetic-password')
    page.locator('#cloud button.primary').click()
def logout(page):
    if not page.locator('#accountBox').evaluate('e=>e.open'):page.locator('#account').click()
    page.locator('#cloud button').filter(has_text='Выйти').click()
    page.wait_for_function('user===null')

def drive():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
        page=browser.new_page(viewport={'width':1366,'height':768},accept_downloads=True,reduced_motion='reduce')
        page.set_default_timeout(10000)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',intercept)
        L=page.locator
        def go(h):
            page.evaluate("h=>{location.hash=h}",h);page.wait_for_function('document.querySelector("main").textContent.length>20')
        def modal():
            L('#guestMigrationDialog[open]').wait_for()
            assert L('#guestMigrationSummary').is_visible()
            assert L('#guestMigrationConfirm').is_visible()
            assert L('#guestMigrationCancel').is_visible()
            assert L('#guestMigrationDialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        def dismiss_migration():
            if L('#guestMigrationDialog[open]').count():
                if L('#guestMigrationCancel').is_visible():L('#guestMigrationCancel').click()
                else:page.keyboard.press('Escape')
        def wait_user(uid):
            page.wait_for_function('uid=>user===uid',arg=uid)
        def migrated(uid):
            return page.evaluate('uid=>guestMigrationLocal.isMigrated(uid)',uid)
        def status():
            return page.evaluate("""()=>['guestMigrationStatus','guestMigrationAccountStatus','cloudStatus'].map(id=>document.getElementById(id)?.textContent||'').join(' | ')""")
        def wait_sync(uid):
            page.wait_for_function("""uid=>['pq:','xl:'].every(k=>{const x=JSON.parse(localStorage.getItem(k+uid)||'null');return x&&x.dirty===false})""",arg=uid)
        def target_courses(uid,source,dirty=None):
            state=account_raw(page,uid)
            for k,field in [('pq:','pq'),('xl:','xl')]:
                cache=json.loads(state[k+uid]);assert cache['lessons']==source[field]
                if dirty is not None:assert cache['dirty'] is dirty,(k,cache['dirty'])
                assert cache['device']
            return tuple(json.loads(state[k+uid])['device'] for k in ('pq:','xl:'))
        def assert_cloud(uid,source,devices):
            for table,field,device in [('pq_devices','pq',devices[0]),('excel_devices','xl',devices[1])]:
                rows=tables[table][uid];assert device in rows,(table,rows.keys())
                assert rows[device]['lessons']==source[field]
                # Prior initialized-but-empty rows remain harmless. No second
                # populated device is allowed: it would duplicate error counts.
                for k,row in rows.items():
                    if k==device:continue
                    assert all(not any(x.get('steps',[])) and not any(x.get(f,False) for f in ('done','started','verified','quiz','hinted','transfer','independent','errors','misses')) for x in row['lessons']),row
        def compare_local(uid,source):
            state=account_raw(page,uid)
            for prefix,field in [('mentor-1:','mentor'),('pivot-1:','pivot'),('journal-1:','journal'),('labs-1:','labs'),('project-1:','project'),('trophies-v1:','ledger')]:
                assert json.loads(state[prefix+uid])==source[field],(prefix,uid)
            assert json.loads(state['fox-v1:'+uid])['gear']==source['gear']
            assert state['learning-world-art:outfit-0:'+uid]==guest['learning-world-art:outfit-0:guest']
            assert state['learning-world-art:companion-0:'+uid]==(own_art if uid==uids['fresh'] else guest['learning-world-art:companion-0:guest'])
        page.goto(url+'#home/0');page.wait_for_selector('.world-today');page.evaluate(SEED);page.reload()
        source=backup(page);guest=guest_raw(page);xp=page.evaluate('totals().xp')
        assert page.evaluate('[campaign.state().count,advanced.count(),Object.keys(mentor.read().transferPractice).length,Object.keys(mentor.read().mini24).length,lab23State.confirmed(mentor.read().lab23)]')==[46,44,29,8,5]
        # Independent account bytes are deliberately nonempty and must never be touched.
        page.evaluate("""uid=>{localStorage.setItem('mentor-1:'+uid,localStorage.getItem('mentor-1:guest'));localStorage.setItem('learning-world-art:outfit-0:'+uid,'data:image/png;base64,AAAA')}""",uids['other'])
        other=account_raw(page,uids['other'])
        own_art=page.evaluate("uid=>{const c=document.createElement('canvas');c.width=c.height=16;let g=c.getContext('2d');g.fillStyle='green';g.fillRect(0,0,16,16);let v=c.toDataURL('image/png');localStorage.setItem('learning-world-art:companion-0:'+uid,v);return v}",uids['fresh'])
        # Cancel through the actual login path: do not automatically migrate.
        login(page,'cancel');wait_user(uids['cancel']);modal()
        assert course_post_count(uids['cancel'])==0 and not migrated(uids['cancel'])
        L('#guestMigrationCancel').press('Enter');L('#guestMigrationDialog[open]').wait_for(state='detached')
        assert not migrated(uids['cancel']) and guest_raw(page)==guest
        logout(page)
        print('PASS explicit migration decision and keyboard cancellation; guest unchanged')
        # Real reported case: opening an account before migration initializes
        # empty device rows and local caches. They must not block transfer.
        uid=uids['fresh'];pq_blank,xl_blank=page.evaluate('[clean([],pqLessons),clean([],xlLessons)]')
        blank_devices=['00000000-0000-4000-8000-000000000091','00000000-0000-4000-8000-000000000092']
        for k,table,value,dev in [('pq','pq_devices',pq_blank,blank_devices[0]),('xl','excel_devices',xl_blank,blank_devices[1])]:
            page.evaluate("([key,v])=>localStorage.setItem(key,JSON.stringify(v))",[k+':'+uid,{'device':dev,'lessons':value,'dirty':False}])
            tables[table][uid]={dev:{'device':dev,'lessons':[] if k=='pq' else value}}
        tables['practice_outfits'][uid]={'gear':{'gear':[0,0,0,0]}}
        initialized=remote_snapshot(uid)
        login(page,'fresh');wait_user(uid);modal()
        for w in [1366,680]:
            page.set_viewport_size(dict(width=w,height=768));modal()
            if w==1366 and os.getenv('GUEST_MIGRATION_SCREENSHOT'):
                page.screenshot(path=os.environ['GUEST_MIGRATION_SCREENSHOT'])
        assert course_post_count(uid)==0 and not migrated(uid)
        with page.expect_download() as dl:L('#guestMigrationBackup').click()
        saved_guest=json.loads(dl.value.path().read_bytes());saved_guest.pop('created',None)
        assert saved_guest==source and 'data:image' not in json.dumps(saved_guest)
        L('#guestMigrationConfirm').press('Enter')
        page.wait_for_function('uid=>guestMigrationLocal.isMigrated(uid)',arg=uid)
        wait_sync(uid);devices=target_courses(uid,source,False)
        assert_cloud(uid,source,devices);compare_local(uid,source)
        for table,dev in [('pq_devices',blank_devices[0]),('excel_devices',blank_devices[1])]:
            assert tables[table][uid][dev]==initialized[table][dev],(table,dev)
        dismiss_migration()
        # Exact normalized account backup and visible state, including XP.
        assert backup(page)==source
        assert page.evaluate('[campaign.state().count,advanced.count(),totals().xp]')==[46,44,xp]
        assert guest_raw(page)==guest and account_raw(page,uids['other'])==other
        assert course_post_count(uid)==2
        # Ordinary refresh and relogin cannot create new device rows or double counts.
        before=remote_snapshot(uid);page.evaluate('sync()');assert remote_snapshot(uid)==before
        logout(page);login(page,'fresh');wait_user(uid);page.wait_for_timeout(300)
        assert not L('#guestMigrationDialog[open]').count() and migrated(uid)
        assert target_courses(uid,source,False)==devices and remote_snapshot(uid)==before
        assert course_post_count(uid)==2
        assert backup(page)==source
        logout(page)
        print('PASS actual fresh account full 90+29+8+5 transfer, journal, decor, hero, ledger, JSON, XP, stable cloud device IDs and replay isolation')
        # Existing local progress must not be overwritten; preexisting known remote data too.
        uid=uids['local'];page.evaluate("uid=>localStorage.setItem('mentor-1:'+uid,localStorage.getItem('mentor-1:guest'))",uid)
        old=account_raw(page,uid);login(page,'local');wait_user(uid);page.wait_for_timeout(250)
        assert not migrated(uid) and account_raw(page,uid)['mentor-1:'+uid]==old['mentor-1:'+uid] and course_post_count(uid)==0
        dismiss_migration();logout(page)
        uid=uids['remote'];tables['excel_devices'][uid]={'00000000-0000-4000-8000-000000000099':{'device':'00000000-0000-4000-8000-000000000099','lessons':source['xl']}}
        saved_remote=remote_snapshot(uid);login(page,'remote');wait_user(uid);page.wait_for_timeout(350)
        if L('#guestMigrationDialog[open]').count() and L('#guestMigrationConfirm').is_enabled():
            L('#guestMigrationConfirm').click();page.wait_for_timeout(400)
        assert not migrated(uid) and remote_snapshot(uid)==saved_remote and course_post_count(uid)==0
        dismiss_migration();logout(page)
        assert guest_raw(page)==guest
        print('PASS existing nonempty local and remote profiles are not overwritten')
        # Direct atomic copy error injection proves exact restoration: include a valid
        # blank cache with stable UID/device ID before the copy.
        uid=uids['quota']
        page.evaluate("""uid=>{localStorage.setItem('pq:'+uid,JSON.stringify({device:crypto.randomUUID(),lessons:clean([],pqLessons),dirty:false}));localStorage.setItem('unrelated-qa','retained')}""",uid)
        exact=raw(page)
        page.evaluate("""uid=>{window.qaSet=Storage.prototype.setItem;let bad=true;Storage.prototype.setItem=function(k,v){if(bad&&k==='mentor-1:'+uid){bad=false;throw new Error('injected quota')}return window.qaSet.call(this,k,v)}}""",uid)
        result=page.evaluate("uid=>{const before=user;user=uid;try{return guestMigrationLocal.apply(uid,guestMigrationLocal.snapshot())}finally{user=before}}",uid)
        page.evaluate('Storage.prototype.setItem=window.qaSet;void 0')
        assert result['ok'] is False and raw(page)==exact and not migrated(uid)
        # Exercise the same quota failure through actual login confirmation.
        login(page,'quota');wait_user(uid);modal()
        exact_user=account_raw(page,uid)
        page.evaluate("uid=>{window.qaSet=Storage.prototype.setItem;let bad=true;Storage.prototype.setItem=function(k,v){if(bad&&k==='mentor-1:'+uid){bad=false;throw new Error('injected quota')}return window.qaSet.call(this,k,v)}}",uid)
        L('#guestMigrationConfirm').click();page.wait_for_timeout(450)
        page.evaluate('Storage.prototype.setItem=window.qaSet;void 0')
        assert not migrated(uid) and account_raw(page,uid)==exact_user and course_post_count(uid)==0 and guest_raw(page)==guest
        dismiss_migration();logout(page)
        print('PASS failure mid-local-copy rolls back every exact byte, including reusable blank cache; actual confirm fails safely')
        # Separate artwork copy can fail without invalidating the already valid
        # core migration. The old guest art remains and no target art is lost.
        uid=uids['art-quota'];result=page.evaluate("uid=>{const before=user;user=uid;try{return guestMigrationLocal.apply(uid,guestMigrationLocal.snapshot())}finally{user=before}}",uid)
        assert result['ok'];exact_art=raw(page)
        page.evaluate("uid=>{window.qaSet=Storage.prototype.setItem;let bad=true;Storage.prototype.setItem=function(k,v){if(bad&&k==='learning-world-art:companion-0:'+uid){bad=false;throw new Error('injected art quota')}return window.qaSet.call(this,k,v)}}",uid)
        res=page.evaluate('async uid=>{const before=user;user=uid;try{return await guestMigrationLocal.copyArt(uid)}finally{user=before}}',uid)
        page.evaluate('Storage.prototype.setItem=window.qaSet;void 0')
        assert not res['ok'] and raw(page)==exact_art and migrated(uid)
        print('PASS private local artwork copy failure rolls back only art; migrated learning state remains intact')
        # Failed preflight (no network) must never create local migration or upload.
        uid=uids['preflight'];fail_get.add((uid,'excel_devices'))
        login(page,'preflight');wait_user(uid);modal();exact_preflight=account_raw(page,uid)
        L('#guestMigrationConfirm').click()
        page.wait_for_function("document.getElementById('guestMigrationStatus')?.textContent.includes('Перенос не выполнен')")
        assert not migrated(uid) and course_post_count(uid)==0 and guest_raw(page)==guest
        assert account_raw(page,uid)==exact_preflight
        dismiss_migration();fail_get.clear();logout(page)
        print('PASS failed preflight leaves guest and account learning state untouched')
        # Failure after local commit retains both local courses; retry on ordinary
        # account refresh sends only pending device IDs, never increments errors.
        uid=uids['retry'];fail_post.add((uid,'excel_devices'))
        login(page,'retry');wait_user(uid);modal();L('#guestMigrationConfirm').click()
        page.wait_for_function('uid=>guestMigrationLocal.isMigrated(uid)',arg=uid)
        page.wait_for_timeout(450);devices=target_courses(uid,source);compare_local(uid,source)
        assert json.loads(account_raw(page,uid)['xl:'+uid])['dirty']
        assert guest_raw(page)==guest and account_raw(page,uids['other'])==other
        dismiss_migration();fail_post.clear()
        if not L('#accountBox').evaluate('e=>e.open'):L('#account').click()
        L('#cloud button').filter(has_text='Обновить прогресс').click()
        wait_sync(uid);assert target_courses(uid,source,False)==devices
        assert_cloud(uid,source,devices);assert backup(page)==source
        before=remote_snapshot(uid);page.evaluate('sync()');assert remote_snapshot(uid)==before
        assert guest_raw(page)==guest and account_raw(page,uids['other'])==other
        assert not unexpected,unexpected
        assert not errors,errors
        print('PASS post-commit network failure leaves local pending, retry idempotent and backup contains no art; no JS errors or unmocked requests')
        browser.close()
if __name__=='__main__':
    try:drive()
    finally:server.shutdown()
