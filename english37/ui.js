/* English 3.7E: dictionary, optional Practice entry, local draft storage and case presentation. */
(function(){
'use strict';
const D=globalThis.LWEnglish37Data,I=globalThis.LWInterview371;if(!D)return;
const tag=(name,text,cls)=>{const e=document.createElement(name);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const byId=id=>I?.byId(id)||D.caseById(id);
function draftKey(owner,id){return 'lw-english37-draft:'+encodeURIComponent(String(owner||'guest'))+':'+byId(id).id}
function loadDraft(owner,id){try{const v=localStorage.getItem(draftKey(owner,id));return typeof v==='string'?v.slice(0,1200):''}catch{return ''}}
function storeDraft(owner,id,text){try{if(!text.trim())return {ok:false,text:'Черновик пуст. Сначала напиши ответ.'};localStorage.setItem(draftKey(owner,id),text.slice(0,1200));return {ok:true,text:'Черновик сохранён на этом устройстве. Поручение не отмечено выполненным.'}}catch{return {ok:false,text:'Не удалось сохранить локально. Скопируй или скачай текст.'}}}
function deleteDraft(owner,id){try{localStorage.removeItem(draftKey(owner,id));return 'Локальная копия удалена. Текст в открытом поле остался.'}catch{return 'Не удалось удалить локальную копию.'}}
function draftExists(owner,id){try{return localStorage.getItem(draftKey(owner,id))!==null}catch{return false}}
async function copyDraft(field){if(!field.value.trim())return 'Нет текста для копирования.';try{await navigator.clipboard.writeText(field.value);return 'Черновик скопирован.'}catch{field.focus();field.select();return 'Текст выделен. Нажми Ctrl+C, чтобы скопировать.'}}
function mountDictionary(d,field,open=false){
 const details=tag('details',undefined,'e37-dictionary');details.open=!!open;
 const summary=tag('summary','Профессиональный английский · '+D.terms.length+' терминов');details.append(summary);
 const desc=tag('p','RU / EN · от рабочей лексики к коротким фразам. Поиск сверху действует и на английские термины.','e37-muted');
 const controls=tag('div',undefined,'e37-filter');const lab=tag('label','Тема');lab.htmlFor='e37TermCategory';
 const select=tag('select');select.id='e37TermCategory';select.append(new Option('Все темы','all'),...Object.entries(D.categories).map(([k,v])=>new Option(v,k)));
 const count=tag('span',undefined,'e37-muted');count.setAttribute('role','status');controls.append(lab,select,count);
 const list=tag('div',undefined,'e37-term-list');details.append(desc,controls,list);d.querySelector('.definitions').before(details);
 function render(){
  const terms=D.search(field.value,select.value);count.textContent=terms.length+' из '+D.terms.length;
  const items=terms.map(t=>{
   const row=tag('article',undefined,'e37-term');const top=tag('div',undefined,'e37-term-top');
   const title=tag('strong',t.en+' · '+t.ru),badge=tag('small',D.categories[t.group]);top.append(title,badge);
   const desc=tag('p',t.meaning),ex=tag('p',t.example,'e37-example');
   const a=tag('a','Связанный урок →');a.href=t.path;a.addEventListener('click',()=>d.close());row.append(top,desc,ex,a);return row
  });
  list.replaceChildren(...items);if(!items.length)list.append(tag('p','Нет совпадений. Попробуй другое слово или тему.'));
  const old=d.querySelector('.definitions');old.hidden=!!items.length&&old.textContent.trim()==='Попробуй другое слово.';
  if(field.value.trim()&&terms.length)details.open=true;
 }
 select.addEventListener('change',render);field.addEventListener('input',render);render();
}
function mountPractice(){
 if(location.hash!=='#trainer/home')return;
 const parent=document.querySelector('main .practice35b');if(!parent||parent.querySelector('.e37-practice'))return;
 const grid=parent.querySelector('.world-practice-grid');if(!grid)return;
 const row=tag('section',undefined,'world-card e37-practice');row.setAttribute('aria-label','Профессиональный английский');
 const txt=tag('div');txt.append(tag('p','ПО ЖЕЛАНИЮ · 5–10 МИН','world-eyebrow'),tag('h2','Профессиональный английский'),tag('p','Три коротких поручения: сверка запасов, расхождения и ответ руководителю.'));
 const actions=tag('div',undefined,'e37-practice-actions');
 const start=tag('button','Поручения EN →','btn e37-entry');start.type='button';start.onclick=()=>globalThis.LWMentorPilot?.openEnglish(start);
 const words=tag('button','Справочник RU / EN','btn');words.type='button';words.onclick=()=>desk.dictionary('',true);
 actions.append(start,words);if(I){const interview=tag('button','Мини-собеседование →','btn e371-interview-entry');interview.type='button';interview.onclick=()=>globalThis.LWMentorPilot?.openInterview(interview);actions.append(interview)}row.append(txt,actions);grid.after(row);
}
function makeCaseUI(container){
 const section=tag('div',undefined,'e37-case');
 const lab=tag('label','Поручение');lab.htmlFor='e37Case';const sel=tag('select');sel.id='e37Case';if(I){const work=tag('optgroup');work.label='Поручения EN';work.append(...D.cases.map(c=>new Option(c.label,c.id)));const interview=tag('optgroup');interview.label='Мини-собеседование · 5–10 мин';interview.append(...I.prompts.map(c=>new Option(c.label,c.id)));sel.append(work,interview)}else sel.append(...D.cases.map(c=>new Option(c.label,c.id)));
 const duration=tag('span',undefined,'e37-muted');duration.id='e37Duration';
 const header=tag('div',undefined,'e37-case-head');header.append(lab,sel,duration);
 const prompt=tag('p');prompt.id='e37Prompt';const note=tag('p',undefined,'e37-muted');note.id='e37Note';
 const wrap=tag('div',undefined,'e37-table-wrap');wrap.id='e37RowsWrap';const table=tag('table',undefined,'e37-table');table.id='e37Rows';const caption=tag('caption','Учебные строки · единицы');const thead=tag('thead'),tr=tag('tr');
 for(const h of ['Item','Purpose','System','Units']){const th=tag('th',h);th.scope='col';tr.append(th)}thead.append(tr);const tbody=tag('tbody');table.append(caption,thead,tbody);wrap.append(table);
 const recall=tag('details',undefined,'e371-recall');recall.id='e371Recall';recall.hidden=true;const next=tag('button','Следующий вопрос →','btn e371-next');next.id='e371Next';next.type='button';next.hidden=true;next.onclick=()=>{const n=I?.prompts.findIndex(c=>c.id===sel.value)??-1;if(n>=0&&n<I.prompts.length-1){sel.value=I.prompts[n+1].id;sel.dispatchEvent(new Event('change',{bubbles:true}))}};
 section.append(header,prompt,note,wrap,recall,next);container.replaceChildren(section);return sel;
}
function renderCase(container,id){
 const c=byId(id);container.querySelector('#e37Case').value=c.id;container.querySelector('#e37Duration').textContent=c.minutes+' · без XP';
 const interview=c.kind==='interview';container.querySelector('label[for=e37Case]').textContent=interview?'Вопрос':'Поручение';container.querySelector('#e37Prompt').textContent=c.role+(interview?'': ' (NPC)')+': '+c.task;
 container.querySelector('#e37RowsWrap').hidden=interview;const recall=container.querySelector('#e371Recall');recall.hidden=!interview;recall.open=false;const next=container.closest('dialog')?.querySelector('#e371Next')||container.querySelector('#e371Next');next.hidden=!interview||I.prompts.at(-1).id===c.id;
 if(interview){const pieces=[tag('summary','Вспомни 2 выражения · RU → EN')];for(const [ru,en] of c.recall){const d=tag('details');d.append(tag('summary',ru),tag('p',en,'e37-example'));pieces.push(d)}recall.replaceChildren(...pieces)}else recall.replaceChildren();
 container.querySelector('#e37Note').textContent=c.note;
 const rows=(c.rows||[]).map(r=>{const tr=tag('tr');r.forEach(v=>tr.append(tag('td',String(v))));return tr});
 container.querySelector('tbody').replaceChildren(...rows);return c;
}
// Only flag explicit claims. Never treat a missing match as proof of correctness.
function reconciliationCues(c,answer){
 if(!c.rows||!answer.trim())return [];
 const s=answer.slice(0,1200).normalize('NFKC').toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,' ');
 const {pairs,totals,discrepancies}=D.calculate(c.rows);
 const manager=c.id==='manager',repair=c.id==='difference';
 const focus=manager?totals:pairs.find(x=>x.key===(repair?'P-311 / Repair':'P-201 / Assembly'));
 if(!focus)return [];
 const delta=focus.ERP-focus.Omega,notes=new Set();
 const direction='Проверь, где остаток больше. Для разницы ERP − Omega важен порядок вычитания.';
 const magnitude='Пересчитай величину расхождения по остаткам двух систем.';
 const count='Сравни остатки по каждой паре отдельно. Сколько пар дают ненулевую разницу?';
 for(const part of s.split(/[!?;]|\.(?!\d)/)){
  if(/\b(?:not|never|instead|incorrect|wrong|isn.t|would|could|if)\b/.test(part))continue;
  if(repair&&/\breserve\b|p-312/.test(part)){
   if(/\breserve (?:is (?:a )?(?:confirmed )?match|matches|balances agree)\b|\bboth (?:systems |balances )?(?:are |have |show )?(?:zero|0)\b|\bomega (?:has |shows |is )(?:a )?(?:zero|0)\b/.test(part))
    notes.add('Сверь Reserve по наличию строк. Нулевое количество и отсутствие записи означают разное.');
   continue;
  }
  if(manager){
   for(const [,value] of part.matchAll(/\b(no|zero|one|two|three|\d+) (?:item[- ]purpose )?pairs? (?:have|has|show|shows|with) (?:a )?(?:difference|discrepanc|mismatch)/g)){
    if(Number(({no:0,zero:0,one:1,two:2,three:3})[value]??value)!==discrepancies)notes.add(count);
   }
   if(/p-4\d\d|\b(?:repair|reserve|assembly)\b/.test(part))continue;
  }
  if(!manager&&!repair&&/\breserve\b/.test(part))continue;
  if(repair&&/\bassembly\b/.test(part))continue;
  const balances=part.replace(/\b(?:erp|omega) *(?:minus|-|plus|\+) *(?:erp|omega)\b/g,' ');
  for(const [,source,value] of balances.matchAll(/\b(erp|omega)(?: (?:total balance|total|balance))? *(?:is |has |shows |[:=] *)([+-]?\d+)(?![\d%]|[.,]\d| (?:units? )?(?:more|fewer|less|higher|lower|percent|above|below)\b)/g)){
   const key=source==='erp'?'ERP':'Omega';
   if(Number(value)!==focus[key])notes.add(manager?'Пересчитай общий остаток в '+key+' по всем назначениям.':'Сверь остаток в '+key+' только по '+focus.key+'. Проверь, все ли строки этой пары учтены.');
  }
  for(const [,a,v,rel,b] of part.matchAll(/\b(erp|omega) (?:has|is) (?:(\d+) (?:units? )?)?(more|fewer|less|higher|lower) (?:units? )?than (erp|omega)\b/g)){
   if(a===b)continue;
   if((a==='erp'?delta:-delta)*(['more','higher'].includes(rel)?1:-1)<0)notes.add(direction);
   if(v!==undefined&&Number(v)!==Math.abs(delta))notes.add(magnitude);
  }
  for(const [,value] of part.matchAll(/\berp *(?:minus|-) *omega *(?:is |[:=] *)([+-]?\d+)(?![\d%]|[.,]\d| percent)/g)){
   if(Number(value)!==delta)notes.add(Math.abs(Number(value))===Math.abs(delta)?direction:magnitude);
  }
 }
 return [...notes].slice(0,2);
}
function rubric(el,id,answer=''){
 const c=byId(id),list=a=>{const ul=tag('ul');for(const x of a)ul.append(tag('li',x));return ul};
 el.replaceChildren(tag('h4','Смысл (самопроверка)'),list(c.rubricMeaning),tag('h4','Английский (самопроверка)'),list(c.rubricLanguage),tag('p','Это критерии, а не автоматический балл. Допустимы разные формулировки.'));
 const signals=reconciliationCues(c,answer);
 if(signals.length){const panel=tag('div',undefined,'e371-checks');panel.append(tag('h4','Что перепроверить в ответе'),list(signals));el.prepend(panel)}
 if(c.kind==='interview'){const claims=I.claims(answer),cues=I.contentCues(id,answer);const checks=tag('div',undefined,'e371-checks');checks.append(tag('h4','Проверь честность опыта'));if(claims.length)checks.append(list(claims));else checks.append(tag('p','Явные неподтверждённые формулировки не распознаны; это не подтверждает биографию. Проверь каждое утверждение о личном опыте.'));if(cues.length){checks.append(tag('h4','Что стоит уточнить по смыслу'),list(cues))}el.append(checks)}
}
function example(el,id){
 const c=byId(id);el.replaceChildren(tag('p',c.kind==='interview'?'Два примера структуры ответа. Перепиши под собственный реальный опыт; не утверждай то, чего не делал.':'Два допустимых ответа (не единственные правильные варианты):'));
 for(const x of c.examples)el.append(tag('p',x,'e37-example'))
}
function caseTerms(id){return byId(id).terms.map(k=>D.terms.find(t=>t.id===k)).filter(Boolean).map(t=>t.en+' — '+t.ru)}
function context(id){
 const c=byId(id);
 if(c.kind==='interview')return 'Тренировка собеседования на английском: '+c.task+' Проверенный контекст: '+c.context+' Критерии смысла: '+c.rubricMeaning.join(' ')+' Критерии языка: '+c.rubricLanguage.join(' ')+'. Проверь ответ ученика. Не подтверждай биографию, не добавляй цифры, опыт, компанию, должность или сертификаты. Отметь, где опыт надо подтвердить, а гипотезу выражать через would. Дай короткие отдельные блоки «Смысл» и «Язык», исправь одну конкретную фразу только если она присутствует. Не генерируй готовый ответ на интервью.';
 return 'Английское учебное поручение: '+c.task+' Учебные строки (item, purpose, system, units): '+JSON.stringify(c.rows)+'. Неизвестная причина не доказана. Критерии смысла: '+c.rubricMeaning.join(' ')+' Критерии языка: '+c.rubricLanguage.join(' ')+'. Проверь именно написанный учеником ответ. Не считай ответ за ученика: если цифр не хватает, попроси перепроверить их. Не предъявляй готовый пример или полный текст письма. Дай короткие отдельные блоки «Смысл» и «Язык»; исправь одну конкретную фразу только если она есть в ответе.';
}
function readyForReview(text){return (String(text).match(/[A-Za-z]+/g)||[]).length>=4}
const wordNumbers={1:'one',2:'two',3:'three',4:'four',5:'five',9:'nine',12:'twelve',13:'thirteen',18:'eighteen',49:'forty[- ]nine',50:'fifty'};
function hasNumber(s,n){return new RegExp('(?:^|[^\\p{L}\\d])[-+−]?'+n+'(?=$|[^\\p{L}\\d])','u').test(s)||(wordNumbers[n]&&new RegExp('\\b'+wordNumbers[n]+'\\b','i').test(s))}
function safeAdvice(id,answer,advice){
 const c=byId(id);
 // Conservative gate: prevent a model response from revealing a protected number not already used by the learner.
 if(c.kind==='interview'&&I.modelClaimRisk(answer,advice))return false;
 if((c.guardValues||[]).some(n=>hasNumber(advice,n)&&!hasNumber(answer,n)))return false;
 const norm=t=>String(t).toLowerCase().replace(/\s+/g,' ').trim();
 return !c.examples.some(ex=>norm(advice).includes(norm(ex))&&!norm(answer).includes(norm(ex)));
}
globalThis.LWEnglish37={data:D,byId,mountDictionary,mountPractice,makeCaseUI,renderCase,rubric,example,caseTerms,context,readyForReview,safeAdvice,draftKey,loadDraft,storeDraft,deleteDraft,draftExists,copyDraft};
if(document.querySelector('main'))new MutationObserver(mountPractice).observe(document.querySelector('main'),{childList:true});
window.addEventListener('hashchange',mountPractice);mountPractice();
})();
