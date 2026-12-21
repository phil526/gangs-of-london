// Extra grenades for the next round. Shares the look of Bossman's, but these
// are used up: whatever is left goes when the round ends.
import {kit,STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE} from './kit.js'
import {cash,money,supplied,supplyCap,supplyPrice,buySupply,unlocked} from './progression.js'
import {required} from './ranks.js'
import {saveNote} from './armoury.js'

const effects={
 [GRENADE]:'Area damage',
 [STUN_GRENADE]:'Briefly freezes rivals',
 [SMOKE_GRENADE]:'Blocks sight for seven seconds',
 [TEAR_GAS]:'Dizziness and light damage',
 [FLASH_GRENADE]:'Blinds rivals facing the burst'
}
const name=slot=>slot===GRENADE?'FRAG':kit[slot].name.replace(' GRENADE','')
const reasons={
 changed:'Your stock changed in another tab. Nothing was charged.',
 rank:'You have not unlocked that grenade yet. Nothing was charged.',
 full:'You already have the most you can carry.',
 cash:'Not enough cash. Nothing was charged.',
 unsaved:'This browser could not save the purchase. Nothing was charged.'
}

export function suppliesButton(){
 return '<button class="shopLink" id="supplies">GRENADE SHOP <strong>'+money(cash())+'</strong> ›</button>'
}

export function supplyShop(dialog,{onPurchase,done}){
 const offers=[GRENADE,STUN_GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE]
 dialog.insertAdjacentHTML('beforeend',`
   <div class="striped"></div>
   <div class="wallet"><div><small>AVAILABLE CASH</small><strong id="funds"></strong></div>
   <div class="terms">On top of your free grenades<br>Up to <b>${supplyCap}</b> of each type</div></div>
   <div class="stock">${offers.map(slot=>`<article class="throwable">
     <div class="illustration">
       <svg viewBox="0 0 100 30" aria-hidden="true"><path fill-rule="evenodd" d="${kit[slot].icon}"/></svg>
       <b>${money(supplyPrice(slot))} EACH</b>
     </div>
     <div class="offer">
       <h3>${name(slot)}</h3>
       <div class="effect">${effects[slot]}</div>
       <div class="availability"><small id="held-${slot}"></small><div class="funding"><i></i></div></div>
       <button data-supply="${slot}" aria-describedby="held-${slot}"></button>
     </div>
   </article>`).join('')}</div>
   <div id="shopStatus" role="status"></div><div id="saveNote"></div>
   <button class="back" id="supplyDone">DONE</button>`)
 const buttons=[...dialog.querySelectorAll('[data-supply]')],finish=dialog.querySelector('#supplyDone')
 function update(note){
   dialog.querySelector('#funds').textContent=money(cash())
   dialog.querySelector('#saveNote').textContent=saveNote()
   dialog.querySelector('#shopStatus').textContent=note||'Extras last for your next round only. They do not come back when you respawn, and unused ones are lost when the round ends.'
   for(const button of buttons){
     const slot=Number(button.dataset.supply),held=supplied(slot),price=supplyPrice(slot),locked=!unlocked(slot)
     const card=button.closest('article')
     card.querySelector('small').textContent=locked?'LOCKED':held+' OF '+supplyCap+' EXTRA'
     card.querySelector('i').style.width=100*held/supplyCap+'%'
     button.dataset.held=held
     button.disabled=locked||held>=supplyCap||cash()<price
     button.textContent=locked?'LEVEL '+required(slot):held>=supplyCap?'FULL':cash()<price?money(price-cash())+' SHORT':'BUY 1 · '+money(price)
     button.setAttribute('aria-label',name(slot)+' '+button.textContent)
   }
 }
 for(const button of buttons)button.onclick=e=>{
   // One press buys one. Ignore the second half of a double click, and any
   // press left over once the shop has closed.
   if(e.detail>1||!button.isConnected)return
   const slot=Number(button.dataset.supply)
   const result=buySupply(slot,Number(button.dataset.held))
   onPurchase()
   update(result==='bought'?'Extra '+name(slot).toLowerCase()+' ready for your next round.':reasons[result])
   if(button.disabled)(buttons.find(b=>!b.disabled)||finish).focus()
 }
 finish.onclick=done
 // A held Enter key repeats. It must not keep buying.
 dialog.onkeydown=e=>{
   if(!dialog.classList.contains('supplies'))return
   if(e.repeat&&['Enter','NumpadEnter','Space'].includes(e.code))e.preventDefault()
   if(!e.code.startsWith('Arrow'))return
   e.preventDefault()
   const list=[...buttons.filter(b=>!b.disabled),finish],n=list.indexOf(document.activeElement)
   const step=e.code==='ArrowLeft'||e.code==='ArrowUp'?-1:1
   list[(n<0?0:n+step+list.length)%list.length].focus()
 }
 update()
 ;(buttons.find(b=>!b.disabled)||finish).focus({preventScroll:true})
}
