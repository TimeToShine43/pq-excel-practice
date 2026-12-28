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
 const wardrobe=[
 ['Верх',[['Базовый',0,'#548d86'],['Образ 01',2,'#8097ce'],['Образ 02',6,'#a9b5b6']]],
 ['Низ',[['Базовый',0,'#2d4356'],['Образ 01',3,'#56687d'],['Образ 02',7,'#6e7c84']]],
 ['Обувь',[['Базовая',0,'#b0c6d0'],['Образ 01',4,'#648b8a'],['Образ 02',8,'#d4c6a9']]],
 ['Аксессуары',[['Без аксессуара',0,'#264c48'],['Образ 01',5,'#86f0c0'],['Образ 02',10,'#c9b8ed']]]]
 const defaults=()=>({outfit:[0,0,0,0],companion:-1})
 function normalize(v){
  if(v===undefined)return defaults()
  if(!v||!Array.isArray(v.outfit)||v.outfit.length!==4||!v.outfit.every((x,i)=>Number.isInteger(x)&&x>=0&&x<wardrobe[i][1].length)||!Number.isInteger(v.companion)||v.companion< -1||v.companion>=companions.length)throw Error('world')
  return {outfit:[...v.outfit],companion:v.companion}
 }
 const owned=(a,next)=>a===next||a.done||a.started
 const esc=s=>guide.escape(s)
 const badge=(s)=>'<span class="world-tag">'+esc(s)+'</span>'
 const assetKey=(kind)=>'learning-world-art:'+kind+':'+(user||'guest')
 const asset=kind=>{try{const s=localStorage.getItem(assetKey(kind));return /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s||'')?s:null}catch{return null}}
 function hero(size='small'){
  const img=asset('hero')
  if(img)return '<img class="world-hero-art '+size+'" src="'+img+'" alt="Твой герой">'
  const st=totals(),v=mentor.read().world,o=v.outfit.map((n,i)=>wardrobe[i][1][n][1]<=st.wins?n:0),c=o.map((n,i)=>wardrobe[i][1][n][2])
  return '<svg class="world-hero-art '+size+'" viewBox="0 0 64 92" role="img" aria-label="Схематичный герой"><ellipse cx="32" cy="85" rx="23" ry="5" fill="#061018" opacity=".65"/><path fill="'+c[1]+'" d="M22 56h20l-1 25H33l-1-16-1 16h-9z"/><path fill="'+c[2]+'" d="M21 79h10v6H17v-3zm12 0h9l5 3v3H33z"/><path fill="'+c[0]+'" stroke="#bce9dd" stroke-width="1" d="M14 37 25 31h14l11 6 4 22-7 2-4-17v15H21V44l-4 17-7-2z"/><path fill="#d9b7a0" d="M25 29h14v8H25z"/><rect x="17" y="12" width="30" height="23" rx="11" fill="#e1c0ae"/><path fill="#3c3540" d="M16 20q-1-16 16-16 16 0 17 15l-6-4-6 2-7-5-7 5z"/><path d="M24 24h3m10 0h3" stroke="#394250" stroke-width="2" stroke-linecap="round"/><path d="M29 30q3 2 6 0" fill="none" stroke="#976c64" stroke-width="1.5"/>'+(o[3]?'<path d="M20 22h10m4 0h10m-14 0h4" stroke="'+c[3]+'" stroke-width="2" stroke-linecap="round"/>':'')+'</svg>'
 }
 function districtState(list,next,k){
  const batch=list.filter(a=>a.ch===k),done=batch.filter(a=>a.done).length
  return {batch,done,open:batch.some(a=>owned(a,next)),complete:done===batch.length,current:next?.ch===k}
 }
 let selected=0
 function cityArt(){
  const blocks=[[48,24,7,10],[55,28,8,7],[37,32,8,11],[43,45,7,7],[56,47,10,7],[66,32,8,10],[29,55,7,12],[71,58,8,7],[23,19,7,10],[79,14,7,10],[20,88,7,6],[82,87,7,6]]
  return '<svg class="world-city-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="cityGrid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="currentColor" stroke-width=".08" opacity=".6"/></pattern></defs><rect width="100" height="100" fill="url(#cityGrid)"/><path d="M12 75V30L38 17H64L88 30V75L64 84H38" fill="none" stroke="#365266" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 75h26m50 0H64M38 17v67m26-67v67M12 30h76M12 50h76" fill="none" stroke="#294456" stroke-width=".3" stroke-dasharray="1 1"/>'+blocks.map(([x,y,w,h])=>'<g opacity=".63"><path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z" fill="#1b3646" stroke="#3b5f6b" stroke-width=".25"/><path d="M'+x+' '+(y+1.6)+'h'+w+'m-'+w+' 2h'+w+'m-'+w+' 2h'+w+'" stroke="#497e86" opacity=".6" stroke-width=".18"/></g>').join('')+'</svg><svg class="world-city-mobile" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="cityGridMobile" width="8" height="5" patternUnits="userSpaceOnUse"><path d="M8 0H0V5" fill="none" stroke="currentColor" stroke-width=".1" opacity=".55"/></pattern></defs><rect width="100" height="100" fill="url(#cityGridMobile)"/><path d="M25 79V22H75V79" fill="none" stroke="#365266" stroke-width="1.2" stroke-linejoin="round"/><path d="M25 41h50M25 60h50M50 10v80" fill="none" stroke="#294456" stroke-width=".4" stroke-dasharray="1 1"/></svg>'
 }
 function districtPanel(list,next,k){
  const d=districtState(list,next,k),name=districts[k][0],current=next?.ch===k?next:d.batch.find(a=>!a.done&&owned(a,next))||d.batch.find(a=>owned(a,next))
  return '<div class="world-district-status">'+badge(d.complete?'РАЙОН ОСВОЕН':d.open?'ДОСТУПНО':'ЗАКРЫТО')+'<h2>'+esc(name)+'</h2><p>'+esc(districts[k][1])+' · '+d.done+' из '+d.batch.length+' квестов</p></div>'+
   (current?'<div class="world-current"><small>'+esc(current===next?'ТЕКУЩЕЕ ЗАДАНИЕ':'ЗАДАНИЕ РАЙОНА')+'</small><h3>'+esc(current.title)+'</h3><p>'+esc(current.desc)+'</p><div class="world-tags">'+badge(current.stage)+badge(current.stage==='Повторение'?'2 мин':current.stage==='Проверка'?'5 мин':'20–25 мин')+'</div><a class="btn primary" href="'+current.path+'">'+(current.done?'Повторить':'Продолжить')+' →</a>'+(current===next?'<button class="btn" onclick="campaign.launch()">С таймером</button>':'')+'</div>':'<p class="world-locked-note">Откроется после предыдущих квестов. Пока можно посмотреть район.</p>')+
   '<h3 class="world-list-title">Квесты района</h3><div class="world-quests">'+d.batch.map(a=>{
    const yes=owned(a,next),tag=yes?'a':'div',state=a.done?'Пройдено':a===next?'Текущее задание':a.started?'В работе':'Позже'
    return '<'+tag+' class="world-quest '+(a===next?'current':a.done?'done':'')+'"'+(yes?' href="'+a.path+'"':' aria-disabled="true"')+(a===next?' aria-current="step"':'')+'><span class="world-quest-num">'+(a.done?'✓':String(a.i+1).padStart(2,'0'))+'</span><span><b>'+esc(a.title)+'</b><small>'+esc(state)+'</small></span></'+tag+'>'
   }).join('')+'</div>'+(d.complete?'<button class="btn" onclick="expedition.duel('+k+')">Испытание главы →</button>':'')
 }
 function home(){
  const {list,next,count}=campaign.state()
  selected=next?.ch??7
  const avatar=districts[selected]
  return '<section class="world-dashboard"><div class="world-page-head"><div><p class="world-eyebrow">LEARNING WORLD / ПУТЬ АНАЛИТИКА</p><h1>Твой маршрут</h1><p>От первых отчётов до самостоятельного аналитика.</p></div><div class="world-overall"><span>Основная программа <b>'+count+' / '+list.length+'</b></span><progress max="'+list.length+'" value="'+count+'"></progress><small>Продвинутые задачи '+advanced.count()+' из 44</small></div></div><div class="world-route-grid"><section class="world-map-card" aria-label="Карта технологического города"><div class="world-map"><p class="world-map-caption">ТЕХНОПОЛИС / 08 РАЙОНОВ</p>'+cityArt()+districts.map((d,k)=>{
    const s=districtState(list,next,k)
    return '<button class="world-district '+(s.complete?'is-done':s.open?'is-open':'is-locked')+'" data-district="'+k+'" style="--dx:'+d[2]+';--dy:'+d[3]+';--mx:'+d[4]+';--my:'+d[5]+'" aria-pressed="'+(k===selected)+'" aria-label="'+esc(d[0])+', '+s.done+' из '+s.batch.length+', '+(s.open?'доступно':'закрыто')+'" onclick="world.selectDistrict('+k+')"><span class="world-node-no">'+String(k+1).padStart(2,'0')+'</span><strong>'+esc(d[0])+'</strong><small>'+esc(d[1])+'</small><span class="world-node-progress"><i style="width:'+(s.done/s.batch.length*100)+'%"></i></span></button>'
  }).join('')+'<div class="world-location" id="world-location" style="--dx:'+avatar[2]+';--dy:'+avatar[3]+';--mx:'+avatar[4]+';--my:'+avatar[5]+'">'+hero()+'<span>Ты здесь</span></div></div><div class="world-map-legend"><span><i></i>Доступно</span><span><i></i>Закрыто</span><span><i></i>Пройдено</span><button onclick="campaign.inbox()">Журнал квестов →</button></div></section><aside class="world-district-panel" id="districtPanel" aria-live="polite">'+districtPanel(list,next,selected)+'</aside></div><section class="world-secondary"><details class="paper"><summary>Продвинутые задания · '+advanced.count()+' / 44</summary>'+advanced.routePanel()+'</details><details class="paper"><summary>Испытания и дополнительные активности</summary>'+expedition.panel()+recall.nudge()+mentor.strip()+'<div class="actions"><a class="btn" href="#hero/0">Герой</a><a class="btn" href="#shop/0">Лавка</a><a class="btn" href="#arena/0">Арена</a></div></details></section></section>'
 }
 function selectDistrict(k){
  if(!Number.isInteger(k)||!districts[k])return
  const {list,next}=campaign.state(),d=districtState(list,next,k)
  selected=k
  document.querySelectorAll('.world-district').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.district===k)))
  const panel=document.getElementById('districtPanel');if(panel)panel.innerHTML=districtPanel(list,next,k)
  if(d.open){const loc=document.getElementById('world-location');if(loc){loc.style.setProperty('--dx',districts[k][2]);loc.style.setProperty('--dy',districts[k][3]);loc.style.setProperty('--mx',districts[k][4]);loc.style.setProperty('--my',districts[k][5])}}
 }
 function practice(){
  const {v,level,due}=mentor.plan(),next=campaign.state().next,extra=advanced.next(),active=v.active
  const path=active?'#trainer/'+(active.mode===1?'office':'run'):next?.path||extra?.path||'#trainer/final'
  return '<div class="world-page-head"><div><p class="world-eyebrow">УЧЕБНЫЙ ЦЕНТР</p><h1>Практика</h1><p>Выбери формат занятия. Всё обучение в одном месте.</p></div></div><div class="world-practice-grid"><section class="world-card current"><p class="world-eyebrow">ТЕКУЩЕЕ ЗАНЯТИЕ</p><h2>'+esc(active?'Вариант № '+active.seed:next?.title||extra?.title||'Выпускной проект')+'</h2><p>'+esc(active?'Продолжи сохранённую работу.':next?.desc||extra?.desc||'Новая комплексная задача.')+'</p><a class="btn primary" href="'+path+'">Продолжить →</a></section><section class="world-card"><p class="world-eyebrow">ПОВТОРЕНИЕ · 3–5 МИН</p><h2>Закрепи изученное</h2><p>Сегодня к повторению: '+(due.length+v.advanced.filter((a,i)=>a[0]&&(v.recall[i][1]||a[4]+1)<=mentor.today()).length)+'.</p><a class="btn" href="#trainer/repeat">К повторению →</a></section></div><div class="world-practice-modes">'+[['ТРЕНИРОВКА','Новые данные','Создай книгу с новыми данными. Уровень '+(level+1)+'.','run'],['ПОРУЧЕНИЕ','Рабочий кейс','Выполни задачу руководителя за 25 минут.','office'],['ПРОЕКТ','Выпускной проект','Пять складов · два дня · пять заданий.','final']].map(([tag,title,desc,path])=>'<section class="world-card"><p class="world-eyebrow">'+tag+'</p><h2>'+title+'</h2><p>'+desc+'</p><a class="btn" href="#trainer/'+path+'">Открыть →</a></section>').join('')+'</div><details class="paper world-secondary"><summary>Другие возможности практики</summary><p><a href="#trainer/skills">Карта навыков →</a></p>'+extension.panel()+mentor.room()+'</details>'
 }
 function collection(){
  const st=totals(),v=mentor.read().world
  const ownedCount=companions.filter(a=>st.quiz>=a[3]).length
  return '<section class="world-character" id="worldCharacter"><div class="world-page-head"><div><p class="world-eyebrow">ЛИЧНАЯ КОЛЛЕКЦИЯ</p><h1>Твой персонаж</h1><p>Выбирай оформление по мере освоения реальных навыков.</p></div><span class="world-tag">Уровень '+(st.level+1)+' · '+st.xp+' XP</span></div><div class="world-character-grid"><section class="world-card current"><div class="world-portrait">'+hero('large')+'</div><h2>Твой герой</h2><p>Место для персонального 2D-портрета. Изображение остаётся на устройстве.</p><label class="world-upload">Загрузить личный 2D-образ<input type="file" accept="image/png,image/jpeg,image/webp" onchange="world.loadArt(this,\'hero\')"></label><button class="btn" onclick="world.removeArt(\'hero\')">Сбросить изображение</button></section><section class="world-card"><h2>Гардероб</h2><p>Слоты готовы к подключению реальных рисованных предметов из личного lookbook. Пока используются условные образы.</p>'+wardrobe.map(([name,options],i)=>'<div class="world-slot"><h3>'+name+'</h3><div class="world-outfits">'+options.map(([label,gate,color],j)=>'<button class="world-outfit" aria-pressed="'+(v.outfit[i]===j)+'" '+(st.wins<gate?'disabled':'onclick="world.wear('+i+','+j+')"')+'><i style="background:'+color+'"></i><b>'+label+'</b><small>'+(st.wins<gate?'Таблиц '+gate: v.outfit[i]===j?'Выбрано':'Доступно')+'</small></button>').join('')+'</div></div>').join('')+'</section></div><section class="world-card world-collection"><div class="world-collection-head"><div><h2>Спутницы</h2><p>Коллекция · '+ownedCount+' из 5 открыто. Только в коллекции, на карту не выводятся.</p></div>'+badge('Награды за повторение')+'</div><div class="world-companions">'+companions.map(([name,source,rarity,gate,color],i)=>{
    const art=asset('companion-'+i),open=st.quiz>=gate
    return '<article class="world-companion '+(!open?'locked':'')+'"><div class="world-companion-art" style="--companion:'+color+'">'+(art?'<img src="'+art+'" alt="'+esc(name)+'">':'<span>'+esc(name[0])+'</span>')+'</div><small>'+esc(rarity)+'</small><h3>'+esc(name)+'</h3><p>'+esc(source)+'</p><p class="world-unlock">'+(open?'Открыто':'Повторения: '+st.quiz+' / '+gate)+'</p><button class="btn" '+(open?'onclick="world.chooseCompanion('+i+')"':'disabled')+' aria-pressed="'+(v.companion===i&&open)+'">'+(v.companion===i&&open?'Выбрана':open?'Выбрать':'Закрыто')+'</button><label class="world-upload">Добавить арт<input type="file" accept="image/png,image/jpeg,image/webp" onchange="world.loadArt(this,\'companion-'+i+'\')"></label></article>'
   }).join('')+'</div></section></section>'
 }
 function refreshCollection(){const box=document.getElementById('worldCharacter');if(box)box.outerHTML=collection();refreshHero()}
 function wear(i,j){const st=totals(),v=mentor.read();if(!wardrobe[i]?.[1][j]||wardrobe[i][1][j][1]>st.wins)return;v.world.outfit[i]=j;mentor.write(v);refreshCollection()}
 function chooseCompanion(i){const st=totals(),v=mentor.read();if(!companions[i]||companions[i][3]>st.quiz)return;v.world.companion=v.world.companion===i?-1:i;mentor.write(v);refreshCollection()}
 function validKind(kind){return kind==='hero'||/^companion-[0-4]$/.test(kind)}
 function loadArt(input,kind){
  if(!validKind(kind))return
  const file=input.files?.[0]
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1500000){input.setCustomValidity('Выбери PNG, JPEG или WebP до 1,5 МБ.');input.reportValidity();return}
  input.setCustomValidity('')
  const reader=new FileReader(),key=assetKey(kind)
  reader.onload=()=>{try{if(key!==assetKey(kind))return;localStorage.setItem(key,reader.result);refreshCollection()}catch{input.setCustomValidity('Недостаточно места в браузере. Попробуй меньшее изображение.');input.reportValidity()}}
  reader.readAsDataURL(file)
 }
 function removeArt(kind){if(!validKind(kind))return;try{localStorage.removeItem(assetKey(kind));refreshCollection()}catch{}}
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
 function formulaHint(formula,instruction){
  const p=argumentsOf(formula),s=syntax[p.name],intro=s?s[1]:'Разбей вычисление на отдельные значения и операторы. Учитывай порядок действий и нужные ссылки.'
  const specific=p.name&&p.args.length?'<dl class="world-arguments">'+p.args.map((a,i)=>'<dt>'+esc(s?.[i+2]||'Аргумент '+(i+1))+'</dt><dd><code>'+esc(a)+'</code></dd>').join('')+'</dl>':''
  const refs=formula.includes('$')?'<p><b>Ссылки:</b> $A$2 фиксирует столбец и строку; A2 изменится при копировании. $A2 фиксирует только столбец, A$2 — только строку.</p>':''
  return '<div class="world-hints"><details class="world-level" open><summary><span>1</span> Объяснение и синтаксис</summary><p>'+esc(intro)+'</p>'+(s?'<code>'+esc(s[0])+'</code>':'')+refs+'</details><details class="world-level"><summary><span>2</span> Как подставить аргументы</summary><p>'+esc(instruction)+'</p>'+specific+'</details><details class="world-level formula"><summary><span>3</span> Готовое решение</summary><code>'+esc(formula)+'</code><button class="copy" onclick="copyFormula(this)">Скопировать формулу</button></details></div>'
 }
 function lessonHints(name,instruction,formula,j){
  if(formula)return '<p class="world-goal">Попробуй выполнить шаг: '+esc(name)+'. Если нужно, используй помощь по уровням.</p>'+formulaHint(formula,instruction)
  const route=guide.route(id+(excel?6:0),j)
  return '<p class="world-goal">'+esc(name)+'. Сначала попробуй самостоятельно.</p><div class="world-hints"><details class="world-level" open><summary><span>1</span> Объяснение</summary><p>'+esc(guide.explain(id+(excel?6:0),j)||name)+'</p></details><details class="world-level"><summary><span>2</span> Ориентир в интерфейсе</summary><p>'+esc(route)+'</p></details><details class="world-level"><summary><span>3</span> Пошаговое решение</summary><p>'+esc(instruction)+'</p></details></div>'
 }
 function sqlHints(template,explanation,solution){
  return '<div class="world-hints"><details class="world-level"><summary><span>1</span> Объяснение</summary><p>Определи поля результата и нужный порядок: FROM — источник; WHERE — фильтр строк; GROUP BY — группы; HAVING — фильтр групп. JOIN связывает таблицы по ключам. Применяй только необходимые части.</p></details><details class="world-level"><summary><span>2</span> Как заполнить шаблон</summary><p>'+esc(explanation)+'</p></details><details class="world-level"><summary><span>3</span> Готовый запрос</summary><pre><code>'+esc(solution)+'</code></pre></details></div>'
 }
 return {home,selectDistrict,practice,collection,normalize,wear,chooseCompanion,loadArt,removeArt,hero,navIndex,lessonHints,formulaHint,sqlHints,argumentsOf}
})()
