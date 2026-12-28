const book=(()=>{
 function field(target){
  return `<details class="bookImport"><summary>Проверить книгу XLSX</summary><p>Сохрани пересчитанную книгу в Excel. На листе результата оставь таблицу с заголовками без общего итога. Проверяются сохранённые значения. Запросы и формулы здесь не выполняются.</p><input type="file" accept=".xlsx" aria-label="Выбрать книгу XLSX" onchange="book.read(this,'${target}')"><div role="status"></div><div class="sheetPick"></div></details>`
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
  const doc=xml(bytes),lines=[],problems=[]
  let formulas=0
  for(const row of nodes(doc,'row')){
   const cells=[]
   for(const c of nodes(row,'c')){
    const pos=c.getAttribute('r')||'',t=c.getAttribute('t')
    const col=(pos.match(/^[A-Z]+/)?.[0]||'').split('').reduce((n,k)=>26*n+k.charCodeAt(0)-64,0)-1
    let x=value(c,'v')
    if(nodes(c,'f').length){formulas++;if(!x)problems.push(pos+' без сохранённого значения')}
    if(t==='e')problems.push(pos+' '+x)
    if(t==='s')x=strings[+x]??''
    if(t==='inlineStr')x=nodes(c,'t').map(n=>n.textContent).join('')
    if(!x)continue
    if(col<0||col>255)throw Error('Оставь только результат в первых 256 столбцах.')
    if(/[\t\r\n]/.test(x))throw Error('В ячейке '+pos+' есть перенос строки или табуляция. Очисти значение.')
    cells[col]=x
   }
   if(cells.length)lines.push(cells)
  }
  if(problems.length)throw Error('Проверь '+problems.slice(0,4).join(', ')+'. Пересчитай книгу в Excel и сохрани её.')
  if(lines.length<2)throw Error('Нужны заголовки и хотя бы одна строка данных.')
  const first=Math.min(...lines.map(r=>r.findIndex(Boolean))),len=Math.max(...lines.map(r=>r.length))
  const text=lines.map(r=>{r.length=len;return r.slice(first).join('\t')}).join('\n')
  return {text,formulas,rows:lines.length-1}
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
   const files=extract(/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml)$/)
   const relations=new Map(nodes(xml(files['xl/_rels/workbook.xml.rels']),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]))
   const tabs=nodes(xml(files['xl/workbook.xml']),'sheet').map(s=>{
    const ref=relations.get(s.getAttribute('r:id'))||''
    return [s.getAttribute('name'),ref.startsWith('/')?ref.slice(1):'xl/'+ref]
   }).filter(([,path])=>path.startsWith('xl/worksheets/'))
   const shared=files['xl/sharedStrings.xml'],strings=shared?nodes(xml(shared),'si').map(r=>nodes(r,'t').map(t=>t.textContent).join('')):[]
   if(!tabs.length)throw Error('Нет доступных листов.')
   const base=size,select=document.createElement('select'),button=document.createElement('button')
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
     out.textContent='Вставлено строк — '+parsed.rows+'. Ячеек с формулами — '+parsed.formulas+'. Теперь нажми кнопку проверки.'
    }catch(e){out.textContent=e.message}
   }
   pick.append(select,button)
  }catch(e){out.textContent=e.message||'Не удалось открыть XLSX. Вставь таблицу из Excel.'}
 }
 return {field,read}
})()
