const coach=(()=>{
const traps=[
['Вместо 12 строк появились новые столбцы','Для одинаковых выгрузок используй «Добавить запросы». Слияние ищет пары по ключу и размещает данные рядом. Проверь совпадение заголовков перед добавлением.'],
['Одинаковые ПДМ остались разными','Проверь длину кода и похожие буквы латиницы и кириллицы. Неразрывный пробел сначала замени обычным. Ведущие нули сохраняй типом «Текст».'],
['После очистки сильно упала сумма','Вернись к шагу до удаления дублей. Если оставил только ПДМ, разные операции могли стать одинаковыми. Сравни номера операций и все поля строк.'],
['Для разных назначений получилась общая сумма','Открой шестерёнку шага группировки. В расширенном режиме добавь второй ключ «Назначение». Количество должно быть числом.'],
['Сумма выросла после слияния','Проверь повторяющиеся пары ПДМ и назначения с каждой стороны. Две строки слева и три справа дадут шесть совпадений. До слияния сгруппируй каждую базу отдельно.'],
['Вместо остатков везде единицы','В параметрах поворота выбери сумму по числовому полю остатка. Лишние поля, например номер операции, разбивают один ПДМ на несколько строк.'],
['Сумма по паре равна нулю','Проверь пару через СЧЁТЕСЛИМН. Если строки есть, проверь числовой тип остатков. Если строк нет, сравни пробелы в назначении.'],
['Подставилось чужое название','Проверь точное совпадение в ПОИСКПОЗ с последним аргументом 0. Начало и конец диапазонов ИНДЕКС и ПОИСКПОЗ должны совпадать по строкам.'],
['Коды выглядят одинаково, но поиск не работает','Сравни ДЛСТР до и после очистки. Убери СИМВОЛ(160) через ПОДСТАВИТЬ до СЖПРОБЕЛЫ. Не преобразуй код с ведущими нулями в число.'],
['Все появления имеют один номер','В расширяющемся диапазоне зафиксируй первую ячейку, вторую оставь относительной. Проверь вторую формулу после протягивания.'],
['Дефицит стал отрицательным','Сначала вычти резерв из наличия. Для потребности сравни разность нормы и доступного остатка с нулём через МАКС.'],
['Расхождений нет, хотя позиция пропала','Сначала проверь наличие пары через СЧЁТЕСЛИМН в каждой базе. Нулевой остаток может быть настоящей записью. Только затем сравнивай суммы.']
]
let single=false,pos=0
try{single=localStorage.getItem('practice.focus')==='1'}catch{}
function help(){const [title,tip]=traps[id+(excel?6:0)];return `<details class="why aid"><summary>Если возникла ошибка</summary><b>${title}</b><p>${tip}</p></details>`}
function isStep(){return page===4&&!!document.querySelector('.guided .steps')}
function eligible(){return !!document.querySelector('.workspace')&&([1,4,9,10,11,12,14,16].includes(page))}
const attr=v=>guide.escape(v).replaceAll('"','&quot;').replaceAll("'",'&#39;')
function visuals(step){
 // Optional verified source from Astra, with preserved original route/lesson IDs.
 // No generated lookalike is represented as a real Excel screenshot.
 const a=product.item(product.idOfPath(location.hash))
 return (Array.isArray(a?.visuals)?a.visuals:[]).filter(v=>v&&((step===null&&v.step===null)||v.step===step)&&typeof v.title==='string'&&typeof v.alt==='string'&&typeof v.src==='string'&&/^(?:assets|learning-assets)\/[a-zA-Z0-9/_-]+\.(?:png|webp|jpg|jpeg)$/.test(v.src)).slice(0,4)
}
function visualSlot(node,step){
 if(!node||node.querySelector('.verified-visual'))return
 const items=visuals(step)
 if(!items.length)return
 const d=document.createElement('details');d.className='verified-visual';d.innerHTML='<summary>Где найти команду · иллюстрации</summary>'+items.map(v=>'<figure><img loading="lazy" src="'+attr(v.src)+'" alt="'+attr(v.alt)+'"><figcaption>'+guide.escape(v.title)+(typeof v.path==='string'?'<br>'+guide.escape(v.path):'')+'</figcaption><button class="btn" type="button" data-visual-zoom>Увеличить</button></figure>').join('')
 node.prepend(d)
}
function mount(){
 const enabled=eligible(),steps=isStep()
 document.body.classList.toggle('focused',enabled&&single)
 if(!enabled)return
 const workspace=document.querySelector('.workspace'),title=document.querySelector('main h1')?.textContent||'Занятие'
 const files=[...workspace.querySelectorAll('.resources a[download],.resources a[data-coach-resource]')].map(a=>'<a href="'+attr(a.getAttribute('href'))+'" '+(a.hasAttribute('download')?'download':'target="_blank" rel="noopener"')+'>'+guide.escape(a.textContent.trim())+'</a>').join('')
 workspace.insertAdjacentHTML('beforebegin','<div class="focusBar coach-bar"><strong>'+guide.escape(title)+'</strong><button type="button" class="btn" id="switchView" onclick="coach.toggle()"></button><span class="coach-files">'+files+'</span><a href="'+(page===16?'#trainer/home':'#home/0')+'">'+(page===16?'Практика':'Сегодня')+'</a></div>')
 if(steps){
  pos=data[id].steps.findIndex(x=>!x);if(pos<0)pos=data[id].steps.length-1
  const list=document.querySelectorAll('.instruction')
  list.forEach((s,j)=>{
   const body=s.querySelector('.stepBody'),ribbon=body.querySelector('.ribbonMap')
   if(ribbon){ribbon.querySelector('.mapHead strong').textContent='Где нажать · схема (не скриншот)'}
   else if(!body.querySelector('.where-command'))body.insertAdjacentHTML('afterbegin','<p class="where-command"><b>Где найти:</b> '+guide.escape(guide.route(id+(excel?6:0),j))+'</p>')
   visualSlot(body,j)
  })
  document.querySelector('.steps').insertAdjacentHTML('beforeend',help()+'<div class="focusNav"></div>')
 }else visualSlot(workspace.querySelector('.lessonbody .paper,.advLesson .paper')||workspace,null)
 paint(false)
}
function paint(expand=false){
 const b=document.getElementById('switchView');if(!b)return
 b.textContent=single?'Весь урок':'Рядом с Excel';b.setAttribute('aria-pressed',String(single))
 document.body.classList.toggle('focused',single)
 if(!isStep())return
 const list=document.querySelectorAll('.instruction')
 list.forEach((s,j)=>{s.hidden=single&&j!==pos;if(single||expand)toggleStep(j,single?pos===j:true);s.querySelector('.stepTitle').disabled=single})
 const nav=document.querySelector('.focusNav')
 nav.innerHTML=single?`<button class="btn" onclick="coach.move(-1)" ${pos?'':'disabled'}>Назад</button><small aria-live="polite">Шаг ${pos+1} из ${list.length}</small>${pos===list.length-1?btn('К проверке','go(1)'):btn('Далее','coach.move(1)','')}`:''
}
function toggle(){single=!single;if(single&&isStep()){pos=data[id].steps.findIndex(x=>!x);if(pos<0)pos=data[id].steps.length-1}try{localStorage.setItem('practice.focus',+single)}catch{}paint(!single)}
function move(delta){const n=document.querySelectorAll('.instruction').length;pos=Math.max(0,Math.min(n-1,pos+delta));paint();document.getElementById('stepInfo')?.scrollIntoView({block:'nearest'})}
function marked(j){
 if(!single||!isStep())return false
 pos=data[id].steps.findIndex(x=>!x)
 const finished=pos<0
 if(finished)pos=data[id].steps.length-1
 paint()
 const target=document.querySelector(finished?'.focusNav .primary':'.instruction:not([hidden]) .mark')
 target?.focus({preventScroll:true});document.getElementById('stepInfo')?.scrollIntoView({block:'start'})
 return true
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-visual-zoom]');if(!button)return
 const fig=button.closest('figure'),d=document.createElement('dialog');d.className='verified-visual-dialog'
 d.setAttribute('aria-label','Увеличенная иллюстрация команды')
 d.innerHTML='<button class="btn" type="button" autofocus>Закрыть ×</button>'
 const img=fig.querySelector('img').cloneNode();img.loading='eager';d.append(img,fig.querySelector('figcaption').cloneNode(true))
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>{d.remove();button.focus()};document.body.append(d);d.showModal()
})
function stats(){
 const active=data.map((v,i)=>({i,errors:v.errors+v.misses,ind:v.independent,solved:v.transfer})).filter(x=>x.errors&&!x.ind).sort((a,b)=>b.errors-a.errors)
 const n=data.filter(v=>v.transfer).length,ind=data.filter(v=>v.independent).length
 const candidate=active[0]
 return `<section class="paper insights"><h2>Что повторить</h2><p>${n?'Без подсказки решено '+ind+' из '+n+' самостоятельных работ.':'Реши самостоятельную работу, чтобы оценить навык без подсказок.'}</p>${candidate?`<a href="${linkTo(candidate.solved?3:9,candidate.i)}">${lessons[candidate.i][0]} · ошибок за все попытки — ${candidate.errors} →</a>`:data.some(x=>x.verified&&!x.transfer)?`<a href="${linkTo(9,data.findIndex(x=>x.verified&&!x.transfer))}">Попробовать новую задачу →</a>`:'<small>Здесь появятся темы с ошибками, которые стоит закрепить.</small>'}</section>`
}
return {mount,toggle,move,marked,help,stats}
})()
