const advanced=(()=>{
 const sql=[
 ['Сколько разных ПДМ на каждом складе','Выведи base и число уникальных pdm (unique_pdm).','Группировка по base. COUNT(DISTINCT pdm) считает только уникальные значения.','SELECT base,COUNT(DISTINCT pdm) AS unique_pdm FROM stock GROUP BY base'],
 ['Среднее количество по назначению','Выведи purpose и avg_qty — среднее количество на операцию, округлив до двух знаков.','AVG(qty) и ROUND(…,2), группировка по purpose.','SELECT purpose,ROUND(AVG(qty),2) AS avg_qty FROM stock GROUP BY purpose'],
 ['Коды с общим запасом не менее 15','Выведи pdm и total. Оставь коды с суммой qty не менее 15.','Сначала GROUP BY, затем HAVING SUM(qty)>=15.','SELECT pdm,SUM(qty) AS total FROM stock GROUP BY pdm HAVING SUM(qty)>=15'],
 ['Количество строк до и после удаления копий','Выведи raw_rows и unique_rows. Точная копия совпадает по всем четырём полям.','Для второй величины используй подзапрос SELECT DISTINCT pdm,purpose,qty,base.','SELECT (SELECT COUNT(*) FROM stock) AS raw_rows,(SELECT COUNT(*) FROM (SELECT DISTINCT pdm,purpose,qty,base FROM stock)) AS unique_rows'],
 ['Строки склада А без пары в Б','В уроке 39 ты искал отсутствующие пары через LEFT JOIN. Попробуй получить тот же результат через NOT EXISTS. Верни уникальные pdm, purpose склада А, для которых на Б нет такой пары. Объясни, почему проверка только по pdm может скрыть пропажу назначения. Сайт проверяет результат, способ сравни сам.','NOT EXISTS с двумя условиями сравнения; qty не часть ключа.','SELECT DISTINCT a.pdm,a.purpose FROM a WHERE NOT EXISTS(SELECT 1 FROM b WHERE b.pdm=a.pdm AND b.purpose=a.purpose)'],
 ['Пары, существующие на обоих складах','Выведи уникальные pdm,purpose, которые имеются и на А, и на Б.','Используй INTERSECT или EXISTS.','SELECT pdm,purpose FROM a INTERSECT SELECT pdm,purpose FROM b'],
 ['Баланс по двум базам без потерь','Выведи pdm, purpose, qty_a, qty_b, delta (Б минус А). Ноль при отсутствии пары.','Группируй stock по двум полям; CASE WHEN base=… THEN qty ELSE 0 END внутри SUM.','SELECT pdm,purpose,SUM(CASE WHEN base=\'А\' THEN qty ELSE 0 END) AS qty_a,SUM(CASE WHEN base=\'Б\' THEN qty ELSE 0 END) AS qty_b,SUM(CASE WHEN base=\'Б\' THEN qty ELSE -qty END) AS delta FROM stock GROUP BY pdm,purpose'],
 ['Отдельно ноль и отсутствие записи','Выведи pdm,purpose,rows_a,rows_b — количество операций по паре в А и Б, даже если qty=0.','COUNT с условием или SUM(CASE WHEN … THEN 1 ELSE 0 END).','SELECT pdm,purpose,SUM(CASE WHEN base=\'А\' THEN 1 ELSE 0 END) AS rows_a,SUM(CASE WHEN base=\'Б\' THEN 1 ELSE 0 END) AS rows_b FROM stock GROUP BY pdm,purpose'],
 ['Доля базы в общем количестве','Выведи base, qty_total и pct_total — процент общего остатка, округлив до сотых.','Подзапрос для общего итога. Умножь на 100.0 до деления.','SELECT base,SUM(qty) AS qty_total,ROUND(100.0*SUM(qty)/(SELECT SUM(qty) FROM stock),2) AS pct_total FROM stock GROUP BY base'],
 ['Ранг кодов по остатку','Выведи pdm,total,place. У одинаковых сумм одинаковый ранг, без пропусков номеров.','CTE с итогом по pdm и DENSE_RANK() OVER(ORDER BY total DESC).','WITH t AS(SELECT pdm,SUM(qty) AS total FROM stock GROUP BY pdm) SELECT pdm,total,DENSE_RANK() OVER(ORDER BY total DESC) AS place FROM t'],
 ['Дубли по всем полям','Выведи только точные копии: pdm,purpose,qty,base, copies — число одинаковых строк.','Группируй по всем четырём полям и фильтруй COUNT(*)>1 через HAVING. На первой выгрузке ответ может быть пустым.','SELECT pdm,purpose,qty,base,COUNT(*) AS copies FROM stock GROUP BY pdm,purpose,qty,base HAVING COUNT(*)>1'],
 ['Итоговый контроль расхождений','Выведи pdm,purpose,qty_a,qty_b,delta только для пар с отличающимися суммами.','CTE с условными суммами. Отбирай qty_a<>qty_b во внешнем SELECT.','WITH t AS(SELECT pdm,purpose,SUM(CASE WHEN base=\'А\' THEN qty ELSE 0 END) AS qty_a,SUM(CASE WHEN base=\'Б\' THEN qty ELSE 0 END) AS qty_b FROM stock GROUP BY pdm,purpose) SELECT pdm,purpose,qty_a,qty_b,qty_b-qty_a AS delta FROM t WHERE qty_a<>qty_b']
 ]
 const cases=[...advancedData,...sql.map(([title,task,hint,reference])=>({title,task,steps:[hint],reference,tool:'SQL'}))]
 const groups=[['Надёжная подготовка данных',0,8,'Мятное свечение','#43e5b3'],['Расчёты и контроль',8,16,'Золотая искра','#ffc75e'],['Автоматизация выгрузок',16,24,'Ледяное сияние','#80d7ff'],['Показатели и отчёты',24,32,'Фиолетовый свет','#c8a7ff'],['SQL для сверки остатков',32,38,'Коралловое пламя','#ff9985'],['Независимый контроль SQL',38,44,'Звёздный свет','#f4f2ff']]
 const route=()=>/^#advanced\/(?:[1-9]|[1-3][0-9]|4[0-4])$/.test(location.hash)
 const index=()=>Number(location.hash.split('/')[1])-1
 const path=i=>'#advanced/'+(i+1)
 const title=i=>cases[i]?.title||'Упражнение'
 const rows=()=>mentor.read().advanced
 const done=i=>rows()[i][0]===1
 const next=()=>{const r=rows(),i=r.findIndex(x=>!x[0]);return i<0?null:{i,title:title(i),path:path(i),desc:cases[i].task,code:'a'+(i+1)}}
 const nextPath=()=>next()?.path||(mentor.read().finalStep===5?'#trainer/office':'#trainer/final')
 const ready=()=>!campaign.state().next
 const count=()=>rows().filter(x=>x[0]).length
 const passGroup=(g,r=rows())=>r.slice(g[1],g[2]).every(x=>x[0])
 const aura=()=>{const v=mentor.read(),g=groups[v.aura-1];return g&&passGroup(g,v.advanced)?' aura'+v.aura:''}
 const esc=guide.escape
 const drafts=new Map()
 let active=null
 function stop(){if(active){active.terminate();active=null}}
 function routePanel(){
  const r=rows(),n=next()?.i,open=ready()
  return `<section class="advRoute"><div class="trailHead"><h2>Продолжение маршрута · ${count()} из 44</h2></div><p>${open?'Следующие уроки открываются по порядку.':'Откроется после завершения основных 46 квестов.'} Навыки продвинутого этапа учитываются отдельно.</p><div class="trail">${groups.map(([name,a,b,reward],g)=>`<details class="paper" ${open&&n>=a&&n<b?'open':''}><summary><span>Глава ${g+9}</span><strong>${name}</strong><b>${r.slice(a,b).filter(x=>x[0]).length} / ${b-a}</b></summary>${cases.slice(a,b).map((c,j)=>{const i=a+j,access=open&&(r[i][0]||i===n),tag=access?'a':'div';return `<${tag} class="trailRow ${r[i][0]?'won':open&&i===n?'active':''}" ${access?'href="'+path(i)+'"':''}><b>${r[i][0]?'✓':47+i}</b><span>${esc(c.title)}</span><small>${r[i][0]?'Повторить':open&&i===n?'Начать →':'Позже'}</small></${tag}>`}).join('')}<div class="chapterPrize">${passGroup(groups[g],r)?'✓ Открыто':'Награда за главу'} · ${reward}</div></details>`).join('')}</div></section>`
 }
 function panel(){
  const r=rows(),finished=count(),first=r.filter(x=>x[0]&&x[3]===100&&!x[2]).length
  return `<section class="paper zone advProgress"><h2>Продвинутые задачи</h2><div class="advMetric"><b>${Math.round(finished/44*100)}%</b><span>${finished} из 44 · без подсказок с первой проверки: ${first}</span></div><div class="advMeter"><i style="width:${finished/44*100}%"></i></div><p>Этот этап не меняет процент основной цели. ${ready()?'':'Сначала заверши основной маршрут.'}</p>${ready()?'<a href="'+nextPath()+'">Продолжить →</a>':''}</section>`
 }
 function wardrobe(){
  const v=mentor.read()
  return `<section class="paper zone advWard"><h2>Свечение героя за продвинутые главы</h2><div class="advOptions"><button class="btn" aria-pressed="${!v.aura}" onclick="advanced.equip(0)">Без свечения</button>${groups.map((g,i)=>`<button class="btn" style="--shine:${g[4]}" ${passGroup(g,v.advanced)?'':'disabled'} aria-pressed="${v.aura===i+1}" onclick="advanced.equip(${i+1})"><i></i>${g[3]} <small>${v.advanced.slice(g[1],g[2]).filter(x=>x[0]).length}/${g[2]-g[1]}</small></button>`).join('')}</div></section>`
 }
 function equip(i){
  if(i<0||i>groups.length||i&&!passGroup(groups[i-1]))return
  const v=mentor.read();v.aura=i;if(mentor.write(v)){refreshHero();main.innerHTML=profile();document.querySelector('.advWard').scrollIntoView({block:'nearest'})}
 }
 function hint(i){const v=mentor.read();if(!v.advanced[i][0]&&!v.advanced[i][2]){v.advanced[i][2]=1;mentor.write(v)}}
 function show(){
  const i=index(),c=cases[i],r=rows()[i],n=next()?.i
  if(!ready()||!r[0]&&i!==n)return '<section class="workspace paper zone"><h1>Урок пока закрыт</h1><p>Сначала заверши предыдущие задания.</p><a class="btn primary" href="#home/0">К маршруту →</a></section>'
  const sql=!!c.reference
  return `<div class="workspace advLesson"><div class="crumb"><a href="#home/0">Маршрут</a> → Урок ${47+i} из 90</div><div class="meta">${c.tool} · ${sql?'10–20':'20–25'} мин ${r[0]?' · ✓ Выполнено':''}</div><h1>${esc(c.title)}</h1><section class="paper zone"><h2>Задача</h2><p>${esc(c.task)}</p>${sql?`<p>Таблица stock. Выполняется SQLite в браузере на двух наборах данных. Синтаксис Excel не нужен.</p>${guide.table([['pdm','purpose','qty','base'],...inventory])}`:`<div class="actions"><button class="btn primary" onclick="advanced.download(${i})">Скачать книгу XLSX</button>${c.folder?'<button class="btn" onclick="advanced.folder('+i+')">Скачать ZIP с CSV</button>':''}</div><p>В книге исходники названы Input1, Input2 и т. д. Сохрани итог на листе «Итог» с указанными заголовками, без общего итога.</p><details><summary>Посмотреть исходные таблицы</summary>${Object.entries(c.source).map(([name,t],j)=>'<h3>'+esc(name)+' · Input'+(j+1)+'</h3>'+guide.table(t.slice(0,6))).join('')}</details><h3>Заголовки результата</h3>${guide.table([c.table[0]])}</section>`}
  ${sql?'</section>':''}${advancedHelp.render(i,c,recall.checkpoint(i))}
  <section class="paper zone"><h2>Проверка результата</h2><label for="advInput">${sql?'SQL-запрос':'Вставь таблицу с заголовками из Excel'}</label><textarea id="advInput" rows="8" spellcheck="false" oninput="advanced.draft(${i},this.value)" placeholder="${sql?'SELECT …':'Скопируй диапазон из Excel'}">${esc(drafts.get(i)||'')}</textarea>${sql?'':book.field('advInput')}<div class="actions"><button class="btn primary" id="advCheck" onclick="advanced.submit(${i})">Проверить</button></div><div id="advFeedback" role="status"></div><p class="muted">Попыток: ${r[1]}. Проверяются ${sql?'результаты запросов на двух выгрузках':'значения итоговой таблицы'}. Способ решения оценивай по шагам и структуре книги.</p></section></div>`
 }
 const draft=(i,s)=>drafts.set(i,s)
 function result(i,score,ok,html){
  const v=mentor.read(),r=v.advanced[i],fresh=!r[0]&&ok
  r[1]++;if(r[3]===-1)r[3]=score;r[4]=mentor.today();if(ok)r[0]=1
  recall.apply(v,i,score,ok);const saved=mentor.write(v),f=document.querySelector('#advFeedback')
  if(!saved){f.textContent='Не удалось сохранить результат. Проверь хранилище браузера.';return}
  if(ok){journal.finish();campaign.banner();refreshHero()}
  const g=groups.find(g=>i>=g[1]&&i<g[2]),reward=fresh&&passGroup(g,v.advanced)
  f.className=ok?'check':'warn'
  f.innerHTML=html+(reward?'<p>Новая награда: '+esc(g[3])+' · <a href="#hero/0">Примерить →</a></p>':'')+(ok?'<div class="actions"><a class="btn primary" href="'+nextPath()+'">Следующее задание →</a></div>':'')
 }
 function submit(i){
  if(i!==index()||!ready()||!done(i)&&next()?.i!==i)return
  const c=cases[i],area=document.querySelector('#advInput'),s=area.value.trim(),f=document.querySelector('#advFeedback')
  if(!s){f.textContent='Сначала введи результат.';return}
  if(c.reference){
   if(!/^(SELECT|WITH)\b/i.test(s)||s.replace(/;$/,'').includes(';')){f.textContent='Введи один запрос SELECT или WITH.';return}
   stop();const b=document.querySelector('#advCheck'),owner=transferProgress.owner()
   let worker
   try{worker=active=new Worker('query-worker.js?v=59')}catch{f.textContent='Не удалось запустить SQLite. Обнови страницу.';return}
   b.disabled=true;f.textContent='Проверяю обе выгрузки…'
   const finish=()=>{worker.terminate();if(active===worker)active=null;b.disabled=false}
   const timeout=setTimeout(()=>{if(active!==worker)return;finish();if(b.isConnected)f.textContent='Запрос выполняется слишком долго. Проверь условия.'},6000)
   worker.onmessage=({data:{issue,result:res,unavailable}})=>{clearTimeout(timeout);if(active!==worker)return;finish();if(!b.isConnected)return
    if(area.value.trim()!==s||owner!==transferProgress.owner()){f.textContent='Запрос изменился. Проверь новую версию.';return}
    if(unavailable){f.textContent=issue;return}
    result(i,issue?0:100,!issue,'<b>'+esc(issue||'Верно на обеих выгрузках.')+'</b>'+(res?guide.table([res.columns,...res.values]):''))}
   worker.onerror=()=>{clearTimeout(timeout);if(active!==worker)return;finish();if(b.isConnected)f.textContent='Не удалось запустить SQL. Попробуй обновить страницу.'}
   worker.postMessage({i:-1,reference:c.reference,query:s});return
  }
  const audit=guide.auditTable(s,c.table,c.key,-1)
  if(audit.problem){f.className='warn';f.textContent=audit.problem;return}
  const score=Math.round(100*audit.matched/Math.max(c.table.length-1,audit.matched+audit.wrong+audit.dup+audit.extra+audit.bad))
  result(i,score,audit.ok,'<b>'+score+'% · '+esc(audit.msg)+'</b>'+(audit.details.length?guide.table([['Ошибка','Ключ','Разбор'],...audit.details]):''))
 }
 // Generic workbook with editable named source tables and an empty answer sheet.
 const X='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/relationships'
 const xml=s=>'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+s
 const x=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
 const col=n=>{let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s}
 function workbook(i){
  const c=typeof i==='number'?cases[i]:i,entries=[...Object.entries(c.source),['Итог',[c.table[0]]]],files={},types=[],rels=[]
  const add=(name,body,kind)=>{files[name]=fflate.strToU8(xml(body));if(kind)types.push('<Override PartName="/'+name+'" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+kind+'+xml"/>')}
  const relationship=(id,target,type)=>'<Relationship Id="rId'+id+'" Type="'+R+'/'+type+'" Target="'+target+'"/>'
  const relationships=a=>'<Relationships xmlns="'+P+'">'+a.join('')+'</Relationships>'
  add('_rels/.rels',relationships([relationship(1,'xl/workbook.xml','officeDocument')]))
  add('xl/workbook.xml','<workbook xmlns="'+X+'" xmlns:r="'+R+'"><sheets>'+entries.map(([name,t],j)=>'<sheet name="'+x(name)+'" sheetId="'+(j+1)+'" r:id="rId'+(j+1)+'"/>').join('')+'</sheets></workbook>','sheet.main')
  entries.forEach(([name,t],j)=>{
   const k=j+1,source=j<entries.length-1,ref='A1:'+col(t[0].length-1)+t.length
   rels.push(relationship(k,'worksheets/sheet'+k+'.xml','worksheet'))
   add('xl/worksheets/sheet'+k+'.xml','<worksheet xmlns="'+X+'" xmlns:r="'+R+'"><dimension ref="'+ref+'"/><cols><col min="1" max="'+t[0].length+'" width="22" customWidth="1"/></cols><sheetData>'+t.map((row,m)=>'<row r="'+(m+1)+'">'+row.map((v,n)=>{const a=col(n)+(m+1);return v===null||v===undefined?'':typeof v==='number'?'<c r="'+a+'"><v>'+v+'</v></c>':'<c r="'+a+'" t="inlineStr"><is><t xml:space="preserve">'+x(v)+'</t></is></c>'}).join('')+'</row>').join('')+'</sheetData>'+(source?'<tableParts count="1"><tablePart r:id="rId1"/></tableParts>':'')+'</worksheet>','worksheet')
   if(source){
    add('xl/worksheets/_rels/sheet'+k+'.xml.rels',relationships([relationship(1,'../tables/table'+k+'.xml','table')]))
    add('xl/tables/table'+k+'.xml','<table xmlns="'+X+'" id="'+k+'" name="Input'+k+'" displayName="Input'+k+'" ref="'+ref+'" totalsRowShown="0"><autoFilter ref="'+ref+'"/><tableColumns count="'+t[0].length+'">'+t[0].map((h,n)=>'<tableColumn id="'+(n+1)+'" name="'+x(h)+'"/>').join('')+'</tableColumns><tableStyleInfo name="TableStyleMedium2" showRowStripes="1"/></table>','table')
   }
  })
  add('xl/_rels/workbook.xml.rels',relationships(rels))
  add('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+types.join('')+'</Types>')
  return fflate.zipSync(files)
 }
 function save(bytes,name,type){const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)}
 function download(i){save(workbook(i),'Lesson_'+(47+i)+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
 function folder(i){
  const files={};Object.entries(cases[i].source).forEach(([name,t])=>files[name+'.csv']=fflate.strToU8('\ufeff'+t.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n')))
  save(fflate.zipSync(files),'Lesson_'+(47+i)+'_CSV.zip','application/zip')
 }
 return {route,show,routePanel,panel,wardrobe,equip,aura,title,next,nextPath,count,submit,hint,draft,download,folder,workbook,stop,cases}
})()
