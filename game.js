const slots=['Плащи','Головные уборы','Посохи','Спутники']
const items=[
 ['Дорожный плащ','Алый дозор','Лесной страж','Звёздный маг','Солнечный рыцарь'],
 ['Без убора','Очки архивиста','Повязка разведчика','Шляпа мага','Корона знатока'],
 ['Без посоха','Фонарь','Ледяной кристалл','Лунный серп','Сердце солнца'],
 ['Без спутника','Росток','Совёнок','Дух тумана','Феникс']]
const gates=[[1,4,8,12],[2,5,9,11],[3,6,7,10],[1,3,6,12]]
const ranks=['Новичок','Следопыт','Искатель','Разведчик','Собиратель','Архивист','Стратег','Хранитель','Маг данных','Наставник','Мастер','Легенда','Грандмастер']
let worn=[0,0,0,0],preview=null,category=0,alt=null,outfitPending=false,profileOwner=undefined
const gearKey=()=> 'fox-v1:'+(user||'guest')
function validGear(v){return Array.isArray(v)&&v.length===4&&v.every(i=>Number.isInteger(i)&&i>=0&&i<7)}
function loadGear(){
 if(profileOwner===user)return
 profileOwner=user;purchases=readLedger();battle=null;shopNote='';alt=null;preview=null;category=0
 const v=safeRead(gearKey(),{})
 worn=validGear(v.gear)?v.gear:[0,0,0,0];outfitPending=!!v.pending
}
function cacheGear(){try{localStorage.setItem(gearKey(),JSON.stringify({gear:worn,pending:outfitPending}));if(!user)portable.touch()}catch{}}
async function syncGame(uid,course){
 const table=course?'pq_devices':'excel_devices'
 const oldDevice=safeRead((course?'pq:':'xl:')+uid,null)
 const saved=worn.join()
 const [records,outfits,ledger]=await Promise.all([
 request('/rest/v1/'+table+'?select=device,lessons&owner=eq.'+uid,null,token),
 request('/rest/v1/practice_outfits?select=gear&owner=eq.'+uid,null,token),request('/rest/v1/practice_rewards?select=item&owner=eq.'+uid,null,token)])
 if(user!==uid||course!==excel)return
 purchases=Array.from(new Set([...purchases,...ledger.map(v=>v.item)]));storeLedger();alt=[...records.filter(r=>!oldDevice?.dirty||r.device!==oldDevice.device).map(r=>r.lessons),oldDevice&&(oldDevice.dirty||!records.some(r=>r.device===oldDevice.device))?oldDevice.lessons:[]]
 if(outfitPending){
 const before=worn.join()
 await request('/rest/v1/practice_outfits',{owner:uid,gear:worn},token,'resolution=merge-duplicates,return=minimal')
 if(user===uid&&before===worn.join()){outfitPending=false;cacheGear()}
 }else if(saved===worn.join()&&validGear(outfits[0]?.gear)){worn=outfits[0].gear;cacheGear()}
}
function totals(){
 loadGear()
 const from=user?(alt||[safeRead((excel?'pq:':'xl:')+user,null)?.lessons||[]]):[safeRead(excel?'pqCourse1':'xlCourse1',[])]
 const remote=lessons.map((_,i)=>({transfer:from.some(a=>a?.[i]?.transfer),verified:from.some(a=>a?.[i]?.verified),quiz:from.some(a=>a?.[i]?.quiz)}))
 const paths=excel?[remote,data]:[data,remote],all=paths.flat()
 const wins=all.filter(x=>x.verified).length,quiz=all.filter(x=>x.quiz).length,xp=wins*100+quiz*20+campaign.bonus(all,pivots.read(),lab.read(),capstone.read()),level=Math.floor(xp/120)
 return {wins,quiz,xp,level,paths}
}
function openItem(st,c,i){return i>=5?purchases.includes((i-5)*4+c):!i||(c===3?st.quiz:st.wins)>=gates[c][i-1]}
function dress(st){return worn.map((v,c)=>openItem(st,c,v)?v:0)}
function unlockText(c,i){return i>=5?'Лавка · '+prices[(i-5)*4+c]:i?(c===3?'Верных повторений':'Проверенных таблиц')+' · '+gates[c][i-1]:'Доступно сразу'}
function progressOf(st){
 return '<div class="rank"><strong>Ур. '+(st.level+1)+' · '+(st.level<13?ranks[st.level]:['Хранитель архива','Знаток отчётов','Мастер сверки','Страж баланса','Легенда складов','Грандмастер'][Math.floor((st.level-13)/5)+(st.level===37?1:0)])+'</strong><span>'+st.xp+' XP</span></div><div class="gauge"><div style="width:'+(st.level===37?100:st.xp%120/1.2)+'%"></div></div>'
}
function landscape(gear){
 const [topSky,horizon]=campaign.sky()
 let trees=''
 for(let i=0;i<32;i++){
 const x=(i*47)%180,h=10+(i*37)%29,y=(i<16?70:82)-h
 trees+='<path fill="'+(i<16?'#285663':'#153b49')+'" d="M'+x+' '+y+'l-6 14h3l-6 10h4l-7 '+(h/2)+'h24l-7 -'+(h/2)+'h4l-6 -10h3Z"/>'
 }
 return `<div class="scene${advanced.aura()}"><svg viewBox="0 0 180 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${topSky}"/><stop offset=".68" stop-color="${horizon}"/><stop offset="1" stop-color="#edba89"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h180v100H0z"/>${Array.from({length:45},(_,j)=>'<circle cx="'+j*67%178+'" cy="'+j*j*17%47+'" r="'+(j%3===0?.55:.28)+'" fill="#fff5c9"/>').join('')}<circle fill="#fbe8a8" opacity=".1" cx="117" cy="31" r="24"/><circle fill="#fff0b6" cx="117" cy="31" r="18"/><path fill="#376075" d="M0 52L35 25 58 51 84 34 109 57 155 32 180 53V90H0Z"/><path fill="#86b9bb" d="M20 37L35 25 47 39 36 33 32 36 32 32ZM142 39l13-7 11 9-11-4-3 2-1-3Z"/>${trees}<path fill="#142f3b" d="M0 67L40 72 65 79H110L148 72 180 66V100H0Z"/><path fill="#337066" d="M0 85h34v-4h30v-3h55v4h30v3h31v15H0Z"/><path fill="#16383e" d="M0 88h43v-3h16v5h19v3h38v-4h31v-4h33v15H0Z"/>${Array.from({length:25},(_,j)=>'<rect x="'+(j*53%180)+'" y="'+(69+j*j%30)+'" width="1" height="1" fill="#f4d378"/>').join('')}</svg>${fox(gear,-1,true)}</div>`
}
function dashboard(st){
 return `<a class="player${advanced.aura()}" href="#${prefix()}hero/0"><span class="world-player-hero">${world.hero()}</span><div>${progressOf(st)}${expedition.badge()}</div><b>Герой</b></a>`
}
function nextLoot(st){
 if(st.wins===12)return st.quiz===12?'Коллекция собрана': 'Повторяй уроки, чтобы открыть всех спутников'
 const c=gates.slice(0,3).findIndex(a=>a.includes(st.wins+1))
 return 'За следующую таблицу · '+items[c][gates[c].indexOf(st.wins+1)+1]
}
function profile(){return world.collection()+'<details class="paper world-legacy" '+(preview!==null?'open':'')+'><summary>Предыдущие награды, испытания и оформление героя</summary>'+legacyProfile()+'</details>'}
function legacyProfile(){
 const st=totals(),gear=dress(st),look=[...gear],c=category,i=preview??gear[c],ok=openItem(st,c,i)
 look[c]=i
 const collected=gates.reduce((n,a,j)=>n+a.filter((_,k)=>openItem(st,j,k+1)).length,0)
 return gameMenu()+`<div class="flex"><h1>Мой герой</h1><span class="muted">Награды · ${collected} из 16</span></div>
 <div class="gamegrid"><section class="portrait">${landscape(look)}<div class="caption">${progressOf(st)}<p>${st.level===37?'Максимальный уровень':'До следующего уровня · '+(120-st.xp%120)+' XP'}</p></div></section>
 <section class="closet"><div class="tabs">${slots.map((t,j)=>`<button class="${j===c?'active':''}" onclick="choose(${j},null)">${t}</button>`).join('')}</div>
 <div class="loot">${items[c].map((t,j)=>{let g=[...gear];g[c]=j;return `<button aria-label="${t}, ${unlockText(c,j)}" title="${t}" class="${i===j?'picked':''}" onclick="choose(${c},${j})">${fox(g,c)}${gear[c]===j?'<b>✓</b>':openItem(st,c,j)?'':'<small>'+(j>4?'◆':gates[c][j-1])+'</small>'}</button>`}).join('')}</div>
 <div class="info"><h2>${items[c][i]} ${labelTier(rarity(c,i))}</h2><p>${ok?gear[c]===i?'Сейчас на герое':'Открыто · можно надеть':i>=5?'Примерка · лавка · '+prices[(i-5)*4+c]+' монет':'Примерка · '+(c===3?'Верных повторений — '+st.quiz:'Проверено таблиц — '+st.wins)+' из '+gates[c][i-1]+' для открытия'}</p></div>
 <div class="actions">${ok&&gear[c]!==i?btn('Надеть','equip()'):!ok&&i>=5?btn('В лавку','visitShop('+((i-5)*4+c)+')'):!ok?btn(c===3?'К повторению':'К заданию','seek('+(c===3)+')'):campaign.nextLink()}${preview!==null&&i!==gear[c]?btn('Отмена','choose(category,null)',''):''}</div>
 <small id="wardStatus" role="status">${outfitPending?'Образ ожидает синхронизации':user?'Образ героя':'Гостевой образ хранится в этом браузере'}</small></section></div>
 ${advanced.wardrobe()}${expedition.wardrobe()}${campaign.closet()}${journal.closet()}${mentor.room()}<section class="panel pad"><h2>Награды маршрута</h2><p>За проверенную таблицу — 100 XP и 30 монет, за новую задачу — 60 XP, за вопрос — 20 XP и 10 монет. Каждая проверка сводной даёт 30 XP, мера или SQL-запрос — 60 XP, этап проекта — 120 XP. Награду можно получить один раз.</p>
 <p>${nextLoot(st)}</p><small>Спутники открываются за 1, 3, 6 и 12 разных повторений. Сейчас выполнено ${st.quiz} из 12.</small></section>
 <h2 class="medals">Достижения</h2><div class="badges">${[['Первый трофей',st.wins>0,'Сдать таблицу'],['Следопыт',st.paths.every(a=>a.some(x=>x.verified)),'Сдать по таблице в Excel и Power Query'],['Покоритель вершин',st.paths.every(a=>a[5].verified),'Сдать оба финальных кейса'],['Хранитель знаний',st.quiz===12,'Ответить на все 12 вопросов']].map(([n,b,d])=>`<section class="panel ${b?'won':''}"><strong>${b?'★':'☆'} ${n}</strong><p>${d}</p></section>`).join('')}</div>`
}
function choose(c,i){category=c;preview=i;main.innerHTML=profile();if(window.matchMedia?.('(max-width:760px)').matches)document.querySelector('.gamegrid').scrollIntoView({block:'start'})}
function equip(){
 if(page!==5||preview===null||!openItem(totals(),category,preview))return
 worn[category]=preview;preview=null;outfitPending=!!user;cacheGear();refreshHero();main.innerHTML=profile()
 if(user)sync()
}
function refreshHero(){document.querySelector('#player').innerHTML=dashboard(totals())}
function seek(quiz){location.hash=quiz?'#trainer/repeat':campaign.state().next?.path||'#home/0'}
function award(before){
 const after=totals(),diff=after.xp-before.xp
 if(diff<=0)return
 refreshHero()
 const loot=items.flatMap((list,c)=>list.filter((_,i)=>!openItem(before,c,i)&&openItem(after,c,i)))
 const box=document.createElement('div')
 box.className='reward';box.innerHTML='<strong>+'+diff+' XP · +'+(after.wins>before.wins?30:10)+' монет'+(after.level>before.level?' · Уровень '+(after.level+1):'')+'</strong> '+loot.join(' · ')+'<a href="#'+prefix()+'hero/0">К герою</a>'
 document.querySelector('#feedback').appendChild(box)
}
