// Each district or purchase owns one immutable item ID. No second wallet.
const office33=(()=>{
 const zones=['Стол','Стена','Полка']
 const decor=[
  [1,'Вывеска терминала'],[0,'Органайзер'],[1,'Карта маршрутов'],[0,'Второй монитор'],
  [1,'Часы'],[2,'Макет модели'],[2,'Серверный блок'],[1,'Диплом'],
  [0,'Мятная кружка'],[1,'Багровая луна'],[2,'Самолёт'],[0,'Ледяной кристалл'],
  [0,'Комнатная роза'],[1,'Неоновая молния'],[2,'Фигурка кота'],[2,'Закат в рамке']
 ]
 const prize=n=>decor[n+8][1]
 const blank=()=>[-1,-1,-1]
 function normalize(a=blank()){
  if(!Array.isArray(a)||a.length!==3||!zones.every((_,j)=>a[j]===-1||Number.isInteger(a[j])&&decor[a[j]]?.[0]===j))throw Error('office33')
  return [...a]
 }
 const available=(n,cards)=>n===-1||(n<8?cards[n]?.gold:purchases.includes(n-8))
 const frame='<rect width="80" height="60" rx="3" fill="#b1835b"/><rect x="4" y="4" width="72" height="52" fill="#17283c"/>'
 const monitor='<rect x="36" y="46" width="8" height="13" fill="#8fa2ba"/><path d="M22 59H58" stroke="#b9c9d2" stroke-width="3"/><rect width="80" height="49" rx="4" fill="#091525"/><rect x="4" y="4" width="72" height="40" rx="2" fill="#19415a"/><path d="M10 10H38M10 15H24" stroke="#a8d7dc" stroke-width="2"/><path d="M11 38V28M18 38V22M25 38V31M32 38V19M39 38V25" stroke="#6bdfbb" stroke-width="4"/><path d="M46 35L54 25L60 28L70 13" fill="none" stroke="#ffa575" stroke-width="2"/>'
 const art=[
  frame+'<text x="40" y="37" fill="#8ef0d6" font-size="18" font-weight="bold" text-anchor="middle">A + Б</text>',
  '<path d="M24 37L15 5M38 40L42 11M49 32L58 0" stroke="#ffc180" stroke-width="6"/><path d="M10 24H65L58 60H16Z" fill="#669eaf"/>',
  frame+'<path d="M10 44L26 19L50 37L70 10" stroke="#ffc486" stroke-width="3" fill="none"/><path d="M10 44L26 19L50 37L70 10" stroke="#7ee0c3" stroke-width="9" stroke-dasharray="1 29" stroke-linecap="round" fill="none"/>',
  monitor,
  '<circle cx="40" cy="30" r="29" fill="#e2bb8a"/><circle cx="40" cy="30" r="25" fill="#143346"/><path d="M40 11V30L54 38" stroke="#fff4dd" stroke-width="4" fill="none"/>',
  '<path d="M40 12L14 47H66Z" stroke="#97e2cb" stroke-width="4" fill="none"/><g fill="#e9b280"><circle cx="40" cy="12" r="11"/><circle cx="14" cy="47" r="12"/><circle cx="66" cy="47" r="12"/></g>',
  [0,20,40].map(y=>'<g transform="translate(9 '+y+')"><rect width="62" height="18" rx="3" fill="#456481"/><path d="M6 9H33" stroke="#1b2b3d" stroke-width="5"/><circle cx="52" cy="9" r="3" fill="#8dfbc9"/></g>').join(''),
  frame+'<rect x="6" y="6" width="68" height="48" fill="#ffe5b8"/><path d="M23 18H57M14 26H66M14 33H48" stroke="#936346" stroke-width="3"/><circle cx="58" cy="41" r="8" fill="#b75842"/>',
  '<path d="M52 24Q84 16 65 45H51" fill="none" stroke="#87dabd" stroke-width="7"/><rect x="12" y="13" width="45" height="47" rx="8" fill="#71c7b1"/><ellipse cx="34" cy="16" rx="20" ry="5" fill="#543831"/>',
  frame+'<circle cx="41" cy="30" r="21" fill="#ff827c"/><circle cx="32" cy="24" r="18" fill="#17283c"/>',
  '<path d="M0 25L33 23L24 0H35L51 22L76 28L50 34L29 57H19L32 32L6 35Z" fill="#ffdc97"/><path d="M35 32V59H55" stroke="#adbace" stroke-width="3" fill="none"/>',
  '<path d="M40 0L65 26L40 60L16 26Z" fill="#82dcf3"/><path d="M40 0V60L16 26Z" fill="#bbf4ff"/>',
  '<path d="M40 49V16M40 35L22 27M40 38L58 24" stroke="#73b990" stroke-width="6"/><circle cx="40" cy="14" r="14" fill="#ff8083"/><path d="M21 39H59L53 60H26Z" fill="#e09b69"/>',
  frame+'<path d="M52 8L24 32H41L30 53L59 24H42Z" fill="#ffcf63"/>',
  '<path d="M19 60L22 6L34 16H46L58 6L62 60Z" fill="#c6a9ec"/><path d="M29 27H34M47 27H52" stroke="#201936" stroke-width="4"/>',
  frame+'<rect x="5" y="5" width="70" height="50" fill="#e8876b"/><circle cx="48" cy="26" r="15" fill="#ffe6aa"/><path d="M5 55V31L26 21L52 47L75 31V55Z" fill="#68466b"/>'
 ]
 // The neutral room was authored for this interface. The character remains a
 // local-only, transparent art layer. Coordinates are in the original room viewBox.
 function scene(slots,cards,hero){
  const pos=[
   [[621,323,1.10],[340,311,1.37]], // desk; the second monitor has a wider dedicated position
   [[412,203,1.19]],              // cork board on the wall
   [[250,229,1.08],[1561,325,1.05]] // left / right shelves
  ]
  const place=(zone,xyz)=>slots[zone]===-1?'':`<g transform="translate(${xyz[0]} ${xyz[1]}) scale(${xyz[2]})"><title>${decor[slots[zone]][1]}</title>${art[slots[zone]]}</g>`
  return `<div class="room33"><svg viewBox="0 0 1672 941" role="img" aria-label="Кабинет с видом на город. ${slots.map((n,j)=>zones[j]+' — '+(decor[n]?.[1]||'без декора')).join('. ')}">
   <rect width="1672" height="941" fill="#16293a"/>
   <image href="office33-room.webp" width="1672" height="941"/>
   ${place(0,pos[0][slots[0]===3?1:0])}
   ${place(1,pos[1][0])}
   ${place(2,pos[2][slots[2]===6?1:0])}
   </svg><span class="room33-location">Технополис · вечер</span><div class="worker33">${hero}<span class="worker33-label">Твой герой</span></div></div>`
 }
 let draft=null
 function view(districts,companions,hero,asset,preview=false){
  const st=totals(),v=mentor.read(),cards=city29.cards(campaign.state().list)
  const saved=v.office33.map((n,j)=>available(n,cards)?n:-1)
  if(!preview)draft={who:user,slots:saved.slice(),saved,zone:0,districts,companions,hero,asset}
  const {slots,zone}=draft
  const owned=cards.filter(x=>x.gold).length
  const featured=[0,1,2].map(n=>8+(n+owned*3)%8)
  const choice=n=>{
   const item=decor[n],ok=available(n,cards)
   const source=n<8?(ok?'За район · ':'Заверши район · ')+districts[n][0]:catalog[(n-8)%4][Math.floor((n-8)/4)]+(ok?' · куплено':' · '+prices[n-8]+' монет')
   return `<div class="option33"><button type="button" data-item="${n}" aria-pressed="${slots[item[0]]===n}" onclick="office33.pick(${item[0]},${n})"><svg aria-hidden="true" viewBox="0 0 80 60">${art[n]}</svg><span><b>${item[1]}</b><small>${source}</small></span></button>${n>=8&&!ok?`<button class="buy33" onclick="visitShop(${n-8})">В лавку →</button>`:''}</div>`
  }
  const dirty=slots.some((n,k)=>n!==saved[k]),locked=slots.some(n=>!available(n,cards))
  return `<section class="office33" aria-label="Личный кабинет">
   <div class="head33"><h2>Кабинет аналитика</h2><small>Районы · ${owned}/8</small></div>
   ${scene(slots,cards,hero('large'))}
   <div class="rack33"><span>Карточки <b>${cards.filter(x=>x.unlocked).length}/8</b> · Золотые <b>${owned}</b></span><span class="rack33-icons" role="img" aria-label="Состояние восьми карточек районов">${cards.map(c=>'<i class="'+(c.gold?'gold':c.unlocked?'opened':'locked')+'" title="'+guide.escape(c.title+': '+city29.level(c))+'" aria-hidden="true"></i>').join('')}</span></div>
   <details ${preview?'open':''}><summary aria-label="Оформить кабинет">Оформить</summary>
   <div class="tabs33">${zones.map((s,k)=>`<button aria-pressed="${k===zone}" onclick="office33.pick(${k})">${s}</button>`).join('')}</div>
   <p class="note33" role="status">${locked?'Примерка. Для сохранения открой выбранные предметы.':dirty?'Примерка · изменения ещё не сохранены.':'Выбери предмет для примерки. Карточки остаются на полке.'}</p>
   <div class="actions"><button class="btn primary" onclick="office33.save()" ${!dirty||locked?'disabled':''}>Сохранить</button>
   <button class="btn" onclick="office33.cancel()" ${dirty?'':'disabled'}>Отменить</button>
   <button class="btn" onclick="office33.pick(${zone},-1)" ${slots[zone]<0?'disabled':''}>Убрать предмет</button></div>
   <div class="grid33">${decor.map((item,n)=>item[0]===zone?choice(n):'').join('')}</div>
   <h3>Витрина · ${credits()} монет</h3><p>К каждой покупке в лавке прилагается декор. Ранее купленные вещи тоже учитываются. Подборка меняется после освоения района.</p>
   <div class="grid33 featured33">${featured.map(choice).join('')}</div>
   <a href="#shop/0">Вся лавка →</a></details></section>`
 }
 function active(){return draft&&draft.who===user&&document.querySelector('.office33')}
 function redraw(){
  const {districts,companions,hero,asset}=draft
  active().outerHTML=view(districts,companions,hero,asset,true)
  active().querySelector('.tabs33 [aria-pressed=true]').focus({preventScroll:true})
 }
 function pick(j,n){
  if(!active()||!zones[j]||n!==undefined&&n!==-1&&decor[n]?.[0]!==j)return
  draft.zone=j
  if(n!==undefined)draft.slots[j]=n
  redraw()
  if(n!==undefined)active().querySelector('.room33').scrollIntoView({block:'nearest'})
 }
 function cancel(){if(active()){draft.slots=draft.saved.slice();redraw()}}
 function save(){
  if(!active())return
  const note=active().querySelector('.note33'),v=mentor.read(),cards=city29.cards(campaign.state().list)
  if(!draft.slots.every(n=>available(n,cards))){note.textContent='Предмет ещё не открыт.';return}
  v.office33=draft.slots.slice()
  if(!mentor.write(v)){note.textContent='Не удалось сохранить. Примерка остаётся на экране.';return}
  draft.saved=v.office33.slice()
  redraw()
  active().querySelector('.note33').textContent='Кабинет сохранён.'
 }
 return {view,normalize,prize,pick,cancel,save}
})()
