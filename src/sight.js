// The crosshair is this player's own display choice. It never reaches a shot,
// the room, or another player's screen, and a progress reset leaves it alone.
const key='gangs-of-london.crosshair'
export const sights=[['red_circle','Red Circle'],['lined_target','Lined Target']]
let current=sights[0][0]
const valid=id=>sights.some(([name])=>name===id)
function show(){document.body.dataset.sight=current}
try{const saved=localStorage.getItem(key);if(valid(saved))current=saved}catch{}
show()
const art={
 red_circle:'<circle cx="16" cy="16" r="10" fill="none" stroke="#ff4942" stroke-width="2"/><circle cx="16" cy="16" r="2" fill="#ff4942"/>',
 lined_target:'<path d="M16 3v6M16 23v6M3 16h6M23 16h6" stroke="#fff" stroke-width="2" fill="none"/><circle cx="16" cy="16" r="1.4" fill="#fff"/>'
}
export const sightRow='<section class="sightRow"><span>Crosshair</span><div id="sightPick" role="group" aria-label="Crosshair"></div></section>'
export function bindSight(container,beep){
 container.innerHTML=sights.map(([id,label])=>'<button type="button" data-sight="'+id+'"><svg viewBox="0 0 32 32" aria-hidden="true">'+art[id]+'</svg>'+label+'</button>').join('')
 const buttons=[...container.children]
 const mark=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.sight===current))
 buttons.forEach((b,i)=>{
   b.onclick=()=>{
     current=b.dataset.sight;show();mark();beep?.()
     try{localStorage.setItem(key,current)}catch{}
   }
   b.onkeydown=e=>{
     if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
     e.preventDefault()
     const next=buttons[(i+1)%2];next.focus();next.click()
   }
 })
 mark()
}
