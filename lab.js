const lab=(()=>{
 const dax=[
 ['Первая мера','Добавь таблицу «Остатки» в модель данных через вкладку Power Pivot. Создай меру «Всего» в этой таблице.',"=SUM('Остатки'[Остаток])",'Построй сводную из модели данных. Назначение помести в строки, меру «Всего» в значения. Должно быть три назначения.','Каков итог по всем назначениям?',190547,'При результате 5000 ты посчитал записи. Убери фильтры и суммируй Остаток.'],
 ['Уникальные ПДМ','Создай меру «Коды». Отличи количество операций от количества разных позиций.',"=DISTINCTCOUNT('Остатки'[ПДМ])",'Перетащи Назначение в строки, «Коды» в значения. Сравни каждую строку с общим итогом. Один код может участвовать в нескольких назначениях.','Сколько уникальных ПДМ во всей таблице?',100,'Не складывай итоги трёх групп. DISTINCTCOUNT повторно вычисляется в общем контексте.'],
 ['Свободный остаток','Создай меру «Свободно», вычтя резерв из остатка.',"=SUM('Остатки'[Остаток])-SUM('Остатки'[Резерв])",'Добавь в строки Назначение. Для проверки общий итог свободного остатка должен быть 115 198. Теперь выбери только сборку.','Сколько доступно для сборки?',39154,'Вычти 24 907 из 64 061. Не путай поле резерва с одноимённым назначением.'],
 ['Контекст фильтра','Создай меру «На ремонт». Функция CALCULATE меняет фильтр по назначению при сохранении фильтра по коду.',"=CALCULATE(SUM('Остатки'[Остаток]);'Остатки'[Назначение]=\"Ремонт\")",'Сначала проверь общий результат 63 929. Затем перенеси ПДМ в строки и выбери P-118.','Сколько единиц у P-118 на ремонт?',545,'Если вышло 1829, фильтр назначения не применился. Если 63929, не выбран код.'],
 ['Доля в общем итоге','Создай меру «Доля». Задай для неё процентный формат с двумя десятичными знаками.',"=DIVIDE(SUM('Остатки'[Остаток]);CALCULATE(SUM('Остатки'[Остаток]);ALL('Остатки'[Назначение])))",'Поставь Назначение в строки и «Доля» в значения. Без фильтров общий итог должен быть 100 %. ALL снимает фильтр только по назначению.','Доля сборки в процентах, до сотых',Number((64061/190547*100).toFixed(2)),'Сравни с отношением 64 061 к 190 547. Умножь на 100 перед вводом.']
 ]
 const daxAid=[
 ['Мера пересчитывается в контексте сводной. SUM суммирует числа, а не количество записей.','SUM(числовой_столбец)',[['Таблица','Остатки (Boss_XL.xlsx)'],['Столбец','Остаток'],['Название меры','Всего'],['Строки отчёта','Назначение']], 'Обычная сводная: Назначение в строки, Остаток в значения с операцией Сумма.'],
 ['DISTINCTCOUNT считает разные значения в текущем контексте. Общий итог пересчитывается, а не равен сумме уникальных по назначениям.','DISTINCTCOUNT(столбец_ключа)',[['Таблица','Остатки'],['Поле','ПДМ'],['Название меры','Коды'],['Строки','Назначение'],['Контроль','Общий итог по уникальным кодам']], 'Power Query: оставь ПДМ в ссылке на исходник, удали повторы и подсчитай строки. Для отчёта по назначениям сначала оставь ПДМ и Назначение, удали повторные пары, затем сгруппируй.'],
 ['Доступно — сумма остатка за вычетом суммы зарезервированного. Назначение Резерв и числовое поле Резерв — разные вещи.','SUM(поле1) − SUM(поле2)',[['Столбцы','Остаток, Резерв'],['Название','Свободно'],['Строки','Назначение'],['Проверка','Сборка']], 'Обычная сводная: две суммы и вычисляемое поле Остаток − Резерв.'],
 ['CALCULATE вычисляет выражение с изменённым фильтром. Фильтр по назначению не отменяет независимый фильтр ПДМ.','CALCULATE(выражение; фильтр1; …)',[['Выражение','Сумма Остаток'],['Фильтр','Назначение = Ремонт'],['Название','На ремонт'],['Контроль','P-118']], 'Обычная сводная: Назначение в фильтре = Ремонт, ПДМ в строках, сумма Остатка в значениях.'],
 ['DIVIDE делит меру в текущем контексте на общий итог. CALCULATE с ALL снимает фильтр только с Назначения, сохраняя остальные фильтры.','DIVIDE(числитель; знаменатель)\nCALCULATE(выражение; ALL(поле))', [['Числитель','SUM по полю Остаток'],['Знаменатель','Та же SUM без фильтра Назначение'],['Название','Доля'],['Строки','Назначение'],['Формат','Процент, два знака']], 'Обычная сводная: Назначение в строках, сумма Остатка в значениях, показать значения как % от общего итога.']
 ]
 const sqlAid=[
 ['WHERE фильтрует каждую исходную запись, не изменяя её поля.','SELECT поля FROM таблица WHERE поле = значение','stock; поле base; кириллическая А; четыре исходных поля.'],
 ['GROUP BY задаёт уровень детализации; SUM складывает значения внутри каждой группы.','SELECT ключ, SUM(поле) AS имя FROM таблица GROUP BY ключ','Группа purpose; числовое поле qty; псевдоним total.'],
 ['Два поля группировки образуют составной ключ. Один ПДМ с разными назначениями должен образовать разные строки.','SELECT ключ1, ключ2, SUM(поле) AS итог FROM таблица GROUP BY ключ1, ключ2','pdm, purpose; qty; итог total.'],
 ['COUNT(*) считает записи группы, а HAVING отбирает группы после агрегации. Повтор ключа не доказывает дубль операции.','SELECT ключи, COUNT(*) AS n FROM таблица GROUP BY ключи HAVING COUNT(*) > порог','Группы pdm, purpose, base; условие больше одной записи.'],
 ['UNION ALL добавляет строки без удаления совпадений; UNION может потерять самостоятельные операции.','SELECT поля FROM первый_источник UNION ALL SELECT поля FROM второй_источник','Представления a и b; pdm, purpose, qty в одинаковом порядке.'],
 ['Антисоединение сохраняет строки без пары. Сравни оба поля ключа, а отсутствие устанавливай по правой стороне.','SELECT DISTINCT ключи FROM первая x LEFT JOIN вторая y ON условие WHERE правый_ключ IS NULL','a слева, b справа; pdm и purpose в условии соединения, b.pdm для проверки отсутствия.'],
 ['Условная агрегация помещает количество в одну из двух сумм в зависимости от базы.','SUM(CASE WHEN поле = критерий THEN число ELSE 0 END)','Группировка pdm + purpose; base = А для qa, Б для qb; qty — количество.'],
 ['Сначала получи условные суммы с NULL для отсутствующей стороны. COALESCE заменяет NULL на ноль только после определения отсутствия.','WITH t AS (SELECT … GROUP BY …) SELECT … FROM t WHERE условие','Ключ pdm + purpose; суммы sa/sb; qa/qb без NULL; delta = Б минус А; фильтр отсутствия или различия.']
 ]
 function daxHelp(i,a){
  const [concept,syntax,pairs,fallback]=daxAid[i]
  return '<p>Попробуй создать меру по назначению. Открывай подсказки по одной.</p>'+learningAid.render(concept,pairs,['Создай меру в Power Pivot → Меры → Создать меру. Название укажи отдельно.',a[2],a[3]],syntax,'Если шаг Power Pivot недоступен: '+fallback)+'<details class="why"><summary>Power Pivot отсутствует в моей редакции Excel 2016</summary><p>'+esc(fallback)+'</p><p>Так ты проверишь тот же числовой результат, но не практику DAX. Не требуется покупать или устанавливать надстройку.</p></details>'
 }
 function sqlHelp(i,a){
  const [concept,syntax,mapping]=sqlAid[i]
  return '<div class="world-hints"><details class="world-level" data-level="1"><summary><span>1</span> Принцип и синтаксис</summary><p>'+esc(concept)+'</p><pre><code>'+esc(syntax)+'</code></pre></details><details class="world-level" data-level="2"><summary><span>2</span> Поля и шаблон</summary><p>'+esc(mapping)+'</p><pre><code>'+esc(a[2])+'</code></pre><button class="btn" type="button" onclick="lab.template('+i+')">Вставить шаблон в редактор</button></details><details class="world-level" data-level="3"><summary><span>3</span> Полный запрос и проверка</summary><pre><code>'+esc(a[4])+'</code></pre><button type="button" class="copy" onclick="copyFormula(this)">Скопировать запрос</button><p>'+esc(a[3])+'</p></details></div>'
 }
 function template(i){const field=document.getElementById('query');if(field&&(!field.value.trim()||confirm('Заменить текущий текст шаблоном?'))){field.value=sqlCases[i][2];field.focus()}}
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
  ${[dax,sqlCases].map((a,j)=>`<h2>${j?'SQL · редактор в браузере':'Power Pivot · меры DAX'}</h2><p>${j?'Работай с двумя базами без установки программ. Запросы выполняются локально в SQLite.':'Понадобится Excel с Power Pivot. Проверь «Файл» → «Параметры» → «Надстройки» → «Надстройки COM» → «Перейти». Если Microsoft Power Pivot отсутствует, используй альтернативный способ в уроке. Сдаётся результат, однако это не подтверждает навык DAX.'}</p><div class="panel">${a.map(([name],k)=>{const i=k+(j?dax.length:0);return `<a class="pivotLine" href="${to(i)}"><small>${k+1}</small><strong>${name}</strong><span>${rows[i].passed?'✓ Готово':'Начать'}</span></a>`}).join('')}</div>`).join('')}`
 }
 const esc=v=>String(v??'NULL').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function table({columns,values}){return '<div class="scroll"><table>'+[columns,...values].map((r,i)=>'<tr>'+r.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'}
 function show(){
  const i=+location.hash.slice(5)-1
  const row=read()[i],d=i<dax.length,a=d?dax[i]:sqlCases[i-dax.length]
  document.title=(a?a[0]:'Power Pivot и SQL')+' · Практикум'
  document.querySelector('#courses .selected')?.classList.remove('selected')

  if(!a)return home()
  return `<div class="flex"><a href="#home/0">← Маршрут</a><small>${campaign.trailLabel()} · ${d?'DAX':'SQLite'} · 20–25 мин</small></div><h1>${a[0]}</h1>
  <div class="workspace labWork"><aside class="resources"><div class="paper book">${d?'<strong>Остатки · 5 000 строк</strong><a class="btn primary" download href="Boss_XL.xlsx">Скачать XLSX</a><p>Щёлкни в таблице и добавь её в модель данных. Открой Power Pivot → «Меры» → «Создать меру». Введи название отдельно от формулы.</p><small>Если Excel отклоняет точку с запятой, попробуй запятую между аргументами.</small>':'<strong>Таблица stock</strong><p>pdm — код<br>purpose — назначение<br>qty — количество<br>base — база (А или Б)</p><small>Представления a и b содержат по шесть строк. В значениях базы используются кириллические буквы.</small>'}</div></aside>
  <div class="lessonbody"><section class="paper pivotPart"><h2>Задача</h2><p>${a[1]}</p>
  ${d?`${daxHelp(i,a)}<label for="daxAnswer">${a[4]}</label><form class="actions" onsubmit="lab.daxCheck(event,${i})"><input id="daxAnswer" required placeholder="Число"><button class="btn primary">Проверить</button></form><small>Проверяется числовой результат меры.</small>`:`<details class="why"><summary>Посмотреть 12 исходных строк</summary>${table({columns:['pdm','purpose','qty','base'],values:inventory})}</details><label for="query">Напиши запрос. Шаблон доступен в подсказке № 2.</label><textarea spellcheck="false" id="query" rows="8" maxlength="4000" placeholder="SELECT …"></textarea>${sqlHelp(i-dax.length,a)}<div class="actions"><button id="runQuery" class="btn primary" onclick="lab.run(${i})">Выполнить и проверить</button><button class="btn" onclick="document.getElementById('query').value=''">Очистить редактор</button></div><small>Один SELECT или WITH. Проверяем на двух наборах данных. Текст запроса не сохраняется.</small>`}
  <div id="labResult" role="status">${row.passed?'Уже пройдено.':''}</div><div id="labTable"></div><div id="labTransfer">${row.passed?transfer(i):''}</div></section></div></div>`
 }
 function finish(i,issue){
  const score=goal.before(),v=read(),box=document.getElementById('labResult')
  if(issue)v[i].errors++;else {v[i].passed=true;journal.finish()}
  box.className=issue?'warn':'check'
  box.textContent=issue|| (i<dax.length?'Результат совпал.':'Запрос прошёл обе проверки.')
  try{localStorage.setItem(key(),JSON.stringify(v));if(!user)portable.touch();goal.record(score)}catch{box.append(' Отметку сохранить не удалось.');return}
  if(!issue){box.insertAdjacentHTML('beforeend',`<div class="actions">${campaign.nextLink()}</div>`);const section=document.getElementById('labTransfer');if(section&&!section.firstElementChild)section.innerHTML=transfer(i)}
 }
 function daxCheck(e,i){
  e.preventDefault()
  const raw=document.getElementById('daxAnswer').value.trim()
  const percent=i===4
  const n=guide.num(percent?raw.replace(/%$/,'').trim():raw)
  if(!Number.isFinite(n)){
   const box=document.getElementById('labResult')
   box.className='warn'
   box.textContent=!percent&&raw.includes('%')?'Здесь нужно количество. Убери знак процента.':percent?'Введи долю в процентах, например 12,34% или 12,34.':'Введи число. Пробелы можно ставить между группами из трёх цифр, например 12 345.'
   return
  }
  finish(i,n===dax[i][5]?'':dax[i][6])
 }
 function run(i){
  const area=document.getElementById('query'),owner=transferProgress.owner(),query=area.value.trim().replace(/;$/,'')
  const box=document.getElementById('labResult'),output=document.getElementById('labTable'),button=document.getElementById('runQuery')
  output.innerHTML='';box.className=''
  if(!/^(select|with)\b/i.test(query)||query.includes(';')){box.textContent='Используй один запрос SELECT или WITH.';return}
  button.disabled=true;box.textContent='Проверяю…'
  let worker
  try{worker=new Worker('query-worker.js?v=59')}catch{button.disabled=false;box.textContent='Не удалось запустить SQLite. Обнови страницу.';return}
  const timer=setTimeout(()=>stop('Превышено время ожидания. Проверь соединение и условия запроса.'),10000)
  function stop(message){worker.terminate();clearTimeout(timer);button.disabled=false;if(message)box.textContent=message}
  worker.onerror=()=>stop('Не удалось запустить SQLite. Обнови страницу.')
  worker.onmessage=({data:{issue,result,unavailable}})=>{
   stop();if(!box.isConnected)return
   if(transferProgress.owner()!==owner||area.value.trim().replace(/;$/,'')!==query){box.textContent='Запрос изменился. Проверь новую версию.';return}
   if(unavailable){box.textContent=issue;return}
   finish(i,issue)
   if(result)output.innerHTML=table(result)
  }
  worker.postMessage({i:i-dax.length,query})
 }
 const ps=i=>transferProgress.read('sql',i),psText=transferProgress.status
 function transfer(i){
  if(i<dax.length)return learningTransfer.render('dax',i)
  const k=i-dax.length,a=sqlTransferCases[k],r=ps(k)
  return `<details class="paper zone" id="sqlTransfer"><summary>Самостоятельный SQL · новая выгрузка${r.passed?' · ✓':''}</summary><h3>${esc(a[0])}</h3><p>${esc(a[1])}</p>${table({columns:['pdm','purpose','qty','base'],values:sqlTransferRows})}<details class="world-level" ontoggle="if(this.isConnected&&this.open)lab.transferHint(${k})"><summary onclick="if(!this.parentElement.open&&!lab.transferHint(${k}))event.preventDefault()">Подсказка по методу (учитывается)</summary><p>${esc(a[2])}</p></details><label for="transferQuery">Новый запрос, без исходного шаблона</label><textarea rows="7" id="transferQuery" spellcheck="false" placeholder="SELECT …"></textarea><div class="actions"><button type="button" class="btn primary" id="transferRun" onclick="lab.transferRun(${k})">Проверить самостоятельно</button></div><div id="transferSqlResult" role="status"></div><div id="transferSqlTable"></div><small id="transferSqlStatus">${esc(transferProgress.text(r))}</small></details>`
 }
 function transferHint(i){const r=transferProgress.hint('sql',i,1);if(r)transferHintUpdate(r);else{const n=document.getElementById('transferSqlStatus');if(n)n.textContent='Не удалось сохранить факт открытия помощи. Проверь хранилище.';const d=document.querySelector('#sqlTransfer details.world-level');if(d)d.open=false}return !!r}
 function transferRun(i){
  const area=document.getElementById('transferQuery'),box=document.getElementById('transferSqlResult'),button=document.getElementById('transferRun'),output=document.getElementById('transferSqlTable')
  if(!area||!box||!button)return
  const query=area.value.trim().replace(/;$/,'')
  if(!/^(select|with)\b/i.test(query)||query.includes(';')){box.textContent='Используй один запрос SELECT или WITH.';return}
  const owner=transferProgress.owner();button.disabled=true;box.textContent='Проверяю новую и контрольную выгрузки…';output.innerHTML=''
  let worker
  try{worker=new Worker('query-worker.js?v=59')}catch{button.disabled=false;box.textContent='Не удалось запустить SQLite. Обнови страницу.';return}
  const timer=setTimeout(()=>close('Запрос выполняется слишком долго.'),10000)
  function close(msg){worker.terminate();clearTimeout(timer);button.disabled=false;if(msg&&box.isConnected)box.textContent=msg}
  worker.onerror=()=>close('Не удалось запустить SQLite. Обнови страницу.')
  worker.onmessage=({data:{issue,result,unavailable}})=>{
   close();if(!box.isConnected)return
   if(transferProgress.owner()!==owner||area.value.trim().replace(/;$/,'')!==query){box.textContent='Запрос изменился. Проверь новую версию.';return}
   if(unavailable){box.textContent=issue;return}
   const r=transferProgress.submit('sql',i,issue?0:100,!issue,owner);if(!r){box.className='warn';box.textContent='Запрос проверен, но сохранить отметку не удалось. Освободи место в браузере и повтори проверку.';return}
   box.className=issue?'warn':'check';box.textContent=issue||'Верно на обеих новых выгрузках. '+psText(r)
   if(result)output.innerHTML=table(result)
   transferHintUpdate(r)
  }
  worker.postMessage({i,query,practice:true})
 }
 function transferHintUpdate(r){const node=document.getElementById('transferSqlStatus');if(node){node.textContent=transferProgress.text(r);const summary=document.querySelector('#sqlTransfer > summary');if(summary)summary.textContent='Самостоятельный SQL · новая выгрузка'+(r.passed?' · ✓':'')}}
 return {cases:[...dax,...sqlCases],read,count,route,show,normalize,mini,daxCheck,run,template,transferRun,transferHint}
})()
