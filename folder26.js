// Optional practice. Independent answer tables, checked against the actual ZIP in folder26-qa.py.
const folder26=(()=>{
 const base='#trainer/folder26/',route=()=>/^#trainer\/folder26\/[123]$/.test(location.hash)
 const names=['north.csv','south.csv']
 const source=[
  ['ПДМ;Назначение;Количество\n0012;Сборка;6\n0012;Резерв;0\n0012;Сборка;2\n0024;Ремонт;ошибка',
   'Шт;Код;Цель\n3;0012;Сборка\n5;0024;Ремонт\n4;0030;Сборка\n2;0030;Сборка'],
  ['ПДМ;Назначение;Количество\n0012;Сборка;9\n0012;Резерв;1\n0024;Ремонт;2\n0045;Резерв;0',
   'Цель;Шт;Код\nСборка;2;0012\nРемонт;5;0024\nСборка;ошибка;0030\nРезерв;3;0045']
 ]
 const steps=[
  {title:'Две структуры в одной папке',goal:'Сколько строк пришло из каждого файла и сколько из них содержат ошибку количества?',
   columns:['Файл','Строк','Ошибок'],rows:[['north.csv',4,1],['south.csv',4,0]],
   action:'Распакуй архив. Создай пустую папку «Текущие» и скопируй туда только два CSV из A. Книгу отчёта сохрани рядом с папкой. Подключи папку и назови запрос «Вход». Сделай ссылку на него для отчёта «Контроль».',
   hint:'Приведи имена полей к общей схеме до объединения. Сохрани имя файла. В «Контроле» сгруппируй по файлу и посчитай все строки и сумму флага ошибки.',
   check:'Перед группировкой проверь, что у кода 0012 оба нуля на месте, а текст «ошибка» отмечен отдельно.'},
  {title:'Собрать остатки',goal:'Покажи по каждой паре ПДМ и назначения сумму штук и число принятых партий.',
   rows:[['0012','Сборка',11,3],['0012','Резерв',0,1],['0024','Ремонт',5,1],['0030','Сборка',6,2]],
   action:'Оставь файлы A в «Текущих». Создай от «Входа» ещё одну ссылку «Итог». Исключи ошибочные количества, сохрани настоящие нули. Каждая строка — отдельная партия.',
   hint:'В «Итоге» отфильтруй Ошибка = 0. На вкладке «Главная» выбери «Группировать по» и расширенный режим. Ключи — ПДМ и Назначение. Агрегаты — сумма Шт и количество строк.',
   check:'Сравни сумму столбца «Партий» с числом строк за вычетом ошибок. В отчёте не должно быть строки общего итога.'},
  {title:'Проверить обновление',goal:'Замени источники и сдай обновлённый «Итог» без ручного исправления ячеек.',
   rows:[['0012','Сборка',11,2],['0012','Резерв',1,1],['0024','Ремонт',7,2],['0045','Резерв',3,2]],
   action:'Замени оба CSV в «Текущих» одноимёнными файлами из B. В книге Excel нажми «Данные» → «Обновить всё». Дождись завершения и сохрани книгу.',
   hint:'В south.csv изменился порядок полей. Если отчёт сломался, проверь, что поля выбираются по заголовкам. Если остались старые данные, проверь путь к «Текущим» и время изменения файлов.',
   check:'Сравни «Контроль» с прошлой версией. Ошибка теперь в другом файле. Какой код исчез и какой появился?'}
 ]
 const program=String.raw`let
    Path = "C:\Учёба\Текущие",
    Read = (file as binary, name as text) =>
        let
            Raw = Csv.Document(file,[Delimiter=";", Encoding=65001]),
            Headers = Table.PromoteHeaders(Raw),
            Unified = Table.RenameColumns(Headers,
                {{"Код","ПДМ"},{"Цель","Назначение"},{"Шт","Количество"}}, MissingField.Ignore),
            Fields = Table.SelectColumns(Unified,{"ПДМ","Назначение","Количество"}),
            Qty = Table.AddColumn(Fields,"Шт",each try Number.FromText([Количество]) otherwise null),
            Flag = Table.AddColumn(Qty,"Ошибка",each if [Шт] = null then 1 else 0),
            Origin = Table.AddColumn(Flag,"Файл",each name)
        in Origin,
    Files = Table.SelectRows(Folder.Contents(Path),each List.Contains({"north.csv","south.csv"},[Name])),
    Rows = if Table.RowCount(Files) <> 2 then error "Проверь оба CSV" else
        Table.Combine(List.Transform(Table.ToRecords(Files),each Read([Content],[Name]))),
    Typed = Table.TransformColumnTypes(Rows,{{"ПДМ",type text},{"Шт",Int64.Type},{"Ошибка",Int64.Type}})
in Typed`
 const summary=[
  '= Table.Group(Вход, {"Файл"}, {{"Строк", each Table.RowCount(_), Int64.Type}, {"Ошибок", each List.Sum([Ошибка]), Int64.Type}})',
  '= Table.Group(Table.SelectRows(Вход, each [Ошибка]=0), {"ПДМ","Назначение"}, {{"Шт", each List.Sum([Шт]), Int64.Type}, {"Партий", each Table.RowCount(_), Int64.Type}})'
 ]
 function spec(i){
  const s=steps[i],columns=s.columns||['ПДМ','Назначение','Шт','Партий'],n=i?2:1
  return {type:'table',columns,keyColumns:columns.slice(0,n),numericColumns:columns.slice(n),expectedRows:s.rows}
 }
 function download(){
  const files={}
  source.forEach((set,i)=>set.forEach((csv,j)=>files['AB'[i]+'/'+names[j]]=fflate.strToU8(csv.replaceAll('\n','\r\n')+'\r\n')))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([fflate.zipSync(files)],{type:'application/zip'}))
  a.download='PQ-26.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function entry(){
  const done=mentor.read().folder26
  return '<section class="world-card folder26-entry"><div><p class="world-eyebrow">ЛАБОРАТОРИЯ POWER QUERY · ПОСЛЕ УРОКА 70</p><h2>Разные CSV, один отчёт</h2><p>Три занятия по 20–25 минут · пройдено '+done+' из 3 · без XP</p></div><a class="btn" href="'+base+Math.min(done+1,3)+'">'+(done===3?'Посмотреть':done?'Продолжить':'Начать')+' →</a></section>'
 }
 function show(){
  const i=Number(location.hash.at(-1))-1,s=steps[i],esc=guide.escape,done=mentor.read().folder26
  const head='<section class="paper mini24 recon25 folder26"><a href="#trainer/home">← Практика</a><p class="world-eyebrow">ЗАНЯТИЕ '+(i+1)+' ИЗ 3 · 20–25 МИН · EXCEL 2016</p><h1>'+s.title+'</h1>'
  if(i>done)return head+'<a class="btn" href="'+base+(done+1)+'">Сначала закончи занятие '+(done+1)+'</a></section>'
  return head+'<p>'+s.goal+'</p><button id="zip26" class="btn">Скачать A и B · ZIP</button> <button class="btn" onclick="window.print()">Печать</button><h2>Задание</h2><p>'+s.action+'</p><p>Формат CSV — UTF-8, разделитель «точка с запятой». Код — текст. Шт = Количество, Цель = Назначение, Код = ПДМ.</p><p><b>Перед сдачей</b> · '+s.check+'</p>'+
   '<details><summary>Где искать в Excel 2016</summary><p>Excel → Данные → Создать запрос → Из файла → Из папки. В другой сборке ищи «Получить данные» или «Новый запрос». В окне со списком файлов нажми «Изменить» или «Преобразовать данные». Не объединяй по одному образцу с разными заголовками.</p><p>Редактор Power Query → Главная → Расширенный редактор. Для ссылки щёлкни правой кнопкой по «Вход» слева → Ссылка. Для выгрузки используй «Закрыть и загрузить».</p></details>'+
   '<details><summary>Подсказка по логике</summary><p>'+s.hint+'</p></details>'+
   (i<2?'<details><summary>Показать пример M для этого этапа</summary>'+(i?'':'<p>В расширенном редакторе «Входа» замени код целиком. В Path укажи свой полный путь. Read обрабатывает один файл. Переименование идёт до объединения, а неверное количество получает отдельный флаг.</p><pre>'+esc(program)+'</pre>')+'<p>В запросе-ссылке открой «Вид» → «Строка формул». Замени выражение первого шага вместе со знаком равенства.</p><pre>'+esc(summary[i])+'</pre></details>':'')+
   '<h2>Проверка таблицы</h2><p>Вставь строки с заголовками или выбери лист из сохранённой книги. Проверяются значения. Текст ответа после выхода не сохраняется.</p><b>'+spec(i).columns.join(' · ')+'</b>'+book.field('answer26')+
   '<textarea id="answer26" rows="5" aria-label="Таблица с заголовками"></textarea><button class="btn primary" id="check26">Проверить</button><div role="status" id="miniResult" tabindex="-1"></div>'+
   (i===2?'<fieldset id="self26" hidden><legend>Таблица верна. Самопроверка процесса</legend>'+['Я заменил оба файла и обновил запрос без ручной правки итога.','В «Контроле» ошибка перешла с north.csv на south.csv.','Код 0030 исчез, а 0045 появился.'].map(t=>'<label><input type="checkbox">'+t+'</label>').join('')+'<button id="finish26" class="btn">Подтвердить обновление</button></fieldset>':'')+
   '<div class="actions">'+steps.map((_,j)=>j<=done&&j!==i?'<a href="'+base+(j+1)+'">Занятие '+(j+1)+'</a>':'').join('')+'</div></section>'
 }
 function mount(){
  const btn=document.querySelector('#check26')
  if(!btn)return
  const who=mini24State.owner(),hash=location.hash,i=Number(hash.at(-1))-1
  const out=document.querySelector('#miniResult'),area=document.querySelector('#answer26'),self=document.querySelector('#self26')
  document.querySelector('#zip26').onclick=download
  function notify(s){out.textContent=s;out.focus()}
  function finish(){
   try{
    if(!btn.isConnected||who!==mini24State.owner()||location.hash!==hash)throw Error()
    const raw=localStorage.getItem('mentor-1:'+who),v=mentor.normalize(raw===null?undefined:JSON.parse(raw))
    if(v.folder26<i)throw Error()
    if(v.folder26===i){v.folder26++;if(!mentor.write(v))throw Error()}
   }catch{return notify('Не удалось сохранить результат. Проверь профиль и доступ к хранилищу.')}
   if(self)self.hidden=true
   out.innerHTML=i===2?'Таблица проверена. Обновление отмечено тобой. <a href="#trainer/home">К практике</a>':'Верно. <a class="btn" href="'+base+(i+2)+'">К занятию '+(i+2)+' →</a>'
   out.focus()
  }
  area.oninput=()=>{out.textContent='';if(self){self.hidden=true;self.querySelectorAll('input').forEach(x=>x.checked=false)}}
  btn.onclick=()=>{
   const r=lab23Validator.check(area.value,spec(i))
   if(!r.ok)return notify(r.problem||r.msg+' '+r.details.slice(0,2).map(d=>d.join(' · ')).join('. '))
   if(!self)return finish()
   self.hidden=false;notify('Значения совпали. Отметь, что удалось проверить в Excel.')
  }
  if(self)document.querySelector('#finish26').onclick=()=>{
   if(self.hidden||!lab23Validator.check(area.value,spec(i)).ok||self.querySelector('input:not(:checked)'))return notify('Сверь таблицу и отметь все три пункта после обновления.')
   finish()
  }
 }
 return {route,entry,show,mount,spec}
})()
