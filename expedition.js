const expedition=(()=>{
 const zones=['Долина поставок','Туманный лес','Мост сверки','Торговый порт','Башня отчётов','Лунный архив','Подземная сеть','Цитадель']
 const foes=['Смотритель ворот','Хранитель дублей','Похититель строк','Мираж процентов','Призрак отчёта','Страж модели','Повелитель связей','Дракон расхождений']
 const titles=['Следопыт долины','Ловец дублей','Хранитель ключей','Навигатор','Мастер отчётов','Знаток мер','Укротитель связей','Защитник цитадели']
 const tests=[
 [['После добавления таблиц по 6 строк сколько записей?','12','Сложи количество строк обеих таблиц.'],['У товара 12 и 8 в сборке, 3 в резерве. Сколько в сборке?','20','Отбери только сборку.'],['В сводной сборка 20, резерв 3. Сколько всего?','23','Сложи обе группы.']],
 [['После очистки и перевода в верхний регистр что будет из « p-105 »?','P-105','Используй латинскую P и убери внешние пробелы.'],['Т1 на 4 шт. повторена дважды, Т2 на 4 шт. один раз. Сколько уникальных операций?','2','Одна Т1 и одна Т2.'],['Сколько единиц останется у этих операций?','8','У двух разных операций одинаковое количество.']],
 [['В А 5 ключей, в Б 6, общих 4. Сколько ключей в объединении?','7','5 + 6 − 4.'],['Сколько ключей есть только в Б?','2','Вычти пересечение из Б.'],['А = 10, Б = 17. Вычисли А − Б.','-7','Знак показывает направление отклонения.']],
 [['Из 80 штук в сборке 20. Введи долю в процентах без знака %.','25','Раздели часть на целое и умножь на 100.'],['Вчера было 80, сегодня 100. Каков прирост в штуках?','20','Вычти вчерашнее количество.'],['Каков прирост в процентах к вчерашнему дню?','25','База сравнения — 80.']],
 [['Остаток 60, резерв 15. Сколько доступно?','45','Резерв нельзя отгружать.'],['В источнике 100 строк, добавили 7 без удаления. Сколько строк должно попасть в обновлённый отчёт до группировки?','107','Проверь границы источника.'],['Вместо суммы 45 сводная показывает 3 по трём строкам. Какую операцию нужно выбрать?','Сумма','Проверь числовой тип и настройки поля значений.']],
 [['Сколько разных кодов в списке A, A, B?','2','DISTINCTCOUNT считает разные значения.'],['Сборка 30, ремонт 12. Сколько вернёт сумма при фильтре «Ремонт»?','12','Оставь только отфильтрованные записи.'],['Сколько вернёт та же сумма без фильтра?','42','Сложи два назначения.']],
 [['Сколько строк вернёт UNION ALL для двух наборов по 5 записей?','10','Повторы сохраняются.'],['Для одного ключа слева 2 строки, справа 3. Сколько строк даст INNER JOIN?','6','Каждой левой соответствует каждая правая.'],['Сколько строк останется, если до соединения сгруппировать каждую сторону по этому ключу?','1','Одна пара итогов.']],
 [['План 100, факт 94. Чему равно отклонение факт − план?','-6','Отрицательное значение означает недостачу.'],['У двух других позиций отклонения +8 и −2. Общий баланс всех трёх?','0','Излишки могут скрыть нехватку.'],['Сколько позиций с расхождениями нужно показать руководителю?','3','Покажи все ненулевые отклонения даже при нулевом балансе.']]
 ]
 const cleared=(i,list)=>list.filter(a=>a.ch===i).every(a=>a.done)
 function duel(i){
  if(!cleared(i,campaign.state().list))return
  const d=desk.dialog(foes[i],'<div class="studio fight"></div>'),area=d.querySelector('.fight')
  let n=0
  function ask(){
   const [q,a,tip]=tests[i][n]
   area.innerHTML=`<div class="battleFace">${monster(i%2)}<div><b>Этап ${n+1} из 3</b><p>До победы · ${3-n}</p><progress value="${3-n}" max="3"></progress></div></div><form><label>${q}<input required autocomplete="off"></label><button class="btn primary">Ответить</button></form><p role="status"></p>`
   const f=area.querySelector('form');f.querySelector('input').focus()
   f.onsubmit=e=>{
    e.preventDefault()
    if(f.querySelector('input').value.trim().toLowerCase().replace('−','-')!==a.toLowerCase()){area.querySelector('p[role]').textContent=tip;return}
    if(++n<3){ask();return}
    const v=mentor.read();v.bosses|=1<<i;v.badge=i+1
    if(!mentor.write(v))return
    area.innerHTML='<h3>Победа!</h3><p>Теперь у героя титул «'+titles[i]+'».</p><a class="btn primary" href="#hero/0">К герою</a>'
    area.querySelector('a').onclick=()=>d.close()
    refreshHero()
   }
  }
  d.onclose=()=>{d.remove();if(page===0)render()}
  ask()
 }
 function equip(i){
  const v=mentor.read();if(i&&!(v.bosses&(1<<(i-1))))return
  v.badge=i;mentor.write(v);refreshHero();main.innerHTML=profile()
 }
 function wardrobe(){
  const v=mentor.read()
  return `<section class="paper insights"><h2>Титулы за испытания</h2><div class="studioBar">${['Без титула',...titles].map((t,i)=>'<button class="btn '+(v.badge===i?'primary':'')+'" '+(i&&!(v.bosses&(1<<(i-1)))?'disabled':'')+' onclick="expedition.equip('+i+')">'+t+'</button>').join('')}</div></section>`
 }
 function badge(){const n=mentor.read().badge;return n?'<small class="badgeName">★ '+titles[n-1]+'</small>':''}
 function panel(){
  const {list,next}=campaign.state(),v=mentor.read(),day=mentor.today()
  const weekStart=day-(day+3)%7
  const days=v.goalDays.filter(([d,score])=>d>=weekStart&&d<=day&&score>0).length
  const done=v.drills.some(a=>a[3]===day&&a[1]===0)
  return `<section class="paper zone expedition"><div class="flex"><h2>Карта испытаний</h2><small>Победы · ${titles.filter((_,i)=>v.bosses&1<<i).length} / 8</small></div>
  <div class="zones">${zones.map((name,i)=>{
   const open=cleared(i,list),won=v.bosses&1<<i
   return `<button class="${next?.ch===i?'here':''}" ${open?'onclick="expedition.duel('+i+')"':'disabled'}><b>${won?'★':i+1}</b><span>${name}<small>${open?(won?'Повторить бой':foes[i]):'После главы '+(i+1)}</small></span></button>`
  }).join('')}</div><p>Заверши главу, ответь на три вопроса её босса и получи титул. Ошибки не отнимают опыт.</p>
  <div class="daily"><a href="#trainer/repeat">${done?'✓':'○'} Сегодня · решить мини-задачу →</a><span>Неделя · ${days} из 3 дней с приростом цели ${days>=3?'✓':''}</span></div></section>`
 }
 function analytics(){
  const v=mentor.read(),h=v.history,rows=mentor.courses(),d=mentor.today()
  const latest=h[0],same=latest?h.filter(x=>x.kind===latest.kind&&x.level===latest.level&&x.mode===latest.mode&&x.seconds):[]
  const speed=same.length>1?Math.round(100*(1-same[0].seconds/same.at(-1).seconds)):null
  const verified=rows.filter(r=>r.transfer),ind=verified.filter(r=>r.independent)
  return `<section class="paper zone trends"><h2>Как меняется результат</h2>
  <div class="historyBars">${Array.from({length:7},(_,j)=>{
   const date=d-6+j,x=v.goalDays.find(a=>a[0]===date)?.[1]||0,max=Math.max(1,...v.goalDays.map(a=>a[1]))
   return '<div><small>'+String(x).replace('.',',')+'</small><i style="height:'+Math.max(3,x/max*60)+'px"></i><small>'+new Date(date*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'2-digit',month:'2-digit'})+'</small></div>'
  }).join('')}</div><small>Прирост цели за 7 дней, п. п.</small>
  <p>Без подсказки · ${verified.length?ind.length+' из '+verified.length+' новых задач':'пока нет сданных задач'}</p><p>Точность первой сдачи в тренажёре · ${h.length?Math.round(h.reduce((n,r)=>n+r.first,0)/h.length)+'% по '+h.length+' работам':'пока нет работ'}</p>
  <p>${speed===null?'Для сравнения скорости пройди два однотипных варианта одного уровня с таймером.':'Последняя работа заняла '+mentor.clock(same[0].seconds)+', первая такого же типа и уровня — '+mentor.clock(same.at(-1).seconds)+'. Изменение времени '+(-speed)+'%.'}</p>
  <a href="#trainer/skills">Разбор навыков →</a></section>`
 }
 return {duel,panel,equip,wardrobe,badge,analytics}
})()
