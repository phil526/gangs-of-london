const oldKey='gangs-of-london.time-of-day'
const key=oldKey+'.v2'
const modes=[
 ['day','Daytime','<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'],
 ['evening','Evening','<path d="M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 3v3M4 7l2 2m12 0 2-2M2 12h1m18 0h1"/>'],
 ['night','Night','<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>'],
 ['random','Random','<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.4 5-3.5M14 9.5C15.5 7.4 17 6 19 6h2m-3-3 3 3-3 3"/>']
]
export function loadTimes(times){
 try{
   let saved=JSON.parse(localStorage.getItem(key))
   if(!Array.isArray(saved)){
     // The old save wrote every preset when just one district changed.
     // Import only departures from the original day / Chinatown night defaults.
     const old=JSON.parse(localStorage.getItem(oldKey))
     if(Array.isArray(old))saved=old.map((v,i)=>v===(i===3?'night':'day')?null:v)
   }
   if(!Array.isArray(saved)){
     // Version 1.28 only offered the choice at Camden Vale.
     const station=localStorage.getItem('gangs-of-london.station-lighting')
     saved=[]
     saved[2]=station==='bright'?'day':station
   }
   times.forEach((_,i)=>{
     if(modes.some(([id])=>id===saved[i]))times[i]=saved[i]
   })
 }catch{}
}
export function saveTimes(times){
 try{localStorage.setItem(key,JSON.stringify(times))}catch{}
}

// Settings and the departure card share the same four buttons. The caller
// refreshes their selection whenever the player switches districts.
export function bindTimeOfDay(container,choose){
 container.setAttribute('role','group')
 container.setAttribute('aria-label','Time of day')
 container.innerHTML=modes.map(([id,label,icon])=>`<button data-mode="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${label}</button>`).join('')
 const buttons=[...container.children]
 function select(mode){
   for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.mode===mode)
 }
 buttons.forEach((b,i)=>{
   b.onclick=()=>{choose(b.dataset.mode);select(b.dataset.mode)}
   b.onkeydown=e=>{
     if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
     e.preventDefault()
     const next=buttons[(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length]
     next.focus();next.click()
   }
 })
 return select
}
