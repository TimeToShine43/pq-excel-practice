const pivots=(()=>{
 const books=[['Case_06','Остатки',12],['Practice_PQ_6','Отчёт',14],['Boss_XL','Остатки',5000],['Case_01','База_А и База_Б',12]]
 const path=()=> 'pivot-1:'+(user||'guest')
 const blank=()=>pivotCases.map(()=>({steps:0,errors:0}))
 function normalize(list){
  if(list===undefined)return blank()
  if(!Array.isArray(list)||list.length!==pivotCases.length||list.some(x=>!Number.isInteger(x?.steps)||x.steps<0||x.steps>2||!Number.isSafeInteger(x.errors)||x.errors<0))throw Error('invalid')
  return list.map(({steps,errors})=>({steps,errors}))
 }
 function read(){return normalize(safeRead(path(),blank()))}
 function count(rows){return rows.filter(x=>x.steps===2).length}
 const link=i=>'#pivot/'+(i+1)
 const route=()=>/^#pivot\/(?:[0-9]|1[0-6])$/.test(location.hash)
 function mini(){
  const rows=read()
  return `<a class="pivotMini paper" href="#pivot/0"><b>Сводные таблицы</b><span>${count(rows)} из 16 · Открыть →</span></a>`
 }
 function home(rows){
  const next=rows.findIndex(x=>x.steps===1),i=next<0?rows.findIndex(x=>!x.steps):next
  const weak=rows.map((r,j)=>({...r,j})).filter(x=>x.errors).sort((a,b)=>b.errors-a.errors)[0]
  return `<div class="flex"><h1>Сводные таблицы</h1><b>${count(rows)} из 16</b></div>
  <div class="track"><div style="width:${count(rows)*6.25}%"></div></div>
  <section class="paper pivotNext"><small>Excel 2016 · 20–25 минут</small><h2>${i<0?'Все отчёты проверены':pivotCases[i][1]}</h2><p>${i<0?'Попробуй собрать итоговый отчёт ещё раз без инструкции.':pivotCases[i][2]}</p>
  <div class="actions"><a class="btn primary" href="${link(i<0?15:i)}">${i<0?'Повторить финал':rows[i].steps?'Продолжить':'Начать занятие'}</a>${weak?'<a class="btn" href="'+link(weak.j)+'">Повторить № '+(weak.j+1)+' · ошибок '+weak.errors+'</a>':''}</div></section>
  <small>Отметки сводных сохраняются в этом браузере и входят в JSON. Для переноса на другой ПК скачай файл в разделе «Прогресс».</small>
  ${['Основы отчёта','Расчёты и даты','Интерактивный отчёт','Контроль и автоматизация'].map((title,g)=>`<h2>${title}</h2><div class="panel">${pivotCases.slice(g*4,g*4+4).map((a,j)=>{const k=g*4+j;return `<a class="pivotLine" href="${link(k)}"><small>${String(k+1).padStart(2,'0')}</small><strong>${a[1]}</strong><span>${['Начать','1 из 2','✓ Готово'][rows[k].steps]}</span></a>`}).join('')}</div>`).join('')}`
 }
 function question(a,i,j,x){
  const checked=x.steps>j,blocked=x.steps<j
  return `<section class="paper pivotPart" id="part${j}">
  <small>${checked?'✓ Проверено':blocked?'После первой проверки':'Проверка '+(j+1)+' из 2'}</small><h2>${j?'Итоговый отчёт':'Промежуточный результат'}</h2>
  <p>${j?'Прочитай второй показатель из готового отчёта.':'Собери промежуточный отчёт и проверь первый показатель.'}</p>
  <form onsubmit="pivots.grade(event,${i},${j})"><label for="pv${j}">${a[j?9:5]}</label>
  <div class="actions"><input id="pv${j}" required autocomplete="off" placeholder="Ответ" ${blocked?'disabled':''}><button class="btn ${checked?'':'primary'}" ${blocked?'disabled':''}>${checked?'Проверить ещё раз':'Проверить'}</button></div><div role="status"></div></form></section>`
 }
 function lesson(rows,i){
  const a=pivotCases[i],x=rows[i],[file,sheet,n]=books[a[0]]
  return `<div class="flex"><a href="#home/0">← Маршрут</a><small>${campaign.trailLabel()} · Сводная таблица · 20–25 мин</small></div>
  <h1>${a[1]}</h1><div class="workspace pivotWork"><aside class="resources"><div class="paper book"><strong>Свежая копия для занятия</strong><p>${sheet} · ${n} строк</p><a class="btn primary" href="${file}.xlsx" download>Скачать XLSX</a><p>Используй только исходные данные книги. Задание выполняй по этой странице.</p><button class="btn" onclick="window.print()">Печать / PDF</button></div></aside>
  <div class="lessonbody"><section class="paper aim"><h2>Задача</h2><p>${a[2]}</p><p>Сначала попробуй построить отчёт. Если застрял, открой один уровень подсказки.</p>${learningAid.render(pivotAid[i][0],pivotAid[i][1],[a[3],a[4],a[8]],pivotAid[i][2]||'', 'Проверяются значения двух контрольных чисел. Сводную, диаграмму, срез и их устройство проверь самостоятельно в Excel.') }</section>
  ${i===0?pilot30.pivot():""}${question(a,i,0,x)}${question(a,i,1,x)}
  <div id="pivotEnd">${x.steps===2?end(i):''}</div><small>Сверяются два числа, а не устройство отчёта. Ошибок за все попытки — <span id="errCount">${x.errors}</span>.</small></div></div>`
 }
 function end(i){return `${i===0?"<p>Объясни своими словами, почему подсчёт дал 12, а сумма — 95. Что означает каждое число?</p>":""}<div class="check">Обе проверки пройдены. ${[4,8,12,16].includes(count(read()))?'В профиле героя доступны палитры.':''}</div><div class="actions">${campaign.nextLink()}</div>${learningTransfer.render("pivot",i)}`}
 function grade(e,i,j){
  e.preventDefault()
  const score=goal.before(),rows=read(),x=rows[i],a=pivotCases[i],f=e.target,out=f.querySelector('[role=status]')
  if(x.steps<j)return
  let value=f.querySelector('input').value.trim().replace('−','-').replace(',','.')
  if(i===5&&j)value=value.replace(/%$/,'').trim()
  if(/^-?\d{1,3}([ \u00a0\u202f]\d{3})+(\.\d+)?$/.test(value))value=value.replace(/\s/g,'')
  if(!/^-?\d+(\.\d+)?$/.test(value)){out.textContent='Введи число. Дробную часть можно отделить запятой.';return}
  const ok=Number(value)===a[j?10:6]
  if(ok)x.steps=Math.max(x.steps,j+1);else x.errors++
  try{localStorage.setItem(path(),JSON.stringify(rows));if(!user)portable.touch()}catch{out.textContent='Хранилище недоступно. Разреши сохранение данных в браузере.';return}
  goal.record(score);document.getElementById('errCount').textContent=x.errors
  out.className=ok?'check':'warn';out.textContent=ok?'Верно. '+(j?'Итог совпал.':'Переходи ко второй проверке.'):a[j?11:7]
  if(i===0&&j&&!ok)out.textContent=Number(value)===12?"Сначала проверь способ расчёта. В области «Значения» открой меню поля → Параметры поля значений → Сумма. Сейчас посчитаны операции. Если сумма недоступна, проверь числовой тип и обнови сводную.":"Сбрось фильтры и сравни общий итог с суммой C2:C13. Проверь, что в источник вошли обе базы."
  if(!ok)return
  f.parentElement.querySelector('small').textContent='✓ Проверено'
  if(!j){
   document.querySelectorAll('#part1 [disabled]').forEach(b=>b.disabled=false)
   if(x.steps===1)document.querySelector('#part1 small').textContent='Проверка 2 из 2'
  }else {journal.finish();document.getElementById('pivotEnd').innerHTML=end(i);refreshHero()}
 }
 function show(){
  const i=Number(location.hash.split('/')[1])-1
  document.title=(i<0?'Сводные таблицы':pivotCases[i][1])+' · Практикум'
  document.querySelector('.gamebar #courses .selected')?.classList.remove('selected')

  const rows=read()
  return i<0?home(rows):lesson(rows,i)
 }
 return {route,show,grade,read,normalize,mini,count}
})()

// Optional independent table checks share the durable transferPractice records.
const learningTransfer=(()=>{
 const e=s=>guide.escape(s),read=(kind,i)=>transferProgress.read(kind,i)
 const get=(kind,i)=>transferCases[kind]?.[i]
 const domId=(kind,i)=>'transfer-'+kind+'-'+i
 const status=transferProgress.status
 function render(kind,i){
  const c=get(kind,i);if(!c)return ''
  const r=read(kind,i),id=domId(kind,i),method=kind==='dax'?'Если Power Pivot недоступен в твоей редакции Excel 2016, вычисли тот же показатель обычной сводной/Power Query. Это подтвердит расчёт, но не владение DAX.':'Проверяется итоговая таблица, не сама конструкция сводной, её срезы, фильтры, форматирование или обновление.'
  return '<details class="paper zone transferLesson" id="'+id+'"><summary>Самостоятельная задача · новые данные'+(r.passed?' · ✓':'')+'</summary><p>'+e(c.task)+'</p><p><small>Другая выгрузка. Результат исходного примера здесь не подойдёт. '+e(method)+'</small></p><button class="btn" type="button" onclick="learningTransfer.download(\''+kind+'\','+i+')">Скачать новую книгу XLSX</button><details class="world-level" ontoggle="if(this.isConnected&&this.open)learningTransfer.hint(\''+kind+'\','+i+')"><summary onclick="if(!this.parentElement.open&&!learningTransfer.hint(\''+kind+'\','+i+'))event.preventDefault()">Подсказка по методу (учитывается)</summary><p>'+e(c.hint)+'</p></details><p><b>Заголовки для сдачи</b></p>'+guide.table([c.table[0]])+'<label for="'+id+'-input">Таблица с заголовками, без общего итога</label><textarea id="'+id+'-input" rows="6" spellcheck="false" placeholder="Вставь результат из Excel"></textarea>'+book.field(id+'-input')+'<div class="actions"><button type="button" class="btn primary" onclick="learningTransfer.grade(\''+kind+'\','+i+')">Проверить самостоятельно</button></div><div id="'+id+'-feedback" role="status"></div><small id="'+id+'-status">'+e(transferProgress.text(r))+'</small></details>'
 }
 function download(kind,i){
  const c=get(kind,i);if(!c)return
  const blob=new Blob([advanced.workbook(c)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='Solo_'+kind+'_'+(i+1)+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
 }
 function update(kind,i,r){
  const node=document.getElementById(domId(kind,i)+'-status');if(node){node.textContent=transferProgress.text(r);const summary=node.closest('details.transferLesson')?.querySelector(':scope > summary');if(summary)summary.textContent='Самостоятельная задача · новые данные'+(r.passed?' · ✓':'')}
 }
 function hint(kind,i){const r=transferProgress.hint(kind,i,1);if(r)update(kind,i,r);else{const node=document.getElementById(domId(kind,i)+'-status');if(node)node.textContent='Не удалось сохранить факт открытия помощи. Проверь хранилище.';const d=node?.closest('details.transferLesson')?.querySelector('details.world-level');if(d)d.open=false}return !!r}
 function grade(kind,i){
  const c=get(kind,i),id=domId(kind,i),area=document.getElementById(id+'-input'),out=document.getElementById(id+'-feedback');if(!c||!area||!out)return
  const result=guide.auditTable(area.value,c.table,c.key,-1)
  if(result.problem){out.className='warn';out.textContent=result.problem;return}
  const score=Math.round(100*result.matched/Math.max(c.table.length-1,result.matched+result.wrong+result.dup+result.extra+result.bad))
  const r=transferProgress.submit(kind,i,result.ok?100:Math.min(99,score),result.ok);if(!r){out.className='warn';out.textContent='Результат проверен, но сохранить отметку не удалось. Освободи место в браузере и повтори проверку.';return}
  out.className=result.ok?'check':'warn'
  out.innerHTML='<b>'+score+'% · '+e(result.msg)+'</b>'+(result.details.length?guide.table([['Тип','Ключ','Разбор'],...result.details]):'')+(result.ok?'<p>Значения совпали на новых данных. '+e(status(r))+'</p>':'<p>Исправь источник или вычисление, а не только отдельный итог.</p>')
  update(kind,i,r)
 }
 return {get,render,read,download,hint,grade}
})()
