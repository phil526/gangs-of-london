const key='gangs-of-london.station-lighting'
const modes=[
 ['bright','Bright','<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'],
 ['evening','Evening','<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>'],
 ['random','Random','<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.4 5-3.5M14 9.5C15.5 7.4 17 6 19 6h2m-3-3 3 3-3 3"/>']
]
export function savedStationLighting(){
 try{
   const saved=localStorage.getItem(key)
   if(modes.some(([id])=>id===saved))return saved
 }catch{}
 return 'bright'
}
export function saveStationLighting(mode){
 try{localStorage.setItem(key,mode)}catch{}
}

// The global settings and Camden Vale's departure card share one preference.
export function bindStationLighting(container,settings,choose){
 container.setAttribute('role','group')
 container.setAttribute('aria-label','Camden Vale lighting')
 container.innerHTML=modes.map(([id,label,icon])=>`<button data-mode="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${label}</button>`).join('')
 const buttons=[...container.children]
 function select(mode){
   for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.mode===mode)
 }
 select(settings.stationLighting)
 buttons.forEach((b,i)=>{
   b.onclick=()=>{choose(b.dataset.mode);select(b.dataset.mode)}
   b.onkeydown=e=>{
     if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
     e.preventDefault()
     const next=buttons[(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length]
     next.focus();next.click()
   }
 })
}
