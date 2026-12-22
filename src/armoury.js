import {kit,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,CROSSBOW,STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE,STUN_GUN,TASER} from './kit.js'
import {money,cash,owns,order,pending,collect,orderCount,completion,drawBonus,winBonus,sessionOnly} from './progression.js'
import {reached,required} from './ranks.js'
import {image} from './kit-photo.js'

export function shopButton(afterRound=false){
 if(afterRound)return '<button class="shopLink resultShop" id="openShop" aria-keyshortcuts="G">SHOP <span>BOSSMAN’S</span><strong>'+money(cash())+'</strong> ›</button>'
 return '<button class="shopLink" id="openShop">BOSSMAN’S · '+(orderCount()?'PICKUP':'SHOP')+' <strong>'+money(cash())+'</strong> ›</button>'
}

export function receipt({total,bonus,streakPay,bounty}){
 const extra=bonus?' + '+money(bonus)+(bonus===winBonus?' win':' draw')+' bonus':''
 const streak=streakPay?'<small>'+money(streakPay)+' killstreak bonus</small>':''
 const marked=bounty?'<small>'+money(bounty)+(bounty>150?' bounties':' bounty')+'</small>':''
 return '<div class="receipt"><div>MATCH PAYOUT<small>'+money(completion)+' played'+extra+'</small>'+streak+marked+'</div><strong>+'+money(total)+'</strong></div>'
}

export function saveNote(){
 return sessionOnly?'Storage unavailable. Progress lasts until this tab reloads.':'Saved in this browser · Shared across all crews'
}

const effects={
 [SHOTGUN]:'Spread damage',
 [SNIPER]:'2 body shots or 1 headshot',
 [SKORPION]:'Rapid fire',
 [SAWN_OFF]:'Wide spread',
 [CROSSBOW]:'One glowing bolt',
 [STUN_GRENADE]:'Scrambles rivals for 2 s',
 [GRENADE]:'Frag · area damage',
 [SMOKE_GRENADE]:'Wider screen for 7 seconds',
 [TEAR_GAS]:'Dizziness and light damage',
 [FLASH_GRENADE]:'Blinds rivals for 2 s',
 [STUN_GUN]:'Contact stun · cooldown',
 [TASER]:'One-hit KO · recharges'
}

// The allocation is separate from the purchase, which stays unlocked.
function shelfCard(slot){
 const {name,capacity,throwable,gadget}=kit[slot]
 const kind=throwable?'throwable':gadget?'electric':'standard'
 const featured=[SKORPION,SAWN_OFF,CROSSBOW].includes(slot)
 const allocation=throwable?capacity+' PER LIFE':slot===STUN_GUN?'UNLIMITED':slot===TASER?'1 CHARGE':capacity+' PER LOAD'
 return `<article class="${kind}${featured?' featured':''}">
   <div class="illustration">
     <span aria-hidden="true">${String(slot+1).padStart(2,'0')}</span>
     ${image(slot)}
     <b id="allocation-${slot}">${allocation}</b>
   </div>
   <div class="offer">
     <h3>${name}</h3>
     <div class="effect" id="effect-${slot}">${effects[slot]}</div>
     <div class="availability"><small id="availability-${slot}"></small><div class="funding"><i></i></div></div>
     <button data-buy="${slot}" aria-describedby="effect-${slot} allocation-${slot} availability-${slot}"></button>
   </div>
 </article>`
}

export function shop(dialog,atCounter,onPurchase){
 // Group the shelves without changing slot numbers or the order of the kit bar.
 // Levels unlock the guns, so only a gun already paid for is still here to collect.
 const stock=kit.flatMap((item,i)=>item.price||pending(i)?[i]:[])
 const offers=[...stock.filter(i=>!kit[i].gadget),...stock.filter(i=>kit[i].gadget)]
 dialog.insertAdjacentHTML('beforeend',`
   <div class="striped"></div>
   <div class="wallet"><div><small>AVAILABLE CASH</small><strong id="funds"></strong></div>
   <button id="openCloset">CREW OUTFITS</button>
   <div class="terms">Finish a match <b>${money(completion)}</b><br>Win <b>+${money(winBonus)}</b> &nbsp; Draw <b>+${money(drawBonus)}</b></div></div>
   <div class="stock" role="region" aria-label="Shop stock" tabindex="0">${offers.map(shelfCard).join('')}</div>
   <div id="shopStatus" role="status"></div><div id="saveNote"></div>`)
 function update(note){
   dialog.querySelector('#funds').textContent=money(cash())
   dialog.querySelector('#saveNote').textContent=saveNote()
   const hint=atCounter?'Collect to equip. Yours to keep across all crews.':'Order once. Collect at the £ counter behind your starting point with X on Xbox, F on keyboard or a tap.'
   dialog.querySelector('#shopStatus').textContent=note||hint
   for(const i of offers){
     const {name,price}=kit[i],owned=owns(i),paid=pending(i),due=price-cash(),locked=!owned&&!paid&&!reached(i)
     const button=dialog.querySelector('[data-buy="'+i+'"]')
     const card=button.closest('article')
     card.classList.toggle('owned',owned)
     card.classList.toggle('paid',paid)
     card.querySelector('small').textContent=owned?'ALL CREWS':paid?'PAID · READY TO COLLECT':locked?'UNLOCKS AT LEVEL '+required(i):due>0?money(due)+' TO GO':atCounter?'AVAILABLE NOW':'IN STOCK'
     card.querySelector('.funding i').style.width=(owned||paid?100:Math.min(100,cash()/price*100))+'%'
     button.disabled=owned||locked||(paid?!atCounter:due>0)
     button.textContent=owned?'✓ OWNED':paid?(atCounter?'COLLECT':'ON ORDER'):locked?'LEVEL '+required(i):(due>0?'LOCKED':atCounter?'BUY':'ORDER')+' · '+money(price)
     button.setAttribute('aria-label',name+' '+button.textContent)
     button.onclick=()=>{
       const success=atCounter?collect(i):order(i)
       const bundle=name+(kit[i].throwable?' ×'+kit[i].capacity:'')
       const note=atCounter?bundle+' collected.':bundle+' paid for. Collect at the £ counter behind your starting point.'
       update(success?note:'')
       onPurchase(success&&atCounter?i:null)
     }
   }
 }
 update()
}
