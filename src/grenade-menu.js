import {kit,GRENADE,STUN_GRENADE,SMOKE_GRENADE} from './kit.js'
import {chooseTactical,matchCapacity,owns,tactical} from './progression.js'

// Both menus edit the local player's preference, never the host's rules.
export function bindGrenades(row,beep){
 const icon=(slot,box)=>`<svg viewBox="${box} 0 ${100-box*2} 30" aria-hidden="true"><path fill-rule="evenodd" d="${kit[slot].icon}"/></svg>`
 const options=[STUN_GRENADE,SMOKE_GRENADE]
 const frag=matchCapacity(GRENADE)
 row.setAttribute('role','group')
 row.setAttribute('aria-label',frag+' frag grenades per life. Choose stun or smoke.')
 row.innerHTML=`<span>${icon(GRENADE,14)}${frag}× FRAG</span><b>+</b>`+
   options.map((slot,i)=>{
     const name=i?'Smoke':'Stun',upgraded=owns(slot),count=upgraded?kit[slot].capacity:1
     const description=count+' '+name.toLowerCase()+' grenade'+(upgraded?'s · Bossman’s upgrade always equipped':' per life')
     return `<button id="choose${name}" style="--item:${kit[slot].colour}" aria-label="${description}" title="${description}">
       ${upgraded?'<i aria-hidden="true">✓</i>':icon(slot,18)}${count}× ${name.toUpperCase()}</button>`
   }).join('')
 const buttons=[...row.querySelectorAll('button')]
 function sync(){
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',options[i]===tactical))
 }
 buttons.forEach((b,i)=>{
   b.onclick=()=>{chooseTactical(options[i]);sync();beep()}
   b.onkeydown=e=>{
     if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
     e.preventDefault()
     const next=buttons[Number(e.key==='ArrowRight')]
     next.click();next.focus()
   }
 })
 sync()
}
