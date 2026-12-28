const journal=(()=>{
 const key=()=> 'journal-1:'+(user||'guest')
 const themes=['Обычный','Морской','Лаванда','Закат','Северное сияние']
 const paint=['','hue-rotate(70deg)','hue-rotate(145deg)','hue-rotate(310deg) saturate(1.6)','hue-rotate(210deg) saturate(1.7)']
 const time=()=>Math.floor(Date.now()/1000)
 const fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 let start=0,task='',owner=''
 function normalize(v={skin:0,log:{}}){
  if(!v||!Number.isInteger(v.skin)||v.skin<0||v.skin>4||!v.log||Array.isArray(v.log)||typeof v.log!=='object')throw Error('journal')
  const log={}
  for(const [k,r] of Object.entries(v.log)){
   if(!/^(?:[ex][as][0-5]|[plc](?:[1-9]|1[0-6])|a(?:[1-9]|[1-3][0-9]|4[0-4]))$/.test(k)||!['total','ongoing','last','best','runs'].every(n=>Number.isSafeInteger(r?.[n])&&r[n]>=0&&r[n]<=1e9))throw Error('timing')
   const {total,ongoing,last,best,runs}=r
   log[k]={total,ongoing,last,best,runs}
  }
  return {skin:v.skin,log}
 }
 function read(){return normalize(safeRead(key(),undefined))}
 function write(v,k=key()){localStorage.setItem(k,JSON.stringify(v));if(k==='journal-1:guest')portable.touch()}
 function current(){return page===14&&advanced.route()?'a'+location.hash.split('/')[1]:page===12?'c'+location.hash.slice(-1):page===11&&location.hash!=='#lab/0'?'l'+location.hash.split('/')[1]:page===10&&location.hash!=='#pivot/0'?'p'+location.hash.split('/')[1]:[4,1,9].includes(page)?(excel?'e':'x')+(page===9?'s':'a')+id:''}
 function elapsed(){return start?Math.max(0,time()-start):0}
 function pause(done=false){
  if(!task)return
  const v=normalize(safeRead(owner,undefined)),r=v.log[task]||{total:0,ongoing:0,last:0,best:0,runs:0}
  const dt=elapsed();start=0;r.total+=dt;r.ongoing+=dt
  if(!r.ongoing)return
  if(done){r.last=r.ongoing;r.best=Math.min(r.best||Infinity,r.last);r.runs++;r.ongoing=0}
  v.log[task]=r
  try{write(v,owner)}catch{const t=document.querySelector('#clock');if(t)t.textContent='Не удалось сохранить время.'}
 }
 let pendingPath='',pending='',bell=false,notified=false
 function openPath(path){pendingPath=path;location.hash=path}
 function launch(p,i){pending=(excel?'e':'x')+(p===9?'s':'a')+i;go(p,i)}
 async function remind(){
  if(!('Notification' in window))return
  const source=task
  try{
   if(Notification.permission==='default')await Notification.requestPermission()
   if(task!==source)return
   bell=Notification.permission==='granted'&&!bell
  }catch{bell=false}
  tick()
 }
 function tick(){
  const bar=document.querySelector('#clock');if(!bar||!task||!bar.querySelector('time'))return
  const r=read().log[task],n=(r?.ongoing||0)+elapsed()
  bar.querySelector('time').textContent=fmt(n)
  const button=bar.querySelector('.run'),label=start?'Пауза':n?'Продолжить':'Старт'
  if(button.textContent!==label)button.innerHTML=(start?'<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>':icon(15))+label
  bar.dataset.running=!!start
  bar.style.setProperty('--elapsed',Math.min(100,n/15)+'%')
  const note=bar.querySelector('small'),alarm=bar.querySelector('.alarm')
  const blocked=!('Notification' in window)||Notification.permission==='denied'
  alarm.hidden=blocked||n>=1500
  alarm.setAttribute('aria-pressed',bell)
  alarm.textContent=bell?'✓ Напомнить на 25-й минуте':'Напомнить на 25-й минуте'
  note.textContent=n>=1500?'Перерыв?':start?'Идёт отсчёт':n?'На паузе':r?.last?'Последнее занятие · '+fmt(r.last):'Время занятия'
  if(start&&n>=1500&&!notified){
   notified=true
   if(bell&&!blocked)try{new Notification('Практикум · 25 минут',{body:'Можно поставить таймер на паузу и размяться.'})}catch{}
  }
 }
 function toggle(){if(start)pause();else start=time();tick()}
 function finish(){pause(true);notified=false;tick()}
 function prepare(){
  const next=current()
  if(task!==next||owner!==key()){if(start)pause();task=next;owner=key();notified=false;bell=false}
 }
 function mount(){
  prepare()
  const run=(pending&&task===pending)||(pendingPath&&pendingPath===location.hash);pending='';pendingPath=''
  if(!task)return
  const node=document.querySelector('.workspace')
  node.insertAdjacentHTML('beforebegin','<section id="clock" aria-label="Таймер занятия"><div><small></small><time>0:00</time></div><button class="run" onclick="journal.toggle()"></button><button class="alarm" title="Уведомление для текущего задания, пока вкладка открыта" onclick="journal.remind()"></button></section>')
  const view=document.querySelector('#switchView')
  const clock=document.querySelector('#clock')
  clock.insertAdjacentHTML('beforeend',`<a id="goalLive" href="${linkTo(2)}">${page===14?'Продвинутый этап · '+Math.round(advanced.count()/44*100):'Цель · '+goal.before().toLocaleString('ru-RU')}%</a>`)
  if(view)clock.append(view)
  if(run&&!start)start=time()
  tick()
 }
 function snapshot(){if(start){pause();start=time()}return read()}
 function stats(){
  const entries=Object.entries(read().log)
  const total=entries.reduce((s,[,v])=>s+v.total,0)
  const name=k=>k[0]==='a'?advanced.title(Number(k.slice(1))-1):k[0]==='c'?capstone.stages[Number(k.slice(1))-1]?.[0]:k[0]==='l'?['Первая мера','Уникальные ПДМ','Свободный остаток','Контекст фильтра','Доля в общем итоге',...sqlCases.map(a=>a[0])][Number(k.slice(1))-1]:k[0]==='p'?pivotCases[Number(k.slice(1))-1][1]:(k[0]==='e'?xlLessons:pqLessons)[+k[2]][0]+(k[1]==='s'?' · самостоятельно':'')
  return `<details class="paper insights"><summary>Время занятий · ${fmt(total)} мин:сек</summary><p>Запускай отсчёт в начале занятия. Он идёт и при переходе в Excel. При выходе из задания время ставится на паузу. Успешная проверка завершает попытку.</p>
  ${entries.map(([k,r])=>`<div class="timing"><strong>${name(k)}</strong><small>Всего ${fmt(r.total)} · завершено ${r.runs}${r.best?' · лучшее '+fmt(r.best)+' · последнее '+fmt(r.last):''}${r.ongoing?' · в работе '+fmt(r.ongoing):''}</small></div>`).join('')}</details>`
 }
 function skin(){const n=read().skin;return pivots.count(pivots.read())>=n*4?n:0}
 function filter(){return paint[skin()]}
 function closet(){
  const n=pivots.count(pivots.read())
  return `<section class="paper insights"><h2>Палитры героя</h2><p>Пройдено сводных — ${n} из 16. Каждые четыре занятия открывают новый цветовой стиль.</p><div class="actions">${themes.map((s,i)=>`<button class="btn ${skin()===i?'primary':''}" onclick="journal.equip(${i})" ${n<i*4?'disabled':''}>${s}${n<i*4?' · '+i*4+'/16':''}</button>`).join('')}</div><a href="#home/0">К маршруту →</a></section>`
 }
 function equip(i){if(i*4>pivots.count(pivots.read()))return;const v=read();v.skin=i;write(v);refreshHero();main.innerHTML=profile()}
 setInterval(()=>{if(start)tick()},1000)
 window.addEventListener('pagehide',()=>{if(start)pause()})
 window.addEventListener('pageshow',tick)
 return {openPath,launch,remind,prepare,mount,finish,toggle,normalize,read,stats,snapshot,filter,closet,equip}
})()
