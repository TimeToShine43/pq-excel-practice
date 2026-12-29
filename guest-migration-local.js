/* One-time local guest -> empty account transfer. No network or active-user mutation.
   Source is the existing validated backup snapshot (also usable while logged in).
   Account/core sync, consent and remote emptiness checks belong to the controller. */
const guestMigrationLocal=(()=>{
 'use strict'
 const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k)
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const validUid=uid=>typeof uid==='string'&&uid!=='guest'&&/^[A-Za-z0-9_-]{1,128}$/.test(uid)
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
 const marker=uid=>'practice.guest-migration:'+uid
 const names=['pq','xl','fox-v1','trophies-v1','pivot-1','journal-1','labs-1','project-1','mentor-1']
 const key=(name,uid)=>name+':'+uid
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const only=(v,ks)=>plain(v)&&Object.keys(v).every(k=>ks.includes(k))
 const fail=()=>{throw Error('invalid')}
 const blank=()=>portable.parse({format:'excel-pq',version:1,created:new Date(0).toISOString(),pq:clean([],pqLessons),xl:clean([],xlLessons),gear:[0,0,0,0],ledger:[],theme:'dark'})
 // Theme is a preference shared across profiles; timestamp is backup metadata.
 const progress=v=>[v.pq,v.xl,v.gear,v.ledger,v.pivot,v.journal,v.labs,v.project,v.mentor]
 function snapshot(){return portable.guest()}
 function stats(v){return portable.stats(portable.parse(v))}
 function hasProgress(v){return !same(progress(portable.parse(v)),progress(blank()))}
 function isMigrated(uid){try{return validUid(uid)&&localStorage.getItem(marker(uid))!==null}catch{return false}}
 // Existing normalizers intentionally support legacy defaults and discard unknown
 // fields. For *target* replacement, reject unknown fields rather than overwrite
 // potentially newer/unrecognized records. Missing legacy defaults are accepted.
 function knownTree(raw,out){
  if(raw===null||typeof raw!=='object')return true
  if(Array.isArray(raw))return Array.isArray(out)&&raw.length<=out.length&&raw.every((x,i)=>knownTree(x,out[i]))
  return plain(out)&&Object.keys(raw).every(k=>own(out,k)&&knownTree(raw[k],out[k]))
 }
 function normalizeKnown(raw,normalizer){
  const v=normalizer(raw===null?undefined:raw)
  if(raw!==undefined&&!knownTree(raw,v))fail()
  return v
 }
 function readRaw(raw){return raw===null?undefined:JSON.parse(raw)}
 function readCourse(raw,defs){
  if(raw===undefined||raw===null)return {lessons:clean([],defs),device:null}
  if(!only(raw,['device','lessons','dirty'])||!own(raw,'device')||!own(raw,'lessons')||
     !uuid.test(raw.device)||typeof raw.device!=='string'||(own(raw,'dirty')&&typeof raw.dirty!=='boolean'))fail()
  const rows=raw.lessons
  // Empty arrays/null are valid earlier uninitialized caches. Nonempty rows
  // use the existing legacy-aware validator, not clean() on arbitrary data.
  const lessons=rows===null||Array.isArray(rows)&&!rows.length?clean([],defs):portable.course(rows,defs,true)
  if(!knownTree(rows,lessons))fail()
  return {lessons,device:raw.device}
 }
 function readTarget(uid){
  if(!validUid(uid))fail()
  const ks=[...names.map(n=>key(n,uid)),marker(uid)]
  const raw=Object.fromEntries(ks.map(k=>[k,localStorage.getItem(k)]))
  if(raw[marker(uid)]!==null)fail()
  const read=n=>readRaw(raw[key(n,uid)])
  const pq=readCourse(read('pq'),pqLessons),xl=readCourse(read('xl'),xlLessons)
  const gear=read('fox-v1')
  if(gear!==undefined&&gear!==null&&(!only(gear,['gear','pending'])||!validGear(gear.gear)||own(gear,'pending')&&typeof gear.pending!=='boolean'||gear.pending===true))fail()
  const v=blank()
  const ledger=read('trophies-v1')
  const target=portable.parse({...v,pq:pq.lessons,xl:xl.lessons,gear:gear?.gear||v.gear,ledger:ledger??v.ledger,
    pivot:normalizeKnown(read('pivot-1'),pivots.normalize),journal:normalizeKnown(read('journal-1'),journal.normalize),
    labs:normalizeKnown(read('labs-1'),lab.normalize),project:normalizeKnown(read('project-1'),capstone.normalize),
    mentor:normalizeKnown(read('mentor-1'),mentor.normalize)})
  if(!same(progress(target),progress(v)))fail()
  return {raw}
 }
 function localEmpty(uid){try{readTarget(uid);return true}catch{return false}}
 // Use a stable UUID scoped to this UID/course, including when a previously
 // initialized blank cache had a random ID. A remote blank row remains zero;
 // identical migration retries cannot accumulate counters on new devices.
 // Supabase UID is a UUID; fallback supports only synthetic/local test IDs.
 function migrationDevice(uid,course){
  let h=uid.replaceAll('-','').toLowerCase()
  if(!uuid.test(uid)){
   h=[0x811c9dc5,0xa1b2c3d4,0x243f6a88,0xb7e15162].map(seed=>{
    let n=seed
    for(const c of uid)n=Math.imul(n^c.charCodeAt(0),0x01000193)
    return (n>>>0).toString(16).padStart(8,'0')
   }).join('')
  }
  const a=[...h]
  a[0]=(parseInt(a[0],16)^10).toString(16)
  a[12]='4';a[16]=((parseInt(a[16],16)&3)|8).toString(16)
  a[31]=(parseInt(a[31],16)^(course==='pq'?1:2)).toString(16)
  h=a.join('')
  return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')
 }
 const failure=(code,message,rollback=true)=>({ok:false,code,message,rollback})
 function apply(uid,source){
  let v,b
  try{
   if(!validUid(uid)||user!==uid)fail()
   v=portable.parse(source);b=blank()
  }catch{return failure('invalid','Не удалось прочитать гостевой прогресс. Перенос не выполнен.')}
  if(same(progress(v),progress(b)))return failure('empty-source','В гостевом профиле нет сохранённого прогресса для переноса.')
  try{if(!same(snapshot(),v))return failure('source-changed','Гостевой прогресс изменился. Открой предварительный просмотр снова.')}
  catch{return failure('invalid','Не удалось прочитать гостевой прогресс. Перенос не выполнен.')}
  let target
  try{target=readTarget(uid)}catch{return failure('target-not-empty','Аккаунт уже содержит локальные данные, отметку переноса или повреждённое сохранение. Перенос не выполнен.')}
  const dirty={pq:!same(v.pq,b.pq),xl:!same(v.xl,b.xl)}
  const mkey=marker(uid)
  const values={
   pq:{device:migrationDevice(uid,'pq'),lessons:v.pq,dirty:dirty.pq},
   xl:{device:migrationDevice(uid,'xl'),lessons:v.xl,dirty:dirty.xl},
   'fox-v1':{gear:v.gear,pending:v.gear.some(Boolean)},'trophies-v1':v.ledger,
   'pivot-1':v.pivot,'journal-1':v.journal,'labs-1':v.labs,'project-1':v.project,'mentor-1':v.mentor
  }
  const updates=names.map(n=>{
   const k=key(n,uid),old=target.raw[k],next=JSON.stringify(values[n])
   return {k,old,next,delta:next.length-(old?.length??-k.length)}
  }).sort((a,b)=>a.delta-b.delta)
  // Reserve the one-time marker first, then fit shrinking values before growing
  // values. Each storage operation is atomic; reverse successful writes on
  // failure to restore exact target bytes. No guest/theme/art key is touched.
  const claim={k:mkey,old:null,next:JSON.stringify({version:1,created:new Date().toISOString(),sourceCreated:v.created,attempt:crypto.randomUUID()})}
  const written=[]
  try{
   // Recheck normalized guest data and the exact target bytes before mutation.
   if(!same(snapshot(),v))return failure('source-changed','Гостевой прогресс изменился. Открой предварительный просмотр снова.')
   if(Object.entries(target.raw).some(([k,old])=>localStorage.getItem(k)!==old))return failure('target-not-empty','Локальные данные аккаунта изменились. Перенос не выполнен.')
   for(const u of [claim,...updates]){
    if(localStorage.getItem(mkey)!==(written.length?claim.next:null)||localStorage.getItem(u.k)!==u.old)throw Error('concurrent')
    if(u.next===u.old)continue
    localStorage.setItem(u.k,u.next);written.push(u)
   }
   if(localStorage.getItem(mkey)!==claim.next||updates.some(u=>localStorage.getItem(u.k)!==u.next))throw Error('concurrent')
  }catch{
   let rolledBack=true
   for(const u of written.reverse()){
    try{
     // If another tab changed a key since our write, never overwrite its value.
     if(localStorage.getItem(u.k)!==u.next){rolledBack=false;continue}
     if(u.old===null)localStorage.removeItem(u.k);else localStorage.setItem(u.k,u.old)
    }catch{rolledBack=false}
   }
   if(rolledBack)try{rolledBack=Object.entries(target.raw).every(([k,old])=>localStorage.getItem(k)===old)}catch{rolledBack=false}
   return failure('storage',rolledBack?'Перенос прерван. Предыдущие данные сохранены. Проверь свободное место в браузере.':'Перенос прерван другим изменением хранилища. Гостевой прогресс не изменён; открой аккаунт заново перед следующей попыткой.',rolledBack)
  }
  return {ok:true,uid,stats:portable.stats(v),dirty}
 }
 // Manual art is local-only, separate from the backup and core transaction.
 // Never overwrite any target image (even a locally changed one). The private
 // cloud pack can fill other missing images according to its own account scope.
 const artKinds=Object.freeze(['hero',...Array.from({length:6},(_,i)=>'outfit-'+i),...Array.from({length:5},(_,i)=>'companion-'+i),'office-work-0','office-think-0'])
 const artKey=(kind,uid)=>'learning-world-art:'+kind+':'+uid
 async function validArt(kind,value){
  try{
   const pose=kind.startsWith('office-'),preset=kind.startsWith('outfit-')
   // Existing individual uploads: hero/companion files up to 1.5 MB,
   // preset canvas data up to 950k chars; office v2 poses up to 700k chars.
   if(typeof value!=='string'||value.length>(pose?700000:preset?950000:2000100))return false
   const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
   if(!m||m[2].length%4!==0||pose&&m[1]==='jpeg')return false
   const raw=atob(m[2]),byte=i=>raw.charCodeAt(i)
   if(btoa(raw)!==m[2])return false
   if(m[1]==='png'&&raw.slice(0,8)!=='\x89PNG\r\n\x1a\n')return false
   if(m[1]==='jpeg'&&!(byte(0)===255&&byte(1)===216&&byte(2)===255))return false
   if(m[1]==='webp'&&!(raw.slice(0,4)==='RIFF'&&raw.slice(8,12)==='WEBP'&&byte(4)+byte(5)*256+byte(6)*65536+byte(7)*16777216+8===raw.length))return false
   const img=new Image()
   img.src=value
   await img.decode()
   const w=img.naturalWidth,h=img.naturalHeight,limit=pose||preset?2048:8192
   return Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=limit&&h<=limit&&(!pose||Math.abs(w/h/(16/9)-1)<=.01)
  }catch{return false}
 }
 async function copyArt(uid){
  let count=0,skipped=0,invalid=0,existing=0
  const summary=(ok,message='',rollback=true)=>({ok,count,skipped,invalid,existing,message,rollback})
  const written=[]
  try{
   if(!validUid(uid)||user!==uid)return summary(false,'Некорректный аккаунт для локального арта.')
   const epoch=artEpoch,mark=localStorage.getItem(marker(uid)),parsed=JSON.parse(mark)
   if(parsed?.version!==1||typeof parsed.attempt!=='string'||!uuid.test(parsed.attempt))return summary(false,'Перенос прогресса не подтверждён.')
   const candidates=[]
   for(const kind of artKinds){
    const from=artKey(kind,'guest'),to=artKey(kind,uid),value=localStorage.getItem(from)
    if(value===null){skipped++;continue}
    if(localStorage.getItem(to)!==null){existing++;continue}
    if(!await validArt(kind,value)){invalid++;continue}
    candidates.push({from,to,value})
   }
   if(user!==uid||artEpoch!==epoch||localStorage.getItem(marker(uid))!==mark)return summary(false,'Аккаунт изменился. Личный арт гостя сохранён без изменений.')
   for(const c of candidates.sort((a,b)=>a.value.length-b.value.length)){
    if(localStorage.getItem(c.from)!==c.value){skipped++;continue}
    if(localStorage.getItem(c.to)!==null){existing++;continue}
    localStorage.setItem(c.to,c.value);written.push(c)
   }
   count=written.length
   return summary(true)
  }catch{
   let rolledBack=true
   for(const c of written.reverse()){
    try{
     if(localStorage.getItem(c.to)===c.value)localStorage.removeItem(c.to)
     else rolledBack=false
    }catch{rolledBack=false}
   }
   count=0
   return summary(false,rolledBack?'Личный арт не скопирован. Гостевые изображения и перенесённый прогресс сохранены. Место можно освободить и установить набор отдельно.':'Локальный арт частично изменился из-за другого действия в браузере. Гостевые изображения и перенесённый прогресс не изменены.',rolledBack)
  }
 }
 return {snapshot,stats,hasProgress,localEmpty,isMigrated,apply,copyArt}
})()
