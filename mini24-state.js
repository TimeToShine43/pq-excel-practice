// One recorded check per family per local day. A hint survives reload and profile changes.
const mini24State=(()=>{
 const ids=['composite','operation','outer','sumifs'].flatMap(k=>[1,2].map(n=>'m-'+k+'-0'+n))
 const owner=()=>user||'guest'
 const items=()=>typeof mini24Data!=='undefined'&&mini24Data.version===1?mini24Data.items:[]
 const int=(x,max=1000000)=>Number.isInteger(x)&&x>=0&&x<=max
 const valid=x=>{if(!x)throw Error('mini24')}
 const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)
 function normalize(raw={}){
  valid(plain(raw))
  const result={}
  for(const [id,r] of Object.entries(raw)){
   valid(ids.includes(id)&&plain(r)&&int(r.attempts)&&int(r.hints)&&typeof r.pending==='boolean')
   valid(!r.pending||r.hints>0)
   const record=x=>{
    if(x===null)return null
    valid(plain(x)&&int(x.day)&&typeof x.ok==='boolean'&&typeof x.help==='boolean'&&(!x.help||r.hints>0))
    return {day:x.day,ok:x.ok,help:x.help}
   }
   const first=record(r.first),last=record(r.last),success=record(r.success)
   valid((!first)===(r.attempts===0)&&(!last)===(!first)&&int(r.rank,3)&&int(r.due)&&int(r.gap))
   if(first){
    valid(first.day<=last.day&&r.attempts<=last.day-first.day+1)
    valid(r.attempts===1?JSON.stringify(first)===JSON.stringify(last):first.day<last.day)
    valid(!success||success.ok&&success.day>=first.day&&success.day<=last.day)
    valid(!first.ok||success?.day===first.day&&success.help===first.help)
    valid(!last.ok||success)
    valid(!success||success.day!==first.day||first.ok)
    valid(!success||success.day!==last.day||last.ok&&last.help===success.help)
    valid((last.ok&&!last.help)===(r.rank>0)&&r.due===last.day+[1,1,3,7][r.rank])
    valid(!r.gap||r.rank>1&&r.gap<=last.day)
   }else valid(!success&&!r.rank&&!r.due&&!r.gap&&r.pending)
   result[id]={attempts:r.attempts,hints:r.hints,pending:r.pending,first,last,success,rank:r.rank,due:r.due,gap:r.gap}
  }
  return result
 }
 function latest(item,rows){
  return items().filter(x=>x.family===item.family&&rows[x.id]?.last)
    .map(x=>({item:x,...rows[x.id]})).sort((a,b)=>b.last.day-a.last.day)[0]
 }
 function save(item,who,ok){
  if(who!==owner()||!items().includes(item))return null
  try{
   // Don't replace a profile with defaults if reading storage failed.
   const raw=localStorage.getItem('mentor-1:'+who)
   const v=mentor.normalize(raw===null?undefined:JSON.parse(raw))
   const rows=v.mini24,d=mentor.today(),prev=latest(item,rows)
   if(prev&&(prev.due>d||prev.item.id===item.id))return null
   if(!prev&&item.variant!==1)return null
   const r=rows[item.id]??={attempts:0,hints:0,pending:false,first:null,last:null,success:null,rank:0,due:0,gap:0}
   if(ok===undefined){
    if(!r.pending)r.hints++
    r.pending=true
   }else{
    if(typeof ok!=='boolean')return null
    const event={day:d,ok,help:r.pending}
    r.first??=event
    if(ok)r.success??=event
    r.last=event;r.attempts++;r.pending=false
    const spaced=prev&&prev.item.id!==item.id&&prev.rank>0&&prev.due<=d
    r.rank=!ok||event.help?0:spaced?Math.min(3,prev.rank+1):1
    r.gap=r.rank>1?d-prev.last.day:0
    r.due=d+[1,1,3,7][r.rank]
   }
   return mentor.write(v)?r:null
  }catch{return null}
 }
 return {owner,normalize,latest,items,save}
})()
