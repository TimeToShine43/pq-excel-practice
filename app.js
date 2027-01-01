const paths=['M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M9 4V3H15V6H9ZM8 5H5V21H19V5H16M8 13L11 16L16 10','M3 3V21H22M8 16V11M13 16V6M18 16V9','M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14',
'M3 5Q3 2 12 2T21 5Q21 8 12 8T3 5V19Q3 22 12 22T21 19V5M3 12Q3 15 12 15T21 12',
'M4 4H20V20H4ZM4 9H20M10 9V20M4 14H20',
'M9 9H21V21H9ZM15 6V3H3V15H6M13 13L17 17M13 17L17 13',
'M3 4H9V10H3ZM15 4H21V10H15ZM9 16H15V22H9ZM6 10V13H18V10M12 13V16',
'M15 12A6 6 0 1 1 3 12A6 6 0 1 1 15 12M21 12A6 6 0 1 1 9 12A6 6 0 1 1 21 12',
'M3 21V13H7V21ZM10 21V8H14V21ZM17 21V3H21V21Z',
'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14','M9 6L15 12L9 18','M4 15V20H20V15M12 3V15M7 10L12 15L17 10','M5 12L10 17L20 6','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12','M7 5L18 12L7 19Z','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z']
const icon=i=>`<svg viewBox="0 0 24 24" fill="${i===15?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const colors=['dcf5ea148359','e5efff3879cd','f0e9ff8853cd','fff0ddcc7922','def6f6288e95','fce5ebc74b69']
const names=['Маршрут','Практика','Прогресс','Персонаж'],routes=['home','practice','progress','review','lesson','hero','shop','arena','duel','solo'],main=document.querySelector('main')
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
function overview(){return world.home()}
function headUnit(){
 return `<div class="crumb"><a href="${linkTo(0)}">Все уроки</a>${icon(11)}<span>${campaign.trailLabel()}</span>${icon(11)}<span>${courseTitle()}</span></div><div class="unitTitle"><h1>${lessons[id][0]}</h1></div>
 <div class="stageTabs">${stages.map((p,j)=>`<a href="${linkTo(p)}" class="${page===p?'present':''}" ${page===p?'aria-current="page"':''}><span class="${stageDone(data[id],p)?'passed':''}">${stageDone(data[id],p)?icon(13):j+1}</span>${stageNames[j]}</a>`).join('')}</div>`
}
function sheetName(solo){return solo?exercise().file:(excel?'Excel':'Case')+'_'+num(id)+'.xlsx'}
function filePanel(solo=false){
 const name=sheetName(solo),a=exercise(),table=solo?a.table:results[id],area=solo?a.area:xlAreas[id]
 return `<aside class="resources"><div class="paper book"><div class="fileTitle">${icon(5)}<strong>${solo?'Новая книга':'Книга урока'}</strong></div><p>${name}</p><a class="btn primary" href="${name}" download>${icon(12)}Скачать XLSX</a>
 <div class="send"><strong>Что сдавать</strong><p>${excel?'Лист «Итог» · <b>'+area+'</b>':'Результат запроса на листе Excel'}<br> Включи заголовки столбцов.</p>
 <small>Строк данных — ${table.length-1} · Столбцов — ${table[0].length}</small></div>
 ${!excel&&id<6?'<a class="btn" data-coach-resource href="pq-2016.html#q'+(id+1)+'" target="_blank" rel="noopener">Памятка A4 · спринт '+(id+1)+'</a>':''}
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
 <div class="paper steps">${academy.controls()}<div id="stepInfo">${stepInfo()}</div>
 ${parts.map(([name,text,check,formula],j)=>`<section class="instruction ${x.steps[j]?'marked':''}" id="step${j}"><button class="stepTitle" aria-controls="body${j}" aria-expanded="${current===j}" onclick="toggleStep(${j})"><span class="number">${x.steps[j]?icon(13):j+1}</span><span class="grow">${name}</span>${icon(11)}</button>
 <div class="stepBody" id="body${j}" ${current===j?'':'hidden'}>${world.lessonHints(name,text,formula,j)}
 ${guide.step(j)}<details class="checkpoint"><summary>Сверь результат</summary><div>${check}</div></details><button class="btn mark ${x.steps[j]?'':'primary'}" onclick="markStep(${j})">${x.steps[j]?'Снять отметку':icon(13)+'Шаг выполнен'}</button></div></section>`).join('')}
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
 const score=goal.before(),val=!data[id].steps[j];data[id].steps[j]=val;start(id);goal.record(score)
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
 let rows=[]
 try{rows=guide.parseTable(v)}catch{}
 document.getElementById('summaryRows').textContent=rows.length?'Строк без заголовка — '+(rows.length-1):v.trim()?'Проверь формат заголовков и разделителей':'Можно вставить данные через Ctrl + V'
 const f=document.getElementById('feedback');f.innerHTML='';f.className=''
}
function submitSheet(){
 const solo=page===9,a=exercise(),table=solo?a.table:results[id],x=data[id]
 return headUnit()+`<div class="workspace">${filePanel(solo)}<div class="lessonbody">
 ${solo?`<section class="paper aim"><div class="meta">Самостоятельная работа · 20–25 минут</div><h2>${a.name}</h2><p>${a.text}</p>
 <details class="why" ontoggle="recordHint(this)"><summary>Подсказка по методу</summary><p>${a.hint}</p></details><small id="hintStatus">${x.transfer?x.independent?'Решено без подсказки':'Решено с подсказкой':x.hinted?'Подсказка уже открывалась.':'Открытие подсказки учитывается в прогрессе.'}</small></section>`:''}
 <section class="paper submitCard"><h2>${solo?'Проверить самостоятельную работу':'Проверить таблицу урока'}</h2><p>${excel?'Скопируй '+(solo?a.area:xlAreas[id])+' с листа «Итог».':'В редакторе нажми «Закрыть и загрузить». Скопируй таблицу с листа Excel.'} Заголовки должны совпадать с образцом.</p>
 <div class="sample">${table[0].map((h,i)=>'<span><small>'+String.fromCharCode(i+65)+'</small>'+h+'</span>').join('')}</div>
 <div class="noprint">${book.field("input")}<textarea id="input" rows="5" spellcheck="false" aria-label="Таблица из Excel" placeholder="Вставь сюда таблицу вместе с заголовками" oninput="draftChanged()"></textarea>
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
 guide.feedback();assessment.check()
 const f=document.getElementById('feedback')
 if(f.className==='check'){mentor.record('attempt');journal.finish();scratchAnswers.delete(answerKey());updateLabels();document.querySelector('.manual')?.remove()}
 f.scrollIntoView({block:'nearest'})
}
function recap(){
 const q=lessons[id].at(-1)
 return headUnit()+`<section class="paper recap"><div class="meta">${data[id].quiz?'Уже пройдено':'Повторение · 2 минуты'}</div><h2>${q[0]}</h2>${(id%2?[1,2]:[2,1]).map(n=>btn(q[n],'answer('+n+')','choice')).join('')}<div id="feedback" aria-live="polite"></div><div class="actions">${btn('Вернуться к уроку','go(4)','')}</div></section>${mentor.schedule()}`
}
function report(){
 const {list,next}=campaign.state(),rows=mentor.courses()
 return product.progress()+`<div id="goalDetails"><h2>Подробности</h2>${lab23UI.preview()}<details class="paper goalFold"><summary>Продвинутые задачи и ошибки</summary>${advanced.panel()}${recall.errors()}</details><details class="paper goalFold"><summary>Аналитика, журнал и диагностика</summary>${expedition.analytics()}${assessment.panel()}${journal.stats()}</details>${mentor.strip()}
 <details class="paper goalFold"><summary>Этапы и ошибки по маршруту</summary>
 ${list.filter(a=>a.parts.length===4&&(a.started||a===next)).map(a=>{
 const r=rows[(a.code[0]==='x'?6:0)+Number(a.code.slice(1))-1]
 return `<div class="reportRow"><div><strong>${a.i+1} · ${a.title}</strong><small>Ошибок в уроке — ${r.errors} · В новой задаче — ${r.misses||0}</small></div><div class="reportLinks">${stages.map((s,k)=>`<a class="${a.parts[k]?'complete':''}" href="${a.base.replace('lesson',routes[s])}">${a.parts[k]?icon(13):''}${stageNames[k]}</a>`).join('')}</div></div>`
 }).join('')}<p>Ручная отметка завершает инструкцию. Для проверки нужна верная таблица.</p></details></div>${portable.panel()}
 <details class="paper why"><summary>Объединить старые отметки по коду · ${courseTitle()}</summary>${transferPanel()}</details>`
}

function start(i){data[i].started=true;save()}
function finishButton(){return campaign.nextLink('Дальше')}
function finish(verified){const score=goal.before();let x=data[id];x.done=true;x.verified=verified||x.verified;save();goal.record(score);if(!verified)render()}
async function upload(el){let file=el.files[0];if(!file)return
const origin=location.hash
try{
 if(file.size>4e6)throw Error('Сохрани только таблицу результата (до 4 МБ файла).')
 const a=await file.arrayBuffer()
 if(origin!==location.hash||!el.isConnected)return
 const magic=new Uint8Array(a,0,Math.min(4,a.byteLength))
 if(file.name.toLowerCase().endsWith('.xlsx')||magic[0]===80&&magic[1]===75&&magic[2]===3&&magic[3]===4)throw Error('Открой XLSX и скопируй диапазон из Excel или сохрани активный лист в CSV.')
 const s=guide.decodeTextFile(a)
 if(origin!==location.hash||!el.isConnected)return
 document.querySelector('#input').value=s;el.value='';validateSheet()
}catch(e){if(origin!==location.hash||!el.isConnected)return;el.value='';const f=document.getElementById('feedback');f.className='warn';f.textContent=e.message||'Не удалось прочитать файл.'}
}
function compare(s,i){
let [head,...target]=results[i],parsed
try{parsed=guide.parseTable(s)}catch(e){return [e.message]}
let [h,...rows]=parsed
if(!h)return ['Вставь таблицу вместе с заголовками.']
let missing=head.filter(v=>!h.includes(v))
if(missing.length||h.length!==head.length)return ['Проверь заголовки. '+(missing.length?'Не найдены поля «'+missing.join('», «')+'». Проверь пробелы и кириллицу.':'Удали лишние столбцы.')]
let errors=[],actual=rows.map(r=>head.map((v,k)=>{let a=r[h.indexOf(v)]??'';return typeof target[0][k]==='number'&&a.trim()?guide.num(a):a}))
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
else{finish(true);f.className='check';f.innerHTML='Все строки и значения совпадают. Урок пройден.<div class="actions">'+finishButton()+'</div>';award(before)}}
function answer(n){mentor.record(n===1?'correct':'wrong');const before=totals();let f=document.querySelector('#feedback');f.className=n===1?'check':'warn';f.textContent=(n===1?'Верно. ':'Попробуй ещё раз. ')+lessons[id].at(-1)[3];const schedule=document.querySelector('.recap + .studio');if(schedule){schedule.nextElementSibling?.remove();schedule.outerHTML=mentor.schedule()}if(n===1){const score=goal.before();data[id].quiz=true;save();goal.record(score);updateLabels();award(before);f.insertAdjacentHTML('beforeend','<div class="actions">'+finishButton()+'</div>')}}
function render(){
document.querySelector(".questPop")?.remove()
trainer.leave();advanced.stop()
refreshHero()
let [r,i]=location.hash.slice(1+prefix().length).split('/')
campaign.banner()
;page=Math.max(0,routes.indexOf(r));id=/^[0-5]$/.test(i)?+i:0
document.body.classList.toggle('world-today-page',r==='home'||!r)
document.body.classList.toggle('world-focus',/^#(?:excel\/)?(?:lesson|practice|solo|review)\//.test(location.hash)||/^#(?:lab|pivot|project|advanced|recall)\//.test(location.hash)||portfolio28.route()||model27.route()||folder26.route()||lab23UI.route()||mini24.route())
if(page===4&&!data[id].started)start(id)
document.title=([1,3,4,9].includes(page)?lessons[id][0]:courseTitle())+' · Практикум'
document.querySelector('#bar').innerHTML=`<a class="brand" href="#${prefix()}home"><svg viewBox="0 0 36 36"><path fill="#11a370" d="M1 22l17 8 17-8v6l-17 8-17-8Z"/><path fill="#08764e" d="M1 13l17 8 17-8v6l-17 8-17-8Z"/><path fill="#19b17a" d="M1 9l17-8 17 8-17 9Z"/></svg><span class="brandText">LEARNING WORLD<small>ПУТЬ АНАЛИТИКА</small></span></a><nav></nav><div class="excel"><svg viewBox="0 0 28 28"><rect x="7" y="2" width="20" height="24" rx="2" fill="#148652"/><path fill="#35b979" d="M7 3h19v7H7z"/><path fill="#095e3f" d="M7 18h20v7H7z"/><rect y="6" width="16" height="16" rx="2" fill="#096a41"/><path stroke="white" stroke-width="2" d="M5 10l6 8m0-8l-6 8"/></svg>Excel 2016</div>`
const nav=document.querySelector('#bar nav')
const targets=['#home/0','#trainer/home','#progress/0','#hero/0']
nav.innerHTML=names.map((n,j)=>'<a class="'+(j===world.navIndex()?'on':'')+'" href="'+targets[j]+'">'+icon([0,1,2,16][j])+n+'</a>').join('')
if(recall.route()){page=15;journal.prepare();main.innerHTML=recall.show();coach.mount();product.mount();desk.mount();cloudBox();scrollTo(0,0);return}
if(advanced.route()){page=14;document.title=advanced.title(Number(location.hash.split("/")[1])-1)+" · Практикум";main.innerHTML=advanced.show();coach.mount();journal.mount();product.mount();desk.mount();cloudBox();scrollTo(0,0);return}
if(mini24.route()){page=17;journal.prepare();document.title='Мини-проверка · Практикум';main.innerHTML=mini24.show();mini24.mount();cloudBox();scrollTo(0,0);return}
if(portfolio28.route()){page=20;journal.prepare();document.title='Учебное портфолио';main.innerHTML=portfolio28.show();portfolio28.mount();cloudBox();scrollTo(0,0);return}
if(model27.route()){page=19;journal.prepare();document.title='Выдача по заявкам · Практикум';main.innerHTML=model27.show();model27.mount();cloudBox();scrollTo(0,0);return}
if(folder26.route()){page=18;journal.prepare();document.title='Разные CSV · Практикум';main.innerHTML=folder26.show();folder26.mount();cloudBox();scrollTo(0,0);return}
if(lab23UI.route()){page=16;journal.prepare();document.title='Рабочая лаборатория · Практикум';main.innerHTML=lab23UI.show();coach.mount();desk.mount();cloudBox();scrollTo(0,0);return}
if(trainer.route()){page=13;journal.prepare();main.innerHTML=trainer.show();coach.mount();product.mount();campaign.restrict();desk.mount();cloudBox();scrollTo(0,0);return}
if(capstone.route()){page=12;main.innerHTML=capstone.show();coach.mount();journal.mount();product.mount();campaign.restrict();desk.mount();cloudBox();scrollTo(0,0);return}
if(lab.route()){page=11;main.innerHTML=lab.show();coach.mount();journal.mount();product.mount();campaign.restrict();desk.mount();cloudBox();scrollTo(0,0);return}
if(pivots.route()){page=10;main.innerHTML=pivots.show();coach.mount();journal.mount();product.mount();campaign.restrict();desk.mount();cloudBox();scrollTo(0,0);return}
journal.prepare();main.innerHTML=[overview,submitSheet,report,recap,walkthrough,profile,shop,arena,duel,submitSheet][page]()
if((page===1||page===9)&&scratchAnswers.has(answerKey())){document.getElementById('input').value=scratchAnswers.get(answerKey());draftChanged()}
coach.mount();journal.mount();product.mount();campaign.restrict();desk.mount();cloudBox();scrollTo(0,0)}
if(location.hash.includes("access_token="))history.replaceState(null,"",location.pathname);async function navigate(){
 privateArtSync.captureFragment()
 if(['#lab/0','#pivot/0'].includes(location.hash))history.replaceState(null,'','#home/0')
 preview=null
 if(user&&excel!==location.hash.startsWith('#excel/'))await chain
 const next=location.hash.startsWith('#excel/')
 if(excel!==next)setCourse(next)
 render()
}
window.onhashchange=navigate;navigate()
