/* Learning World UI 3.5: local rehearsal, no progress or storage writes. */
(() => {
 'use strict';
 const assets=new URL('diagrams/',document.currentScript?.src||location.href),active=new WeakMap();
 const diagrams={'pq:1':['pq-rename','pq-trim','pq-upper'],'excel:2':['xl-space','xl-upper','xl-number']};let serial=0;
 const noop=()=>{},call=(api,n,args)=>{try{return api[n].apply(api,args)}catch{return null}};
 function el(tag,cls='',txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
 function btn(cls,txt){const n=el('button',cls,txt);n.type='button';return n}
 function valid(c,id,s,v){return !!c&&c.id===id&&c.step===s&&c.variant===v&&c.diagram===diagrams[id]?.[s]&&c.window===(id==='pq:1'?'pq':'excel')&&['title','fallback','success','prompt','hint'].every(k=>typeof c[k]==='string')&&Array.isArray(c.path)&&c.path.length>0&&c.path.every(p=>typeof p==='string'&&p.trim())}
 function mount(container,api,context={}){
  if(!container||typeof container.append!=='function')return noop;active.get(container)?.();
  const id=context?.id,step=context?.step;if(api?.version!==1||!['get','check','solution'].every(k=>typeof api[k]==='function')||!Number.isInteger(step)||step<0||step>2||!Object.hasOwn(diagrams,id))return noop;
  let v=0,c=call(api,'get',[id,step,v]);if(!valid(c,id,step,v))return noop;
  const root=el('section','ui35'),uid='ui35-'+(++serial),controller=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:controller.signal});
  root.setAttribute('aria-label','Практическая помощь к шагу');
  let alive=true,passed=false,unlocked=false,where=false,hint=false,solution=false;
  const dispose=()=>{if(!alive)return;alive=false;controller.abort();root.remove();if(active.get(container)===dispose)active.delete(container)};active.set(container,dispose);
  const screen=el('div','ui35-screen'),kicker=el('span','ui35-kicker','РАЗБОР ШАГА · БЕЗ ЗАЧЁТА УРОКА'),heading=el('div','ui35-heading'),title=el('h3','ui35-title'),variant=el('span','ui35-variant');heading.append(title,variant);
  const action=el('div','ui35-action'),actionCopy=el('div'),actionLabel=el('span','ui35-small','Ближайшее действие'),pathBrief=el('strong','ui35-action-path'),whereBtn=btn('ui35-btn ui35-where','Где кнопка?');actionCopy.append(actionLabel,pathBrief);action.append(actionCopy,whereBtn);
  const content=el('div','ui35-content'),locate=el('section','ui35-locate');locate.id=uid+'-where';
  const windowName=el('p','ui35-window'),fig=el('figure','ui35-figure'),img=el('img','ui35-diagram');img.alt='Схема расположения команды Excel 2016, не снимок экрана';fig.append(img,el('figcaption','ui35-caption','Схема Excel 2016 · не скриншот. Вид ленты может отличаться.'));
  const path=el('ol','ui35-path'),fallback=el('p','ui35-fallback'),sign=el('p','ui35-success-sign');locate.append(windowName,fig,el('p','ui35-small','Путь к команде'),path,fallback,sign);
  const form=el('form','ui35-practice');form.noValidate=true;
  const prompt=el('p','ui35-prompt'),label=el('label','ui35-label','Твой ответ'),input=el('input','ui35-input'),feedback=el('p','ui35-feedback');input.id=uid+'-input';label.htmlFor=input.id;input.type='text';input.autocomplete='off';input.spellcheck=false;feedback.id=uid+'-feedback';input.setAttribute('aria-describedby',feedback.id);feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');feedback.setAttribute('aria-atomic','true');
  const actions=el('div','ui35-actions'),check=btn('ui35-btn ui35-primary','Проверить ответ'),next=btn('ui35-btn ui35-next','Другой пример →');check.type='submit';actions.append(check,next);
  const help=el('div','ui35-help-row'),hintBtn=btn('ui35-text-btn','Как собрать?'),solutionBtn=btn('ui35-text-btn','Показать готовый ответ'),hintBox=el('div','ui35-hint'),solutionBox=el('div','ui35-solution');hintBox.id=uid+'-hint';solutionBox.id=uid+'-solution';help.append(hintBtn,solutionBtn);
  form.append(prompt,label,input,feedback,actions,help,hintBox,solutionBox,el('p','ui35-note','Короткая самостоятельная проба. Она не отмечает урок выполненным и не меняет прогресс.'));
  content.append(form,locate);screen.append(kicker,heading,action,content);
  const print=el('div','ui35-print'),pt=el('h3'),pr=el('p'),ps=el('p');print.append(pt,pr,ps);root.append(screen,print);
  function expand(b,box,x){box.hidden=!x;b.setAttribute('aria-expanded',String(x));b.setAttribute('aria-controls',box.id)}
  function message(t,k=''){feedback.textContent=t;feedback.dataset.kind=k;input.setAttribute('aria-invalid',String(k==='error'))}
  function controls(){const advance=v===0&&unlocked,primary=advance&&(passed||solution);next.hidden=!advance;next.classList.toggle('ui35-primary',primary);check.classList.toggle('ui35-primary',!primary);check.textContent=passed?'Проверить ещё раз':'Проверить ответ'}
  function populate(){
   title.textContent=c.title;variant.textContent='Пример '+(v+1)+' из 2';pathBrief.textContent=c.path.join(' → ');windowName.textContent='Окно: '+(c.window==='pq'?'редактор Power Query':'Microsoft Excel');img.src=new URL(c.diagram+'.svg',assets).href;path.replaceChildren(...c.path.map(x=>el('li','',x)));fallback.textContent='Если команда не видна: '+c.fallback;sign.textContent='Признак результата: '+c.success;
   prompt.textContent=c.prompt;hintBox.textContent=c.hint;solutionBox.textContent='';pt.textContent=c.title;pr.textContent=windowName.textContent+'. '+c.path.join(' → ')+'. '+fallback.textContent;ps.textContent=sign.textContent;
   passed=unlocked=hint=solution=false;input.value='';message('');expand(hintBtn,hintBox,false);hintBtn.textContent='Как собрать?';expand(solutionBtn,solutionBox,false);solutionBtn.textContent='Показать готовый ответ';expand(whereBtn,locate,where);root.dataset.locate=String(where);controls()
  }
  on(whereBtn,'click',()=>{where=!where;expand(whereBtn,locate,where);root.dataset.locate=String(where);whereBtn.textContent=where?'Скрыть схему':'Где кнопка?'});
  on(hintBtn,'click',()=>{hint=!hint;expand(hintBtn,hintBox,hint);hintBtn.textContent=hint?'Скрыть подсказку':'Как собрать?'});
  on(solutionBtn,'click',()=>{if(solution){solution=false;expand(solutionBtn,solutionBox,false);solutionBtn.textContent='Показать готовый ответ';controls();return}const answer=call(api,'solution',[id,step,v]);if(typeof answer!=='string'){message('Готовый ответ сейчас недоступен. Продолжи по инструкции урока.');return}solutionBox.textContent='Готовый ответ: '+answer;solution=unlocked=true;expand(solutionBtn,solutionBox,true);solutionBtn.textContent='Скрыть готовый ответ';controls()});
  on(form,'submit',e=>{e.preventDefault();if(!input.value.trim()){passed=false;message('Введи ответ перед проверкой.','error');input.focus();controls();return}const r=call(api,'check',[id,step,v,input.value]);if(!r||typeof r.ok!=='boolean'||typeof r.message!=='string'){passed=false;message('Проверка сейчас недоступна. Твой ввод сохранён.','error');controls();return}passed=r.ok;if(passed)unlocked=true;message(r.message,r.ok?'success':'error');controls()});
  on(input,'input',()=>{if(feedback.textContent){passed=false;message('');controls()}});
  on(next,'click',()=>{if(v!==0||!unlocked)return;const candidate=call(api,'get',[id,step,1]);if(!valid(candidate,id,step,1)){message('Другой пример пока недоступен. Продолжи урок.');return}v=1;c=candidate;populate();input.focus()});
  populate();container.append(root);return dispose
 }
 window.ui35=Object.freeze({mount});
})();
