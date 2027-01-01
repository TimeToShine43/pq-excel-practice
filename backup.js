const portable=(()=>{
 const stamp='practice.saved',previous='practice.previous',format='excel-pq',fields=['started','done','verified','quiz','hinted','transfer','independent']
 const keys=['pqCourse1','xlCourse1','fox-v1:guest','trophies-v1:guest','practice.theme',stamp,'pivot-1:guest','journal-1:guest','labs-1:guest','project-1:guest','mentor-1:guest']
 const now=()=>new Date().toISOString()
 const date=s=>s&&Number.isFinite(Date.parse(s))?new Date(s).toLocaleString('ru-RU'):'дата неизвестна'
 const touch=()=>localStorage.setItem(stamp,now())
 function check(ok){if(!ok)throw Error('invalid')}
 function course(rows,defs,legacy=false){
  check(Array.isArray(rows)&&rows.length===defs.length)
  rows.forEach((v,i)=>{
   check(v&&Array.isArray(v.steps)&&v.steps.length<=defs[i].length-4&&(legacy||v.steps.length===defs[i].length-4))
   check(v.steps.every(b=>typeof b==='boolean'||legacy&&b===null))
   for(const k of fields)check(typeof v[k]==='boolean'||legacy&&v[k]===undefined)
   for(const k of ['errors','misses'])check(Number.isSafeInteger(v[k])&&v[k]>=0||legacy&&v[k]===undefined)
   check(!v.verified||v.done)
  })
  return clean(rows,defs)
 }
 function parse(v){
  check(v?.format===format&&v.version===1&&typeof v.created==='string'&&Number.isFinite(Date.parse(v.created)))
  check(validGear(v.gear)&&['light','dark','system'].includes(v.theme))
  check(Array.isArray(v.ledger)&&new Set(v.ledger).size===v.ledger.length&&v.ledger.every(n=>Number.isInteger(n)&&n>=0&&n<prices.length))
  return {format,version:1,created:v.created,pq:course(v.pq,pqLessons),xl:course(v.xl,xlLessons),gear:v.gear,ledger:v.ledger,theme:v.theme,pivot:pivots.normalize(v.pivot),journal:journal.normalize(v.journal),labs:lab.normalize(v.labs),project:capstone.normalize(v.project),mentor:mentor.normalize(v.mentor)}
 }
 function guest(){
  const [pq,xl,fox,ledger,theme,time,pivot,timing,labs,project,training]=keys.map(k=>localStorage.getItem(k))
  return parse({format,version:1,mentor:mentor.normalize(training===null?undefined:JSON.parse(training)),project:JSON.parse(project)||undefined,labs:JSON.parse(labs)||undefined,journal:JSON.parse(timing)||undefined,pivot:JSON.parse(pivot)||undefined,created:time||new Date(0).toISOString(),pq:clean(JSON.parse(pq),pqLessons),xl:clean(JSON.parse(xl),xlLessons),gear:JSON.parse(fox)?.gear||[0,0,0,0],ledger:JSON.parse(ledger)||[],theme:theme||'dark'})
 }
 async function account(uid){
  await sync()
  check(user===uid&&!dirty&&!state.includes('Нет связи'))
  async function collect(table,short,defs){
   const rows=await request('/rest/v1/'+table+'?select=device,lessons&owner=eq.'+uid,null,token)
   const saved=safeRead(short+':'+uid,null)
   const group=new Map(rows.map(r=>[r.device,r.lessons]))
   if(saved&&(saved.dirty||!group.has(saved.device)))group.set(saved.device,saved.lessons)
   return merge([[],...group.values()],defs)
  }
  const [pq,xl]=await Promise.all([collect('pq_devices','pq',pqLessons),collect('excel_devices','xl',xlLessons)])
  check(user===uid&&!dirty)
  return parse({format,version:1,created:now(),mentor:mentor.read(),project:capstone.read(),labs:lab.read(),journal:journal.read(),pivot:pivots.read(),pq,xl,gear:worn,ledger:purchases,theme:localStorage.getItem('practice.theme')||'dark'})
 }
 function say(s){const e=document.getElementById('copyStatus');if(e)e.textContent=s}
 async function download(){
  try{
   say('Подготовка файла…')
   journal.snapshot();const v=user?await account(user):guest()
   v.created=now()
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'}))
   a.download='Excel-PQ-'+v.created.slice(0,19).replaceAll(':','-')+'.json'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   say('Файл подготовлен. Проверь папку загрузок.')
  }catch{say('Не удалось создать копию. Проверь хранилище браузера и синхронизацию.')}
 }
 function stats(v){
  const all=[...v.pq,...v.xl],n=k=>all.filter(x=>x[k]).length,wins=n('verified'),quiz=n('quiz'),xp=wins*100+quiz*20+campaign.bonus(all,v.pivot,v.labs,v.project)
  return {'Главы новеллы · прочитано':Object.values(v.mentor.novel.chapters).filter(r=>r.read).length,'Power Query':v.pq.filter(x=>x.done).length,'Excel 2016':v.xl.filter(x=>x.done).length,'В работе':Number(!!v.mentor.active),'Варианты':v.mentor.history.length,'Мини-проверки · верно':Object.values(v.mentor.mini24).filter(r=>r.success).length,'Лаборатория · таблицы':lab23State.confirmed(v.mentor.lab23),'Лаборатория · самопроверки':lab23State.selfCount(v.mentor.lab23),'Доп. самостоятельные упражнения':Object.values(v.mentor.transferPractice).filter(r=>r.firstSuccess!==null).length,'Без помощи в доп. упражнениях':Object.values(v.mentor.transferPractice).filter(r=>r.firstSuccess==='independent').length,'Проект':capstone.count(v.project),'DAX и SQL':lab.count(v.labs),'Сводные':pivots.count(v.pivot),'Продвинутые задачи':v.mentor.advanced.filter(r=>r[0]).length,'Закреплённые темы':v.mentor.recall.filter(r=>r[0]>0).length,'Шаги':all.flatMap(x=>x.steps).filter(Boolean).length,'Проверки':wins,'Самостоятельные':n('transfer'),'Повторения':quiz,'Уровень':1+Math.floor(xp/120),'Опыт':xp,'Монеты':Math.max(0,wins*30+quiz*10-v.ledger.reduce((s,j)=>s+prices[j],0)),'Покупки':v.ledger.filter(j=>j<8).length,'Победы':v.ledger.filter(j=>j>=8).length}
 }
 const rawSnapshot=()=>[...keys,previous].map(k=>localStorage.getItem(k))
 function apply(old,v,baseline=rawSnapshot()){
  const before=rawSnapshot()
  if(user||before.some((raw,i)=>raw!==baseline[i])||JSON.stringify(guest())!==JSON.stringify(old))throw Error('conflict')
  const values=[JSON.stringify(v.pq),JSON.stringify(v.xl),JSON.stringify({gear:v.gear,pending:false}),JSON.stringify(v.ledger),v.theme,now(),JSON.stringify(v.pivot),JSON.stringify(v.journal),JSON.stringify(v.labs),JSON.stringify(v.project),JSON.stringify(v.mentor)]
  // Fit shrinking values first. Each setItem is atomic; reverse successful writes
  // on quota failure, including the previous-copy key. Unrelated/private art keys
  // are not modified. Restore the exact previous bytes, not re-serialized state.
  const updates=keys.map((k,i)=>({k,old:before[i],next:values[i]}))
  updates.push({k:previous,old:before[keys.length],next:JSON.stringify(old)})
  updates.sort((a,b)=>(a.next.length-(a.old?.length??-a.k.length))-(b.next.length-(b.old?.length??-b.k.length)))
  const written=[]
  try{
   for(const r of updates){
    if(localStorage.getItem(r.k)!==r.old)throw Error('conflict')
    if(r.old===r.next)continue
    localStorage.setItem(r.k,r.next)
    written.push(r)
   }
   if(updates.some(r=>localStorage.getItem(r.k)!==r.next))throw Error('conflict')
  }catch(e){
   let conflict=e.message==='conflict',incomplete=false
   for(const r of written.reverse()){
    try{
     if(localStorage.getItem(r.k)!==r.next){conflict=true;continue}
     if(r.old===null)localStorage.removeItem(r.k)
     else localStorage.setItem(r.k,r.old)
    }catch{incomplete=true}
   }
   if(incomplete)throw Error('incomplete')
   if(conflict)throw Error('conflict')
   throw e
  }
  try{sessionStorage.setItem('practice.imported','1')}catch{}
  location.reload()
 }
 async function preview(file){
  if(user)return
  try{
   if(file)check(file.size<=262144)
   const baseline=rawSnapshot()
   const raw=JSON.parse(file?await file.text():baseline[keys.length])
   check(!user)
   const old=guest(),legacy=raw?.pq===1&&raw.version===undefined&&raw.format===undefined
   const v=legacy?{...old,pq:course(raw.data,pqLessons,true)}:parse({...raw,mentor:raw.mentor===undefined?old.mentor:{...raw.mentor,novel:raw.mentor.novel===undefined?old.mentor.novel:raw.mentor.novel},project:raw.project===undefined?old.project:raw.project,labs:raw.labs===undefined?old.labs:raw.labs,journal:raw.journal===undefined?old.journal:raw.journal,pivot:raw.pivot===undefined?old.pivot:raw.pivot})
   const a=stats(old),b=stats(v)
   const warning=(!legacy&&Date.parse(old.created)>Date.parse(v.created)?'Копия старше текущего сохранения. ':'')+(Object.keys(a).some(k=>a[k]>b[k])?'Некоторые показатели уменьшатся.':'')
   const d=document.createElement('dialog')
   d.className='copyBox';d.setAttribute('aria-labelledby','copyTitle')
   d.innerHTML=`<h2 id="copyTitle">${file?'Импорт прогресса':'Вернуть предыдущую копию?'}</h2>
   <small>${legacy?'Старый формат · только Power Query':Date.parse(v.created)?date(v.created):'Дата неизвестна'}</small>
   <table><thead><tr><th>Показатель</th><th>Сейчас</th><th>После</th></tr></thead><tbody>${Object.keys(a).map(k=>'<tr><th>'+k+'</th><td>'+a[k]+'</td><td>'+b[k]+'</td></tr>').join('')}</tbody></table>
   <strong>${warning}</strong><p>${legacy?'Заменятся отметки Power Query.':'Заменятся курсы из файла, герой и тема.'} Текущая версия останется в браузере до следующей замены. Несохранённые ответы в полях будут очищены.</p>
   <div class="actions"><button class="btn" autofocus>Отмена</button><button class="btn primary">${file?'Заменить прогресс':'Восстановить'}</button></div>`
   document.body.append(d);d.onclose=()=>d.remove()
   d.querySelector('button').onclick=()=>d.close()
   d.querySelector('.primary').onclick=()=>{d.close();try{apply(old,v,baseline)}catch(e){
    say(e.message==='conflict'?'Данные изменились во время переноса. Проверь прогресс в других вкладках и заново открой копию.':e.message==='incomplete'?'Восстановить все прежние записи не удалось. Сохрани исходный JSON и проверь прогресс перед повторным импортом.':'Замена прервана. Проверь доступ к хранилищу и свободное место в браузере.')
   }}
   say('');d.showModal()
  }catch{say('Не удалось прочитать копию. Выбери JSON практикума до 256 КБ поддерживаемой версии. Прогресс не изменён.')}
 }
 function panel(){
  let saved='',undo=false,msg=''
  try{
   saved=localStorage.getItem(stamp);undo=!!localStorage.getItem(previous)
   if(sessionStorage.getItem('practice.imported')){msg='Прогресс восстановлен.';sessionStorage.removeItem('practice.imported')}
  }catch{msg='Хранилище браузера недоступно.'}
  return `<section class="paper copyBox"><div class="flex"><h2>Перенос прогресса</h2><small>${user?'Аккаунт':saved?'Сохранено на этом ПК · '+date(saved):'В этом браузере'}</small></div>
  <p>Один файл для Excel, Power Query, сводных, DAX, SQL, проекта, маршрута и героя. В копию входят отмеченные шаги, продвинутые и дополнительные самостоятельные задачи, отметки лаборатории и её короткие заметки, повторения, ошибки, награды и сюжетные отметки новеллы. Личные изображения не входят в копию. Рабочие таблицы и тексты ответов остаются за её пределами.</p>
  <small>${user?'Через аккаунт синхронизируются базовые Excel и Power Query. Сводные, DAX, SQL, проекты, продвинутые и дополнительные задания, лаборатория, герой, сюжет новеллы, повторения и таймер берутся из этого браузера для текущего аккаунта. Для импорта выйди из аккаунта: он восстановит гостевой профиль, не облачные данные.':'В гостевом режиме прогресс хранится только здесь. Скачай копию и импортируй её в гостевой профиль другого ПК. Перед очисткой браузера сохрани свежий файл. Личный арт устанавливается отдельным набором.'}</small>
  <div class="actions"><button class="btn primary" onclick="portable.download()">Скачать JSON</button>
  ${user?'':'<input type="file" id="copyFile" hidden accept=".json,application/json" onchange="if(this.files.length)portable.preview(this.files[0]);this.value=\'\'"><button class="btn" onclick="document.getElementById(\'copyFile\').click()">Импортировать</button>'+(undo?'<button class="btn" onclick="portable.preview()">Вернуть предыдущую копию</button>':'')}</div><div role="status" id="copyStatus">${msg}</div></section>`
 }
 window.addEventListener('storage',e=>{if(!user&&e.key===previous)location.reload()})
 // Local guest transfer uses the same validated snapshot/normalizers as JSON backups.
 return {panel,preview,download,touch,guest,parse,stats,course}
})()
