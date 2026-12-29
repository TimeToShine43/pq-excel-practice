// Display only. The campaign owns all steps, unlocks and rewards.
const city31=(()=>{
 const names={q1:'Вернуть вторую базу',x1:'Отделить сборку от резерва',p1:'Объяснить общий итог'}
 const name=a=>names[a?.code]||''
 const current=s=>s.list.find(t=>t.started&&!t.done)||s.next
 function terminal(list){
  const first=list.filter(t=>t.ch===0)
  const joined=first.find(t=>t.code==='q1')?.parts[1]
  const done=first.every(t=>t.done)
  const msg=done?'Терминал освоен. Путь в Центр подготовки открыт.':joined?'Обе базы в отчёте. 12 строк, 95 штук.':'Подключи вторую базу и проверь таблицу.'
  return `<div class="terminal31 ${joined?'online31':''}" data-state="${done?'done':joined?'joined':'start'}">
   <svg viewBox="0 0 94 48" width="94" height="48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
   <path d="M20 11H39L52 24H67"/><circle cx="11" cy="11" r="9"/>
   <g class="second31"><path d="M20 37H39L52 24"/><circle cx="11" cy="37" r="9"/></g>
   <path d="M68 13H92V35H68Z M68 20H92 M76 20V35 M68 27H92"/>
   <g stroke="none" fill="currentColor" font-size="12" text-anchor="middle"><text x="11" y="15">А</text><text x="11" y="41">Б</text></g></svg>
   <div><strong>Складской терминал ${done?'✓':''}</strong><br>${msg}</div></div>`
 }
 function result(a,page,sky){
  if(!name(a))return ''
  if(sky)return 'Терминал освоен. Открыт Центр подготовки.'
  if(page===1&&a.parts[1])return a.code==='q1'?'Обе базы в отчёте. 12 строк, 95 штук.':'Сборка и резерв учтены отдельно.'
  if(a.code==='p1')return a.done?'Сводная проверена. Штуки и операции различаются.':'Проверено число разных ПДМ.'
  return ''
 }
 function focusMap(){
  const target=document.querySelector('[data-district="0"]')
  if(!target)return
  world.selectDistrict(0)
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'center'})
 }
 function locate(){
  if(document.getElementById('districtPanel'))return requestAnimationFrame(focusMap)
  const pending=new MutationObserver(()=>{
   if(document.getElementById('districtPanel')){pending.disconnect();requestAnimationFrame(focusMap)}
  })
  pending.observe(document.querySelector('main'),{childList:true})
  setTimeout(()=>pending.disconnect(),4000)
  location.hash='#home/0'
 }
 return {name,current,terminal,result,locate}
})()
