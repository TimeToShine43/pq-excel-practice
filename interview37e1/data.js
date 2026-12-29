/* Optional analyst interview rehearsal, 3.7E.1. No inferred achievements. */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.LWInterview371=v})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const prompts=[
{id:'interview-1',kind:'interview',label:'1/3 · Match inventory records',title:'Как сопоставляешь записи',role:'Interviewer',minutes:'2–3 мин',task:'How do you match inventory records from two data sources? Why is the item code alone not always enough?',note:'Ответь 2–4 предложениями на английском. Опирайся на знакомую работу с ПДМ + назначение; не раскрывай данные компании. Пиши I use только о том, что действительно делал; для идеи или ещё не освоенного метода используй I would.',
path:'#excel/lesson/0',terms:['item','purpose','key','groupby','quantity'],
rubricMeaning:['Названы оба признака: код позиции и назначение, а не только ПДМ.','Объяснено, что один код может иметь разные назначения; сначала сводятся или проверяются записи на уровне пары.','Метод описан без вымышленных достижений, а планируемый подход отделён от опыта.'],
rubricLanguage:['Ответ логичен: сначала метод, затем причина.','Уместны глаголы match, compare, group; корректно code and purpose.','Для привычного действия — Present Simple; для идеи — would + verb.'],
hints:[['Начни с знакомого процесса','Подумай, какие два поля задают ключ и почему одного поля мало.'],['Подбери рабочие глаголы','I match … by …; I group …; I compare the totals …'],['Честно опиши метод','Если этот инструмент ещё только изучаешь, скажи I would use … вместо утверждения о выполненной автоматизации.']],
recall:[['сопоставлять записи','match records'],['составной ключ','composite key']],
examples:['I compare inventory records by item code and purpose. The same code can have different purposes, so I calculate totals for each pair before comparing the data.','I would use item code and purpose as a composite key. Before merging the lists, I would check for repeated operations and group the quantities by each pair.'],
context:'Известное из описания учебного профиля: сопоставление ERP и Омеги по ПДМ + назначение и расчёт итогов. Не приписывай владение Power Query или завершённую автоматизацию: уточняй, что реально делал, а что планирует.'},
{id:'interview-2',kind:'interview',label:'2/3 · Investigate a discrepancy',title:'Как расследуешь расхождение',role:'Interviewer',minutes:'2–3 мин',task:'How do you investigate a difference between two inventory systems? What would you check before reporting a cause?',note:'Ответь 2–4 предложениями. Можно назвать ERP и Омегу как системы из твоей практики, но не указывать внутренние данные, номера документов, клиентов или суммы предприятия.',
path:'#trainer/mini24/reconcile',terms:['reconcile','balance','discrepancy','records','shortage'],
rubricMeaning:['Сначала сравниваются одинаковые позиция, назначение, период или дата отчёта.','Предложена проверка движений/документов, наличия строк, дублей или статусов.','Расхождение — факт сравнения; окончательная причина подтверждается источниками, а не догадкой.'],
rubricLanguage:['Логичные связки first, then, before или эквивалент.','Уместные слова discrepancy, reconcile, verify, movement records.','Предложения короткие, деловые; причина не представлена как доказанная заранее.'],
hints:[['Вспомни проверку фактов','Сверь сопоставимые ключи и дату; перечисли записи, которые стоит проверить.'],['Подбери рабочие выражения','First, I compare …; then, I check …; before reporting a cause …'],['Отдели гипотезу','Если не знаешь причину, прямо скажи, что сначала нужна проверка.']],
recall:[['расследовать расхождение','investigate a discrepancy'],['документы движений','movement records']],
examples:['I compare balances in both systems for the same item, purpose and date. If I find a discrepancy, I check the movement records before reporting a cause.','First, I would reconcile the two lists. Then I would verify the report date and the source records. I would not confirm the cause until I had checked the documents.'],
context:'Пользователь описал сверку ERP и Омеги, проверку статуса/даты и поиск документов движений. Причины, реальные числа, результаты и конкретные инциденты не известны. Не выдумывай их.'},
{id:'interview-3',kind:'interview',label:'3/3 · Reduce manual errors',title:'Как уменьшить ручные ошибки',role:'Interviewer',minutes:'2–4 мин',task:'What would you do to reduce manual errors in a recurring inventory report? How would you check that the report is correct after refreshing it?',note:'Ответь 2–4 предложениями. Скажи, что используешь сейчас, если это правда, и что бы улучшил. Не выдумывай завершённую автоматизацию, экономию времени или проценты.',
path:'#lesson/5',terms:['workbook','datatype','query','dupe','groupby'],
rubricMeaning:['Предложен повторяемый шаблон/стандарт столбцов, типов или ключей; автоматизация повторяющихся шагов — при необходимости.','После обновления предусмотрена проверка количества строк, итогов и исключений/дубликатов.','Опыт и идея отделены: нет необоснованных цифр времени, процентов, должности или «всё уже автоматизировано».'],
rubricLanguage:['Уместны standardize, automate, refresh, validate/check.','Для предлагаемого изменения — I would … / I plan to …, не прошедшее время как уже выполненное.','Понятная последовательность: действие, проверка, результат или следующий шаг.'],
hints:[['Выбери один повторяемый шаг','Например, стандартизируй исходный шаблон, типы или ключ; затем оцени, где автоматизация помогает.'],['Фразы для плана','I would standardize …; I would automate …; after refreshing, I would check …'],['Не заявляй неподтверждённое','Укажи реальный опыт лишь если можешь объяснить и доказать его. Не обещай проценты и сроки.']],
recall:[['уменьшить ручные ошибки','reduce manual errors'],['обновить запрос','refresh a query']],
examples:['For a recurring report, I would use a consistent template and standardize the column names and data types. I would automate repeated steps where possible. After refreshing the report, I would check the row counts and totals.','I would first identify the steps that cause repeated errors. I would then automate those steps and verify the results against the source totals. I would investigate discrepancies before sending the report.'],
context:'Известно, что пользователь делает сверки и использует повторяемые Excel-шаблоны; Power Query и автоматизация — учебное направление. Не утверждай, что он уже сэкономил время, полностью автоматизировал процесс или получил должность/сертификат.'}
];
const byId=id=>prompts.find(p=>p.id===id)||null;
function claims(text){
 const s=String(text||'');
 const warnings=[];
 // Flags are invitations to verify, never claims about the person's actual history.
 const quantified=/\b(?:saved|saving|reduced|reduction|increased|improved|cut|achieved)\b[^.!?\n]{0,40}\b\d+(?:[.,]\d+)?\s*(?:%|percent|hours?|hrs?|minutes?|days?|times?|x)(?![A-Za-z])/i;
 const completed=/\b(?:i|we)\s+(?:(?:have|had|already)\s+)*(?:(?:fully|completely|successfully)\s+)?(?:automated|implemented|built|deployed)\b[^.!?\n]{0,70}(?:\bpower query\b|\breport\b|\bworkflow\b|\bprocess\b|\bautomation\b)/i;
 const credentials=/\b(?:i\s+(?:am|was|have been|worked as)|i'm|my role is)\b[^.!?\n]{0,35}\b(?:senior|lead analyst|manager|certified|expert)\b/i;
 if(quantified.test(s))warnings.push('Указано измеримое достижение. Проверь, есть ли подтверждение цифры; если нет — убери её или опиши как предполагаемую цель.');
 if(completed.test(s))warnings.push('Ты описываешь внедрённую автоматизацию как выполненную. Оставь утверждение только если это действительно было; иначе используй I would / I plan to.');
 if(credentials.test(s))warnings.push('Утверждение о должности, квалификации или статусе: проверь, что можешь его подтвердить.');
 return warnings
}
function contentCues(id,text){
 const s=String(text||'');const out=[];
 if(id==='interview-1'&&/\b(?:i|we)\s+(?:usually\s+)?(?:match|join|merge|compare|group|use)\b[^.!?\n]{0,45}(?:(?:only|just)\s+(?:by\s+)?(?:the\s+)?(?:item code|pdm)\b|\b(?:item code|pdm)\s+(?:only|alone)\b)/i.test(s)&&!/\b(?:not|isn.t|is not|never|cannot|can.t)\b[^.!?\n]{0,24}\b(?:only|alone)\b/i.test(s))out.push('Проверь, не потерялось ли назначение: одного кода недостаточно для этой сверки.');
 if(id==='interview-2'&&/\b(?:the cause is known|i know the cause|the discrepancy proves|the difference proves)\b/i.test(s))out.push('Расхождение само по себе не доказывает причину. Какие документы её подтвердят?');
 if(id==='interview-3'&&/\b(?:delete|remove)\s+(?:all|every)\s+(?:duplicate|repeated)\s+(?:row|record|transaction)s?\b/i.test(s)&&!/\b(?:not|never|don.t|do not)\s+(?:delete|remove)\b/i.test(s))out.push('Не каждая повторная строка — дубль операции. Уточни ключ и критерий точного повтора.');
 return out
}
function modelClaimRisk(answer,advice){
 const a=String(answer||''),b=String(advice||'');
 const learnerClaims=claims(a),modelClaims=claims(b);
 if(modelClaims.some(c=>!learnerClaims.includes(c)))return true;
 // Never make the model endorse biographical achievements as established facts.
 const unsupportedSecondPerson=/\byou\s+(?:have\s+)?(?:saved|reduced|increased|improved|automated|implemented|built|deployed|managed|worked (?:at|for))\b|\byou (?:are|were) (?:a |an )?(?:senior|manager|certified|lead analyst)\b/i;
 if(unsupportedSecondPerson.test(b))return true;
 if(modelClaims.length){const numbers=t=>new Set(String(t).match(/\d+(?:[.,]\d+)?/g)||[]),learner=numbers(a);if([...numbers(b)].some(n=>!learner.has(n)))return true;}
 return false;
}
return {prompts,byId,claims,contentCues,modelClaimRisk};
});
