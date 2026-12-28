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
   if(!/^(?:[ex][as][0-5]|[plc](?:[1-9]|1[0-6]))$/.test(k)||!['total','ongoing','last','best','runs'].every(n=>Number.isSafeInteger(r?.[n])&&r[n]>=0&&r[n]<=1e9))throw Error('timing')
   const {total,ongoing,last,best,runs}=r
   log[k]={total,ongoing,last,best,runs}
  }
  return {skin:v.skin,log}
 }
 function read(){return normalize(safeRead(key(),undefined))}
 function write(v,k=key()){localStorage.setItem(k,JSON.stringify(v));if(k==='journal-1:guest')portable.touch()}
 function current(){return page===12?'c'+location.hash.slice(-1):page===11&&location.hash!=='#lab/0'?'l'+location.hash.split('/')[1]:page===10&&location.hash!=='#pivot/0'?'p'+location.hash.split('/')[1]:[4,1,9].includes(page)?(excel?'e':'x')+(page===9?'s':'a')+id:''}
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
 function tick(){
  const t=document.querySelector('#clock time');if(!t||!task)return
  const r=read().log[task],n=(r?.ongoing||0)+elapsed()
  t.textContent=n||start?fmt(n):r?.last?'Последний результат · '+fmt(r.last):'0:00'
  document.querySelector('#clock button').textContent=start?'Пауза':n?'Продолжить отсчёт':'Начать отсчёт'
  document.querySelector('#clock small').textContent=n>=1500?'25 минут позади. Можно сделать перерыв.':''
 }
 function toggle(){if(start)pause();else start=time();tick()}
 function finish(){pause(true);tick()}
 function prepare(){
  const next=current()
  if(task!==next||owner!==key()){if(start)pause();task=next;owner=key()}
 }
 function mount(){
  prepare();if(!task)return
  const node=document.querySelector('.workspace')
  node.insertAdjacentHTML('beforebegin','<div id="clock"><time>0:00</time><button onclick="journal.toggle()"></button><small></small></div>');tick()
 }
 function snapshot(){if(start){pause();start=time()}return read()}
 function stats(){
  const entries=Object.entries(read().log)
  const total=entries.reduce((s,[,v])=>s+v.total,0)
  const name=k=>k[0]==='c'?capstone.stages[Number(k.slice(1))-1]?.[0]:k[0]==='l'?['Первая мера','Уникальные ПДМ','Свободный остаток','Контекст фильтра','Доля в общем итоге',...sqlCases.map(a=>a[0])][Number(k.slice(1))-1]:k[0]==='p'?pivotCases[Number(k.slice(1))-1][1]:(k[0]==='e'?xlLessons:pqLessons)[+k[2]][0]+(k[1]==='s'?' · самостоятельно':'')
  return `<details class="paper insights"><summary>Время занятий · ${fmt(total)} мин:сек</summary><p>Запускай отсчёт в начале занятия. Он идёт и при переходе в Excel. При выходе из задания время ставится на паузу. Успешная проверка завершает попытку.</p>
  ${entries.map(([k,r])=>`<div class="timing"><strong>${name(k)}</strong><small>Всего ${fmt(r.total)} · завершено ${r.runs}${r.best?' · лучшее '+fmt(r.best)+' · последнее '+fmt(r.last):''}${r.ongoing?' · в работе '+fmt(r.ongoing):''}</small></div>`).join('')}</details>`
 }
 function skin(){const n=read().skin;return pivots.count(pivots.read())>=n*4?n:0}
 function filter(){return paint[skin()]}
 function closet(){
  const n=pivots.count(pivots.read())
  return `<section class="paper insights"><h2>Палитры героя</h2><p>Пройдено сводных — ${n} из 16. Каждые четыре занятия открывают новый цветовой стиль.</p><div class="actions">${themes.map((s,i)=>`<button class="btn ${skin()===i?'primary':''}" onclick="journal.equip(${i})" ${n<i*4?'disabled':''}>${s}${n<i*4?' · '+i*4+'/16':''}</button>`).join('')}</div><a href="#pivot/0">К сводным таблицам →</a></section>`
 }
 function equip(i){if(i*4>pivots.count(pivots.read()))return;const v=read();v.skin=i;write(v);refreshHero();main.innerHTML=profile()}
 setInterval(()=>{if(start)tick()},1000)
 window.addEventListener('pagehide',()=>{if(start)pause()})
 window.addEventListener('pageshow',tick)
 return {prepare,mount,finish,toggle,normalize,read,stats,snapshot,filter,closet,equip}
})()
