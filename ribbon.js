// Each frame is a cropped schematic. The starred item gets the arrow.
const ribbonMap=(()=>{
 const home='Главная',dataTab='Данные',transform='Преобразование',add='Добавление столбца'
 const source=[dataTab,'Создать запрос ▾|Показать запросы|*Из таблицы|Недавние источники','Если редактор уже открыт, перейди к следующему действию. В Excel сначала щёлкни внутри таблицы. В некоторых сборках кнопка называется «Из таблицы/диапазона».']
 const closeMenu=[home,'Закрыть и загрузить *▾|Новый источник|Обновить просмотр','Слева нажми маленькую стрелку под кнопкой. Выбери «Закрыть и загрузить в…».']
 const connect=['Импорт данных','○ Таблица|○ Отчёт сводной таблицы|*◉ Только создать подключение','Подтверди кнопкой «ОК». Вернись в Excel и открой вторую таблицу через «Данные».','excel']
 const load=[home,'*Закрыть и загрузить|Новый источник|Обновить просмотр','Нажми верхнюю часть первой кнопки, чтобы вывести результат на лист.']
 const type=['Заголовок столбца','*ABC 123|Количество|▾','Слева от названия нажми значок текущего типа. Выбери «123 Целое число».']
 const custom=[add,'*Настраиваемый столбец|Вызвать настраиваемую функцию|Условный столбец','Введи имя и выражение. Названия полей можно вставить двойным щелчком из списка справа.']
 const format=[transform,'Разделить столбец|*Формат ▾|Извлечь ▾','Ищи в группе команд для текстового столбца.']
 const menu='нижний регистр|ВЕРХНИЙ РЕГИСТР|Обрезать|Очистить'
 const scenes=[
 [[source],[closeMenu,connect,source],[[home,'Объединить запросы ▾|*Добавить запросы ▾','Справа на ленте выбери нижнюю из двух команд. В открытом запросе Б добавь таблицу А.','stack'],['Добавление','◉ Две таблицы|*База_А    ▾','Выбери первую базу в списке второй таблицы и нажми «ОК».']],[type,load]],
 [[source,['Заголовки таблицы','*Код ▾|Цель ▾|Остаток ▾','Дважды щёлкни по слову «Код», введи ПДМ и нажми Enter. Повтори для остальных полей.']],[format,['Формат',menu.replace('Обрезать','*Обрезать'),'Проверь, что в строке формул появился Text.Trim.']],[format,['Формат',menu.replace('ВЕРХ','*ВЕРХ'),'Выдели только ПДМ. Для количества отдельно задай тип.'],type]],
 [[source,['Операция ▾','*Сортировка по возрастанию|Сортировка по убыванию','Открой стрелку справа от названия столбца «Операция».']],[[home,'Сохранить строки ▾|*Удалить строки ▾','Выдели все четыре заголовка, затем открой меню.'],['Удалить строки','Удалить верхние строки|Удалить нижние строки|*Удалить дубликаты','Эта команда также доступна по правому щелчку на выделенных заголовках.']],[['ПДМ ▾','☐ (Выделить все)|*☑ P-101|☐ P-102','Сними общую галочку, отметь P-101 и нажми «ОК».'],['Применённые шаги','Источник|Изменённый тип|Удалённые дубликаты|*×   Отфильтрованные строки','После проверки удали только последний шаг фильтрации.']]],
 [[type],[[home,'*Группировать по|Тип данных ▾|Заменить значения','Сначала выдели оба поля с Ctrl. В окне группировки проверь два ключа.']],[['Группировка по','Количество|*Сумма ▾|Количество ▾','Слева направо — новое имя, операция и исходный столбец.','fields']]],
 [[source,closeMenu,connect],[[home,'*Объединить запросы ▾|Добавить запросы ▾','В верхней команде выбери вторую базу. Укажи оба ключа в одинаковом порядке.','stack'],['Вид соединения','Левое внешнее|Правое внешнее|*Полное внешнее','Внизу окна выбери все строки из обеих таблиц.']],[custom],[[transform,'Тип данных ▾|*Заменить значения','Найти — null. Заменить на 0. Повтори для обоих числовых полей.'],custom]],
 [[type,[home,'Выбрать столбцы|*Удалить столбцы ▾','Выдели только ПДМ и удали его.']],[[transform,'Заменить значения|Заполнить ▾|*Сводный столбец','Сначала выдели «База». В окне выбери «Количество», затем в дополнительных параметрах — сумму.']],[custom,load,[dataTab,'*Обновить всё ▾|Подключения','Проверь итог после обновления.']]],
 [[[dataTab,'Сортировка|*Фильтр|Очистить','Лист «База» → A1. Если в заголовках ещё нет стрелок, включи фильтр. Можно нажать Ctrl+Shift+L.'],['Лист «База»','ПДМ|*▾|Назначение ▾|Количество ▾','Нажми стрелку в заголовке ПДМ и оставь P-101. После проверки сними фильтр.']]],
 [],[],
 [null,null,[[home,'*Условное форматирование ▾|Форматировать как таблицу','В Excel выдели D2:D9 и выбери «Правила выделения ячеек» → «Больше…». Укажи 1.','excel']]],
 [],
 [[[dataTab,'Текст по столбцам|*Удалить дубликаты|Проверка данных','Выдели только A1:B15. В группе «Работа с данными» выбери команду и отметь оба поля.']]]
 ]
 const grid='<svg viewBox="0 0 32 28" aria-hidden="true"><rect x="2" y="3" width="27" height="22" rx="1" fill="#fff" stroke="#527386"/><path fill="#287c5b" d="M2 3h27v6H2z"/><path stroke="#527386" fill="none" d="M11 9v16m9-16v16M2 14h27M2 20h27"/></svg>'
 function glyph(s){
  if(s.includes('Из таблицы'))return grid
  const path=/Новый источник|Создать запрос/.test(s)?'<path d="M5 2h13l6 6v17H5z M18 2v7h6 M9 12h8 M9 17h5"/><path stroke="#198355" stroke-width="3" d="M22 14v13m-6-6h13"/>'
   :/Показать/.test(s)?'<rect x="2" y="3" width="28" height="22"/><path fill="#94c2e6" d="M19 3h11v22H19z"/><path d="M5 8h11M5 13h11M5 18h11"/>'
   :/Закрыть/.test(s)?'<path d="M4 3h16v16H4z M4 8h16 M4 13h16 M10 3v16 M15 3v16"/><path stroke="#217346" stroke-width="3" d="M24 9v15m-6-6 6 6 6-6"/>'
   :/Недавние|Обновить/.test(s)?'<circle cx="16" cy="14" r="11"/><path stroke="#217346" stroke-width="2" d="M16 6v9l6 3"/>'
   :/Удалить/.test(s)?'<rect x="3" y="3" width="22" height="19"/><path d="M3 9h22M3 15h22"/><path stroke="#b53f29" stroke-width="3" d="m18 14 12 12M30 14 18 26"/>'
   :/Формат|Извлечь/.test(s)?'<text x="1" y="20" font-size="18" stroke="none" fill="#235e88">Ab</text>'
   :null
  return path?'<svg viewBox="0 0 32 28" fill="white" stroke="#527386" stroke-width="1.5" aria-hidden="true">'+path+'</svg>':grid
 }
 function frame([name,items,tip,mode],k){
  const xl=name===dataTab||mode==='excel'||k>=6
  const tabs=xl?['Файл',home,'Вставка','Формулы',dataTab,'Вид']:['Файл',home,transform,add,'Вид']
  const ribbon=tabs.includes(name),row=ribbon||mode==='fields'||name.startsWith('Заголов')||name.startsWith('Лист')
  const labels=items.split('|').map(s=>{
   const active=s.startsWith('*'),split=s.includes(' *▾')
   return '<div class="'+(active?'point':'')+'">'+(ribbon&&mode!=='stack'?glyph(s):'')+(split?s.split(' *')[0]+'<span class="point">▼</span>':s.replace('*',''))+'</div>'
  }).join('')
  return `<div class="mock"><div class="mockTitle">${xl?'Excel 2016':'Редактор Power Query'}${ribbon?'':' · '+name}</div>${ribbon?'<div class="mockTabs">'+tabs.map(t=>t===name?'<strong>'+t+'</strong>':'<span>'+t+'</span>').join('')+'</div>':''}<div class="mockArea ${row&&mode!=='stack'?'across':'down'} ${ribbon?'':'popup'}">${labels}</div></div><div class="mapTip">${tip}</div>`
 }
 function render(k,j){
  const steps=scenes[k]?.[j];if(!steps)return ''
  const titles=steps.map(([name,,,mode])=>name===dataTab||mode==='excel'||k>=6?'Excel':'Power Query')
  const location=steps.length>1?'<small class="mapSequence">'+titles.filter((t,i)=>!i||titles[i-1]!==t).join(' → ')+' · '+steps.length+' кадра</small>':''
  return `<div class="ribbonMap"><div class="mapHead"><strong>Где нажать · схема</strong><button type="button" data-zoom>Увеличить</button></div>${location}${steps.map((s,i)=>'<div class="mapPage" '+(i?'hidden':'')+'>'+frame(s,k)+'</div>').join('')}${steps.length>1?'<div class="mapFoot"><button type="button" data-move="-1" disabled>← Назад</button><span aria-live="polite">1 из '+steps.length+'</span><button type="button" data-move="1">Дальше →</button></div>':''}</div>`
 }
 document.addEventListener('click',e=>{
  const box=e.target.closest('.ribbonMap');if(!box)return
  if(e.target.closest('[data-zoom]')){
   const dialog=document.createElement('dialog')
   dialog.className='mapDialog';dialog.setAttribute('aria-label','Где нажать')
   dialog.innerHTML='<button class="mapClose" autofocus>Закрыть ×</button>'
   dialog.querySelector('button').onclick=()=>dialog.close()
   const copy=box.cloneNode(true);copy.querySelector('[data-zoom]').remove()
   dialog.append(copy);document.body.append(dialog)
   dialog.onclose=()=>dialog.remove();dialog.showModal();return
  }
  const b=e.target.closest('[data-move]');if(!b)return
  const pages=Array.from(box.querySelectorAll('.mapPage')),i=pages.findIndex(p=>!p.hidden)+Number(b.dataset.move)
  if(!pages[i])return
  pages.forEach((p,n)=>p.hidden=n!==i)
  box.querySelector('.mapFoot span').textContent=(i+1)+' из '+pages.length
  box.querySelector('[data-move="-1"]').disabled=!i
  box.querySelector('[data-move="1"]').disabled=i===pages.length-1
 })
 return {render}
})()
