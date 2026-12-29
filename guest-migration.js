// Explicit one-time copy from guest to a fresh authenticated account.
// No server transaction is assumed: local copy is atomic, each base course
// upload uses its stable device key and can be retried independently.
const guestMigration=(()=>{
 const fields=['started','done','verified','quiz','hinted','transfer','independent']
 const courses=[['pq','pq_devices',()=>pqLessons],['xl','excel_devices',()=>xlLessons]]
 const messages=new Map()
 let active=null
 const ctx=()=>artSession()
 const live=s=>{const a=ctx();return !!a&&a.uid===s.uid&&a.epoch===s.epoch}
 const isCurrent=d=>active===d&&live(d.session)
 const disabled=()=>active&&isCurrent(active)
 function snapshot(){
  try{const v=guestMigrationLocal.snapshot();return guestMigrationLocal.hasProgress(v)?v:null}
  catch{return null}
 }
 function shouldOffer(){
  const s=ctx();return !!s&&!!snapshot()&&guestMigrationLocal.localEmpty(s.uid)
 }
 function note(s,text){
  if(!live(s))return
  messages.set(s.uid,text)
  const el=document.getElementById('guestMigrationAccountStatus');if(el)el.textContent=text
 }
 function localPending(uid){
  return courses.some(([short])=>{try{return !!JSON.parse(localStorage.getItem(short+':'+uid))?.dirty}catch{return true}})
 }
 function accountPanel(){
  const s=ctx();if(!s)return ''
  const migrated=guestMigrationLocal.isMigrated(s.uid),has=!!snapshot()
  if(!migrated&&!has&&!messages.has(s.uid))return ''
  // Status gets its content through textContent, not HTML.
  return '<div class="actions">'+(!migrated&&has?'<button id="guestMigrationOpen" class="btn" type="button" onclick="guestMigration.open()">Перенести гостевой прогресс</button>':'')+'</div><p id="guestMigrationAccountStatus" role="status" aria-live="polite"></p>'
 }
 function updateAccount(){
  const s=ctx(),el=document.getElementById('guestMigrationAccountStatus')
  if(!s||!el)return
  el.textContent=messages.get(s.uid)||(guestMigrationLocal.isMigrated(s.uid)?(localPending(s.uid)?'Гостевой прогресс перенесён локально. Базовые отметки ждут отправки.':'Гостевой прогресс уже перенесён.'):'')
 }
 // Fail closed on malformed server rows. Empty/default records from accounts
 // initialized before this feature are accepted; unknown fields aren't assumed empty.
 function rowsEmpty(value,defs,legacy=true){
  if(!Array.isArray(value))throw Error('response')
  const devices=new Set()
  let empty=true
  for(const row of value){
   if(!row||typeof row.device!=='string'||!row.device||devices.has(row.device)||!Array.isArray(row.lessons))throw Error('response')
   devices.add(row.device)
   // An account opened before this feature may have initialized empty rows.
   if(legacy&&row.lessons.length===0)continue
   if(row.lessons.length!==defs.length)throw Error('response')
   row.lessons.forEach(v=>{
    if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['steps','errors','misses',...fields].includes(k)))throw Error('response')
   })
   const normalized=portable.course(row.lessons,defs,legacy)
   if(normalized.some(v=>v.steps.some(Boolean)||fields.some(k=>v[k])||v.errors||v.misses))empty=false
  }
  return empty
 }
 function gearEmpty(rows){
  if(!Array.isArray(rows)||rows.length>1||rows.some(r=>!r||!validGear(r.gear)))throw Error('response')
  return rows.every(r=>r.gear.every(x=>x===0))
 }
 function rewardsEmpty(rows){
  if(!Array.isArray(rows)||rows.some(r=>!r||!Number.isInteger(r.item)||r.item<0||r.item>=prices.length)||new Set(rows.map(r=>r.item)).size!==rows.length)throw Error('response')
  return rows.length===0
 }
 async function checkedSession(s){
  await chain
  if(!live(s))throw Error('session')
  if(Date.now()>expiry-60000){
   const next=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:refresh})
   if(!live(s))throw Error('session')
   session(next)
  }
  return {...s,access:token}
 }
 async function remoteEmpty(s){
  const suffix='&owner=eq.'+encodeURIComponent(s.uid),a=s.access
  const [pq,xl,gear,rewards]=await Promise.all([
   request('/rest/v1/pq_devices?select=device,lessons'+suffix,null,a),
   request('/rest/v1/excel_devices?select=device,lessons'+suffix,null,a),
   request('/rest/v1/practice_outfits?select=gear'+suffix,null,a),
   request('/rest/v1/practice_rewards?select=item'+suffix,null,a)
  ])
  if(!live(s))throw Error('session')
  const empty=[rowsEmpty(pq,pqLessons),rowsEmpty(xl,xlLessons),gearEmpty(gear),rewardsEmpty(rewards)]
  return empty.every(Boolean)
 }
 // Retries update only the same device row. The inactive course is also
 // retried from normal sync, so users needn't switch tabs to finish the copy.
 async function flushPending(s,skip=''){
  const result={sent:[],failed:[]}
  if(!live(s)||!guestMigrationLocal.isMigrated(s.uid))return result
  for(const [short,table,defs] of courses){
   if(short===skip||!live(s))continue
   const cacheKey=short+':'+s.uid
   try{
    const before=localStorage.getItem(cacheKey)
    if(!before)continue
    const saved=JSON.parse(before)
    if(!saved.dirty)continue
    rowsEmpty([{device:saved.device,lessons:saved.lessons}],defs(),false) // validate, not require empty
    const sent=JSON.stringify(saved.lessons)
    await request('/rest/v1/'+table,{device:saved.device,owner:s.uid,lessons:saved.lessons},s.access,'resolution=merge-duplicates,return=minimal')
    if(!live(s))return result
    const current=JSON.parse(localStorage.getItem(cacheKey))
    // Don't clear a newer local edit or another device's changes.
    if(current?.device===saved.device&&JSON.stringify(current.lessons)===sent){
     localStorage.setItem(cacheKey,JSON.stringify({...current,dirty:false}))
     if(accountKey(s.uid)===cacheKey&&device===saved.device&&JSON.stringify(local)===sent)dirty=false
     result.sent.push(short)
    }else result.failed.push(short)
   }catch{result.failed.push(short)}
  }
  if(live(s)&&result.failed.length)note(s,'Гостевой прогресс сохранён локально. Не все базовые отметки отправлены; повтори синхронизацию.')
  else if(live(s)&&!localPending(s.uid))note(s,'Гостевой прогресс перенесён. Базовые отметки синхронизированы; дополнительные результаты сохранены в этом браузере.')
  return result
 }
 function refreshLocal(s){
  if(!live(s))throw Error('session')
  const saved=safeRead(accountKey(s.uid),null)
  if(!saved?.device)throw Error('cache')
  device=saved.device;local=clean(saved.lessons);dirty=!!saved.dirty;other=[];alt=null;data=merge([local])
  profileOwner=undefined;loadGear()
  scratchAnswers.clear();render()
 }
 function status(d,text){if(isCurrent(d)){d.status.textContent=text;note(d.session,text)}}
 function setBusy(d,busy){
  d.busy=busy;d.confirm.disabled=busy;d.cancel.disabled=busy;d.backup.disabled=busy
 }
 function summary(d,v){
  const scores=guestMigrationLocal.stats(v)
  const values=[
   ['Power Query · завершено',scores['Power Query']],['Excel · завершено',scores['Excel 2016']],
   ['Проверенные таблицы',scores['Проверки']],['Сводные',scores['Сводные']],
   ['DAX и SQL',scores['DAX и SQL']],['Продвинутые задачи',scores['Продвинутые задачи']],
   ['Доп. самостоятельные',scores['Доп. самостоятельные упражнения']],['Мини-проверки · верно',scores['Мини-проверки · верно']],
   ['Лаборатория · таблицы',scores['Лаборатория · таблицы']],['Проект',scores['Проект']],
   ['Опыт',scores['Опыт']]
  ]
  d.summary.replaceChildren()
  for(const [label,value] of values){const el=document.createElement('span'),b=document.createElement('b');el.style.padding='7px 10px';el.style.border='1px solid var(--world-line)';el.style.borderRadius='8px';el.textContent=label+' · ';b.textContent=String(value??0);el.append(b);d.summary.append(el)}
 }
 function resume(s){
  if(!live(s))return
  const before=location.hash;privateArtSync.showPending()
  if(before!==location.hash)render()
  privateArtSync.refresh();sync()
 }
 function close(d){
  if(active!==d||d.busy)return
  active=null;d.dialog.close();d.dialog.remove();resume(d.session)
 }
 function sessionChanged(){
  if(!active)return
  const d=active;active=null;d.dialog.close();d.dialog.remove()
 }
 function open(auto=false){
  if(active)return true
  const s=ctx(),v=snapshot()
  if(!s||!v)return false
  if(!guestMigrationLocal.localEmpty(s.uid)){if(!auto)note(s,'Перенос недоступен: в аккаунте уже есть локальные данные или выполненный перенос.');return false}
  const dialog=document.createElement('dialog');dialog.id='guestMigrationDialog';dialog.className='copyBox';dialog.setAttribute('aria-labelledby','guestMigrationTitle')
  dialog.style.width='min(680px, calc(100vw - 24px))';dialog.style.maxWidth='calc(100vw - 24px)';dialog.style.maxHeight='calc(100dvh - 24px)'
  dialog.innerHTML='<h2 id="guestMigrationTitle">Перенести гостевой прогресс?</h2><p id="guestMigrationOwner"></p><div id="guestMigrationSummary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:7px"></div><p>Перенос разрешён только в пустой аккаунт. Проверю оба курса и награды перед записью. Гостевой профиль и его резервная копия останутся.</p><p><strong>Базовые отметки Excel и Power Query</strong> отправятся в облако. Остальные результаты, покупки, журнал и герой сохранятся для аккаунта в этом браузере. Рабочие файлы и несохранённые ответы не переносятся. Личный арт гостя копируется только локально в пустые слоты аккаунта, без замены своих картинок и без отправки в облако.</p><p id="guestMigrationStatus" role="status" aria-live="polite"></p><div class="actions"><button id="guestMigrationBackup" class="btn" type="button">Скачать гостевой JSON</button><button id="guestMigrationCancel" class="btn" type="button" autofocus>Не сейчас</button><button id="guestMigrationConfirm" class="btn primary" type="button">Перенести в аккаунт</button></div>'
  document.getElementById('accountBox')?.close()
  document.body.append(dialog)
  const d={session:s,source:v,dialog,summary:dialog.querySelector('#guestMigrationSummary'),status:dialog.querySelector('#guestMigrationStatus'),confirm:dialog.querySelector('#guestMigrationConfirm'),cancel:dialog.querySelector('#guestMigrationCancel'),backup:dialog.querySelector('#guestMigrationBackup'),busy:false,committed:false}
  active=d
  dialog.querySelector('#guestMigrationOwner').textContent='Аккаунт: '+(s.email||'текущий')
  summary(d,v)
  d.confirm.onclick=()=>transfer(d)
  d.backup.onclick=()=>{
   if(!isCurrent(d)||d.busy)return
   try{
    const v=guestMigrationLocal.snapshot();const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'}))
    a.download='Excel-PQ-guest-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);status(d,'Гостевая копия подготовлена. Проверь папку загрузок.')
   }catch{status(d,'Не удалось подготовить гостевой JSON. Исходные данные не изменены.')}
  }
  d.cancel.onclick=()=>close(d)
  dialog.addEventListener('cancel',e=>{e.preventDefault();close(d)})
  dialog.addEventListener('close',()=>{if(active===d){active=null;dialog.remove();resume(d.session)}})
  dialog.showModal();return true
 }
 async function transfer(d){
  if(!isCurrent(d)||d.busy||d.committed)return
  setBusy(d,true);status(d,'Проверяю, что аккаунт пуст…')
  try{
   const s=await checkedSession(d.session)
   if(!isCurrent(d))return
   if(!guestMigrationLocal.localEmpty(s.uid)){status(d,'Перенос не выполнен: в аккаунте уже есть локальные данные.');return}
   if(!await remoteEmpty(s)){status(d,'Перенос не выполнен: в аккаунте уже есть облачный прогресс или награды. Ничего не заменено.');return}
   if(!isCurrent(d))return
   const result=guestMigrationLocal.apply(s.uid,d.source)
   if(!result.ok){
    if(result.code==='source-changed'){const latest=snapshot();if(latest){d.source=latest;summary(d,latest);status(d,'Гостевой прогресс изменился. Проверь новые показатели и подтверди перенос ещё раз.');return}}
    status(d,result.message||'Перенос не выполнен. Гостевой профиль не изменён.');return
   }
   d.committed=true
   status(d,'Гостевой прогресс сохранён. Проверяю личный арт…')
   let artNotice=''
   if(typeof guestMigrationLocal.copyArt==='function'){
    try{const copied=await guestMigrationLocal.copyArt(s.uid);artNotice=copied.ok?(copied.count>0?' Личный арт: '+copied.count+' новых изображений скопировано локально, свои изображения не заменены.':''):' Личный арт остался в гостевом профиле.'}catch{artNotice=' Личный арт остался в гостевом профиле.'}
   }else artNotice=' Личный арт остаётся в гостевом профиле.'
   if(!isCurrent(d))return
   refreshLocal(s)
   status(d,'Гостевой прогресс сохранён для аккаунта в этом браузере. Отправляю базовые отметки…')
   const sent=await flushPending(s)
   if(!isCurrent(d))return
   const pending=sent.failed.length||localPending(s.uid)
   status(d,(pending?'Гостевой прогресс сохранён локально. Не все базовые отметки отправлены; можно повторить.':'Готово: гостевой прогресс перенесён, базовые отметки синхронизированы. Дополнительные результаты сохранены в этом браузере.')+artNotice)
   d.cancel.textContent='Готово'
   if(pending){d.confirm.textContent='Повторить отправку';d.confirm.onclick=()=>retry(d)}
   else d.confirm.hidden=true
  }catch{
   status(d,d.committed?'Гостевой прогресс сохранён локально. Отправка не завершена; повтори синхронизацию.':'Не удалось проверить пустой аккаунт. Перенос не выполнен, данные не изменены.')
   if(d.committed){d.cancel.textContent='Готово';d.confirm.textContent='Повторить отправку';d.confirm.onclick=()=>retry(d)}
  }finally{if(isCurrent(d))setBusy(d,false)}
 }
 async function retry(d){
  if(!isCurrent(d)||d.busy||!d.committed)return
  setBusy(d,true);status(d,'Повторяю отправку базовых отметок…')
  try{
   const s=await checkedSession(d.session),r=await flushPending(s)
   if(!isCurrent(d))return
   const pending=r.failed.length||localPending(s.uid)
   status(d,pending?'Базовые отметки ещё ждут отправки; локальные данные сохранены.':'Базовые отметки синхронизированы. Дополнительные результаты сохранены в этом браузере.')
   if(!pending)d.confirm.hidden=true
  }catch{status(d,'Нет связи. Локальные данные сохранены; попробуй позже.')}
  finally{if(isCurrent(d))setBusy(d,false)}
 }
 function syncComplete(s){if(live(s)&&guestMigrationLocal.isMigrated(s.uid)&&!localPending(s.uid))note(s,'Гостевой прогресс перенесён. Базовые отметки синхронизированы; дополнительные результаты сохранены в этом браузере.')}
 return {syncComplete,shouldOffer,offer:()=>open(true),open,accountPanel,updateAccount,blocking:disabled,flushPending,sessionChanged}
})()
