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
 function scene(slots,cards,hero,companion){
  const blocks=[80,123,98,60,158,115,78,125,94].map((h,i)=>`<g transform="translate(${i*35} ${207-h})"><rect width="34" height="${h}" fill="${i%2?'#253652':'#1f2941'}"/>${Array.from({length:Math.floor(h/14)},(_,j)=>`<path d="M5 ${j*13+6}h23" stroke="${(j+i)%3?'#64829c':'#f4b599'}" stroke-width="4" stroke-dasharray="4 5"/>`).join('')}</g>`).join('')
  const place=(zone,x,y,s)=>slots[zone]===-1?'':`<g transform="translate(${x} ${y}) scale(${s})">${art[slots[zone]]}</g>`
  return `<div class="room33"><svg viewBox="0 0 760 340" role="img" aria-label="Кабинет с видом на город. ${slots.map((n,j)=>zones[j]+' — '+(decor[n]?.[1]||'без декора')).join('. ')}">
   <defs>
    <linearGradient id="sky33" x2="0" y2="1"><stop stop-color="#293b6a"/><stop offset=".64" stop-color="#b77e99"/><stop offset="1" stop-color="#ffbe81"/></linearGradient>
    <linearGradient id="wall33"><stop stop-color="#193646"/><stop offset="1" stop-color="#112130"/></linearGradient>
    <radialGradient id="light33"><stop stop-color="#ffbc66" stop-opacity=".6"/><stop offset="1" stop-color="#ffbd72" stop-opacity="0"/></radialGradient>
   </defs>
   <rect width="760" height="340" fill="url(#wall33)"/>
   <rect x="215" y="18" width="330" height="222" rx="3" fill="#0b1828"/>
   <g transform="translate(223 25)"><rect width="315" height="207" fill="url(#sky33)"/><circle cx="254" cy="74" r="26" fill="#ffe5b8"/>${blocks}
    <path d="M105 0V207M210 0V207M0 39H315" stroke="#101c2c" stroke-width="7"/></g>
   <path d="M207 237H553M22 111H193M566 113H737M566 179H737" stroke="#b8835c" stroke-width="8"/>
   <path d="M22 118H193M566 120H737M566 186H737" stroke="#081928" stroke-width="6"/>
   ${place(1,56,28,1.3)}${place(2,643,44,1.08)}
   ${cards.map((c,i)=>`<rect x="${572+i*20}" y="148" width="16" height="27" rx="2" fill="${c.gold?'#ffcd73':c.unlocked?'#57d6bd':'#355069'}"/>${c.unlocked?`<text x="${580+i*20}" y="166" fill="#102535" text-anchor="middle" font-size="13">${i+1}</text>`:''}`).join('')}
   <path d="M0 298H760V340H0Z" fill="#0b1828"/><path d="M45 251H714L760 297H0Z" fill="#b57f59"/><path d="M0 297H760" stroke="#714b3e" stroke-width="12"/>
   <ellipse cx="130" cy="228" rx="140" ry="120" fill="url(#light33)"/>
   <path d="M50 265H110M76 265L50 170L120 136" fill="none" stroke="#122535" stroke-width="9"/>
   <path d="M91 166L115 132L144 137L157 174Z" fill="#da9862"/><path d="M91 166L157 174" stroke="#ffe8b1" stroke-width="6"/>
   <g transform="translate(279 131) scale(2.25)">${monitor}</g>
   <path d="M302 271H430L442 287H289Z" fill="#283749" stroke="#96a9b5" stroke-width="2"/><path d="M303 276H429M298 282H435" stroke="#93afbc" stroke-dasharray="5 3" stroke-width="3"/>
   ${slots[0]===3?place(0,465,186,1.26):place(0,473,213,.95)}
   </svg><div class="worker33">${hero}</div>${companion}</div>`
 }
 let draft=null
 function view(districts,companions,hero,asset,preview=false){
  const st=totals(),v=mentor.read(),cards=city29.cards(campaign.state().list)
  const saved=v.office33.map((n,j)=>available(n,cards)?n:-1)
  if(!preview)draft={who:user,slots:saved.slice(),saved,zone:0,districts,companions,hero,asset}
  const {slots,zone}=draft
  const i=v.world.companion,c=companions[i],pic=c&&asset('companion-'+i)
  const partner=c&&st.quiz>=c[3]?`<div class="partner33">${pic?'<img alt="" src="'+pic+'">':'<b class="initial33" aria-hidden="true" style="--ink33:'+c[4]+'">'+guide.escape(c[0][0])+'</b>'}<span>${guide.escape(c[0])}</span></div>`:''
  const owned=cards.filter(x=>x.gold).length
  const featured=[0,1,2].map(n=>8+(n+owned*3)%8)
  const choice=n=>{
   const item=decor[n],ok=available(n,cards)
   const source=n<8?(ok?'За район · ':'Заверши район · ')+districts[n][0]:catalog[(n-8)%4][Math.floor((n-8)/4)]+(ok?' · куплено':' · '+prices[n-8]+' монет')
   return `<div class="option33"><button type="button" data-item="${n}" aria-pressed="${slots[item[0]]===n}" onclick="office33.pick(${item[0]},${n})"><svg aria-hidden="true" viewBox="0 0 80 60">${art[n]}</svg><span><b>${item[1]}</b><small>${source}</small></span></button>${n>=8&&!ok?`<button class="buy33" onclick="visitShop(${n-8})">В лавку →</button>`:''}</div>`
  }
  const dirty=slots.some((n,k)=>n!==saved[k]),locked=slots.some(n=>!available(n,cards))
  return `<section class="office33" aria-label="Личный кабинет">
   <div class="head33"><h2>Мой кабинет</h2><small>Районы · ${owned}/8</small></div>
   ${scene(slots,cards,hero(),partner)}
   <div class="rack33"><span>Карточки · ${cards.filter(x=>x.unlocked).length}/8</span><span>Золотые · ${owned}</span></div>
   <details ${preview?'open':''}><summary>Оформить кабинет</summary>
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
