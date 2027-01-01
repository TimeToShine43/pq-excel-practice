const guide=(()=>{
 const routes=[
 ['Excel|База_А|A2|Данные|Из таблицы (или Из таблицы/диапазона)','Редактор Power Query|Главная|стрелка Закрыть и загрузить|Закрыть и загрузить в…|Только создать подключение|Excel: База_Б, A2, Данные, Из таблицы','Редактор Power Query|База_Б|Главная|Добавить запросы (не Объединить)','Редактор Power Query|Количество: значок типа → Целое число|Главная|Закрыть и загрузить'],
 ['Excel|Остатки|A2|Данные|Из таблицы (или Из таблицы/диапазона)|Редактор: двойной щелчок заголовка','Редактор Power Query|ПДМ + Назначение, Ctrl|Преобразование|Формат|Обрезать','Редактор Power Query|только ПДМ|Преобразование|Формат|ВЕРХНИЙ РЕГИСТР'],
 ['Excel|Остатки|A2|Данные|Из таблицы (или Из таблицы/диапазона)|Редактор: Операция ▾, По возрастанию','Редактор Power Query|выдели все 4 поля|Главная|Удалить строки|Удалить дубликаты','ПДМ ▾|P-101|Применённые шаги: × у фильтра|Главная|Закрыть и загрузить'],
 ['Excel|Остатки|A2|Данные|Из таблицы|Редактор: значок типа','Главная|Группировать по|Дополнительно','Операция|Сумма|Количество'],
 ['Данные|Из таблицы','Главная|Объединить запросы|Полное внешнее','Добавление столбца|Настраиваемый столбец','Преобразование|Заменить значения'],
 ['Excel|Остатки|A2|Данные|Из таблицы|Редактор: ПДМ → Удалить столбцы','Преобразование|Сводный столбец|Сумма','Добавление столбца|Настраиваемый столбец'],
 ['Excel|База|A1|Данные|Фильтр|ПДМ ▾|P-101','Итог|C2|СУММЕСЛИМН|fx (рядом со строкой формул)','Итог|D2|СЧЁТЕСЛИМН|fx'],
 ['Итог|B2|ПОИСКПОЗ','Итог|B2|ИНДЕКС','Итог|B2|ЕСЛИОШИБКА'],
 ['Итог|B2|ПОДСТАВИТЬ','Итог|B2|ПРОПИСН','Итог|C2|ЗНАЧЕН'],
 ['Итог|Операция|T02','Итог|D2|СЧЁТЕСЛИ','Итог|E2|ЕСЛИ'],
 ['Итог|E2|Остаток − Резерв','Итог|F2|МАКС','Итог|G2|ЕСЛИ'],
 ['Данные|Удалить дубликаты','Итог|C2 и D2|СУММЕСЛИМН','Итог|E2|А − Б','Итог|F2|СЧЁТЕСЛИМН']
 ]
 const simple=[
 ['Открой первую таблицу в редакторе. Пока ничего в ней не меняй.','Оставь первую таблицу доступной редактору. Так же подключи вторую.','Поставь строки одной таблицы под строками другой. Заголовки должны совпасть.','Верни результат на лист и сложи числа для контроля.'],
 ['Дай одинаковым полям одинаковые имена.','Убери пробелы по краям, не трогая середину кода.','Сделай буквы кода заглавными. Назначение оставь как есть.'],
 ['Поставь соседние номера рядом, чтобы заметить копии.','Удаляй строку, только если все её поля повторяются.','Сохрани разные операции с одним и тем же товаром. Убери временный фильтр.'],
 ['Коды оставь текстом. Складывать будем только числа.','Один товар для ремонта и для сборки — две разные группы.','В каждой группе сложи единицы товара. Считать строки здесь нельзя.'],
 ['Назови количество по имени базы, чтобы различать источники.','Оставь все пары с обеих сторон. Нажимай поля в одном порядке.','Когда слева пусто, возьми код и назначение справа.','Отсутствующее количество считай нулём. Вычитай Б из А.'],
 ['Оставь только признаки, которые нужны в отчёте.','Значения поля База должны стать названиями столбцов.','Сложи остатки двух столбцов внутри каждой строки.'],
 ['Один код встречается с разными целями. Сначала выбери цель.','Сложи только строки, где совпали и код, и цель.','Проверь, сколько строк подошло. Нулевая сумма бывает и у реальной записи.'],
 ['Сначала выясни номер строки кода внутри списка.','На той же позиции в соседнем столбце возьми название.','Покажи понятную надпись, если кода нет в каталоге.'],
 ['Замени особый пробел обычным и убери его по краям.','Все буквы станут заглавными.','Остаток нужно превратить из текста в число. Сам ПДМ оставь текстом.'],
 ['Две покупки одного товара могут быть разными операциями. Сверяй номер.','Считай номер от начала таблицы до текущей строки.','При повторной встрече номера поставь ноль.'],
 ['Вычти уже занятый товар. Отрицательный ответ пока сохрани.','До нормы не хватает разницы. Если товара достаточно, заказ равен нулю.','Сначала отметь ошибки резерва. Заказывать по таким строкам рано.'],
 ['Выпиши все пары из двух баз и убери повторные пары.','Для каждой пары получи два числа, по одному для каждого склада.','Положительная разница означает, что в А больше.','Сначала выясни, есть ли запись с каждой стороны. Потом проверяй равенство сумм.']
 ]
 const escape=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const table=rows=>'<div class="guideTable"><table>'+rows.map((r,j)=>'<tr>'+r.map(v=>j?'<td>'+escape(v)+'</td>':'<th>'+escape(v)+'</th>').join('')+'</tr>').join('')+'</table></div>'
 function intermediate(k,j){
  const r=results[id],source=samples[k][0][1],part=(n,limit=4)=>r.slice(0,limit).map(a=>a.slice(0,n))
  if(j===routes[k].length-1)return r.slice(0,5)
  switch(k){
   case 0:return j<2?samples[0][j][1]:[r[0],r[6],r[7],r[8]]
   case 1:return [r[0],...source.slice(1).map(a=>a.map(v=>j&&typeof v==='string'?v.trim():v))]
   case 2:return j?[r[0],r[1],r[2],r[3]]:[r[0],r[1],r[2],r[2],r[3]]
   case 3:return j?[['Ключ 1','Ключ 2','Операция'],['ПДМ','Назначение','Сумма']]:[source[0],source[1],['P-101','Резерв',3],['P-101','Сборка',8]]
   case 4:return j===0?[['Источник','Поле','Строк'],['База_А','А',5],['База_Б','Б',6]]:j===1?[['ПДМ','Назначение','А','База_Б.ПДМ','База_Б.Назначение','База_Б.Б'],['P-101','Сборка',20,'P-101','Сборка',18],['P-101','Резерв',3,'P-101','Резерв',4],['P-104','Ремонт',9,'null','null','null'],['null','null','null','P-105','Сборка',6]]:[r[0].slice(0,4),['P-104','Ремонт',9,'null'],['P-105','Сборка','null',6]]
   case 5:return j?part(3):source.map(a=>a.slice(1))
   case 6:return j?part(3):[source[0],source[1],['P-101','Сборка',8],['P-101','Резерв',3]]
   case 7:return j?[r[0],r[1],r[2],['P-109','#Н/Д']]:[['ПДМ','Позиция'],['P-104',4]]
   case 8:return [r[0].slice(0,2),...source.slice(1).map(([v],i)=>[i+1,j?v.trim().toUpperCase():v.trim()])]
   case 9:return part(j?4:3,5)
   case 10:return part(j?6:5)
   case 11:return part([2,4,5][j])
  }
 }
 function step(j){
  const k=id+(excel?6:0),path=routes[k][j].split('|')
  return `${ribbonMap.render(k,j)}${k===0?pilot30.where(j):""}${desk.support(j)}<details class="guide"><summary>Посмотреть пример результата</summary><small>${excel?'Excel 2016':(k===0||k===4)&&!j?'Excel 2016':'Редактор Power Query'} · схема действий</small>
  <div class="ribbon">${path.map(t=>'<span>'+t+'</span>').join('<i>›</i>')}</div>
  <p>${simple[k][j]}</p><b>После этого шага · фрагмент</b>${table(intermediate(k,j))}<details><summary>Исходник и образец результата</summary>${samples[k].map(([n,r])=>'<b>'+n+' · первые строки</b>'+table(r)).join('')}<b>После всех шагов</b>${table(results[id].slice(0,4))}</details></details>`
 }
 // All course result tables accept the same Excel copy/CSV syntax. Keep text
 // keys literal (including leading zeroes, case and internal whitespace).
 function parseTable(text){
  if(typeof text!=='string'||text.length>2e6)throw Error('Скопируй только таблицу результата (до 2 МБ текста).')
  text=text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n')
  if(text.includes('\0'))throw Error('Не удалось прочитать текст таблицы. Сохрани активный лист в CSV или скопируй ячейки из Excel.')
  // Excel optionally writes a delimiter declaration before the headers.
  text=text.replace(/^(?:[ \t]*\n)*/,'')
  const declaration=/^sep=([;,\t])\n/i.exec(text)
  let sep=declaration?.[1]
  if(declaration)text=text.slice(declaration[0].length)
  if(!sep){
   const counts={'\t':0,';':0,',':0};let inQuote=false
   for(let i=0;i<text.length;i++){
    const c=text[i]
    if(c==='"'){if(inQuote&&text[i+1]==='"'){i++;continue}inQuote=!inQuote}
    else if(!inQuote){if(c==='\n')break;if(c in counts)counts[c]++}
   }
   sep=counts['\t']?'\t':counts[';']?';':','
  }
  const rows=[];let row=[],cell='',quoted=false,afterQuote=false
  const push=()=>{row.push(cell);cell='';afterQuote=false}
  const end=()=>{push();if(row.some(v=>v.trim()))rows.push(row);row=[]}
  for(let i=0;i<text.length;i++){
   const c=text[i]
   if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"'){quoted=false;afterQuote=true}else cell+=c;continue}
   if(c===sep){push();continue}
   if(c==='\n'){end();continue}
   if(c==='"'&&!cell&&!afterQuote){quoted=true;continue}
   if(afterQuote)throw Error('Проверь кавычки и разделители в таблице.')
   // Excel sometimes emits literal quotes in TSV; quoted CSV fields must
   // use escaped double quotes inside the surrounding quote pair.
   cell+=c
  }
  if(quoted)throw Error('Проверь незакрытые кавычки в таблице.')
  if(cell||row.length||afterQuote)end()
  return rows
 }
 function decodeTextFile(buffer){
  const bytes=new Uint8Array(buffer)
  if(bytes.length>4e6)throw Error('Сохрани только таблицу результата (до 4 МБ файла).')
  if(bytes[0]===0xff&&bytes[1]===0xfe)return new TextDecoder('utf-16le',{fatal:true}).decode(bytes)
  if(bytes[0]===0xfe&&bytes[1]===0xff)return new TextDecoder('utf-16be',{fatal:true}).decode(bytes)
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
  catch{return new TextDecoder('windows-1251').decode(bytes)}
 }
 const num=s=>{
  const n=String(s??'').trim().replace('−','-').replace(',','.')
  // Decimal values with optional sign and correctly grouped thousands.
  // Empty fields, hexadecimal, exponent syntax and broken grouping do not
  // become stock quantities by accidental Number() coercion.
  if(!/^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:\.\d+)?$/.test(n))return NaN
  const value=Number(n.replace(/[ \u00a0\u202f]/g,''))
  return Number.isFinite(value)?value:NaN
 }
 function auditTable(text,expected,keys,measure){
  let parsed
  try{parsed=parseTable(text)}catch(e){return {problem:e.message}}
  if(!parsed.length)return {problem:'Вставь результат с заголовками.'}
  const [head,...rows]=parsed
  const [hdr,...target]=expected,idx=hdr.map(t=>head.indexOf(t))
  if(head.length!==hdr.length||idx.includes(-1))return {problem:'Сверь заголовки. Нужны '+hdr.join(' · ')}
  const numeric=hdr.map((_,j)=>typeof target[0][j]==='number')
  const key=r=>JSON.stringify(keys.map(j=>r[j]))
  const correct=new Map()
  for(const r of target){const k=key(r);if(!correct.has(k))correct.set(k,[]);correct.get(k).push(r)}
  let matched=0,dup=0,extra=0,wrong=0,bad=0,total=0
  const notes=[],details=[],seen=new Set(),pending=[]
  const note=s=>{if(notes.length<3)notes.push(s)}
  const label=r=>keys.map(j=>r[j]).join(' / ').slice(0,70)
  const detail=(name,r,msg)=>{if(details.length<50)details.push([name,label(r),msg])}
  for(const raw of rows){
   const r=idx.map((i,j)=>numeric[j]?num(raw[i]):raw[i])
   if(raw.length!==hdr.length||r.some(Number.isNaN)){bad++;detail('Формат',r,'Число полей или тип значения');note('Проверь число полей и числовой формат у '+label(r));continue}
   if(measure>=0)total+=r[measure]
   const group=correct.get(key(r)),n=group?.findIndex(x=>x.every((v,j)=>v===r[j]))
   if(n>=0){group.splice(n,1);matched++}else pending.push(r)
  }
  for(const r of pending){
   const k=key(r),group=correct.get(k)
   if(group?.length){const x=group.shift(),j=x.findIndex((v,i)=>v!==r[i]);wrong++;detail('Значение',r,hdr[j]+' · '+r[j]+' вместо '+x[j]);note(label(r)+' · '+hdr[j]+' — получено '+String(r[j]).slice(0,40)+', ожидается '+x[j]+'.')}
   else if(group||seen.has(k)){dup++;detail('Дубль',r,'Лишнее повторение ключа');note('Повтор ключа '+label(r))}
   else{extra++;detail('Лишняя строка',r,'Нет такой строки в ожидаемом результате');note('Лишняя строка '+label(r))}
   seen.add(k)
  }
  const missing=Array.from(correct.values()).flat()
  missing.forEach(r=>detail('Пропуск',r,'Строка не найдена'));if(missing.length)notes.unshift('Пропущено, например, '+label(missing[0])+'.')
  const delta=measure>=0&&!bad?total-target.reduce((s,r)=>s+r[measure],0):null
  const msg=['Совпало '+matched+' из '+target.length+'.',missing.length?'Пропущено — '+missing.length+'.':'',dup?'Дублей — '+dup+'.':'',extra?'Лишних — '+extra+'.':'',wrong?'С расхождениями — '+wrong+'.':'',bad?'Некорректных — '+bad+'.':'',delta?'Поле «'+hdr[measure]+'» · разница суммы '+(delta>0?'+':'')+delta+'.':'',...notes].filter(Boolean)
  const advice=dup?'Проверь, сгруппированы ли данные по ключу перед соединением.':missing.length&&extra?'Проверь пробелы, регистр и состав ключа.':missing.length?'Проверь фильтры и строки без пары во второй базе.':delta>0?'Проверь, не учтена ли операция дважды.':''
  return {ok:matched===target.length&&rows.length===target.length,matched,details,delta,dup,missing:missing.length,wrong,extra,bad,msg:msg.join(' '),advice}
 }
 function feedback(){
  const f=document.getElementById('feedback')
  if(!f?.classList.contains('warn'))return
  const a=page===9?exercise():{table:results[id],key:[[0,1,3],[0,1],[0],[0,1],[0,1],[0],[0,1],[0],[0],[0,3],[0],[0,1]][id+(excel?6:0)]}
  const col=a.table[0].findIndex(x=>['Всего','Количество','Разница','Сумма','Доступно','Остаток','Изменение','Отклонение'].includes(x))
  const v=auditTable(document.getElementById('input').value,a.table,a.key,col)
  if(!v.problem&&!v.ok){
   const prev=f.textContent
   const tip=page===9?'':workbookAdvice((excel?'excel:':'pq:')+id,v)
   f.textContent=v.msg+' '+(tip||v.advice)
   const d=document.createElement('details');d.innerHTML='<summary>Подробный разбор</summary><p></p>';d.querySelector('p').textContent=prev
   f.append(d)
  }
 }
 return {parseTable,decodeTextFile,num,route:(i,j)=>routes[i][j].split("|").join(" → "),explain:(i,j)=>simple[i]?.[j],intermediate,step,auditTable,feedback,escape,table}
})()
