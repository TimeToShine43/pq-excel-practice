// Account-private artwork: no guest requests, no bearer/claim credentials stored.
const privateArtSync=(()=>{
 const endpoint='/rest/v1/lw_private_art',claims='/rest/v1/rpc/lw_claim_private_art'
 let pending=null,invalidLink=false,claiming=null,claimError=''
 const jobs=new Map(),notes=new Map()
 const context=()=>typeof artSession==='function'?artSession():null
 const identity=s=>s.uid+':'+s.epoch
 const live=s=>{const current=context();return !!current&&current.uid===s.uid&&current.epoch===s.epoch}
 const key=(uid,k)=>'learning-world-art:'+k+':'+uid
 const markerKey=uid=>'learning-world-art-sync:'+uid
 const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k)
 const validRevision=n=>Number.isSafeInteger(n)&&n>0
 const kinds=()=>[...worldArtPack.keys,...worldArtPack.poseKeys]
 // This runs before other app scripts. Never leave a claim in a route or use it
 // as a URL/search parameter. A subsequent hashchange is consumed in navigate().
 function captureFragment(){
  const h=location.hash
  if(!h.startsWith('#art-claim/'))return false
  const candidate=h.slice('#art-claim/'.length)
  history.replaceState(null,'',location.pathname+location.search+'#hero/0')
  pending=/^[A-Za-z0-9_-]{43}$/.test(candidate)?candidate:null
  invalidLink=!pending;claimError=''
  updateUI()
  return true
 }
 function panel(){
  return '<section id="privateArtPanel" class="paper" style="padding:12px 16px;margin:0 0 16px" hidden aria-label="Личные изображения в аккаунте"><p id="privateArtStatus" role="status" aria-live="polite" style="margin:0"></p><div id="privateArtActions" class="actions" style="margin-top:8px"></div></section>'
 }
 function action(label,fn,primary=false){
  const b=document.createElement('button')
  b.type='button';b.className='btn'+(primary?' primary':'');b.textContent=label;b.addEventListener('click',fn)
  return b
 }
 function updateUI(){
  if(!document.getElementById)return
  const s=context(),box=document.getElementById('privateArtPanel'),out=document.getElementById('privateArtStatus'),buttons=document.getElementById('privateArtActions'),account=document.getElementById('privateArtAccountStatus')
  const note=s?notes.get(identity(s))||'Личный набор: проверю после входа.':''
  const msg=pending?((s?'Подключить личные изображения к текущему аккаунту «'+(s.email||'выполнен вход')+'»? Прежде чем продолжить, проверь аккаунт.':'Чтобы подключить личные изображения, войди в свой аккаунт. Не обновляй страницу до подтверждения.')+(claimError?' '+claimError:'')):claiming&&s&&identity(s)===claiming?'Подключаю личный набор…':invalidLink?'Ссылка активации недействительна.':note
  if(account)account.textContent=note
  if(!box||!out||!buttons)return
  box.hidden=!msg;out.textContent=msg;buttons.replaceChildren()
  if(pending){
   if(s&&!claiming)buttons.append(action('Подключить к этому аккаунту',claim,true))
   else if(!s)buttons.append(action('Войти',()=>document.getElementById('accountBox')?.showModal(),true))
   buttons.append(action('Отмена',cancel))
  }else if(s&&!claiming)buttons.append(action('Проверить личный набор',refresh))
  buttons.hidden=buttons.childElementCount===0
 }
 function cancel(){pending=null;invalidLink=false;claimError='';updateUI()}
 function showPending(){if(pending)history.replaceState(null,'',location.pathname+location.search+'#'+(location.hash.startsWith('#excel/')?'excel/':'')+'hero/0')}
 function say(s,msg){if(live(s)){notes.set(identity(s),msg);updateUI()}}
 function readMarker(raw){
  if(raw===null)return {revision:0,hashes:{}}
  try{
   const m=JSON.parse(raw),allowed=kinds()
   if(!m||!validRevision(m.revision)||!m.hashes||typeof m.hashes!=='object'||Array.isArray(m.hashes)||Object.keys(m.hashes).some(k=>!allowed.includes(k)||(m.hashes[k]!==null&&!/^[a-f0-9]{64}$/.test(m.hashes[k]))))throw Error()
   return {revision:m.revision,hashes:m.hashes}
  }catch{throw Error('marker')}
 }
 async function fingerprint(value){
  if(value===null)return null
  const bytes=new TextEncoder().encode(value),digest=await crypto.subtle.digest('SHA-256',bytes)
  return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')
 }
 // Write only validated selected keys. All async validation/hashing finishes
 // before the synchronous commit; compare the source again to retain edits made
 // while fetching. The only persisted metadata is revision and fingerprints.
 async function install(s,row,baseline){
  if(!live(s))return null
  if(!row.pack||row.pack.version!==2||!row.pack.assets)throw Error('pack')
  const file=new Blob([JSON.stringify(row.pack)],{type:'application/json'})
  const assets=await worldArtPack.validate(file)
  if(!live(s))return null
  const allowed=kinds()
  if(Object.keys(assets).length!==allowed.length||allowed.some(k=>!own(assets,k)))throw Error('pack')
  const storage=localStorage,mk=markerKey(s.uid),beforeMarker=storage.getItem(mk),previous=readMarker(beforeMarker)
  if(previous.revision>=row.revision)return {changed:0,kept:0,skipped:true}
  const entries=await Promise.all(allowed.map(async k=>{
   const name=key(s.uid,k),before=storage.getItem(name)
   const [oldHash,newHash]=await Promise.all([fingerprint(before),fingerprint(assets[k])])
   return {k,name,before,after:assets[k],oldHash,newHash}
  }))
  if(!live(s))return null
  if(storage.getItem(mk)!==beforeMarker)throw Error('changed')
  const hashes={...previous.hashes},updates=[]
  let kept=0
  for(const entry of entries){
   const {k,name,before,after,oldHash,newHash}=entry
   const current=storage.getItem(name)
   // If a manual write/deletion happened during hashing, remember this key as
   // seen, do not overwrite. Later revisions may update only a prior cloud hash.
   if(current!==before||before!==baseline.get(k)){if(!own(hashes,k))hashes[k]=null;kept++;continue}
   const eligible=own(hashes,k)?hashes[k]!==null&&oldHash===hashes[k]:before===null||oldHash===newHash
   if(!eligible){if(!own(hashes,k))hashes[k]=null;kept++;continue}
   hashes[k]=newHash
   if(before!==after)updates.push({name,before,after,delta:after.length-(before?.length??-name.length)})
  }
  const afterMarker=JSON.stringify({revision:row.revision,hashes})
  updates.sort((a,b)=>a.delta-b.delta)
  updates.push({name:mk,before:beforeMarker,after:afterMarker})
  const done=[]
  try{
   for(const u of updates){
    if(!live(s)||storage.getItem(u.name)!==u.before)throw Error('changed')
    storage.setItem(u.name,u.after);done.push(u)
   }
  }catch{
   // Reverse the successful writes; never undo another tab's newer change.
   let rollbackFailed=false
   for(const u of done.reverse()){
    try{
     if(storage.getItem(u.name)!==u.after)continue
     if(u.before===null)storage.removeItem(u.name)
     else storage.setItem(u.name,u.before)
    }catch{rollbackFailed=true}
   }
   throw Error(rollbackFailed?'rollback':'local')
  }
  return {changed:updates.length-1,kept}
 }
 function rows(value,pack=false){
  if(!Array.isArray(value)||value.length>1)throw Error('response')
  if(value.length===0)return null
  const row=value[0]
  if(!row||!validRevision(row.revision)||(pack&&(!row.pack||typeof row.pack!=='object')))throw Error('response')
  return row
 }
 async function run(s){
  if(!live(s))return
  try{
   const baseline=new Map(kinds().map(k=>[k,localStorage.getItem(key(s.uid,k))]))
   const head=rows(await request(endpoint+'?select=revision',null,s.access))
   if(!live(s))return
   if(!head){say(s,'Личный набор ещё не подключён к этому аккаунту.');return}
   const marker=readMarker(localStorage.getItem(markerKey(s.uid)))
   if(marker.revision>=head.revision){say(s,'Личный набор подключён. Изменения в браузере сохранены.');return}
   const row=rows(await request(endpoint+'?select=revision,pack',null,s.access),true)
   if(!live(s))return
   if(!row||row.revision<head.revision)throw Error('response')
   const result=await install(s,row,baseline)
   if(!live(s)||!result)return
   const editing=!!document.querySelector('.office33 details[open]')
   if(result.changed&&!editing)world.refreshCollection()
   say(s,'Личный набор синхронизирован.'+(result.kept?' Свои изображения и удаления оставлены без изменений.':'')+(result.changed&&editing?' Новые изображения появятся при следующем открытии кабинета. Примерка остаётся на экране.':''))
  }catch(e){
   say(s,e?.message==='rollback'?'Хранилище недоступно; не удалось подтвердить восстановление всех локальных изображений. Проверь набор. Прогресс не затронут.':'Личный набор не удалось обновить. Локальные изображения сохранены; попробуй позже.')
  }
 }
 function refresh(){
  const s=context()
  if(!s)return Promise.resolve()
  const id=identity(s)
  if(jobs.has(id))return jobs.get(id)
  const p=run(s).finally(()=>{if(jobs.get(id)===p)jobs.delete(id)})
  jobs.set(id,p);return p
 }
 async function claim(){
  const s=context()
  if(!s||!pending||claiming)return
  const chosen=pending,id=identity(s)
  pending=null;invalidLink=false;claimError='';claiming=id;updateUI()
  try{
   const ok=await request(claims,{claim_token:chosen},s.access)
   if(!live(s))return
   if(ok!==true){say(s,'Не удалось подключить набор. Ссылка уже использована или недействительна.');return}
   say(s,'Личный набор подключён. Загружаю изображения…')
   // An initial login poll may have observed no row before the claim completed.
   if(jobs.has(id))await jobs.get(id)
   if(live(s))await refresh()
  }catch{
   if(live(s)&&!pending){pending=chosen;claimError='Подключение не подтверждено. Проверь связь и повтори при необходимости.';say(s,claimError)}
  }finally{if(claiming===id)claiming=null;updateUI()}
 }
 captureFragment()
 return Object.freeze({captureFragment,showPending,panel,updateUI,refresh,claim,cancel})
})()
