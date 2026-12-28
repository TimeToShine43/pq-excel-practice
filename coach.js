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
function mount(){
 const enabled=page===4
 document.body.classList.toggle('focused',enabled&&single)
 if(!enabled)return
 pos=data[id].steps.findIndex(x=>!x)
 if(pos<0)pos=data[id].steps.length-1
 document.querySelector('.workspace').insertAdjacentHTML('beforebegin',`<div class="focusBar"><strong>${lessons[id][0]}</strong><button class="btn" id="switchView" onclick="coach.toggle()"></button><a href="${sheetName(false)}" download>Скачать XLSX</a><a href="${linkTo(0)}">Все уроки</a></div>`)
 document.querySelector('.steps').insertAdjacentHTML('beforeend',help()+'<div class="focusNav"></div>')
 if(single)paint();else document.getElementById("switchView").textContent="Рядом с Excel"
}
function paint(){
 const b=document.getElementById('switchView');b.textContent=single?'Весь урок':'Рядом с Excel';b.setAttribute('aria-pressed',single)
 const list=document.querySelectorAll('.instruction')
 list.forEach((s,j)=>{s.hidden=single&&j!==pos;toggleStep(j,single?pos===j:true);s.querySelector('.stepTitle').disabled=single})
 const nav=document.querySelector('.focusNav')
 nav.innerHTML=single?`<button class="btn" onclick="coach.move(-1)" ${pos?'':'disabled'}>Назад</button><small aria-live="polite">Шаг ${pos+1} из ${list.length}</small>${pos===list.length-1?btn('К проверке','go(1)'):btn('Далее','coach.move(1)','')}`:''
}
function toggle(){single=!single;if(single){pos=data[id].steps.findIndex(x=>!x);if(pos<0)pos=data[id].steps.length-1}try{localStorage.setItem('practice.focus',+single)}catch{}document.body.classList.toggle('focused',single);paint()}
function move(delta){pos+=delta;paint();document.getElementById('stepInfo').scrollIntoView({block:'nearest'})}
function marked(j){
 if(!single)return false
 pos=data[id].steps.findIndex(x=>!x)
 const finished=pos<0
 if(finished)pos=data[id].steps.length-1
 if(single)paint();else document.getElementById("switchView").textContent="Рядом с Excel"
 const target=document.querySelector(finished?'.focusNav .primary':'.instruction:not([hidden]) .mark')
 target.focus({preventScroll:true});document.getElementById('stepInfo').scrollIntoView({block:'start'})
 return true
}
function stats(){
 const active=data.map((v,i)=>({i,errors:v.errors+v.misses,ind:v.independent,solved:v.transfer})).filter(x=>x.errors&&!x.ind).sort((a,b)=>b.errors-a.errors)
 const n=data.filter(v=>v.transfer).length,ind=data.filter(v=>v.independent).length
 const candidate=active[0]
 return `<section class="paper insights"><h2>Что повторить</h2><p>${n?'Без подсказки решено '+ind+' из '+n+' самостоятельных работ.':'Реши самостоятельную работу, чтобы оценить навык без подсказок.'}</p>${candidate?`<a href="${linkTo(candidate.solved?3:9,candidate.i)}">${lessons[candidate.i][0]} · ошибок за все попытки — ${candidate.errors} →</a>`:data.some(x=>x.verified&&!x.transfer)?`<a href="${linkTo(9,data.findIndex(x=>x.verified&&!x.transfer))}">Попробовать новую задачу →</a>`:'<small>Здесь появятся темы с ошибками, которые стоит закрепить.</small>'}</section>`
}
return {mount,toggle,move,marked,help,stats}
})()
