const book=(()=>{
 const reports=new WeakMap()
 const evidence=target=>{const el=document.getElementById(target),r=reports.get(el);return r&&r.text===el.value?r:null}
 const calculated=[[2,3],[1],[1,2],[3,4],[4,5,6],[2,3,4,5]]
 const recommended=[['SUMIFS','COUNTIFS'],['INDEX'],['TRIM','VALUE'],['COUNTIF','IF'],['','MAX','IF'],['SUMIFS','SUMIFS','','IF']]
 const expected=target=>{
  if(target!=='input'||![1,9].includes(page)||!excel)return []
  const list=page===9?exercise().table:results[id],n=id===1&&page===9?[1,2]:calculated[id]
  return n.map(i=>list[0][i])
 }

 function field(target){
  return `<details class="bookImport"><summary>Проверить книгу XLSX</summary><p>Сохрани пересчитанную книгу в Excel. На листе результата оставь таблицу с заголовками без общего итога. Проверяются сохранённые значения. Дополнительно показываются формулы, связи и сводные, найденные в книге. Расчёты выполняются в Excel.</p><input type="file" accept=".xlsx" aria-label="Выбрать книгу XLSX" onchange="book.read(this,'${target}')"><div role="status"></div><div class="sheetPick"></div></details>`
 }
 const nodes=(n,name)=>Array.from(n.getElementsByTagNameNS('*',name))
 const value=(n,name)=>nodes(n,name)[0]?.textContent??''
 function xml(raw){
  if(!raw)throw Error('Не найден лист. Сохрани книгу как обычный XLSX.')
  const doc=new DOMParser().parseFromString(fflate.strFromU8(raw),'application/xml')
  if(nodes(doc,'parsererror').length)throw Error('Не удалось разобрать лист.')
  return doc
 }
 function sheet(bytes,strings){
  const doc=xml(bytes),lines=[],problems=[],marks=[]
  let formulas=0
  for(const row of nodes(doc,'row')){
   const cells=[],mark=[]
   for(const c of nodes(row,'c')){
    const pos=c.getAttribute('r')||'',t=c.getAttribute('t')
    const col=(pos.match(/^[A-Z]+/)?.[0]||'').split('').reduce((n,k)=>26*n+k.charCodeAt(0)-64,0)-1
    let x=value(c,'v')
    const formula=nodes(c,'f')[0]
    if(formula){formulas++;mark[col]=formula.textContent||'Общая формула';if(!x)problems.push(pos+' без сохранённого значения')}
    if(t==='e')problems.push(pos+' '+x)
    if(t==='s')x=strings[+x]??''
    if(t==='inlineStr')x=nodes(c,'t').map(n=>n.textContent).join('')
    if(!x)continue
    if(col<0||col>255)throw Error('Оставь только результат в первых 256 столбцах.')
    if(/[\t\r\n]/.test(x))throw Error('В ячейке '+pos+' есть перенос строки или табуляция. Очисти значение.')
    cells[col]=x
   }
   if(cells.length){lines.push(cells);marks.push(mark)}
  }
  if(problems.length)throw Error('Проверь '+problems.slice(0,4).join(', ')+'. Пересчитай книгу в Excel и сохрани её.')
  if(lines.length<2)throw Error('Нужны заголовки и хотя бы одна строка данных.')
  const first=Math.min(...lines.map(r=>r.findIndex(Boolean))),len=Math.max(...lines.map(r=>r.length))
  const text=lines.map(r=>{r.length=len;return r.slice(first).join('\t')}).join('\n')
  return {text,formulas,rows:lines.length-1,headers:lines[0].slice(first),columns:Array.from({length:len-first},(_,j)=>{
   const found=marks.slice(1).map(r=>r[first+j]).filter(Boolean)
   return {count:found.length,refs:found.filter(f=>f==='Общая формула'||/\$?[A-Z]{1,3}\$?\d+|\[[^\]]+\]/i.test(f)).length,example:found.find(f=>f!=='Общая формула')||found[0]||''}
  })}
 }
 async function read(el,target){
  const file=el.files[0];if(!file)return
  const wrap=el.closest('.bookImport'),out=wrap.querySelector('[role=status]'),pick=wrap.querySelector('.sheetPick')
  pick.replaceChildren();out.textContent='Читаю книгу…'
  try{
   if(file.size>25000000)throw Error('Сохрани лист результата в отдельной книге до 25 МБ.')
   const bytes=new Uint8Array(await file.arrayBuffer());if(!el.isConnected||file!==el.files[0])return
   let size=0
   function extract(pattern){return fflate.unzipSync(bytes,{filter:f=>{
    if(!pattern.test(f.name))return false
    size+=f.originalSize
    if(size>24000000)throw Error('Слишком большой лист. Скопируй таблицу результата в пустую книгу.')
    return true
   }})}
   const names=[];fflate.unzipSync(bytes,{filter:f=>{names.push(f.name);return false}})
   const files=extract(/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|connections\.xml)$/)
   const relations=new Map(nodes(xml(files['xl/_rels/workbook.xml.rels']),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]))
   const tabs=nodes(xml(files['xl/workbook.xml']),'sheet').map(s=>{
    const ref=relations.get(s.getAttribute('r:id'))||''
    return [s.getAttribute('name'),ref.startsWith('/')?ref.slice(1):'xl/'+ref]
   }).filter(([,path])=>path.startsWith('xl/worksheets/'))
   const connections=files['xl/connections.xml']?nodes(xml(files['xl/connections.xml']),'connection'):[]
   const mashup=connections.filter(r=>/Mashup/i.test(r.textContent)||nodes(r,'dbPr').some(n=>/Mashup/i.test(n.getAttribute('connection')||''))).length
   const pivots=names.filter(n=>/^xl\/pivotTables\/pivotTable\d+\.xml$/.test(n)).length
   const shared=files['xl/sharedStrings.xml'],strings=shared?nodes(xml(shared),'si').map(r=>nodes(r,'t').map(t=>t.textContent).join('')):[]
   if(!tabs.length)throw Error('Нет доступных листов.')
   const base=size,summary=document.createElement('div'),select=document.createElement('select'),button=document.createElement('button')
   select.setAttribute('aria-label','Лист результата')
   tabs.forEach(([name],i)=>select.add(new Option(name,i)))
   const chosen=tabs.findIndex(([n])=>/^(итог|результат|отчёт)$/i.test(n))
   if(chosen>=0)select.selectedIndex=chosen
   button.type='button';button.className='btn';button.textContent='Вставить с выбранного листа'
   out.textContent='Листов в книге — '+tabs.length+'. Выбери результат.'
   button.onclick=()=>{
    try{
     size=base
     const path=tabs[select.selectedIndex][1],parsed=sheet(extract({test:name=>name===path})[path],strings)
     const area=document.getElementById(target)
     area.value=parsed.text;area.dispatchEvent(new Event('input',{bubbles:true}))
     const wanted=expected(target)
     const full=wanted.length&&wanted.every(h=>{const c=parsed.columns[parsed.headers.indexOf(h)];return c?.count===parsed.rows&&c.refs===parsed.rows})
     const expectedMethods=page===9&&id===3?['COUNTIFS','IF']:recommended[id]
     const methods=wanted.map((h,j)=>{const fn=expectedMethods?.[j],col=parsed.columns[parsed.headers.indexOf(h)];return fn&&col?.example&&!col.example.toUpperCase().includes(fn+'(')?h:null}).filter(Boolean)
     const method=!!(full||target==='input'&&!excel&&[1,9].includes(page)&&mashup>0)
     reports.set(area,{text:parsed.text,method,mashup,pivots})
     const list=parsed.headers.map((h,j)=>[h||'Без заголовка',parsed.columns[j].count+' из '+parsed.rows,parsed.columns[j].example.slice(0,200)]).filter(r=>r[1]!=='0 из '+parsed.rows||wanted.includes(r[0]))
     summary.innerHTML='<details open><summary>Как устроена книга</summary><p>Подключений Power Query (поставщик Mashup) — '+mashup+'. Сводных таблиц — '+pivots+'. Это признаки на уровне всей книги.</p>'+
      (wanted.length?'<p>'+ (full?'Формулы со ссылками найдены во всех ожидаемых расчётных ячейках.':'Проверь расчётные столбцы: '+wanted.map(guide.escape).join(', ')+'. В части ячеек нет формул со ссылками.')+'</p>':'')+
      (methods.length?'<p>В примерах формул по полям '+methods.map(guide.escape).join(', ')+' не найден рекомендованный приём. Возможен альтернативный метод.</p>':'')+
      (list.length?guide.table([['Поле','Формул','Пример сохранённой формулы'],...list]):'')+
      '<small>Наличие формулы или подключения не доказывает правильность метода. Тренажёр не исполняет M и не пересчитывает Excel.</small></details>'

     out.textContent='Вставлено строк — '+parsed.rows+'. Ячеек с формулами — '+parsed.formulas+'. Теперь нажми кнопку проверки.'
    }catch(e){out.textContent=e.message}
   }
   pick.append(select,button,summary)
  }catch(e){out.textContent=e.message||'Не удалось открыть XLSX. Вставь таблицу из Excel.'}
 }
 return {field,read,evidence}
})()
