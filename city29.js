// Display-only rewards from existing quest checks. The pin is the only stored preference.
const city29=(()=>{
 const titles=['Первая поставка','Чистые данные','Точная сверка','Анализ запасов','Обновляемый отчёт','Модель данных','Запросы к базе','План и факт']
 const colors=['#5fe4ce','#8bbdff','#ffae84','#dcacff','#a2e789','#85d3ff','#f498bd','#ffe08c']
 const glyphs=[
  'M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9 M8 6l8 4',
  'M4 5h16l-6 7v6l-4 2v-8z',
  'M3 8h17l-4-4 M21 16H4l4 4',
  'M4 20V4 M4 20h17 M8 16v-4 M13 16V6 M18 16V9',
  'M20 11a8 8 0 00-14-4L4 9 M4 4v5h5 M4 13a8 8 0 0014 4l2-2 M20 20v-5h-5',
  'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4',
  'M8 6l-5 6 5 6 M16 6l5 6-5 6 M14 4l-4 16',
  'M5 21V4 M5 5h14l-3 5 3 5H5'
 ]
 const esc=guide.escape
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>'
 const level=s=>s.gold?'Золотая карточка':s.unlocked?'Карточка открыта':'Карточка закрыта'
 function cards(list){
  return titles.map((title,k)=>{
   const tasks=list.filter(x=>x.ch===k)
   const checked=tasks.filter(x=>/^[qx]/.test(x.code)?x.parts[1]:x.done)
   const done=tasks.filter(x=>x.done).length
   return {title,k,total:tasks.length,done,checked:checked.length,unlocked:checked.length>0,gold:checked.length>0&&done===tasks.length}
  })
 }
 function badge(s){
  return '<span class="stamp29'+(s.gold?' gold29':'')+'" style="--ink29:'+colors[s.k]+'" aria-hidden="true">'+icon(s.k)+'</span>'
 }
 function caption(list,pin){
  const s=cards(list)[pin]
  return s?.unlocked?'<span class="pin29">'+badge(s)+esc(s.title)+'</span>':'ТЕХНОПОЛИС / 08 РАЙОНОВ'
 }
 function hint(s){
  const msg=s.gold?'Все квесты пройдены':s.unlocked?'До золотой рамки осталось квестов: '+(s.total-s.done):'Пройди первую проверку района'
  return '<a class="reward29" href="#hero/0/cards">'+(s.unlocked?badge(s):'')+'<span><b>'+esc(s.title)+'</b><small>'+msg+'</small></span><span aria-hidden="true">→</span></a>'
 }
 function album(districts){
  const list=cards(campaign.state().list),pin=mentor.read().world.pin29
  const owner=mini24State.owner()
  const opened=list.filter(s=>s.unlocked).length,gold=list.filter(s=>s.gold).length
  return '<details id="album29" class="paper" data-owner="'+encodeURIComponent(owner)+'" '+(location.hash==='#hero/0/cards'?'open':'')+'><summary>Карточки районов · '+opened+' / 8</summary>'+
   '<p>Первая верная таблица, мера или запрос открывает значок района. Заверши все его квесты для золотой рамки. Один значок можно закрепить на карте.</p>'+
   '<div class="grid29">'+list.map(s=>{
    const active=s.unlocked&&pin===s.k
    return '<article class="card29 '+(s.gold?'gold29':s.unlocked?'lit29':'locked29')+'" style="--ink29:'+colors[s.k]+'">'+
     '<div class="scene29"><span>'+String(s.k+1).padStart(2,'0')+'</span>'+worldCity.district(s.k)+badge(s)+'</div>'+
     '<div class="info29"><small>'+esc(districts[s.k][0])+'</small><h3>'+esc(s.title)+'</h3><span>'+level(s)+'<br>Квесты · '+s.done+' / '+s.total+'</span>'+
     (s.unlocked?'<button class="btn" aria-label="Значок на карте · '+esc(s.title)+'" aria-pressed="'+active+'" data-pin="'+s.k+'">'+(active?'Снять с карты':'На карту')+'</button>':'<small>Нужна проверка задания</small>')+
     '</div></article>'
   }).join('')+'</div><div class="foot29"><a href="#home/0">К карте районов →</a><span>Золотых карточек · '+gold+'</span></div><p role="status"></p></details>'
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('#album29 [data-pin]')
  if(!button)return
  const box=button.closest('#album29'),out=box.querySelector('[role=status]'),k=Number(button.dataset.pin)
  const who=mini24State.owner()
  if(box.dataset.owner!==encodeURIComponent(who)){out.textContent='Профиль изменился. Открой коллекцию заново.';return}
  try{
   const raw=localStorage.getItem('mentor-1:'+who)
   const v=mentor.normalize(raw===null?undefined:JSON.parse(raw))
   const s=cards(campaign.state().list)[k]
   if(!s?.unlocked)throw Error()
   v.world.pin29=v.world.pin29===k?-1:k
   if(!mentor.write(v))throw Error()
   for(const b of box.querySelectorAll('[data-pin]')){
    const selected=Number(b.dataset.pin)===v.world.pin29
    b.setAttribute('aria-pressed',String(selected));b.textContent=selected?'Снять с карты':'На карту'
   }
   out.textContent=v.world.pin29===-1?'Значок снят.':'На карте закреплён значок «'+s.title+'».'
  }catch{out.textContent='Не удалось изменить значок. Проверь доступ к хранилищу и открой коллекцию заново.'}
 })
 return {cards,caption,album,hint,badge,level}
})()
