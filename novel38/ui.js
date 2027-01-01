/* Optional dialog, never auto-opens or changes learning progress. */
(()=>{
'use strict';
const D=window.LWNovelData;if(!D)return;
const tag=(name,text,cls)=>{const a=document.createElement(name);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a};
const button=(text,action,cls='btn')=>{const b=tag('button',text,cls);b.type='button';b.addEventListener('click',action);return b};
let dialog=null,opener=null,owner=null,temp=null,status='',view='toc';
const who=()=>user||'guest';
function read(){return temp&&owner===who()?temp:D.normalize(mentor.read().novel)}
function progress(){const route=campaign.state();return {...route,done:route.list.filter(x=>x.done).map(x=>x.code)}}
function change(id,action,arg){
 if(owner!==who()){dialog?.close();return}
 const p=progress(),next=D.move(read(),id,action,arg,p.done);
 const m=mentor.read();m.novel=next;
 if(mentor.write(m)){temp=null;status='Сюжет сохранён.'}
 else{temp=next;status='Не удалось сохранить в браузере. Читай дальше в этой вкладке; при обновлении изменения могут потеряться.'}
 if(action==='finish'||action==='skip'||action==='toc')view='toc';else view='read';render();
}
function row(entry){const el=tag('article',undefined,'n38-line');el.append(tag('b',entry[0]),tag('p',entry[1]));return el}
function cover(ch){
 const el=tag('div',undefined,'n38-cover');const im=tag('img');im.src='office33-room.webp';im.alt='';im.setAttribute('aria-hidden','true');el.append(im);
 const overlay=tag('div',undefined,'n38-overlay');overlay.append(tag('span',ch.setting));
 const h=tag('span');h.innerHTML=world.hero('small');overlay.append(h);el.append(overlay);return el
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
 const content=dialog.querySelector('.n38-body');content.replaceChildren();
 const header=dialog.querySelector('#n38-title'),sub=dialog.querySelector('#n38-sub');
 if(view==='toc'||!c||!r||!D.available(c.id,p.done)){
  header.textContent='Вторая колонка';sub.textContent='Новелла · необязательно · без XP';
  content.append(tag('p','Истории из отдела аналитики. Чтение не заменяет упражнения и не меняет учебный прогресс.'));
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
  content.append(cover(c));
  const actions=tag('div',undefined,'n38-actions');
  if(r.scene==='intro'){content.append(...c.intro.map(row));actions.append(button('Далее →',()=>change(c.id,'next'),'btn primary'))}
  else if(r.scene==='decision'){
   content.append(tag('p',c.situation));const choices=tag('div',undefined,'n38-choice');
   c.choices.forEach(a=>choices.append(button(a.label,()=>change(c.id,'choose',a.id))));content.append(choices);actions.append(button('← Назад',()=>change(c.id,'back')))
  }else{
   const choice=c.choices.find(x=>x.id===r.choice);
   if(choice)content.append(row(choice.response));
   content.append(...c.ending.map(row));
   actions.append(button('Завершить главу',()=>change(c.id,'finish'),'btn primary'),button('← Назад',()=>change(c.id,'back')));
   const exercise=tag('section',undefined,'n38-line');
   exercise.append(tag('b','Практическое продолжение'),tag('p','Обычный урок, который доступен и без сюжета. Прочитанная сцена не засчитывает его.'),taskLink(c,p));content.append(exercise)
  }
  actions.append(button('Пропустить главу',()=>change(c.id,'skip')),button('Оглавление',()=>change(c.id,'toc')));content.append(actions)
 }
 const message=tag('p',status,'n38-status');message.setAttribute('role','status');content.append(message);
 // Rendering replaces controls; keep keyboard focus inside the current scene.
 header.focus({preventScroll:true});dialog.scrollTop=0;
}
function open(trigger){
 if(dialog?.open)return;
 if(owner!==who()){temp=null;status=''}
 owner=who();opener=trigger;const v=read();view=v.active?'read':'toc';
 const d=tag('dialog',undefined,'n38-dialog');dialog=d;d.setAttribute('aria-labelledby','n38-title');d.setAttribute('aria-describedby','n38-sub');
 const h=tag('div',undefined,'n38-head'),box=tag('div'),title=tag('h2'),sub=tag('p');
 title.id='n38-title';title.tabIndex=-1;sub.id='n38-sub';sub.setAttribute('aria-live','polite');box.append(title,sub);
 const close=button('Закрыть',()=>d.close(),'btn');h.append(box,close);
 const body=tag('div',undefined,'n38-body');d.append(h,body);document.body.append(d);
 d.addEventListener('close',()=>{d.remove();dialog=null;if(opener?.isConnected)opener.focus();opener=null;mount()},{once:true});
 d.showModal();render()
}
function mount(){
 if(location.hash!=='#trainer/home')return;
 const parent=document.querySelector('main .practice35b');if(!parent)return;
 const existing=parent.querySelector('.n38-entry');
 if(existing){existing.querySelector('button').textContent=read().active?'Продолжить новеллу →':'Открыть новеллу →';return}
 const grid=parent.querySelector('.world-practice-grid');if(!grid)return;
 const section=tag('section',undefined,'world-card n38-entry');section.setAttribute('aria-label','Необязательная новелла');
 const text=tag('div');text.append(tag('p','НЕОБЯЗАТЕЛЬНО · 2–4 МИН','world-eyebrow'),tag('h2','Вторая колонка'),tag('p','Короткие истории о первых рабочих задачах аналитика.'));
 const b=button(read().active?'Продолжить новеллу →':'Открыть новеллу →',()=>open(b));section.append(text,b);grid.after(section);
}
window.addEventListener('hashchange',()=>{if(dialog?.open)dialog.close();setTimeout(mount,0)});
new MutationObserver(()=>{if(location.hash==='#trainer/home'&&!document.querySelector('.n38-entry'))mount()}).observe(document.querySelector('main'),{childList:true});
mount();
})();
