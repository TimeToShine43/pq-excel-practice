const model27=(()=>{
 const base='#trainer/model27/',route=()=>[base+'excel',base+'sql'].includes(location.hash)
 const data=model27Data,esc=guide.escape,sql=()=>location.hash===base+'sql'
 const source={Заявки:[['order_id','purpose','need'],...data.main.orders],Выдачи:[['order_id','qty'],...data.main.issues]}
 const entry=()=>{
  const done=mentor.read().model27
  return '<section class="world-card folder26-entry"><div><p class="world-eyebrow">ПОСЛЕ УРОКА 90 · БЕЗ XP</p><h2>Что ещё нужно выдать?</h2><p>Один отчёт в Excel и SQL · '+done+' из 2</p></div><a class="btn" href="'+base+(done===1?'sql':'excel')+'">'+['Начать','Продолжить','Повторить'][done]+' →</a></section>'
 }
 function table(title,rows){
  return '<table><caption>'+esc(title)+'</caption><thead><tr>'+rows[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x??'NULL')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function download(){
  const bytes=advanced.workbook({source,table:[data.submission.columns]})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
  a.download='Orders-27.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const dax=`requested
=SUM(Input1[need])

remaining
=SUMX(Input1; MAX(0; Input1[need] - CALCULATE(SUM(Input2[qty]))))`
 const alt=`D2   =СУММЕСЛИ(Выдачи!$A$2:$A$8;A2;Выдачи!$B$2:$B$8)
E2   =МАКС(0;C2-D2)`
 const help=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>'
 function excelForm(){
  return '<button class="btn" id="download27">Скачать книгу XLSX</button>'+
   help('Где искать Power Pivot в Excel 2016','<p>Файл → Параметры → Надстройки → Управление → Надстройки COM → Перейти. Если Microsoft Power Pivot доступна и разрешена, включи её. Если её нет, выбери путь с формулами ниже.</p>')+
   help('Как связать таблицы и собрать сводную','<p>Выдели ячейку на листе «Заявки» → Power Pivot → Добавить в модель данных. Повтори для «Выдач». Проверь имена таблиц Input1 и Input2. В Excel открой «Данные» → «Связи» → «Создать». Свяжи Input2[order_id] с уникальным Input1[order_id].</p><p>Power Pivot → Меры → Создать меру. Создай две меры в Input1. В сводной из модели помести purpose из Input1 в строки, меры в значения. В «Итог» перенеси значения без общего итога.</p>')+
   help('Как выбрать аргументы DAX','<p>Для requested сложи need по заявкам. Для remaining обойди заявки через SUMX. CALCULATE внутри обхода ограничит сумму qty текущей заявкой через связь. Вычти выдачу из need и выбери большее из разницы и нуля до суммирования.</p>')+
   help('Без Power Pivot · формулы Excel 2016','<p>На листе «Заявки» в D1 напиши «Выдано», в E1 — «Осталось». В D2 сравни A2 со всеми номерами на листе «Выдачи» и сложи соответствующие количества. В E2 ограничь разницу снизу нулём. Протяни вниз. Сводная по A1:E7 должна показать суммы C и E по назначению. Переименуй поля по образцу.</p>')+
   help('Показать готовые формулы','<p>Меры DAX. Вводи название отдельно. Разделитель аргументов зависит от настройки Excel.</p><pre>'+esc(dax)+'</pre><p>Вариант для обычного Excel, лист «Заявки»</p><pre>'+esc(alt)+'</pre>')+
   '<h2>Сверить результат</h2><p>Сайт проверяет сохранённые числа. Создание связи и выполнение DAX в Excel остаются на самопроверку.</p>'+book.field('answer27')+'<label for="answer27">Или вставь таблицу с заголовками</label><textarea rows="5" id="answer27"></textarea>'
 }
 function sqlForm(){
  return '<p>Таблицы уже в SQLite. Верни три поля в заданном порядке одним SELECT или WITH. Запрос проверяется на двух наборах.</p>'+
   help('Как сохранить заявки без выдачи','<p>Сначала получи одну строку на order_id в issues. Начни соединение с orders и используй LEFT JOIN. Если после соединения пропала заявка без выдач, проверь сторону соединения.</p>')+
   help('Где ограничить разницу','<p>COALESCE заменяет отсутствующую сумму выдач нулём. MAX с двумя аргументами в SQLite сравнивает два числа одной строки. Применяй его внутри SUM до группировки по purpose.</p>')+
   help('Показать готовый запрос','<pre>'+esc(data.query)+'</pre>')+
   '<label for="answer27">Запрос SQL</label><textarea id="answer27" rows="9" spellcheck="false" autocapitalize="off"></textarea>'
 }
 function show(){
  const done=mentor.read().model27
  const head='<section class="paper mini24 recon25 folder26 model27"><a href="#trainer/home">← Практика</a>'
  if(sql()&&!done)return head+'<p>Сначала подготовь отчёт в Excel.</p><a class="btn" href="'+base+'excel">К заявкам</a></section>'
  return head+'<p class="world-eyebrow">ЗАНЯТИЕ '+(sql()?'2 ИЗ 2 · SQL':'1 ИЗ 2 · EXCEL')+' · 20–25 МИН</p><h1>Что ещё нужно выдать?</h1>'+
   '<p>Склад выдаёт материалы частями. Посчитай, сколько запросили и сколько ещё нужно выдать по каждому назначению. Перевыдача по одной заявке не закрывает другую. Все партии учитываются, даже одинаковые. Сохрани группы с нулевым остатком к выдаче.</p>'+
   '<p><b>purpose · requested · remaining</b></p><p>Назначение · заявлено, шт. · осталось выдать, шт.</p>'+
   help('Посмотреть обе таблицы','<p>order_id — номер заявки, need — потребность, qty — одна выдача.</p>'+table('orders · Заявки · Input1',source.Заявки)+table('issues · Выдачи · Input2',source.Выдачи))+
   '<p><b>Промежуточная проверка.</b> В заявках шесть строк. Для R1 выдача превышает потребность, а у R4 нет выдач. Что произойдёт с каждой из них?</p>'+
   (sql()?sqlForm():excelForm())+'<div class="actions"><button class="btn primary" id="check27">Проверить</button>'+(sql()?'<a href="'+base+'excel">К Excel</a>':done?'<a href="'+base+'sql">К SQL</a>':'')+'</div><div role="status" id="miniResult" tabindex="-1"></div><div id="preview27"></div><small>Сохраняется пройденный этап. Перед выходом сохрани свой ответ отдельно.</small></section>'
 }
 function mount(){
  const btn=document.querySelector('#check27')
  if(!btn)return
  const who=mini24State.owner(),hash=location.hash,stage=sql()?2:1,field=document.querySelector('#answer27')
  const out=document.querySelector('#miniResult'),preview=document.querySelector('#preview27')
  const active=()=>btn.isConnected&&who===mini24State.owner()&&location.hash===hash
  const notify=s=>{out.textContent=s;out.focus()}
  function finish(){
   if(!active())return
   try{
    const raw=localStorage.getItem('mentor-1:'+who),v=mentor.normalize(raw===null?undefined:JSON.parse(raw))
    if(v.model27<stage-1)throw Error()
    if(v.model27<stage){v.model27=stage;if(!mentor.write(v))throw Error()}
   }catch{return notify('Результат верен, но отметку сохранить не удалось. Проверь профиль и доступ к хранилищу.')}
   out.innerHTML=stage===1?'Таблица совпала. <a class="btn" href="'+base+'sql">Решить в SQL →</a>':
    '<b>Запрос прошёл обе проверки.</b><p>По сборке R1 закрыта, а по R2 осталось 5 штук. Вычитание общих сумм дало бы 2. В модели фильтр передаётся по связи, в SQL ты задаёшь соединение в запросе.</p><p>Объясни своими словами, что выберешь для отчёта со срезами, а что для выгрузки из базы. Почему?</p>'+help('Сравнить рассуждение','<p>Для меняющихся фильтров в сводной удобна мера DAX. Для подготовки набора строк до загрузки в Excel удобен SQL. В обоих случаях сначала нужен расчёт по заявке.</p>')
   out.focus()
  }
  field.oninput=()=>{out.textContent='';preview.textContent=''}
  if(stage===1){
   document.querySelector('#download27').onclick=download
   btn.onclick=()=>{
    const r=lab23Validator.check(field.value,data.submission)
    if(r.ok)return finish()
    notify(r.problem||r.msg+' '+r.details.slice(0,2).map(d=>d.join(' · ')).join('. ')+' Проверь, что остаток ограничен нулём по каждой заявке.')
   }
   return
  }
  btn.onclick=()=>{
   const value=field.value,query=value.trim().replace(/;$/,'')
   if(!/^(select|with)\b/i.test(query)||query.includes(';'))return notify('Используй один запрос SELECT или WITH.')
   let worker,timer
   function close(issue,result){
    clearTimeout(timer);worker?.terminate();btn.disabled=false
    if(!active())return
    if(field.value!==value)return notify('Запрос изменился. Проверь новую версию.')
    if(result)preview.innerHTML=table('Результат на открытых данных',[result.columns,...result.values])
    if(issue)notify(issue)
    else finish()
   }
   btn.disabled=true;out.textContent='Проверяю…';preview.textContent=''
   try{
    worker=new Worker('query-worker.js?v=59')
    timer=setTimeout(()=>close('Запрос выполняется слишком долго.'),10000)
    worker.onerror=()=>close('Не удалось запустить SQLite. Обнови страницу.')
    worker.onmessage=({data:r})=>close(r.issue,r.result)
    worker.postMessage({model27:true,query})
   }catch{close('Не удалось открыть редактор SQL.')}
  }
 }
 return {entry,route,show,mount}
})()
