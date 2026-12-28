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
  ${j?'<p>'+a[8]+'</p>':'<ol><li>'+a[3]+'</li><li>'+a[4]+'</li></ol>'}
  <form onsubmit="pivots.grade(event,${i},${j})"><label for="pv${j}">${a[j?9:5]}</label>
  <div class="actions"><input id="pv${j}" required autocomplete="off" placeholder="Ответ" ${blocked?'disabled':''}><button class="btn ${checked?'':'primary'}" ${blocked?'disabled':''}>${checked?'Проверить ещё раз':'Проверить'}</button></div><div role="status"></div></form></section>`
 }
 function lesson(rows,i){
  const a=pivotCases[i],x=rows[i],[file,sheet,n]=books[a[0]]
  return `<div class="flex"><a href="#pivot/0">← Все сводные</a><small>Занятие ${i+1} из 16 · 20–25 мин</small></div>
  <h1>${a[1]}</h1><div class="workspace pivotWork"><aside class="resources"><div class="paper book"><strong>Свежая копия для занятия</strong><p>${sheet} · ${n} строк</p><a class="btn primary" href="${file}.xlsx" download>Скачать XLSX</a><p>Используй только исходные данные книги. Задание выполняй по этой странице.</p><button class="btn" onclick="window.print()">Печать / PDF</button></div></aside>
  <div class="lessonbody"><section class="paper aim"><h2>Задача</h2><p>${a[2]}</p>${i&&i!==15?'<details class="why"><summary>Как создать сводную</summary><p>Щёлкни внутри исходной таблицы. На вкладке «Вставка» выбери «Сводная таблица» и новый лист. Справа перетаскивай названия в нужные области. Если списка нет, щёлкни внутри сводной и включи список полей на вкладке «Анализ».</p></details>':''}</section>
  ${question(a,i,0,x)}${question(a,i,1,x)}
  <div id="pivotEnd">${x.steps===2?end(i):''}</div><small>Сверяются два числа, а не устройство отчёта. Ошибок за все попытки — <span id="errCount">${x.errors}</span>.</small></div></div>`
 }
 function end(i){return `<div class="check">Обе проверки пройдены. ${[4,8,12,16].includes(count(read()))?'В профиле героя доступны палитры.':''}</div><div class="actions"><a class="btn primary" href="${i===15?'#pivot/0':link(i+1)}">${i===15?'К итогам курса':'Следующее занятие'} →</a></div>`}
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
  document.querySelector('#pivotLink').classList.add('selected')
  const rows=read()
  return i<0?home(rows):lesson(rows,i)
 }
 return {route,show,grade,read,normalize,mini,count}
})()
