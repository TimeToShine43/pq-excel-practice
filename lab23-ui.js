// One optional laboratory inside the existing Practice navigation.
// The content contract is owned by lab23-data.js; unavailable data never creates fake progress.
const lab23UI=(()=>{
 const base='#trainer/lab23',esc=guide.escape,attr=v=>esc(v).replaceAll('"','&quot;').replaceAll("'",'&#39;')
 let view=null
 const names={keys:'Ключи',types:'Типы данных',cleaning:'Очистка',grouping:'Группировка',join:'Объединение',reconcile:'Сверка',refresh:'Обновление',visual:'Отчёт',model:'Модель данных',sql:'Запросы',analysis:'Аналитическое заключение',communication:'Объяснение результата'}
 const route=()=>/^#trainer\/lab23(?:\/(?:intake|clean|reconcile|refresh|explain))?$/.test(location.hash)
 function fileURL(v){return typeof v==='string'&&v.startsWith('lab23/')&&!/[\x00-\x1f\\?#:]/.test(v)&&v.split('/').every(x=>x&&x!=='.'&&x!=='..')&&/\.(?:xlsx|csv|zip|pdf|html|txt)$/i.test(v)?v.split('/').map(encodeURIComponent).join('/'):null}
 function data(){
  if(typeof lab23Data==='undefined'||lab23Data?.version!==1||!Array.isArray(lab23Data.cases)||lab23Data.cases.length!==1)return null
  const c=lab23Data.cases[0]
  if(c?.id!==lab23State.caseId||typeof c.title!=='string'||typeof c.brief!=='string'||!Array.isArray(c.steps)||c.steps.length!==lab23State.steps.length)return null
  try{
   for(let i=0;i<c.steps.length;i++){
    const s=c.steps[i],sub=s.submission
    if(s.id!==lab23State.steps[i]||typeof s.title!=='string'||typeof s.goal!=='string'||!Number.isInteger(s.minutes)||s.minutes<1||s.minutes>60||!Array.isArray(s.skills)||!Array.isArray(s.files)||s.files.some(f=>!f||typeof f.label!=='string'||!fileURL(f.url))||!Array.isArray(s.hints)||s.hints.length!==3||s.hints.some((h,j)=>h.level!==j+1||typeof h.text!=='string')||!sub||!['table','checklist','reflection'].includes(sub.type))return null
    if(sub.type==='table')lab23Validator.spec(sub)
   }
  }catch{return null}
  return c
 }
 const row=(c,s)=>lab23State.read(c.id,s.id)
 const needsSelf=s=>s.submission.type!=='table'||criteria(s).length>0||!!textForReflection(s)
 const complete=(s,r)=>s.submission.type==='table'?r.firstSuccess!==null&&(!needsSelf(s)||r.selfReviewed):r.selfReviewed
 function progress(c){const rows=c.steps.map(s=>row(c,s));return {rows,done:c.steps.filter((s,i)=>complete(s,rows[i])).length,next:c.steps.findIndex((s,i)=>!complete(s,rows[i]))}}
 function point(c){const p=progress(c);return p.next<0?4:p.next}
 const label=(s,r)=>r.firstSuccess!==null?(r.firstSuccess==='independent'?'Таблица подтверждена без подсказки':'Таблица подтверждена с подсказкой')+(r.lastCheck==='fail'?' · последняя проверка с ошибками':''):r.selfReviewed?'Самопроверка отмечена (не автоматическая оценка)':r.attempts?'Нужна повторная проверка':r.startedDay!==null?'Начато':'Нет отметок'
 const completion=(s,r)=>complete(s,r)?s.submission.type==='table'?(needsSelf(s)?'Проверено + самопроверка':'Проверено'):'Самопроверка':r.firstSuccess!==null?'Таблица принята · самопроверка':r.startedDay!==null?'В работе':'Доступно'
 function entry(){
  const c=data()
  if(!c)return '<section class="world-card lab23-entry"><p class="world-eyebrow">РАБОЧАЯ ЛАБОРАТОРИЯ</p><h2>Учебный кейс готовится</h2><p>Новые материалы пока не подключены. Основная программа доступна без изменений.</p></section>'
  const p=progress(c)
  return '<section class="world-card lab23-entry"><div><p class="world-eyebrow">РАБОЧАЯ ЛАБОРАТОРИЯ · НЕОБЯЗАТЕЛЬНО</p><h2>'+esc(c.title)+'</h2><p>Одно поручение · 5 коротких спринтов · '+p.done+' из 5 завершено. Отдельно от 90 заданий и XP.</p></div><a class="btn primary" href="'+base+'">'+(p.done===5?'К результатам':p.rows.some(r=>r.startedDay!==null)?'Продолжить':'Открыть лабораторию')+' →</a></section>'
 }
 function criteria(s){
  const sub=s.submission,all=[]
  // The contract may describe the self-assessment alongside a checked table.
  function append(src){
   if(!src)return
   if(!Array.isArray(src)&&typeof src==='object')src=src.items||src.criteria||src.rubric||src.checklist||[]
   if(typeof src==='string')src=[src]
   if(!Array.isArray(src))return
   for(const v of src){
    const text=typeof v==='string'?v:v?.label||v?.text||v?.criterion||v?.title||v?.description
    if(typeof text!=='string'||!text.trim()||all.some(a=>a.text===text)||all.length>=30)continue
    let id=typeof v==='object'&&typeof v.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(v.id)&&!all.some(a=>a.id===v.id)?v.id:'item-'+all.length
    all.push({id,text})
   }
  }
  append(sub.checklist);append(s.checklist);append(sub.criteria);append(sub.rubric);append(s.rubric);append(sub.reflection);append(s.reflection);append(sub.items)
  if(!all.length&&sub.type==='checklist')append(['Проверил результат по заданию и сохранил воспроизводимый файл.'])
  if(!all.length&&sub.type==='reflection')append(['Указал причину','Привёл доказательство','Описал влияние','Предложил дальнейшее действие'])
  return all
 }
 function textForReflection(s){const r=s.submission.reflection||s.reflection;return typeof r==='object'?r.template||r.prompt||r.instruction||r.title:typeof r==='string'?r:null}
 function files(s){return s.files.length?s.files.map(f=>{const url=fileURL(f.url),print=/\.html$/i.test(f.url);return '<a class="btn" href="'+attr(url)+'" '+(print?'data-coach-resource target="_blank" rel="noopener"':'download')+'>'+esc(f.label)+'</a>'}).join(''):'<p>Используй свою учебную книгу с прошлого этапа.</p>'}
 function help(s,r){
  const titles=['Принцип','Ориентир в интерфейсе / логике','Готовое решение']
  return '<div class="world-hints lab23-hints"><h3>Помощь по уровням</h3><p class="muted">Открытие записывается до показа помощи. Полное решение — только по запросу.</p>'+s.hints.map((h,i)=>'<details class="world-level" data-level="'+h.level+'" ontoggle="if(this.isConnected&&this.open)lab23UI.hint('+h.level+',this)"><summary onclick="if(!this.parentElement.open&&!lab23UI.hint('+h.level+',this.parentElement))event.preventDefault()"><span>'+h.level+'</span> '+titles[i]+'</summary><div class="lab23-hint-text">'+esc(h.text)+'</div></details>').join('')+'</div>'
 }
 function reviewForm(s,r){
  const choices=criteria(s),reflection=textForReflection(s),manual=s.submission.type!=='table'
  return '<section class="paper lab23-review"><h3>'+ (choices.length||manual?'Самопроверка / краткое заключение':'Заметка о занятии')+'</h3><p><small>Это самооценка, не автоматическая проверка качества объяснения или работы в Excel. Не записывай реальные рабочие данные. Заметка входит в локальную копию JSON.</small></p>'+
    (reflection?'<p>'+esc(reflection)+'</p>':'')+
    (choices.length?'<fieldset><legend>Проверь себя</legend>'+choices.map(x=>'<label class="lab23-check"><input type="checkbox" name="reviewed" value="'+attr(x.id)+'" '+(r.reviewed.includes(x.id)?'checked':'')+'><span>'+esc(x.text)+'</span></label>').join('')+'</fieldset>':'')+
    '<label for="lab23-note">'+(reflection||s.submission.type==='reflection'?'Краткое объяснение (самооценка)':'Необязательная заметка')+'</label><textarea id="lab23-note" maxlength="600" rows="4" placeholder="Что получилось, где была сложность, что проверить дальше">'+esc(r.note)+'</textarea><label for="lab23-minutes">Время занятия, мин (необязательно)</label><input id="lab23-minutes" type="number" step="1" min="0" max="1440" inputmode="numeric" value="'+(r.minutes??'')+'"><div class="actions"><button type="button" class="btn" onclick="lab23UI.saveReview(false)">Сохранить заметку</button>'+ (choices.length||manual?'<button type="button" class="btn '+(manual?'primary':'')+'" onclick="lab23UI.saveReview(true)">Отметить самопроверку</button>':'')+'</div><p id="lab23-review-status" role="status">'+(r.selfReviewed?'Самопроверка ранее отмечена.':'')+'</p></section>'
 }
 function submission(s,r){
  if(s.submission.type!=='table')return '<section class="paper lab23-submit"><h3>Результат этапа</h3><p>Для этого этапа предусмотрена самопроверка, а не автоматическое подтверждение экспертности. Отметь критерии ниже.</p></section>'
  const sub=s.submission
  return '<section class="paper lab23-submit"><h3>Сдача результата</h3><p>Проверяются значения, заголовки и состав ключей. Порядок строк не важен. Ноль и пустая запись различаются. Сайт не запускает Excel, Power Query или обновление файла.</p><div class="lab23-columns" aria-label="Заголовки таблицы">'+sub.columns.map(h=>'<span>'+esc(h)+'</span>').join('')+'</div><label for="lab23-input">Таблица с заголовками</label><textarea id="lab23-input" rows="8" spellcheck="false" placeholder="Вставь строки из Excel вместе с заголовками"></textarea>'+book.field('lab23-input')+'<div class="actions"><button type="button" class="btn primary" id="lab23-grade" onclick="lab23UI.grade()">Проверить таблицу</button></div><div id="lab23-feedback" role="status"></div><small id="lab23-attempts">Попыток: '+r.attempts+' · '+esc(label(s,r))+'</small></section>'
 }
 function nextLink(c,i,p){return i===4?'<a class="btn primary" href="#progress/0">Посмотреть результаты →</a>':'<a class="btn primary" href="'+base+'/'+c.steps[i+1].id+'">Следующий спринт →</a>'}
 function stepNav(c,p,i){const max=p.next<0?4:p.next;return c.steps.map((a,j)=>j>max?'<span class="lab23-step locked" aria-disabled="true"><b>'+String(j+1).padStart(2,'0')+'</b><span>'+esc(a.title)+'<small>Закрыто до предыдущего этапа</small></span></span>':'<a class="lab23-step '+(j===i?'current':'')+'" href="'+base+'/'+a.id+'" '+(j===i?'aria-current="step"':'')+'><b>'+(complete(a,p.rows[j])?'✓':String(j+1).padStart(2,'0'))+'</b><span>'+esc(a.title)+'<small>'+esc(completion(a,p.rows[j]))+'</small></span></a>').join('')}
 function show(){
  view=null;const c=data()
  if(!c)return '<section class="paper zone lab23-shell"><h1>Рабочая лаборатория</h1><p>Учебные материалы ещё не подключены. Прогресс основного маршрута сохранён.</p><a class="btn" href="#trainer/home">К практике →</a></section>'
  const p=progress(c),requested=location.hash.split('/')[2],wanted=c.steps.findIndex(s=>s.id===requested),max=p.next<0?4:p.next,i=wanted<0||wanted>max?max:wanted,s=c.steps[i],r=p.rows[i]
  if(requested&&wanted!==i)history.replaceState(null,'',base+'/'+s.id)
  view={caseId:c.id,step:s.id,owner:lab23State.owner()}
  return '<section class="lab23-shell"><div class="crumb"><a href="#trainer/home">Практика</a> → Рабочая лаборатория</div><div class="world-page-head"><div><p class="world-eyebrow">РЕАЛЬНЫЙ УЧЕБНЫЙ СЦЕНАРИЙ · ТОЛЬКО СИНТЕТИЧЕСКИЕ ДАННЫЕ</p><h1>'+esc(c.title)+'</h1><p>'+esc(c.brief)+'</p></div><span class="world-tag">'+p.done+' из 5 спринтов</span></div><nav class="lab23-steps" aria-label="Спринты лаборатории">'+stepNav(c,p,i)+'</nav><div class="workspace lab23-work"><aside class="resources"><section class="paper book"><h3>Учебные файлы</h3><p>Сохрани в отдельной папке и работай в своей копии.</p>'+files(s)+'<small>Не используй файлы работодателя.</small></section></aside><div class="lessonbody"><section class="paper lab23-goal"><div class="world-tags"><span class="world-tag">Спринт '+(i+1)+' из 5</span><span class="world-tag">'+s.minutes+' мин</span><span class="world-tag">Не влияет на XP</span></div><h2>'+esc(s.title)+'</h2><p>'+esc(s.goal)+'</p>'+(typeof s.skillsNote==='string'?'<p><small>'+esc(s.skillsNote)+'</small></p>':'')+'<p class="lab23-tags">'+s.skills.map(k=>'<span>'+esc(names[k]||k)+'</span>').join('')+'</p>'+help(s,r)+'<p id="lab23-save-status" role="status"></p></section>'+submission(s,r)+reviewForm(s,r)+'<div class="lab23-next actions" id="lab23-next">'+(complete(s,r)?nextLink(c,i,p):'<small>Следующий спринт откроется после завершения этапа, включая самопроверку, если она предусмотрена.</small>')+'</div></div></div></section>'
 }
 function current(){
  const c=data(),v=view;if(!c||!v||v.owner!==lab23State.owner()||!route()||c.id!==v.caseId||!document.querySelector('.lab23-work'))return null
  const i=c.steps.findIndex(s=>s.id===v.step),p=progress(c),max=p.next<0?4:p.next
  return i>=0&&i<=max?{c,s:c.steps[i],i,p,v}:null
 }
 function say(t){const n=document.getElementById('lab23-save-status');if(n)n.textContent=t}
 function update(x,r){const n=document.getElementById('lab23-attempts');if(n)n.textContent='Попыток: '+r.attempts+' · '+label(x.s,r);const next=document.getElementById('lab23-next');if(next&&complete(x.s,r))next.innerHTML=nextLink(x.c,x.i,progress(x.c));const p=progress(x.c),tag=document.querySelector('.lab23-shell .world-page-head .world-tag');if(tag)tag.textContent=p.done+' из 5 спринтов';const nav=document.querySelector('.lab23-steps');if(nav)nav.innerHTML=stepNav(x.c,p,x.i)}
 function hint(level,d){const x=current();if(!x||!d?.isConnected)return false;const r=lab23State.hint(x.c.id,x.s.id,level,x.v.owner);if(!r){say('Не удалось сохранить факт открытия помощи. Проверь место в браузере.');d.open=false;return false}update(x,r);return true}
 function grade(){
  const x=current(),area=document.getElementById('lab23-input'),out=document.getElementById('lab23-feedback')
  if(!x||x.s.submission.type!=='table'||!area||!out)return
  const result=lab23Validator.check(area.value,x.s.submission)
  if(result.problem){out.className='warn';out.textContent=result.problem;return}
  const r=lab23State.submit(x.c.id,x.s.id,result.ok,x.v.owner)
  if(!r){out.className='warn';out.textContent='Таблица проверена, но сохранить отметку не удалось. Освободи место в браузере и повтори проверку.';return}
  out.className=result.ok?'check':'warn';out.innerHTML='<b>'+esc(result.msg)+'</b>'+(result.details.length?guide.table([['Тип','Ключ','Разбор'],...result.details]):'')+(result.ok?'<p>Значения подтверждены. Метод и обновление Excel проверь самостоятельно.</p>':'<p>Исправь источник или логику, а не отдельные итоговые числа.</p>')
  update(x,r)
 }
 function saveReview(mark){
  const x=current(),out=document.getElementById('lab23-review-status');if(!x||!out)return
  const note=document.getElementById('lab23-note').value,field=document.getElementById('lab23-minutes'),minutes=field.value===''?null:Number(field.value),checked=[...document.querySelectorAll('.lab23-review input[name=reviewed]:checked')].map(e=>e.value),choices=criteria(x.s),prior=row(x.c,x.s)
  if(mark&&choices.some(a=>!checked.includes(a.id))){out.textContent='Сначала проверь все пункты рубрики. Это твоя самооценка, без автоматической проверки.';return}
  if(mark&&x.s.submission.type==='table'&&prior.firstSuccess===null){out.textContent='Сначала проверь таблицу, затем отметь собственную самопроверку.';return}
  if(mark&&(x.s.submission.type==='reflection'||textForReflection(x.s))&&!note.trim()){out.textContent='Запиши короткое объяснение перед самопроверкой.';return}
  if(minutes!==null&&(!Number.isInteger(minutes)||minutes<0||minutes>1440)){out.textContent='Время укажи целым числом от 0 до 1440 минут.';return}
  const r=lab23State.review(x.c.id,x.s.id,{note,minutes,reviewed:checked,selfReviewed:prior.selfReviewed||mark},x.v.owner)
  if(!r){out.className='warn';out.textContent='Сохранить не удалось. Предыдущие отметки сохранены.';return}
  out.className='check';out.textContent=mark?'Самопроверка отмечена. Это не автоматическая оценка понимания.':'Заметка сохранена.';update(x,r)
 }
 function preview(){
  const c=data();if(!c)return ''
  const p=progress(c),count=lab23State.confirmed(mentor.read().lab23),self=lab23State.selfCount(mentor.read().lab23)
  return '<details class="paper goalFold lab23-preview"><summary>Рабочая лаборатория · '+p.done+' / 5 · проверено таблиц '+count+'</summary><p>'+esc(c.title)+' · Самопроверок отмечено '+self+'. Эти результаты не увеличивают 90 обязательных квестов или XP.</p><ul>'+c.steps.map((s,i)=>{const r=p.rows[i];return '<li><b>'+esc(s.title)+'</b><small>'+esc(label(s,r))+(r.successDay!==null?' · '+new Date(r.successDay*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC'}):'')+'</small><small>'+ (r.firstSuccess?'Проверялись значения по темам: ':'Темы задания (пока не доказаны): ')+esc(s.skills.map(k=>names[k]||k).join(', '))+'</small></li>'}).join('')+'</ul><p>Сайт не подтверждает, каким способом была построена книга, что обновление выполнено автоматически или насколько профессионально сформулировано заключение.</p><a class="btn" href="'+base+'">К лаборатории →</a></details>'
 }
 return {route,data,entry,show,hint,grade,saveReview,preview,progress}
})()
