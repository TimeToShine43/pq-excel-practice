const recall=(()=>{
 const intervals=[1,3,7,14,30],route=()=>/^#recall\/(?:[1-9]|[1-3][0-9]|4[0-4])$/.test(location.hash)
 const index=()=>+location.hash.split('/')[1]-1,path=i=>'#recall/'+(i+1),esc=guide.escape
 const initial=()=>Array.from({length:44},()=>[0,0,0,0,-1])
 // rank, due day, correct answers, errors, latest table submission score
 function apply(v,i,score,ok){const r=v.recall[i];r[4]=score;if(ok&&!r[1])r[1]=mentor.today()+1}
 function ranked(v=mentor.read()){
  const today=mentor.today()
  return v.advanced.map((a,i)=>({i,a,r:v.recall[i],due:v.recall[i][1]||a[4]+1})).filter(x=>x.a[0]).sort((a,b)=>(a.due<=today?0:1)-(b.due<=today?0:1)||a.due-b.due||b.r[3]-a.r[3]||a.a[3]-b.a[3])
 }
 function due(){return ranked().filter(x=>x.due<=mentor.today())}
 function nudge(){
  const q=due()
  return q.length?'<a class="mentorEntry recallNudge" href="'+path(q[0].i)+'"><span><strong>Закрепи навык · '+q.length+' к повторению</strong><small>'+esc(advanced.title(q[0].i))+' · 1 мин</small></span> →</a>':''
 }
 function panel(){
  const q=ranked(),n=due().length
  return '<section class="paper zone"><h2>Повторение продвинутых уроков</h2><p>'+ (q.length?'Сегодня доступно '+n+' из '+q.length+' контрольных вопросов. Они проверяют понимание на маленьких новых ситуациях.':'После первого продвинутого урока здесь появится контрольный вопрос.') +'</p>'+q.map(x=>'<a class="scheduleRow" href="'+path(x.i)+'"><span>'+esc(advanced.title(x.i))+'<small>Закрепление '+x.r[0]+' из 5 · ошибок '+x.r[3]+'</small></span><b>'+(x.due<=mentor.today()?'Повторить':new Date(x.due*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'short'}))+'</b></a>').join('')+'</section>'
 }
 function errors(){
  const v=mentor.read(),q=v.advanced.map((a,i)=>({a,i,r:v.recall[i]})).filter(x=>x.a[1])
  if(!q.length)return ''
  return '<details class="paper zone"><summary>Продвинутые задачи · история проверок</summary>'+q.map(x=>'<a class="scheduleRow" href="#advanced/'+(x.i+1)+'"><span>'+esc(advanced.title(x.i))+'<small>Попыток '+x.a[1]+' · '+(x.a[2]?'С подсказками':'Без подсказок')+'</small></span><b>'+x.a[3]+'% → '+(x.r[4]<0?'—':x.r[4]+'%')+' · '+(x.a[0]?x.r[4]>=0&&x.r[4]<100?'Сдано ранее · последняя проверка с ошибками':'Сдано':'Нужна проверка')+'</b></a>').join('')+'</details>'
 }
 function checkpoint(i){return recallData[i]?.[5]||''}
 function show(){
  const i=index(),v=mentor.read(),q=recallData[i],a=v.advanced[i],r=v.recall[i]
  if(!a[0])return '<section class="paper zone"><h1>Сначала пройди урок</h1><a href="#home/0">К маршруту →</a></section>'
  const offset=(i+r[2]+r[3])%3,order=[0,1,2].map(j=>(j+offset)%3)
  return `<section class="paper zone recallCard"><div class="crumb"><a href="#trainer/repeat">Повторение</a> → ${esc(advanced.title(i))}</div><div class="meta">1 минута · контрольный вопрос</div><h1>${esc(q[0])}</h1><div class="recallOptions">${order.map(j=>'<button class="btn" onclick="recall.answer('+i+','+j+',this)">'+esc(q[j+1])+'</button>').join('')}</div><div id="recallFeedback" role="status"></div><div class="actions"><a href="#advanced/${i+1}">Вернуться к практическому заданию →</a></div></section>`
 }
 function answer(i,n,button){
  if(i!==index()||!mentor.read().advanced[i][0]||button.disabled)return
  const v=mentor.read(),r=v.recall[i],ok=n===0,today=mentor.today(),d=r[1]||v.advanced[i][4]+1
  if(ok){r[2]++;if(d<=today){r[0]=Math.min(5,r[0]+1);r[1]=today+intervals[r[0]-1]}}
  else {r[3]++;r[0]=0;r[1]=today+1}
  if(!mentor.write(v)){document.getElementById('recallFeedback').textContent='Не удалось сохранить ответ.';return}
  document.querySelectorAll('.recallOptions button').forEach(b=>b.disabled=true);button.classList.add(ok?'right':'wrong')
  const next=due().find(x=>x.i!==i)
  const f=document.getElementById('recallFeedback');f.className=ok?'check':'warn'
  f.innerHTML='<b>'+(ok?'Верно.':'Не совсем. Ответ: '+esc(recallData[i][1]))+'</b><p>'+esc(recallData[i][4])+'</p><p>'+(ok&&d<=today?'Следующая проверка через '+intervals[r[0]-1]+' дн.':ok?'Досрочное повторение. Дата следующей проверки не изменена.':'Повторим завтра.')+'</p><a class="btn primary" href="'+(next?path(next.i):'#trainer/repeat')+'">'+(next?'Следующий вопрос':'К повторениям')+' →</a>'
 }
 return {initial,route,show,answer,apply,nudge,panel,errors,checkpoint}
})()
