const trainer=(()=>{
 const tabs=[['home','Маршрут'],['run','Тренировка'],['office','Поручение'],['repeat','Повторение'],['skills','Навыки'],['final','Выпускной проект']]
 const route=()=>tabs.some(([p])=>location.hash==='#trainer/'+p)
 const modes=['Тренировка','Рабочее поручение','Испытание недели']
 let ticking=0,jobSeed=0,owner=null,worker=null
 const time=()=>Math.floor(Date.now()/1000)
 const format=n=>n.toLocaleString('ru-RU')
 function update(fn){
  const v=mentor.read()
  if(!v.active||v.active.seed!==jobSeed||owner!==user)return false
  fn(v.active,v);return mentor.write(v)
 }
 function pause(){
  if(!ticking)return
  const sec=Math.max(0,time()-ticking);ticking=0
  update(a=>a.seconds+=sec);tick()
 }
 function toggle(){if(ticking)pause();else{ticking=time();tick()}}
 function tick(){
  const t=document.getElementById('workTime'),v=mentor.read().active
  if(!t||!v)return
  const s=v.seconds+(ticking?Math.max(0,time()-ticking):0)
  t.textContent=mentor.clock(s)+(s>=1500?' · можно сделать перерыв':'')
  document.getElementById('workToggle').textContent=ticking?'Пауза':'Начать отсчёт'
 }
 setInterval(()=>{if(ticking)tick()},1000)
 window.addEventListener('pagehide',pause)
 function leave(){pause();if(worker)worker.terminate();worker=null}
 function start(mode){
  const v=mentor.read()
  if(v.active)return
  const level=mode===2?2:Number(document.getElementById('difficulty').value)
  const seed=mode===2?mentor.weeklySeed():100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000
  if(v.history.some(a=>a.seed===seed)){document.getElementById('trainerStatus').textContent='Такой вариант уже выполнен. Выбери другой.';return}
  v.active={seed,level,mode,kind:mode===2?0:Number(document.getElementById("workKind").value),seconds:0,date:mentor.today(),hint:0,misses:0,first:null}
  if(mentor.write(v)){render();toggle()}
 }
 function abandon(){
  if(!confirm('Закрыть текущий вариант? Время и попытки этого варианта будут удалены. Завершённые работы сохранятся.'))return
  leave();const v=mentor.read();v.active=null;if(mentor.write(v))render()
 }
 function setup(office){
  const {v,level}=mentor.plan(),done=v.history.some(a=>a.seed===mentor.weeklySeed())
  const labels=['Два склада без дублей','Повторные операции','Три склада и очистка кодов','Четыре склада с разными заголовками','Большая выгрузка из четырёх складов']
  return `<section class="zone paper"><small>${office?'Входящие · отдел учёта':'Генератор Excel 2016'}</small><h2>${office?'Сверка остатков к планёрке':'Собери отчёт на новых данных'}</h2><p>${office?'Срок — 25 минут. Подготовь отчёт, проверь общую сумму и сдай таблицу. Метод выбирай сам. Таймер можно поставить на паузу.':'Одна книга с отдельными листами по складам. Каждый раз меняются операции, количество и состав пар.'}</p>
  <label for="workKind">Вид отчёта</label><select id="workKind">${assignments.jobs.map(([label],i)=>'<option value="'+i+'">'+label+'</option>').join('')}</select>
  <label for="difficulty">Сложность</label><select id="difficulty">${labels.map((t,i)=>`<option value="${i}" ${(office?Math.max(2,level):level)===i?'selected':''}>${i+1} · ${format(factory.sizes[i])} строк · ${t}</option>`).join('')}</select>
  <small>Рекомендуем уровень ${level+1}. Учитываются самостоятельные решения, время, ошибки и подсказки последней работы. Для большой книги понадобится больше памяти.</small>
  <div class="actions"><button class="btn primary" onclick="trainer.start(${+office})">${office?'Принять поручение':'Создать вариант'}</button></div></section>
  <section class="zone paper"><h2>Испытание недели</h2><p>Три склада · 2 500 строк. Сдай с первой попытки, чтобы открыть оформление «Золотая башня». Новый вариант каждый понедельник.</p>${done?'✓ На этой неделе выполнено.':'<button class="btn" onclick="trainer.start(2)">Начать испытание</button>'}</section>`
 }
 function work(a){
  const x=factory.exercise(a),h=x.table[0]
  jobSeed=a.seed;owner=user
  return `<section class="zone paper"><div class="flex"><small>${modes[a.mode]} · № ${a.seed}</small><div class="workTimer"><b id="workTime">${mentor.clock(a.seconds)}</b><button id="workToggle" class="btn" onclick="trainer.toggle()">Начать отсчёт</button></div></div>
  <h2>${assignments.jobs[a.kind][0]}</h2>
  ${a.mode===1?'<section class="briefMail"><b>От руководителя · к планёрке через 25 минут</b><p>'+assignments.jobs[a.kind][1]+'</p><small>Пришли одну таблицу и будь готов объяснить метод проверки.</small></section>':''}
  <p>${format(x.n)} строк · ${x.sources.join(' / ')}. ${a.kind>=3?(a.mode===1?'':assignments.jobs[a.kind][1]):a.kind===1?'Собери одну строку на каждое назначение по всем ПДМ вместе. Отдельно покажи суммы по складам и общий итог «Всего».':a.kind===2?'Для каждой пары ПДМ и назначения сравни Север с суммой всех остальных складов. Разница = Остальные − Север. Сохрани пары без одной из сторон. Пропущенное количество замени нулём.':'Одна строка результата на каждую пару ПДМ и назначения. Суммируй количество отдельно по складам. Для отсутствующего остатка поставь 0 и рассчитай «Всего».'}</p>
  <p>${a.level?'Номер операции уникален во всей сети. Повторные копии исключи из итогов. Для журнала сохрани также исходный счётчик. ':''}${a.level>=2?'«Код» и «ПДМ» означают одно поле. Убери пробелы по краям кода и назначения. Приведи ПДМ к верхнему регистру.':''}</p>
  <div class="actions"><button id="getBook" class="btn primary" onclick="trainer.download()">Скачать XLSX</button><button class="btn" onclick="window.print()">Печать / PDF</button></div><div id="bookStatus" role="status"></div>
  ${a.kind>=3?assignments.hints(a):`<details class="guide" ontoggle="trainer.hint(this)"><summary>Подсказка по шагам · учитывается</summary><ol><li>Создай подключение к таблице каждого листа. При необходимости переименуй Код в ПДМ до добавления запросов.</li><li>Добавь запросы. Удали дубли по Операции. Обработай текстовые поля, проверь числовой тип количества.</li><li>Удали Операцию. ${a.kind===1?'Удали также ПДМ. ':''}Выдели Склад и разверни его через «Сводный столбец» с суммой Количества. Замени null на 0.</li><li>${a.kind===2?'Сложи все столбцы, кроме ключей и Севера, в Остальные. Вычисли [Остальные] - [Север]. Скрой вспомогательные столбцы.':'Добавь столбец Всего с выражением '+x.sources.map(t=>'['+t+']').join(' + ')+'.'}</li></ol></details>`}
  <small id="hintNote">${a.hint?'Подсказка использована.':'Пока без подсказки.'}</small></section>
  <section class="zone paper"><h2>Проверка результата</h2>${!a.mode?`<p>После удаления дублей останется ${format(x.n-x.copies)} операций. После группировки строк — ${x.table.length-1}.</p>`:''}
  <p>Скопируй таблицу без строки общих итогов. Заголовки должны совпадать, порядок столбцов свободный.</p>
  <div class="fieldChips">${h.map(t=>'<span>'+t+'</span>').join('')}</div>
  ${book.field("workInput")}<textarea id="workInput" rows="6" aria-label="Результат сверки" placeholder="Вставь строки из Excel вместе с заголовками" oninput="document.getElementById('workResult').textContent=''"></textarea>
  <div class="actions"><button id="checkWork" class="btn primary" onclick="trainer.submit()">Сдать отчёт</button><button class="btn" onclick="trainer.abandon()">Закрыть вариант</button></div>
  <small>Таблица проверяется в браузере. В JSON попадут номер варианта и показатели работы. Сохрани свою книгу отдельно.</small>
  <div id="workResult" role="status"></div></section>`
 }
 function hint(el){if(el.open&&el.isConnected&&update(a=>a.hint=1))document.getElementById('hintNote').textContent='Подсказка использована.'}
 function download(){
  const btn=document.getElementById('getBook'),msg=document.getElementById('bookStatus'),job=mentor.read().active
  if(!job||job.seed!==jobSeed)return
  btn.disabled=true;msg.textContent='Создаю книгу…'
  worker=new Worker('workbook-worker.js')
  function stop(s){worker?.terminate();worker=null;btn.disabled=false;msg.textContent=s}
  worker.onerror=()=>stop('Не удалось собрать книгу. Обнови страницу или выбери меньший объём.')
  worker.onmessage=({data})=>{
   if(data.sheet){msg.textContent='Готово листов — '+data.sheet;return}
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([data.result],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
   a.download='Stock-'+job.seed+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);stop('Книга подготовлена. Проверь папку загрузок.')
  }
  worker.postMessage(job)
 }
 function submit(){
  const v=mentor.read(),a=v.active,out=document.getElementById('workResult')
  if(!a||a.seed!==jobSeed||owner!==user){out.textContent='Вариант изменился. Обнови страницу.';return}
  const x=factory.exercise(a),s=document.getElementById('workInput').value
  const res=guide.auditTable(s,x.table,a.kind===1||a.kind>=5?[0]:[0,1],a.kind===11?1:a.kind>=3?-1:x.table[0].length-1)
  out.className='warn'
  if(res.problem){if(s.trim())update(j=>{j.misses++;j.first??=0});out.textContent=res.problem;return}
  const pct=Math.floor(100*res.matched/Math.max(x.table.length-1,s.split(/\r?\n/).filter(t=>t.trim()).length-1))
  if(!res.ok){
   update(j=>{j.misses++;j.first??=pct})
   out.textContent='Совпадение · '+pct+'%. '+res.msg+' '+res.advice+' Исправь таблицу и сдай ещё раз.'
  }else{
   pause()
   if(!update((j,state)=>{j.first??=100;j.date=mentor.today();state.unlocked|=1;if(j.mode===1&&!j.hint)state.unlocked|=2;if(j.mode===2&&!j.misses)state.unlocked|=4;state.history.unshift(j);state.history.length=Math.min(100,state.history.length);state.active=null}))return
   const r=mentor.read().history[0]
   const result=document.querySelector('#workArea')
   result.innerHTML=`<section class="zone paper lead"><small>Отчёт № ${a.seed} принят</small><h2>Строки совпали · ${x.table.length-1} из ${x.table.length-1}</h2><p>Общий остаток — ${format(x.sum)}. Удалено копий — ${format(x.copies)}.</p><p>Первая проверка — ${r.first}%. Попыток — ${r.misses+1}. Время — ${mentor.clock(r.seconds)}. ${r.hint?'С подсказкой.':'Без подсказки.'}</p><p>${r.seconds>1500?'Работа заняла больше 25 минут. Проверь, какие шаги можно повторно использовать.':r.misses?'Сравни первую версию с итогом и запомни, на каком этапе изменились суммы.':'Попробуй обновить запрос на следующей выгрузке.'}</p><div class="actions"><a class="btn primary" href="#trainer/skills">Мои результаты</a><button class="btn" onclick="render()">Новый вариант</button></div></section>${mentor.room()}`
   scrollTo(0,0);return
  }
  out.scrollIntoView({block:'nearest'})
 }
 function show(){
  const k=location.hash.split('/')[1],active=mentor.read().active
  if(k==='home')return world.practice()
  document.title=tabs.find(([p])=>p===k)[1]+' · Практикум'
  document.querySelector('#courses .selected')?.classList.remove('selected')
  return `<div class="trainer"><header class="trainerHead"><h1>Практика</h1><a href="#progress/0">Сохранения →</a></header><div class="workTabs">${tabs.map(([p,t])=>`<a href="#trainer/${p}" ${k===p?'aria-current="page"':''}>${t}</a>`).join('')}</div><div id="trainerStatus" role="status"></div><div id="workArea">${k==='final'?diploma.show():k==='home'?mentor.home():k==='skills'?mentor.skills():k==='repeat'?mini24.panel()+mentor.schedule():active?(active.mode!==2&&(k==='office')!==(active.mode===1)?'<section class="zone paper"><h2>Есть незавершённый вариант</h2><p>Чтобы начать другую работу, заверши или закрой текущую.</p><div class="actions"><a class="btn primary" href="#trainer/'+(active.mode===1?'office':'run')+'">К варианту № '+active.seed+'</a><button class="btn" onclick="trainer.abandon()">Закрыть вариант</button></div></section>':work(active)):setup(k==='office')}</div></div>`
 }
 return {route,leave,show,submit,start,abandon,hint,toggle,download}
})()
