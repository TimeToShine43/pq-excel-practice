/* Explicit, local-only preparation. Does not read progress, private art or account data. */
(()=>{
'use strict';
const worker=new URL('offline-worker.js',document.currentScript.src),scope=new URL('./',worker);
const prefix='lw-offline:'+scope.href+':';
const supported=globalThis.isSecureContext&&'serviceWorker' in navigator&&'caches' in globalThis&&/^https?:$/.test(location.protocol);
let busy=false,notice='',prepared=false,epoch=0;
const own=reg=>!!reg&&reg.scope===scope.href&&[reg.active,reg.waiting,reg.installing].some(w=>w?.scriptURL===worker.href);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function query(reg,rebuild=false){
 if(!own(reg)||!reg.active||reg.active.scriptURL!==worker.href)return null;
 return new Promise(resolve=>{
  const chan=new MessageChannel(),done=value=>{clearTimeout(timer);chan.port1.close();resolve(value)},timer=setTimeout(()=>done(null),rebuild?60000:2000);
  chan.port1.onmessage=e=>done(e.data);
  try{reg.active.postMessage({type:rebuild?'LW_OFFLINE_REBUILD':'LW_OFFLINE_STATUS'},[chan.port2])}catch{done(null)}
 });
}
function paint(){
 const panel=document.getElementById('offlinePack');if(!panel)return;
 const [prepare,remove]=panel.querySelectorAll('button');
 prepare.disabled=!supported||busy;prepare.textContent=prepared?'Обновить офлайн-копию':'Подготовить работу без сети';
 remove.hidden=!prepared;remove.disabled=busy;
 panel.querySelector('[role=status]').textContent=notice;
}
async function inspect(){
 if(!supported||busy)return;
 const turn=++epoch;
 try{
  const result=await query(await navigator.serviceWorker.getRegistration(scope.href));
  if(turn!==epoch||busy)return;
  prepared=!!result?.ok;
  notice=prepared?'Офлайн-копия готова: '+result.files+' публичных файлов.':'Офлайн-копия ещё не подготовлена.';
 }catch{if(turn!==epoch||busy)return;prepared=false;notice='Проверить офлайн-копию не удалось.'}
 paint();
}
async function prepare(){
 if(!supported||busy)return;
 busy=true;epoch++;notice='Сохраняю учебные материалы. Пока не отключай интернет…';paint();
 try{
  let reg=await navigator.serviceWorker.getRegistration(scope.href);
  if(reg&&reg.scope===scope.href&&!own(reg))throw Error('conflicting worker');
  if(!own(reg))reg=await navigator.serviceWorker.register(worker.href,{scope:scope.pathname,updateViaCache:'none'});
  else await reg.update();
  let snapshot=null;
  for(let n=0;n<240;n++){
   if(!reg.installing&&!reg.waiting&&reg.active){
    snapshot=await query(reg);
    if(snapshot?.ok)break;
    snapshot=await query(reg,true);if(!snapshot?.ok)throw Error('rebuild failed');break;
   }
   if(!reg.installing&&!reg.waiting&&!reg.active)throw Error('install failed');
   await wait(250);
  }
  if(!snapshot?.ok)throw Error('not ready');
  prepared=true;notice='Офлайн-копия готова: '+snapshot.files+' публичных файлов. Можно отключить интернет.';
 }catch{notice='Не удалось подготовить копию. Проверь интернет и свободное место. Прогресс не изменён.';try{prepared=!!(await query(await navigator.serviceWorker.getRegistration(scope.href)))?.ok}catch{prepared=false}}
 finally{busy=false;paint()}
}
async function remove(){
 if(!supported||busy)return;
 busy=true;epoch++;paint();
 try{
  const reg=await navigator.serviceWorker.getRegistration(scope.href);
  if(own(reg))await reg.unregister();
  await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)).map(k=>caches.delete(k)));
  prepared=false;notice='Офлайн-копия удалена. Твой прогресс и изображения не изменены.';
 }catch{notice='Не удалось удалить офлайн-копию. Прогресс не изменён.'}
 finally{busy=false;paint()}
}
function mount(){
 const host=document.querySelector('main .copyBox.paper');
 if(!host||host.querySelector('#offlinePack'))return;
 const panel=document.createElement('section');panel.id='offlinePack';panel.className='offlinePack';
 panel.setAttribute('aria-labelledby','offlineTitle');
 panel.innerHTML='<h3 id="offlineTitle">Работа без интернета</h3><p>Сохрани заранее сайт, подсказки, учебные книги и печатные памятки в этом браузере. Обычный наставник доступен без сети. Вход и синхронизация требуют интернета; при перезагрузке без сети откроется гостевой профиль. Чтобы продолжить отметки аккаунта на другом устройстве, заранее скачай JSON и восстанови его у гостя. Личный арт и веса ИИ не входят в копию.</p><div class="actions"><button type="button" class="btn"></button><button type="button" class="btn" hidden>Удалить офлайн-копию</button></div><p role="status" aria-live="polite"></p>';
 const [a,b]=panel.querySelectorAll('button');a.onclick=prepare;b.onclick=remove;host.append(panel);
 if(!supported)notice='Подготовка доступна на HTTPS-сайте или локальном HTTP-превью. Скачай нужные книги и памятки отдельно.';
 paint();inspect();
}
new MutationObserver(mount).observe(document.querySelector('main'),{childList:true});
mount();
})();
