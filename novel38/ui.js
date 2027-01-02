/* Optional dialog, never auto-opens or changes learning progress. */
(()=>{
'use strict';
const D=window.LWNovelData;if(!D)return;
const tag=(name,text,cls)=>{const a=document.createElement(name);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a};
const button=(text,action,cls='btn')=>{const b=tag('button',text,cls);b.type='button';b.addEventListener('click',action);return b};
let dialog=null,opener=null,owner=null,temp=null,status='',view='toc';
const who=()=>user||'guest';
let snapshot,conflict=false;
function training(){
 const raw=localStorage.getItem('mentor-1:'+who());
 return mentor.normalize(raw===null?undefined:JSON.parse(raw));
}
function read(){
 if(temp&&owner===who())return temp;
 try{return D.normalize(training().novel)}catch{return D.normalize()}
}
function progress(){const route=campaign.state();return {...route,done:route.list.filter(x=>x.done).map(x=>x.code)}}
function change(id,action,arg){
 if(owner!==who()){dialog?.close();return}
 let m=null;
 try{m=training()}catch{}
 const current=m?D.normalize(m.novel):null;
 if(current&&snapshot!==JSON.stringify(current)){
  if(temp){
   conflict=true;status='В другой вкладке изменился сюжет. Здесь осталась несохранённая сцена. Чтобы продолжить с сохранённого места, открой его ниже.';
  }else{
   status='Сюжет изменился в другой вкладке. Загружено сохранённое место. Проверь сцену перед выбором.';
   view=current.active?'read':'toc';
  }
  render();return
 }
 conflict=false;
 const p=progress(),next=D.move(temp||current,id,action,arg,p.done);
 if(m&&mentor.write({...m,novel:next})){temp=null;status='Сюжет сохранён.'}
 else{temp=next;status='Сцена доступна только в этой вкладке. Не удалось прочитать или сохранить прогресс браузера.'}
 if(action==='finish'||action==='skip'||action==='toc')view='toc';else view='read';render();
}
function loadLatest(){
 if(owner!==who()){dialog?.close();return}
 try{
  const saved=D.normalize(training().novel);
  temp=null;conflict=false;view=saved.active?'read':'toc';status='Открыта сохранённая версия.';
 }catch{status='Не удалось загрузить сохранённое место. Текущая сцена осталась открыта.'}
 render();
}
function row([name,text]){
 if(name==='Повествование')return tag('p',text,'n38-narration')
 const el=tag('article',undefined,'n38-line'+(name==='Ты'?' n38-you':''))
 el.append(tag('b',name),tag('p',text));return el
}
function cover(i,scene){
 const detail=scene==='decision'||i===5&&scene!=='ending'
 const tile=detail?[0,0,1,2,2,3][i]:i-1
 const file=detail?'details':i===0?'studio':i===5?'concert':'week'
 const el=tag('div',undefined,'n38-plate'+(file==='week'||detail?' tile t'+tile:''))
 const im=tag('img')
 im.src='novel38/'+file+'.webp'
 im.alt=detail?['Наушники с биркой','Диктофон у склада','Журнал и шлем Рин','Гитары за кулисами'][tile]:['Первая репетиция','Широ и три пакетика сахара','Юи и Хитори у склада','Рин на Восточной','С.С. в аппаратной','Хитори и Юи на сцене'][i]
 im.addEventListener('error',()=>{el.hidden=true})
 el.append(im);return el
}
function previous(i,s){
 const c=D.chapters[i-1],r=c&&s.chapters[c.id]
 return r?.read&&!r.skipped?c.choices.find(a=>a.id===r.choice)?.after:null
}
function taskLink(ch,p){
 const target=p.list.find(x=>x.code===ch.task),accessible=target&&(target.done||target.started||target===p.next);
 const link=tag('a',accessible||ch.optionalPath?'Открыть задачу: '+ch.taskTitle+' →':p.next?'Текущее задание: '+p.next.title+' →':'К маршруту →','btn');
 link.href=ch.optionalPath||(accessible?target.path:p.next?.path||'#home/0');
 link.addEventListener('click',()=>dialog.close());return link;
}
function render(){
 if(!dialog?.open)return;
 if(owner!==who()){dialog.close();return;}
 const s=read(),p=progress(),c=s.active&&D.chapter(s.active),r=c&&s.chapters[c.id];
 if(!temp)snapshot=JSON.stringify(s);
 const content=dialog.querySelector('.n38-body');content.replaceChildren();
 const header=dialog.querySelector('#n38-title'),sub=dialog.querySelector('#n38-sub');
 if(view==='toc'||!c||!r||!D.available(c.id,p.done)){
  header.textContent='Вторая колонка';sub.textContent='Новелла · необязательно · без XP';
  content.append(tag('p','До концерта шесть дней. Одна колонка молчит. В ведомости всё сходится. Твои решения меняют разговоры и эпилог. Читать можно без начисления XP.'));
  const list=tag('div',undefined,'n38-chapters');
  D.chapters.forEach((ch,i)=>{
   const el=tag('article',undefined,'n38-chapter'),info=tag('div'),r=s.chapters[ch.id],available=D.available(ch.id,p.done);
   const desc=available?(r?.read?'Прочитано':r?.skipped?'Пропущено':r?'В процессе':'Доступно'):'Откроется после: '+(p.list.find(x=>x.code===ch.gate)?.title||'связанного задания');
   info.append(tag('strong',String(i+1).padStart(2,'0')+' · '+ch.title),tag('small',desc+' · 2–4 мин'));el.append(info);
   if(available){el.append(button(r?.read?'Перечитать':r?.skipped?'Открыть':r?'Продолжить':'Читать',()=>change(ch.id,r?.read||r?.skipped?'replay':'open',null),'btn primary'))}
   list.append(el)
  });
  content.append(list);
 }else{
  header.textContent=c.title;const steps={intro:1,decision:2,ending:3};sub.textContent='Сцена '+steps[r.scene]+' из 3 · без XP';
  const i=D.chapters.indexOf(c),echo=previous(i,s)
  content.append(tag('small',c.setting,'n38-setting'))
  if(i!==5||r.scene!=='ending')content.append(cover(i,r.scene))
  if(r.scene==='intro'&&echo)content.append(row(echo))
  const actions=tag('div',undefined,'n38-actions');
  if(r.scene==='intro'){content.append(...c.intro.map(row));actions.append(button('Далее →',()=>change(c.id,'next'),'btn primary'))}
  else if(r.scene==='decision'){
   content.append(tag('p',c.situation));const choices=tag('div',undefined,'n38-choice');
   c.choices.forEach(a=>choices.append(button(a.label,()=>change(c.id,'choose',a.id))));content.append(choices);actions.append(button('← Назад',()=>change(c.id,'back')))
  }else{
   const choice=c.choices.find(x=>x.id===r.choice);
   if(choice)content.append(row(choice.response));
   c.ending.forEach((v,j)=>{if(i===5&&j===3)content.append(cover(i,'ending'));content.append(row(v))})
   if(i===5&&choice?.after)content.append(tag('b','Эпилог'),row(choice.after))
   actions.append(button('Завершить главу',()=>change(c.id,'finish'),'btn primary'),button('← Назад',()=>change(c.id,'back')));
   const exercise=tag('section',undefined,'n38-line');
   exercise.append(tag('b','Практическое продолжение'),tag('p','Обычный урок, который доступен и без сюжета. Прочитанная сцена не засчитывает его.'),taskLink(c,p));content.append(exercise)
  }
  actions.append(button('Пропустить главу',()=>change(c.id,'skip')),button('Оглавление',()=>change(c.id,'toc')));content.append(actions)
 }
 const message=tag('p',status,'n38-status');message.setAttribute('role','status');content.append(message);
 if(conflict){
  for(const b of content.querySelectorAll('button'))b.disabled=true;
  content.prepend(message,button('Открыть сохранённое место вместо этой сцены',loadLatest,'btn primary'));
 }
 // Rendering replaces controls; keep keyboard focus inside the current scene.
 header.focus({preventScroll:true});dialog.scrollTop=0;
}
function open(trigger){
 if(dialog?.open)return;
 if(owner!==who()){temp=null;conflict=false;snapshot=undefined;status=''}
 owner=who();opener=trigger;const v=read();view=v.active?'read':'toc';
 const d=tag('dialog',undefined,'n38-dialog');dialog=d;d.setAttribute('aria-labelledby','n38-title');d.setAttribute('aria-describedby','n38-sub');
 const h=tag('div',undefined,'n38-head'),box=tag('div'),title=tag('h2'),sub=tag('p');
 title.id='n38-title';title.tabIndex=-1;sub.id='n38-sub';sub.setAttribute('aria-live','polite');box.append(title,sub);
 const close=button('Закрыть',()=>d.close(),'btn');h.append(box,close);
 const body=tag('div',undefined,'n38-body');d.append(h,body);document.body.append(d);
 d.addEventListener('close',()=>{d.remove();if(dialog!==d)return;dialog=null;if(opener?.isConnected)opener.focus();opener=null;mount()},{once:true});
 d.showModal();render()
}
function mount(){
 if(location.hash!=='#trainer/home')return;
 const parent=document.querySelector('main .practice35b');if(!parent)return;
 const existing=parent.querySelector('.n38-entry');
 if(existing){existing.querySelector('button').textContent=read().active?'Продолжить новеллу →':'Открыть новеллу →';return}
 const grid=parent.querySelector('.world-practice-grid');if(!grid)return;
 const section=tag('section',undefined,'world-card n38-entry');section.setAttribute('aria-label','Необязательная новелла');
 const text=tag('div');text.append(tag('p','НЕОБЯЗАТЕЛЬНО · 2–4 МИН','world-eyebrow'),tag('h2','Вторая колонка'),tag('p','Ты, пять девушек и один пропавший приёмник. Успеете до концерта?'));
 const b=button(read().active?'Продолжить новеллу →':'Открыть новеллу →',()=>open(b));section.append(text,b);grid.after(section);
}
window.addEventListener('hashchange',()=>{if(dialog?.open)dialog.close();setTimeout(mount,0)});
new MutationObserver(()=>{if(location.hash==='#trainer/home'&&!document.querySelector('.n38-entry'))mount()}).observe(document.querySelector('main'),{childList:true});
mount();
})();
