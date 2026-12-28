const paths=['M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M9 4V3H15V6H9ZM8 5H5V21H19V5H16M8 13L11 16L16 10','M3 3V21H22M8 16V11M13 16V6M18 16V9','M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14',
'M3 5Q3 2 12 2T21 5Q21 8 12 8T3 5V19Q3 22 12 22T21 19V5M3 12Q3 15 12 15T21 12',
'M4 4H20V20H4ZM4 9H20M10 9V20M4 14H20',
'M9 9H21V21H9ZM15 6V3H3V15H6M13 13L17 17M13 17L17 13',
'M3 4H9V10H3ZM15 4H21V10H15ZM9 16H15V22H9ZM6 10V13H18V10M12 13V16',
'M15 12A6 6 0 1 1 3 12A6 6 0 1 1 15 12M21 12A6 6 0 1 1 9 12A6 6 0 1 1 21 12',
'M3 21V13H7V21ZM10 21V8H14V21ZM17 21V3H21V21Z',
'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14','M9 6L15 12L9 18','M4 15V20H20V15M12 3V15M7 10L12 15L17 10','M5 12L10 17L20 6','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12','M7 5L18 12L7 19Z']
const icon=i=>`<svg viewBox="0 0 24 24" fill="${i===15?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const colors=['dcf5ea148359','e5efff3879cd','f0e9ff8853cd','fff0ddcc7922','def6f6288e95','fce5ebc74b69']
const names=['Уроки','Практика','Прогресс','Повторение'],routes=['home','practice','progress','review','lesson','hero','shop','arena','duel','solo'],main=document.querySelector('main')
let data=clean(safeRead(key,blank())),id=0,page=0
function go(p,i=id){location.hash=prefix()+routes[p]+'/'+i}
const num=i=>'0'+(i+1),count=()=>data.filter(x=>x.done).length,line=()=>`<div class="line"><div style="width:${count()/6*100}%"></div></div>`,dl=i=>`<a class="btn" href="${excel?'Excel':'Case'}_${num(i)}.xlsx" download>${icon(12)}Скачать данные</a>`,btn=(t,f,c='primary')=>`<button class="btn ${c}" onclick="${f}">${t}</button>`
const stages=[4,1,9,3],stageNames=['Урок','Проверка','Самостоятельно','Повторение']
const courseTitle=()=>excel?'Excel 2016':'Power Query'
const linkTo=(p,i=id)=>'#'+prefix()+routes[p]+'/'+i
const stageDone=(x,p)=>p===4?x.done||x.steps.filter(Boolean).length===lessons[data.indexOf(x)].length-4:p===1?x.verified:p===9?x.transfer:x.quiz
const nextStage=i=>{const x=data[i];if(x.transfer&&!x.quiz&&x.done)return 3;if(x.verified&&!x.transfer)return 9;if(!x.done&&x.steps.filter(Boolean).length===lessons[i].length-4)return 1;if(x.done&&!x.verified)return 1;if(x.done&&!x.quiz)return 3;return 4}
function resume(){
 let i=data.findIndex(x=>!x.done&&x.started)
 if(i<0)i=data.findIndex(x=>x.verified&&(!x.transfer||!x.quiz))
 if(i<0)i=data.findIndex(x=>!x.done)
 if(i<0)i=data.findIndex(x=>!x.verified);return i<0?0:i
}
function titleIcon(i){
 const color=colors[i];return `<span class="icon" style="background:#${color.slice(0,6)};color:#${color.slice(6)}">${icon(i+4)}</span>`
}
function overview(){
 const i=resume(),x=data[i],p=nextStage(i),[title,desc,m]=lessons[i],steps=x.steps.filter(Boolean).length
 const done=data.every(v=>v.verified&&v.transfer&&v.quiz)
 let lead=done?'Весь курс пройден':p===9?'Самостоятельная работа':p===3?'Повторение':p===1?'Проверка таблицы':x.started?'Продолжить урок':'Начать урок'
 let t=done?'Все шесть тем пройдены':p===9?exercise(i).name:title
 let d=done?'Можно повторить любую тему или проверить себя на арене.':p===9?'Реши похожую задачу на новых данных. Попробуй начать без подсказки.':p===1?'Вставь готовую таблицу из книги урока. Проверь строки и итоговые значения.':p===3?'Ответь на короткий вопрос, чтобы закрепить материал.':desc
 return `<div class="flex intro"><h1>Мои уроки</h1><div class="meter">${count()} из 6 пройдено ${line()}</div></div>
 <section class="hero quest">${landscape(dress(totals()))}<div class="meta"><span class="tag">${courseTitle()} · ${done?'Финиш':'Урок '+num(i)}</span>${done?'':icon(10)+(p===3?'2 мин':p===1?'5 мин':p===9?'20–25 мин':m+' мин')}</div><h2>${t}</h2><p>${d}</p>
 <div class="actions">${btn((done?'':icon(15))+(done?'Мой прогресс':lead+(p===3?'':' с таймером')),done?'go(2)':(p===3?'go':'journal.launch')+'('+p+','+i+')')}${done?btn('На арену','go(7)',''):p===4?dl(i):btn('К уроку','go(4,'+i+')','')}</div></section>
 ${mentor.strip()}<div class="flex"><h2>План курса</h2><span class="muted">6 тем · 12 занятий</span></div>
 <div class="panel syllabus">${lessons.map(([name,_,min],j)=>{
 const a=data[j],active=j===i&&!done,doneAll=a.verified&&a.transfer&&a.quiz,stage=nextStage(j)
 return `<div class="topic ${active?'now':''}"><a href="${linkTo(4,j)}">${titleIcon(j)}<span class="grow"><small>Урок ${num(j)} · ${min} мин</small><strong>${name}</strong></span></a>
 <div class="shortcuts">${stages.map((s,k)=>`<a href="${linkTo(s,j)}" class="${stageDone(a,s)?'complete':''}" title="${stageNames[k]} · ${name}" aria-label="${stageNames[k]}, урок ${num(j)}${stageDone(a,s)?', выполнено':''}">${icon(stageDone(a,s)?13:[0,1,5,3][k])}<span>${['Урок','Проверка','Самостоятельно','Повторение'][k]}</span></a>`).join('')}</div>
 <a class="topicEnd" href="${linkTo(doneAll?4:stage,j)}"><span>${doneAll?'Завершено':a.done?stageNames[stages.indexOf(stage)]:a.started? 'Шаги '+a.steps.filter(Boolean).length+'/'+(lessons[j].length-4):active?'Начать':'Открыть'}</span>${icon(11)}</a></div>`
 }).join('')}</div><div class="legend">${stageNames.map((t,k)=>'<span>'+icon([0,1,5,3][k])+t+'</span>').join('')}</div>
 ${capstone.mini()}<div class="flex footgame"><a href="${linkTo(5)}">Мой герой</a><a href="${linkTo(6)}">Лавка</a><a href="${linkTo(7)}">Арена</a></div>`
}
function headUnit(){
 return `<div class="crumb"><a href="${linkTo(0)}">Все уроки</a>${icon(11)}<span>${courseTitle()}</span>${icon(11)}<span>Урок ${num(id)}</span></div><div class="unitTitle"><h1>${lessons[id][0]}</h1><div class="change">${select()}</div></div>
 <div class="stageTabs">${stages.map((p,j)=>`<a href="${linkTo(p)}" class="${page===p?'present':''}" ${page===p?'aria-current="page"':''}><span class="${stageDone(data[id],p)?'passed':''}">${stageDone(data[id],p)?icon(13):j+1}</span>${stageNames[j]}</a>`).join('')}</div>`
}
function sheetName(solo){return solo?exercise().file:(excel?'Excel':'Case')+'_'+num(id)+'.xlsx'}
function filePanel(solo=false){
 const name=sheetName(solo),a=exercise(),table=solo?a.table:results[id],area=solo?a.area:xlAreas[id]
 return `<aside class="resources"><div class="paper book"><div class="fileTitle">${icon(5)}<strong>${solo?'Новая книга':'Книга урока'}</strong></div><p>${name}</p><a class="btn primary" href="${name}" download>${icon(12)}Скачать XLSX</a>
 <div class="send"><strong>Что сдавать</strong><p>${excel?'Лист «Итог» · <b>'+area+'</b>':'Результат запроса на листе Excel'}<br> Включи заголовки столбцов.</p>
 <small>Строк данных — ${table.length-1} · Столбцов — ${table[0].length}</small></div>
 ${page===1?'<a class="back" href="'+linkTo(4)+'">Вернуться к шагам</a>':btn('Печать / PDF','window.print()','outline')}</div>
 ${page===4?`<details class="paper why"><summary>Зачем этот навык?</summary><p>${a.why}</p></details>`:''}</aside>`
}
function stepInfo(){
 const total=lessons[id].length-4,marked=data[id].steps.filter(Boolean).length
 return `<div class="flex"><strong>Шаги урока</strong><small>${marked} из ${total}</small></div><div class="track"><div style="width:${100*marked/total}%"></div></div>`
}
function walkthrough(){
 const [t,d,m,...parts]=lessons[id],x=data[id];parts.pop()
 const current=parts.findIndex((v,i)=>!x.steps[i])
 return headUnit()+`<div class="workspace guided">${filePanel()}<div class="lessonbody"><div class="paper aim"><div class="flex"><h2>Задача</h2><span class="meta">${icon(10)}${m} минут</span></div><p>${d}</p>
 <div class="prep">${excel?'Скачай книгу и заполни жёлтые ячейки листа «Итог». Формулы приведены для русского Excel 2016.':id&&id!==4?'Скачай книгу, щёлкни внутри таблицы и выбери «Данные» → «Из таблицы» или «Из таблицы/диапазона».':'Скачай книгу и открой её в Excel 2016.'}</div></div>
 <div class="paper steps"><div id="stepInfo">${stepInfo()}</div>
 ${parts.map(([name,text,check,formula],j)=>`<section class="instruction ${x.steps[j]?'marked':''}" id="step${j}"><button class="stepTitle" aria-controls="body${j}" aria-expanded="${current===j}" onclick="toggleStep(${j})"><span class="number">${x.steps[j]?icon(13):j+1}</span><span class="grow">${name}</span>${icon(11)}</button>
 <div class="stepBody" id="body${j}" ${current===j?'':'hidden'}><p>${text}</p>${formula?`<details class="formula"><summary>Показать формулу</summary><code>${formula.replaceAll('<','&lt;')}</code><button class="copy" onclick="copyFormula(this)">Скопировать формулу</button></details>`:''}
 ${guide.step(j)}<div class="checkpoint"><b>Сверь результат</b><div>${check}</div></div><button class="btn mark ${x.steps[j]?'':'primary'}" onclick="markStep(${j})">${x.steps[j]?'Снять отметку':icon(13)+'Шаг выполнен'}</button></div></section>`).join('')}
 <div class="stepEnd"><button onclick="expandSteps()" id="expandSteps">Развернуть все шаги</button>${btn('К проверке','go(1)',current<0?'primary':'')}</div></div>
 <small class="autoNote">Отметки шагов сохраняются ${user?'в аккаунте':'в этом браузере'}. После перерыва откроется первый незавершённый шаг.</small></div></div>`
}
function toggleStep(j,open){
 const b=document.getElementById('body'+j);b.hidden=open===undefined?!b.hidden:!open
 b.previousElementSibling.setAttribute('aria-expanded',String(!b.hidden))
 document.getElementById('expandSteps').textContent=document.querySelector('.stepBody[hidden]')?'Развернуть все шаги':'Свернуть все шаги'
}
function expandSteps(){const open=!!document.querySelector('.stepBody[hidden]');lessons[id].slice(3,-1).forEach((_,i)=>toggleStep(i,open))}
function markStep(j){
 const val=!data[id].steps[j];data[id].steps[j]=val;start(id)
 const root=document.getElementById('step'+j)
 root.classList.toggle('marked',val);root.querySelector('.number').innerHTML=val?icon(13):j+1
 const b=root.querySelector('.mark');b.classList.toggle('primary',!val);b.innerHTML=val?'Снять отметку':icon(13)+'Шаг выполнен'
 document.getElementById('stepInfo').innerHTML=stepInfo()
 updateLabels()
 if(val&&coach.marked(j))return; if(!val){document.querySelector('.stepEnd .btn').classList.remove('primary');return}
 toggleStep(j,false)
 let next=lessons[id].slice(3,-1).findIndex((_,k)=>!data[id].steps[k])
 if(next>=0)toggleStep(next,true)
 const target=next<0?document.querySelector('.stepEnd .btn'):document.querySelector('#step'+next+' .stepTitle')
 if(next<0)target.classList.add('primary')
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})
 if(next>=0)document.getElementById('step'+next).scrollIntoView({block:'nearest'})
}
async function copyFormula(b){
 try{await navigator.clipboard.writeText(b.previousElementSibling.textContent);b.textContent='Скопировано'}catch{b.textContent='Выдели формулу и скопируй вручную'}
}
const scratchAnswers=new Map()
function answerKey(){return [user||'guest',excel,page,id].join(':')}
function draftChanged(){
 const v=document.getElementById('input').value
 if(v)scratchAnswers.set(answerKey(),v);else scratchAnswers.delete(answerKey())
 const rows=v.trim().split(/\r?\n/).filter(Boolean)
 document.getElementById('summaryRows').textContent=rows.length?'Строк без заголовка — '+(rows.length-1):'Можно вставить данные через Ctrl + V'
 const f=document.getElementById('feedback');f.innerHTML='';f.className=''
}
function submitSheet(){
 const solo=page===9,a=exercise(),table=solo?a.table:results[id],x=data[id]
 return headUnit()+`<div class="workspace">${filePanel(solo)}<div class="lessonbody">
 ${solo?`<section class="paper aim"><div class="meta">Самостоятельная работа · 20–25 минут</div><h2>${a.name}</h2><p>${a.text}</p>
 <details class="why" ontoggle="recordHint(this)"><summary>Подсказка по методу</summary><p>${a.hint}</p></details><small id="hintStatus">${x.transfer?x.independent?'Решено без подсказки':'Решено с подсказкой':x.hinted?'Подсказка уже открывалась.':'Открытие подсказки учитывается в прогрессе.'}</small></section>`:''}
 <section class="paper submitCard"><h2>${solo?'Проверить самостоятельную работу':'Проверить таблицу урока'}</h2><p>${excel?'Скопируй '+(solo?a.area:xlAreas[id])+' с листа «Итог».':'В редакторе нажми «Закрыть и загрузить». Скопируй таблицу с листа Excel.'} Заголовки должны совпадать с образцом.</p>
 <div class="sample">${table[0].map((h,i)=>'<span><small>'+String.fromCharCode(i+65)+'</small>'+h+'</span>').join('')}</div>
 <div class="noprint"><textarea id="input" rows="5" spellcheck="false" aria-label="Таблица из Excel" placeholder="Вставь сюда таблицу вместе с заголовками" oninput="draftChanged()"></textarea>
 <div class="flex"><small id="summaryRows">Можно вставить данные через Ctrl + V</small><button class="erase" onclick="document.getElementById('input').value='';draftChanged()">Очистить</button></div>
 <div class="actions">${btn('Проверить решение','validateSheet()')}<label class="btn filePick">Загрузить CSV<input type="file" accept=".csv,.tsv,.txt" onchange="upload(this)"></label></div>
 <div id="feedback" aria-live="polite"></div><small>Проверяются значения, а не формулы. Таблица остаётся в этой вкладке.</small>
 ${solo?'':`<details class="answerTable"><summary>Сравнить с эталоном</summary><div class="scroll"><table>${table.map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')}</table></div></details>
 ${x.verified?'<div class="check">Таблица уже проверена.</div>':x.done?'<small>Урок отмечен вручную. Для автоматической проверки вставь результат выше.</small>':btn('Отметить урок без проверки','finish(false)','manual')}`}</div></section>
 ${solo?'':`<div class="paper extra"><small>Отдельное занятие · другая книга</small><h3>${a.name}</h3>${soloLink()}</div>`}</div></div>`
}
function recordHint(el){
 if(el.open&&el.isConnected&&page===9&&!data[id].hinted&&!data[id].transfer){data[id].hinted=true;save();document.getElementById('hintStatus').textContent='Подсказка открыта. Продолжай решение.'}
}
function transferDraft(){
 const dest=page===1?9:1
 const k=[user||'guest',excel,dest,id].join(':')
 if(scratchAnswers.has(k)&&!confirm('На другом этапе уже есть черновик. Заменить его этой таблицей?'))return
 scratchAnswers.set(k,document.getElementById('input').value)
 scratchAnswers.delete(answerKey());go(dest)
}
function updateLabels(){
 document.querySelectorAll('.stageTabs a span').forEach((el,k)=>{
 const ok=stageDone(data[id],stages[k]);el.classList.toggle('passed',ok);el.innerHTML=ok?icon(13):String(k+1)
 })
}
function validateSheet(){
 draftChanged()
 const value=document.getElementById('input').value
 const wrongStage=page===9?compare(value,id).length===0:audit(value,exercise())===null
 if(wrongStage){
 const msg=document.getElementById('feedback')
 msg.className='warn'
 msg.innerHTML=(page===9?'Это правильный результат из книги урока. Для самостоятельной работы нужна новая книга.':'Это правильная таблица для самостоятельной работы. Сейчас открыта проверка урока.')+'<div class="actions">'+btn('Перенести таблицу','transferDraft()')+'</div>'
 msg.scrollIntoView({block:'nearest'});return
 }
 if(page===9)checkSolo();else check()
 guide.feedback()
 const f=document.getElementById('feedback')
 if(f.className==='check'){mentor.record('attempt');journal.finish();scratchAnswers.delete(answerKey());updateLabels();document.querySelector('.manual')?.remove()}
 f.scrollIntoView({block:'nearest'})
}
function recap(){
 const q=lessons[id].at(-1)
 return headUnit()+`<section class="paper recap"><div class="meta">${data[id].quiz?'Уже пройдено':'Повторение · 2 минуты'}</div><h2>${q[0]}</h2>${(id%2?[1,2]:[2,1]).map(n=>btn(q[n],'answer('+n+')','choice')).join('')}<div id="feedback" aria-live="polite"></div><div class="actions">${btn('Вернуться к уроку','go(4)','')}${btn('Другой вопрос','go(3,(id+1)%6)','')}</div></section>${mentor.schedule()}`
}
function report(){
 const metrics=[['Уроки',count()],['Проверки',data.filter(x=>x.verified).length],['Самостоятельно',data.filter(x=>x.transfer).length],['Повторение',data.filter(x=>x.quiz).length]]
 return `<div class="flex"><h1>Прогресс</h1><b>${courseTitle()}</b></div><div class="metrics">${metrics.map(([n,v])=>`<div class="paper"><small>${n}</small><strong>${v} <small>из 6</small></strong><div class="track"><div style="width:${v/6*100}%"></div></div></div>`).join('')}</div>
 ${mentor.strip()}${pivots.mini()}${lab.mini()}${capstone.mini()}${coach.stats()}${journal.stats()}${portable.panel()}<h2>Результаты по темам</h2><p class="muted">Выбери этап, чтобы продолжить. Зелёным отмечены выполненные этапы.</p>
 <div class="panel">${lessons.map(([t],i)=>{
 const v=data[i];return `<div class="reportRow"><div><strong>${num(i)} · ${t}</strong><small>Ошибок в уроке — ${v.errors} · В новой задаче — ${v.misses||0}</small></div><div class="reportLinks">${stages.map((p,k)=>`<a class="${(p===4?v.done:stageDone(v,p))?'complete':''}" href="${linkTo(p,i)}">${(p===4?v.done:stageDone(v,p))?icon(13):''}${k===2&&v.transfer?v.independent?'Без подсказки':'С подсказкой':stageNames[k]}</a>`).join('')}</div></div>`
 }).join('')}</div><p class="autoNote">Ручная отметка завершает урок. Проверка засчитывается только при совпадении таблицы с эталоном.</p>
 <details class="paper why"><summary>Объединить отметки одного курса по коду</summary>${transferPanel()}</details>`
}

const select=()=>'<select aria-label="Выбор урока" onchange="go(page,+this.value)">'+lessons.map((l,i)=>`<option value="${i}" ${i===id?'selected':''}>${num(i)} · ${l[0]}</option>`).join('')+'</select>'
function start(i){data[i].started=true;save()}
function finishButton(){return data[id].done?btn(id<5?'Следующий урок':'К прогрессу',id<5?'go(4,id+1)':'go(2)',''):btn('Отметить выполненным','finish(false)','')}
function finish(verified){let x=data[id];x.done=true;x.verified=verified||x.verified;save();if(!verified)render()}
async function upload(el){let file=el.files[0];if(!file)return
let origin=location.hash;let a=await file.arrayBuffer(),s=new TextDecoder().decode(a)
if(file.name.toLowerCase().endsWith('.xlsx')||s.startsWith('PK\x03\x04')){el.value='';const f=document.getElementById('feedback');f.className='warn';f.textContent='Открой XLSX и скопируй диапазон из Excel или сохрани активный лист в CSV.';return}if(s.includes('�'))s=new TextDecoder('windows-1251').decode(a)
if(origin!==location.hash||!el.isConnected)return;document.querySelector('#input').value=s;el.value='';validateSheet()}
function compare(s,i){
let [head,...target]=results[i],lines=s.replace(/^\ufeff/,'').split(/\r\n|\n|\r/).filter(l=>l.trim()),sep=lines[0]?.includes('\t')?'\t':lines[0]?.includes(';')?';':','
let [h,...rows]=lines.map(l=>l.split(sep).map(v=>v.replace(/^"(.*)"$/,'$1')))
if(!h)return ['Вставь таблицу вместе с заголовками.']
let missing=head.filter(v=>!h.includes(v))
if(missing.length||h.length!==head.length)return ['Проверь заголовки. '+(missing.length?'Не найдены поля «'+missing.join('», «')+'». Проверь пробелы и кириллицу.':'Удали лишние столбцы.')]
let errors=[],actual=rows.map(r=>head.map((v,k)=>{let a=r[h.indexOf(v)]??'';return typeof target[0][k]==='number'&&a.trim()?Number(a.replace(/[ \u00a0\u202f]/g,'').replace('−','-').replace(',','.')):a}))
if(rows.some(r=>r.length!==head.length))errors.push('В одной из строк неверное число ячеек.')
const match=(a,b)=>a.every((v,k)=>v===b[k])
let lost=target.filter(r=>{let j=actual.findIndex(a=>match(r,a));if(j<0)return true;actual.splice(j,1)})
for(let r of lost){let j=actual.findIndex(a=>r.every((v,k)=>excel?k>=[2,1,1,3,1,2][i]||a[k]===v:typeof v==='number'||a[k]===v))
if(j<0)errors.push('Нет строки «'+r.join(' · ')+'».')
else{let a=actual.splice(j,1)[0];r.forEach((v,k)=>{if(v!==a[k])errors.push((excel?r.slice(0,[2,1,1,3,1,2][i]):r.filter(x=>typeof x==='string')).join(' / ')+' — '+head[k]+'. Получено '+(a[k]===''?'пустое поле':Number.isNaN(a[k])?'не число':a[k])+', нужно '+v+'.')})}}
for(let a of actual)errors.push((target.some(r=>match(r,a))?'Дубль':'Лишняя строка')+' «'+a.join(' · ')+'».')
if(errors.length)errors.push(excel?xlTips[i]:['Проверь добавление обеих баз и отключи фильтры.','Примени Text.Trim и верхний регистр для ПДМ.','Сверь номера операций, особенно T02 и T05.','Группируй по двум полям, выбери сумму количества.','Проверь полное внешнее соединение, восстановление ключей и порядок А минус Б.','Перед разворотом удали ПДМ и выбери сумму.'][i])
return errors}
function check(){const before=totals();let f=document.querySelector('#feedback'),s=document.querySelector('#input').value,e=compare(s,id)
if(e.length){if(s.trim()){data[id].errors++;start(id)}f.className='warn';f.innerText=e.join('\n')}
else{finish(true);f.className='check';f.innerHTML='Все строки и значения совпадают. Урок пройден.<div class="actions">'+soloLink()+finishButton()+'</div>';award(before)}}
function answer(n){mentor.record(n===1?'correct':'wrong');const before=totals();let f=document.querySelector('#feedback');f.className=n===1?'check':'warn';f.textContent=(n===1?'Верно. ':'Попробуй ещё раз. ')+lessons[id].at(-1)[3];const schedule=document.querySelector('.recap + .zone');if(schedule)schedule.outerHTML=mentor.schedule();if(n===1){data[id].quiz=true;save();updateLabels();award(before);f.insertAdjacentHTML('beforeend','<div class="actions">'+(data[id].transfer?finishButton():soloLink())+'</div>')}}
function render(){
trainer.leave()
refreshHero()
let [r,i]=location.hash.slice(1+prefix().length).split('/')
document.querySelector('#courses').innerHTML=['Power Query','Excel 2016'].map((name,k)=>`<a href="#${k?'excel/':''}home/0" class="${excel===!!k?'selected':''}">${icon(k?5:4)}${name}</a>`).join('')
document.querySelector('#courses').insertAdjacentHTML('beforeend','<a id="pivotLink" href="#pivot/0">Сводные</a><a id="labLink" href="#lab/0">DAX и SQL</a>')
;page=Math.max(0,routes.indexOf(r));id=/^[0-5]$/.test(i)?+i:0
if(page===4&&!data[id].started)start(id)
document.title=([1,3,4,9].includes(page)?lessons[id][0]:courseTitle())+' · Практикум'
document.querySelector('#bar').innerHTML=`<a class="brand" href="#${prefix()}home"><svg viewBox="0 0 36 36"><path fill="#11a370" d="M1 22l17 8 17-8v6l-17 8-17-8Z"/><path fill="#08764e" d="M1 13l17 8 17-8v6l-17 8-17-8Z"/><path fill="#19b17a" d="M1 9l17-8 17 8-17 9Z"/></svg>Практикум</a><nav>${names.map((n,j)=>`<a class="${page===j||page===9&&j===1||page===4&&!j?'on':''}" href="#${prefix()}${routes[j]}/${page===0?resume():id}">${icon(j)}${n}</a>`).join('')}</nav><div class="excel"><svg viewBox="0 0 28 28"><rect x="7" y="2" width="20" height="24" rx="2" fill="#148652"/><path fill="#35b979" d="M7 3h19v7H7z"/><path fill="#095e3f" d="M7 18h20v7H7z"/><rect y="6" width="16" height="16" rx="2" fill="#096a41"/><path stroke="white" stroke-width="2" d="M5 10l6 8m0-8l-6 8"/></svg>Excel 2016</div>`
if(trainer.route()||capstone.route()||pivots.route()||lab.route()){
 const nav=document.querySelector('#bar nav')
 nav.innerHTML=[['Курсы',pivots.route()?'pivot/0':lab.route()?'lab/0':'home/0'],['Проект','project/'+(capstone.read().includes(0)?capstone.read().indexOf(0)+1:5)],['Прогресс','progress/0'],['Герой','hero/0']].map(([label,path],j)=>'<a class="'+(j===(capstone.route()?1:0)?'on':'')+'" href="#'+path+'">'+icon(j)+label+'</a>').join('')
}
if(trainer.route()){page=13;coach.mount();journal.mount();main.innerHTML=trainer.show();cloudBox();scrollTo(0,0);return}
if(capstone.route()){page=12;coach.mount();main.innerHTML=capstone.show();journal.mount();cloudBox();scrollTo(0,0);return}
if(lab.route()){page=11;coach.mount();main.innerHTML=lab.show();journal.mount();cloudBox();scrollTo(0,0);return}
if(pivots.route()){page=10;coach.mount();main.innerHTML=pivots.show();journal.mount();cloudBox();scrollTo(0,0);return}
journal.prepare();main.innerHTML=[overview,submitSheet,report,recap,walkthrough,profile,shop,arena,duel,submitSheet][page]()
if((page===1||page===9)&&scratchAnswers.has(answerKey())){document.getElementById('input').value=scratchAnswers.get(answerKey());draftChanged()}
coach.mount();journal.mount();cloudBox();scrollTo(0,0)}
if(location.hash.includes("access_token="))history.replaceState(null,"",location.pathname);async function navigate(){
 preview=null
 if(user&&excel!==location.hash.startsWith('#excel/'))await chain
 const next=location.hash.startsWith('#excel/')
 if(excel!==next)setCourse(next)
 render()
}
window.onhashchange=navigate;render()
