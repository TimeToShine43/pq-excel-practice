const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const get=(name,key)=>JSON.parse(vm.runInNewContext(fs.readFileSync(name+'.js','utf8')+'\nJSON.stringify('+key+')'))
const tasks=get('mini24-data','mini24Data').items,cat=get('skill-catalog','skillCatalog').items
assert.equal(new Set(tasks.map(x=>x.id)).size,8)
assert.equal(tasks.length,8)
for(const x of tasks){
 const pair=tasks.filter(y=>y.family===x.family)
 assert.deepEqual(pair.map(y=>y.variant),[1,2])
 assert.notDeepEqual(pair[0].table.rows,pair[1].table.rows)
 assert(x.requires.every(id=>cat.some(c=>c.id===id)))
 assert(x.skills.every(s=>cat.some(c=>c.skills.includes(s))))
 assert(x.minutes>=3&&x.minutes<=5&&x.hint&&x.explanation)
 assert(x.table.rows.every(r=>r.length===x.table.columns.length))
}
const [a,b,c,d,e,f,g,h]=tasks.map(x=>x.table.rows)
const sum=rows=>rows.reduce((n,r)=>n+r.at(-1),0)
const unique=(rows,k)=>[...new Map(rows.map(r=>[JSON.stringify(k(r)),r])).values()]
const answers=[sum(a.filter(r=>r[0]==='K-17'&&r[1]==='Ремонт')),
 unique(b,r=>r.slice(1,3)).length+' строки',sum(unique(c,r=>r[0])),
 'Удалить одну копию '+d[3][1]+' на складе '+d[3][0],
 e.filter(r=>r[1]==='—'&&r[2]!=='—').length,
 sum(f.filter(r=>r[2]!=='—'))-sum(f.filter(r=>r[1]!=='—').map(r=>[r[1]])),
 '$B$2:$B$'+(g.length+1)+';G2','$C$2:$C$'+(h.length+1)+';H2']
assert.deepEqual(unique(d,r=>r.slice(0,2)),d.slice(0,3))
assert.equal(sum(g.filter(r=>r[0]==='U-1'&&r[1]==='Ремонт')),4)
assert.equal(sum(h.filter(r=>r[0]==='Q-5'&&r[1]==='Сборка'&&r[2]==='Б')),10)
tasks.forEach(({submission:s},i)=>{
 if(s.type==='choice'){
  assert.equal(new Set(s.options.map(o=>o.text)).size,3)
  assert.deepEqual(s.options.filter(o=>o.text===answers[i]).map(o=>o.id),[s.correctId])
 }else assert.equal(s.expected,answers[i])
})
console.log('8 answers independently checked, 4 distinct pairs, catalog OK')
