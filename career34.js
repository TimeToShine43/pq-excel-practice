const career34=(()=>{
 const ranks=['Стажёр','Помощник аналитика','Аналитик по остаткам','Ведущий аналитик']
 const tasks=[
  ['Проверь отгрузку','Сколько штук A-01 нужно для сборки? Складов два. Включи оба, ремонт оставь отдельно.',
   [['Склад','ПДМ','Назначение','Шт.'],['Север','A-01','Сборка',12],['Юг','A-01','Ремонт',7],['Юг','A-01','Сборка',5],['Юг','A-02','Сборка',4]],
   17,'Отбери строки сразу по двум условиям — ПДМ и назначению. Сложи количества в оставшихся строках.',
   'В сборку идут 12 и 5 штук. Один ПДМ встречается у разных назначений.'],
  ['Найди повтор выгрузки','Сколько штук поступило? Номер документа уникален для операции. Повтор строки одного документа учитывай один раз.',
   [['Документ','ПДМ','Шт.'],['П-17','B-07',6],['П-18','B-07',6],['П-17','B-07',6],['П-19','B-08',9]],
   21,'Сравни номера документов. Равные количества у разных документов могут быть верными.',
   'П-17 попал в файл дважды. П-18 — отдельная поставка. Всего 6 + 6 + 9.'],
  ['Сверь ERP и Омегу','Сколько пар «ПДМ + назначение» требуют проверки? Учитывай отсутствующие строки даже при нулевом остатке. Прочерк означает отсутствие записи.',
   [['ПДМ','Назначение','ERP','Омега'],['C-02','Сборка',15,15],['C-02','Ремонт',4,7],['C-03','Сборка','—',0],['C-04','Ремонт',3,'—']],
   3,'Отметь отдельно неравные количества и пары, которые есть только в одной базе.',
   'У C-02 расходится ремонт. C-03 и C-04 есть только в одной базе. Общие суммы совпали, хотя три пары требуют проверки.']
 ]
 function step(v){
  if(v.career34<3)return v.career34
  if(v.folder26<3)return 3
  return v.finalStep<5?Math.min(4,v.career34):v.career34
 }
 function project(i,v){
  const first=i===3,n=first?v.folder26:v.finalStep,total=first?3:5
  const title=first?'Контроль двух CSV':'Пополнение пяти складов'
  const brief=first?'Проверь, что отчёт обновился, даже если итог не изменился.':'Сопоставь два дня и определи, куда в первую очередь направить поставку.'
  if(n<total)return [title,brief,null,null,null,null,`<p>${first?"Рекомендуется после урока 70. ":"Выпускная работа. "}Каждый этап займёт около 20–25 минут. После завершения вернись в «Персонаж» → «Карьера аналитика».</p><p>Принято этапов · ${n} из ${total}</p><a class="btn primary" href="${first?'#trainer/folder26/'+(n+1):'#trainer/final'}">${n?'Продолжить':'Начать'} проект →</a>`]
  if(first)return [title,'После обновления исчез код 0030, появился 0045. Сумма прежняя. Какое действие обосновано?',
   null,1,'Совпадение сумм не подтверждает полноту выгрузки. У пропавшей строки могло быть ошибочное количество.',
   'Проверь количество для 0030 в south.csv до вывода о нехватке.',['Подтвердить списание 0030','Проверить исходную строку 0030','Принять отчёт по общей сумме']]
  const a=diploma.source(0),b=diploma.source(1)
  return [title,'На сколько штук изменилась общая потребность? Вычти первый день из второго. Сохрани знак.',
   [['День','Потребность, шт.'],['Первый',a.total],['Второй',b.total]],b.total-a.total,
   'Сравни общие потребности двух дней. Снижение запиши со знаком минус.',
   'Изменение составило '+(b.total-a.total)+' шт. В первую очередь проверь склад «'+b.leader+'» и его потребность в '+b.max+' шт.']
 }
 function view(open=false,message=''){
  const v=mentor.read(),i=step(v),rank=+(i>=2)+(i>=4)+(i===5)
  const task=i<3?tasks[i]:i<5?project(i,v):null
  const [title,brief,rows,answer,,,extra]=task||[]
  const table=rows?'<table>'+rows.map((r,j)=>'<tr>'+r.map(x=>j?'<td>'+x+'</td>':'<th scope="col">'+x+'</th>').join('')+'</tr>').join('')+'</table>':''
  const control=Array.isArray(extra)?'<select required aria-label="Решение"><option value="">Выбери действие</option>'+extra.map((x,k)=>'<option value="'+k+'">'+x+'</option>').join('')+'</select>':'<input required autocomplete="off" inputmode="'+(i===4?'text':'numeric')+'" aria-label="Ответ целым числом" placeholder="Целое число">'
  return `<details class="career34" ${open?'open':''}>
   <summary>Карьера аналитика · ${ranks[rank]} <small>${i}/5 · ${title||'Карьера пройдена'}</small></summary>
   <p role="status" tabindex="-1">${message}</p>
   <p>${rank<3?'До повышения «'+ranks[rank+1]+'» осталось заданий — '+([2,4,5][rank]-i)+'. ':''}Игровая должность не влияет на процент обучения.</p>
   ${task?`<small>Руководитель · ${i<3?'Поручение':answer===null?'Проект':'Защита проекта'} ${i+1} из 5</small><h3>${title}</h3><p>${brief}</p>${table}
    ${answer===null?extra:`<form onsubmit="career34.check(event,${i})">${control}<button class="btn primary">Проверить</button></form><p class="feedback34" role="status"></p>`}`:
    '<h3>Оба проекта защищены</h3><p>Ты проверил обновление выгрузок и рассчитал потребность складов. Подготовь отчёт с результатами.</p><a class="btn primary" href="#trainer/portfolio">Открыть портфолио →</a>'}
  </details>`
 }
 function check(e,i){
  e.preventDefault()
  const form=e.currentTarget,v=mentor.read(),out=form.nextElementSibling
  if(!form.isConnected||step(v)!==i||i>=5)return
  const [,,,answer,hint,why]=i<3?tasks[i]:project(i,v)
  if(answer===null)return
  const value=form.querySelector('input,select').value.trim().replace('−','-')
  if(!/^[+-]?\d+$/.test(value)){out.textContent='Введи целое число.';return}
  if(Number(value)!==answer){out.textContent=hint;return}
  v.career34=Math.max(v.career34,i+1)
  if(!mentor.write(v)){out.textContent='Не удалось сохранить ответ. Повтори попытку.';return}
  form.closest('details').outerHTML=view(true,'Принято! '+why+([1,3,4].includes(i)?' Получено повышение.':''))
  document.querySelector('.career34 [role=status]').focus()
 }
 return {view,check}
})()
