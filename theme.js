(()=>{
 const pref='practice.theme',system=matchMedia('(prefers-color-scheme: dark)')
 const options={light:['Светлая','M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'],dark:['Тёмная','M20.7 14.3A9 9 0 0 1 9.7 3.3a9 9 0 1 0 11 11ZM17 3v6m-3-3h6'],system:['Как в системе','M3 4h18v13H3zM12 17v3m-5 0h10']}
 let selected='dark',toggle,pop
 function apply(value){
 selected=Object.hasOwn(options,value)?value:'dark'
 const actual=selected==='system'?(system.matches?'dark':'light'):selected
 document.documentElement.dataset.theme=actual
 document.querySelector('meta[name=theme-color]').content=actual==='dark'?'#101820':'#f5f8f7'
 if(toggle){
 toggle.innerHTML=picture(selected)
 toggle.title='Тема · '+options[selected][0]
 pop.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===selected)))
 }
 }
 function picture(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+options[k][1]+'"/></svg>'}
 try{apply(localStorage.getItem(pref))}catch{apply('dark')}
 system.addEventListener('change',()=>{if(selected==='system')apply(selected)})
 window.addEventListener('storage',e=>{if(e.key===pref)apply(e.newValue)})
 document.addEventListener('DOMContentLoaded',()=>{
 toggle=document.getElementById('mode');pop=document.getElementById('modes')
 pop.innerHTML='<strong>Оформление</strong>'+Object.keys(options).map(k=>'<button type="button" data-mode="'+k+'">'+picture(k)+options[k][0]+'</button>').join('')
 const show=open=>{pop.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
 apply(selected)
 toggle.onclick=()=>show(pop.hidden)
 pop.onclick=e=>{const b=e.target.closest('button');if(!b)return;apply(b.dataset.mode);try{localStorage.setItem(pref,selected);if(!user)portable.touch()}catch{}show(false);toggle.focus({preventScroll:true})}
 document.addEventListener('click',e=>{if(!e.target.closest('#appearance'))show(false)})
 document.addEventListener('keydown',e=>{if(!pop.hidden&&e.key==='Escape'){show(false);toggle.focus()}})
 document.getElementById('appearance').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))show(false)})
 })
})()
