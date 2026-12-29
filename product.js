// Product layer: today's recommendation and evidence-based skill view.
// It consumes existing route/check records; it never creates completion or awards.
const product=(()=>{
 const esc=guide.escape,attr=v=>esc(v).replaceAll('"','&quot;').replaceAll("'",'&#39;')
 const labels={pq:'Power Query',excel:'Excel',pivot:'Сводные таблицы',dax:'Модель данных / DAX',sql:'SQL',project:'Итоговый проект'}
 const skillLabels={keys:'Ключи',types:'Типы данных',cleaning:'Очистка',grouping:'Группировка',joining:'Объединение',join:'Объединение',merge:'Объединение',reconcile:'Сверка',reconciliation:'Сверка',refresh:'Обновление',reporting:'Отчёт',visual:'Отчёт',model:'Модель данных',sql:'Запросы SQL'}
 function item(id){return typeof skillCatalog!=='undefined'&&skillCatalog?.version===1&&Array.isArray(skillCatalog.items)?skillCatalog.items.find(a=>a?.id===id):null}
 const groupOf=c=>c.tool==='SQL'?'sql':c.tool==='Excel'?'excel':c.tool==='Power Query'?'pq':c.tool==='Сводные'?'pivot':'dax'
 function identity(a){
  const n=Number(a.code.slice(1))-1,c=a.code[0]
  return c==='q'?['pq',n]:c==='x'?['excel',n]:c==='p'?['pivot',n]:c==='l'?n<5?['dax',n]:['sql',n-5]:['project',n]
 }
 function idOfPath(path){
  const base=campaign.state().list.find(a=>a.base===path||a.path===path||campaign.position(path)===a.i)
  if(base){const [kind,i]=identity(base);return kind+':'+i}
  const adv=/^#advanced\/(\d+)$/.exec(path);return adv?'advanced:'+(Number(adv[1])-1):null
 }
 function due(exclude){
  const m=mentor.read(),today=mentor.today(),rows=mentor.courses(),items=[]
  m.cards.forEach((r,i)=>{if(r[1]&&r[1]<=today&&(rows[i].verified||rows[i].transfer||rows[i].quiz))items.push({due:r[1],path:'#'+(i>=6?'excel/':'')+'review/'+i%6,title:(i>=6?xlLessons:pqLessons)[i%6][0],minutes:'2 мин'})})
  m.advanced.forEach((r,i)=>{if(r[0]){const day=m.recall[i][1]||r[4]+1;if(day<=today)items.push({due:day,path:'#recall/'+(i+1),title:advanced.title(i),minutes:'1 мин'})}})
  const weekly=reconcile25.due(m.reconcile25)
  if(weekly)items.push(weekly)
  return items.filter(x=>x.path!==exclude).sort((a,b)=>a.due-b.due)[0]||null
 }
 const mins=a=>a.stage==='Повторение'?'2 мин':a.stage==='Проверка'?'5–10 мин':'20–25 мин'
 function recommendation(){
  const m=mentor.read(),state=campaign.state(),a=city31.current(state),ad=advanced.next()
  let r
  if(m.active){const job=m.active;r={title:'Продолжить вариант № '+job.seed,goal:assignments.jobs[job.kind]?.[0]||'Продолжи сохранённую работу на новых данных.',skill:'Самостоятельная практика',time:'20–25 мин',path:'#trainer/'+(job.mode===1?'office':'run'),resume:true,timer:false}}
  else if(a){const [kind,i]=identity(a),cat=item(kind+':'+i);r={title:a.title,goal:typeof cat?.goal==='string'&&!['Повторение','Проверка','Новая задача'].includes(a.stage)?cat.goal:a.desc,skill:labels[kind],tags:cat?.skills,time:typeof cat?.minutes==='number'&&a.stage!=='Повторение'&&a.stage!=='Проверка'?cat.minutes+' мин':mins(a),path:a.path,resume:a.started,stage:a.stage,timer:a.stage!=='Повторение'}}
  else if(ad){const c=advanced.cases[ad.i],cat=item('advanced:'+ad.i),saved=m.advanced[ad.i];r={title:ad.title,goal:ad.desc,skill:labels[groupOf(c)],tags:cat?.skills,time:typeof cat?.minutes==='number'?cat.minutes+' мин':c.reference?'10–20 мин':'20–25 мин',path:ad.path,resume:!!(saved[1]||saved[2]),timer:true}}
  else if(m.finalStep<5){r={title:'Выпускной проект · этап '+(m.finalStep+1)+' из 5',goal:'Подготовь обновляемый отчёт о пополнении пяти складов. Продолжи со своего этапа.',skill:'Рабочая сверка и обновление',time:'20–25 мин',path:'#trainer/final',resume:m.finalStep>0,timer:false}}
  else{
   const candidate=transferProgress.ids.find(k=>!m.transferPractice[k]?.firstSuccess)
   if(candidate){const [kind,n]=candidate.split(':'),i=Number(n),c=kind==='sql'?sqlTransferCases[i]:transferCases[kind][i],path=kind==='pivot'?'#pivot/'+(i+1):'#lab/'+(kind==='sql'?i+6:i+1);r={title:'Самостоятельная проверка · '+labels[kind],goal:kind==='sql'?c[1]:c.task,skill:labels[kind],time:'20–25 мин',path,optional:candidate,resume:!!m.transferPractice[candidate]?.attempts,timer:false}}
   else r={title:'Новая рабочая выгрузка',goal:'Все задания маршрута выполнены. Проверь себя на незнакомых данных или выбери повторение.',skill:'Самостоятельная сверка',time:'20–25 мин',path:'#trainer/office',timer:false}
  }
  const reason=m.active?'Остался незавершённый вариант.':r.resume?'Ты уже начал это задание. Продолжи с сохранённого этапа.':
   a||ad?'Это следующий шаг по порядку обучения.':r.optional?'Можно проверить навык на другой выгрузке.':''
  return {...r,mission:!m.active&&city31.name(a),reason,repeat:due(r.path),complete:state.count===46&&advanced.count()===44}
 }
 // The same evidence-backed counts drive both entry points. No qualification score.
 function routeCounts(){
  const state=campaign.state(),advancedDone=advanced.count()
  return {state,advancedDone,n:state.count+advancedDone,total:state.list.length+44}
 }
 function routeGoal(){
  const {state,advancedDone,n,total}=routeCounts()
  return '<aside class="today-goal" aria-label="Прогресс маршрута"><p class="world-eyebrow">ТВОЯ ЦЕЛЬ</p><div class="today-goal-number"><strong>'+n+'/'+total+'</strong><span>обязательных заданий<br><small>Подтверждённое прохождение</small></span></div><progress aria-label="Выполнено заданий маршрута" value="'+n+'" max="'+total+'"></progress><p>Основная программа '+state.count+'/'+state.list.length+' · продвинутая '+advancedDone+'/44. Не оценка квалификации.</p><a class="btn" href="#progress/0">Мой прогресс →</a></aside>'
 }
 function today({heading=true,short=false}={}){
  if(short)return mini24.brief(due()).replace(/<\/section>$/, '<div class="today-side">'+routeGoal()+'</div></section>')
  const r=recommendation(),tags=Array.isArray(r.tags)?r.tags.filter(t=>skillLabels[t]).map(t=>skillLabels[t]).slice(0,3):[]
  const next=esc(r.resume?'Продолжить':'К заданию')
  const repeat=team32.event(r.repeat)||(r.repeat&&r.repeat.path!==r.path?'<aside class="today-repeat"><small>НЕОБЯЗАТЕЛЬНО · '+esc(r.repeat.minutes)+'</small><strong>Короткое повторение</strong><p>'+esc(r.repeat.title)+'</p><a href="'+attr(r.repeat.path)+'">Повторить →</a></aside>':'')
  return '<section class="world-today paper" aria-labelledby="todayTitle"><div class="today-main"><div class="today-top">'+(heading?'<h1 id="todayTitle">Сегодня</h1>':'<h2 id="todayTitle">Сегодня</h2>')+
   mini24.controls(false)+'</div><div class="today-meta"><span>'+esc(r.complete?'Маршрут завершён':r.resume?'В работе':'Рекомендуемое занятие')+'</span><span>'+esc(r.time)+'</span><span>'+esc(r.skill)+'</span>'+(r.mission?'<button type="button" class="journal31" aria-haspopup="dialog" onclick="campaign.inbox()">Журнал квестов ↗</button>':'')+'</div><div class="today-heading"><h2>'+esc(r.mission||r.title)+'</h2>'+(r.mission?'<small>'+esc(r.title)+' · '+esc(r.stage)+'</small>':'')+'</div><p class="today-description">'+esc(r.goal)+'</p>'+
   '<div class="today-detail">'+(r.reason?'<small class="today-reason">'+esc(r.reason)+'</small>':'')+
   (tags.length?'<p class="today-tags">'+tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</p>':'')+'</div>'+
   '<div class="today-actions"><a class="btn primary" href="'+attr(r.path)+'"'+(r.optional?' onclick="product.openOptional(event,\''+attr(r.optional)+'\',\''+attr(r.path)+'\')"':'')+'>'+next+' →</a>'+(r.timer?'<button class="btn" type="button" onclick="journal.openPath(\''+attr(r.path)+'\')">С таймером</button>':'')+'</div></div><div class="today-side">'+routeGoal()+repeat+'</div></section>'
 }

 let pending=null
 function openOptional(event,key,path){if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();pending={key,path,owner:transferProgress.owner()};if(location.hash===path)mount();else location.hash=path}
 function mount(){pilot30.adaptExcel();if(!pending||location.hash!==pending.path)return;const x=pending;if(x.owner!==transferProgress.owner()){pending=null;return}const [k,i]=x.key.split(':'),d=document.getElementById(k==='sql'?'sqlTransfer':'transfer-'+k+'-'+i);if(d){pending=null;d.open=true;d.querySelector('summary')?.focus();d.scrollIntoView({block:'start'})}}
 function evidence(){
  const state=campaign.state(),m=mentor.read(),rows=mentor.courses(),pv=pivots.read(),labs=lab.read(),today=mentor.today()
  const records=state.list.map(a=>{
   const [kind,i]=identity(a),base=kind==='pq'||kind==='excel',k=i+(kind==='excel'?6:0),c=base?rows[k]:null,t=m.transferPractice[kind+':'+i]
   const checked=base?c.verified:kind==='pivot'?pv[i].steps===2:kind==='dax'?labs[i].passed:kind==='sql'?labs[i+5].passed:a.done
   const independent=checked&&(base?c.transfer&&c.independent:t?.firstSuccess==='independent')
   const assisted=checked&&(base?c.transfer&&!c.independent&&c.hinted:t?.firstSuccess==='assisted')
   const due=base?!!m.cards[k][1]&&m.cards[k][1]<=today:false
   const attempted=base?c.errors+c.misses>0:kind==='pivot'?pv[i].errors>0:kind==='dax'?labs[i].errors>0:kind==='sql'?labs[i+5].errors>0:false
   const weak=(!checked&&attempted)||(checked&&(due||!independent||t?.lastScore!==null&&t?.lastScore!==undefined&&t.lastScore<100))
   const reinforce=base?independent?'Новая работа без подсказки'+(due?' · к повторению':''):assisted?'Новая работа с помощью'+(due?' · к повторению':''):checked&&c.transfer?'Новая работа проверена · самостоятельность неизвестна':checked?'Таблица проверена · нужна новая задача':attempted?'Нужна повторная проверка':'Ещё не подтверждено':kind==='project'?checked?'Этап принят':'Ещё не проверен':t?.firstSuccess?independent?'Новые данные без подсказки':'Новые данные с подсказкой':checked?'Результат проверен · без данных о способе':'Ещё не проверено'
   return {id:kind+':'+i,kind,title:a.title,path:a.path,nextPath:due?'#'+(kind==='excel'?'excel/':'')+'review/'+i:a.path,optional:checked&&!base&&['pivot','dax','sql'].includes(kind)&&!t?.firstSuccess?kind+':'+i:null,complete:a.done,checked,independent:!!independent,weak:!!weak,assisted:!!assisted,label:reinforce,extra:false,transfer:t}
  })
  advanced.cases.forEach((c,i)=>{
   const r=m.advanced[i],rec=m.recall[i],checked=!!r[0],independent=checked&&r[3]===100&&!r[2],weak=(!checked&&r[1]>0)||(checked&&(!independent||(rec[1]||r[4]+1)<=today||rec[4]>=0&&rec[4]<100))
   records.push({id:'advanced:'+i,kind:groupOf(c),title:c.title,path:'#advanced/'+(i+1),nextPath:checked&&(rec[1]||r[4]+1)<=today?'#recall/'+(i+1):'#advanced/'+(i+1),complete:checked,checked,independent,weak,assisted:checked&&!!r[2],label:checked?independent?'Проверено с первой попытки без подсказки':r[2]?'Проверено · помощь отмечена':'Проверено · самостоятельность первой сдачи не доказана':r[1]?'Нужна повторная проверка':'Ещё не проверено',extra:true})
  })
  return records
 }
 function tagsFor(id){const a=item(id);return Array.isArray(a?.skills)?a.skills.filter(t=>skillLabels[t]).map(t=>skillLabels[t]).join(', '):''}
 function groupPanel(){
  const all=evidence(),state=campaign.state(),next=state.next,ad=advanced.next()
  return '<section class="paper product-skills" aria-labelledby="skillsTitle"><h2 id="skillsTitle">Навыки по направлениям</h2><p>Показаны факты проверок, а не процент владения. Для Excel, Power Query, сводных и DAX сайт сверяет итоговые данные, но не способ работы в настольной программе. Для SQL выполняется запрос.</p><div class="skill-table-head" aria-hidden="true"><span>Навык</span><span>Пройдено</span><span>Проверено</span><span>Без помощи</span><span>К закреплению</span></div>'+
   Object.entries(labels).filter(([k])=>k!=='project').map(([kind,name])=>{
    const a=all.filter(r=>r.kind===kind),checked=a.filter(r=>r.checked),ind=checked.filter(r=>r.independent),weak=a.filter(r=>r.weak),done=a.filter(r=>r.complete),todo=a.find(r=>!r.complete)||weak[0],nextPath=next?.path||ad?.path
    const stat=(value,label)=>'<span class="skill-stat"><span class="skill-stat-value">'+value+'</span><small>'+label+'</small></span>'
    return '<details class="skill-group"><summary><span class="skill-name"><b>'+esc(name)+'</b></span><span class="skill-summary">'+stat(done.length+'/'+a.length,'пройдено')+stat(checked.length,'проверено')+stat(ind.length,'без подсказки')+stat(weak.length,'к закреплению')+'</span></summary><p>'+ (kind==='dax'?'Числовой результат меры может быть получен и другим способом; подтверждение DAX как метода требует проверки модели. ':kind==='sql'?'В SQL независимое подтверждение учитывается только при известной истории подсказок. ':'')+'«Без подсказки» означает зафиксированную проверку нового результата или первой успешной продвинутой сдачи; прошлым проверкам без данных о помощи статус не присваивается.</p>'+
      (todo?'<p><b>Дальше:</b> '+esc(todo.title)+(todo.path===nextPath||todo.checked? ' · <a href="'+attr(todo.nextPath||todo.path)+'"'+(todo.optional?' onclick="product.openOptional(event,\''+attr(todo.optional)+'\',\''+attr(todo.path)+'\')"':'')+'>Открыть →</a>':' · по мере открытия маршрута')+'</p>':'<p>Все задачи направления проверены и нет отмеченных тем к закреплению.</p>')+
      '<ul class="skill-evidence">'+a.map(r=>'<li data-skill-id="'+attr(r.id)+'"><span><b>'+esc(r.title)+'</b><small>'+esc(r.label)+(r.extra?' · продвинутый урок':'')+'</small>'+(tagsFor(r.id)?'<small>Темы: '+esc(tagsFor(r.id))+'</small>':'')+'</span>'+(r.checked||r.path===nextPath?'<a href="'+attr(r.path)+'">Открыть</a>':'')+'</li>').join('')+'</ul></details>'
   }).join('')+'</section>'
 }
 function progress(){
  const {state,advancedDone,n,total}=routeCounts()
  const p=Math.round(n*100/total)
  return '<div class="world-page-head"><div><p class="world-eyebrow">ТВОИ РЕЗУЛЬТАТЫ</p><h1>Мой прогресс</h1><p>Подтверждённые результаты, а не оценка квалификации.</p></div></div><section class="paper product-progress"><div class="progress-main"><p class="world-eyebrow">ПУТЬ К САМОСТОЯТЕЛЬНОЙ СВЕРКЕ</p><h2>'+n+' из '+total+' обязательных заданий</h2></div><a class="btn primary" href="#home/0">К занятию сегодня →</a><div class="progress-evidence"><progress aria-label="Выполнено заданий маршрута" value="'+n+'" max="'+total+'"></progress><p>'+p+'% учебного маршрута · основной '+state.count+'/'+state.list.length+', продвинутый '+advancedDone+'/44. Это завершение программы, а не процент владения навыками.</p><p>Дополнительные проверки, повторения и проекты помогают закрепить знания; они не увеличивают число обязательных заданий.</p></div></section>'+groupPanel()+portfolio28.entry()+mini24.history()
 }

 return {recommendation,today,mount,openOptional,progress,groupPanel,evidence,item,idOfPath}
})()
