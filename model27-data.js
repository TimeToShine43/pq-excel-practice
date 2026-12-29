// Fixed synthetic requests. The second sample is used only by the SQL check.
const model27Data={
 main:{
  orders:[['R1','Сборка',10],['R2','Сборка',8],['R3','Ремонт',6],['R4','Ремонт',5],['R5','Резерв',4],['R6','Резерв',3]],
  issues:[['R1',7],['R1',6],['R2',3],['R3',2],['R3',2],['R5',4],['R6',3]]
 },
 control:{
  orders:[['T1','Ремонт',5],['T2','Ремонт',5],['T3','Сборка',12],['T4','Резерв',4]],
  issues:[['T1',11],['T3',3],['T3',3],['T4',0]]
 },
 submission:{type:'table',columns:['purpose','requested','remaining'],keyColumns:['purpose'],numericColumns:['requested','remaining'],
  expectedRows:[['Сборка',18,5],['Ремонт',11,7],['Резерв',7,0]]},
 query:`WITH sent AS (
  SELECT order_id, SUM(qty) AS shipped
  FROM issues
  GROUP BY order_id
)
SELECT o.purpose, SUM(o.need) AS requested,
       SUM(MAX(0, o.need - COALESCE(s.shipped, 0))) AS remaining
FROM orders AS o
LEFT JOIN sent AS s ON o.order_id = s.order_id
GROUP BY o.purpose`
}
