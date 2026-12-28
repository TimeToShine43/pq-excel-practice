const exercise=(i=id)=>cases[(excel?6:0)+i]
function soloLink(i=id){
 const x=data[i],t=x.independent?'Решено без подсказки':x.transfer?'Решено с подсказкой':x.misses?'Исправить решение':'Самостоятельная работа'
 return `<a class="btn solo" href="#${prefix()}solo/${i}">${t}</a>`
}
function audit(s,a){
 const lines=s.replace(/^\ufeff/,'').split(/\r\n|\n|\r/).filter(r=>r.trim())
 if(!lines.length)return 'Вставь таблицу с заголовками.'
 const sep=lines[0].includes('\t')?'\t':lines[0].includes(';')?';':','
 const [header,...raw]=lines.map(r=>r.split(sep).map(v=>v.replace(/^"(.*)"$/,'$1').replaceAll('""','"')))
 const [head,...target]=a.table,idx=head.map(h=>header.indexOf(h)),missing=head.filter((_,k)=>idx[k]<0)
 if(missing.length)return 'Проверь названия полей. Не хватает «'+missing.join('», «')+'».'
 if(header.length!==head.length||raw.some(row=>row.length!==head.length))return 'В диапазоне должно быть ровно '+head.length+' столбцов. Убери вспомогательные поля.'
 if(!raw.length)return 'Скопированы только заголовки. Добавь строки результата.'
 const rows=raw.map(row=>idx.map((k,j)=>{
 let v=row[k]
 return typeof target[0][j]==='number'&&v.trim()?Number(v.replace(/[ \u00a0\u202f]/g,'').replace(',','.')):v
 }))
 const same=(r,v)=>r.every((x,j)=>v[j]===x)
 const bad=[],err=(message,why)=>bad.push(message+'\n'+why)
 let keys=a.key
 const left=target.filter(r=>{let n=rows.findIndex(v=>same(r,v));if(n<0)return true;rows.splice(n,1)})
 for(const r of left){
 let k=rows.findIndex(v=>keys.every(j=>v[j]===r[j])),label=keys.map(j=>r[j]).join(' / ')
 if(k<0){
 const near=rows.find(v=>keys.every(j=>String(v[j]).trim().toUpperCase()===String(r[j]).toUpperCase()))
 if(near)err('У «'+label+'» отличаются пробелы или регистр.','Сравни текстовые поля посимвольно.')
 else if(a===cases[9]&&rows.some(v=>v[0]===r[0]&&v[1]===r[1]))err('Проверь порядковый номер для '+r[0]+' / '+r[1]+'.',a.trap)
 else err('Не найдена строка «'+label+'».',a.trap)
 continue}
 const v=rows.splice(k,1)[0]
 const mismatches=head.filter((_,j)=>v[j]!==r[j])
 let why=a.trap
 if(a===cases[6]&&r[0]==='K-71'&&v[2]===20)why='В сумму попали и ремонт, и резерв. Проверь второе условие и ссылку на назначение в текущей строке.'
 if([cases[4],cases[11]].includes(a)&&r[4]!==0&&v[4]===-r[4])why='Отклонение противоположно ожидаемому. Проверь порядок вычитания по условию этой задачи.'
 if(a===cases[3]&&v[2]===1)why='Проверь, что группировка суммирует количество, а не считает строки.'
 if(v.some(Number.isNaN))why='В числовом поле есть текст или ошибка формулы. Исправь её перед сравнением.'
 err(label+' · проверь '+mismatches.join(', ')+'.',why)
 }
 if(rows.length){
 const extra=rows[0]
 if(target.some(r=>same(r,extra)))err('Повторная строка «'+extra.join(' · ')+'».','Проверь, не добавился ли источник дважды и не размножило ли строки соединение.')
 else err('Есть лишняя строка «'+extra.join(' · ')+'».',a.trap)
 }
 if(!bad.length)return null
 return {text:'Совпало строк — '+(target.length-left.length)+' из '+target.length+'. '+(raw.length===target.length?'':'В твоей таблице строк — '+raw.length+'.')+'\n\n'+bad[0]+'\n\nИсправь причину в книге и проверь весь диапазон ещё раз.'}
}
function checkSolo(){
 const x=data[id],a=exercise(),f=document.getElementById('feedback'),issue=audit(document.getElementById('input').value,a)
 if(issue){
 f.className='warn';f.innerText=issue.text||issue
 if(issue.text){x.misses=(x.misses||0)+1;save()}
 return
 }
 const score=goal.before();x.transfer=true;if(!x.hinted)x.independent=true;save();goal.record(score)
 f.className='check';f.innerHTML='<strong>Все строки и значения совпадают.</strong><p>'+a.why+'</p><div class="actions">'+btn('Закрепить вопросом','go(3)')+btn(id===5?'К прогрессу':'Следующий урок',id===5?'go(2)':'go(4,id+1)','')+'</div>'
}
