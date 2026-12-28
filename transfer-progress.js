// Optional independent checks. Stable zero-based IDs are bound to existing lesson IDs.
// No rewards, no route prerequisites and no cloud writes. Stored in mentor per browser/account.
const transferProgress=(()=>{
 const sizes=Object.freeze({pivot:16,dax:5,sql:8})
 const ids=Object.freeze(Object.entries(sizes).flatMap(([kind,n])=>Array.from({length:n},(_,i)=>kind+':'+i)))
 const id=(kind,i)=>{const k=kind+':'+i;if(!ids.includes(k)||!Number.isInteger(i))throw Error('transfer id');return k}
 const empty=()=>({attempts:0,firstScore:null,lastScore:null,maxHint:0,firstSuccess:null,successDay:null,lastDay:null})
 const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 const score=n=>n===null||integer(n,100)
 const day=n=>n===null||integer(n,1000000)
 function normalize(v={}){
  if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!ids.includes(k)))throw Error('transfer progress')
  const rows={}
  for(const [k,r] of Object.entries(v)){
   if(!r||typeof r!=='object'||Array.isArray(r)||!integer(r.attempts,1000000000)||!score(r.firstScore)||!score(r.lastScore)||!integer(r.maxHint,3)||![null,'independent','assisted'].includes(r.firstSuccess)||!day(r.successDay)||!day(r.lastDay))throw Error('transfer record')
   if(r.attempts===0?(r.firstScore!==null||r.lastScore!==null||r.firstSuccess!==null||r.lastDay!==null):(r.firstScore===null||r.lastScore===null||r.lastDay===null))throw Error('transfer attempts')
   if(r.firstSuccess===null&&(r.firstScore===100||r.lastScore===100)||(r.firstSuccess===null)!==(r.successDay===null)||r.successDay!==null&&(r.lastDay===null||r.successDay>r.lastDay)||r.firstSuccess==='assisted'&&r.maxHint===0)throw Error('transfer confirmation')
   rows[k]={attempts:r.attempts,firstScore:r.firstScore,lastScore:r.lastScore,maxHint:r.maxHint,firstSuccess:r.firstSuccess,successDay:r.successDay,lastDay:r.lastDay}
  }
  return rows
 }
 // A checked result is distinct from first attempt accuracy. A later hint or
 // failed repeat never overwrites the original independent/assisted confirmation.
 function read(kind,i){const r=mentor.read().transferPractice[id(kind,i)]||empty();return {...r,passed:r.firstSuccess!==null,independent:r.firstSuccess==='independent',hint:r.maxHint>0,first:r.firstScore}}
 function owner(){return user||'guest'}
 function change(kind,i,fn,expectedOwner=owner()){
  if(owner()!==expectedOwner)return null
  try{
   const k=id(kind,i),v=mentor.read(),r={...(v.transferPractice[k]||empty())}
   fn(r);v.transferPractice[k]=r
   return mentor.write(v)?read(kind,i):null
  }catch{return null}
 }
 function hint(kind,i,level=1,expectedOwner=owner()){
  if(!integer(level,3)||level===0)return null
  return change(kind,i,r=>{r.maxHint=Math.max(r.maxHint,level)},expectedOwner)
 }
 function submit(kind,i,value,ok,expectedOwner=owner()){
  if(!integer(value,100)||typeof ok!=='boolean'||(ok?value!==100:value===100))return null
  return change(kind,i,r=>{
   r.attempts=Math.min(1000000000,r.attempts+1);r.firstScore??=value;r.lastScore=value
   r.lastDay=Math.max(r.lastDay??0,mentor.today())
   if(ok&&r.firstSuccess===null){r.firstSuccess=r.maxHint?'assisted':'independent';r.successDay=r.lastDay}
  },expectedOwner)
 }
 function status(r){
  return r.passed?(r.independent?'Подтверждено без подсказки'+(r.firstScore===100?' с первой проверки.':' после исправления.'):'Подтверждено с подсказкой.'):(r.hint?'Подсказка открыта.':'Попробуй без подсказки.')
 }
 function text(r){return status(r)+' • Попыток: '+r.attempts+(r.maxHint?' · уровень помощи '+r.maxHint:'')+'. Сохраняется в браузере и JSON, без XP и изменения маршрута.'}
 return {ids,id,normalize,read,owner,hint,submit,status,text}
})()
