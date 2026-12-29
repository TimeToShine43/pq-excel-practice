"""Private art-pack compatibility/atomicity checks. Synthetic local PNG/WebP only."""
import functools
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM_PATH"),
            args=["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"],
        )
        page = browser.new_page(accept_downloads=True)
        outside = []
        errors = []
        def route(r):
            if r.request.url.startswith(url):
                r.continue_()
            else:
                outside.append(r.request.url)
                r.abort()
        page.route("**/*", route)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url + "#home/0")
        page.wait_for_selector("#todayTitle")
        state = "JSON.stringify([campaign.state().count,advanced.count(),credits(),totals().xp,mentor.read()])"
        before = page.evaluate(state)

        result = page.evaluate(r"""async () => {
          const A=worldArtPack, schema='learning-world-art-pack', checks=[]
          const assert=(x,msg)=>{if(!x)throw Error(msg);checks.push(msg)}
          const canvas=(w,h,type='image/png',color='#567d71',noise=false)=>{
            const c=document.createElement('canvas');c.width=w;c.height=h
            const ctx=c.getContext('2d')
            if(noise){
              let t=12345678,im=ctx.createImageData(w,h)
              for(let i=0;i<im.data.length;i+=4){
                t^=t<<13;t^=t>>>17;t^=t<<5
                im.data[i]=t&255;im.data[i+1]=(t>>>8)&255;im.data[i+2]=(t>>>16)&255;im.data[i+3]=255
              }
              ctx.putImageData(im,0,0)
            }else {ctx.fillStyle=color;ctx.fillRect(0,0,w,h)}
            return c.toDataURL(type,.85)
          }
          const blob=x=>new File([JSON.stringify(x)],'synthetic.json',{type:'application/json'})
          const validate=x=>A.validate(blob(x))
          const rejected=async(x,msg)=>{
            let failed=false
            try{await validate(x)}catch{failed=true}
            assert(failed,msg)
          }
          const equal=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
          const art=canvas(16,16), art2=canvas(16,16,'image/webp','#d9e8ff')
          const work=canvas(160,90,'image/png','#314f60')
          const think=canvas(160,90,'image/webp','#796f52')
          const noisy=canvas(480,270,'image/png','#000',true)
          const big=canvas(640,360,'image/png','#000',true)
          assert(noisy.length>350000&&noisy.length<=700000,'valid pose exercises larger v2 limit')
          assert(big.length>700000,'synthetic oversize fixture')
          const keys=A.keys,pk=A.poseKeys
          assert(keys.length===11&&pk.join(',')==='office-work-0,office-think-0','old and office key lists')
          const assets=Object.fromEntries(keys.map(k=>[k,art]))
          const assets2=Object.fromEntries(keys.map(k=>[k,art2]))
          const poses={[pk[0]]:work,[pk[1]]:think}
          const v1={schema,version:1,assets}
          const v2={schema,version:2,poses}
          assert(equal(await validate(v1),assets),'valid complete v1')
          assert(equal(await validate(v2),poses),'valid v2 pose-only')
          assert(equal(await validate({...v2,assets:{}}),poses),'valid v2 empty optional assets')
          assert(equal(await validate({...v2,assets:assets2}),{...assets2,...poses}),'valid v2 full')
          assert(equal(await validate({...v2,poses:{...poses,[pk[0]]:noisy}}),{...poses,[pk[0]]:noisy}),'valid >350000-char pose')
          assert(equal(await validate({...v2,poses:{...poses,[pk[0]]:canvas(177,100)}}),{...poses,[pk[0]]:canvas(177,100)}),'ratio tolerance 1 percent')
          await rejected({...v2,poses:{...poses,[pk[0]]:canvas(16,10)}},'wrong ratio rejected')
          await rejected({...v2,poses:{...poses,[pk[0]]:big}},'pose >700000 rejected')
          await rejected({...v2,poses:{...poses,[pk[0]]:canvas(2080,1170)}},'dimension >2048 rejected')
          await rejected({...v1,assets:{...assets,[keys[0]]:noisy}},'v1 image >350000 rejected')
          await rejected({...v1,poses},'v1 extra poses rejected')
          await rejected({...v1,assets:{...assets,extra:art}},'v1 extra key rejected')
          const short={...assets};delete short[keys[0]]
          await rejected({...v1,assets:short},'v1 missing image rejected')
          await rejected({...v2,assets:short},'v2 partial assets rejected')
          await rejected({...v2,assets:null},'v2 null assets rejected')
          await rejected({...v2,poses:{[pk[0]]:work}},'missing pose rejected')
          await rejected({...v2,poses:{...poses,extra:work}},'extra pose rejected')
          await rejected({...v2,unexpected:1},'extra top-level key rejected')
          await rejected({...v2,schema:'other'},'wrong schema rejected')
          await rejected({...v2,version:3},'wrong version rejected')
          await rejected({...v2,poses:{...poses,[pk[0]]:'https://example.invalid/art.png'}},'remote URL rejected')
          await rejected({...v2,poses:{...poses,[pk[0]]:'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='}},'SVG rejected')
          await rejected({...v2,poses:{...poses,[pk[0]]:'data:image/png;base64,AAAA'}},'corrupt image rejected')
          await rejected({...v2,poses:{...poses,[pk[0]]:work.replace('image/png','image/webp')}},'false MIME rejected')
          for(const [f,msg] of [[new File([],'empty.json'),'empty pack rejected'],[new File([' '.repeat(3800001)],'large.json'),'pack >3.8MB rejected'],[new File(['{'],'bad.json'),'invalid JSON rejected']]){
            let failed=false;try{await A.validate(f)}catch{failed=true}assert(failed,msg)
          }

          const keyFor=(k,who='guest')=>'learning-world-art:'+k+':'+who
          const getter=who=>k=>keyFor(k,who)
          const snapshot=()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))
          const unrelated='officeArtQA-unrelated'
          localStorage.setItem(unrelated,'unchanged')
          A.apply(await validate(v1),getter('guest'))
          assert(keys.every(k=>localStorage.getItem(keyFor(k))===art),'v1 guest installed')
          A.apply(await validate(v2),getter('guest'))
          assert(keys.every(k=>localStorage.getItem(keyFor(k))===art)&&pk.every(k=>localStorage.getItem(keyFor(k))===poses[k]),'pose-only preserves all v1 images')
          A.apply(await validate({...v1,assets:assets2}),getter('guest'))
          assert(keys.every(k=>localStorage.getItem(keyFor(k))===art2)&&pk.every(k=>localStorage.getItem(keyFor(k))===poses[k]),'subsequent v1 preserves poses')
          A.apply(await validate({...v2,assets}),getter('qa-other'))
          assert(keys.every(k=>localStorage.getItem(keyFor(k,'qa-other'))===art)&&pk.every(k=>localStorage.getItem(keyFor(k,'qa-other'))===poses[k]),'full v2 installed only other profile')
          assert(keys.every(k=>localStorage.getItem(keyFor(k))===art2)&&localStorage.getItem(unrelated)==='unchanged','guest and unrelated storage untouched')
          const pre=snapshot()
          let bad=false;try{A.apply({...poses,unknown:work}, getter('guest'))}catch{bad=true}
          assert(bad&&snapshot()===pre,'invalid key apply rejected before write')
          bad=false;try{A.apply({[pk[0]]:work},getter('guest'))}catch{bad=true}
          assert(bad&&snapshot()===pre,'partial pair apply rejected before write')
          bad=false;try{A.apply({...poses,[pk[0]]:'https://example.invalid/x'},getter('guest'))}catch{bad=true}
          assert(bad&&snapshot()===pre,'non-data apply rejected before write')

          // Model localStorage accounting per key+value. An existing image shrinks,
          // then one larger image is added, then another exceeds capacity. Reverse
          // rollback must reproduce the exact original data including absent keys.
          const payload=await validate({...v2,poses:{...poses,[pk[0]]:noisy},assets})
          const start=new Map([[keyFor(keys[0]),noisy],[keyFor(keys[1]),art2],[unrelated,'stable']])
          const st=new Map(start)
          const capacityOf=m=>[...m].reduce((n,[k,v])=>n+k.length+v.length,0)
          // Force a late quota error after successful shrinking and at least one growth.
          let limit=capacityOf(start)
          let set=0,failed=0
          const storage={getItem:k=>st.get(k)??null,setItem(k,v){
            const trial=new Map(st);trial.set(k,v)
            if(capacityOf(trial)>limit){failed++;throw new Error('QuotaExceeded')}
            set++;st.set(k,v)
          },removeItem:k=>st.delete(k)}
          bad=false;try{A.apply(payload,getter('guest'),storage)}catch{bad=true}
          assert(bad&&failed===1&&set>1&&st.size===start.size&&[...start].every(([k,v])=>st.get(k)===v),'atomic rollback after partial writes, shrinks, and new keys')
          // Actual localStorage also takes the rollback path when a write fails.
          const original=Storage.prototype.setItem
          let successful=0
          try{
            Storage.prototype.setItem=function(k,v){
              if(k===keyFor(pk[1])&&v!==poses[pk[1]])throw Error('QuotaExceeded')
              successful++;return original.call(this,k,v)
            }
            bad=false
            try{
              const changed=await validate({...v2,poses:{[pk[0]]:canvas(160,90,'image/png','#fff'),[pk[1]]:noisy}})
              A.apply(changed,getter('guest'))
            }catch{bad=true}
          }finally{Storage.prototype.setItem=original}
          assert(bad&&successful>0&&snapshot()===pre,'real storage rollback simulated failure')
          return checks
        }""")
        for check in result:
            print("PASS", check)
        assert page.evaluate(state) == before, "pack touched learning state"
        page.goto(url + "#progress/0")
        with page.expect_download() as dl:
            page.locator('button[onclick="portable.download()"]').click()
        exported = dl.value.path().read_text(encoding="utf-8")
        json.loads(exported)
        for text in ("data:image/", "office-work-0", "office-think-0", "learning-world-art:"):
            assert text not in exported, f"private art leaked into backup: {text}"
        assert not outside and not errors, (outside, errors)
        print(f"PASS {len(result)} pack checks; progress/XP unchanged; no art in JSON, no outside requests/page errors")
        browser.close()
finally:
    server.shutdown()
