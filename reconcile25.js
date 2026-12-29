// One optional exercise and one delayed check. Store outcomes only.
const reconcile25=(()=>{
 const path='#trainer/mini24/reconcile',back='<a class="btn" href="#trainer/home">К практике</a>'
 const header=['База','ПДМ','Назначение','Шт.']
 const stock=[
  ['ERP','K-41','Сборка',12],['ERP','K-41','Резерв',6],['ERP','K-42','Ремонт',0],
  ['ERP','K-43','Сборка',4],['ERP','K-41','Сборка',3],['ERP','K-44','Ремонт',9],
  ['Омега','K-41','Сборка',16],['Омега','K-43','Сборка',2],['Омега','K-44','Ремонт',9],
  ['Омега','K-43','Сборка',2],['Омега','K-42','Резерв',7],['Омега','K-41','Резерв',0]
 ]
 const later=[['ERP','N-8','Ремонт',7],['ERP','N-8','Сборка',5],['ERP','N-8','Ремонт',4],
  ['Омега','N-8','Ремонт',14],['Омега','N-9','Ремонт',8]]
 function normalize(rows=[]){
  if(!Array.isArray(rows)||rows.length>2)throw Error('reconcile')
  return Array.from(rows,(r,i)=>{
   if(!r||!Number.isInteger(r.tries)||r.tries<1||r.tries>1e6||
    (r.done!==null&&(!Number.isInteger(r.done)||r.done<0||r.done>1e6))||
    (i&&(rows[0].done===null||r.done!==null&&r.done<rows[0].done+7)))throw Error('reconcile')
   return {tries:r.tries,done:r.done}
  })
 }
 function phase(rows){
  if(rows[0]?.done==null)return 0
  if(rows[1]?.done!=null)return 3
  return mentor.today()>=rows[0].done+7?2:1
 }
 function due(rows){return phase(rows)===2?{path,title:'Сверка на новых данных',minutes:'3–5 мин',due:rows[0].done+7}:null}
 const status=rows=>['Самостоятельная сверка · 20–25 мин','Повторение с '+mentor.dayText((rows[0]?.done??0)+7),'Пора повторить · 3–5 мин','Обе проверки пройдены'][phase(rows)]
 function entry(rows){
  return '<section class="paper mini24"><p class="world-eyebrow">ERP И ОМЕГА</p><h2>'+status(rows)+'</h2><a class="btn" href="'+path+'">'+(phase(rows)===0?'Начать сверку':'Открыть')+' →</a></section>'
 }
 function save(who,stage,ok){
  try{
   if(who!==mini24State.owner()||location.hash!==path)return
   const raw=localStorage.getItem('mentor-1:'+who)
   const v=mentor.normalize(raw===null?undefined:JSON.parse(raw)),rows=v.reconcile25
   if(phase(rows)!==stage)return
   const r=rows[stage/2]??={tries:0,done:null}
   r.tries++
   if(ok)r.done=mentor.today()
   if(mentor.write(v))return rows
  }catch{}
 }
 const norm=s=>s.trim().toLowerCase().replace(/−/g,'-')
 const number=s=>/^-?\d+(?:[.,]0+)?$/.test(s)?Number(s.replace(',','.')):NaN
 // A second full report is optional, separate from the short day-seven check.
 const batch=[
  ['Омега','R-17','Резерв',0,'O01'],['ERP','R-18','Сборка',0,'E01'],
  ['ERP','R-17','Ремонт',6,'E02'],['Омега','R-19','Сборка',9,'O02'],
  ['ERP','R-20','Резерв',3,'E03'],['Омега','R-17','Ремонт',10,'O03'],
  ['ERP','R-19','Сборка',4,'E04'],['Омега','R-20','Резерв',3,'O04'],
  ['ERP','R-17','Резерв',7,'E05'],['ERP','R-17','Ремонт',6,'E06'],
  ['Омега','R-18','Ремонт',5,'O05'],['Омега','R-19','Сборка',1,'O06']
 ]
 function followup(short){
  if(!short)return '<p>Объясни вслух, почему для K-43 нужно оставить обе партии с одинаковым количеством. Через неделю можно будет проверить этот приём на новых данных.</p>'
  const tsv=[[...header,'Партия'],...batch].map(r=>r.join('\t')).join('\n')
  return `<details id="full30"><summary>Новая выгрузка · отдельно в Excel · 20–25 минут</summary>
   <p>Подготовь сверку на следующую дату. Скопируй исходник в A1 пустого листа. Каждая партия имеет свой номер.</p>
   <label for="source30">Исходник для Excel</label><textarea id="source30" readonly rows="5" onfocus="this.select()">${tsv}</textarea>
   <p>Оставь все пары ПДМ и назначения. Если записи нет, поставь тире. Настоящие нули сохрани. Для расчёта разницы считай отсутствие нулём.</p>
   <form onsubmit="event.preventDefault();reconcile25.review(this)" oninput="this.querySelector('[role]').textContent='';this.querySelector('details').hidden=true">
   <label for="answer30">Вставь из Excel пять столбцов в порядке ПДМ, Назначение, ERP, Омега, Разница (ERP минус Омега)</label>
   <textarea required id="answer30" rows="5" spellcheck="false"></textarea>
   <button class="btn" type="submit">Сверить отчёт</button><p role="status"></p>
   <details hidden><summary>Сначала объясни расхождение R-17 по ремонту, затем сверь объяснение</summary>
   <p>Партии E02 и E06 разные. В ERP по 6 штук в каждой, в Омеге — 10. Разница +2. Если удалить одну партию, получится −4. Резерв относится к другой паре. Причину расхождения в учёте по одним остаткам установить нельзя.</p></details>
   </form><small>Проверяются числа. Объяснение оцениваешь сам. Ответ не сохраняется и не влияет на процент курса.</small></details>`
 }
 function review(form){
  const error=check(form.querySelector('textarea').value,batch)
  const out=form.querySelector('[role]')
  out.textContent=error===null?'Вставь пять столбцов с разделителями табуляции.':error||'Все пары и разницы совпадают. Почему изменится знак, если убрать одну партию?'
  form.querySelector('details').hidden=error!==''
 }
 function check(text,sourceRows=stock){
  const result=new Map()
  for(const [base,code,use,q] of sourceRows){
   const key=norm(code+'|'+use),i=base==='ERP'?0:1
   if(!result.has(key))result.set(key,[null,null])
   const sums=result.get(key)
   sums[i]=(sums[i]??0)+q
  }
  const lines=text.split(/\r?\n/).filter(s=>s.trim()).map(s=>s.split('\t').map(norm))
  if(lines[0]?.[0]==='пдм')lines.shift()
  if(!lines.length||lines.some(r=>r.length!==5||!r[0]||!r[1]))return null
  const seen=new Set()
  for(const [code,use,a,b,delta] of lines){
   const key=code+'|'+use
   if(seen.has(key))return code+' · '+use+'. Пара повторяется. Найди лишнюю итоговую строку. Перед объединением проверь партии каждого источника.'
   seen.add(key)
   if(!result.has(key))return code+' · '+use+'. Такой пары нет. Выдели в источнике этот ПДМ. Какая строка попала под чужое назначение? Проверь также алфавит букв кода.'
   const sums=result.get(key)
   for(const [i,s] of [a,b].entries()){
    const absent=['','—','-','–'].includes(s)
    const label=code+' · '+use+' · '+(i?'Омега':'ERP')+'. '
    if(absent!==(sums[i]===null))return label+'Отсутствие записи и запись с нулём имеют разный смысл.'
    if(!absent&&number(s)!==sums[i]){
     const parts=sourceRows.filter(r=>r[0]===(i?'Омега':'ERP')&&norm(r[1]+'|'+r[2])===key)
     if(parts.length===2&&parts[0][3]===parts[1][3]&&number(s)===parts[0][3])
      return label+'Похоже, осталась одна из двух равных партий. '+(parts[0][4]?'Сравни номера '+parts[0][4]+' и '+parts[1][4]+'.':'Совпадение количества ещё не доказывает дубль.')
     return label+'Проверь все партии именно этого назначения. Одинаковые количества тоже могут относиться к разным партиям.'
    }
   }
   if(number(delta)!==sums[0]-sums[1])return 'Проверь знак разницы у '+code+' · '+use+'. Из ERP вычитается Омега.'
  }
  for(const [key,sums] of result){
   if(seen.has(key))continue
   const source=sums[0]===null?'только в Омеге':sums[1]===null?'только в ERP':'в обеих базах'
   return 'Не хватает позиций. Проверь '+key.replace('|',' · ')+'. Эта пара есть '+source+'. '+
    (sums.includes(null)?'Собери список пар из обеих баз. Для отсутствующей записи оставь прочерк, даже если в другой базе есть настоящий ноль.':'Сравни ПДМ и назначение вместе. Не потерялась ли строка при группировке?')
  }
  return ''
 }
 function show(){
  const rows=mentor.read().reconcile25,stage=phase(rows),short=stage===2
  const head='<section class="paper mini24 recon25"><p class="world-eyebrow">ERP И ОМЕГА · БЕЗ XP</p><h1>'+status(rows)+'</h1>'
  if(stage===1||stage===3)return head+rows.map((r,i)=>'<p>'+(i?'Повторение':'Сверка')+' · '+mentor.dayText(r.done)+' · '+(r.tries===1?'верно с первой проверки':'верно после исправлений')+'</p>').join('')+followup(stage===3)+back+'</section>'
  const data=short?later:stock
  const table='<table><caption>Лист «База» · A1:D'+(data.length+1)+'</caption><thead><tr>'+header.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  const task=short?'Без Excel. Какова разница ERP минус Омега по N-8 для ремонта?':
   'Подготовь в Excel отчёт по всем парам ПДМ и назначения из двух баз. Каждая строка — отдельная партия, даже если значения совпали. Способ решения выбери сам.'
  const input=short?'<label>Разница, шт. <input name="answer" required autocomplete="off" placeholder="Число со знаком"></label>':
   '<button class="btn" type="button" id="stock25">Скачать исходную книгу XLSX</button><p role="status" id="download25"></p><details><summary>Данные для Excel</summary><p>Выдели текст целиком и вставь в A1 листа «База».</p><textarea readonly aria-label="Исходные данные" rows="4" onfocus="this.select()">'+[header,...stock].map(r=>r.join('\t')).join('\n')+'</textarea></details>'+
   '<h2>Твой отчёт</h2><p>Пять столбцов в порядке ПДМ, Назначение, ERP, Омега, Разница (ERP минус Омега). Нет записи — оставь пусто или поставь тире. В разнице отсутствие считай нулём. Настоящий ноль показывай числом.</p>'+book.field('report25')+'<label for="report25">Или вставь строки из Excel без общих итогов</label><textarea id="report25" name="answer" rows="6" required spellcheck="false" placeholder="ПДМ&#9;Назначение&#9;ERP&#9;Омега&#9;Разница"></textarea>'
  const opts=short?['$B$2:$B$6;G2','$C$2:$C$6;H2','$C$2:$C$6;G2']:['$B$2:$B$13;$G$2','$D$2:$D$13;G2','$B$2:$B$13;G2']
  return head+'<p>'+task+'</p>'+table+'<form id="reconForm">'+input+
   '<fieldset><legend>В G2 указан ПДМ, в H2 — назначение. Какая пара «диапазон;условие» в СУММЕСЛИМН проверит '+(short?'назначение':'ПДМ')+' на этом же листе при копировании вниз?</legend>'+
   opts.map((o,i)=>'<label><input required type="radio" name="pair" value="'+i+'"><code>'+o+'</code></label>').join('')+
   '</fieldset><p>Сохраняются только число проверок и дата успеха. Введённый ответ исчезнет при выходе.</p><div class="actions"><button class="btn primary">Проверить</button>'+back+'</div></form><div role="status" id="miniResult" tabindex="-1"></div></section>'
 }
 function download(){
  const button=document.querySelector('#stock25'),info=document.querySelector('#download25')
  let worker
  const stop=msg=>{worker?.terminate();button.disabled=false;info.textContent=msg}
  const failed=()=>stop('Скопируй таблицу из блока «Данные для Excel».')
  button.disabled=true
  try{
   worker=new Worker('workbook-worker.js?v=25')
   worker.onerror=failed
   worker.onmessage=({data})=>{
    if(!data.result)return
    if(!button.isConnected)return stop('')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([data.result],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
    a.download='ERP-Omega-25.xlsx'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    stop('В книге один лист «База». Результат подготовь на отдельном листе.')
   }
   worker.postMessage({stock25:{header,rows:stock}})
  }catch{failed()}
 }
 function mount(){
  const f=document.querySelector('#reconForm')
  if(!f)return
  const downloadButton=f.querySelector('#stock25')
  if(downloadButton)downloadButton.onclick=download
  const who=mini24State.owner(),stage=phase(mentor.read().reconcile25),out=document.querySelector('#miniResult')
  f.onsubmit=e=>{
   e.preventDefault()
   if(!f.isConnected)return
   const short=stage===2,answer=f.elements.answer.value,n=number(norm(answer))
   let error=short?(!Number.isFinite(n)?null:n===-3?'':'Проверь код, назначение и порядок вычитания. Ремонт и сборка учитываются отдельно.'):check(answer)
   if(error===null)out.textContent=short?'Введи целое число, например −2.':'Скопируй пять столбцов из Excel вместе с ПДМ и назначением. Разделитель — табуляция.'
   else{
    if(!error&&f.elements.pair.value!==(short?'1':'2'))error='Числа верны. Проверь букву столбца условия и ссылку на текущую строку. Диапазон базы должен оставаться на месте.'
    const rows=save(who,stage,!error)
    if(!rows)out.textContent='Не удалось записать проверку. Проверь профиль и доступ к хранилищу. Ответ остался в форме.'
    else if(error)out.textContent=error
    else{
     f.hidden=true
     out.innerHTML='<h2>Верно</h2><p>'+(short?'Ремонт N-8 даёт 7 + 4 − 14 = −3. В столбце C проверяется назначение из H2.':'Все шесть пар совпали. У K-43 обе партии по 2 входят в итог. Столбец B содержит ПДМ, а G2 при копировании сменится на G3. '+status(rows)+' в разделе «Повторение».')+'</p>'+back
     out.insertAdjacentHTML('afterend',followup(short))
    }
   }
   out.focus()
  }
 }
 return {path,normalize,due,entry,show,mount,check,review}
})()
