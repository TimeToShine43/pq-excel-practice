const lab=(()=>{
 const dax=[
 ['Первая мера','Добавь таблицу «Остатки» в модель данных через вкладку Power Pivot. Создай меру «Всего» в этой таблице.',"=SUM('Остатки'[Остаток])",'Построй сводную из модели данных. Назначение помести в строки, меру «Всего» в значения. Должно быть три назначения.','Каков итог по всем назначениям?',190547,'При результате 5000 ты посчитал записи. Убери фильтры и суммируй Остаток.'],
 ['Уникальные ПДМ','Создай меру «Коды». Отличи количество операций от количества разных позиций.',"=DISTINCTCOUNT('Остатки'[ПДМ])",'Перетащи Назначение в строки, «Коды» в значения. Сравни каждую строку с общим итогом. Один код может участвовать в нескольких назначениях.','Сколько уникальных ПДМ во всей таблице?',100,'Не складывай итоги трёх групп. DISTINCTCOUNT повторно вычисляется в общем контексте.'],
 ['Свободный остаток','Создай меру «Свободно», вычтя резерв из остатка.',"=SUM('Остатки'[Остаток])-SUM('Остатки'[Резерв])",'Добавь в строки Назначение. Для проверки общий итог свободного остатка должен быть 115 198. Теперь выбери только сборку.','Сколько доступно для сборки?',39154,'Вычти 24 907 из 64 061. Не путай поле резерва с одноимённым назначением.'],
 ['Контекст фильтра','Создай меру «На ремонт». Функция CALCULATE меняет фильтр по назначению при сохранении фильтра по коду.',"=CALCULATE(SUM('Остатки'[Остаток]);'Остатки'[Назначение]=\"Ремонт\")",'Сначала проверь общий результат 63 929. Затем перенеси ПДМ в строки и выбери P-118.','Сколько единиц у P-118 на ремонт?',545,'Если вышло 1829, фильтр назначения не применился. Если 63929, не выбран код.'],
 ['Доля в общем итоге','Создай меру «Доля». Задай для неё процентный формат с двумя десятичными знаками.',"=DIVIDE(SUM('Остатки'[Остаток]);CALCULATE(SUM('Остатки'[Остаток]);ALL('Остатки'[Назначение])))",'Поставь Назначение в строки и «Доля» в значения. Без фильтров общий итог должен быть 100 %. ALL снимает фильтр только по назначению.','Доля сборки в процентах, до сотых',Number((64061/190547*100).toFixed(2)),'Сравни с отношением 64 061 к 190 547. Умножь на 100 перед вводом.']
 ]
 const empty=()=>[...dax,...sqlCases].map(()=>({passed:false,errors:0}))
 const key=()=> 'labs-1:'+(user||'guest')
 function normalize(v=empty()){
  if(!Array.isArray(v)||v.length!==empty().length||v.some(x=>typeof x?.passed!=='boolean'||!Number.isSafeInteger(x.errors)||x.errors<0))throw Error('lab')
  return v.map(({passed,errors})=>({passed,errors}))
 }
 const read=()=>normalize(safeRead(key(),empty()))
 const count=v=>v.filter(x=>x.passed).length
 const route=()=>/^#lab\/(?:[0-9]|1[0-3])$/.test(location.hash)
 const to=i=>'#lab/'+(i+1)
 function mini(){return `<a class="pivotMini paper" href="#lab/0"><b>Power Pivot и SQL</b><span>${count(read())} из 13 · Открыть →</span></a>`}
 function home(){
  const rows=read()
  return `<h1>Power Pivot и SQL</h1><p>Два независимых направления. На одно занятие отведи 20–25 минут. Отметки хранятся в браузере и переносятся через JSON.</p>
  ${[dax,sqlCases].map((a,j)=>`<h2>${j?'SQL · редактор в браузере':'Power Pivot · меры DAX'}</h2><p>${j?'Работай с двумя базами без установки программ. Запросы выполняются локально в SQLite.':'Понадобится Excel с Power Pivot. Проверь «Файл» → «Параметры» → «Надстройки» → «Надстройки COM» → «Перейти». Если Microsoft Power Pivot отсутствует, переходи к SQL.'}</p><div class="panel">${a.map(([name],k)=>{const i=k+(j?dax.length:0);return `<a class="pivotLine" href="${to(i)}"><small>${k+1}</small><strong>${name}</strong><span>${rows[i].passed?'✓ Готово':'Начать'}</span></a>`}).join('')}</div>`).join('')}`
 }
 const esc=v=>String(v??'NULL').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function table({columns,values}){return '<div class="scroll"><table>'+[columns,...values].map((r,i)=>'<tr>'+r.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'}
 function show(){
  const i=+location.hash.slice(5)-1
  const row=read()[i],d=i<dax.length,a=d?dax[i]:sqlCases[i-dax.length]
  document.title=(a?a[0]:'Power Pivot и SQL')+' · Практикум'
  document.querySelector('#courses .selected')?.classList.remove('selected')
  document.querySelector('#labLink').classList.add('selected')
  if(!a)return home()
  return `<div class="flex"><a href="#lab/0">← Power Pivot и SQL</a><small>${d?'DAX':'SQLite'} · 20–25 мин</small></div><h1>${a[0]}</h1>
  <div class="workspace labWork"><aside class="resources"><div class="paper book">${d?'<strong>Остатки · 5 000 строк</strong><a class="btn primary" download href="Boss_XL.xlsx">Скачать XLSX</a><p>Щёлкни в таблице и добавь её в модель данных. Открой Power Pivot → «Меры» → «Создать меру». Введи название отдельно от формулы.</p><small>Если Excel отклоняет точку с запятой, попробуй запятую между аргументами.</small>':'<strong>Таблица stock</strong><p>pdm — код<br>purpose — назначение<br>qty — количество<br>base — база (А или Б)</p><small>Представления a и b содержат по шесть строк. В значениях базы используются кириллические буквы.</small>'}</div></aside>
  <div class="lessonbody"><section class="paper pivotPart"><h2>Задача</h2><p>${a[1]}</p>
  ${d?`<div class="formula"><code>${esc(a[2])}</code><button class="copy" onclick="copyFormula(this)">Скопировать формулу</button></div><p>${a[3]}</p><label for="daxAnswer">${a[4]}</label><form class="actions" onsubmit="lab.daxCheck(event,${i})"><input id="daxAnswer" required placeholder="Число"><button class="btn primary">Проверить</button></form><small>Проверяется числовой результат меры.</small>`:`<details class="why"><summary>Посмотреть 12 исходных строк</summary>${table({columns:['pdm','purpose','qty','base'],values:inventory})}</details><label for="query">Замени многоточия в запросе</label><textarea spellcheck="false" id="query" rows="8" maxlength="4000">${esc(a[2])}</textarea><details class="why"><summary>Подсказка</summary><p>${a[3]}</p></details><div class="actions"><button id="runQuery" class="btn primary" onclick="lab.run(${i})">Выполнить и проверить</button><button class="btn" onclick="document.getElementById('query').value=document.getElementById('query').defaultValue">Вернуть шаблон</button></div><small>Один SELECT или WITH. Проверяем на двух наборах данных. Текст запроса не сохраняется.</small>`}
  <div id="labResult" role="status">${row.passed?'Уже пройдено.':''}</div><div id="labTable"></div></section></div></div>`
 }
 function finish(i,issue){
  const score=goal.before(),v=read(),box=document.getElementById('labResult')
  if(issue)v[i].errors++;else {v[i].passed=true;journal.finish()}
  box.className=issue?'warn':'check'
  box.textContent=issue|| (i<dax.length?'Результат совпал.':'Запрос прошёл обе проверки.')
  if(!issue)box.insertAdjacentHTML('beforeend',`<div class="actions"><a class="btn" href="${i===v.length-1||i===dax.length-1?'#lab/0':to(i+1)}">${i===v.length-1||i===dax.length-1?'К списку занятий':'Следующее занятие'} →</a></div>`)
  try{localStorage.setItem(key(),JSON.stringify(v));if(!user)portable.touch();goal.record(score)}catch{box.append(' Отметку сохранить не удалось.')}
 }
 function daxCheck(e,i){
  e.preventDefault()
  const n=document.getElementById('daxAnswer').value.trim().replace(',','.').replace(/[ \u00a0\u202f]/g,'').replace(/%$/,'')
  finish(i,/^\d+(\.\d+)?$/.test(n)&&Number(n)===dax[i][5]?'':dax[i][6])
 }
 function run(i){
  const query=document.getElementById('query').value.trim().replace(/;$/,'')
  const box=document.getElementById('labResult'),output=document.getElementById('labTable'),button=document.getElementById('runQuery')
  output.innerHTML='';box.className=''
  if(!/^(select|with)\b/i.test(query)||query.includes(';')){box.textContent='Используй один запрос SELECT или WITH.';return}
  button.disabled=true;box.textContent='Проверяю…'
  const worker=new Worker('query-worker.js')
  const timer=setTimeout(()=>stop('Превышено время ожидания. Проверь соединение и условия запроса.'),10000)
  function stop(message){worker.terminate();clearTimeout(timer);button.disabled=false;if(message)box.textContent=message}
  worker.onerror=()=>stop('Не удалось запустить SQLite. Обнови страницу.')
  worker.onmessage=({data:{issue,result}})=>{
   stop();if(!box.isConnected)return
   if(issue?.includes('wasm')){box.textContent='Не удалось загрузить SQLite. Проверь соединение.';return}
   finish(i,issue)
   if(result)output.innerHTML=table(result)
  }
  worker.postMessage({i:i-dax.length,query})
 }
 return {read,count,route,show,normalize,mini,daxCheck,run}
})()
