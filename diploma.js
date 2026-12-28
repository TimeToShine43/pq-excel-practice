const diploma=(()=>{
 const places=['Север','Запад','Центр','Восток','Юг']
 const labels=['Подключить пять складов','Очистить операции','Рассчитать пополнение','Обновить отчёт','Передать выводы']
 function source(day){
  const files={},catalog=[['ПДМ','Название','Норма']],records=new Map(),lines=new Map()
  for(let i=0;i<80;i++){
   const code='P-'+(101+i),norm=20+(i*29)%110
   catalog.push([code,'Деталь '+(i+1),norm])
   for(const place of places)lines.set(place+'|'+code,[place,code,0,0,norm])
  }
  let raw=0
  places.forEach((place,b)=>{
   const rows=[['Операция','Склад',b%2?'Код':'ПДМ','Остаток','Резерв']]
   for(let j=0;j<320+b*13+day*(b+2);j++){
    const i=(j*19+7*b+day*5)%77,code=catalog[i+1][0],qty=(i*17+j*3+13*b+day*7)%41,reserve=Math.min(qty,(i+j+b*5)%12)
    const row=['T'+(10000+b*1000+j),place,j%5?code:' '+code.toLowerCase()+' ',qty,reserve]
    rows.push(row)
    if((j+3*b)%23===0)rows.push(row)
    records.set(row[0],row)
   }
   raw+=rows.length-1
   files['stock_'+(b+1)+'.csv']=rows
  })
  for(const [,place,code,q,r] of records.values()){
   const row=lines.get(place+'|'+code.trim().toUpperCase());row[2]+=q;row[3]+=r
  }
  const table=[['Склад','ПДМ','Остаток','Резерв','Норма','Доступно','Заказать']],orders=places.map(()=>0)
  for(const row of lines.values()){
   const available=row[2]-row[3],need=Math.max(0,row[4]-available)
   table.push([...row,available,need]);orders[places.indexOf(row[0])]+=need
  }
  const max=Math.max(...orders)
  return {raw,unique:records.size,files,catalog,table,orders,max,leader:places[orders.indexOf(max)],total:orders.reduce((a,b)=>a+b,0)}
 }
 function download(){
  const files={},csv=rows=>fflate.strToU8('\ufeff'+rows.map(r=>r.join(';')).join('\r\n'))
  for(let day=0;day<2;day++){
   const x=source(day)
   for(const [name,rows] of Object.entries(x.files))files[(day?'update/':'current/')+name]=csv(rows)
   files['catalog.csv']=csv(x.catalog)
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([fflate.zipSync(files)],{type:'application/zip'}))
  a.download='Inventory-final.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const instructions=[
 ['Распакуй архив. Создай рядом пустую книгу Excel и сохрани её как «Пополнение.xlsx». Папка current содержит текущий снимок, update — замену на завтра. Пока работай только с current.','Подключи все пять CSV через «Данные» → «Создать запрос» → «Из файла» → «Из CSV». В другой сборке команда может называться «Из текста/CSV». Кодировка UTF-8, разделитель — точка с запятой. Для каждого файла создай подключение.','Убедись, что первая строка стала заголовком. Замени название «Код» на «ПДМ» до добавления запросов. Добавь строки пяти запросов в один. Подсчитай все строки данных, включая повторные копии.'],
 ['Номер операции уникален для всей сети. Проверь совпадение остальных полей у повторов, затем оставь по одной строке на операцию.','Убери внешние пробелы в ПДМ, приведи латинские буквы к верхнему регистру. Для остатка и резерва установи целочисленный тип.','Проверь, что у каждой строки есть склад и ПДМ. Сохрани этот запрос под именем «Операции».'],
 ['Подключи catalog.csv отдельно. Норма действует на каждом складе. Подготовь все сочетания 80 кодов и 5 складов, даже если на складе нет ни одной записи товара.','Сгруппируй «Операции» по складу и ПДМ. Сложи остаток и резерв отдельно. Присоедини суммы к полному списку пар. В пропущенных остатках и резервах поставь 0.','Доступно = Остаток − Резерв. Заказать = максимум из 0 и разности Норма − Доступно. Выгрузи результат на отдельный лист. Для проверки нужны семь столбцов в любом порядке.'],
 ['Сохрани первую версию отчёта. В отдельной копии книги создай сводную с полем «Склад» в строках и суммой «Заказать» в значениях. Добавь столбчатую диаграмму.','В распакованном учебном архиве замени пять файлов в current одноимёнными файлами из update. В папке должно остаться пять CSV. Исходный ZIP сохранит обе версии.','Нажми «Данные» → «Обновить всё». Дождись завершения запросов, затем обнови сводную. Сдай обновлённую таблицу на 400 пар.'],
 ['Сравни две версии по общей потребности. Определи склад с максимальным заказом на второй день и размер заказа.','Отфильтруй этот склад и проверь хотя бы один код с нулевым остатком. Объясни, откуда взялась его норма.','Подготовь записку из трёх предложений. Укажи изменение к первому дню, приоритетный склад с количеством и какую проверку рекомендуешь сделать до заказа.']
 ]
 function show(index){
  const v=mentor.read(),n=v.finalStep,i=index??Math.min(4,n)
  const prompt=['Сколько строк до очистки?','Сколько уникальных операций осталось?','','',''][i]
  return `<section class="zone paper studio"><small>Выпускной проект · 5 занятий по 20–25 минут</small><h2>Пополнение пяти складов</h2><p>Руководитель просит рассчитать заказ по каждому ПДМ и завтра обновить тот же отчёт без ручной пересборки. Дополнительный проект не меняет процент основного маршрута.</p>
  <div class="actions"><button class="btn primary" onclick="diploma.download()">Скачать исходники · ZIP</button><button class="btn" onclick="window.print()">Печать / PDF</button></div>
  <p>Пройдено этапов · ${n} из 5</p><div class="actions">${labels.map((t,j)=>`<button class="btn ${j===i?'primary':''}" title="${t}" onclick="diploma.switchTo(${j})" ${j>n?'disabled':''}>${j<n?'✓ ':''}${j+1}</button>`).join('')}</div>
  <h2>${i+1}. ${labels[i]}</h2><ol>${instructions[i].map(t=>'<li>'+t+'</li>').join('')}</ol>
  ${i===2?'<details><summary>Как получить все сочетания</summary><p>Создай отдельный запрос «Склады» из названий складов без повторов. В запросе справочника добавь настраиваемый столбец с выражением Склады. Раскрой из него название склада. Используй левое внешнее соединение с суммами по двум ключам.</p></details>':''}
  ${i===2||i===3?book.field('gradTable'):''}
  <form onsubmit="diploma.grade(event,${i})">${i<2?'<label>'+prompt+'<input name="number" type="number" min="0" required></label>':i<4?'<label>'+source(0).table[0].join(' · ')+'<textarea id="gradTable" required rows="6" placeholder="Вставь строки с заголовками"></textarea></label>':'<label>Склад с максимальным заказом<input name="place" required></label><label>Заказ этого склада<input name="qty" type="number" required></label><label>Изменение общей потребности, день 2 минус день 1<input name="change" type="number" required></label><label>Записка для самопроверки (текст не оценивается и не сохраняется)<textarea rows="4" required></textarea></label>'}
  <button class="btn primary">Проверить этап</button></form><div id="gradStatus" role="status">${n===5?'Проект пройден. Сохрани книгу и записку для портфолио.':''}</div></section>`
 }
 function switchTo(i){
  if(i>mentor.read().finalStep)return
  document.getElementById('workArea').innerHTML=show(i);scrollTo(0,0)
 }
 function grade(e,i){
  e.preventDefault()
  const form=new FormData(e.target),x=source(0),y=source(1),out=document.getElementById('gradStatus')
  let issue=''
  if(i<2){
   if(+form.get('number')!==(i?x.unique:x.raw))issue=i?'Считай разные номера операций до группировки по ПДМ.':'Проверь, что пять файлов подключены один раз. Не включай заголовки и завтрашнюю выгрузку.'
  }else if(i<4){
   const r=guide.auditTable(document.getElementById('gradTable').value,i===2?x.table:y.table,[0,1],6)
   if(!r.ok)issue=r.problem||r.msg+' '+r.advice
  }else if(form.get('place').trim().toLowerCase()!==y.leader.toLowerCase()||+form.get('qty')!==y.max||+form.get('change')!==y.total-x.total)issue='Проверь, что сравниваешь суммы поля «Заказать» по всем складам и выбрал лидера второго дня.'
  out.className=issue?'warn':'check';out.textContent=issue
  if(issue)return
  const v=mentor.read();if(i>v.finalStep)return
  v.finalStep=Math.max(v.finalStep,i+1)
  if(!mentor.write(v)){out.textContent='Не удалось сохранить результат.';return}
  out.innerHTML=i<4?`Этап принят. <button class="btn primary" onclick="diploma.switchTo(${i+1})">Дальше · ${labels[i+1]} →</button>`:`Проект пройден. Контрольные числа верны. Проверь записку по образцу: общая потребность изменилась с ${x.total} до ${y.total} шт. В приоритете склад ${y.leader} — ${y.max} шт. Перед заказом сверим нулевые остатки с полнотой выгрузки. Убедись, что сводная и диаграмма обновились вместе с таблицей.`
  out.scrollIntoView({block:'nearest'})
 }
 return {show,download,switchTo,grade}
})()
