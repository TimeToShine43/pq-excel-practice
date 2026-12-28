// Laboratory progress is additive to mentor version 1. No route/XP/reward changes.
const lab23State=(()=>{
 const caseId='stock-reconcile-01',steps=Object.freeze(['intake','clean','reconcile','refresh','explain'])
 const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 const day=n=>n===null||int(n,1000000)
 const empty=()=>({attempts:0,maxHint:0,firstSuccess:null,successDay:null,lastCheck:null,lastDay:null,selfReviewed:false,reviewed:[],note:'',minutes:null,startedDay:null,updatedDay:null})
 function valid(ok){if(!ok)throw Error('lab23 progress')}
 function normalize(v={}){
  valid(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>k===caseId))
  const out={}
  for(const [id,byStep] of Object.entries(v)){
   valid(byStep&&typeof byStep==='object'&&!Array.isArray(byStep)&&Object.keys(byStep).every(k=>steps.includes(k)))
   const list={}
   for(const [s,r] of Object.entries(byStep)){
    valid(r&&typeof r==='object'&&!Array.isArray(r)&&int(r.attempts,1e9)&&int(r.maxHint,3)&&[null,'independent','assisted'].includes(r.firstSuccess)&&day(r.successDay)&&[null,'pass','fail'].includes(r.lastCheck)&&day(r.lastDay)&&typeof r.selfReviewed==='boolean'&&Array.isArray(r.reviewed)&&r.reviewed.length<=30&&new Set(r.reviewed).size===r.reviewed.length&&r.reviewed.every(k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(k))&&typeof r.note==='string'&&r.note.length<=600&&(r.minutes===null||int(r.minutes,1440))&&day(r.startedDay)&&day(r.updatedDay))
    valid((r.attempts===0)===(r.lastCheck===null)&&(r.lastCheck===null)===(r.lastDay===null)&&(r.firstSuccess===null)===(r.successDay===null)&&!(r.firstSuccess===null&&r.lastCheck==='pass')&&!(r.firstSuccess==='assisted'&&r.maxHint===0))
    valid(r.startedDay!==null&&r.updatedDay!==null&&r.startedDay<=r.updatedDay&&(r.lastDay===null||r.lastDay>=r.startedDay&&r.lastDay<=r.updatedDay)&&(r.successDay===null||r.lastDay!==null&&r.successDay>=r.startedDay&&r.successDay<=r.lastDay))
    list[s]={attempts:r.attempts,maxHint:r.maxHint,firstSuccess:r.firstSuccess,successDay:r.successDay,lastCheck:r.lastCheck,lastDay:r.lastDay,selfReviewed:r.selfReviewed,reviewed:[...r.reviewed],note:r.note,minutes:r.minutes,startedDay:r.startedDay,updatedDay:r.updatedDay}
   }
   out[id]=list
  }
  return out
 }
 const owner=()=>user||'guest'
 function read(id,s){if(id!==caseId||!steps.includes(s))throw Error('invalid lab id');return mentor.read().lab23[id]?.[s]||empty()}
 function change(id,s,fn,expectedOwner=owner()){
  if(id!==caseId||!steps.includes(s)||owner()!==expectedOwner)return null
  try{
   const v=mentor.read(),r={...(v.lab23[id]?.[s]||empty())},d=Math.max(mentor.today(),r.updatedDay??0)
   r.startedDay??=d;r.updatedDay=d
   fn(r,d);(v.lab23[id]??={})[s]=r
   return mentor.write(v)?read(id,s):null
  }catch{return null}
 }
 function hint(id,s,level,expectedOwner=owner()){if(!int(level,3)||level===0)return null;return change(id,s,r=>{r.maxHint=Math.max(r.maxHint,level)},expectedOwner)}
 function submit(id,s,ok,expectedOwner=owner()){
  if(typeof ok!=='boolean')return null
  return change(id,s,(r,d)=>{r.attempts=Math.min(1e9,r.attempts+1);r.lastCheck=ok?'pass':'fail';r.lastDay=d;if(ok&&r.firstSuccess===null){r.firstSuccess=r.maxHint?'assisted':'independent';r.successDay=d}},expectedOwner)
 }
 function review(id,s,values,expectedOwner=owner()){
  if(!values||typeof values.note!=='string'||values.note.length>600||values.minutes!==null&&!int(values.minutes,1440)||typeof values.selfReviewed!=='boolean'||!Array.isArray(values.reviewed))return null
  return change(id,s,r=>{r.reviewed=[...values.reviewed];r.note=values.note;r.minutes=values.minutes;r.selfReviewed=values.selfReviewed},expectedOwner)
 }
 const confirmed=v=>Object.values(v[caseId]||{}).filter(r=>r.firstSuccess!==null).length
 const selfCount=v=>Object.values(v[caseId]||{}).filter(r=>r.selfReviewed).length
 return {caseId,steps,normalize,read,owner,hint,submit,review,confirmed,selfCount}
})()
