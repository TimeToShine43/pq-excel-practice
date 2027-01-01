const inventory=[
 ['P-101','Сборка',12,'А'],['P-102','Ремонт',7,'А'],['P-103','Сборка',5,'А'],['P-101','Резерв',3,'А'],['P-104','Ремонт',9,'А'],['P-101','Сборка',8,'А'],
 ['P-101','Сборка',18,'Б'],['P-102','Ремонт',7,'Б'],['P-105','Сборка',6,'Б'],['P-101','Резерв',4,'Б'],['P-106','Ремонт',11,'Б'],['P-103','Сборка',5,'Б']
]
const sqlCases=[
 ['Отбор по базе','Выведи четыре столбца pdm, purpose, qty, base только для базы А. Сохрани отдельные операции.',"SELECT pdm, purpose, qty, base\nFROM stock\nWHERE base = '…'",'В данных используются кириллические А и Б. Должно остаться 6 строк.',"SELECT pdm, purpose, qty, base FROM stock WHERE base='А'"],
 ['Остаток по назначению','Покажи назначение и общую сумму по нему. Назови столбцы purpose и total.','SELECT purpose, SUM(qty) AS total\nFROM stock\nGROUP BY …','GROUP BY задаёт уровень детализации. Для сборки должно получиться 54.','SELECT purpose, SUM(qty) AS total FROM stock GROUP BY purpose'],
 ['Два ключа','Сложи остатки по паре ПДМ и назначение. Верни pdm, purpose, total.','SELECT pdm, purpose, … AS total\nFROM stock\nGROUP BY …','В обоих списках нужны pdm и purpose. У P-101 будет две строки.','SELECT pdm,purpose,SUM(qty) AS total FROM stock GROUP BY pdm,purpose'],
 ['Повторяющийся составной ключ','Найди сочетания pdm, purpose, base, где больше одной записи. Четвёртый столбец — число записей n. Это только кандидаты для проверки: несколько операций по одному ключу не доказывают дубль.','SELECT pdm, purpose, base, COUNT(*) AS n\nFROM stock\nGROUP BY pdm, purpose, base\nHAVING …','Для фильтра по группам используй COUNT(*) > 1. Повтор ключа ещё не доказывает, что операция лишняя.','SELECT pdm,purpose,base,COUNT(*) AS n FROM stock GROUP BY pdm,purpose,base HAVING COUNT(*)>1'],
 ['Объединение выгрузок','В представлениях a и b лежат строки своих баз. Объедини их без потери повторов. Верни pdm, purpose, qty.','SELECT pdm, purpose, qty FROM a\n…\nSELECT pdm, purpose, qty FROM b','UNION удаляет одинаковые строки. Нужен вариант с ALL. На выходе 12 операций.','SELECT pdm,purpose,qty FROM a UNION ALL SELECT pdm,purpose,qty FROM b'],
 ['Недостающие пары','Выведи только pdm и purpose из А, для которых в Б нет такой пары. Каждая пара нужна один раз.','SELECT DISTINCT a.pdm, a.purpose\nFROM a LEFT JOIN b ON a.pdm=b.pdm AND …\nWHERE …','Сравни оба ключа и проверь b.pdm IS NULL. Обязательно учитывай назначение.','SELECT DISTINCT a.pdm,a.purpose FROM a LEFT JOIN b ON a.pdm=b.pdm AND a.purpose=b.purpose WHERE b.pdm IS NULL'],
 ['Поворот через CASE','Для каждой пары pdm и purpose рассчитай два столбца qa и qb с суммой по каждой базе. Подставляй 0 при отсутствии.',"SELECT pdm, purpose,\n SUM(CASE WHEN base='А' THEN qty ELSE 0 END) AS qa,\n … AS qb\nFROM stock GROUP BY pdm, purpose",'Во втором SUM проверь кириллическую Б. У P-101 на сборку получится 20 и 18.',"SELECT pdm,purpose,SUM(CASE WHEN base='А' THEN qty ELSE 0 END) AS qa,SUM(CASE WHEN base='Б' THEN qty ELSE 0 END) AS qb FROM stock GROUP BY pdm,purpose"],
 ['Итоговая сверка двух баз','Оставь только расхождения или пары без одной из сторон. Верни pdm, purpose, qa, qb, delta, где delta = Б − А. Для отсутствующей стороны подставь 0. Сохрани даже одиночную запись с нулём.',"WITH totals AS (\n SELECT pdm, purpose,\n SUM(CASE WHEN base='А' THEN qty END) AS sa,\n SUM(CASE WHEN base='Б' THEN qty END) AS sb\n FROM stock GROUP BY pdm, purpose\n)\nSELECT pdm, purpose, COALESCE(sa,0) AS qa,\n … AS qb, … AS delta\nFROM totals WHERE …",'Сначала проверь, где sa или sb равно NULL. Если сразу заменить пропуск нулём, одиночная нулевая запись станет похожа на совпадение. В исходнике пять расхождений. Для P-101 на сборку Б меньше А, поэтому delta отрицательна.',"WITH t AS (SELECT pdm,purpose,SUM(CASE WHEN base='А' THEN qty END) AS sa,SUM(CASE WHEN base='Б' THEN qty END) AS sb FROM stock GROUP BY pdm,purpose) SELECT pdm,purpose,COALESCE(sa,0) AS qa,COALESCE(sb,0) AS qb,COALESCE(sb,0)-COALESCE(sa,0) AS delta FROM t WHERE sa IS NULL OR sb IS NULL OR sa<>sb"]
]

// New, visible training shipment and unseen control shipment for optional independent work.
// The original inventory and original reference queries above are unchanged.
const sqlTransferRows=[
 ['N-201','Сборка',14,'А'],['N-201','Сборка',5,'А'],['N-201','Ремонт',6,'Б'],
 ['N-202','Ремонт',9,'А'],['N-202','Ремонт',3,'Б'],['N-203','Сборка',0,'А'],
 ['N-204','Резерв',11,'Б'],['N-204','Резерв',11,'Б'],['N-205','Сборка',8,'Б'],
 ['N-201','Сборка',17,'Б'],['N-206','Ремонт',4,'А'],['N-207','Резерв',0,'Б'],
 ['N-208','Сборка',4,'А'],['N-208','Сборка',4,'Б']
]
const sqlTransferHidden=[
 ['M-11','Сборка',0,'А'],['M-12','Ремонт',4,'А'],['M-12','Ремонт',4,'А'],
 ['M-12','Ремонт',8,'Б'],['M-11','Ремонт',7,'Б'],['M-13','Резерв',0,'Б'],
 ['M-15','Сборка',2,'А'],['M-15','Сборка',2,'Б'],['M-15','Резерв',3,'А'],
 ['M-16','Ремонт',1,'Б'],['M-16','Ремонт',2,'Б']
]
const sqlTransferCases=[
 ['Положительные остатки второй базы','Верни pdm, purpose, qty, base только для Б и qty > 0. Не группируй операции.','Два условия WHERE, соединённые AND.','SELECT pdm,purpose,qty,base FROM stock WHERE base=\'Б\' AND qty>0'],
 ['Итог по базам','Верни base, total — суммы количества по каждой базе.','GROUP BY по base, SUM(qty).','SELECT base,SUM(qty) AS total FROM stock GROUP BY base'],
 ['Один код на разных складах','Верни pdm, base, total — сумму по коду и базе, назначения суммируй вместе.','В SELECT и GROUP BY нужны два поля: pdm и base.','SELECT pdm,base,SUM(qty) AS total FROM stock GROUP BY pdm,base'],
 ['Найти точные копии','Верни pdm, purpose, qty, base, copies только для точных повторов всех четырёх полей.','GROUP BY по всем полям; HAVING по счётчику.','SELECT pdm,purpose,qty,base,COUNT(*) AS copies FROM stock GROUP BY pdm,purpose,qty,base HAVING COUNT(*)>1'],
 ['Общий журнал с нулевыми операциями','Объедини a и b, верни pdm, purpose, qty, base. Оставь только операции с qty >= 0 и не удаляй повторы.','UNION ALL сохраняет копии; применяй условие к обеим выборкам.','SELECT pdm,purpose,qty,base FROM a WHERE qty>=0 UNION ALL SELECT pdm,purpose,qty,base FROM b WHERE qty>=0'],
 ['Пары, появившиеся в Б','Верни уникальные pdm, purpose, которых нет в А, но есть в Б. Сравни оба признака.','Поменяй направление антисоединения: Б слева, А справа.','SELECT DISTINCT b.pdm,b.purpose FROM b WHERE NOT EXISTS(SELECT 1 FROM a WHERE a.pdm=b.pdm AND a.purpose=b.purpose)'],
 ['Сводка назначения по базам','Верни purpose, qa, qb, total. qa и qb — суммы А и Б; отсутствующая сторона = 0. total — общая сумма.','Условные SUM для А и Б, обычный SUM для общего итога; группируй только по purpose.','SELECT purpose,SUM(CASE WHEN base=\'А\' THEN qty ELSE 0 END) AS qa,SUM(CASE WHEN base=\'Б\' THEN qty ELSE 0 END) AS qb,SUM(qty) AS total FROM stock GROUP BY purpose'],
 ['Контроль расхождений и отсутствия','Верни pdm,purpose,qa,qb,delta,status для пар с разницей или отсутствующей стороной. delta = А − Б. status: Only A, Only B или Difference (точно эти строки). Сохрани односторонние нули.','Сначала получи суммы с NULL при отсутствии. Классифицируй отсутствие перед COALESCE, затем сравни группы.','WITH t AS(SELECT pdm,purpose,SUM(CASE WHEN base=\'А\' THEN qty END) AS sa,SUM(CASE WHEN base=\'Б\' THEN qty END) AS sb FROM stock GROUP BY pdm,purpose) SELECT pdm,purpose,COALESCE(sa,0) AS qa,COALESCE(sb,0) AS qb,COALESCE(sa,0)-COALESCE(sb,0) AS delta,CASE WHEN sb IS NULL THEN \'Only A\' WHEN sa IS NULL THEN \'Only B\' ELSE \'Difference\' END AS status FROM t WHERE sa IS NULL OR sb IS NULL OR sa<>sb']
]
