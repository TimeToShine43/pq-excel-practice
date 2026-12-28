const goal=(()=>{
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('ru-RU',{maximumFractionDigits:2})
 const round=n=>Math.round(n*100)/100
 const pct=n=>fmt(n)+'%'
 const skills=['Собрать остатки из двух баз','Привести ПДМ и назначения к единому виду','Отличить дубли от разных операций','Сложить остатки по ПДМ и назначению','Сохранить позиции без пары при сверке','Развернуть базы в столбцы и сверить итог','Посчитать остатки по двум условиям','Найти название по коду','Очистить коды и преобразовать числа','Исключить повторные операции','Рассчитать дефицит с учётом резерва','Сравнить остатки двух складов формулами']
 const units=['Power Query','Excel 2016','Сводные таблицы','Power Pivot и DAX','SQL','Итоговый проект']
 const weights=[36,18,16,5,10,15]
 const dax=['Первая мера','Уникальные ПДМ','Свободный остаток','Контекст фильтра','Доля в общем итоге']
 function model(){
  const rows=mentor.courses(),pv=pivots.read(),labs=lab.read(),project=capstone.read()
  const groups=units.map((name,i)=>({name,weight:weights[i],earned:0,actions:[]}))
  const evidence=[],partial=[]
  function part(g,title,path,action,value,done){
   const b=groups[g]
   if(done)b.earned+=value
   else b.actions.push({title,path,action,value,group:b.name})
  }
  rows.forEach((v,i)=>{
   const g=+(i>=6),n=i%6,max=weights[g]/6,title=skills[i],url='#'+(g?'excel/':'')
   const item=(r,action,amount,ok)=>part(g,title,url+r+'/'+n,action,max*amount,ok)
   v.steps.forEach((checked,j)=>item('lesson','Отметить шаг '+(j+1)+' из '+v.steps.length,.2/v.steps.length,checked||v.done||v.verified))
   item('practice','Проверить таблицу урока',.3,v.verified)
   item('solo','Решить новую задачу',.4,v.transfer)
   item('review','Ответить на вопрос',.1,v.quiz)
   if(!v.transfer&&!v.verified&&(v.done||v.steps.some(Boolean)))partial.push([title,v.done?'Урок отмечен · нужна проверка':'Пройдено шагов — '+v.steps.filter(Boolean).length+' из '+v.steps.length,url+(v.done||v.steps.every(Boolean)?'practice':'lesson')+'/'+n])
   if(v.transfer||v.verified)evidence.push([title,v.transfer?(v.independent?'Новая задача без подсказки':'Новая задача с подсказкой'):'Таблица совпала с образцом',url+(v.transfer?'review':'solo')+'/'+n])
  })
  pv.forEach(({steps},i)=>{
   const t=pivotCases[i][1],path='#pivot/'+(i+1)
   for(let j=1;j<=2;j++)part(2,t,path,'Пройти проверку '+j+' из 2',weights[2]/pv.length/2,steps>=j)
   if(steps===2)evidence.push([t,'Обе проверки пройдены',path])
  })
  labs.forEach(({passed},i)=>{
   const g=i<5?3:4,t=i<5?dax[i]:sqlCases[i-5][0],path='#lab/'+(i+1)
   part(g,t,path,i<5?'Проверить результат меры':'Проверить SQL-запрос',weights[g]/(i<5?5:labs.length-5),passed)
   if(passed)evidence.push([t,units[g]+' · проверено',path])
  })
  project.forEach((ok,i)=>{
   const t=capstone.stages[i][0],path='#project/'+(i+1)
   part(5,t,path,'Завершить этап '+(i+1),weights[5]/project.length,ok)
   if(ok)evidence.push([t,'Этап проекта пройден',path])
  })
  groups.forEach(g=>g.earned=round(g.earned))
  const total=round(groups.reduce((a,b)=>a+b.earned,0))
  const next=groups.flatMap(g=>g.actions).sort((a,b)=>campaign.position(a.path)-campaign.position(b.path))[0]
  return {groups,total,next,evidence,partial,solo:rows.filter(r=>r.transfer&&r.independent).length}
 }
 // Record changes only inside a graded or marked action. Loading, syncing and importing are neutral.
 function before(){return model().total}
 function record(old){
  const total=model().total,diff=round(total-old)
  if(!diff)return
  campaign.changed(diff)
  const v=mentor.read(),d=mentor.today()
  v.goalDays=v.goalDays.filter(([day])=>day>d-7&&day<=d)
  const entry=v.goalDays.find(([day])=>day===d)
  if(entry)entry[1]=round(entry[1]+diff)
  else v.goalDays.push([d,diff])
  mentor.write(v)
  const link=document.querySelector('#goalLive')
  if(link)link.textContent='Цель · '+pct(total)+'  '+change(diff)
 }
 function change(n){return (n>0?'+':'')+fmt(n)+' п. п.'}
 function daily(){
  const d=mentor.today(),days=mentor.read().goalDays
  const delta=n=>round(days.reduce((a,[day,v])=>a+(day>d-n&&day<=d?v:0),0))
  return [delta(1),delta(7)]
 }
 function small(){
  const n=before(),day=daily()[0]
  return `<a class="goalMini" href="${linkTo(2)}">Цель · ${pct(n)} ${day?'<span>сегодня '+change(day)+'</span>':''}<i><b style="width:${n}%"></b></i></a>`
 }
 function panel(){
  const {groups,total,next,evidence,partial,solo}=model(),[today,week]=daily()

  const shown=evidence.length?evidence:partial
  return `<div class="goalTop"><h1>Мой прогресс</h1><button onclick="document.getElementById('goalDetails').scrollIntoView()">Статистика и копия ↓</button></div>
  <section class="paper goalHero"><div class="goalDial" style="--amount:${total}%"><div><b>${pct(total)}</b><span>от цели</span></div></div>
  <div class="goalAim"><small>Моя цель · анализ запасов</small><h2>Самостоятельно сверять остатки и готовить отчёт</h2>
  <p>От выгрузок из разных баз до отчёта, где видны дубли, пропуски и расхождения по ПДМ.</p>
  <div class="goalDeltas"><span>Сегодня <b>${change(today)}</b></span><span>За 7 дней <b>${change(week)}</b></span></div></div>
  <div class="goalNext">${next?`<small>Следующий шаг · ${next.group}</small><h3>${next.title}</h3><p>${next.action} · <b>+${fmt(next.value)} п. п.</b></p><a class="btn primary" href="${next.path}">Продолжить до ${pct(total+next.value)} →</a>`:'<small>Все этапы пройдены</small><h3>Цель программы достигнута</h3><a class="btn primary" href="'+advanced.nextPath()+'">Продолжение маршрута →</a>'}</div></section>
  <div class="goalCols"><section class="paper goalList"><h2>Из чего складывается цель</h2>
  ${groups.map((g,i)=>`<div class="contrib"><span>${g.name}</span><b>${fmt(g.earned)} <small>из ${g.weight}</small></b><i><b style="width:${100*g.earned/g.weight}%"></b></i></div>`).join('')}</section>
  <section class="paper goalProof"><h2>${!evidence.length&&partial.length?'В процессе':'Что уже получается'}</h2><p>Новых задач без подсказок · <b>${solo} из 12</b></p>
  ${shown.length?`<div class="earnedSkills">${shown.map(([t,label,path])=>`<a href="${path}">${icon(evidence.length?13:10)}<span>${t}<small>${label}</small></span></a>`).join('')}</div>`:'<p>Здесь появятся навыки, когда проверка подтвердит результат. Каждый отмеченный шаг приближает тебя к цели.</p>'}
  <details><summary>Как считается процент</summary><p>100% — все задания основного маршрута. Продвинутый этап учитывается отдельно. По этой шкале нельзя определить квалификацию или готовность к работе аналитиком.</p>
  <p>Каждая тема Power Query даёт до 6 пунктов, Excel — до 3. Из них 20% дают шаги урока, 30% — верная таблица, 40% — новая задача и 10% — повторение. Ручное завершение заменяет отметки шагов. Подсказки отмечаются отдельно. Дополнительные варианты тренажёра помогают закрепить навык и не добавляют пунктов.</p>
  <p>У сводных учитывается каждая из двух проверок. В остальных разделах вес делится поровну между заданиями. Время, опыт героя и повторные решения процент не увеличивают.</p>
  <p>П. п. — процентные пункты. Изменения за сегодня и семь дней считаются с момента обновления. Старые отметки входят в общий итог. Снятая отметка может уменьшить процент.</p></details>
  <a class="goalMore" href="#trainer/skills">Открыть карту навыков →</a></section></div>`
 }
 return {model,panel,small,before,record,daily}
})()
