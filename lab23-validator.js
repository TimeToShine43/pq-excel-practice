// Accept pasted Excel TSV or semicolon/comma delimited text, including quoted CSV.
// Expected values and key columns come only from the isolated lesson data contract.
const lab23Validator=(()=>{
 const err=message=>({ok:false,problem:message})
 function parse(text){
  if(typeof text!=='string'||text.length>2e6)throw Error('Скопируй только таблицу результата (до 2 МБ текста).')
  text=text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n')
  const head=text.split('\n')[0],sep=head.includes('\t')?'\t':head.includes(';')?';':','
  const rows=[];let row=[],cell='',quoted=false,afterQuote=false
  for(let i=0;i<text.length;i++){
   const c=text[i]
   if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"'){quoted=false;afterQuote=true}else cell+=c;continue}
   if(c==='"'&&!cell&&!afterQuote){quoted=true;continue}
   if(c===sep||c==='\n'){row.push(cell);cell='';afterQuote=false;if(c==='\n'){if(row.some(v=>v!==''))rows.push(row);row=[]};continue}
   if(afterQuote)throw Error('Проверь кавычки и разделители в таблице.')
   cell+=c
  }
  if(quoted)throw Error('Проверь незакрытые кавычки в таблице.')
  if(cell||row.length){row.push(cell);if(row.some(v=>v!==''))rows.push(row)}
  return rows
 }
 function spec(s){
  if(!s||s.type!=='table'||!Array.isArray(s.columns)||!s.columns.length||s.columns.length>256||s.columns.some(x=>typeof x!=='string'||!x)||new Set(s.columns).size!==s.columns.length||!Array.isArray(s.keyColumns)||!s.keyColumns.length||new Set(s.keyColumns).size!==s.keyColumns.length)throw Error('Неверные заголовки учебного эталона.')
  const cols=s.columns,keys=s.keyColumns.map(x=>typeof x==='number'?x:cols.indexOf(x))
  if(keys.some(i=>!Number.isInteger(i)||i<0||i>=cols.length))throw Error('Неверный ключ учебного эталона.')
  let rows=s.expectedRows
  if(!Array.isArray(rows)||!rows.length||rows.length>20000)throw Error('Не загружен эталон.')
  if(Array.isArray(rows[0])&&rows[0].length===cols.length&&rows[0].every((v,i)=>v===cols[i]))rows=rows.slice(1)
  if(!rows.length||rows.some(r=>!Array.isArray(r)||r.length!==cols.length||r.some(v=>v!==null&&!(typeof v==='string'||typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'))))throw Error('Неверные строки учебного эталона.')
  const tolerance=cols.map(c=>typeof s.tolerance==='number'?s.tolerance:s.tolerance?.[c]??s.tolerances?.[c]??0)
  if(tolerance.some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0||n>1))throw Error('Неверная точность учебного эталона.')
  const strict=Array.isArray(s.numericColumns);if(strict&&(new Set(s.numericColumns).size!==s.numericColumns.length||s.numericColumns.some(n=>!cols.includes(n))))throw Error('Неверные числовые поля эталона.')
  const numeric=cols.map(c=>strict&&s.numericColumns.includes(c))
  if(strict&&rows.some(r=>r.some((v,i)=>numeric[i]?typeof v!=='number'||!Number.isInteger(v):typeof v!=='string'||!v.trim())))throw Error('Неверный тип значения учебного эталона.')
  return {cols,keys,rows,tolerance,strict,numeric}
 }
 const number=(s,strict=false)=>{const t=s.trim().replace('−','-').replace(',','.');if(strict)return /^[+-]?\d+(?:\.0+)?$/.test(t)?Number(t):NaN;return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t)?Number(t):NaN}
 function match(a,b,tol,strict=false){
  if(b===null)return a===''||/^null$/i.test(a.trim())
  if(typeof b==='number')return Number.isFinite(number(a,strict))&&Math.abs(number(a,strict)-b)<=(strict?tol:Math.max(tol,1e-9))
  if(typeof b==='boolean')return a.toLowerCase()===String(b).toLowerCase()
  return a.trim()===b.trim()
 }
 function check(text,submission){
  let s,parsed
  try{s=spec(submission);parsed=parse(text)}catch(e){return err(e.message)}
  if(parsed.length<2)return err('Вставь заголовки и хотя бы одну строку результата.')
  const [header,...actual]=parsed,h=header.map(x=>x.trim())
  if(h.length!==s.cols.length||new Set(h).size!==h.length||s.cols.some(c=>!h.includes(c)))return err('Проверь заголовки. Нужны: '+s.cols.join(' · ')+'.')
  const order=s.cols.map(c=>h.indexOf(c)),types=s.keys.map(j=>new Set(s.rows.map(r=>typeof r[j])))
  // Text codes remain text (0007 ≠ 7); numeric keys are compared as numeric
  // only when the expected key column is consistently numeric.
  const keyOf=r=>JSON.stringify(s.keys.map((j,i)=>types[i].size===1&&types[i].has('number')?(typeof r[j]==='number'?r[j]:Number.isFinite(number(r[j],s.strict))?number(r[j],s.strict):r[j]):r[j]===null?null:String(r[j]).trim()))
  const wanted=new Map()
  for(const r of s.rows){const key=keyOf(r);if(wanted.has(key))return err('В учебном эталоне повторяется ключ. Сообщи об ошибке задания.');wanted.set(key,r)}
  const seen=new Set(),details=[];let matched=0,dup=0,extra=0,wrong=0,bad=0
  const label=r=>s.keys.map(j=>String(r[j]??'NULL')).join(' / ').slice(0,100)
  const add=(a,b,c)=>{if(details.length<30)details.push([a,b,c])}
  for(const raw of actual){
   if(raw.length!==h.length){bad++;add('Формат','—','Проверь число столбцов');continue}
   const r=order.map(j=>raw[j]),key=keyOf(r),expected=wanted.get(key)
   if(seen.has(key)){dup++;add('Дубль',label(r),'Ключ повторяется');continue}
   seen.add(key)
   if(!expected){extra++;add('Лишняя строка',label(r),'Ключ отсутствует в эталоне');continue}
   const j=expected.findIndex((v,i)=>!match(r[i],v,s.tolerance[i],s.strict))
   if(j===-1)matched++
   else {wrong++;const v=expected[j],sign=typeof v==='number'&&v!==0&&number(r[j])===-v;add('Расхождение',label(r),s.cols[j]+': проверь '+(sign?'знак отклонения':v===null||r[j]===''?'различие отсутствующей записи и нуля':'значение'))}
  }
  let missing=0;for(const [k,r] of wanted)if(!seen.has(k)){missing++;add('Пропуск',label(r),'В результате нет ключа')}
  const ok=matched===s.rows.length&&!dup&&!extra&&!wrong&&!bad&&!missing
  return {ok,matched,total:s.rows.length,dup,extra,wrong,bad,missing,details,msg:'Совпало '+matched+' из '+s.rows.length+'. '+[missing&&'Пропущено: '+missing,dup&&'Дубли: '+dup,extra&&'Лишние: '+extra,wrong&&'Расхождения: '+wrong,bad&&'Некорректные строки: '+bad].filter(Boolean).join(' · ')}
 }
 return {spec,check}
})()
