const campaign=(()=>{
 // Stable ids refer to existing books and saves. Position is a presentation detail.
 const chapters=[
 ['Собрать и проверить остатки','q1 x1 p1','Рассвет','#d47549','#ffcb7a'],
 ['Навести порядок в выгрузках','q2 x3 q3 x4 x2','Сумерки','#422779','#d464b6'],
 ['Сверить две базы','q4 p2 p3 x6 q5 x5 q6','Полярная ночь','#122557','#32c5cc'],
 ['Объяснить изменения в запасах','p4 p5 p6 p7 p8 p9 p10','Золотая осень','#974127','#e5ad27'],
 ['Подготовить обновляемый отчёт','p11 p12 p13 p14 p15 p16','Нефритовый лес','#104030','#43bd85'],
 ['Рассчитать показатели в модели','l1 l2 l3 l4 l5','Лунная долина','#292459','#9995ff'],
 ['Проверить выгрузки запросами','l6 l7 l8 l9 l10 l11 l12 l13','Огни города','#451b4d','#ff6868'],
 ['Сдать проект по трём складам','c1 c2 c3 c4 c5','Звёздный перевал','#0a1735','#376de0']
 ]
 const order=chapters.flatMap(([title,ids],ch)=>ids.split(' ').map(code=>({ch,code})))
 const codes=order.map(o=>o.code)
 const number=i=>String(i+1).padStart(2,'0')
 function codeOf(path){
  const [,xl,p,j]=/^#(excel\/)?(lesson|practice|solo|review|pivot|lab|project)\/(\d+)$/.exec(path)||[]
  return p?({pivot:'p',lab:'l',project:'c'}[p]?{pivot:'p',lab:'l',project:'c'}[p]+j:(xl?'x':'q')+(+j+1)):''
 }
 function position(path){return codes.indexOf(codeOf(path))}
 function state(){
  const rows=mentor.courses(),pv=pivots.read(),labs=lab.read(),project=capstone.read()
  const list=order.map(({ch,code},i)=>{
   const type=code[0],j=+code.slice(1)-1
   let title,path,stage,done,started,desc,xp,coins=0,base,parts=[]
   if(type==='q'||type==='x'){
    const xl=type==='x',r=rows[j+(xl?6:0)],lesson=(xl?xlLessons:pqLessons)[j],root=xl?'#excel/':'#'
    title=lesson[0];desc=lesson[1];base=root+'lesson/'+j
    parts=[r.verified||r.done||r.steps.every(Boolean),r.verified,r.transfer,r.quiz]
    const step=parts.indexOf(false)
    done=step<0;started=r.started||r.steps.some(Boolean)||parts.some(Boolean)
    path=done?base:root+['lesson','practice','solo','review'][step]+'/'+j
    stage=done?'Пройдено':['Урок','Проверка','Новая задача','Повторение'][step]
    if(step===1)desc='Вставь готовую таблицу из книги урока. Проверь заголовки, строки и суммы.'
    if(step===2)desc='Примени тот же приём в новой книге. Проверь решение на других данных.'
    if(step===3)desc='Ответь на контрольный вопрос, чтобы закрепить приём.'
    xp=(r.verified?0:100)+(r.transfer?0:60)+(r.quiz?0:20);coins=(r.verified?0:30)+(r.quiz?0:10)
   }else if(type==='p'){
    title=pivotCases[j][1];desc=pivotCases[j][2];base=path='#pivot/'+(j+1)
    const n=pv[j].steps;done=n===2;started=n>0;stage='Проверка '+Math.min(n+1,2)+' из 2';xp=(2-n)*30;parts=[n>0,done]
   }else if(type==='l'){
    const a=lab.cases[j];title=a[0];desc=a[1];base=path='#lab/'+(j+1);done=labs[j].passed;stage=j<5?'Мера':'Запрос';xp=done?0:60
   }else{
    title=capstone.stages[j][0];desc=capstone.task(j);base=path='#project/'+(j+1);done=!!project[j];stage='Этап '+(j+1)+' из 5';xp=done?0:120
   }
   return {i,ch,code,title,path,base,stage,done,started,desc,xp,coins,parts}
  })
  const next=list.find(a=>!a.done),count=list.filter(a=>a.done).length
  return {list,next,count}
 }
 const loot=a=>'+'+a.xp+' XP'+(a.coins?' · +'+a.coins+' монет':'')
 function nextLink(label='Продолжить'){
  const a=state().next
  if(!a&&advanced.next())return '<a class="btn primary" href="'+advanced.nextPath()+'">Дальше · '+guide.escape(advanced.next().title)+' →</a>'
  return a?'<a class="btn primary" href="'+a.path+'">'+(position(location.hash)===a.i?a.stage:label+' · '+a.title)+' →</a>':'<a class="btn primary" href="#progress/0">Итоги маршрута →</a>'
 }
 function launch(){
  const a=state().next
  try{localStorage.setItem(seenKey(),token(a))}catch{}
  if(!a){journal.openPath(advanced.nextPath());return}
  journal.openPath(a.path)
 }
 function row(a,next){
  const current=a===next,access=current||a.started||a.done
  const tag=access?'a':'div'
  return `<${tag} class="trailRow ${current?'active':a.done?'won':''}" ${access?'href="'+a.path+'"':''} ${current?'aria-current="step"':''}><b>${a.done?icon(13):number(a.i)}</b><span>${a.title}</span><small>${a.done?'Повторить':current?a.stage+' →':access?'Продолжить':'Позже'}</small></${tag}>`
 }
 function home(){
  const {list,next:a,count}=state(),ch=a?.ch??chapters.length-1,extra=!a?advanced.next():null
  
  return `<div class="flex intro"><h1>Путь аналитика</h1>${goal.small()}</div>
  <section class="hero quest">${landscape(dress(totals()))}<div class="meta"><span class="tag">${a?'Квест '+number(a.i)+' / '+list.length:extra?'Квест '+(47+extra.i)+' / 90':'Маршрут пройден'}</span>${a?a.stage+' · '+(a.stage==='Повторение'?'2':a.stage==='Проверка'?'5':'20–25')+' мин':''}</div>
  <h2>${a?(city31.name(a)||a.title):extra?extra.title:'Все 90 квестов выполнены'}</h2><p>${a?guide.escape(a.desc):extra?guide.escape(extra.desc):'Проверь себя на обновляемом отчёте по пяти складам.'}</p>
  ${a?'<div class="prize">Осталось получить · '+loot(a)+'</div>':''}
  <div class="actions">${btn(icon(15)+(a?(a.stage==='Повторение'?'Ответить на вопрос':(a.started?'Продолжить':'Начать')+' с таймером'):extra?'Начать с таймером':mentor.read().finalStep===5?'К поручению':'К выпускному проекту'),'campaign.launch()')}${a||extra?'<a class="btn" href="'+(a||extra).path+'">Без таймера</a>':''}</div></section>
  <div class="trailHead"><h2>Маршрут · ${count} из ${list.length}</h2><button onclick="campaign.inbox()">Журнал квестов →</button></div>
  <div class="trail">${chapters.map(([name,ids,skin],k)=>{
   const batch=list.filter(t=>t.ch===k),won=batch.filter(t=>t.done).length
   return `<details class="paper" ${k===ch?'open':''}><summary><span>Глава ${k+1}</span><strong>${name}</strong><b>${won} / ${batch.length}</b></summary>${batch.map(t=>row(t,a)).join('')}${won===batch.length?'<button class="btn" onclick="expedition.duel('+k+')">Испытание главы · получить титул →</button>':''}<div class="chapterPrize">${won===batch.length?'✓ Открыт':'Награда за главу'} · фон «${skin}»</div></details>`
  }).join('')}</div>
  ${recall.nudge()}${advanced.routePanel()}${expedition.panel()}${mentor.strip()}<div class="flex footgame"><a href="#hero/0">Мой герой</a><a href="#shop/0">Лавка</a><a href="#arena/0">Арена</a></div>`
 }
 const seenKey=()=> 'quest.seen:'+(user||'guest')
 const token=a=>a?a.code:'end'
 function banner(){
  const a=city31.current(state()),extra=!a?advanced.next():null
  if(extra&&location.hash===extra.path)try{localStorage.setItem(seenKey(),extra.code)}catch{}
  if(a&&position(location.hash)===a.i)try{localStorage.setItem(seenKey(),token(a))}catch{}
  let fresh=true
  try{fresh=localStorage.getItem(seenKey())!==token(a||extra)}catch{}
  const el=document.querySelector('#courses')
  el.innerHTML=`<button class="questBell" onclick="campaign.inbox()" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4zM10 20q2 3 4 0M12 1v2"/></svg><span>${fresh&&(a||extra)?'<i></i>Новый квест':a?'Квест '+number(a.i):extra?'Квест '+(47+extra.i):'Все квесты'}</span><strong>${a?(city31.name(a)||a.title):extra?extra.title:'Маршрут завершён'}</strong>${icon(11)}</button>`
 }
 function inbox(){
  const s=state(),{list,count}=s,a=city31.current(s),extra=!a?advanced.next():null
  try{localStorage.setItem(seenKey(),token(a||extra))}catch{}
  banner()
  const d=document.createElement('dialog');d.className='questDialog';d.setAttribute('aria-label','Журнал квестов')
  const group=list.filter(x=>x.ch===(a?.ch??7))
  d.innerHTML=`<div class="flex"><h2>Журнал квестов</h2><button aria-label="Закрыть" class="dismiss">×</button></div>
  <p>Основной маршрут ${count} из 46 · продолжение ${advanced.count()} из 44 · ${credits()} монет</p>
  ${a?`<section class="nowQuest"><small>Глава ${a.ch+1} · ${chapters[a.ch][0]}</small><h3>${city31.name(a)||a.title}</h3>${city31.name(a)?'<small>'+a.title+' · '+a.stage+'</small>':''}<p>${guide.escape(a.desc)}</p>
  ${a.parts.map((ok,k)=>'<div class="qPart">'+(ok?'✓':'○')+' '+(a.parts.length===4?['Шаги урока','Проверка · 100 XP и 30 монет','Новая задача · 60 XP','Повторение · 20 XP и 10 монет'][k]:'Проверка '+(k+1)+' · 30 XP')+'</div>').join('')}
  <p>Осталось получить · ${loot(a)}</p><a class="btn primary" href="${a.path}">${a.stage} →</a>${city31.name(a)?'<button type="button" class="btn" onclick="city31.locate()">Показать на карте</button>':''}</section>
  <p>До фона «${chapters[a.ch][2]}» осталось квестов · ${group.filter(x=>!x.done).length}</p>`:extra?`<section class="nowQuest"><h3>${extra.title}</h3><p>${guide.escape(extra.desc)}</p><a class="btn primary" href="${extra.path}">Продолжить →</a></section>`:'<h3>Все главы пройдены</h3>'}
  <div class="bonusLinks"><a href="#hero/0">Герой и награды →</a><a href="#arena/0">Арена · боссы →</a><a href="#shop/0">Лавка →</a><a href="#trainer/office">Рабочее поручение →</a></div>
  <details><summary>Выполненные квесты · ${count}</summary>${list.filter(x=>x.done).map(x=>row(x,a)).join('')}</details>`
  document.body.append(d);d.onclick=e=>{if(e.target===d||e.target.closest('button,a'))d.close()};d.onclose=()=>d.remove();d.showModal()
 }
 function sky(){
  const v=mentor.read().sky
  return v&&state().list.filter(a=>a.ch===v-1).every(a=>a.done)?chapters[v-1].slice(3):['#142441','#518d92']
 }
 function closet(){
  const {list}=state(),active=mentor.read().sky
  return `<section class="paper insights skyBox"><h2>Фоны за главы</h2><div class="skyGrid">${[['','','Сумерки в горах','#142441','#518d92'],...chapters].map(([,ids,name,c,b],i)=>{
   const locked=i&&list.some(x=>x.ch===i-1&&!x.done)
   return `<button style="--sky:linear-gradient(140deg,${c},${b})" aria-pressed="${active===i}" onclick="campaign.wear(${i})" ${locked?'disabled':''}>${name}<small>${locked?'Глава '+i:active===i?'✓ Выбран':'Выбрать'}</small></button>`
  }).join('')}</div></section>`
 }
 function wear(i){
  if(i&&state().list.some(a=>a.ch===i-1&&!a.done))return
  const v=mentor.read();v.sky=i;if(mentor.write(v)){main.innerHTML=profile();document.querySelector('.skyBox').scrollIntoView({block:'nearest'})}
 }
 function bonus(rows,pv,labs,project){
  return rows.filter(x=>x.transfer).length*60+pv.reduce((n,x)=>n+x.steps*30,0)+labs.filter(x=>x.passed).length*60+project.reduce((a,b)=>a+b,0)*120
 }
 let hide
 function changed(diff){
  banner();refreshHero()
  const {list,next}=state(),a=list[position(location.hash)]
  if(!a||diff<=0||page===4)return
  const gain=page===9?60:page===3?20:page===10?30:page===11?60:page===12?120:0
  if(!gain&&!a.done&&!(page===1&&city31.name(a)&&a.parts[1]))return
  const sky=a.done&&list.filter(t=>t.ch===a.ch).every(t=>t.done)
  const effect=city31.result(a,page,sky)
  document.querySelector('.questPop')?.remove()
  const box=document.createElement('aside')
  box.className='questPop';box.setAttribute('role','status')
  box.innerHTML=`<button aria-label="Закрыть" onclick="this.parentElement.remove()">×</button><b>${a.done?'Квест выполнен':'Этап пройден'}${gain?' · +'+gain+' XP':''}</b>${effect?'<span class="result31">'+effect+'</span><button type="button" class="journal31" aria-haspopup="dialog" onclick="campaign.inbox()">Журнал квестов ↗</button>':''}${sky?'<a href="#hero/0">Открыт фон «'+chapters[a.ch][2]+'» →</a>':''}${next?'<a href="'+next.path+'">'+(a.done?'Новый квест':'Дальше')+' · '+(city31.name(next)||next.title)+' →</a>':'<a href="#progress/0">Итоги маршрута →</a>'}`
  document.body.append(box);clearTimeout(hide);hide=setTimeout(()=>box.remove(),7500)
 }
 function restrict(){
  const {list,next}=state()
  for(const a of document.querySelectorAll('main a[href^="#"]')){
   const target=list[position(a.hash)]
   if(!target||target===next||target.done||target.started||position(location.hash)===target.i)continue
   a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title='Откроется после предыдущих уроков'
  }
 }

 function trailLabel(path=location.hash){const i=position(path);return i<0?'Маршрут':'Урок '+number(i)+' из 90'}
 return {bonus,restrict,state,position,home,banner,inbox,launch,nextLink,sky,closet,wear,changed,trailLabel}
})()
