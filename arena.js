const prices=[10,30,45,65,80,95,115,140,-100,-100],quality=['Обычный','Редкий','Эпический','Легендарный']
const catalog=[['Морская пена','Багровая луна'],['Очки пилота','Ледяной венец'],['Северная роза','Громовой топор'],['Лунный кот','Дракон заката']]
catalog.forEach((v,c)=>items[c].push(...v))
const coin='<span class="gold" aria-hidden="true"></span>'
let purchases=[],selected=0,trading=false,shopNote='',battle=null
function ledgerKey(){return 'trophies-v1:'+(user||'guest')}
function readLedger(){let list=safeRead(ledgerKey(),[]);return Array.isArray(list)?Array.from(new Set(list.filter(n=>Number.isInteger(n)&&n>=0&&n<=9))):[]}
function storeLedger(){try{localStorage.setItem(ledgerKey(),JSON.stringify(purchases));if(!user)portable.touch()}catch{}}
function credits(st=totals()){return Math.max(0,30*st.wins+10*st.quiz-purchases.reduce((a,j)=>a+prices[j],0))}
function rarity(c,i){return i>4?Math.floor((4*(i-5)+c)/2):[0,0,1,2,3][i]}
function labelTier(n){return '<span class="tier t'+n+'">'+quality[n]+'</span>'}
function gameMenu(){
 return `<div class="gameMenu">${['Герой','Лавка','Арена'].map((t,j)=>`<a href="#${prefix()}${routes[j+5]}/0" class="${page===5+j?'current':''}">${t}</a>`).join('')}<span aria-label="Баланс в монетах">${coin} ${credits()}</span></div>`
}
async function claim(n,answers=null){
 const uid=user
 if(!uid){
 purchases=readLedger()
 if(purchases.includes(n))return 'owned'
 if(n<8&&credits()<prices[n])return 'insufficient'
 if(n>=8&&JSON.stringify(answers)!==JSON.stringify(bossKeys[n-8].flat()))return 'wrong'
 }else{
 await sync()
 if(uid!==user)return 'error'
 const result=await request('/rest/v1/rpc/practice_claim',{target:n,answers},token)
 if(uid!==user)return 'error'
 if(!['ok','owned'].includes(result))return result
 if(result==='owned'){if(!purchases.includes(n))purchases.push(n);storeLedger();return result}
 }
 if(!purchases.includes(n))purchases.push(n)
 storeLedger();return 'ok'
}
function visitShop(n){selected=n;shopNote='';go(6)}
function pick(n){if(trading)return;selected=n;shopNote='';main.innerHTML=shop();if(window.matchMedia?.('(max-width:950px)').matches)document.querySelector('.market').scrollIntoView({block:'start'})}
function shop(){
 const st=totals(),look=dress(st),n=selected,c=n%4,i=5+Math.floor(n/4),own=purchases.includes(n),cost=prices[n],balance=credits()
 look[c]=i
 return gameMenu()+`<div class="flex"><h1>Лавка следопыта</h1><span class="muted">Куплено · ${purchases.filter(x=>x<8).length} из 8</span></div>
 <div class="gamegrid market"><section class="portrait">${landscape(look)}<div class="caption"><div class="flex"><h2>${items[c][i]}</h2>${labelTier(rarity(c,i))}</div>
 <p>Для кабинета · ${office33.prize(n)} в комплекте</p><div class="actions">${own?btn(worn[c]===i?'На герое':'Надеть','wearPurchase()'):balance>=cost?btn(coin+' Купить за '+cost,'purchase()'):btn('Заработать монеты','go(7)')}</div>
 <p role="status">${shopNote||(own?'В гардеробе':balance<cost?'Не хватает монет — '+(cost-balance):'Примерка · покупка навсегда')}</p></div></section>
 <div class="goods">${prices.slice(0,8).map((price,j)=>{
 const g=dress(st),k=j%4,v=j<4?5:6;g[k]=v
 return `<button class="product grade${rarity(k,v)} ${n===j?'picked':''}" aria-pressed="${n===j}" onclick="pick(${j})">${fox(g,k)}<span>${labelTier(rarity(k,v))}<strong>${items[k][v]}</strong><small>${purchases.includes(j)?'✓ В гардеробе':coin+' '+price}</small></span></button>`}).join('')}</div></div>
 <div class="panel pad"><h2>Как получить монеты</h2><p>За каждую новую проверенную таблицу — 30 монет, за верный ответ по новой теме — 10, за каждого босса — 100. Прошлые успехи уже учтены. Все вещи косметические.</p>
 <div class="actions">${btn('Решить задание','seek(false)')}${btn('Повторить тему','seek(true)','')}${btn('К боссам','go(7)','')}</div></div>`
}
async function purchase(){
 if(trading||page!==6)return
 const n=selected;trading=true;shopNote='Проверяю баланс…';main.innerHTML=shop()
 try{
 const result=await claim(n)
 shopNote=result==='ok'?'Куплено · теперь можно надеть':result==='owned'?'Уже куплено':result==='insufficient'?'Недостаточно монет. Проверь синхронизацию.':'Попробуй ещё раз.'
 }catch{shopNote='Не удалось подтвердить покупку. Обнови прогресс и проверь гардероб.'}
 finally{trading=false;if(page===6)main.innerHTML=shop()}
}
function wearPurchase(){if(!purchases.includes(selected))return;category=selected%4;worn[category]=selected<4?5:6;outfitPending=!!user;cacheGear();refreshHero();shopNote='Образ обновлён';main.innerHTML=shop();if(user)sync()}
const raids=[
 {name:'Гранитный страж',file:'PQ',topic:'Power Query',story:'Три склада отправили 5 000 строк. В сводке повторились операции, а коды записаны по-разному.',turns:[
 ['Каменная броня','Добавь три таблицы друг под другом. Номер операции уникален для всех складов. Удали повторные записи по этому номеру.','Удалено строк','Сумма количества после очистки','Сравни число строк до и после удаления дублей. ПДМ может повторяться в разных операциях.'],
 ['Разлом','Дальше используй только очищенные операции. Убери пробелы по краям ПДМ, приведи коды к верхнему регистру. Найди суммы для P-137.','Количество на сборку','Количество в резерве','Проверь регистр до группировки. Суммируй количество, сохрани оба признака.'],
 ['Ядро стража','Сними фильтр P-137. Сгруппируй все очищенные операции по ПДМ и назначению. Для каждой пары сложи количество.','Число пар с суммой строго больше 300','Наибольшая сумма среди всех пар','Должно получиться 300 пар. Фильтр по сумме применяй после группировки.']]},
 {name:'Огненный змей',file:'XL',topic:'Excel 2016',story:'На складе 5 000 позиций. Выяви лишний резерв и рассчитай потребность в закупке.',turns:[
 ['Первый залп','Вычисли доступное количество как остаток минус резерв. Для P-154 с назначением «Ремонт» учти все строки, включая отрицательные остатки после вычета.','Количество строк','Сумма доступного количества','Вычисли разность в дополнительном столбце. Примени СЧЁТЕСЛИМН и СУММЕСЛИМН с двумя критериями.'],
 ['Пламя резерва','Теперь проверь всю таблицу. Найди строки, в которых резерв строго больше остатка. Сложи величины превышения положительными числами.','Число таких строк','Общее превышение','Для отрицательных значений доступного количества смени знак. Нули не включай в подсчёт.'],
 ['Последний щит','Возьми все строки «Сборка». Исключи строки с резервом выше остатка. Для каждой оставшейся строки с доступным количеством меньше 20 закажи недостающее до 20.','Строк с положительным заказом','Всего единиц к заказу','Доступное количество должно быть от 0 до 19 включительно. В каждой строке вычти его из 20.']]}
]
function monster(j){
 const rows=j?[
 '...a...............a...','..af....g.....g....fa..','.aff...ag.....ga...ffa.','affm..aafaaaaafaa..mffa','afmm..afffffffffа..mmfa','amm..afggfffffggfa..mma','am...afwggfffgwwfa...ma','a..aaaffffffffффfaaа..a','..afffamgggggggmafffa..','.afma.amwmmmmmwma.amfa.','.ama..ammmgggmmma..ama.','..a...afgggggggfa...a..','.....affmmgggmmffa.....','....affa..fff..affa....','...gggga..afa..agggg...','..........aaa..........'
 ]:[
 '.......t.......t.......','......ttt.....ttt......','......ltssssssstl......','....llsmmlllllmmssl....','...lltmmsssssssmmttl...','..ssstmsswwswwssmtsss..','.ltlltmsswwswwssmtlltl.','ltttttlmmmmmmmmmItttttl','ttmmssttllltlllttssmmtt','mms..stmmlwgw lmmts..smm','sltl.smsmlggglmsms.ltls','lttt.smmmlwgw lmmms.tttl','tmmm..ttmmlllmmtt..mmmt','mmm...ssstttttsss...mmm','......lltss.sstll......','.....ttttt...ttttt.....','.....mmmmm...mmmmm.....']
 const colors={l:'#90c4c0',t:'#508399',s:'#142039',m:'#343752',w:'#fffdd1',g:j?'#ffcd55':'#5cffdb',a:'#8e3542',f:'#f36c37'}
 return '<svg class="monster" viewBox="0 0 23 18" shape-rendering="crispEdges" aria-hidden="true">'+rows.map((row,y)=>[...row.replaceAll(' ','').replaceAll('а','a').replaceAll('ф','f').replace('I','l')].map((x,i)=>colors[x]?`<rect x="${i}" y="${y}" width="1" height="1" fill="${colors[x]}"/>`:'').join('')).join('')+'</svg>'
}
function arena(){
 return gameMenu()+`<h1>Арена</h1><p class="rules">Три удара до победы. Верная пара чисел снимает часть здоровья босса, ошибка стоит одного сердца. Время не ограничено.</p>
 <div class="raidlist">${raids.map((b,j)=>`<section class="panel"><div class="enemy e${j}">${monster(j)}</div><div class="pad"><div class="flex"><strong>${b.topic}</strong><span>${purchases.includes(8+j)?'✓ Побеждён':coin+' 100 за победу'}</span></div><h2>${b.name}</h2><p>${b.story}</p>${btn(purchases.includes(8+j)?'Повторить без награды':'Начать бой','fight('+j+')')}</div></section>`).join('')}</div><p class="rules">Бои доступны сразу. Рекомендуем сначала пройти уроки курса. При поражении можно начать заново с той же книгой. Монеты сохранятся.</p>`
}
function fight(j){battle={j,round:0,hp:3,feedback:'',win:false,values:[],waiting:false};go(8,j)}
function duel(){
 if(!battle||battle.j!==id||id>1){battle={j:id===1?1:0,round:0,hp:3,feedback:'',win:false,values:[],waiting:false}}
 const {j,round,hp,feedback,win,waiting}=battle,b=raids[j],t=b.turns[round],clear=round===3
 return gameMenu()+`<div class="flex"><h1>${b.name}</h1><a class="btn" href="Boss_${b.file}.xlsx" download>${icon(12)}Скачать задание · XLSX</a></div>
 <div class="enemy pit e${j} ${clear?'fallen':''}"><div><strong>Следопыт</strong><span class="hp" aria-label="Здоровье героя ${hp} из 3">${'♥'.repeat(hp)+'♡'.repeat(3-hp)}</span>${fox(dress(totals()),-1,true)}</div><div><strong>${b.name}</strong><span class="hp" aria-label="Здоровье босса ${3-round} из 3">${'♥'.repeat(3-round)+'♡'.repeat(round)}</span>${monster(j)}</div></div>
 <section class="panel pad"><div aria-live="polite" class="${feedback?hp&&(!t||!feedback.includes('Ошибка'))?'check':'warn':''}">${feedback}</div>
 ${clear||!hp?`<h2>${!hp?'Бой окончен':'Победа!'}</h2><p>${hp?'Все три расчёта верны.':'Исправь расчёты и попробуй снова. Твои монеты на месте.'}</p><div class="actions">${waiting?'Сохраняю награду…':hp&&!win?btn('Повторить сохранение','collectVictory()'):hp?btn('В лавку','go(6)'):btn('Новый бой','restart()')}${btn('На арену','go(7)','')}</div>`:
 `<p>${b.topic} · Раунд ${round+1} из 3</p><h2>${t[0]}</h2><p>${t[1]}</p>
 <form onsubmit="strike(event)" class="strike"><label>${t[2]}<input name="first" type="number" step="1" required></label><label>${t[3]}<input name="second" type="number" step="1" required></label><button class="btn primary">Атаковать</button></form>
 <details><summary>Подсказка</summary><p>${t[4]}</p></details>`}</section>`
}
function restart(){battle=null;main.innerHTML=duel()}
function strike(e){
 e.preventDefault()
 const b=battle;if(!b||b.waiting||b.round>=3||!b.hp)return
 const values=['first','second'].map(k=>e.target.elements[k].valueAsNumber)
 const errors=values.map((v,k)=>v!==bossKeys[b.j][b.round][k]?k+1:0).filter(Boolean)
 if(errors.length){b.hp--;b.feedback='Ошибка · '+(errors.length===2?'проверь оба значения':'проверь поле № '+errors[0])+'. Потеряно одно сердце.'}
 else{b.values.push(...values);b.round++;b.feedback='Точный удар! Босс потерял одно сердце.'}
 main.innerHTML=duel()
 if(errors.length&&b.hp){main.querySelectorAll('.strike input').forEach((input,i)=>{input.value=values[i];if(errors.includes(i+1))input.setAttribute('aria-invalid','true')})}
 const target=main.querySelector('.pit');target.classList.add(errors.length?'hurt':'hit');target.scrollIntoView({block:'nearest'})
 if(b.round===3)collectVictory()
}
async function collectVictory(){
 const b=battle;if(!b||b.waiting||b.win||b.round!==3)return
 b.waiting=true;main.innerHTML=duel()
 try{
 const result=await claim(8+b.j,b.values)
 b.win=result==='owned'||result==='ok'
 b.feedback=result==='ok'?'Первая победа · +100 монет':b.win?'Награда за этого босса уже получена.':'Не удалось сохранить награду.'
 }catch{b.feedback='Нет подтверждения от сервера. Проверь соединение и повтори сохранение.'}
 b.waiting=false
 if(page===8&&battle===b)main.innerHTML=duel()
}
