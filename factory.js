// Identical seeded data in the checking tab and in the workbook worker.
const factory=(()=>{
 const sizes=[40,250,2500,15000,100000],names=['Север','Центр','Юг','Восток']
 function create(seed,level,emit,stats){
  let s=seed
  const rand=n=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return Math.floor(s/4294967296*n)}
  const sources=names.slice(0,[2,2,3,4,4][level]),n=sizes[level],keys=[6,18,40,90,200][level],totals=new Map()
  let copies=0,sum=0
  for(let b=0;b<sources.length;b++){
   const stat={name:sources[b],count:0,dup:0,sum:0,lo:Infinity,hi:0,zero:0}
   if(stats)stats.push(stat)
   let prev
   const rows=[],dirty=level>=2,heads=['Операция',dirty&&b%2?'Код':'ПДМ','Назначение','Количество','Склад']
   for(let j=b;j<n;j+=sources.length){
    stat.count++
    if(level&&prev&&rand(13)===0){copies++;stat.dup++;if(emit)rows.push(prev);continue}
    const p='P-'+(101+rand(keys)+(level?b:0)),d=['Сборка','Ремонт','Резерв'][rand(3)],q=rand(49)
    stat.sum+=q;stat.lo=Math.min(stat.lo,q);stat.hi=Math.max(stat.hi,q);stat.zero+=+(q===0)
    const raw=dirty&&rand(3)===0?' '+p.toLowerCase()+' ':p
    const row=['T'+(100001+j),raw,dirty&&rand(4)===0?d+' ':d,q,sources[b]]
    prev=row;if(emit)rows.push(row)
    const k=p+'|'+d
    if(!totals.has(k))totals.set(k,[p,d,...sources.map(()=>0),0])
    const r=totals.get(k);r[2+b]+=q;r[r.length-1]+=q;sum+=q
   }
   if(emit)emit(b,sources[b],heads,rows)
  }
  return {sources,n,copies,sum,table:[['ПДМ','Назначение',...sources,'Всего'],...Array.from(totals.values()).sort((a,b)=>a[0].localeCompare(b[0])||a[1].localeCompare(b[1]))]}
 }
 function exercise(job){
  const stats=[],x=create(job.seed,job.level,null,stats)
  if(job.kind>=3)assignments.solve(job,x,stats)
  if(job.kind===1){
   const grouped=new Map()
   for(const [p,d,...vals] of x.table.slice(1)){
    if(!grouped.has(d))grouped.set(d,[d,...vals.map(()=>0)])
    vals.forEach((v,j)=>grouped.get(d)[j+1]+=v)
   }
   x.table=[x.table[0].slice(1),...grouped.values()]
  }
  if(job.kind===2){
   const lines=x.table.slice(1).map(([p,d,a,...other])=>[p,d,a,other.at(-1)-a,other.at(-1)-2*a])
   x.table=[['ПДМ','Назначение','Север','Остальные','Разница'],...lines]
  }
  return x
 }
 return {sizes,names,create,exercise}
})()
