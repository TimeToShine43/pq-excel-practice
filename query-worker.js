importScripts('sql-wasm.js','sql-data.js?v=3')
self.onmessage=async({data:{i,query,reference,practice=false,model27=false}})=>{
 try{
 let SQL;try{if(model27&&typeof model27Data==='undefined')importScripts('model27-data.js?v=1')
 SQL=await initSqlJs({locateFile:()=> 'sql-wasm.wasm'})}catch{postMessage({unavailable:true,issue:'Не удалось запустить SQLite. Обнови офлайн-копию при подключении к сети.'});return}
 const sample=[['P-101','Сборка',0,'А'],['P-102','Ремонт',6,'Б'],['P-101','Ремонт',5,'Б'],['P-108','Резерв',9,'А'],['P-108','Резерв',9,'А'],['P-108','Резерв',18,'Б'],['P-110','Сборка',2,'Б']]
 function run(rows,q){
  const db=new SQL.Database()
  try{
   if(model27){
    db.run('CREATE TABLE orders(order_id TEXT PRIMARY KEY,purpose TEXT,need INTEGER); CREATE TABLE issues(order_id TEXT,qty INTEGER)')
    for(const r of rows.orders)db.run('INSERT INTO orders VALUES(?,?,?)',r)
    for(const r of rows.issues)db.run('INSERT INTO issues VALUES(?,?)',r)
    db.run('PRAGMA query_only=ON')
   }else{
   db.run('CREATE TABLE stock(pdm TEXT,purpose TEXT,qty INTEGER,base TEXT)')
   for(const r of rows)db.run('INSERT INTO stock VALUES(?,?,?,?)',r)
   db.run("CREATE VIEW a AS SELECT * FROM stock WHERE base='А'; CREATE VIEW b AS SELECT * FROM stock WHERE base='Б'; PRAGMA query_only=ON")
   }
   const s=db.prepare(q)
   try{
    const columns=s.getColumnNames(),values=[]
    if(columns.length>10)throw Error('Слишком много полей.')
    while(s.step()){if(values.length>=100)throw Error('Больше 100 строк. Проверь условие соединения.');values.push(s.get())}
    return {columns,values}
   }finally{s.free()}
  }finally{db.close()}
 }
 let result
 const datasets=model27?[model27Data.main,model27Data.control]:practice?[sqlTransferRows,sqlTransferHidden]:[inventory,sample]
 for(const rows of datasets){
  const expected=run(rows,model27?model27Data.query:practice?sqlTransferCases[i][3]:i===-1?reference:sqlCases[i][4]),actual=run(rows,query)
  result??=actual
  const sorted=x=>JSON.stringify(x.values.map(r=>JSON.stringify(r)).sort())
  let issue=''
  if(actual.columns.map(x=>x.toLowerCase()).join()!==expected.columns.join())issue='Проверь порядок и имена полей — '+expected.columns.join(', ')
  else if(actual.values.length!==expected.values.length)issue='Строк получено '+actual.values.length+', ожидается '+expected.values.length+'.'
  else if(sorted(actual)!==sorted(expected)){
   issue='Число строк совпало, но различаются ключи, повторения или значения.'
   if(rows===datasets[0]){
    const stringify=r=>JSON.stringify(r),pending=expected.values.map(stringify)
    let extra
    for(const row of actual.values){const at=pending.indexOf(stringify(row));if(at>=0)pending.splice(at,1);else if(!extra)extra=row}
    if(extra)issue+=' Проверь строку '+extra.map(v=>v===null?'NULL':String(v)).join(' / ').slice(0,120)+'.'
   }
  }
  if(issue){postMessage({result,issue:(rows===datasets[1]?'На другой выгрузке есть ошибка. ':'')+issue});return}
 }
 postMessage({result})
 }catch(e){postMessage({issue:'Проверь запрос. '+String(e?.message||e||'Ошибка SQLite').slice(0,200)})}
}
