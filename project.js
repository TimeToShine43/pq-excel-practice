const capstone=(()=>{
 const stages=[
 ['Потребность трёх складов',[
 'Скачай обе книги в одну папку. В новой книге «Сверка.xlsx» через «Данные» → «Создать запрос» → «Из файла» → «Из книги» подключи таблицы Север, Центр и Юг из Boss_PQ.xlsx. Выбирай таблицы, а не дублирующие их листы.',
 'Добавь три запроса друг под другом. Получится 5 000 строк. В этом кейсе номер операции уникален для всей сети. Удали повторы только по полю Операция.',
 'Удали крайние пробелы в ПДМ, приведи текст к верхнему регистру. Для Количества выбери целое число. Назови запрос Операции. Сохрани книгу.'
 ],'Число уникальных операций',4850,'Если вышло 5 000, проверь удаление дублей после добавления. Для точного подсчёта создай временную ссылку на запрос и примени «Подсчитать строки».'],
 ['План поставки',[
 'Создай ссылку на Операции и назови её План. Отбери коды P-101…P-190 включительно. У всех кодов одинаковая длина. Можно добавить логический столбец с выражением [ПДМ] <= "P-190" и оставить true.',
 'Сгруппируй по ПДМ и Назначению в расширенном режиме. Суммируй Количество в столбец План.',
 'Загрузи таблицу. Должно получиться 270 пар. Выдели числа в столбце План и проверь сумму в строке состояния.'
 ],'Общая потребность, шт.',78157,'Если сумма больше, проверь верхнюю границу, порядок очистки ПДМ и удаление повторов до группировки.'],
 ['Что есть в наличии',[
 'В ту же книгу подключи таблицу Остатки из Boss_XL.xlsx. В ней 5 000 строк. Удали из выборки коды ниже P-111. Верхняя граница — P-200. Здесь все строки самостоятельные.',
 'Создай столбец Доступно с выражением [Остаток] - [Резерв]. Оставь отрицательные значения. Присвой числовой тип.',
 'Сгруппируй по ПДМ и Назначению, суммируй Доступно в Факт. Назови запрос Факт. Сверь 270 пар и сумму на листе.'
 ],'Всего доступно, шт.',103890,'Резерв вычитай в каждой строке до суммирования. Не исключай отрицательные остатки и не удаляй повторы по коду.'],
 ['Сверка без потерянных строк',[
 'В запросе План выбери слияние как новый запрос с Фактом. Удерживая Ctrl, выдели ПДМ, затем Назначение в обеих таблицах. Вид соединения — полное внешнее.',
 'Разверни правые ключи и Факт. Для каждой части ключа используй левое значение, а при null возьми правое. Например, если правое поле называется ПДМ.1, используй if [ПДМ] = null then [ПДМ.1] else [ПДМ]. Удали старые поля ключей. Верни имена ПДМ и Назначение.',
 'Замени null в числовых полях на 0. Создай Отклонение = [Факт] - [План]. Оставь пять полей в указанном ниже порядке, выгрузи на лист. Скопируй A1:E301 с заголовками без общего итога.'
 ],'ПДМ · Назначение · План · Факт · Отклонение',null,''],
 ['Отчёт руководителю',[
 'Создай сводную по таблице сверки. В строки добавь Назначение, в значения — суммы Плана, Факта и Отклонения. Сверь общий итог отклонения с разностью двух других колонок.',
 'Добавь ниже Назначения поле ПДМ. Раскрой сборку. Выдели отрицательные отклонения цветом. Они показывают нехватку. Проверь один минус двойным щелчком по числу.',
 'Сверни детализацию и прочитай общее отклонение для сборки. Сохрани книгу с запросами. При следующей выгрузке обновляй сначала запросы, затем сводную.'
 ],'Отклонение по сборке, шт.',9342,'Сними фильтры по ПДМ, включая фильтр отрицательных значений. В строке «Сборка» нужны все 100 кодов. Проверь порядок вычитания.']
 ]
 const path=()=> 'project-1:'+(user||'guest')
 const route=()=>/^#project\/[1-5]$/.test(location.hash)
 function normalize(v=stages.map(()=>0)){
  if(!Array.isArray(v)||v.length!==5||v.some(x=>x!==1&&x!==0))throw Error('project')
  return v
 }
 const read=()=>normalize(safeRead(path(),undefined))
 const count=v=>v.reduce((a,b)=>a+b,0)
 const next=v=>v.includes(0)?v.indexOf(0)+1:5
 function mini(){const v=read();return `<a class="pivotMini paper" href="#project/${next(v)}"><b>Итоговый проект · 10 000 строк</b><span>${count(v)===5?'✓ Завершён':count(v)+' из 5 · Продолжить →'}</span></a>`}
 function show(){
  const v=read(),i=+location.hash.slice(-1)-1,a=stages[i]
  document.title=a[0]+' · Сверка'
  document.querySelector('#courses .selected')?.classList.remove('selected')
  return `<div class="flex"><a href="#progress/0">← Прогресс</a><small>Проект · 5 занятий по 20–25 минут</small></div><h1>Сверка плана и факта</h1>
  <div class="routeLink">Этапы проекта ${stages.map((s,j)=>'<a class="btn '+(j===i?'primary':'')+'" href="#project/'+(j+1)+'" title="'+s[0]+'">'+(v[j]?'✓ ':'')+(j+1)+'</a>').join('')}</div><div class="workspace labWork"><aside class="resources"><div class="paper book"><strong>Одна книга на пять занятий</strong><p>Храни обе выгрузки рядом со своей книгой. В JSON сохраняются отметки, сами файлы переноси отдельно.</p><div class="actions"><a class="btn" href="Boss_PQ.xlsx" download>План · XLSX</a><a class="btn" href="Boss_XL.xlsx" download>Факт · XLSX</a></div>
  ${stages.map(([title],j)=>`<a class="projectLink" href="#project/${j+1}" ${j===i?'aria-current="step"':''}>${v[j]?'✓':j+1} · ${title}</a>`).join('')}</div></aside>
  <div class="lessonbody"><section class="paper pivotPart"><small>Этап ${i+1} из 5</small><h2>${a[0]}</h2><ol>${a[1].map(t=>'<li>'+t.replaceAll('<','&lt;')+'</li>').join('')}</ol>
  <form onsubmit="capstone.grade(event,${i})"><label for="finalAnswer">${a[2]}</label>
  ${i===3?'<textarea rows="7" required id="finalAnswer" placeholder="Вставь 300 строк вместе с заголовками"></textarea>':'<input id="finalAnswer" required placeholder="Число">'}
  <div class="actions"><button class="btn primary">Проверить</button><button type="button" class="btn" onclick="window.print()">Печать / PDF</button></div></form><div id="projectStatus" role="status">${v[i]?'Этап уже пройден.':''}</div></section></div></div>`
 }
 function compareTable(s){
  const [head,...lines]=s.trim().split(/\r?\n/)
  const fields=['ПДМ','Назначение','План','Факт','Отклонение']
  if(head.trim()!==fields.join('\t'))return 'Скопируй пять столбцов из Excel в указанном порядке вместе с заголовками.'
  const pending=new Map(finalRows.map(r=>[r[0]+' / '+r[1],r])),seen=new Set(),messages=[]
  let mistakes=0
  function fail(t){mistakes++;if(messages.length<4)messages.push(t)}
  for(const [j,l] of lines.entries()){
   const parts=l.split('\t'),key=parts[0]+' / '+parts[1],r=pending.get(key)
   if(parts.length!==5){fail('Строка '+(j+2)+' — ожидается 5 полей.');continue}
   if(!r){fail((seen.has(key)?'Дубль пары ':'Неизвестная пара ')+key.slice(0,70));continue}
   seen.add(key);pending.delete(key)
   for(let c=2;c<5;c++){
    const n=parts[c].trim().replace(/[\u00a0\u202f ]/g,'').replace('−','-').replace(',','.')
    if(!/^-?\d+(\.0+)?$/.test(n)||Number(n)!==r[c]){fail(key+' · '+fields[c]+' — ожидается '+r[c]+'.');break}
   }
  }
  if(pending.size)messages.push('Пропущено пар — '+pending.size+'. Проверь '+pending.keys().next().value+' и тип соединения.')
  return messages.length?'Строк с ошибками — '+mistakes+'. '+messages.join(' '):''
 }
 function grade(e,i){
  e.preventDefault()
  const t=document.getElementById('finalAnswer').value,a=stages[i],v=read(),out=document.getElementById('projectStatus')
  const issue=i===3?compareTable(t):Number(t.replace(/[ \u00a0\u202f]/g,''))===a[3]?'':a[4]
  out.className=issue?'warn':'check'
  if(issue){out.textContent=issue;return}
  const score=goal.before();v[i]=1;journal.finish()
  try{localStorage.setItem(path(),JSON.stringify(v));if(!user)portable.touch()}catch{out.textContent='Не удалось сохранить результат в браузере.';return}
  goal.record(score);document.querySelectorAll('.routeLink a')[i].textContent='✓ '+(i+1);document.querySelectorAll('.projectLink')[i].textContent='✓ · '+a[0]
  out.innerHTML=(i===3?'Все 300 пар совпадают. ':'Верно. ')+(count(v)===5?'Проект завершён. Ты сверил две выгрузки и подготовил отчёт.<a href="#progress/0">К результатам →</a>':'<a href="#project/'+next(v)+'">К следующему этапу →</a>')
 }
 return {route,read,normalize,count,mini,show,grade,compareTable,stages}
})()
