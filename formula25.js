// Optional rehearsal for Excel_01. No storage, scoring, or interaction with lesson marks.
const formula25=(()=>{
 const rows=[
  ['P-101','Сборка',12],['P-102','Ремонт',7],['P-103','Сборка',5],['P-101','Резерв',3],
  ['P-104','Ремонт',9],['P-101','Сборка',8],['P-102','Ремонт',4],['P-105','Сборка',0]
 ]
 const source=['База!$A$2:$A$9','База!$B$2:$B$9','База!$C$2:$C$9','База!C2:C9']
 const criteria=['A2','B2','$A$2','$B$2']
 const fields=[
  ['Что складываем?',source,2,'Нужен столбец количества. При копировании вниз границы всех восьми операций должны остаться на месте.'],
  ['Где искать ПДМ?',source,0,'Сравни код из итога с кодами на листе «База». Назначение проверяется отдельно.'],
  ['Какой ПДМ нужен?',criteria,0,'Возьми код из текущей строки листа «Итог». При копировании вниз номер строки должен измениться.'],
  ['Где искать назначение?',source,1,'Выбери все восемь текстовых значений назначения на листе «База».'],
  ['Какое назначение нужно?',criteria,1,'В строке итога назначение записано справа от кода. Оставь номер строки подвижным.']
 ]
 function render(j){
  if(j!==1&&j!==2)return ''
  const sum=j===1
  return (sum?pilot30.choose(rows):"")+`<details class="arg25" data-op="${sum?'sum':'count'}"><summary>Попробовать по аргументам</summary>
   <p>Лист «Итог», ячейка ${sum?'C2':'D2'}. В A2 стоит P-101, в B2 — Сборка. ${sum?'Найди сумму в штуках.':'Узнай число операций. Здесь нет отдельного диапазона для суммы.'} Выбери ссылки для протягивания вниз. Сначала проверь код, затем назначение.</p>
   <table><caption>Лист «База»</caption><thead><tr><th>№</th><th>A · ПДМ</th><th>B · Назначение</th><th>C · Количество</th></tr></thead>
   <tbody>${rows.map((r,i)=>'<tr><th scope="row">'+(i+2)+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>
   ${fields.map(([title,values],i)=>!sum&&!i?'':'<label>'+title+'<select data-part="'+i+'"><option value="">Выбери ссылку</option>'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('')}
   <button type="button" class="btn">Проверить ссылки</button>
   <p id="arg25-${j}" role="status"></p></details>`+formula301.render(j)
 }
 function clear(box){
  const status=box.querySelector('[role=status]')
  status.textContent=''
  box.append(status)
  box.querySelectorAll('[aria-invalid]').forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')})
  box.querySelectorAll('tr.hit').forEach(x=>x.classList.remove('hit'))
 }
 document.addEventListener('change',e=>{
  if(e.target.matches('.arg25 select'))clear(e.target.closest('.arg25'))
 })
 document.addEventListener('click',e=>{
  const box=e.target.closest('.arg25 button')?.closest('.arg25')
  if(!box)return
  clear(box)
  const out=box.querySelector('[role=status]')
  for(const el of box.querySelectorAll('select')){
   const [label,choices,correct,tip]=fields[el.dataset.part]
   if(el.value!==choices[correct]){
    el.setAttribute('aria-invalid','true')
    el.closest('label').after(out)
    el.setAttribute('aria-describedby',out.id)
    out.textContent=label+' '+(!el.value?'Выбери ссылку.':el.value.includes('$')&&choices===criteria?'С такой ссылкой при протягивании останется строка 2. '+tip:tip)
    el.focus({preventScroll:true})
    el.scrollIntoView({block:'center',behavior:'instant'})
    return
   }
  }
  const numbers=[],values=[]
  box.querySelectorAll('tbody tr').forEach((tr,i)=>{
   const [code,purpose,qty]=rows[i]
   if(code==='P-101'&&purpose==='Сборка'){
    tr.classList.add('hit');numbers.push(i+2);values.push(qty)
   }
  })
  const total=box.dataset.op==='sum'?values.join(' + ')+' = '+values.reduce((a,b)=>a+b,0)+' шт.':values.length+' операции.'
  out.textContent='Верно. Подошли строки '+numbers.join(' и ')+'. Получилось '+total+' Резерв не входит. В следующей строке критерии станут A3 и B3, а диапазоны базы сохранятся.'
 })
 return {render,rows}
})()
