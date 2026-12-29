// The event follows the existing review queue. Only the headline varies.
const team32=(()=>{
 const events={
  'composite-key':['Заявка без назначения','Две партии в одной строке'],
  'operation-copy':['Потерянная партия','Проверка повторной выгрузки'],
  'outer-join':['Расхождение на складе','Пустая ячейка в отчёте'],
  sumifs:['Проверка формулы','Смена условий отчёта']
 }
 const skipped=new Set(),headlines=new Map()
 function event(repeat){
  const c=mini24.candidates().find(x=>x.priority===0)
  if(!c||repeat&&repeat.due<=c.due)return ''
  const key=JSON.stringify([mini24State.owner(),mentor.today()])
  if(skipped.has(key))return ''
  try{if(sessionStorage.getItem('event32:'+owner())===String(mentor.today()))return ''}catch{}
  const labels=events[c.item.family]
  if(!headlines.has(key))headlines.set(key,Math.floor(Math.random()*2))
  const title=labels[headlines.get(key)]
  return `<aside class="today-repeat event32"><small>СОБЫТИЕ · ${c.item.minutes} МИН</small><strong>${title}</strong>
  <p>Пора повторить «${guide.escape(c.item.title)}».</p>
  <a href="#trainer/mini24/${c.item.id}">Взять задание →</a>
  <button type="button" class="btn" onclick="team32.skip(this)">Пропустить</button></aside>`
 }
 function skip(btn){
  skipped.add(JSON.stringify([mini24State.owner(),mentor.today()]))
  try{sessionStorage.setItem('event32:'+owner(),String(mentor.today()))}catch{}
  btn.closest('.event32').remove()
  document.querySelector('.world-today .primary')?.focus({preventScroll:true})
 }
 // The three tasks in each role use one small operation log, never a user's files.
 const roles=[
  ['Проверка ключей','Сначала найдём пару.','У каждой позиции теперь свой адрес.','Компас'],
  ['Поиск дублей','Сверим номера поставок.','Две похожие партии остались на месте.','Лупа'],
  ['Контроль суммы','Пересчитаем вручную.','Общий итог сошёлся с исходником.','Счёты'],
  ['Поиск пропусков','Посмотрим обе стороны.','Нашлась позиция, которой не было в одной базе.','Маяк'],
  ['Разбор расхождений','Проверим, откуда взялся знак.','Теперь понятно, какую позицию нужно проверить.','Диаграмма']
 ]
 const awards=['✥','◎','▦','◈','▥']
 const titles=['Знакомство','Напарники','Напарники','Команда']
 function normalize(v={done:[0,0,0,0,0],quiet:false,pin:-1}){
  if(!v||!Array.isArray(v.done)||v.done.length!==5||!v.done.every(x=>Number.isInteger(x)&&x>=0&&x<=3)||
    typeof v.quiet!=='boolean'||!Number.isInteger(v.pin)||v.pin< -1||v.pin>=5||v.pin>=0&&v.done[v.pin]!==3)throw Error('team32')
  return {done:v.done.slice(),quiet:v.quiet,pin:v.pin}
 }
 const logs=[
  [['ПДМ','Цель','Шт.'],['K-7','Ремонт',4],['K-7','Резерв',3],['K-8','Ремонт',6],['K-7','Ремонт',5]],
  [['Склад','Операция','Шт.'],['А','T1',6],['А','T1',6],['А','T2',6],['Б','T1',4]],
  [['ПДМ','Склад','Шт.'],['V-2','А',5],['V-2','Б',7],['V-3','А',0],['V-4','Б',6]],
  [['ПДМ','ERP','Омега'],['D-1',0,8],['D-2','—',0],['D-3',2,'—'],['D-4','—',7]],
  [['ПДМ','ERP','Омега'],['P-1',8,3],['P-2',4,9],['P-3',6,6],['P-4',0,2]]
 ]
 const questions=[
  [['Сколько штук K-7 для ремонта?',9,'Проверь код и цель в одной строке.','Две партии на ремонт дают 4 + 5.'],
   ['Сколько разных пар «ПДМ и цель»?',3,'Совпасть должны оба поля.','У K-7 две цели, у K-8 одна.'],
   ['Сколько лишних штук попадёт в ремонт K-7, если отбирать только по коду?',3,'Найди чужое назначение у K-7.','Это три штуки резерва.']],
  [['Номер уникален внутри склада. Сколько строк нужно убрать как копии?',1,'Сравни и склад, и номер.','Повторяется только T1 склада А.'],
   ['Сколько штук на складе А после удаления копий?',12,'У двух шестёрок могут быть разные номера.','T1 и T2 дают по шесть.'],
   ['Сколько штук останется на двух складах вместе без копий?',16,'Номер T1 на другом складе независим.','К 12 на А добавляются 4 на Б.']],
  [['Сколько операций, включая нулевую?',4,'Одна строка соответствует одной операции.','Строка V-3 тоже считается.'],
   ['Сколько штук V-2 на двух складах?',12,'Сложи количества только нужного ПДМ.','5 + 7 дают 12.'],
   ['Какой общий итог в штуках?',18,'Проверь, что в значениях стоит сумма.','5 + 7 + 0 + 6 дают 18.']],
  [['Прочерк означает отсутствие записи. Сколько кодов есть только в Омеге?',2,'Ищи прочерк в ERP. Ноль считается записью.','Это D-2 и D-4.'],
   ['Сколько кодов есть в обеих базах?',1,'Проверь, где нет ни одного прочерка.','У D-1 есть запись в ERP с нулём.'],
   ['Сколько кодов потеряется при внутреннем соединении?',3,'Посчитай строки с прочерком хотя бы с одной стороны.','D-2, D-3 и D-4 односторонние.']],
  [['Разница ERP минус Омега по P-2?',-5,'Из левого значения вычти правое.','4 − 9 = −5.'],
   ['Сколько пар имеют ненулевую разницу?',3,'Проверяй каждую строку отдельно.','Совпадает только P-3.'],
   ['Какова общая разница ERP минус Омега?',-2,'Проверь, какие разницы взаимно погашаются.','+5 и −5 дают ноль. Остаётся −2 по P-4. Причину нужно проверить по документам.']]
 ]
 const scenes=[
  'На доске рядом с кодом появляется вторая колонка. «Теперь резерв не затеряется в ремонте».',
  'На двух коробках стоят разные номера. «Обе отправляем на склад. Копию уберём из журнала».',
  'На мониторе загорается итог. «Давай рядом выведем число операций, чтобы их больше не путать».',
  'На карте загорается пустой узел. «Здесь нет записи. Оставим прочерк до сверки».',
  'В журнале появляется заметка. «Сначала выясним, где разница, потом запросим документы».'
 ]
 const owner=()=>user||'guest'
 let shown
 function pin(t){
  return t.pin<0?'':`<span class="pin32">${awards[t.pin]} ${roles[t.pin][3]}</span>`
 }
 function panel(companions,quiz){
  const v=mentor.read(),t=v.team32,i=v.world.companion
  if(i<0||companions[i][3]>quiz)return ''
  shown={owner:owner(),i,companions}
  const n=t.done[i],role=roles[i],q=questions[i][n]
  const table=logs[i].map((r,j)=>'<tr>'+r.map(x=>j?'<td>'+x+'</td>':'<th scope="col">'+x+'</th>').join('')+'</tr>').join('')
  return `<section class="team32" tabindex="-1" data-role="${i}" data-index="${n}">
   <small>ЛИЧНОЕ ПОРУЧЕНИЕ · ${titles[n]} · ${n}/3</small>
   <h3>${guide.escape(companions[i][0])} · ${role[0]}</h3>
   <button class="btn mute32" type="button" aria-pressed="${t.quiet}" onclick="team32.act(this,'mute')">${t.quiet?'Включить реплики':'Скрыть реплики'}</button>
   <p class="speech32" ${t.quiet?'hidden':''}>${role[1]}</p>
   ${n?'<details class="speech32" '+(t.quiet?'hidden':'')+'><summary>После смены · открытая сцена</summary><p>'+scenes[i]+'</p></details>':''}
   ${q?`<table>${table}</table><form onsubmit="event.preventDefault();team32.act(this,'answer')">
   <label>${q[0]}<input name="answer" required autocomplete="off" placeholder="Ответ числом" maxlength="24"></label>
   <button type="submit" class="btn primary">Проверить</button>
   </form><small>Без XP и штрафов · за три поручения откроется значок «${role[3]}».</small>`:
   `<p>Три поручения выполнены. Открыт значок ${awards[i]} «${role[3]}».</p>
   <button class="btn equip32" onclick="team32.act(this,'equip')">${t.pin===i?'Снять значок':'Надеть значок'}</button>`}
   <div role="status"></div></section>`
 }
 function act(el,kind){
  const box=el.closest('.team32')
  if(!box?.isConnected||!shown||shown.owner!==owner())return
  const i=shown.i,n=Number(box.dataset.index),out=box.querySelector('[role=status]')
  const v=mentor.read(),t=v.team32
  if(i!==v.world.companion||i!==Number(box.dataset.role)||n!==t.done[i]||shown.companions[i][3]>totals().quiz)return
  if(kind==='answer'&&n<3){
   const value=el.elements.answer.value.trim().replace('−','-')
   const q=questions[i][n]
   if(!/^[+-]?\d+([.,]0+)?$/.test(value)){out.textContent='Введи целое число, при необходимости со знаком минус.';return}
   if(Number(value.replace(',','.'))!==q[1]){out.textContent=q[2];return}
   t.done[i]++
  }else if(kind==='mute')t.quiet=!t.quiet
  else if(kind==='equip'&&n===3)t.pin=t.pin===i?-1:i
  else return
  if(!mentor.write(v)){out.textContent='Не удалось сохранить. Ответ остался в форме.';return}
  if(kind==='mute'){
   box.querySelectorAll('.speech32').forEach(x=>x.hidden=t.quiet)
   el.textContent=t.quiet?'Включить реплики':'Скрыть реплики'
   el.setAttribute('aria-pressed',String(t.quiet))
   return
  }
  if(kind==='equip'){world.refreshCollection();document.querySelector('.equip32')?.focus();return}
  const text='Верно. '+questions[i][n][3]+(t.quiet?'':n===2?' '+roles[i][2]:'')
  box.outerHTML=panel(shown.companions,totals().quiz)
  const fresh=document.querySelector('.team32')
  fresh.querySelector('[role=status]').textContent=text
  fresh.focus()
 }
 function jump(){
  const target=document.querySelector('.team32')||document.getElementById('teamHead32')
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
 }
 return {event,skip,normalize,panel,act,pin,jump}
})()
