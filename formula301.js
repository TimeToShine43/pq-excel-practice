// Exercise-specific reference checker. Never evaluate pasted expressions.
const formula301=(()=>{
 function inspect(raw,cell){
  const sum=cell[0]==='C',row=cell[1]
  const text=raw.trim().toUpperCase()
  if(!text.startsWith('='))return 'Скопируй запись из строки формул вместе со знаком =. Значения ячейки недостаточно.'
  const m=/^=\s*([А-ЯЁA-Z]+)\s*\(([^()]*)\)$/.exec(text)
  if(!m)return 'Проверь скобки. Здесь можно разобрать одну функцию без вложенных выражений.'
  if(!['СУММЕСЛИМН','SUMIFS','СЧЁТЕСЛИМН','СЧЕТЕСЛИМН','COUNTIFS'].includes(m[1]))return 'Здесь разбираются только СУММЕСЛИМН и СЧЁТЕСЛИМН из этого урока.'
  if(sum!==['СУММЕСЛИМН','SUMIFS'].includes(m[1]))return sum?'В столбце C нужно сложить штуки. Ты считаешь операции.':'В столбце D нужно посчитать операции. Ты складываешь штуки.'
  if(m[2].includes(';')&&m[2].includes(','))return 'Выбери один разделитель аргументов для всей записи.'
  const args=m[2].split(/[;,]/).map(s=>s.trim())
  if(args.some(x=>!x)||args.length!==(sum?5:4))return sum?'Нужны диапазон суммы и две пары «диапазон и условие». Всего пять аргументов.':'Нужны две пары «диапазон и условие». Отдельного диапазона суммы здесь нет.'
  const seen=new Set()
  for(let i=0;i<args.length;){
   const label='Аргумент '+(i+1)+'. ',amount=sum&&i===0
   const ref=/^(?:БАЗА|'БАЗА')!\$?([A-Z])(\$?)2\s*:\s*\$?([A-Z])(\$?)9$/.exec(args[i++])
   if(!ref||ref[1]!==ref[3])return label+'Возьми один столбец листа «База» со строки 2 до строки 9. Укажи имя листа перед !.'
   const col=ref[1]
   if(amount&&col!=='C')return label+'Для суммы выбери столбец количества. ПДМ и назначение нужны для сравнения.'
   if(!amount&&!['A','B'].includes(col))return label+'Сравниваем ПДМ и назначение. Количество не является условием.'
   if(!ref[2]||!ref[4])return label+'При протягивании диапазон сдвинется. Закрепи оба номера строк знаком $ с помощью F4.'
   if(amount)continue
   if(seen.has(col))return label+'Этот столбец уже проверен. Добавь условие для второго признака.'
   seen.add(col)
   const criterion=args[i++],hint='Аргумент '+i+'. '
   const c=/^(?:(?:ИТОГ|'ИТОГ')!)?\$?([A-Z])(\$?)([1-9]\d*)$/.exec(criterion)
   if(!c)return hint+'Возьми условие из текущей строки листа «Итог». Введённый вручную код или текст не сменится при копировании.'
   if(c[1]!==col)return hint+(col==='A'?'Сравни код из базы с ПДМ на листе «Итог».':'Для назначения нужна ячейка назначения на листе «Итог».')
   if(c[3]!==row)return hint+'Сейчас условие из строки '+c[3]+'. В '+cell+' нужно взять строку '+row+'.'
   if(c[2])return hint+'Номер строки условия закреплён. Убери $ перед номером, чтобы условие менялось при копировании вниз.'
  }
  return ''
 }
 function render(j){
  const col=j===1?'C':'D'
  return `<details class="pilot30 refs301"><summary>Проверить свою формулу · ${col}2 или ${col}3</summary>
   <p>На листе «Итог» выдели ячейку. Скопируй текст из строки формул рядом с fx. Здесь проверяются ссылки и протягивание вниз в Excel_01.</p>
   <form onsubmit="event.preventDefault();formula301.review(this)" oninput="this.querySelector('[role]').textContent=''">
   <label>Ячейка<select><option>${col}2</option><option>${col}3</option></select></label>
   <label>Формула<input type="text" autocomplete="off" spellcheck="false" maxlength="512" placeholder="Начни со знака ="></label>
   <button class="btn" type="submit">Проверить формулу</button><p role="status"></p></form></details>`
 }
 function review(form){
  const cell=form.querySelector('select').value
  const error=inspect(form.querySelector('input').value,cell)
  form.querySelector('[role]').textContent=error||'Ссылки для '+cell+' подходят. В строке '+(+cell[1]+1)+' условия сдвинутся на одну строку, а диапазоны базы останутся на месте. Проверь вычисление в Excel.'
 }
 return {inspect,review,render}
})()
