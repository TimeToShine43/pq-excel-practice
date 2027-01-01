// Local rehearsals. Keep answers in the current DOM only.
const pilot30=(()=>{
 const sheet='На листе выбери A2 → Данные → Из таблицы (или «Из таблицы/диапазона»). На узкой ленте раскрой «Получение и преобразование».'
 const connect='Главная → Закрыть и загрузить ▾ → Закрыть и загрузить в… → Только создать подключение → ОК.'
 const reopen='Данные → Показать запросы (или «Запросы и подключения») → дважды щёлкни База_Б.'
 const append='Выбери База_Б → Главная → группа «Объединить» → Добавить запросы → База_А → ОК.'
 const load='У «Количество» выбери тип «Целое число» → Главная → Закрыть и загрузить.'
 const paths=[
  ['База_А. '+sheet,'Если открыт запрос База_А, оставайся здесь. Иначе вернись на лист База_А и выбери «Из таблицы».','Для База_А выбери «Только создать подключение» → ОК. Затем открой запрос А двойным щелчком в списке запросов.'],
  ['База_Б. '+sheet,'Если слева уже есть А и Б, выбери Б. Если открыта только А, сделай так. '+connect+' Затем на листе База_Б выбери A2 → Данные → Из таблицы.','Для А выбери «Только создать подключение» → ОК. На листе База_Б выбери A2 → Данные → Из таблицы. Если подключаешь Б, после ОК открой её из списка запросов.'],
  [reopen+' '+append,append,'Сохрани подключение → ОК. '+reopen+' '+append,'Отмени «Объединить запросы». Эта команда ищет совпадения по ключам и добавляет столбцы. Чтобы поместить строки друг под другом, выбери «Добавить запросы» → База_А → ОК.'],
  ['Если итог уже на листе, выдели числа столбца «Количество». Если есть только подключение, щёлкни запрос Б правой кнопкой → Загрузить в… → Таблица.',load,'Для результата выбери «Таблица» → Новый лист → ОК.']
 ]
 const signs=['В редакторе видны данные База_А.','Слева в редакторе есть База_А и База_Б.','В фильтре «База» доступны обе буквы, А и Б.','На листе есть общая таблица с колонкой «Количество».']
 function where(j){
  return `<details class="pilot30" data-step="${j}"><summary>Не вижу кнопку</summary>
   <label>Что сейчас видно?<select onchange="pilot30.show(this)"><option value="">Выбери окно</option>${['Лист с буквами A, B, C','Редактор с запросами слева','Импорт данных','Просят выбрать ключи'].slice(0,paths[j].length).map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>
   <p role="status"></p><p class="pilot30-fallback">${guide.escape(desk.helpHint(j))}</p>${j>=2?'<details><summary>Осталось шесть строк</summary><p>Проверь, подключена ли вторая база. Если слева оба запроса, открой База_Б и проверь шаг добавления. На листе сбрось фильтр по базе.</p></details>':''}</details>
   <div class="print30">${paths[j][j?1:0]} <b>Проверка.</b> ${signs[j]}</div>`
 }
 function show(el){
  const box=el.closest('details'),j=box.dataset.step
  // Keep the existing ribbon controls and their page counter in sync.
  const map=box.previousElementSibling
  const target=[[0,0,0],[2,0,1],[0,0,0,0],[1,0,1]][j][el.value]
  if(map?.matches('.ribbonMap')&&target!==undefined){
   const pages=[...map.querySelectorAll('.mapPage')]
   const current=pages.findIndex(p=>!p.hidden)
   if(pages[target]&&current>=0){
    const move=map.querySelector('[data-move="'+Math.sign(target-current)+'"]')
    for(let i=0;i<Math.abs(target-current);i++)move?.click()
   }
  }
  box.querySelector('p').textContent=el.value===''?'':paths[j][el.value]+' '+signs[j]
 }
 function number(label){
  return `<label>${label}<input type="text" inputmode="numeric" autocomplete="off"></label>`
 }
 function choose(rows){
  return `<div class="print30">На «Базе» отметь строки, где совпадают и ПДМ, и назначение. Сложи штуки для C2 и посчитай операции для D2. Повтори для P-102 и ремонта. Проверь, что в строке 3 диапазоны базы остались прежними, а критерии изменились.</div>
  <details class="pilot30" oninput="pilot30.reset(this,event)"><summary>Какие строки попадут в C2?</summary>
  <p>На листе «Итог» в A2 стоит P-101, в B2 — Сборка. Отметь операции листа «База», которые подходят по обоим полям.</p>
  ${rows.map((r,i)=>`<label class="pick30"><input type="checkbox" value="${i}">${i+2}. ${r.join(' · ')} шт.</label>`).join('')}
  ${number('C2 · Сколько штук?')}<button type="button" class="btn" onclick="pilot30.check(this)">Проверить выбор</button>
  <p role="status"></p><div hidden class="transfer30">
  <p><b>Что сравниваем?</b> Код из A на «Базе» с A2 на «Итоге», назначение из B с B2. Оба условия должны совпасть в одной строке.</p>
  <p><b>Что складываем?</b> Числа из C подходящих строк. Для D2 просто посчитай эти строки.</p>
  <p><b>Что меняется при протягивании?</b> Диапазоны базы закрепи знаком $, а ссылки на критерии оставь подвижными.</p>
  <p>Теперь самостоятельно заполни C3 и D3 в книге для P-102 и ремонта. Введи результаты ниже.</p>
  ${number('C3 · Штук')}${number('D3 · Операций')}
  <button type="button" class="btn" onclick="pilot30.transfer(this)">Сверить следующую строку</button><p role="status"></p></div></details>`
 }
 function reset(box,e){
  if(e.target.closest('.transfer30'))box.querySelector('.transfer30 p[role]').textContent=''
  else{
   box.querySelector('p[role]').textContent=''
   box.querySelector('.transfer30').hidden=true
  }
 }
 function check(btn){
  const box=btn.closest('details'),out=box.querySelector('p[role]'),v=box.querySelector('input[type=text]').value.trim()
  const picks=[...box.querySelectorAll('[type=checkbox]')]
  const bad=picks.find((el,i)=>el.checked&&(formula25.rows[i][0]!=='P-101'||formula25.rows[i][1]!=='Сборка'))
  if(v==='23')out.textContent='Проверь строку 5. У P-101 есть резерв. Совпадает ли его назначение с B2?'
  else if(v==='2')out.textContent='Похоже, ты посчитал операции. Для C2 сложи штуки из столбца C.'
  else if(bad)out.textContent='Строка '+(+bad.value+2)+'. Сравни '+(formula25.rows[bad.value][0]!=='P-101'?'код с A2.':'назначение с B2.')
  else if(picks.filter(x=>x.checked).length!==2)out.textContent='Проверь все строки до девятой. Отметь каждое совпадение обоих полей.'
  else if(v!=='20')out.textContent='Сложи количества отмеченных строк и запиши число в C2.'
  else{
   out.textContent='Верно. Строки 2 и 7 дают 12 + 8 = 20 штук.'
   box.querySelector('.transfer30').hidden=false
  }
 }
 function transfer(btn){
  const box=btn.parentElement,[sum,count]=[...box.querySelectorAll('input')].map(x=>x.value.trim())
  const out=box.querySelector('[role]')
  out.textContent=sum==='20'?'Сумма повторилась. Сравни C2 и C3 в строке формул. Перешли ли критерии с A2 и B2 на A3 и B3? Если да, проверь границы диапазонов.':
   sum==='2'?'Для C3 нужны штуки, а не число операций.':sum!=='11'?'Проверь обе колонки условий и границы базы.':
   count!=='2'?'Сумма верна. В D3 посчитай подходящие строки по тем же условиям.':
   'Верно. 7 + 4 = 11 штук в двух операциях. Сверены только числа. Проверь в строке формул, что критерии стали A3 и B3.'
  if(sum==='11'&&count==='2'&&(box.dataset.help||document.querySelector('#body1 .formula[open],#body2 .formula[open]'))){
   out.textContent+=' Решение открывалось. Проверь себя на другом примере без образца.'
   const extra=document.createElement('details')
   extra.innerHTML='<summary>Попробовать на новых данных</summary><p>Для P-307 есть три операции. Ремонт — 5 шт., резерв — 4 шт., ремонт — 8 шт. Сколько штук пошло на ремонт?</p>'+number('Штук на ремонт')+'<button type="button" class="btn">Проверить</button><p role="status"></p>'
   const field=extra.querySelector('input'),status=extra.querySelector('[role]')
   field.oninput=e=>{e.stopPropagation();status.textContent=''}
   extra.querySelector('button').onclick=()=>{
    const v=field.value.trim()
    status.textContent=v==='13'?'Верно. Обе операции ремонта дают 5 + 8.':v==='17'?'Проверь, не вошёл ли резерв.':'Отбери строки ремонта и сложи штуки.'
   }
   out.append(extra)
  }
 }
 function pivot(){
  const field=(title,opts)=>`<label>${title}<select><option value="">Выбери</option>${opts.map(v=>'<option>'+v+'</option>').join('')}</select></label>`
  const areas=['Столбцы','Значения','Строки','Фильтры']
  return `<p>Открой отдельную книгу Case_06.xlsx. Файл первого урока не нужен.</p>
   <div class="print30">Остатки → A2 → Вставка → Сводная таблица → Новый лист. Размести код и количество так, чтобы получить по одной строке на код и сумму в штуках.</div>
   <details class="pilot30" onchange="this.querySelector('[role]').textContent=''"><summary>Куда перетащить поля?</summary>
   <p>На листе «Остатки» одна строка — одна операция. В A2 указан код P-101, в C2 — 12 штук. Как собрать все операции каждого кода в одну строку?</p>
   <p>Нет панели справа? Щёлкни внутри сводной → Анализ → Список полей.</p>
   ${field('ПДМ · область',areas)}${field('Количество · область',areas)}${field('Как считать штуки?',['Количество','Сумма','Среднее'])}
   <button type="button" class="btn" onclick="pilot30.place(this)">Проверить поля</button><p role="status"></p></details>
   <p>Для независимой сверки выдели C2:C13 на листе «Остатки». Сравни «Сумму» в строке состояния с общим итогом сводной.</p>`
 }
 function place(btn){
  const [code,qty,op]=[...btn.parentElement.querySelectorAll('select')].map(e=>e.value)
  btn.nextElementSibling.textContent=code!=='Строки'?'ПДМ должен идти вниз по левому краю отчёта. Выбери область для подписей строк.':
   qty!=='Значения'?'Количество нужно вычислить для каждого кода. Выбери область вычисляемых значений.':
   op!=='Сумма'?'«Количество» считает непустые записи, «Среднее» делит итог на их число. Нужны все штуки вместе.':
   'Верно. Строки группируют операции по ПДМ, а в значениях складываются штуки. Повтори настройку в Excel.'
 }
 // The lesson clock and focus bar may wrap or overlap when Excel shares the screen.
 function reveal35(panel){
  let offset=0
  for(const bar of document.querySelectorAll('#clock,.coach-bar')){
   const style=getComputedStyle(bar)
   if(!['sticky','fixed'].includes(style.position)||!bar.getClientRects().length)continue
   const top=parseFloat(style.top)
   if(Number.isFinite(top))offset=Math.max(offset,top+bar.getBoundingClientRect().height)
  }
  window.scrollTo({top:window.scrollY+panel.getBoundingClientRect().top-offset-12,behavior:'instant'})
 }
 // Each host follows the existing lesson controls, including focus and independent mode.
 if(window.customElements && !customElements.get('lw-step35')){
  customElements.define('lw-step35',class extends HTMLElement {
   connectedCallback(){
    const body=this.closest('.stepBody'),lesson=this.closest('.guided')
    if(!body||!lesson)return
    const refresh=(printing=false)=>{
     if(!this.isConnected)return
     if(!printing&&(body.hidden||lesson.dataset.help==='2')){
      this.shortcut?.remove()
      this.dispose?.()
      this.dispose=null
     }else if(!this.dispose){
      this.dispose=window.ui35.mount(this,window.learn35,{id:this.dataset.lesson,step:Number(this.dataset.step)})
      const where=this.querySelector('.ui35-where')
      if(where){
       const jump=document.createElement('button')
       jump.type='button'
       jump.className='btn jump35'
       jump.textContent='Где кнопка? · '+this.querySelector('.ui35-title').textContent+' ↓'
       const panel=where.closest('.ui35')
       where.addEventListener('click',()=>{
        if(where.getAttribute('aria-expanded')==='true')reveal35(panel)
       })
       jump.onclick=()=>{
        where.focus({preventScroll:true})
        if(where.getAttribute('aria-expanded')==='true')reveal35(panel)
        else where.click()
       }
       this.shortcut=jump
       lesson.querySelector('.aim .flex')?.append(jump)
      }
     }
    }
    this.before=()=>refresh(true)
    this.after=()=>refresh()
    window.addEventListener('beforeprint',this.before)
    window.addEventListener('afterprint',this.after)
    this.observer=new MutationObserver(()=>refresh())
    this.observer.observe(body,{attributes:true,attributeFilter:['hidden']})
    this.observer.observe(lesson,{attributes:true,attributeFilter:['data-help']})
    refresh()
   }
   disconnectedCallback(){
    window.removeEventListener('beforeprint',this.before)
    window.removeEventListener('afterprint',this.after)
    this.shortcut?.remove()
    this.observer?.disconnect()
    this.dispose?.()
    this.dispose=null
   }
  })
 }
 function mount35(){
  if(!window.customElements?.get('lw-step35')||!window.ui35?.mount||window.learn35?.version!==1)return
  const key=excel?'excel:'+id:'pq:'+id
  if(key!=='pq:1'&&key!=='excel:2')return
  document.querySelectorAll('.guided .instruction .stepBody').forEach((body,step)=>{
   if(body.querySelector('lw-step35'))return
   const host=document.createElement('lw-step35')
   host.dataset.lesson=key
   host.dataset.step=step
   body.prepend(host)
  })
 }
 function adaptExcel(){
  mount35()
  const lesson=document.querySelector('#body1 .transfer30')
  if(!lesson)return
  const rows=mentor.read().mini24
  const variants=mini24State.items().filter(t=>t.family==='sumifs')
  const fluent=variants.length>=2&&variants.every(t=>{
   const r=rows[t.id]
   return r?.last?.ok&&!r.last.help&&!r.pending
  })
  for(const j of [1,2]){
   const hints=document.querySelector('#body'+j+' .world-hints')
   if(!hints)continue
   if(fluent)hints.querySelector('.world-level').open=false
   const solution=hints.querySelector('.formula')
   if(solution)solution.addEventListener('toggle',()=>{
    if(solution.open)lesson.dataset.help='yes'
   })
  }
 }
 return {where,show,choose,reset,check,transfer,pivot,place,adaptExcel}
})()
