// Learning World 2.0 -- presentation and personal cosmetic layer.
// Core quest IDs, validators, URLs and existing progress live in the original modules.
const world=(()=>{
 const districts=[
 ['Складской терминал','Сбор остатков','12%','75%','25%','79%'],
 ['Центр подготовки','Очистка данных','12%','30%','25%','60%'],
 ['Логистический узел','Сверка баз','38%','17%','25%','41%'],
 ['Деловой квартал','Анализ запасов','64%','17%','25%','22%'],
 ['Центр автоматизации','Обновление отчётов','88%','30%','75%','22%'],
 ['Лаборатория моделей','Power Pivot / DAX','88%','75%','75%','41%'],
 ['Дата-центр','SQL','64%','84%','75%','60%'],
 ['Штаб проекта','Итоговый проект','38%','84%','75%','79%']]
 const companions=[
 ['Широ','No Game No Life','Редкая',1,'#b4b8ff'],
 ['Юи Хирасава','K-On!','Редкая',3,'#f3c38a'],
 ['C.C.','Code Geass','Эпическая',5,'#8bd29a'],
 ['Рин Сима','Yuru Camp','Эпическая',8,'#a5bfda'],
 ['Хитори Гото','Bocchi the Rock!','Легендарная',12,'#f2a4bb']]
 // The original four slot indexes and unlock thresholds are stable for old saves.
 // The preset collection follows the verified Lookbook, not invented outfit items.
 const wardrobe=[
 ['Верх',[['Синяя ветровка + розовое зип-худи',0,'#4277a2'],['Бежевое худи',2,'#bca98d'],['Белая рубашка + серый кардиган',6,'#a9b5b6']]],
 ['Низ',[['Серые джоггеры',0,'#727f8a'],['Голубые джинсы',3,'#77a4b9'],['Чёрные брюки',7,'#262933']]],
 ['Обувь',[['Светлые кроссовки',0,'#dfe5e5'],['Серые Puma',4,'#8e9ba1'],['Чёрно-белые кеды',8,'#c7c7c5']]],
 ['Аксессуары',[['Без аксессуаров',0,'#264c48'],['Прозрачная оправа',5,'#c5e1e2'],['Серая кепка',10,'#7c8790']]]]
 const presets=[
  {name:'Blue & Rose',caption:'Стартовый образ · реальный комплект',gate:0,top:'Синяя ветровка + розовое зип-худи',bottom:'Серые джоггеры',shoes:'Светлые кроссовки',accessories:'Прозрачная оправа + серая кепка',colors:['#4779a8','#77838a','#e3e7e5','#cde4e4'],inner:'#c79ca6',glasses:true,cap:true},
  {name:'Soft street',caption:'01 · Lookbook',gate:1,top:'Бежевое худи',bottom:'Голубые джинсы',shoes:'Светлые кроссовки',accessories:'Без аксессуаров',colors:['#c1ac89','#83a9bf','#e3e7e5','#9eb3b7']},
  {name:'Grey layers',caption:'05 · Lookbook',gate:3,top:'Белая рубашка + серый кардиган',bottom:'Чёрные брюки',shoes:'Серые Puma',accessories:'Без аксессуаров',colors:['#8e969c','#272d34','#98a1a7','#bac9cd'],inner:'#e2e8e9'},
  {name:'Monochrome',caption:'06 · Lookbook',gate:5,top:'Белая рубашка + открытая чёрная рубашка',bottom:'Чёрные брюки',shoes:'Чёрно-белые кеды',accessories:'Без аксессуаров',colors:['#31343b','#252a31','#c5c6c4','#9eb3b7'],inner:'#e2e8e9'},
  {name:'Purple revenge',caption:'09 · Lookbook',gate:8,top:'Белое зип-худи + фиолетовый джерси',bottom:'Чёрные брюки',shoes:'Чёрно-белые кеды',accessories:'Без аксессуаров',colors:['#78609b','#262a34','#c7c8c8','#9eb3b7'],inner:'#e2e8e9'},
  {name:'Pink zip',caption:'23 · Lookbook',gate:10,top:'Розовое зип-худи',bottom:'Серые джоггеры',shoes:'Светлые кроссовки',accessories:'Без аксессуаров',colors:['#cc9eae','#77838a','#e3e7e5','#9eb3b7']}]
 const defaults=()=>({outfit:[0,0,0,0],companion:-1,preset:0,pin29:-1})
 function normalize(v){
  if(v===undefined)return defaults()
  if(!v||!Array.isArray(v.outfit)||v.outfit.length!==4||!v.outfit.every((x,i)=>Number.isInteger(x)&&x>=0&&x<wardrobe[i][1].length)||!Number.isInteger(v.companion)||v.companion< -1||v.companion>=companions.length)throw Error('world')
  // An old non-default outfit remains a manual selection; preserve indexes and the companion.
  const preset=v.preset===undefined?(v.outfit.some(Boolean)?-1:0):v.preset
  if(!Number.isInteger(preset)||preset< -1||preset>=presets.length)throw Error('world preset')
  const pin29=v.pin29===undefined?-1:v.pin29
  if(!Number.isInteger(pin29)||pin29< -1||pin29>=districts.length)throw Error('district pin')
  return {outfit:[...v.outfit],companion:v.companion,preset,pin29}
 }
 const activePreset=(v,wins)=>v.preset<0?-1:presets[v.preset]?.gate<=wins?v.preset:0
 const owned=(a,next)=>a===next||a.done||a.started
 const esc=s=>guide.escape(s)
 const badge=(s)=>'<span class="world-tag">'+esc(s)+'</span>'
 const assetKey=(kind)=>'learning-world-art:'+kind+':'+(user||'guest')
 const asset=kind=>{try{const s=localStorage.getItem(assetKey(kind));return /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s||'')?s:null}catch{return null}}
 function hero(size='small'){
  const st=totals(),v=mentor.read().world,choice=activePreset(v,st.wins),p=presets[choice]
  // Keep the original generic upload for the starter/manual outfit only; other
  // presets never pretend a generic image depicts their different clothes.
  const img=(p&&asset('outfit-'+choice))||((choice===0||choice===-1)?asset('hero'):null)
  if(img)return '<img class="world-hero-art '+size+'" data-outfit="'+choice+'" src="'+img+'" alt="Твой герой'+(p?' · '+esc(p.name):'')+'">'
  const o=v.outfit.map((n,i)=>wardrobe[i][1][n][1]<=st.wins?n:0),c=p?p.colors:o.map((n,i)=>wardrobe[i][1][n][2])
  const glasses=p?p.glasses:o[3]===1,cap=p?p.cap:o[3]===2
  return '<svg class="world-hero-art '+size+'" data-outfit="'+choice+'" viewBox="0 0 64 92" role="img" aria-label="Схематичный герой'+(p?' · '+esc(p.name):'')+'"><ellipse cx="32" cy="85" rx="23" ry="5" fill="#061018" opacity=".65"/><path fill="'+c[1]+'" d="M22 56h20l-1 25H33l-1-16-1 16h-9z"/><path fill="'+c[2]+'" d="M21 79h10v6H17v-3zm12 0h9l5 3v3H33z"/><path fill="'+c[0]+'" stroke="#bce9dd" stroke-width="1" d="M14 37 25 31h14l11 6 4 22-7 2-4-17v15H21V44l-4 17-7-2z"/>'+(p?.inner?'<path fill="'+p.inner+'" d="m25 33 7 6 7-6-4 22h-6z"/>':'')+'<path fill="#d9b7a0" d="M25 29h14v8H25z"/><rect x="17" y="12" width="30" height="23" rx="11" fill="#e1c0ae"/><path fill="#705449" d="M16 20q-1-16 16-16 16 0 17 15l-6-4-6 2-7-5-7 5z"/>'+(cap?'<path fill="#7c8790" stroke="#bbc7cb" stroke-width=".8" d="M16 16q0-12 16-12 12 0 16 12h7v3H16z"/>':'')+'<path d="M24 24h3m10 0h3" stroke="#394250" stroke-width="2" stroke-linecap="round"/><path d="M29 30q3 2 6 0" fill="none" stroke="#976c64" stroke-width="1.5"/>'+(glasses?'<path d="M20 22h10m4 0h10m-14 0h4" stroke="'+c[3]+'" stroke-width="2" stroke-linecap="round"/>':'')+'</svg>'
 }
 function districtState(list,next,k){
  const batch=list.filter(a=>a.ch===k),done=batch.filter(a=>a.done).length
  return {batch,done,open:batch.some(a=>owned(a,next)),complete:done===batch.length,current:next?.ch===k}
 }
 let selected=0
 function cityArt(){return worldCity.background()}
 function districtPanel(list,next,k){
  const d=districtState(list,next,k),name=districts[k][0],current=next?.ch===k?next:d.batch.find(a=>!a.done&&owned(a,next))||d.batch.find(a=>owned(a,next))
  return '<div class="world-district-status">'+badge(d.complete?'РАЙОН ОСВОЕН':d.open?'ДОСТУПНО':'ЗАКРЫТО')+'<h2>'+esc(name)+'</h2><p>'+esc(districts[k][1])+' · '+d.done+' из '+d.batch.length+' квестов</p></div>'+
   (current?'<div class="world-current"><small>'+esc(current===next?'ТЕКУЩЕЕ ЗАДАНИЕ':'ЗАДАНИЕ РАЙОНА')+'</small><h3>'+esc(city31.name(current)||current.title)+'</h3><p>'+esc(current.desc)+'</p><div class="world-tags">'+badge(current.stage)+'</div><a class="btn" href="'+current.path+'">'+(current.done?'Повторить':'Открыть на карте')+' →</a>'+'</div>':'<p class="world-locked-note">Откроется после предыдущих квестов. Пока можно посмотреть район.</p>')+
   city29.hint(city29.cards(list)[k])+
   '<h3 class="world-list-title">Квесты района</h3><div class="world-quests">'+d.batch.map(a=>{
    const yes=owned(a,next),tag=yes?'a':'div',state=a.done?'Пройдено':a===next?'Текущее задание':a.started?'В работе':'Позже'
    return '<'+tag+' class="world-quest '+(a===next?'current':a.done?'done':'')+'"'+(yes?' href="'+a.path+'"':' aria-disabled="true"')+(a===next?' aria-current="step"':'')+'><span class="world-quest-num">'+(a.done?'✓':String(a.i+1).padStart(2,'0'))+'</span><span><b>'+esc(a.title)+'</b><small>'+esc(state)+'</small></span></'+tag+'>'
   }).join('')+'</div>'+(d.complete?'<button class="btn" onclick="expedition.duel('+k+')">Испытание главы →</button>':'')
 }
 function home(){
  const {list,next,count}=campaign.state()
  selected=next?.ch??7
  const avatar=districts[selected],cards=city29.cards(list)
  return '<section class="world-dashboard">'+product.today()+'<div class="world-page-head world-map-heading"><div><p class="world-eyebrow">LEARNING WORLD / ПУТЬ АНАЛИТИКА</p><h2>Карта маршрута</h2><p>От первых отчётов до самостоятельного аналитика.</p></div><div class="world-overall"><span>Основная программа <b>'+count+' / '+list.length+'</b></span><progress max="'+list.length+'" value="'+count+'"></progress><small>Продвинутые задачи '+advanced.count()+' из 44</small></div></div><div class="world-route-grid"><section class="world-map-card" aria-label="Карта технологического города"><div class="world-map"><p class="world-map-caption">'+city29.caption(list,mentor.read().world.pin29)+'</p>'+cityArt()+districts.map((d,k)=>{
    const s=districtState(list,next,k),card=cards[k]
    return '<button class="world-district '+(s.complete?'is-done':s.open?'is-open':'is-locked')+(card.gold?' gold29':card.unlocked?' lit29':'')+'" data-district="'+k+'" style="--dx:'+d[2]+';--dy:'+d[3]+';--mx:'+d[4]+';--my:'+d[5]+'" aria-pressed="'+(k===selected)+'" aria-label="'+esc(d[0])+', '+s.done+' из '+s.batch.length+', '+(s.open?'доступно':'закрыто')+', '+city29.level(card)+'" onclick="world.selectDistrict('+k+')">'+worldCity.district(k)+(card.unlocked?city29.badge(card):'')+'<span class="world-district-label"><span class="world-node-no">'+String(k+1).padStart(2,'0')+'</span><span class="world-district-name"><strong>'+esc(d[0])+'</strong><small>'+esc(d[1])+'</small></span><span class="world-node-progress"><i style="width:'+(s.done/s.batch.length*100)+'%"></i></span></span></button>'
  }).join('')+'<div class="world-location" id="world-location" style="--dx:'+avatar[2]+';--dy:'+avatar[3]+';--mx:'+avatar[4]+';--my:'+avatar[5]+'">'+hero()+'<span>Ты здесь</span></div></div>'+city31.terminal(list)+'<div class="world-map-legend"><span><i></i>Доступно</span><span><i></i>Закрыто</span><span><i></i>Пройдено</span><button onclick="campaign.inbox()">Журнал квестов →</button></div></section><aside class="world-district-panel" id="districtPanel" aria-live="polite">'+districtPanel(list,next,selected)+'</aside></div><section class="world-secondary"><details class="paper"><summary>Продвинутые задания · '+advanced.count()+' / 44</summary>'+advanced.routePanel()+'</details><details class="paper"><summary>Испытания и дополнительные активности</summary>'+expedition.panel()+mentor.strip()+'<div class="actions"><a class="btn" href="#hero/0">Герой</a><a class="btn" href="#shop/0">Лавка</a><a class="btn" href="#arena/0">Арена</a></div></details></section></section>'
 }
 function selectDistrict(k){
  if(!Number.isInteger(k)||!districts[k])return
  const {list,next}=campaign.state(),d=districtState(list,next,k)
  selected=k
  document.querySelectorAll('.world-district').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.district===k)))
  const panel=document.getElementById('districtPanel');if(panel)panel.innerHTML=districtPanel(list,next,k)
 }
 function practice(){
  const {v,level,due}=mentor.plan(),r=product.recommendation()
  const count=Number(!!reconcile25.due(v.reconcile25))+due.length+v.advanced.filter((a,i)=>a[0]&&(v.recall[i][1]||a[4]+1)<=mentor.today()).length
  const icons={sheet:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 9v12M15 9v12"/>',file:'<path d="M6 3h7l5 5v13H6zM13 3v6h5M9 12h6M9 16h6"/>',case:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"/>',compare:'<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',flask:'<path d="M10 3v7L4 20h16l-6-10V3M8 3h8M7 15h10"/>',book:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M7 5V2h10v3M8 10h8M8 15h6"/>'}
  const icon=k=>'<svg class="practice35b-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
  // The actual recommendation and optional-task handoff come from the same
  // product layer as Today. Never create completion or change access here.
  const optional=r.optional?' onclick="product.openOptional(event,\''+r.optional+'\',\''+r.path+'\')"':''
  const head=(title,desc,meta)=>'<div class="practice35b-section-head"><div><h2>'+title+'</h2><p>'+desc+'</p></div><small>'+meta+'</small></div>'
  const tile=(key,title,desc,meta,label,path)=>'<section class="world-card practice35b-training"><div class="practice35b-training-meta"><span class="practice35b-symbol">'+icon(key)+'</span><span class="practice35b-pill">'+meta+'</span></div><h3>'+title+'</h3><p>'+desc+'</p><a class="btn" href="'+path+'">'+label+' →</a></section>'
  const case23=lab23UI.data()
  const minutes23=case23?.steps.map(s=>s.minutes)||[]
  const duration23=minutes23.length?(Math.min(...minutes23)===Math.max(...minutes23)?Math.min(...minutes23):Math.min(...minutes23)+'–'+Math.max(...minutes23))+' мин / спринт':null
  const lab23Entry=lab23UI.entry().replace('class="btn primary"','class="btn"').replace('5 коротких спринтов ·','5 коротких спринтов · '+(duration23?duration23+' · ':''))
  const folderEntry=folder26.entry().replace('ПОСЛЕ УРОКА 70','РЕКОМЕНДУЕМ ПОСЛЕ УРОКА 70')
  const modelEntry=model27.entry().replace('ПОСЛЕ УРОКА 90','РЕКОМЕНДУЕМ ПОСЛЕ УРОКА 90').replace('Один отчёт в Excel и SQL ·','Один отчёт в Excel и SQL · 2 занятия по 20–25 мин ·')
  // Reuse every laboratory entry's live title, status, next step and link;
  // earlier course milestones are learning recommendations, not new gates.
  return '<div class="practice35b"><div class="world-page-head"><div><p class="world-eyebrow">УЧЕБНЫЙ ЦЕНТР</p><h1>Практика</h1><p>Один понятный следующий шаг. Остальное — по мере готовности.</p></div></div>'+
   '<div class="world-practice-grid"><section class="world-card current practice35b-continue"><div class="practice35b-continue-main"><p class="world-eyebrow">ПРОДОЛЖИТЬ ИЗУЧЕНИЕ</p><h2>'+esc(r.title)+'</h2><p class="practice35b-meta">'+esc([r.stage,r.skill,r.time].filter(Boolean).join(' · '))+'</p>'+(r.reason?'<p class="practice35b-reason">'+esc(r.reason)+'</p>':'')+'<div class="practice35b-actions"><a class="btn primary" href="'+r.path+'"'+optional+'>Продолжить →</a>'+(r.timer?'<button class="btn" type="button" onclick="journal.openPath(\''+r.path+'\')">С таймером</button>':'')+'</div></div><div class="practice35b-graphic" aria-hidden="true"><div class="practice35b-ring"></div><div class="practice35b-book">'+icon('sheet')+'</div></div></section>'+
   '<section class="world-card practice35b-repeat"><p class="world-eyebrow">ЗАКРЕПИТЬ ИЗУЧЕННОЕ</p><div class="practice35b-repeat-stat"><strong>'+count+'</strong><div><h3>к повторению</h3><p>Короткие задачи · 3–5 мин</p></div></div><a class="btn" href="#trainer/repeat">К повторению →</a></section></div>'+
   head('Тренировки','Выбери формат, который подходит сегодня.','3 формата')+'<div class="world-practice-modes">'+
   tile('file','Новые данные','Создай книгу с новыми данными. Рекомендуемый уровень '+(level+1)+'.','20–25 мин','Начать тренировку','#trainer/run')+
   tile('case','Рабочее поручение','Выполни задачу руководителя и проверь свой результат.','25 мин','Открыть поручение','#trainer/office')+
   '<section class="world-card practice35b-training practice35b-reconcile"><div class="practice35b-training-meta"><span class="practice35b-symbol">'+icon('compare')+'</span><span class="practice35b-pill is-open">Доступно</span></div><h3>Сверка ERP и Омеги</h3><p>Самостоятельно сопоставь две базы, ПДМ и назначения.</p>'+reconcile25.entry(v.reconcile25)+'</section></div>'+
   head('Проекты и лаборатории','Длинные задачи разбиты на короткие спринты.','4 кейса')+'<div class="practice35b-labs">'+
   lab23Entry+'<section class="world-card practice35b-final-entry"><div><p class="world-eyebrow">ВЫПУСКНОЙ ПРОЕКТ</p><h2>Выпускной проект</h2><p>Пять складов · два дня · пять заданий · '+v.finalStep+' из 5</p></div><a class="btn" href="#trainer/final">'+(v.finalStep===5?'К результатам':v.finalStep?'Продолжить':'Подробнее')+' →</a></section>'+folderEntry+modelEntry+'</div>'+
   '<details class="paper world-secondary"><summary>Другие возможности практики</summary><p><a href="#trainer/skills">Карта навыков →</a></p>'+extension.panel()+mentor.room()+'</details></div>'
 }
 function outfitCard(p,i,st,choice){
  const art=asset('outfit-'+i),open=st.wins>=p.gate,selected=choice===i
  const lines=[['Верх',p.top],['Низ',p.bottom],['Обувь',p.shoes],['Аксессуары',p.accessories]]
  return '<article class="world-preset '+(selected?'selected':'')+(!open?' locked':'')+'"><div class="world-preset-preview">'+(art?'<img src="'+art+'" alt="Личный арт · '+esc(p.name)+'">':'<div class="world-preset-swatches" aria-label="Цветовая схема">'+p.colors.slice(0,3).map(color=>'<i style="background:'+color+'"></i>').join('')+'<span>Арт пока не добавлен</span></div>')+'</div><div class="world-preset-title"><h3>'+esc(p.name)+'</h3><span>'+esc(p.caption)+'</span></div><dl class="world-preset-parts">'+lines.map(([k,t])=>'<dt>'+esc(k)+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl><button class="btn world-select-preset" aria-pressed="'+selected+'" '+(!open?'disabled':'onclick="world.wearPreset('+i+')"')+'>'+(selected?'✓ Надет':open?'Надеть комплект':'Закрыто · '+st.wins+' / '+p.gate+' таблиц')+'</button><label class="world-upload">Загрузить личный арт<input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Загрузить арт '+esc(p.name)+'" onchange="world.loadArt(this,&quot;outfit-'+i+'&quot;)"></label><button class="world-remove-preset-art" '+(art?'onclick="world.removeArt(&quot;outfit-'+i+'&quot;)"':'disabled')+'>Удалить арт комплекта</button></article>'
 }
 function manualWardrobe(st,v,choice){
  return '<details class="world-manual-wardrobe" '+(choice===-1?'open':'')+'><summary>Ручная сборка · предыдущие слоты</summary><p>Старые настройки сохранены. Можно вернуться к ручному подбору; изображение комплекта не изменяется автоматически.</p><button class="btn" aria-pressed="'+(choice===-1)+'" onclick="world.useManual()">'+(choice===-1?'✓ Ручная сборка выбрана':'Использовать ручную сборку')+'</button>'+wardrobe.map(([name,options],i)=>'<div class="world-slot"><h3>'+name+'</h3><div class="world-outfits">'+options.map(([label,gate,color],j)=>'<button class="world-outfit" aria-pressed="'+(choice===-1&&v.outfit[i]===j&&st.wins>=gate)+'" '+(st.wins<gate?'disabled':'onclick="world.wear('+i+','+j+')"')+'><i style="background:'+color+'"></i><b>'+label+'</b><small>'+(st.wins<gate?'Таблиц '+gate:choice===-1&&v.outfit[i]===j?'Выбрано':'Доступно')+'</small></button>').join('')+'</div></div>').join('')+'</details>'
 }
 // The cabinet header/panels are presentation only: all actions retain their
 // original profile handlers, unlock thresholds, and storage keys.
 function officeJump(id){
  const target=document.getElementById(id)||document.querySelector(id)
  if(!target)return
  if(target.tagName==='DETAILS')target.open=true
  const focus=target.matches('details')?target.querySelector('summary'):target
  if(focus){
   if(!focus.matches('button,a,input,select,summary,[tabindex]'))focus.tabIndex=-1
   focus.focus({preventScroll:true})
  }
  target.scrollIntoView({block:'start'})
 }
 const cabinetIcon=(kind)=>{
  const d={shirt:'M9 3 6 4 2 8l4 4 2-2v11h8V10l2 2 4-4-4-4-3-1a3 3 0 0 1-6 0Z',people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M14 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M9 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',cards:'m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',shop:'M4 8h16l1 13H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2',pen:'m14 5 5 5M3 21l5-1 13-13a2 2 0 0 0-4-4L4 16l-1 5Z',heart:'M20 5a5 5 0 0 0-7 0l-1 1-1-1a5 5 0 0 0-7 7l8 8 8-8a5 5 0 0 0 0-7Z'}[kind]
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 }
 function cabinetPartner(v,st){
  const i=v.companion,c=companions[i],t=mentor.read().team32
  if(!c||st.quiz<c[3])return '<section class="cabinet35-side-card cabinet35-empty-partner"><div class="cabinet35-side-icon" aria-hidden="true">'+cabinetIcon('heart')+'</div><div><p class="world-eyebrow">СПУТНИЦА</p><h3>Пока не выбрана</h3><p>Открывай спутниц за повторения.</p><button class="cabinet35-link jump32" type="button" onclick="team32.jump()">Личные поручения →</button>'+team32.pin(t)+'</div></section>'
  const pic=asset('companion-'+i)
  return '<section class="cabinet35-side-card partner33"><div class="partner33-portrait">'+(pic?'<img alt="'+esc(c[0])+'" src="'+pic+'">':'<b class="initial33" aria-hidden="true" style="--ink33:'+c[4]+'">'+esc(c[0][0])+'</b>')+'</div><div><p class="world-eyebrow">СПУТНИЦА</p><h3>'+esc(c[0])+'</h3><p>'+esc(c[2])+' · '+t.done[i]+'/3 поручений</p><button class="cabinet35-link jump32" type="button" onclick="team32.jump()">Личные поручения →</button>'+team32.pin(t)+'</div></section>'
 }
 function cabinetHeroCard(choice,p){
  return '<section class="cabinet35-side-card cabinet35-hero-card" '+(office33.currentPose(choice,asset)==='neutral'?'':'hidden')+'><div class="cabinet35-hero-portrait">'+hero('large')+'</div><div><p class="world-eyebrow">ТВОЙ ГЕРОЙ</p><h3>'+esc(p?p.name:'Ручная сборка')+'</h3><p>Текущий комплект</p><button class="cabinet35-link" type="button" onclick="world.officeJump(&quot;cabinet35Wardrobe&quot;)">Гардероб →</button></div></section>'
 }
 function collection(){
  const st=totals(),v=mentor.read().world,choice=activePreset(v,st.wins),p=presets[choice]
  const ownedCount=companions.filter(a=>st.quiz>=a[3]).length
  const presetCount=presets.filter(x=>st.wins>=x.gate).length
  const art=(p&&asset('outfit-'+choice))||((choice===0||choice===-1)?asset('hero'):null)
  const cards=city29.cards(campaign.state().list),opened=cards.filter(x=>x.unlocked).length,gold=cards.filter(x=>x.gold).length
  const button=(label,id,icon)=>'<button type="button" class="btn cabinet35-entry" onclick="world.officeJump(&quot;'+id+'&quot;)"><span aria-hidden="true">'+cabinetIcon(icon)+'</span>'+label+'</button>'
  return '<section class="world-character" id="worldCharacter"><div class="world-page-head"><div><p class="world-eyebrow">ЛИЧНЫЙ МИР</p><h1>Мой кабинет</h1><p>Твоё пространство растёт вместе с навыками.</p></div><span class="world-tag">Уровень '+(st.level+1)+' · '+st.xp+' XP</span></div>'+privateArtSync.panel()+'<div class="world-cabinet-top">'+office33.view(districts,companions,hero,asset,choice)+'<aside class="world-cabinet-side">'+career34.view()+cabinetHeroCard(choice,p)+cabinetPartner(v,st)+'<section class="cabinet35-side-card cabinet35-collection-nav"><h2>Коллекция и оформление</h2><p>Образы, карточки и вещи в одном месте.</p><div>'+button('Гардероб','cabinet35Wardrobe','shirt')+button('Спутницы','teamHead32','people')+button('Карточки','album29','cards')+'<a class="btn cabinet35-entry" href="#shop/0"><span aria-hidden="true">'+cabinetIcon('shop')+'</span>Магазин</a></div></section></aside></div><div class="cabinet35-rewards"><div class="cabinet35-rewards-head"><div><h2>Твои достижения</h2><p>Вещи и награды открываются за реальные результаты.</p></div><button type="button" class="cabinet35-link" onclick="world.officeJump(&quot;.world-legacy&quot;)">Все достижения →</button></div><div class="cabinet35-reward-grid"><button type="button" onclick="world.officeJump(&quot;cabinet35Wardrobe&quot;)"><span aria-hidden="true">'+cabinetIcon('shirt')+'</span><div><b>'+esc(p?p.name:'Ручная сборка')+'</b><small>Текущий комплект</small></div></button><button type="button" onclick="world.officeJump(&quot;album29&quot;)"><span aria-hidden="true">'+cabinetIcon('cards')+'</span><div><b>Карточки районов · '+opened+'/8</b><small>Золотых · '+gold+'</small></div></button><button type="button" onclick="world.officeJump(&quot;.office33 details&quot;)"><span aria-hidden="true">'+cabinetIcon('pen')+'</span><div><b>Оформление кабинета</b><small>16 предметов</small></div></button></div></div>'+city29.album(districts)+'<div class="world-character-grid" id="cabinet35Wardrobe"><section class="world-card current"><div class="world-portrait">'+hero('large')+'</div><h2>Твой герой</h2><p class="world-hero-current">'+(p?esc(p.name):'Ручная сборка')+' · '+(art?'Личный арт':'Схематичный предпросмотр')+'</p><p>Карта и профиль используют выбранный комплект. Ручные изображения остаются в текущем браузере. Подключённый личный набор доступен только в своём аккаунте; изображения не входят в JSON прогресса.</p><div class="world-art-pack"><h3>Личный набор изображений</h3><p>JSON v1 — 6 образов и 5 портретов спутниц. JSON v2 также поддерживает отдельный пакет сцен кабинета для Blue &amp; Rose. Заменяются только изображения из пакета; выбор, открытия и прогресс не меняются.</p><label class="world-upload world-pack-upload">Установить набор изображений<input id="worldArtPackInput" type="file" accept=".json,application/json" aria-label="Установить личный набор изображений" onchange="world.loadArtPack(this)"></label><small>Только в текущем браузере и аккаунте.</small></div><details class="world-legacy-art"><summary>Универсальный арт героя (старый вариант)</summary><p>Используется для стартового образа и ручной сборки, если нет отдельного арта комплекта.</p><label class="world-upload">Загрузить универсальный 2D-образ<input type="file" accept="image/png,image/jpeg,image/webp" onchange="world.loadArt(this,&quot;hero&quot;)"></label><button class="btn" onclick="world.removeArt(&quot;hero&quot;)">Сбросить изображение</button></details><div role="status" aria-live="polite" id="worldArtStatus">'+esc(artStatus)+'</div></section><section class="world-card"><h2>Гардероб · '+presetCount+' / '+presets.length+' открыто</h2><p>Реальные комплекты из твоего lookbook и стартовый образ. За проверенные таблицы открываются новые комплекты. Собственный рисованный арт можно загрузить отдельно для каждого.</p><div class="world-preset-grid">'+presets.map((x,i)=>outfitCard(x,i,st,choice)).join('')+'</div>'+manualWardrobe(st,v,choice)+'</section></div><section class="world-card world-collection"><div class="world-collection-head" id="teamHead32" tabindex="-1"><div><h2>Спутницы</h2><p>Коллекция · '+ownedCount+' из 5 открыто. Выбери спутницу для трёх коротких поручений.</p></div>'+badge('Награды за повторение')+'</div>'+team32.panel(companions,st.quiz)+'<div class="world-companions">'+companions.map(([name,source,rarity,gate,color],i)=>{
    const art=asset('companion-'+i),open=st.quiz>=gate
    return '<article class="world-companion '+(!open?'locked':'')+'"><div class="world-companion-art" style="--companion:'+color+'">'+(art?'<img src="'+art+'" alt="'+esc(name)+'">':'<span>'+esc(name[0])+'</span>')+'</div><small>'+esc(rarity)+'</small><h3>'+esc(name)+'</h3><p>'+esc(source)+'</p>'+ (open?'<small>Поручения · '+mentor.read().team32.done[i]+'/3</small>':'')+'<p class="world-unlock">'+(open?'Открыто':'Повторения: '+st.quiz+' / '+gate)+'</p><button class="btn" '+(open?'onclick="world.chooseCompanion('+i+')"':'disabled')+' aria-pressed="'+(v.companion===i&&open)+'">'+(v.companion===i&&open?'Выбрана':open?'Выбрать':'Закрыто')+'</button><label class="world-upload">Добавить арт<input type="file" accept="image/png,image/jpeg,image/webp" onchange="world.loadArt(this,\'companion-'+i+'\')"></label></article>'
   }).join('')+'</div></section></section>'
 }
 let artStatus=''
 function refreshCollection(){const box=document.getElementById('worldCharacter');if(box)box.outerHTML=collection();privateArtSync.updateUI();refreshHero();const loc=document.getElementById('world-location');if(loc){const old=loc.querySelector('.world-hero-art');if(old)old.outerHTML=hero()}}
 function wearPreset(i){const st=totals(),v=mentor.read();if(!Number.isInteger(i)||!presets[i]||presets[i].gate>st.wins)return;if(v.world.preset!==i){v.world.preset=i;if(mentor.write(v)){artStatus='';refreshCollection()}}}
 function useManual(){const v=mentor.read();if(v.world.preset!==-1){v.world.preset=-1;if(mentor.write(v)){artStatus='';refreshCollection()}}}
 function wear(i,j){const st=totals(),v=mentor.read();if(!wardrobe[i]?.[1][j]||wardrobe[i][1][j][1]>st.wins)return;v.world.outfit[i]=j;v.world.preset=-1;if(mentor.write(v)){artStatus='';refreshCollection()}}
 function chooseCompanion(i){const st=totals(),v=mentor.read();if(!companions[i]||companions[i][3]>st.quiz)return;v.world.companion=v.world.companion===i?-1:i;if(mentor.write(v)){refreshCollection();document.querySelector('.team32')?.focus()}}
 function validKind(kind){return kind==='hero'||/^companion-[0-4]$/.test(kind)||/^outfit-[0-5]$/.test(kind)}
 const removableKind=kind=>validKind(kind)||kind==='office-work-0'||kind==='office-think-0'
 function loadArt(input,kind){
  if(!validKind(kind))return
  const file=input.files?.[0],isPreset=kind.startsWith('outfit-')
  const limit=isPreset?8000000:1500000
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>limit){input.setCustomValidity('Выбери PNG, JPEG или WebP до '+(isPreset?'8':'1,5')+' МБ.');input.reportValidity();return}
  input.setCustomValidity('')
  const reader=new FileReader(),key=assetKey(kind)
  function fail(msg){if(key!==assetKey(kind))return;artStatus=msg;const status=document.getElementById('worldArtStatus');if(status)status.textContent=msg;input.setCustomValidity(msg);input.reportValidity()}
  function save(value){try{if(key!==assetKey(kind))return;if(!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value))throw Error('image');localStorage.setItem(key,value);artStatus='Изображение сохранено только в этом браузере.';refreshCollection()}catch{fail('Недостаточно места в браузере. Попробуй меньшее изображение.')}}
  reader.onerror=()=>fail('Не удалось прочитать изображение.')
  reader.onload=()=>{if(key!==assetKey(kind))return;const img=new Image()
   img.onerror=()=>fail('Файл не является читаемым изображением.')
   img.onload=()=>{
    if(key!==assetKey(kind))return
    if(!isPreset){save(reader.result);return}
    // Reduce new preset art to a bounded transparent WebP to fit multiple
    // local images without putting private bytes in learning-progress JSON.
    try{
     const scale=Math.min(1,768/img.naturalWidth,1152/img.naturalHeight),canvas=document.createElement('canvas')
     canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height)
     let data=canvas.toDataURL('image/webp',.86)
     if(data.length>550000)data=canvas.toDataURL('image/webp',.68)
     if(data.length>950000){fail('Изображение слишком сложное для хранилища. Попробуй уменьшить размер файла.');return}
     save(data)
    }catch{fail('Не удалось обработать изображение.')}
   }
   img.src=reader.result
  }
  reader.readAsDataURL(file)
 }
 let packLoading=false
 async function loadArtPack(input){
  if(packLoading)return
  const file=input.files?.[0]
  if(!file)return
  const scope=assetKey('hero')
  function status(msg){if(scope!==assetKey('hero'))return;artStatus=msg;for(const id of ['worldArtStatus','officeArtStatus']){const box=document.getElementById(id);if(box)box.textContent=msg}}
  packLoading=true;input.disabled=true;status('Проверяю набор изображений…')
  try{
   const assets=await worldArtPack.validate(file)
   if(scope!==assetKey('hero'))return
   worldArtPack.apply(assets,assetKey)
   const keys=Object.keys(assets),portraits=keys.filter(k=>/^outfit-[0-5]$|^companion-[0-4]$/.test(k)).length,scenes=keys.filter(k=>/^office-(work|think)-0$/.test(k)).length
   const msg='Готово: установлено '+(portraits?'6 образов и 5 портретов':'')+(portraits&&scenes?', ':'')+(scenes?scenes+' сцены кабинета':'')+'. Всё хранится только в этом браузере.'
   status(msg);refreshCollection();status(msg)
  }catch(e){status(e.message||'Не удалось установить набор.')}
  finally{packLoading=false;input.disabled=false;input.value=''}
 }
 function removeArt(kind){if(!removableKind(kind))return;try{localStorage.removeItem(assetKey(kind));artStatus='Локальное изображение удалено.';refreshCollection();if(kind.startsWith('office-')){const box=document.getElementById('officeArtStatus');if(box)box.textContent=artStatus}}catch{}}
 function navIndex(){
  const hash=location.hash
  if(/^#(?:excel\/)?(?:hero|shop|arena|duel)\//.test(hash))return 3
  if(/^#(?:excel\/)?progress\//.test(hash)||hash==='#trainer/skills')return 2
  if(/^#trainer\//.test(hash)||/^#recall\//.test(hash)||/^#(?:excel\/)?(?:practice|review|solo)\//.test(hash))return 1
  return 0
 }
 const syntax={
  'СУММЕСЛИМН':['СУММЕСЛИМН(диапазон_суммирования; диапазон1; условие1; диапазон2; условие2; …)','Складывает числовые значения, только если все критерии совпали.','Что складываем','Где проверяем первый критерий','Первый критерий','Где проверяем второй критерий','Второй критерий'],
  'СЧЁТЕСЛИМН':['СЧЁТЕСЛИМН(диапазон1; условие1; диапазон2; условие2; …)','Считает строки, подходящие под все условия.','Диапазон первого критерия','Первый критерий','Диапазон второго критерия','Второй критерий'],
  'СЧЁТЕСЛИ':['СЧЁТЕСЛИ(диапазон; условие)','Считает совпадения по одному условию.','Диапазон','Условие'],
  'ПОИСКПОЗ':['ПОИСКПОЗ(искомое; массив; тип_сопоставления)','Возвращает позицию значения в диапазоне, не само значение.','Искомое значение','Диапазон поиска','0 — точное совпадение'],
  'ИНДЕКС':['ИНДЕКС(массив; номер_строки; [номер_столбца])','Возвращает значение в указанной позиции.','Массив значения','Номер строки','Номер столбца'],
  'ЕСЛИОШИБКА':['ЕСЛИОШИБКА(значение; если_ошибка)','Заменяет ошибку предсказуемым запасным результатом.','Вычисление','Результат при ошибке'],
  'СЖПРОБЕЛЫ':['СЖПРОБЕЛЫ(текст)','Удаляет лишние обычные пробелы.','Текст для обработки'],
  'ПОДСТАВИТЬ':['ПОДСТАВИТЬ(текст; старый_текст; новый_текст; [номер])','Заменяет указанный фрагмент текста.','Исходный текст','Что заменить','Чем заменить','Номер вхождения'],
  'ПРОПИСН':['ПРОПИСН(текст)','Преобразует буквы в верхний регистр.','Исходный текст'],
  'ЗНАЧЕН':['ЗНАЧЕН(текст)','Преобразует число из текста в числовое значение.','Исходный текст'],
  'ЕСЛИ':['ЕСЛИ(условие; если_истина; если_ложь)','Выбирает значение на основании логической проверки.','Условие','При истине','При лжи'],
  'МАКС':['МАКС(число1; число2; …)','Возвращает наибольшее число из аргументов.','Число 1','Число 2'],
  'SUM':['SUM(столбец)','Суммирует числа в текущем контексте фильтра.','Столбец'],
  'DISTINCTCOUNT':['DISTINCTCOUNT(столбец)','Считает уникальные значения столбца.','Столбец'],
  'CALCULATE':['CALCULATE(выражение; фильтр1; …)','Вычисляет выражение в изменённом контексте фильтра.','Выражение','Фильтр'],
  'DIVIDE':['DIVIDE(числитель; знаменатель; [альтернатива])','Безопасно делит числитель на знаменатель.','Числитель','Знаменатель','При делении на ноль']
 }
 function argumentsOf(formula){
  const raw=formula.replace(/^=/,'').trim(),m=/^([A-ZА-ЯЁ.]+)\(/i.exec(raw)
  if(!m)return {raw,name:null,args:[]}
  const name=m[1].toUpperCase(),args=[];let depth=1,quoted=false,start=m[0].length
  for(let i=start;i<raw.length;i++){
   const c=raw[i];if(c==='"'){if(quoted&&raw[i+1]==='"'){i++;continue}quoted=!quoted;continue}
   if(quoted)continue
   if(c==='(')depth++
   if(c===')'){depth--;if(depth===0){args.push(raw.slice(start,i).trim());if(raw.slice(i+1).trim())return {raw,name:null,args:[]};return {raw,name,args}}}
   if(c===';'&&depth===1){args.push(raw.slice(start,i).trim());start=i+1}
  }
  return {raw,name:null,args:[]}
 }
 function formulaHint(formula,instruction,practice=""){
  const p=argumentsOf(formula),s=syntax[p.name],intro=s?s[1]:'Разбей вычисление на отдельные значения и операторы. Учитывай порядок действий и нужные ссылки.'
  const specific=p.name&&p.args.length?'<dl class="world-arguments">'+p.args.map((a,i)=>'<dt>'+esc(s?.[i+2]||'Аргумент '+(i+1))+'</dt><dd><code>'+esc(a)+'</code></dd>').join('')+'</dl>':''
  const refs=formula.includes('$')?'<p><b>Ссылки:</b> $A$2 фиксирует столбец и строку; A2 изменится при копировании. $A2 фиксирует только столбец, A$2 — только строку.</p>':''
  return '<div class="world-hints"><details class="world-level" open><summary><span>1</span> Объяснение и синтаксис</summary><p>'+esc(intro)+'</p>'+(s?'<code>'+esc(s[0])+'</code>':'')+refs+'</details>'+practice+'<details class="world-level"><summary><span>2</span> Как подставить аргументы</summary><p>'+esc(instruction)+'</p>'+specific+'</details><details class="world-level formula"><summary><span>3</span> Готовое решение</summary><code>'+esc(formula)+'</code><button class="copy" onclick="copyFormula(this)">Скопировать формулу</button></details></div>'
 }
 function lessonHints(name,instruction,formula,j){
  if(formula)return '<p class="world-goal">Попробуй выполнить шаг: '+esc(name)+'. Если нужно, используй помощь по уровням.</p>'+formulaHint(formula,instruction,excel&&id===0?formula25.render(j):"")
  const route=guide.route(id+(excel?6:0),j)
  return '<p class="world-goal">'+esc(name)+'. Сначала попробуй самостоятельно.</p><div class="world-hints"><details class="world-level" open><summary><span>1</span> Объяснение</summary><p>'+esc(guide.explain(id+(excel?6:0),j)||name)+'</p></details><details class="world-level"><summary><span>2</span> Ориентир в интерфейсе</summary><p>'+esc(route)+'</p></details><details class="world-level"><summary><span>3</span> Пошаговое решение</summary><p>'+esc(instruction)+'</p></details></div>'
 }
 function sqlHints(template,explanation,solution){
  return '<div class="world-hints"><details class="world-level"><summary><span>1</span> Объяснение</summary><p>Определи поля результата и нужный порядок: FROM — источник; WHERE — фильтр строк; GROUP BY — группы; HAVING — фильтр групп. JOIN связывает таблицы по ключам. Применяй только необходимые части.</p></details><details class="world-level"><summary><span>2</span> Как заполнить шаблон</summary><p>'+esc(explanation)+'</p></details><details class="world-level"><summary><span>3</span> Готовый запрос</summary><pre><code>'+esc(solution)+'</code></pre></details></div>'
 }
 return {officeJump,refreshCollection,home,selectDistrict,practice,collection,normalize,wear,wearPreset,useManual,chooseCompanion,loadArt,loadArtPack,removeArt,hero,navIndex,lessonHints,formulaHint,sqlHints,argumentsOf}
})()
