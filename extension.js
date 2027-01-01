const extension=(()=>{
 const lessons=[
 ['Очистить коды одной функцией M','В файле Excel_03.xlsx открой лист «Импорт». Создай пустой запрос через «Данные» → «Создать запрос» → «Из других источников» и назови его CleanCode. В расширенном редакторе замени текст функцией ниже.','(s as nullable text) as nullable text =>\nif s = null then null else Text.Upper(Text.Trim(Text.Replace(s, Character.FromNumber(160), " ")))','Подключи лист «Импорт» как таблицу и вызови функцию в настраиваемом столбце, например CleanCode([Код]). Подставь реальное имя поля. Проверь код на пробелы. Затем в пустом запросе вычисли CleanCode(" p-107" & Character.FromNumber(160)).','Какой код получился?','P-107','Сначала подменяем неразрывный пробел обычным. Затем удаляем внешние пробелы и меняем регистр.'],
 ['Отделить ошибку от нуля','Создай в Excel таблицу со столбцом Сырьё и тремя значениями — 0, нет и 007. Задай столбцу текстовый формат до ввода. Подключи таблицу и удали автоматический шаг изменения типа, если он создал ошибки.','try Number.FromText([Сырьё]) otherwise null','Добавь настраиваемый столбец с выражением выше. Отфильтруй null и запиши исходное значение для уточнения. Удали фильтр и подсчитай числовые строки, включая ноль.','Сколько числовых значений осталось?','2','Значение «нет» не является количеством. Ноль и 7 — корректные числа.'],
 ['Проверить стабильность спроса','Введи в B2:E2 расход по неделям — 10, 20, 10, 20. Здесь четыре недели считаем полным периодом. Посчитай отношение стандартного отклонения к среднему и установи процентный формат.','=ЕСЛИ(СРЗНАЧ(B2:E2)=0;"Нет спроса";СТАНДОТКЛОН.Г(B2:E2)/СРЗНАЧ(B2:E2))','Для упражнения задай границы XYZ. X — до 10% включительно, Y — до 25% включительно, Z — выше 25%. Проверь также строку из четырёх нулей.','К какому классу относится первая строка? Латинская буква.','Z','Среднее 15, стандартное отклонение 5. Коэффициент около 33,33%. Для реального анализа границы выбирают под задачу.'],
 ['Сравнить оборачиваемость','Впиши в B2 и C2 остатки на начало и конец 30-дневного периода — 180 и 120 шт. В D2 укажи расход 300 шт. В E2 рассчитай средний остаток по двум датам, в F2 — на сколько дней расхода его хватает.','=ЕСЛИ(D2=0;"Нет расхода";СРЗНАЧ(B2:C2)*30/D2)','Сравни показатель с плановой поставкой через 18 дней. Проверь вторую строку с нулевым расходом. Для более точной оценки при скачках запасов нужны ежедневные остатки.','На сколько дней хватает среднего запаса в первой строке?','15','Средний остаток 150, расход 10 в день. До плановой поставки разрыв около трёх дней.']
 ]
 const sql=[
 ['Собрать итоги через CTE','Сначала сгруппируй stock по pdm и purpose, сложи qty. Затем из полученных итогов выбери только пары с суммой от 10. Верни pdm, purpose, total.','WITH totals AS (SELECT ... FROM stock GROUP BY ...) SELECT ... FROM totals WHERE ...','WITH totals AS (SELECT pdm,purpose,SUM(qty) AS total FROM stock GROUP BY pdm,purpose) SELECT pdm,purpose,total FROM totals WHERE total>=10'],
 ['Найти лидера каждой базы','Сложи qty по base и pdm. Верни по одному лидеру на базу. При равной сумме выбирай меньший код. Столбцы — base, pdm, total.','ROW_NUMBER() OVER (PARTITION BY base ORDER BY total DESC, pdm)','WITH s AS (SELECT base,pdm,SUM(qty) AS total FROM stock GROUP BY base,pdm), r AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY base ORDER BY total DESC,pdm) AS rn FROM s) SELECT base,pdm,total FROM r WHERE rn=1']
 ]
 function panel(){
  const bits=mentor.read().extension
  return `<section class="zone paper studio"><h2>Дополнительные занятия</h2><p>По 20–25 минут. Закрепи расчёты перед выпускным проектом. Эти задания не влияют на процент основного маршрута.</p>${[...lessons,...sql].map(([t],i)=>'<button class="skillLine" onclick="extension.open('+i+')"><span>'+(bits&1<<i?'✓ ':i+1+'. ')+t+'</span> →</button>').join('')}</section>`
 }
 function open(i){
  const query=i>=4,a=query?sql[i-4]:lessons[i]
  const d=desk.dialog(a[0],`<section class="studio"><p>${a[1]}</p>${query?guide.table([['pdm','purpose','qty','base'],...inventory]):i===0?'<a class="btn" href="Excel_03.xlsx" download>Скачать Excel_03.xlsx</a>':''}<details><summary>${query?'Подсказка':'Показать выражение'}</summary><pre></pre></details>${query?'':('<p>'+a[3]+'</p>')}<form><label>${query?'Напиши запрос для таблицы stock<textarea rows="6" required></textarea>':a[4]+'<input required>'}</label><button class="btn primary">Проверить</button></form><div role="status"></div></section>`)
  d.querySelector('pre').textContent=a[2]
  const out=d.querySelector('[role=status]'),f=d.querySelector('form')
  let worker,timer
  function stop(){clearTimeout(timer);worker?.terminate();worker=null;f.querySelector('button').disabled=false}
  d.addEventListener('close',stop)
  function finish(ok,text){
   stop();out.className=ok?'check':'warn';out.textContent=text
   if(ok){
    const v=mentor.read();v.extension|=1<<i;mentor.write(v)
    const b=document.createElement('button');b.className='btn';b.textContent='Готово';b.onclick=()=>{d.close();render()};out.append(b)
   }
  }
  f.onsubmit=e=>{
   e.preventDefault()
   if(!query){
    const ok=f.querySelector('input').value.trim().toUpperCase()===a[5]
    finish(ok,ok?'Верно. '+a[6]:'Проверь исходные данные и расчёт. '+a[6]);return
   }
   const q=f.querySelector('textarea').value.trim().replace(/;$/,'')
   if(!/^(select|with)\b/i.test(q)||q.includes(';'))return finish(false,'Введи один запрос SELECT или WITH.')
   const owner=transferProgress.owner()
   try{worker=new Worker('query-worker.js?v=59')}catch{return finish(false,'Не удалось запустить SQLite. Обнови страницу.')}
   const current=worker;f.querySelector('button').disabled=true
   timer=setTimeout(()=>finish(false,'Проверка заняла больше 10 секунд.'),10000)
   worker.onerror=()=>finish(false,'Проверка не запустилась.')
   worker.onmessage=({data})=>{
    if(current!==worker||!d.open)return
    if(owner!==transferProgress.owner()||f.querySelector('textarea').value.trim().replace(/;$/,'')!==q)return finish(false,'Запрос изменился. Проверь новую версию.')
    finish(!data.issue,data.issue||'Итоги верны на двух наборах данных.');if(data.result)out.insertAdjacentHTML('beforeend',guide.table([data.result.columns,...data.result.values]))}
   worker.postMessage({i:-1,reference:a[3],query:q})
  }
 }
 return {panel,open}
})()
