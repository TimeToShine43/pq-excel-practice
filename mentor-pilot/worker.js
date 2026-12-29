// WebLLM 0.2.89 official npm bytes, verified by SHA-256, imported only in this dedicated Worker.
// Prompts are accepted after all model artifact loading and network access is disabled.
const runtime='https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/lib/index.js';
const runtimeSHA='2655840c7eb90cd8b310a3e3394a91fae30d20012fd8274e9291d688e88325b5';
const modelId='Qwen2.5-3B-Instruct-q4f16_1-MLC';
const modelRoot='https://huggingface.co/mlc-ai/'+modelId+'/resolve/7690aaaa46df36b1be0fe93b9c9abac0497eff6c/';
const wasm='https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/031aa891fe09882276f106a580f29161fc1968e2/web-llm-models/v0_2_87/base/Qwen2.5-3B-Instruct-q4f16_1_cs1k-webgpu.wasm';
let engine=null,ready=false,busy=false,started=false;
const originalFetch=globalThis.fetch.bind(globalThis);
function allowedURL(input){const s=typeof input==='string'?input:input instanceof URL?input.href:input?.url||'';return s===runtime||s===wasm||s.startsWith(modelRoot)||s.startsWith('data:')||s.startsWith('blob:')}
globalThis.fetch=(input,init)=>{if(ready||!allowedURL(input))return Promise.reject(new Error('Network disabled for mentor'));let method=init?.method||(typeof input==='object'&&input?.method)||'GET';if(!['GET','HEAD'].includes(method.toUpperCase()))return Promise.reject(new Error('Only artifact reads allowed'));return originalFetch(input,{...init,credentials:'omit',referrerPolicy:'no-referrer'})};
const originalOpen=XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open=function(method,url,...args){if(ready||!allowedURL(String(url))||!['GET','HEAD'].includes(String(method).toUpperCase()))throw new Error('Network disabled for mentor');return originalOpen.call(this,method,url,...args)};
globalThis.WebSocket=class{constructor(){throw new Error('No socket')}}; globalThis.EventSource=class{constructor(){throw new Error('No events')}};
function send(type,extra={}){postMessage({type,...extra})}
async function load(){
 if(started)return;started=true;
 try{
  send('progress',{progress:0});
  const response=await fetch(runtime);if(!response.ok)throw Error('Runtime download failed');
  const bytes=await response.arrayBuffer();
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
  if(sha!==runtimeSHA)throw Error('Runtime checksum mismatch');
  const url=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
  let lib;try{lib=await import(url)}finally{URL.revokeObjectURL(url)}
  const base=lib.prebuiltAppConfig.model_list.find(m=>m.model_id===modelId);
  if(!base)throw Error('Pinned model missing from package');
  const cfg={cacheBackend:'cache',model_list:[{...base,model:modelRoot,model_lib:wasm,overrides:{...base.overrides,context_window_size:2048}}]};
  engine=await lib.CreateMLCEngine(modelId,{appConfig:cfg,logLevel:'ERROR',initProgressCallback:p=>send('progress',{progress:Number(p.progress)||0})});
  ready=true;send('ready');
 }catch(e){send('failed',{message:'Модель не загрузилась. Сеть, память или WebGPU могут быть недоступны.'})}
}
async function ask(msg){
 if(!ready||busy||!engine||!Array.isArray(msg.messages))return;
 busy=true;
 try{
  const result=await engine.chat.completions.create({messages:msg.messages,max_tokens:240,temperature:0.2,stream:false});
  const text=result?.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())throw Error('Empty output');
  send('answer',{id:msg.id,text:text.slice(0,2000)});
 }catch(e){send('failed',{message:'Локальная модель не смогла ответить. Включены обычные подсказки.'})}finally{busy=false}
}
onmessage=e=>{if(e.data?.type==='load')load();else if(e.data?.type==='ask')ask(e.data)};
