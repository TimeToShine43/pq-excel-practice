const assessment=(()=>{
 const labels=['Заголовки и формат','Пропущенные строки','Дубли','Лишние ключи','Неверные значения']
 const advice=['Проверь, что скопирован весь прямоугольник результата с заголовками. Сравни имена и типы полей.','Проверь фильтры, полноту исходников и тип соединения. Позиции без пары должны сохраниться, если этого требует задача.','Сверь состав ключа и уникальность операций. До соединения агрегируй каждую базу по нужным признакам.','Проверь пробелы, регистр, диапазоны и состав ключа.','Сверь промежуточные суммы. Проверь диапазоны, критерии, тип данных и операцию агрегации.']
 const keys=[[0,1,3],[0,1],[0],[0,1],[0,1],[0],[0,1],[0],[0],[0,3],[0],[0,1]]
 const title=i=>[...pqLessons,...xlLessons][i%12][0]
 const idx=()=>id+(excel?6:0)+(page===9?12:0)
 function check(){
  const target=page===9?exercise():{table:results[id],key:keys[id+(excel?6:0)]}
  const text=document.querySelector('#input').value
  if(!text.trim())return
  const report=guide.auditTable(text,target.table,target.key,-1)
  const correct=document.querySelector('#feedback').classList.contains('check')
  const rows=text.trim().split(/\r?\n/).filter(t=>t.trim()).length-1
  const rate=correct?100:report.problem?0:Math.floor(100*report.matched/Math.max(1,rows,target.table.length-1))
  const v=mentor.read(),entry=v.assess[idx()]
  const cats=correct?[]:report.problem||report.bad?[0]:[report.missing,report.dup,report.extra,report.wrong].flatMap((n,i)=>n?[i+1]:[])
  // A correct result accepted by the existing grader remains correct.
  entry.attempts++
  entry.first??=rate;entry.latest=rate;entry.day=mentor.today()
  entry.open=cats
  cats.forEach(i=>entry.errors[i]++)
  const info=book.evidence('input')
  if(correct&&info?.method)entry.method=true
  mentor.write(v)
  const out=document.querySelector('#feedback')
  if(correct){
   const desc=entry.attempts===1?'С первой попытки':entry.attempts+' проверок, первая — '+entry.first+'%'
   out.insertAdjacentHTML('beforeend','<p class="assessmentNote">'+desc+(info?.method?' · признаки использования инструмента в XLSX найдены.':'')+'</p>')
   return
  }
  out.prepend(Object.assign(document.createElement('h3'),{textContent:'Совпадение результата · '+rate+'%'}))
  if(cats.length)out.insertAdjacentHTML('beforeend',tips(cats))
  if(report.details?.length){
   const d=document.createElement('details')
   d.innerHTML='<summary>Строки, которые нужно проверить</summary>'+guide.table([['Проблема','Ключ','Расхождение'],...report.details])
   out.append(d)
  }
  out.insertAdjacentHTML('beforeend','<p class="assessmentNote">Исправь таблицу и сдай её ещё раз. Ошибки не отнимают уже полученный опыт.</p>')
 }
 function tips(cats){
  return '<details class="aidTier"><summary>1 · Где искать ошибку</summary><p>'+cats.map(i=>labels[i]).join(' · ')+'</p><details><summary>2 · Как проверить</summary><ul>'+cats.map(i=>'<li>'+advice[i]+'</li>').join('')+'</ul><details><summary>3 · Разобрать текущий урок</summary><p>Открой пошаговую инструкцию, сравни таблицу до и после преобразования.</p><a class="btn" href="'+linkTo(4)+'">К инструкции</a></details></details></details>'
 }
 function panel(){
  const v=mentor.read(),items=v.assess.map((r,i)=>({...r,i})).filter(r=>r.attempts)
  const pending=items.filter(r=>r.open.length),first=items.length?Math.round(items.reduce((n,r)=>n+r.first,0)/items.length):null
  return `<section class="paper zone studio"><h2>Журнал ошибок</h2><p>${first===null?'После первой сдачи таблицы здесь появятся точность и темы для повторения.':'Среднее совпадение при первой сдаче — '+first+'% по '+items.length+' этапам.'} ${pending.length?'Исправить — '+pending.length+' этапов.':''}</p>
  ${pending.length?pending.map(r=>'<div class="errorCard"><b>'+title(r.i)+'</b><small>'+ (r.i>=12?'Новая задача':'Таблица урока')+' · '+r.latest+'%</small><p>'+r.open.map(i=>labels[i]).join(' · ')+'</p><a class="btn" href="#'+(r.i%12>=6?'excel/':'')+(r.i>=12?'solo':'practice')+'/'+r.i%6+'">Исправить →</a></div>').join(''):items.length?'<p>Все последние проверки пройдены.</p>':''}
  <details><summary>История по темам</summary>${items.map(r=>'<div class="scheduleRow"><span>'+title(r.i)+'<small>'+ (r.i>=12?'Новая задача':'Таблица урока')+' · попыток '+r.attempts+' · '+(r.open.length?'Нужно исправить':'Принято')+(r.method?' · признаки инструмента в XLSX':'')+'</small><small>'+r.errors.map((n,i)=>n?labels[i]+' '+n:'').filter(Boolean).join(' · ')+'</small></span><b>'+r.first+' → '+r.latest+'%</b></div>').join('')||'<p>Ещё нет сдач.</p>'}</details></section>`
 }
 function priority(i){
  const v=mentor.read(),a=[v.assess[i],v.assess[i+12]]
  return a.some(r=>r.open.length)?2:a.some(r=>r.attempts&&r.first<85)?1:0
 }
 return {check,panel,priority}
})()
