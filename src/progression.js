// Match payouts, deliveries, the garage and Bossman's share a single wallet.
import {kit,GRENADE,STUN_GRENADE,SMOKE_GRENADE} from './kit.js'
import {carSpecs} from './car-specs.js'

const key='gangs-of-london.armoury.v1'
export const money=n=>'£'+n.toLocaleString('en-GB')
export const completion=300,winBonus=150,drawBonus=75
export let sessionOnly=false
let balance=0
const purchases=new Set(),orders=new Set(),cars=new Set()

function read(){
 if(sessionOnly)return
 let raw
 try{raw=localStorage.getItem(key)}catch{sessionOnly=true;return}
 let save
 try{save=JSON.parse(raw)}catch{}
 balance=Number.isSafeInteger(save?.cash)&&save.cash>=0?save.cash:0
 purchases.clear();orders.clear();cars.clear()
 if(Array.isArray(save?.cars)){
   for(const car of carSpecs)if(car.price&&save.cars.includes(car.id))cars.add(car.id)
 }
 if(Array.isArray(save?.owned)){
   for(const item of kit)if(item.price&&save.owned.includes(item.name))purchases.add(item.name)
 }
 if(Array.isArray(save?.orders)){
   for(const item of kit)if(item.price&&!purchases.has(item.name)&&save.orders.includes(item.name))orders.add(item.name)
 }
}
function write(){
 if(sessionOnly)return
 try{localStorage.setItem(key,JSON.stringify({cash:balance,owned:[...purchases],orders:[...orders],cars:[...cars]}))}
 catch{sessionOnly=true}
}
read()
export {read as refreshWallet}
export function cash(){return balance}
export function ownsCar(index){
 const car=Number.isInteger(index)&&carSpecs[index]
 return !!car&&(car.price===0||cars.has(car.id))
}
export function buyCar(index){
 read()
 const car=Number.isInteger(index)&&carSpecs[index]
 if(!car||ownsCar(index)||balance<car.price)return false
 balance-=car.price
 cars.add(car.id)
 write()
 return true
}
export function owns(slot){
 const item=kit[slot]
 return !!item&&(!item.price||purchases.has(item.name))
}
// The free kit belongs to this player. A paid order stays in the wallet
// until collection and only upgrades the corresponding slot afterwards.
const tacticalKey='gangs-of-london.tactical'
export let tactical=STUN_GRENADE
try{if(localStorage.getItem(tacticalKey)===String(SMOKE_GRENADE))tactical=SMOKE_GRENADE}catch{}
export function chooseTactical(slot){
 if(slot!==STUN_GRENADE&&slot!==SMOKE_GRENADE)return
 tactical=slot
 try{localStorage.setItem(tacticalKey,String(slot))}catch{}
}
export function available(slot){
 return slot===GRENADE||slot===tactical||owns(slot)
}
export function matchCapacity(slot){
 const item=kit[slot]
 if(!item)return 0
 if(!item.throwable||owns(slot))return item.capacity
 return slot===GRENADE?2:slot===tactical?1:0
}
export function pending(slot){return orders.has(kit[slot]?.name)}
export function orderCount(){return orders.size}
export function order(slot){
 read()
 const item=kit[slot]
 if(!item?.price||owns(slot)||pending(slot)||balance<item.price)return false
 balance-=item.price
 orders.add(item.name)
 write()
 return true
}
// In person, settle the price only if this wasn't already paid for.
export function collect(slot){
 read()
 const item=kit[slot]
 if(!item?.price||owns(slot))return false
 if(!pending(slot)){
   if(balance<item.price)return false
   balance-=item.price
 }
 orders.delete(item.name)
 purchases.add(item.name)
 write()
 return true
}
// Only the highest tier reached in one life pays, once per completed match.
export function streakBonus(best){
 return best>=10?200:best>=5?100:best>=3?50:0
}
export function payMatch([us,them],best=0){
 read()
 const bonus=us>them?winBonus:us===them?drawBonus:0
 const streakPay=streakBonus(best)
 const total=completion+bonus+streakPay
 balance=Math.min(Number.MAX_SAFE_INTEGER,balance+total)
 write()
 return {bonus,streakPay,total}
}

// A hand-off is final even if the player leaves the open world mid-circuit.
export function payDelivery(amount){
 if(!Number.isSafeInteger(amount)||amount<=0)return
 read()
 balance=Math.min(Number.MAX_SAFE_INTEGER,balance+amount)
 write()
}
