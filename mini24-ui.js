const mini24=(()=>{
 const state=mini24State,esc=guide.escape,base='#trainer/mini24/',route=()=>location.hash.startsWith(base)
 const names={'composite-key':'Составной ключ','operation-copy':'Дубли операций','outer-join':'Отсутствие и ноль',sumifs:'СУММЕСЛИМН'}
 const date=d=>new Date(d*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
 function candidates(){
  const m=mentor.read(),rows=mentor.courses(),day=mentor.today(),all=state.items()
  return all.filter(t=>t.variant===1).map(first=>{
   const prev=state.latest(first,m.mini24)
   const item=all.find(x=>x.family===first.family&&m.mini24[x.id]?.pending)||
     all.find(x=>x.family===first.family&&x.id!==prev?.item.id)||first
   const [kind,n]=first.requires[0].split(':'),k=Number(n)+(kind==='excel'?6:0),c=rows[k]
   const mistake=[m.assess[k],m.assess[k+12]].some(a=>a.open.length)||(!c.verified&&c.errors>0)
   const assisted=c.hinted&&!c.independent
   const learned=c.verified||c.transfer||c.quiz
   let priority=4,reason='Добровольное знакомство. Опыт работы в Excel не требуется.'
   if(prev&&prev.due>day){priority=5;reason='Следующий вариант с '+date(prev.due)}
   else if(prev){priority=0;reason=prev.last.ok?'Пришло время повторить тему на другой таблице.':'В прошлый раз была ошибка. Попробуй на другой таблице.'}
   else if(m.mini24[item.id]?.pending){priority=1;reason='Ты уже открыл подсказку. Можно закончить проверку.'}
   else if(mistake||assisted){priority=2;reason=(mistake?'В проверке осталась ошибка. ':'В работе была подсказка. ')+'Урок «'+(kind==='excel'?xlLessons:pqLessons)[n][0]+'».'}
   else if(learned){priority=3;reason='Встречалось в уроке «'+(kind==='excel'?xlLessons:pqLessons)[n][0]+'». Можно проверить себя.'}
   return {item,priority,reason,due:prev?.due||0}
  }).sort((a,b)=>a.priority-b.priority||a.due-b.due)
 }
 function pick(repeat){
  // Compare scheduled work across both queues. A tie keeps the course review.
  const choice=candidates().find(c=>c.priority<5)
  if(repeat&&(!choice||choice.priority!==0||choice.due>=repeat.due))return {...repeat,reason:repeat.path===reconcile25.path?'Проверь сверку через неделю на новых данных.':repeat.path.startsWith('#recall/')?'Пришло время повторить продвинутое задание.':'Пришло время повторения по основному курсу.'}
  if(!choice)return null
  const {item,reason}=choice
  return {title:item.title,minutes:item.minutes+' мин',path:base+item.id,reason}
 }
 function toggle(short){
  const card=document.querySelector('.world-today')
  if(!card)return
  card.outerHTML=product.today({short})
  document.querySelector('.mini-switch [aria-pressed=true]')?.focus({preventScroll:true})
 }
 function controls(short){
  return '<div class="mini-switch" role="group" aria-label="Сколько есть времени?">'+[true,false].map(t=>
   '<button type="button" aria-pressed="'+(short===t)+'" onclick="mini24.toggle('+t+')">'+(t?'3–5 минут':'20–25 минут')+'</button>').join('')+'</div>'
 }
 function brief(repeat){
  const p=pick(repeat)
  return '<section class="world-today paper"><div class="today-main"><h1 id="todayTitle">Сегодня</h1>'+controls(true)+
   (p?'<div class="today-meta"><span>Без Excel</span><span>'+esc(p.minutes)+'</span></div><h2>'+esc(p.title)+'</h2><p>'+esc(p.reason)+'</p><div class="today-actions"><a class="btn primary" href="'+p.path+'">Начать →</a><a class="btn" href="#trainer/repeat">Выбрать тему</a></div>':'<p>На сегодня всё. Следующие даты — в <a href="#trainer/repeat">повторении</a>.</p>')+'</div></section>'
 }
 function panel(){
  if(!state.items().length)return ''
  const rows=mentor.read().reconcile25
  return (rows.length?reconcile25.entry(rows):'')+'<section class="paper mini24"><h2>Короткая практика</h2><p>Без Excel и без XP. Выбери тему или пропусти занятие.</p><div class="mini-list">'+candidates().map(({item,priority,reason})=>{
   const name=names[item.family]
   return priority===5?'<div>'+esc(name)+'<small>'+esc(reason)+'</small></div>':
    '<a href="'+base+item.id+'">'+esc(name)+'<small>'+item.minutes+' мин · '+(priority===4?'Знакомство':'Вариант '+item.variant)+'</small></a>'
  }).join('')+'</div></section>'
 }
 function history(){
  const rows=mentor.read().mini24
  const list=state.items().filter(x=>rows[x.id]?.last).sort((a,b)=>rows[b.id].last.day-rows[a.id].last.day)
  if(!list.length)return ''
  return '<details class="paper mini24"><summary>Мини-проверки · история</summary><p>Здесь видны ответы на карточки. Практическую работу в Excel проверяй на учебных таблицах.</p>'+list.map(x=>{
   const r=rows[x.id],result=a=>(a.ok?'верно':'ошибка')+(a.help?' с подсказкой':' без подсказки')
   return '<p><b>'+esc(x.title)+'</b><br>Первая попытка · '+date(r.first.day)+' · '+result(r.first)+
    (r.success?'<br>Первый верный ответ · '+date(r.success.day)+(r.success.help?' с помощью':' без помощи'):'')+
    (r.attempts>1?'<br>Последняя попытка · '+date(r.last.day)+' · '+result(r.last):'')+
    (r.gap?'<br>Другой вариант без помощи спустя '+r.gap+' дн.':'')+'</p>'
  }).join('')+'</details>'
 }
 const back='<a class="btn" href="#trainer/repeat">К повторению</a>'
 function grade(item,value){
  const s=item.submission
  if(s.type==='choice')return s.options.some(o=>o.id===value)?value===s.correctId:null
  const n=String(value??'').trim().replace('−','-').replace(',','.')
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(n)&&Number.isFinite(+n)?Math.abs(+n-s.expected)<=s.tolerance:null
 }
 function show(){
  if(location.hash===reconcile25.path)return reconcile25.show()
  const item=state.items().find(t=>location.hash===base+t.id)
  if(!item)return '<section class="paper mini24">Карточка недоступна. '+back+'</section>'
  const row=mentor.read().mini24,prev=state.latest(item,row),c=candidates().find(x=>x.item.family===item.family)
  const head='<section class="paper mini24" id="miniCard"><p class="world-eyebrow">'+esc(names[item.family])+' · '+item.minutes+' мин</p><h1>'+esc(item.title)+'</h1>'
  if(c.priority===5||item!==c.item){
   const review=prev?.item===item&&c.priority===5?'<p>'+(prev.last.ok?'Верно':'Была ошибка')+' · '+date(prev.last.day)+'</p><p>'+esc(item.explanation)+'</p>':''
   const next=c.priority===5?'':'<a class="btn primary" href="'+base+c.item.id+'">Открыть «'+esc(c.item.title)+'» →</a>'
   return head+review+'<p>'+esc(c.reason)+'</p><div class="actions">'+next+back+'</div></section>'
  }
  const {columns,rows}=item.table,s=item.submission,pending=row[item.id]?.pending
  return head+'<form id="miniForm"><p id="miniPrompt">'+esc(item.prompt)+'</p><table aria-labelledby="miniPrompt"><thead><tr>'+columns.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
   (s.type==='choice'?'<fieldset><legend>Выбери один ответ</legend>'+s.options.map(o=>'<label><input type="radio" name="answer" value="'+o.id+'"><span>'+esc(o.text)+'</span></label>').join('')+'</fieldset>':
    '<div class="mini-number"><label>Ответ <input name="answer" inputmode="decimal" autocomplete="off" placeholder="Число"></label><button type="button" id="miniSign" class="btn" aria-label="Изменить знак">±</button></div>')+
   '<p id="miniHint" aria-live="polite">'+(pending?esc(item.hint):'')+'</p><div class="actions"><button type="submit" class="btn primary">Проверить</button><button type="button" id="miniHelp" class="btn" '+(pending?'disabled':'')+'>Подсказка</button><a href="#trainer/repeat">Пропустить</a></div></form><div id="miniResult" role="status" tabindex="-1"></div></section>'
 }
 function mount(){
  if(location.hash===reconcile25.path)return reconcile25.mount()
  const form=document.querySelector('#miniForm'),who=state.owner(),item=state.items().find(t=>location.hash===base+t.id)
  if(!form||!item)return
  const out=document.querySelector('#miniResult'),help=form.querySelector('#miniHelp'),field=form.elements.answer
  const active=()=>form.isConnected&&location.hash===base+item.id&&state.owner()===who
  const failure=()=>{out.textContent='Не удалось сохранить ответ. Проверь профиль и доступ к хранилищу, затем обнови страницу.'}
  const sign=form.querySelector('#miniSign')
  if(sign)sign.onclick=()=>{field.value=field.value.startsWith('-')?field.value.slice(1):'-'+field.value;field.focus()}
  help.onclick=()=>{
   if(!active())return
   if(!state.save(item,who))return failure()
   form.querySelector('#miniHint').textContent=item.hint;help.disabled=true;out.textContent=''
  }
  form.onsubmit=e=>{
   e.preventDefault()
   if(!active())return
   const ok=grade(item,field.value)
   if(ok===null){out.textContent=item.submission.type==='number'?'Введи число без единиц измерения.':'Выбери один ответ.';return}
   const r=state.save(item,who,ok)
   if(!r)return failure()
   for(const el of form.elements)el.disabled=true
   form.querySelector('.actions').hidden=true
   out.innerHTML='<h2>'+(ok?'Верно':'Разберём ошибку')+'</h2><p>'+esc(item.explanation)+'</p><p>Другой вариант с '+date(r.due)+'.</p>'+back
   out.focus()
  }
 }
 return {candidates,route,show,mount,brief,controls,toggle,panel,history,pick,grade}
})()
