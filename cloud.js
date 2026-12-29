let excel=location.hash.startsWith('#excel/'),lessons=excel?xlLessons:pqLessons,results=excel?xlResults:pqResults,key=excel?'xlCourse1':'pqCourse1'
const prefix=()=>excel?'excel/':'',accountKey=uid=>(excel?'xl:':'pq:')+uid
function setCourse(next){
 alt=null;excel=next;lessons=excel?xlLessons:pqLessons;results=excel?xlResults:pqResults;key=excel?'xlCourse1':'pqCourse1'
 other=[];state='';dirty=false;local=blank()
 if(user){
   const cached=safeRead(accountKey(user),null)
   device=cached?.device||crypto.randomUUID();local=clean(cached?.lessons);dirty=!!cached?.dirty
   data=merge([local]);sync()
 }else data=clean(safeRead(key,blank()))
}
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(projectURL)&&publishableKey.startsWith('sb_publishable_')
const blank=()=>lessons.map(()=>({steps:[],errors:0}))
const safeRead=(key,otherwise)=>{try{return JSON.parse(localStorage.getItem(key))||otherwise}catch{return otherwise}}
let user=null,token='',refresh='',expiry=0,local=blank(),other=[],state='',device='',dirty=false,chain=Promise.resolve()
// Artwork sync captures the account and login epoch, independent of course switches.
let artEpoch=0,artEmail=''
function artSession(){return configured&&user&&token?{uid:user,access:token,email:artEmail,epoch:artEpoch}:null}
function clean(list,courseLessons=lessons){return courseLessons.map((l,i)=>{
 const v=list?.[i]||{}
 return {misses:Number.isSafeInteger(v.misses)&&v.misses>=0?v.misses:0,hinted:!!v.hinted,transfer:!!v.transfer,independent:!!v.independent,started:!!v.started,verified:!!v.verified,done:!!v.done,quiz:!!v.quiz,errors:Number.isSafeInteger(v.errors)&&v.errors>=0?v.errors:0,steps:l.slice(3,-1).map((_,k)=>!!v.steps?.[k])}
})}
function merge(groups,courseLessons=lessons){return groups.map(g=>clean(g,courseLessons)).reduce((a,b)=>a.map((v,i)=>({
 misses:v.misses+b[i].misses,hinted:v.hinted||b[i].hinted,transfer:v.transfer||b[i].transfer,independent:v.independent||b[i].independent,started:v.started||b[i].started,verified:v.verified||b[i].verified,done:v.done||b[i].done,quiz:v.quiz||b[i].quiz,errors:v.errors+b[i].errors,steps:v.steps.map((x,j)=>x||b[i].steps[j])
})))}
function statusText(t){state=t;const a=document.getElementById('account');if(user&&a)a.textContent=t.includes('Нет связи')?'Нет связи':'Аккаунт';const e=document.getElementById('cloudStatus');if(e)e.textContent=t}
function cloudBox(){
 const pane=document.getElementById('cloud');pane.hidden=!configured
 const account=document.getElementById('account')
 account.textContent=user?'Аккаунт':'Войти';account.hidden=!configured
 pane.innerHTML='<div class="flex"><b>Синхронизация</b><span id="cloudStatus" role="status"></span></div>'
 if(user){
 pane.innerHTML+='<div class="actions"><button class="btn" onclick="sync()">Обновить прогресс</button><button class="btn" onclick="logout()">Выйти</button></div><p id="privateArtAccountStatus" role="status"></p>'+guestMigration.accountPanel()
 }else if(configured){
 pane.innerHTML+='<details open><summary>Войти или создать аккаунт</summary><form onsubmit="login(event)"><input required type="email" placeholder="Электронная почта" autocomplete="username" aria-label="Электронная почта"><input required type="password" placeholder="Пароль тренажёра" autocomplete="current-password" aria-label="Пароль тренажёра"><button class="btn primary">Войти</button><button type="submit" value="signup" class="btn">Создать аккаунт</button></form><small>При первом входе создай аккаунт тренажёра и подтверди почту. Для полной копии скачай JSON в разделе «Прогресс». Сводные, DAX, SQL, проекты, повторения, дополнительные упражнения, лаборатория, герой и таймер хранятся в этом браузере отдельно для каждого аккаунта. Через облако синхронизируются базовые Excel и Power Query и подключённый личный набор изображений. Сеанс действует до перезагрузки страницы. Для синхронизации войди перед началом занятия.</small></details>'
 }
 statusText(state||(configured?'Гостевой режим':'Локальный режим · Supabase не настроен'));privateArtSync.updateUI();guestMigration.updateAccount()
}
async function request(path,body,access='',prefer=''){
 const headers={apikey:publishableKey,'Content-Type':'application/json'}
 if(access)headers.Authorization='Bearer '+access
 if(prefer)headers.Prefer=prefer
 const res=await fetch(projectURL+path,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error('HTTP '+res.status)
 return res.status===204||prefer?null:res.json()
}
function session(s){token=s.access_token;refresh=s.refresh_token;expiry=Date.now()+s.expires_in*1000}
async function login(e){
 e.preventDefault();const [mail,pass,submit,signup]=e.target.elements;submit.disabled=signup.disabled=true
 const registering=e.submitter?.value==='signup'
 if(registering&&pass.value.length<8){statusText('Используй пароль длиной от 8 символов.');submit.disabled=signup.disabled=false;return}
 try{
 statusText(registering?'Создание аккаунта…':'Вход…')
 const s=await request(registering?'/auth/v1/signup?redirect_to='+encodeURIComponent(new URL('./',location.href).href):'/auth/v1/token?grant_type=password',{email:mail.value.trim(),password:pass.value})
 pass.value=''
 if(registering&&!s.access_token){statusText('Подтверди почту по ссылке из письма, затем вернись сюда и нажми «Войти». Если аккаунт уже есть, сразу войди.');return}
 session(s)
 let uid=s.user.id
 const cached=safeRead(accountKey(uid),null)
 device=cached?.device||crypto.randomUUID()
 if(!user)try{journal.snapshot()}catch{}
 trainer.leave();guestMigration.sessionChanged();user=uid;artEpoch++;artEmail=typeof s.user.email==='string'?s.user.email:mail.value.trim();local=clean(cached?.lessons);dirty=!!cached?.dirty;other=[];data=merge([local]);state='Подключение…'
 scratchAnswers.clear();document.getElementById('accountBox').close?.();const migrate=guestMigration.shouldOffer()
 if(migrate)history.replaceState(null,'',location.pathname+location.search+'#'+prefix()+'progress/0');else privateArtSync.showPending()
 render();if(migrate&&guestMigration.offer())return
 privateArtSync.refresh();await sync()
 }catch(err){statusText(err.message==='HTTP 429'?'Слишком много попыток. Попробуй позже.':registering?'Регистрация не удалась. Проверь адрес и пароль.':'Проверь почту, пароль и подтверждение адреса.')}finally{submit.disabled=signup.disabled=false}
}
function persist(){try{localStorage.setItem(accountKey(user),JSON.stringify({device,lessons:local,dirty}))}catch{statusText('Локальное сохранение недоступно')}}
function save(){
 if(!user){try{localStorage.setItem(key,JSON.stringify(data));portable.touch()}catch{statusText('Хранилище недоступно')}return}
 const prev=merge([local,...other])
 data.forEach((v,i)=>{
 const w=local[i]
 for(const k of ['started','done','verified','quiz','hinted','transfer','independent'])if(v[k]&&!prev[i][k])w[k]=true
 w.misses=(w.misses||0)+Math.max(0,(v.misses||0)-prev[i].misses)
 w.errors+=Math.max(0,v.errors-prev[i].errors)
 v.steps.forEach((x,j)=>{if(x!==prev[i].steps[j])w.steps[j]=x})
 })
 data=merge([local,...other]);dirty=true;persist();sync()
}
function sync(){
 const uid=user,course=excel,epoch=artEpoch
 if(!uid)return
 if(guestMigration.blocking())return chain
 chain=chain.then(async()=>{
 if(user!==uid||course!==excel||artEpoch!==epoch||guestMigration.blocking())return
 statusText('Синхронизация…')
 if(Date.now()>expiry-60000){
 const s=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:refresh})
 if(user!==uid||course!==excel||artEpoch!==epoch)return
 session(s)
 }
 privateArtSync.refresh()
 await guestMigration.flushPending({uid,epoch,access:token},course?'xl':'pq')
 if(user!==uid||course!==excel||artEpoch!==epoch)return
 const path=excel?'/rest/v1/excel_devices':'/rest/v1/pq_devices'
 if(dirty){
 const sent=JSON.stringify(local)
 await request(path,{device,owner:uid,lessons:local},token,'resolution=merge-duplicates,return=minimal')
 if(user!==uid||course!==excel||artEpoch!==epoch)return
 dirty=sent!==JSON.stringify(local);persist()
 }
 const rows=await request(path+'?select=device,lessons&owner=eq.'+uid,null,token)
 if(user!==uid||course!==excel||artEpoch!==epoch)return
 other=rows.filter(r=>r.device!==device).map(r=>r.lessons)
 data=merge([local,...other])
 await syncGame(uid,course)
 if(user!==uid||course!==excel||artEpoch!==epoch)return
 refreshHero()
 if(page>=5&&page<=7){const y=window.scrollY;main.innerHTML=[profile,shop,arena][page-5]();privateArtSync.updateUI();scrollTo(0,y||0)}
 statusText(dirty?'Сохранение…':'Синхронизировано · '+new Date().toLocaleTimeString('ru-RU'));guestMigration.syncComplete({uid,epoch,access:token})
 if(page===0||page===2){const y=window.scrollY;const expanded=document.querySelector('.why[open]');const entry=document.getElementById('restoreCode')?.value;render();if(expanded&&document.querySelector('.why'))document.querySelector('.why').open=true;if(entry)document.getElementById('restoreCode').value=entry;scrollTo(0,y||0)}
 }).catch(()=>{if(user===uid&&course===excel&&artEpoch===epoch){const w=document.getElementById('wardStatus');if(w)w.textContent='Не удалось синхронизировать. Проверь связь и войди заново.';statusText('Нет связи с облаком. Нажми «Обновить прогресс» или войди заново.')}})
 return chain
}
async function logout(){
 await sync()
 if(dirty&&!confirm('Изменения ещё не отправлены. Выйти и сохранить их в этом браузере?'))return
 request('/auth/v1/logout?scope=local',{},token).catch(()=>{})
 scratchAnswers.clear();document.getElementById('accountBox').close?.();trainer.leave();guestMigration.sessionChanged();user=null;artEpoch++;artEmail='';refresh=token=state='';other=[];local=blank();data=clean(safeRead(key,blank()));render()
}
window.addEventListener('focus',()=>{if(user)sync()})
window.addEventListener('online',()=>{if(user)sync()})
function transferCode(){
 return (excel?'XL-':'')+data.map(l=>{
 let n=+!!l.started+2*!!l.done+4*!!l.verified+8*!!l.quiz
 l.steps.forEach((v,i)=>{if(v)n+=16<<i})
 return (n+l.errors*256).toString(36).padStart(2,'0')
 }).join('-').toUpperCase()
}
function restoreCode(){
 const raw=document.getElementById('restoreCode').value.trim().toUpperCase()
 if(excel!==raw.startsWith('XL-') && (excel||raw.split('-').length===7)){document.getElementById('transferMsg').textContent='Выбери курс, в котором получен код.';return}
 const pieces=(excel?raw.slice(3):raw).split('-')
 const nums=pieces.map(t=>parseInt(t,36))
 if(nums.length!==6||pieces.some((t,i)=>!/^([a-z0-9]{2,6})$/i.test(t)||((nums[i]&4)&&!(nums[i]&2))||((nums[i]&255)>=(16<<(lessons[i].length-4))))){
 document.getElementById('transferMsg').textContent='Проверь код. В нём должно быть шесть групп символов.';return
 }
 nums.forEach((n,i)=>{
 const v=data[i];v.started||=!!(n&1);v.done||=!!(n&2);v.verified||=!!(n&4);v.quiz||=!!(n&8)
 v.errors=Math.max(v.errors,Math.floor(n/256))
 lessons[i].slice(3,-1).forEach((_,k)=>v.steps[k]||=!!(n&(16<<k)))
 })
 save();render();document.getElementById('transferMsg').textContent='Прогресс объединён.'
}
function transferPanel(){return '<div class="panel pad"><h2>Перенос между компьютерами</h2><p>Код переносит только основные отметки выбранного курса. Для переноса самостоятельных работ и героя используй файл JSON. Введи этот код на другом компьютере в разделе «Прогресс». Отметки объединятся. Для числа ошибок сохранится большее значение по каждому уроку.</p><strong style="user-select:all;overflow-wrap:anywhere">'+transferCode()+'</strong><div class="actions"><input id="restoreCode" style="font:inherit;padding:10px;border:1px solid #becdc6;border-radius:10px;max-width:100%" placeholder="Код с другого ПК" aria-label="Код с другого ПК"><button class="btn primary" onclick="restoreCode()">Объединить</button></div><p role="status" id="transferMsg"></p></div>'}
