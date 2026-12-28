const academy=(()=>{
 const title=i=>[...pqLessons,...xlLessons][i][0]
 const pages=['Подробно','Только ориентиры','Самостоятельно']
 const key=()=>id+(excel?6:0)
 const url=i=>'#'+(i>=6?'excel/':'')+'lesson/'+(i%6)
 function rank(i,r=mentor.courses()[i],v=mentor.read()){
  const a=v.drills[i]
  return r.transfer&&r.independent&&r.verified&&a[0]>=2&&a[1]===0&&v.cards[i][0]>=2?5:r.transfer&&r.independent&&r.verified?4:r.transfer&&r.verified?3:r.verified?2:r.done||r.steps.some(Boolean)||a[0]?1:0
 }
 const levels=['Не изучено','Знакомство','Таблица проверена','Новая задача с помощью','Самостоятельная работа','Закреплено повторением']
 function controls(){
  const v=mentor.read(),i=key(),[wins,miss]=v.drills[i],r=rank(i),opt=miss||assessment.priority(i)===2?0:r>=4?2:wins||r>=2?1:0
  return `<div class="studioBar"><label>Помощь <select id="guideMode" onchange="academy.mode(+this.value)">${pages.map((t,n)=>'<option value="'+n+'" '+(n===opt?'selected':'')+'>'+t+'</option>').join('')}</select></label><button onclick="academy.drill(${i})">Проверить себя · 3 мин</button></div><div class="studioTip">${miss?'Последняя мини-задача вызвала трудности. Оставил все подсказки.':opt?'Рекомендация по прошлым результатам. Можно вернуть полную инструкцию.':'Уже знаешь тему? Попробуй короткую задачу и перейди к проверке своей книги.'}</div>`
 }
 function mode(n){
  const area=document.querySelector('.guided');if(!area)return
  area.dataset.help=n
  area.querySelectorAll('.instruction').forEach((el,j)=>{
   if(!el.querySelector('.briefStep'))el.querySelector('.stepBody').insertAdjacentHTML('afterbegin','<div class="briefStep">'+guide.escape(guide.route(key(),j))+'</div>')
  })
 }
 function challenge(i){
  const a=3+Math.floor(Math.random()*9),b=13+Math.floor(Math.random()*12)
  return [
   ['В А '+a+' строк, в Б '+b+'. Заголовки совпадают. Сколько строк после добавления без удаления дублей?',a+b,'При добавлении строки идут друг под другом. Складывай оба количества.'],
   ['Убери внешние пробелы, приведи латинские буквы к верхнему регистру. Какой код получится из «  pd-'+b+'  »?','PD-'+b,'Сначала Text.Trim, затем Text.Upper. Внутренний дефис сохраняется.'],
   ['Т01 — '+a+' шт., точная копия Т01 — '+a+' шт., Т02 — '+a+' шт. Сколько единиц оставить?',a*2,'Оставь две разные операции. Одинаковое количество не делает их дублями.'],
   ['P-101 · сборка '+a+', резерв 5, сборка '+b+'. Сколько в группе P-101 / сборка?',a+b,'В ключ входят и ПДМ, и назначение. Резерв в другую группу.'],
   ['В А '+a+' уникальных ключей, в Б '+b+'. Совпадают 2. Сколько строк после полного внешнего соединения?',a+b-2,'Общие ключи считаются один раз. Сложи оба числа и вычти 2.'],
   ['Сборка по базам А и Б — '+a+' и '+b+'. Ещё 5 в резерве. Какая сумма в строке «Сборка»?',a+b,'На пересечении строки и столбца суммируются только записи этой группы.'],
   ['P-1 / ремонт — '+a+' и '+b+', P-2 / ремонт — 4. Сколько вернёт СУММЕСЛИМН для P-1 и ремонта?',a+b,'Оба критерия обязательны. Сложи только первые две строки.'],
   ['В B2:B4 коды P-2, P-'+b+', P-9. Что вернёт ПОИСКПОЗ("P-'+b+'";B2:B4;0)?',2,'Номер позиции отсчитывается от первой ячейки диапазона.'],
   ['Запись «0 '+b+'» очистили от пробелов и применили ЗНАЧЕН. Введи итоговое число.',b,'После перевода в число ведущий ноль исчезнет.'],
   ['A2:A5 содержит Т1, Т2, Т1, Т1. Сколько вернёт СЧЁТЕСЛИ($A$2:A5;A5)?',3,'Зафиксировано начало диапазона. Подсчитай все Т1 с первой строки данных.'],
   ['Минимум '+b+', остаток '+a+', резерв 2. Сколько заказать до минимума?',b-a+2,'Сначала вычти резерв из остатка. Затем вычти доступное из минимума.'],
   ['Склад А — '+a+' шт., Б — '+b+' шт. Какое отклонение по формуле А − Б?',a-b,'Соблюдай порядок вычитания. Результат отрицательный.']
  ][i]
 }
 function drill(i){
  const [q,answer,why]=challenge(i)
  const d=desk.dialog(title(i),`<form class="studio"><p>${q}</p><label>Твой ответ<input required autocomplete="off"></label><button class="btn primary">Проверить</button></form><div role="status"></div>`)
  const f=d.querySelector('form'),out=d.querySelector('[role=status]')
  f.onsubmit=e=>{
   e.preventDefault()
   const raw=f.querySelector('input').value.trim().replace('−','-'),ok=raw===String(answer)
   const v=mentor.read(),r=v.drills[i]
   if(ok){r[0]++;r[1]=0}else{r[1]++;r[2]++}
   r[3]=mentor.today();mentor.write(v)
   f.querySelector('button').disabled=true;f.querySelector('input').disabled=true
   out.innerHTML='<p class="'+(ok?'check':'warn')+'">'+(ok?'Верно. ':'Ответ — '+answer+'. ')+why+'</p><p>Мини-задача влияет на выбор подсказок. Прогресс урока подтверждается рабочей таблицей.</p><div class="actions"><button class="btn primary">'+(ok&&page===4&&rank(i)>=4?'Попробовать без инструкции':ok&&page===4?'К ориентиру урока':'К шагам урока')+'</button><button class="btn">Ещё пример</button></div>'
   out.querySelector('button').onclick=()=>{d.close();if(page===4&&key()===i){const recommended=ok?(rank(i)>=4?2:1):0;document.querySelector('#guideMode').value=recommended;mode(recommended)}else location.hash=url(i)}
   out.querySelector('button:last-child').onclick=()=>{d.close();drill(i)}
  }
 }
 function overview(){
  const v=mentor.read(),rows=mentor.courses()
  const order=rows.map((r,i)=>i).sort((a,b)=>campaign.position(url(a))-campaign.position(url(b)))
  const open=order.filter(i=>i===order[0]||rows[i].started||rows[i].verified||v.drills[i][0]||v.drills[i][2]||campaign.state().next?.base===url(i))
  const due=open.filter(i=>assessment.priority(i)===2||v.drills[i][1]||v.cards[i][1]&&v.cards[i][1]<=mentor.today()).sort((a,b)=>assessment.priority(b)-assessment.priority(a))
  const i=due[0]??open.find(i=>rank(i,rows[i],v)<4)??open[0]
  return `<section class="paper zone studio"><small>Быстрое повторение · 3 минуты</small><h2>${title(i)}</h2><p>${due.length?'Тем для повторения — '+due.length+'. Начни с непонятого приёма.':'Короткий пример без Excel. Ответь, затем сверь объяснение.'}</p><button class="btn primary" onclick="academy.drill(${i})">Решить пример</button>
  <details><summary>Навыки и ошибки · ${open.length} тем в работе</summary><p>Уровень 4 требует самостоятельной сдачи без подсказки. Для уровня 5 нужны ещё две верные мини-задачи, последняя без ошибки, и повторение в разные дни.</p>
  ${open.map(i=>{const r=rows[i],n=rank(i,r,v);return '<button class="skillLine" onclick="academy.drill('+i+')"><span>'+title(i)+'<small>'+levels[n]+' · ошибок в таблицах '+(r.errors+r.misses)+' · в мини-задачах '+v.drills[i][2]+'</small></span><progress max="5" value="'+n+'"></progress><b>'+n+'/5</b></button>'}).join('')}</details></section>`
 }
 return {overview,controls,mode,drill,rank}
})()
