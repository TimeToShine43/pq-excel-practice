importScripts('sql-wasm.js','sql-data.js')
self.onmessage=async({data:{i,query,reference}})=>{
 try{
 const SQL=await initSqlJs({locateFile:()=> 'sql-wasm.wasm'})
 const sample=[['P-101','Сборка',0,'А'],['P-102','Ремонт',6,'Б'],['P-101','Ремонт',5,'Б'],['P-108','Резерв',9,'А'],['P-108','Резерв',9,'А'],['P-108','Резерв',18,'Б'],['P-110','Сборка',2,'Б']]
 function run(rows,q){
  const db=new SQL.Database()
  try{
   db.run('CREATE TABLE stock(pdm TEXT,purpose TEXT,qty INTEGER,base TEXT)')
   for(const r of rows)db.run('INSERT INTO stock VALUES(?,?,?,?)',r)
   db.run("CREATE VIEW a AS SELECT * FROM stock WHERE base='А'; CREATE VIEW b AS SELECT * FROM stock WHERE base='Б'; PRAGMA query_only=ON")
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
 for(const rows of [inventory,sample]){
  const expected=run(rows,i===-1?reference:sqlCases[i][4]),actual=run(rows,query)
  result??=actual
  const sorted=x=>JSON.stringify(x.values.map(r=>JSON.stringify(r)).sort())
  let issue=''
  if(actual.columns.map(x=>x.toLowerCase()).join()!==expected.columns.join())issue='Проверь порядок и имена полей — '+expected.columns.join(', ')
  else if(actual.values.length!==expected.values.length)issue='Строк получено '+actual.values.length+', ожидается '+expected.values.length+'.'
  else if(sorted(actual)!==sorted(expected))issue='Число строк совпало. Проверь ключи, повторения и числовые значения.'
  if(issue){postMessage({result,issue:(rows===sample?'На другой выгрузке есть ошибка. ':'')+issue});return}
 }
 postMessage({result})
 }catch(e){postMessage({issue:'Проверь запрос. '+e.message.slice(0,200)})}
}
