import {kit} from './kit.js'
import {money,cash,owns,order,pending,collect,orderCount,completion,drawBonus,winBonus,sessionOnly} from './progression.js'

export function shopButton(){
 return '<button class="shopLink" id="openShop">BOSSMAN’S · '+(orderCount()?'PICKUP':'SHOP')+' <strong>'+money(cash())+'</strong> ›</button>'
}

export function receipt({total,bonus,streakPay}){
 const extra=bonus?' + '+money(bonus)+(bonus===winBonus?' win':' draw')+' bonus':''
 const streak=streakPay?'<small>'+money(streakPay)+' killstreak bonus</small>':''
 return '<div class="receipt"><div>MATCH PAYOUT<small>'+money(completion)+' played'+extra+'</small>'+streak+'</div><strong>+'+money(total)+'</strong></div>'
}

export function saveNote(){
 return sessionOnly?'Storage unavailable. Progress lasts until this tab reloads.':'Saved in this browser · Shared across all crews'
}

export function shop(dialog,atCounter,onPurchase){
 const offers=kit.map((item,i)=>item.price?i:null).filter(i=>i!==null)
 dialog.insertAdjacentHTML('beforeend',`
   <div class="striped"></div>
   <div class="wallet"><div><small>AVAILABLE CASH</small><strong id="funds"></strong></div>
   <div class="terms">Finish a match <b>${money(completion)}</b><br>Win <b>+${money(winBonus)}</b> &nbsp; Draw <b>+${money(drawBonus)}</b></div></div>
   <div class="stock">${offers.map(i=>`<article>
     <div class="illustration"><span>0${i+1}</span><svg viewBox="0 0 100 30" aria-hidden="true"><path fill-rule="evenodd" d="${kit[i].icon}"/></svg></div>
     <div class="offer"><h3>${kit[i].name}</h3><small></small>
     <div class="funding"><i></i></div>
     <button data-buy="${i}"></button></div>
   </article>`).join('')}</div>
   <div id="shopStatus" role="status"></div><div id="saveNote"></div>`)
 function update(note){
   dialog.querySelector('#funds').textContent=money(cash())
   dialog.querySelector('#saveNote').textContent=saveNote()
   const hint=atCounter?'Collect to equip. Yours to keep across all crews.':'Order here, then visit the £ counter behind your starting point. Press X on Xbox, F on keyboard or tap to collect.'
   dialog.querySelector('#shopStatus').textContent=note||hint
   for(const i of offers){
     const {name,price}=kit[i],owned=owns(i),paid=pending(i),due=price-cash()
     const button=dialog.querySelector('[data-buy="'+i+'"]')
     const card=button.closest('article')
     card.classList.toggle('owned',owned)
     card.classList.toggle('paid',paid)
     card.querySelector('small').textContent=owned?'ALL CREWS':paid?'PAID · READY TO COLLECT':due>0?money(due)+' TO GO':atCounter?'AVAILABLE NOW':'IN STOCK'
     card.querySelector('i').style.width=(owned||paid?100:Math.min(100,cash()/price*100))+'%'
     button.disabled=owned||(paid?!atCounter:due>0)
     button.textContent=owned?'✓ OWNED':paid?(atCounter?'COLLECT':'ON ORDER'):(due>0?'LOCKED':atCounter?'BUY':'ORDER')+' · '+money(price)
     button.setAttribute('aria-label',name+' '+button.textContent)
     button.onclick=()=>{
       const success=atCounter?collect(i):order(i)
       update(success?name+' paid for. Collect at the £ counter behind your starting point.':'')
       onPurchase(success&&atCounter?i:null)
     }
   }
 }
 update()
}
