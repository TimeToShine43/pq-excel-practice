/* Professional English 3.7E: authored synthetic cases, no learned state. */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.LWEnglish37Data=v})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const links={x0:'#excel/lesson/0',x1:'#excel/lesson/1',x2:'#excel/lesson/2',x5:'#excel/lesson/5',p0:'#lesson/0',p1:'#lesson/1',p2:'#lesson/2',p3:'#lesson/3',p4:'#lesson/4',pivot:'#pivot/1',rec:'#trainer/mini24/reconcile'};
const categories={excel:'Excel 2016',pq:'Power Query',inventory:'Сверка запасов'};
const word=(id,group,en,ru,meaning,example,path)=>({id,group,en,ru,meaning,example,path:links[path]});
const terms=[
word('workbook','excel','workbook','книга Excel','Файл Excel, содержащий листы.','Open the workbook and check the data.','x0'),
word('worksheet','excel','worksheet','лист Excel','Один лист внутри книги.','Create a new worksheet for the totals.','x0'),
word('cell','excel','cell','ячейка','Поле таблицы, например B2.','Enter the quantity in cell B2.','x0'),
word('range','excel','cell range','диапазон ячеек','Набор ячеек, например A2:C8.','Select the range without the headers.','x0'),
word('formula','excel','formula','формула','Вычисление, использующее значения и ссылки.','Check the formula before you copy it.','x0'),
word('sumif','excel','SUMIF','СУММЕСЛИ','Сумма по одному критерию.','Use SUMIF for one condition.','x0'),
word('sumifs','excel','SUMIFS','СУММЕСЛИМН','Сумма по нескольким критериям одновременно.','Use SUMIFS to compare both fields.','x0'),
word('countifs','excel','COUNTIFS','СЧЁТЕСЛИМН','Число строк, для которых выполнены все условия.','Use COUNTIFS to check whether a record exists.','x0'),
word('absref','excel','absolute reference','абсолютная ссылка','Закреплённая ссылка, например $A$2.','Keep the range fixed with an absolute reference.','x0'),
word('pivot','excel','PivotTable','сводная таблица','Сводит данные по группам, например по ПДМ.','Create a PivotTable to summarize quantities.','pivot'),
word('query','pq','query','запрос','Набор шагов преобразования данных.','Open the query and check the applied steps.','p0'),
word('datatype','pq','data type','тип данных','Например текст или целое число.','Set the item code to Text.','p1'),
word('trim','pq','trim','обрезать пробелы по краям','Удаление крайних пробелов; не меняет внутренние.','Trim spaces from the item code.','p1'),
word('append','pq','Append Queries','Добавить запросы','Добавляет строки таблиц друг под другом.','Append the two queries before you group the rows.','p0'),
word('merge','pq','Merge Queries','Объединить запросы','Соединяет таблицы по выбранным полям.','Merge the queries by item code and purpose.','p4'),
word('groupby','pq','Group By','Группировать по','Объединяет строки по ключу и агрегирует значения.','Group by item code and purpose.','p3'),
word('dupe','pq','duplicate row','повторная строка','Повтор записи; разные операции с тем же товаром не обязательно дубли.','Check if this is a duplicate row.','p2'),
word('key','pq','composite key','составной ключ','Сочетание полей, например ПДМ + назначение.','Use both fields as a composite key.','p4'),
word('fullouter','pq','full outer join','полное внешнее соединение','Сохраняет строки из обеих таблиц, даже без пары.','Use a full outer join to keep unmatched records.','p4'),
word('balance','inventory','inventory balance','учётный остаток','Количество, зарегистрированное на выбранный момент.','Check the inventory balance in both systems.','rec'),
word('quantity','inventory','quantity','количество','Число единиц позиции.','The quantity is 12 units.','p3'),
word('reconcile','inventory','reconcile','сверять','Сопоставить результаты и выяснить расхождения.','Please reconcile the two inventory lists.','rec'),
word('discrepancy','inventory','discrepancy','расхождение','Разница между сравниваемыми данными; сама по себе не доказывает причину.','There is a discrepancy between the two systems.','x5'),
word('item','inventory','item code','код позиции (ПДМ)','Идентификатор товара, не переводится как конкретная аббревиатура PDM во всех компаниях.','Filter the list by item code.','p1'),
word('purpose','inventory','purpose','назначение','В нашем учебном контексте — цель использования позиции (Assembly/Reserve).','Check the purpose before you merge the rows.','p3'),
word('stocktake','inventory','stocktake','инвентаризация / пересчёт','Фактический подсчёт запасов, не только сравнение двух баз.','We will check the stocktake results.','rec'),
word('records','inventory','movement records','документы движений','Записи о поступлениях, выдаче или перемещениях.','I would verify the movement records.','rec'),
word('warehouse','inventory','warehouse','склад','Место хранения запасов.','Compare the balances for the same warehouse.','rec'),
word('shortage','inventory','shortage','недостача / нехватка','Недостаток относительно нужного или подтверждённого количества; разница двух баз ещё не доказывает физическую недостачу.','Check the records before reporting a shortage.','x5'),
word('surplus','inventory','surplus','излишек','Превышение относительно ожидаемого количества; нужно уточнить базу сравнения.','Verify the surplus before making an adjustment.','x5')
];
const cases=[
{id:'stock',label:'01 · Сверка запасов',title:'Сверка для коллеги',role:'Inventory colleague',minutes:'5–7 мин',task:'Please reconcile P-201 / Assembly in both systems and tell me what you would check next.',note:'Все строки — отдельные учебные записи. Сравни только Assembly; Reserve — другая пара того же кода. Напиши 2–3 предложения на английском.',
rows:[['P-201','Assembly','ERP',10],['P-201','Assembly','ERP',8],['P-201','Assembly','Omega',13],['P-201','Reserve','ERP',4],['P-201','Reserve','Omega',4]],
rubricMeaning:['Названа нужная пара P-201 / Assembly, Reserve не включён.','Для обоих источников рассчитаны суммы и верный знак разницы ERP − Omega (можно описать словами).','Предложена проверка документов движений; причина не утверждается без доказательств.'],
rubricLanguage:['Есть полные предложения с подлежащим и глаголом.','Корректный сравнительный оборот higher/lower или discrepancy; число согласовано с units.','Следующий шаг изложен коротко и деловым языком.'],
hints:[['Сначала два ключа','Отфильтруй P-201 и Assembly, затем отдельно сложи ERP и Omega.'],['Фразы','The ERP balance is … units; the discrepancy is …; I would verify …'],['Следующий шаг','Проверь документы движений и дату сверки; по одной разнице нельзя установить причину.']],
examples:['The ERP balance for P-201 / Assembly is 18 units, while the Omega balance is 13 units. The discrepancy is 5 units. I would verify the movement records before reporting a cause.','ERP has 5 more units than Omega for P-201 / Assembly (18 versus 13). I would check the movement records.'],
terms:['balance','reconcile','discrepancy','records','purpose'],path:links.rec,guardValues:[18,5]},
{id:'difference',label:'02 · Расхождения',title:'Объяснение расхождений',role:'Warehouse colleague',minutes:'6–8 мин',task:'Compare P-311 / Repair and P-312 / Reserve. Explain the difference for Repair. Can we mark Reserve as a match? What would you verify?',note:'Сверяй только две указанные пары. Проверяй не только суммы, но и наличие строк для каждой пары. Нулевое количество не означает отсутствия записи. Напиши 3 коротких предложения.',
rows:[['P-311','Repair','ERP',9],['P-311','Repair','Omega',12],['P-311','Assembly','ERP',7],['P-311','Assembly','Omega',7],['P-312','Reserve','ERP',0]],
rubricMeaning:['Для Repair сравниваются обе цифры; ERP − Omega или эквивалентное описание направления.','По Reserve отмечено: ERP имеет нулевую запись, Omega не имеет записи; это не подтверждённое совпадение.','Предложено проверить существование позиции или документы; не делается вывод о физической недостаче.'],
rubricLanguage:['Обороты lower than / fewer units или Omega has more units применены по смыслу.','Отличаются zero balance и missing record; absent/missing допустимы.','Краткая просьба или план проверки сформулированы понятно.'],
hints:[['Разница и наличие','Не сравнивай разные назначения одного кода. Вычти Omega из ERP для Repair.'],['Не путай ноль и отсутствие','Проверь число записей по ключу в обеих базах. Прочти термин missing record как «нет записи».'],['Фразы','ERP has … fewer units than Omega. There is a zero balance in …, but no record in … .']],
examples:['ERP has 3 fewer units than Omega for P-311 / Repair (9 versus 12). P-312 / Reserve has a zero balance in ERP but no record in Omega, so this is not a confirmed match. I would verify the missing record and movement documents.','For P-311 / Repair, ERP minus Omega is −3 units. Reserve cannot be marked as a match because the Omega record is missing. I would check the source records.'],
terms:['discrepancy','quantity','key','records','shortage'],path:links.x5,guardValues:[3]},
{id:'manager',label:'03 · Ответ руководителю',title:'Короткий ответ руководителю',role:'Team lead',minutes:'7–10 мин',task:'Please send me a short update: the total balance in each system, the number of item-purpose pairs with discrepancies, and your next action. Do not assume the reason.',note:'Все пары в обеих базах представлены, строки относятся к одному учебному складу и дате. Напиши сообщение руководителю из 3–4 коротких предложений.',
rows:[['P-421','Assembly','ERP',26],['P-421','Assembly','Omega',24],['P-422','Repair','ERP',14],['P-422','Repair','Omega',15],['P-423','Reserve','ERP',10],['P-423','Reserve','Omega',10]],
rubricMeaning:['Отдельно названы общие остатки обеих баз; при указании общей разницы знак верен.','Посчитаны пары с ненулевым расхождением, взаимная компенсация разниц не скрыла проблемы.','Предложена проверка конкретных расхождений; причина не утверждается до проверки.'],
rubricLanguage:['Приветствие допустимо, но не обязательно; деловое сообщение короткое и ясное.','Числа, units и item-purpose pairs связаны с правильными источниками; total и discrepancy употреблены по смыслу.','Следующий шаг оформлен через I will check / I plan to verify или иное понятное выражение.'],
hints:[['Сначала итоги','Сложи все ERP и все Omega отдельно. Затем сравни каждую пару, а не только общий итог.'],['Посчитай исключения','Сколько пар имеют разницу не равную нулю? Положительная и отрицательная разницы могут взаимно компенсироваться.'],['Фразы для руководителя','The total balance in … is … units. I found discrepancies in … pairs. I will verify … and update you.']],
examples:['Hi, the ERP total is 50 units and the Omega total is 49 units. Two item-purpose pairs have discrepancies. I will verify the movement records for both pairs and update you.','The total balance is 50 in ERP versus 49 in Omega, a difference of +1 unit. There are discrepancies in two pairs: P-421 / Assembly and P-422 / Repair. I will check the underlying records before confirming a cause.'],
terms:['balance','discrepancy','warehouse','records','reconcile'],path:links.rec,guardValues:[50,49,1,2]}
];
function calculate(rows){
 const pairs=new Map();const totals={ERP:0,Omega:0};
 for(const [item,purpose,source,quantity] of rows){
  if(!['ERP','Omega'].includes(source)||!Number.isSafeInteger(quantity))throw Error('Invalid synthetic row');
  const key=item+' / '+purpose,v=pairs.get(key)||{ERP:null,Omega:null};
  v[source]=(v[source]??0)+quantity;totals[source]+=quantity;pairs.set(key,v)
 }
 return {totals, pairs:[...pairs].map(([key,v])=>({key,...v,difference:v.ERP===null||v.Omega===null?null:v.ERP-v.Omega})),discrepancies:[...pairs.values()].filter(v=>v.ERP!==null&&v.Omega!==null&&v.ERP!==v.Omega).length,unmatched:[...pairs.values()].filter(v=>v.ERP===null||v.Omega===null).length};
}
function normalized(t){return String(t??'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim()}
function search(q='',group='all'){const words=normalized(q).split(/\s+/).filter(Boolean);return terms.filter(t=>(group==='all'||group===t.group)&&words.every(w=>normalized([t.en,t.ru,t.meaning,t.example].join(' ')).includes(w)))}
return {categories,terms,cases,calculate,search,caseById:id=>cases.find(c=>c.id===id)||cases[0]};
});
