/* Offline pack: explicitly prepared public static files only. Bump VERSION and
   update FILES with each release that changes the public application. */
'use strict';
const VERSION='3.8.10';
const scope=new URL(self.registration.scope);
const PREFIX='lw-offline:'+scope.href+':';
const CACHE=PREFIX+VERSION;
const FILES=Object.freeze([
  "index.html",
  "novel38/style.css?v=2",
  "novel38/ui.js?v=4",
  "private-art-sync.js?v=1",
  "theme.js",
  "style.css",
  "game.css",
  "arena.css",
  "learning.css",
  "theme.css",
  "coach.css",
  "trainer.css",
  "classroom.css",
  "goal.css",
  "campaign.css",
  "studio.css?v=52",
  "advanced.css?v=55",
  "world.css?v=13",
  "lab23.css?v=1",
  "mini24.css?v=5",
  "results.js",
  "lessons.js?v=33",
  "config.js",
  "excel.js?v=1",
  "cloud.js?v=4",
  "fox.js",
  "game.js?v=54",
  "keys.js",
  "office33.css?v=3",
  "office33.js?v=3",
  "arena.js?v=1",
  "cases.js",
  "study.js?v=34",
  "transfer-progress.js?v=1",
  "pivot-cases.js?v=2",
  "pivot.js?v=36",
  "sql-data.js?v=3",
  "lab.js?v=60",
  "project-data.js",
  "project.js?v=35",
  "journal.js?v=53",
  "backup.js?v=59",
  "guest-migration-local.js?v=1",
  "guest-migration.js?v=1",
  "coach.js?v=58",
  "samples.js",
  "formula301.js?v=1",
  "formula25.js?v=3",
  "ribbon.js?v=2",
  "guide.js?v=57",
  "assignments.js",
  "factory.js?v=40",
  "lab23-state.js?v=1",
  "mini24-data.js?v=1",
  "mini24-state.js?v=1",
  "reconcile25.js?v=3",
  "team32.js?v=1",
  "novel38/data.js?v=3",
  "mentor.js?v=64",
  "trainer.js?v=55",
  "city31.js?v=1",
  "campaign.js?v=56",
  "goal.js?v=53",
  "fflate.js",
  "book.js?v=52",
  "assessment.js",
  "academy.js?v=52",
  "desk.js?v=3",
  "extension.js?v=4",
  "diploma.js?v=2",
  "expedition.js",
  "advanced-data.js",
  "advanced-help.js?v=4",
  "advanced.js?v=60",
  "recall-data.js",
  "recall.js",
  "city-art.js?v=1",
  "art-pack.js?v=2",
  "career34.css?v=1",
  "career34.js?v=1",
  "world.js?v=20",
  "skill-catalog.js?v=1",
  "product.js?v=10",
  "lab23-validator.js?v=2",
  "lab23-data.js?v=1",
  "lab23-ui.js?v=3",
  "mini24-ui.js?v=5",
  "folder26.js?v=1",
  "model27-data.js?v=1",
  "model27.js?v=3",
  "portfolio28.js?v=1",
  "city29.js?v=1",
  "pilot30.css?v=1",
  "ui35/panel.css?v=1",
  "design35b.css?v=1",
  "design35b-practice.css",
  "design35b-route.css",
  "learn35/data.js?v=1",
  "learn35/check.js?v=1",
  "ui35/panel.js?v=1",
  "pilot30.js?v=5",
  "app.js?v=64",
  "mentor-pilot/pilot.css?v=1",
  "mentor-pilot/rules.js?v=2",
  "english37/style.css?v=1",
  "english37/data.js?v=1",
  "interview37e1/style.css?v=1",
  "interview37e1/data.js?v=1",
  "english37/ui.js?v=4",
  "mentor-pilot/ui.js?v=5",
  "polish37e2.css?v=1",
  "offline-ui.js?v=3.8.10",
  "workbook-worker.js",
  "workbook-worker.js?v=25",
  "factory.js",
  "query-worker.js?v=59",
  "sql-wasm.js",
  "sql-wasm.wasm",
  "mentor-pilot/worker.js",
  "art.svg",
  "novel38/studio.webp",
  "novel38/week.webp",
  "novel38/details.webp",
  "novel38/concert.webp",
  "office33-room.webp",
  "pq-2016.html",
  "Boss_PQ.xlsx",
  "Boss_XL.xlsx",
  "Case_01.xlsx",
  "Case_02.xlsx",
  "Case_03.xlsx",
  "Case_04.xlsx",
  "Case_05.xlsx",
  "Case_06.xlsx",
  "Excel_01.xlsx",
  "Excel_02.xlsx",
  "Excel_03.xlsx",
  "Excel_04.xlsx",
  "Excel_05.xlsx",
  "Excel_06.xlsx",
  "Practice_PQ_1.xlsx",
  "Practice_PQ_2.xlsx",
  "Practice_PQ_3.xlsx",
  "Practice_PQ_4.xlsx",
  "Practice_PQ_5.xlsx",
  "Practice_PQ_6.xlsx",
  "Practice_XL_1.xlsx",
  "Practice_XL_2.xlsx",
  "Practice_XL_3.xlsx",
  "Practice_XL_4.xlsx",
  "Practice_XL_5.xlsx",
  "Practice_XL_6.xlsx",
  "lab23/a1.csv",
  "lab23/a2.csv",
  "lab23/b1.csv",
  "lab23/b2.csv",
  "lab23/draft.csv",
  "lab23/purposes.csv",
  "lab23/clean.html",
  "lab23/explain.html",
  "lab23/intake.html",
  "lab23/reconcile.html",
  "lab23/refresh.html",
  "ui35/diagrams/pq-rename.svg",
  "ui35/diagrams/pq-trim.svg",
  "ui35/diagrams/pq-upper.svg",
  "ui35/diagrams/xl-number.svg",
  "ui35/diagrams/xl-space.svg",
  "ui35/diagrams/xl-upper.svg"
]);
const urls=FILES.map(file=>new URL(file,scope).href);
const allowed=new Set(urls);
const index=new URL('index.html',scope).href;
async function usable(url){
 try{
  const response=await caches.match(url,{cacheName:CACHE});
  if(!response?.ok||response.redirected)return false;
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(!bytes.length)return false;
  const path=new URL(url).pathname;
  // A captive portal can return HTML with HTTP 200 instead of a workbook or script.
  const head=new TextDecoder().decode(bytes.subarray(0,512)).trimStart();
  if(path.endsWith('.xlsx'))return head.startsWith('PK\x03\x04')&&bytes.length>22&&bytes[bytes.length-22]===80&&bytes[bytes.length-21]===75;
  if(path.endsWith('.wasm'))return head.startsWith('\x00asm\x01\x00\x00\x00');
  if(path.endsWith('.webp'))return bytes.length>=12&&head.startsWith('RIFF')&&bytes[8]===87&&bytes[9]===69&&bytes[10]===66&&bytes[11]===80;
  if(path.endsWith('.svg'))return /<svg[\s>]/i.test(head);
  if(path.endsWith('.html'))return /^<!doctype html>/i.test(head)&&(url!==index||new TextDecoder().decode(bytes).includes('offline-ui.js?v='+VERSION+'"'));
  if(path.endsWith('.csv'))return !head.startsWith('<')&&head.includes(';');
  return !!head&&!head.startsWith('<');
 }catch{return false}
}
async function countFiles(){
 let total=0;
 for(let start=0;start<urls.length;start+=16){
  const checks=await Promise.all(urls.slice(start,start+16).map(usable));
  total+=checks.filter(Boolean).length;
 }
 return total;
}
async function fillSnapshot(){
 const cache=await caches.open(CACHE);
 // Atomic addAll rejects a failed/missing file. No login, cookies, redirect,
 // query-text, remote model or runtime response ever enters this snapshot.
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload',credentials:'omit',redirect:'error'})));
 if(await countFiles()!==urls.length)throw Error('Incomplete offline files');
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try{await fillSnapshot()}catch(err){await caches.delete(CACHE);throw err}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Claim first, then retire older snapshots; old controllers must not reopen them.
 await self.clients.claim();
 await Promise.all((await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==scope.origin||req.headers.has('authorization')||req.headers.has('range'))return;
 const main=req.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL('index.html',scope).pathname);
 if(!main&&!allowed.has(req.url))return;
 event.respondWith((async()=>{
  // Always prefer live files; never write arbitrary browsing responses to cache.
  try{return await fetch(req)}catch(err){
   const saved=await caches.match(main?index:req.url,{cacheName:CACHE});
   if(saved)return saved;
   throw err;
  }
 })());
});
self.addEventListener('message',event=>{
 if(!['LW_OFFLINE_STATUS','LW_OFFLINE_REBUILD'].includes(event.data?.type)||!event.ports[0]||!event.source?.url?.startsWith(scope.href))return;
 event.waitUntil((async()=>{
  if(event.data.type==='LW_OFFLINE_REBUILD')try{await fillSnapshot()}catch{event.ports[0].postMessage({ok:false,files:0,version:VERSION});return}
  const keys=await caches.keys();
  if(!keys.includes(CACHE)){event.ports[0].postMessage({ok:false,files:0,version:VERSION});return}
  // CacheStorage.match does not recreate a removed cache while an old status
  // request is completing concurrently with a version activation.
  const count=await countFiles();
  event.ports[0].postMessage({ok:count===urls.length,files:count,version:VERSION});
 })());
});
