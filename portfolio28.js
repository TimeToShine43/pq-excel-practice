// Derive a report only from completed synthetic exercises. Never read notes or submitted files.
const portfolio28=(()=>{
 const path='#trainer/portfolio',route=()=>location.hash===path,esc=guide.escape
 const questions=[
  'Могу объяснить цель и назвать ключ строки',
  'Могу показать ошибку, которую скрыл бы общий итог',
  'Могу повторить расчёт на новых данных',
  'Могу объяснить руководителю вывод и следующий шаг'
 ]
 const choices=['Не оценивал','Нужна практика','С подсказкой','Самостоятельно']
 function available(){
  const m=mentor.read(),lab=lab23UI.data(),ids=[]
  if(m.finalStep===5)ids.push('final')
  if(lab){
   const p=lab23UI.progress(lab)
   if(p.done===lab.steps.length&&p.rows.every(r=>r.lastCheck==='pass'))ids.push('lab')
  }
  if(m.folder26===3)ids.push('folder')
  if(m.model27===2)ids.push('model')
  return ids
 }
 function entry(){
  const n=available().length
  return '<section class="world-card folder26-entry"><div><p class="world-eyebrow">УЧЕБНОЕ ПОРТФОЛИО</p><h2>'+(n?'Кейсов в отчёте · '+n:'Подготовка к защите')+'</h2><p>'+(n?'Результаты, самооценка и печать':'Заверши лабораторию или выпускной проект для экспорта.')+'</p></div><a class="btn" href="'+path+'">'+(n?'Открыть отчёт':'Посмотреть критерии')+' →</a></section>'
 }
 const delta=n=>(n>0?'+':'')+n
 function section(id){
  if(id==='final'){
   const a=diploma.source(0),b=diploma.source(1)
   const places=[...new Set(b.table.slice(1).map(row=>row[0]))]
   return {title:'Пополнение пяти складов',
    work:'Сопоставлены два снимка по '+(b.table.length-1)+' парам «склад + ПДМ». Из '+a.raw+' строк первого дня исключено '+(a.raw-a.unique)+' копий операций.',
    finding:'Потребность изменилась с '+a.total+' до '+b.total+' шт. Разница составила '+delta(b.total-a.total)+' шт. Лидер сменился со склада «'+a.leader+'» на «'+b.leader+'».',
    table:[['Склад','День 1','День 2','Разница'],...places.map((name,i)=>[name,a.orders[i],b.orders[i],delta(b.orders[i]-a.orders[i])]),['Всего',a.total,b.total,delta(b.total-a.total)]],
    change:'Заказ рассчитан для каждого склада и кода отдельно. Излишки на одном складе не скрывают нехватку на другом.',
    action:'Сначала проверить потребность склада «'+b.leader+'» в '+b.max+' шт. Перед заказом сверить нулевые остатки с полнотой выгрузок.'}
  }
  if(id==='lab'){
   const c=lab23UI.data(),r=lab23UI.progress(c),rows=c.steps.find(s=>s.id==='refresh').submission.expectedRows
   const count=status=>rows.filter(x=>x[6]===status).length
   return {title:'Сверка двух баз после обновления',work:'Проверены пять таблиц. До первого верного ответа подсказки не открывались на '+r.rows.filter(x=>x.firstSuccess==='independent').length+' из 5 этапов.',
    finding:'В сравнении по ПДМ и назначению новых пар — '+count('Новый')+', исчезнувших — '+count('Исчез')+'.',
    change:'Отдельная проверка наличия записи выявляет односторонние позиции даже при нулевой разнице.',
    action:'До корректировки остатков запросить подтверждение по исчезнувшим позициям и проверить даты выгрузок.'}
  }
  if(id==='folder'){
   const snapshots=[1,2].map(i=>folder26.spec(i).expectedRows)
   const sum=rows=>rows.reduce((n,r)=>n+r[2],0)
   return {title:'Контроль двух CSV разной структуры',work:'Проверены контрольная таблица и два снимка остатков. Обновление в Excel отмечено учеником.',
    finding:'В обоих снимках по '+sum(snapshots[0])+' шт. Код 0030 выбыл из итоговой таблицы, появился 0045.',
    change:'Проверка по ключам отличает обновлённый отчёт от старого при совпадении общей суммы.',
    action:'Проверить ошибочное количество для 0030 в south.csv до вывода об отсутствии запаса.'}
  }
  const rows=model27Data.submission.expectedRows
  const sum=i=>rows.reduce((n,r)=>n+r[i],0)
  return {title:'Выдача по заявкам',work:'Сверены значения отчёта Excel. Запрос SQL прошёл проверку на двух наборах.',
   finding:'Из '+sum(1)+' запрошенных единиц осталось выдать '+sum(2)+'. По сборке дефицит составляет 5 шт. Вычитание общих сумм показало бы 2 шт.',
   change:'Расчёт по отдельным заявкам исключает взаимозачёт перевыдачи и дефицита.',
   action:'Перед следующей выдачей сверить открытые заявки с кладовщиком. Отдельно разобрать перевыдачу по R1.'}
 }
 const labels=['Что сделано','Что найдено','Что улучшилось','Вывод для руководителя']
 const fields=['work','finding','change','action']
 const title='Анализ запасов и выдачи материалов'
 const note='Учебные данные. Результаты восстановлены по эталонам завершённых заданий. Способ работы в Excel и экономия времени не проверялись.'
 function report(ids,ratings,md){
  const heading=(n,t)=>md?'#'.repeat(n)+' '+t+'\n\n':'<h'+n+'>'+esc(t)+'</h'+n+'>'
  const line=(k,v)=>md?'**'+k+'** — '+v+'\n\n':'<p><b>'+esc(k)+'</b> — '+esc(v)+'</p>'
  let html=heading(1,title)+(md?note+'\n\n':'<p class="p28-note">'+note+'</p>')
  for(const id of ids){
   const s=section(id)
   if(!md)html+='<section>'
   html+=heading(2,s.title)
   fields.forEach((key,i)=>{
    html+=line(labels[i],s[key])
    if(i===1&&s.table){
     html+=md?s.table.map((row,j)=>'| '+row.join(' | ')+' |\n'+(j?'':'|---|---:|---:|---:|\n')).join('')+'\n':
      '<table>'+s.table.map((row,j)=>'<tr>'+row.map((v,k)=>j&&k?'<td>'+esc(v)+'</td>':'<th scope="'+(j?'row':'col')+'">'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table>'
    }
   })
   if(!md)html+='</section>'
  }
  if(ratings.some(Boolean)){
   if(!md)html+='<section>'
   html+=heading(2,'Самооценка ученика')
   ratings.forEach((r,i)=>{if(r)html+=line(questions[i],choices[r])})
   if(!md)html+='</section>'
  }
  return html
 }
 function show(){
  const ids=available()
  const back='<a class="btn" href="#progress/0">← Мой прогресс</a>'
  const rubric='<ol>'+questions.map(q=>'<li>'+q+'.</li>').join('')+'</ol>'
  if(!ids.length)return '<section class="paper mini24">'+back+'<h1>Как защитить проект</h1><p>Подготовь короткий рассказ. Для каждого пункта приведи пример из своего отчёта.</p>'+rubric+'<p>Для экспорта заверши один кейс с проверкой таблиц. В лаборатории также закончи самопроверку и исправь ошибки последних попыток.</p><a class="btn primary" href="#trainer/home">К практике →</a></section>'
  return '<div id="portfolio28"><div class="paper mini24 p28-tools">'+back+'<details><summary>Подготовка к защите и самооценка</summary><p>Приведи по одному примеру из отчёта. Выбранные оценки попадут в экспорт отдельно и сбросятся при выходе.</p>'+
    questions.map(q=>'<label>'+q+'<select>'+choices.map(t=>'<option>'+t+'</option>').join('')+'</select></label>').join('')+
    '</details><div class="actions"><button id="print28" class="btn primary">Печать / PDF</button><button id="md28" class="btn">Скачать Markdown</button></div><div role="status"></div></div><article class="paper mini24" id="report28">'+report(ids,[],false)+'</article></div>'
 }
 function mount(){
  const panel=document.querySelector('#portfolio28')
  if(!panel)return
  const who=mini24State.owner(),ids=available(),selects=[...panel.querySelectorAll('select')]
  const article=panel.querySelector('article')
  function refresh(md){
   if(!panel.isConnected||!route()||who!==mini24State.owner()||ids.join()!==available().join()){
    article.textContent='Результаты изменились. Открой отчёт заново.'
    return ''
   }
   const result=report(ids,selects.map(s=>s.selectedIndex),md)
   if(!md)article.innerHTML=result
   return result
  }
  selects.forEach(s=>s.onchange=()=>refresh(false))
  panel.querySelector('#print28').onclick=()=>{if(refresh(false))window.print()}
  panel.querySelector('#md28').onclick=()=>{
   const content=refresh(true)
   if(!content)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}))
   a.download='Inventory-portfolio.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
 }
 return {route,entry,show,mount}
})()
