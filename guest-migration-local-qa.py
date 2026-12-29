"""Synthetic local-only guest-to-account migration tests in the site browser."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process'])
        page=browser.new_page()
        errors=[];outside=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        def route(r):
            if r.request.url.startswith(url):r.continue_()
            else:outside.append(r.request.url);r.abort()
        page.route('**/*',route)
        page.goto(url+'#home/0')
        page.wait_for_selector('#todayTitle')
        if page.evaluate('typeof guestMigrationLocal')=='undefined':
            page.add_script_tag(url=url+'guest-migration-local.js')
        result=page.evaluate(r"""async()=>{
          const M=guestMigrationLocal, checks=[], S=localStorage
          const assert=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg)}
          const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
          const set=(k,v)=>S.setItem(k,JSON.stringify(v))
          const read=k=>JSON.parse(S.getItem(k))
          const bytes=()=>JSON.stringify(Object.fromEntries(Object.keys(S).sort().map(k=>[k,S.getItem(k)])))
          const mark=u=>'practice.guest-migration:'+u
          const apply=(uid,source)=>{const prev=user;user=uid;try{return M.apply(uid,source)}finally{user=prev}}
          const copyArt=async uid=>{const prev=user;user=uid;try{return await M.copyArt(uid)}finally{user=prev}}
          const names=['pq','xl','fox-v1','trophies-v1','pivot-1','journal-1','labs-1','project-1','mentor-1']
          const blank=M.snapshot()
          assert(!M.hasProgress(blank),'pristine guest snapshot is empty')
          assert(!M.hasProgress({...blank,created:new Date().toISOString(),theme:'light'}),'theme/timestamp ignored for progress')
          for(const [field,change] of [
            ['pq',v=>v[0].errors++],['xl',v=>v[0].misses++],['gear',v=>v[0]=1],['ledger',v=>v.push(0)],
            ['pivot',v=>v[0].steps=1],['journal',v=>v.skin=1],['labs',v=>v[0].errors++],['project',v=>v[0]=1],
            ['mentor',v=>v.advanced[0][1]++]
          ]){
            const one=structuredClone(blank);change(one[field])
            assert(M.hasProgress(one),'detect '+field+' independently')
          }
          assert(M.localEmpty('qa-absent'),'absent target eligible')
          assert(!M.localEmpty('guest')&&!M.localEmpty('qa:bad'),'unsafe UID rejected')
          for(const n of names)set(n+':qa-null',null)
          assert(M.localEmpty('qa-null'),'explicit null account defaults eligible')
          const device=crypto.randomUUID()
          function defaultCache(uid){
            set('pq:'+uid,{device,lessons:blank.pq,dirty:false})
            set('xl:'+uid,{device:crypto.randomUUID(),lessons:blank.xl,dirty:false})
            set('fox-v1:'+uid,{gear:blank.gear,pending:false})
            set('trophies-v1:'+uid,[]);set('pivot-1:'+uid,blank.pivot)
            set('journal-1:'+uid,blank.journal);set('labs-1:'+uid,blank.labs)
            set('project-1:'+uid,blank.project);set('mentor-1:'+uid,blank.mentor)
          }
          defaultCache('qa-default')
          assert(M.localEmpty('qa-default'),'normalized account blank rows eligible')
          set('pq:qa-legacy',{device,lessons:pqLessons.map(()=>({steps:[],errors:0}))})
          assert(M.localEmpty('qa-legacy'),'legacy blank course rows eligible')
          set('pq:qa-empty-rows',{device,lessons:[],dirty:false})
          assert(M.localEmpty('qa-empty-rows'),'uninitialized account rows eligible')
          S.setItem('pq:qa-invalid','{')
          assert(!M.localEmpty('qa-invalid'),'corrupt target JSON rejected')
          set('pq:qa-invalid',{device,dirty:false,lessons:'bad'})
          assert(!M.localEmpty('qa-invalid'),'malformed course shape rejected')
          set('pq:qa-invalid',{device:'bad',dirty:false,lessons:blank.pq})
          assert(!M.localEmpty('qa-invalid'),'malformed device rejected')
          set('mentor-1:qa-invalid2',{...blank.mentor,nextFutureField:{a:1}})
          assert(!M.localEmpty('qa-invalid2'),'unknown future target field rejected')
          set('fox-v1:qa-invalid3',{gear:blank.gear,pending:true})
          assert(!M.localEmpty('qa-invalid3'),'pending legacy gear write blocks migration')
          const nonempty=structuredClone(blank.pq);nonempty[0].errors=1
          set('pq:qa-used',{device,lessons:nonempty,dirty:false})
          assert(!M.localEmpty('qa-used'),'attempt-only target rejected')
          const usedMentor=structuredClone(blank.mentor);usedMentor.office33[0]=1
          set('mentor-1:qa-used2',usedMentor)
          assert(!M.localEmpty('qa-used2'),'cosmetic progress alone blocks target')
          S.setItem(mark('qa-marker'),'anything')
          assert(M.isMigrated('qa-marker')&&!M.localEmpty('qa-marker'),'even unknown marker blocks rerun')
          const pristineBytes=bytes()
          assert(!M.apply('qa-absent',blank).ok&&bytes()===pristineBytes,'guest cannot write account target without matching user')
          assert(apply('qa-absent',blank).code==='empty-source'&&bytes()===pristineBytes,'empty source refused without mutation')

          const v=structuredClone(blank)
          Object.assign(v.pq[0],{started:true,done:true,verified:true,transfer:true,quiz:true,independent:true,errors:3,misses:2})
          v.pq[0].steps.fill(true)
          Object.assign(v.xl[1],{started:true,errors:2,misses:1})
          v.xl[1].steps[0]=true
          v.gear=[0,1,0,0];v.ledger=[0,8];v.pivot[0]={steps:1,errors:3}
          v.labs[0]={passed:true,errors:1};v.project[0]=1
          v.journal.log.xa0={total:19,ongoing:2,last:17,best:17,runs:1};v.journal.skin=2
          v.mentor.career34=1;v.mentor.world.preset=1;v.mentor.office33[0]=1
          v.mentor.advanced[0]=[1,2,1,80,mentor.today()]
          v.mentor.active={kind:0,seed:123456,level:0,misses:1,seconds:31,mode:0,hint:0,date:mentor.today(),first:null}
          v.mentor.recall[0]=[1,mentor.today(),1,1,75]
          v.mentor.folder26=1;v.mentor.model27=1
          set('pqCourse1',v.pq);set('xlCourse1',v.xl)
          set('fox-v1:guest',{gear:v.gear,pending:false});set('trophies-v1:guest',v.ledger)
          set('pivot-1:guest',v.pivot);set('journal-1:guest',v.journal)
          set('labs-1:guest',v.labs);set('project-1:guest',v.project);set('mentor-1:guest',v.mentor)
          S.setItem('practice.saved','2026-01-01T00:00:00.000Z')
          S.setItem('practice.theme','light')
          S.setItem('practice.previous','legacy-previous-bytes')
          S.setItem('qa-unrelated','keep exactly')
          const source=M.snapshot(), stat=M.stats(source)
          assert(M.hasProgress(source)&&eq(stat,portable.stats(source)),'nonempty source and identical portable statistics')
          const before=bytes()
          assert(apply('qa-used',source).code==='target-not-empty'&&bytes()===before,'nonempty target rejected with exact bytes')
          S.setItem('practice.theme','dark')
          const changed=bytes()
          assert(apply('qa-absent',source).code==='source-changed'&&bytes()===changed,'changed guest snapshot refused')
          S.setItem('practice.theme','light')
          const guestBytes=Object.fromEntries(['pqCourse1','xlCourse1','fox-v1:guest','trophies-v1:guest','pivot-1:guest','journal-1:guest','labs-1:guest','project-1:guest','mentor-1:guest','practice.saved','practice.theme','practice.previous','qa-unrelated'].map(k=>[k,S.getItem(k)]))
          const oldXL=read('xl:qa-default').device
          const migrated=apply('qa-default',source)
          assert(migrated.ok&&eq(migrated.stats,stat)&&migrated.dirty.pq&&migrated.dirty.xl,'copy to initialized empty account succeeded')
          assert(read('pq:qa-default').device!==device&&read('xl:qa-default').device!==oldXL&&read('pq:qa-default').device!==read('xl:qa-default').device,'stable separate migration IDs replace blank random device metadata')
          assert(eq(read('pq:qa-default').lessons,source.pq)&&eq(read('xl:qa-default').lessons,source.xl),'exact base progress, no added counters')
          assert(eq(read('fox-v1:qa-default'),{gear:source.gear,pending:true}),'legacy gear pending only for nondefault gear')
          for(const [name,field] of [['trophies-v1','ledger'],['pivot-1','pivot'],['journal-1','journal'],['labs-1','labs'],['project-1','project'],['mentor-1','mentor']])
            assert(eq(read(name+':qa-default'),source[field]),'exact '+field+' copy')
          assert(M.isMigrated('qa-default')&&!M.localEmpty('qa-default'),'successful marker guards one-time transfer')
          assert(Object.entries(guestBytes).every(([k,value])=>S.getItem(k)===value),'guest, theme, previous backup and unrelated bytes preserved')
          const once=bytes()
          assert(apply('qa-default',source).code==='target-not-empty'&&bytes()===once,'second transfer refused without mutation')

          // Quota failure after earlier writes must restore exact bytes, even
          // when an initialized default used noncanonical whitespace.
          S.setItem('pq:qa-quota',' { "device": "'+device+'", "lessons": [], "dirty": false } ')
          const quotaBefore=bytes(), original=Storage.prototype.setItem
          let attempts=0, failed=false, firstDevice=null
          try{
            Storage.prototype.setItem=function(k,value){
              if(k==='xl:qa-quota')firstDevice=JSON.parse(value).device
              if(k==='mentor-1:qa-quota'&&!failed){failed=true;throw Error('QuotaExceeded')}
              attempts++;return original.call(this,k,value)
            }
            const result=apply('qa-quota',source)
            assert(!result.ok&&result.code==='storage'&&result.rollback&&attempts>2&&failed,'quota failure reported after partial writes')
          }finally{Storage.prototype.setItem=original}
          assert(bytes()===quotaBefore&&M.localEmpty('qa-quota'),'quota rollback restores every exact byte and removes marker')
          const retry=apply('qa-quota',source)
          assert(retry.ok&&read('xl:qa-quota').device===firstDevice,'retry reuses stable deterministic missing-device UUID')

          // A wholly non-base guest still migrates but does not schedule empty
          // course uploads; restore local source afterwards for private art.
          set('pqCourse1',blank.pq);set('xlCourse1',blank.xl)
          const extraOnly=M.snapshot(), extra=apply('qa-extra',extraOnly)
          assert(extra.ok&&!extra.dirty.pq&&!extra.dirty.xl&&!read('pq:qa-extra').dirty&&!read('xl:qa-extra').dirty,'non-base-only progress leaves both courses clean')
          set('pqCourse1',source.pq);set('xlCourse1',source.xl)
          assert(eq(M.snapshot(),source),'guest restored in synthetic fixture')

          // Manual local art is separate, never in the progress snapshot.
          const img=(w,h,type='image/png',color='#489985')=>{const c=document.createElement('canvas');c.width=w;c.height=h
            const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,w,h);return c.toDataURL(type)}
          const art=(kind,uid='guest')=>'learning-world-art:'+kind+':'+uid
          const localImages={hero:img(12,18),'outfit-0':img(18,24,'image/webp'),'companion-0':img(20,20,'image/jpeg'),
            'office-work-0':img(160,90),'office-think-0':img(16,16),'companion-1':'https://example.invalid/x.png',
            'outfit-1':'data:image/png;base64,'+'A'.repeat(950000)}
          for(const [k,value] of Object.entries(localImages))S.setItem(art(k),value)
          S.setItem(art('unknown'),'unrelated')
          const targetHero=img(16,24,'image/png','#f88')
          S.setItem(art('hero','qa-default'),targetHero)
          assert(!(await M.copyArt('qa-default')).ok,'guest cannot copy local art to unmatched account')
          const copied=await copyArt('qa-default')
          assert(copied.ok&&copied.count===3&&copied.invalid===3&&copied.existing===1,'copy three valid missing images; skip invalid and existing')
          assert(S.getItem(art('hero','qa-default'))===targetHero,'existing target hero stays exact')
          for(const k of ['outfit-0','companion-0','office-work-0'])assert(S.getItem(art(k,'qa-default'))===localImages[k],'copied valid local '+k)
          assert(S.getItem(art('unknown','qa-default'))===null&&Object.entries(localImages).every(([k,value])=>S.getItem(art(k))===value),'unknown art excluded, guest art remains exact')
          assert(!JSON.stringify(M.snapshot()).includes('data:image/'),'private art excluded from portable snapshot')
          const artBefore=bytes()
          const originalDecode=Image.prototype.decode,epochBefore=artEpoch
          try{
            Image.prototype.decode=function(){artEpoch++;return originalDecode.call(this)}
            assert(!(await copyArt('qa-quota')).ok&&bytes()===artBefore,'same UID session epoch change during decode blocks stale art copy')
          }finally{Image.prototype.decode=originalDecode;artEpoch=epochBefore}
          let artWrites=0
          try{
            Storage.prototype.setItem=function(k,value){
              if(k.endsWith(':qa-quota')&&k.startsWith('learning-world-art:')&&++artWrites===2)throw Error('QuotaExceeded')
              return original.call(this,k,value)
            }
            const fail=await copyArt('qa-quota')
            assert(!fail.ok&&fail.rollback&&fail.count===0&&artWrites===2,'art-only quota failure independently rolled back')
          }finally{Storage.prototype.setItem=original}
          assert(bytes()===artBefore&&M.isMigrated('qa-quota'),'art quota leaves all core migration and guest bytes unchanged')
          assert(!(await copyArt('qa-no-migration')).ok,'art copy requires prior successful migration')
          return checks
        }""")
        for check in result: print('PASS',check)
        assert not outside and not errors,(outside,errors)
        print(f'PASS {len(result)} local migration checks; no network or page errors')
        browser.close()
finally:
    server.shutdown()
