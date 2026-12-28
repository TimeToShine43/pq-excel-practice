const mentor=(()=>{
 const key=()=> 'mentor-1:'+(user||'guest')
 const today=()=>{const t=new Date();return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)}
 const dayText=d=>new Date(d*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'})
 const empty=()=>({unlocked:0,cards:Array.from({length:12},()=>[0,0,0]),active:null,history:[],decor:0})
 function valid(ok){if(!ok)throw Error('progress')}
 const int=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max
 function normalize(v=empty()){
  valid(v&&Array.isArray(v.cards)&&v.cards.length===12&&v.cards.every(a=>Array.isArray(a)&&a.length===3&&int(a[0],5)&&int(a[1],1e6)&&int(a[2]))&&int(v.decor,3))
  valid(Array.isArray(v.history)&&v.history.length<=100)
  function job(a,final){
   valid(a&&int(a.seed,4294967295)&&int(a.level,4)&&int(a.misses)&&int(a.seconds)&&int(a.mode,2)&&int(a.hint,1)&&int(a.date,1e6))
   if(final)valid(int(a.first,100))
   valid(a.kind===undefined||int(a.kind,11))
   return {kind:a.kind||0,seed:a.seed,level:a.level,misses:a.misses,seconds:a.seconds,mode:a.mode,hint:a.hint,date:a.date,first:int(a.first,100)?a.first:null}
  }
  const goalDays=v.goalDays??[]
  valid(Array.isArray(goalDays)&&goalDays.length<=7&&goalDays.every(x=>Array.isArray(x)&&x.length===2&&int(x[0],1e6)&&Number.isFinite(x[1])&&Math.abs(x[1])<=100))
  valid(int(v.unlocked??0,7));valid(int(v.sky??0,8))
  const drills=v.drills??Array.from({length:12},()=>[0,0,0,0])
  valid(Array.isArray(drills)&&drills.length===12&&drills.every(row=>Array.isArray(row)&&row.length===4&&row.every(n=>int(n))))
  const bosses=v.bosses??0,badge=v.badge??0
  valid(int(bosses,255)&&int(badge,8)&&(!badge||bosses&1<<(badge-1)))
  valid(int(v.finalStep??0,5))
  valid(int(v.extension??0,63))
  const assess=v.assess??Array.from({length:24},()=>({attempts:0,first:null,latest:null,day:0,errors:[0,0,0,0,0],open:[],method:false}))
  valid(Array.isArray(assess)&&assess.length===24&&assess.every(r=>r&&int(r.attempts)&&[r.first,r.latest].every(x=>x===null||int(x,100))&&int(r.day,1e6)&&Array.isArray(r.errors)&&r.errors.length===5&&r.errors.every(x=>int(x))&&Array.isArray(r.open)&&r.open.length<=5&&r.open.every(x=>int(x,4))&&typeof r.method==='boolean'))
  const advanced=v.advanced??Array.from({length:44},()=>[0,0,0,-1,0]),aura=v.aura??0
  valid(Array.isArray(advanced)&&advanced.length===44&&advanced.every(r=>Array.isArray(r)&&r.length===5&&int(r[0],1)&&int(r[1])&&int(r[2],1)&&(r[3]===-1||int(r[3],100))&&int(r[4],1e6))&&int(aura,6))
  const recall=v.recall??Array.from({length:44},()=>[0,0,0,0,-1])
  valid(Array.isArray(recall)&&recall.length===44&&recall.every(r=>Array.isArray(r)&&r.length===5&&int(r[0],5)&&int(r[1],1e6)&&int(r[2])&&int(r[3])&&(r[4]===-1||int(r[4],100))))
  return {world:world.normalize(v.world),recall,advanced,aura,assess,extension:v.extension??0,finalStep:v.finalStep??0,bosses,badge,drills,goalDays,sky:v.sky??0,unlocked:v.unlocked??0,cards:v.cards,active:v.active===null?null:job(v.active,false),history:v.history.map(x=>job(x,true)),decor:v.decor}
 }
 const read=()=>normalize(safeRead(key(),empty()))
 function write(v){
  try{localStorage.setItem(key(),JSON.stringify(normalize(v)));if(!user)portable.touch();return true}
  catch{const msg=document.getElementById('trainerStatus');if(msg)msg.textContent='Не удалось записать прогресс. Проверь доступ к хранилищу браузера.';return false}
 }
 const idx=()=>id+(excel?6:0)
 function record(type){
  const v=read(),c=v.cards[idx()],d=today()
  if(type==='attempt'){if(!c[1])c[1]=d+1}
  else if(type==='wrong'){c[0]=0;c[1]=d+1;c[2]++}
  else if(c[1]<=d||!c[0]){c[0]=Math.min(5,c[0]+1);c[1]=d+[0,1,3,7,14,30][c[0]]}
  write(v)
 }
 const titles=()=>[...pqLessons,...xlLessons].map(a=>a[0])
 const url=(i,r)=>'#'+(i>=6?'excel/':'')+r+'/'+i%6
 function courses(){
  const v=excel?pqLessons:xlLessons,k=excel?'pq':'xl'
  const other=user?merge([[],...(alt||[safeRead(k+':'+user,null)?.lessons||[]])],v):clean(safeRead(k+'Course1',[]),v)
  return excel?[...other,...data]:[...data,...other]
 }
 function plan(){
  const v=read(),rows=courses(),log=journal.read().log
  const topics=rows.map((x,i)=>{
   const [rank,due,failed]=v.cards[i],time=log[(i>=6?'e':'x')+'s'+i%6]?.last||0
   const score=30*Number(x.verified)+30*Number(x.transfer)+15*Number(x.independent)+10*Number(x.quiz)+Math.min(3,Math.max(0,rank-1))*5
   return {x,i,rank,due,failed,time,score,errors:x.errors+x.misses+failed}
  })
  const due=topics.filter(a=>a.due&&a.due<=today()).sort((a,b)=>a.due-b.due||b.errors-a.errors)
  const stuck=topics.filter(a=>a.errors>=2&&!a.x.transfer).sort((a,b)=>b.errors-a.errors)[0]
  const current=topics.find(a=>a.x.started&&!a.x.verified)||topics.find(a=>a.x.verified&&!a.x.transfer)
  let next=due[0]||stuck||current||topics.find(a=>!a.x.verified)||topics.find(a=>!a.x.quiz)||topics.find(a=>a.x.quiz&&!a.due)
  let path='#trainer/run',why='Базовые темы закрыты. Проверь себя на незнакомой выгрузке.',title='Новый вариант'
  if(next){
   const {i,x}=next,review=next===due[0]||x.transfer&&!x.quiz
   title=titles()[i]
   const stage=review?'review':x.verified?'solo':x.done||x.steps.every(Boolean)?'practice':'lesson'
   path=url(i,stage)
   why=review?'Пора проверить, что осталось в памяти. Займёт около двух минут.':next===stuck?'Здесь было несколько ошибок. Открой разбор и попробуй снова.':x.verified?'Таблица проверена. Попробуй решить похожую задачу самостоятельно.':x.started?'Продолжи с сохранённого этапа.':'Начни с короткого практического занятия.'
  }
  const last=v.history[0]
  const level=last?Math.max(0,Math.min(4,last.level+(last.misses>=2||last.hint||last.seconds>1500?-1:last.misses===0?1:0))):Math.min(2,Math.floor(topics.filter(t=>t.x.independent).length/4))
  return {v,topics,due,path,title,why,level}
 }
 function strip(){
  const {v,due}=plan()
  return `<a class="mentorEntry" href="#trainer/home"><span><strong>Дополнительная практика</strong><small>${v.active?'Продолжить вариант № '+v.active.seed:due.length?'К повторению · '+due.length:'Новые выгрузки и рабочие поручения'}</small></span><b>Открыть →</b></a>`
 }
 function schedule(){
  const {topics}=plan(),q=topics.filter(a=>a.due).sort((a,b)=>a.due-b.due)
  return academy.overview()+recall.panel()+`<section class="paper zone"><h2>План повторений</h2><p>После верного ответа возвращайся через 1, 3, 7, 14 и 30 дней. После ошибки вопрос вернётся завтра. Пропуски не отнимают награды.</p>${q.length?q.map(a=>`<a class="scheduleRow" href="${url(a.i,'review')}"><span>${titles()[a.i]}</span><b>${a.due<=today()?'Повторить':dayText(a.due)}</b></a>`).join(''):'<a href="#review/0">Ответить на первый вопрос →</a>'}</section>`
 }
 function skills(){
  const {topics,v}=plan()
  const grouped=[['Проверки по ходу маршрута',topics.slice().sort((a,b)=>campaign.position(url(a.i,'lesson'))-campaign.position(url(b.i,'lesson')))]]
  return academy.overview()+assessment.panel()+`<section class="paper zone"><h2>Карта навыков</h2><p>Баллы отражают выполненные задания внутри практикума. Они не оценивают квалификацию для трудоустройства.</p><details><summary>Как считаются баллы</summary><p>30 за проверенную таблицу, 30 за самостоятельную работу, 15 за решение без подсказки, 10 за вопрос и до 15 за повторения в разные дни. Ошибки и время показаны отдельно.</p></details>
  ${grouped.map(([name,group])=>`<h3>${name}</h3>${group.map(t=>`<a class="skillLine" href="${url(t.i,!t.x.verified?'lesson':!t.x.transfer?'solo':'review')}"><span>${titles()[t.i]}<small>Ошибок — ${t.errors}${t.time?' · последняя работа '+Math.floor(t.time/60)+' мин '+t.time%60+' с':''}${t.x.transfer?t.x.independent?' · без подсказки':' · с подсказкой':''}</small></span><progress max="100" value="${t.score}"></progress><b>${t.score}%</b></a>`).join('')}`).join('')}
  <a href="#home/0">К маршруту →</a></section>
  <section class="paper zone"><h2>История вариантов</h2><p>Хранятся последние 100 решений. Точность — доля совпавших строк при первой проверке с учётом лишних строк.</p>${v.history.map(h=>`<div class="scheduleRow"><span>${assignments.jobs[h.kind][0]} · № ${h.seed} · ${dayText(h.date)}<small>${factory.sizes[h.level]} строк · неудачных попыток — ${h.misses} · ${h.hint?'с подсказкой':'без подсказки'}</small></span><b>${h.first}% · ${clock(h.seconds)}</b></div>`).join('')||'<a href="#trainer/run">Решить первый вариант →</a>'}</section>`
 }
 function clock(sec){return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
 const week=()=>Math.floor((today()+3)/7)
 const weeklySeed=()=>70000000+week()
 function rewards(){
  const v=read(),h=v.history
  return [['Обычный кабинет',true],['Морская станция',!!(v.unlocked&1)||h.length>0],['Ночная смена',!!(v.unlocked&2)||h.some(x=>x.mode===1&&!x.hint)],['Золотая башня',!!(v.unlocked&4)||h.some(x=>x.mode===2&&!x.misses)]]
 }
 function room(){
  const v=read(),options=rewards()
  return `<section class="paper zone"><h2>Кабинет героя</h2><div class="office decor${options[v.decor][1]?v.decor:0}">${landscape(dress(totals()))}</div><div class="actions">${options.map(([s,b],j)=>`<button class="btn ${j===v.decor?'primary':''}" ${b?'':'disabled'} onclick="mentor.decorate(${j})">${s}</button>`).join('')}</div>
  <p>Открой три оформления. Реши первый вариант, выполни поручение без подсказок и сдай испытание недели с первой попытки.</p><a href="#trainer/run">К испытаниям →</a></section>`
 }
 function decorate(i){const v=read();if(!rewards()[i]?.[1])return;v.decor=i;write(v);document.querySelector('.office').closest('section').outerHTML=room()}
 function home(){
  const {v,level,due}=plan(),next=campaign.state().next
  const title=next?.title||'Новое поручение',path=next?.path||'#trainer/office',why=next?.desc||'Попробуй новую выгрузку.'
  return `<section class="paper zone lead"><small>Сегодня · ${dayText(today())}</small><h2>${v.active?'Вариант № '+v.active.seed:title}</h2><p>${v.active?'Вариант сохранён. Открой свою книгу или скачай исходник ещё раз.':guide.escape(why)}</p><a class="btn primary" href="${v.active?'#trainer/'+(v.active.mode===1?'office':'run'):path}">${v.active?'Продолжить':'К заданию'} →</a></section>
  <div class="toolsGrid">${[['Тренировка','Создай книгу с новыми данными. Рекомендуемый уровень — '+(level+1)+'.','run'],['Рабочее поручение','Сверь выгрузки по письму руководителя за 25 минут.','office'],['Повторение','На сегодня — '+due.length+'. Открой календарь вопросов.','repeat'],['Карта навыков','Проверь точность, время и самостоятельность.','skills'],['Выпускной проект','Пять складов · два дня · пять заданий','final']].map(([t,d,p])=>`<a class="paper zone" href="#trainer/${p}"><strong>${t} →</strong><p>${d}</p></a>`).join('')}</div>${extension.panel()}${room()}`
 }
 return {courses,read,write,normalize,record,strip,skills,schedule,home,room,decorate,plan,today,clock,weeklySeed}
})()
