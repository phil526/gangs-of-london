// Match payouts, deliveries, the garage and Bossman's share a single wallet.
import {kit,GRENADE,STUN_GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE} from './kit.js'
import {cleanWardrobe,fit} from './clothes.js'
import {carSpecs} from './car-specs.js'

const key='gangs-of-london.armoury.v1'
export const money=n=>'£'+n.toLocaleString('en-GB')
export const completion=300,winBonus=150,drawBonus=75
export let sessionOnly=false
let balance=0,closet=cleanWardrobe()
const purchases=new Set(),orders=new Set(),cars=new Set()
// Extra grenades for the next round only. They share the wallet's save, so
// one write both charges the cash and records the stock.
export const supplyTypes=[STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE],supplyCap=3
const supplyPrices={[STUN_GRENADE]:75,[GRENADE]:100,[SMOKE_GRENADE]:50,[TEAR_GAS]:125,[FLASH_GRENADE]:75}
export const supplyPrice=slot=>supplyPrices[slot]
const supplies=new Map()

function read(){
 if(sessionOnly)return
 let raw
 try{raw=localStorage.getItem(key)}catch{sessionOnly=true;return}
 let save
 try{save=JSON.parse(raw)}catch{}
 balance=Number.isSafeInteger(save?.cash)&&save.cash>=0?save.cash:0
 closet=cleanWardrobe(save?.style)
 purchases.clear();orders.clear();cars.clear();supplies.clear()
 for(const slot of supplyTypes){
   const n=save?.supplies?.[kit[slot].name]
   if(Number.isInteger(n)&&n>0&&n<=supplyCap)supplies.set(slot,n)
 }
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
function store(){
 const save={cash:balance,owned:[...purchases],orders:[...orders],cars:[...cars]}
 if(closet.owned.length||closet.equipped[2])save.style=closet
 if(supplies.size)save.supplies=Object.fromEntries([...supplies].map(([slot,n])=>[kit[slot].name,n]))
 try{localStorage.setItem(key,JSON.stringify(save));return true}catch{return false}
}
function write(){
 if(!sessionOnly&&!store())sessionOnly=true
}
read()
export {read as refreshWallet}
export function cash(){return balance}
export function currentStyle(){return cleanWardrobe(closet)}
export function wearItem(section,index,dye){
 read()
 const profile={cash:balance,style:closet}
 if(!fit(profile,section,index,dye))return false
 balance=profile.cash
 closet=profile.style
 write()
 return true
}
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
const validTactical=slot=>supplyTypes.includes(slot)&&slot!==GRENADE
try{
 const saved=Number(localStorage.getItem(tacticalKey))
 if(validTactical(saved))tactical=saved
}catch{}
export function chooseTactical(slot){
 if(!validTactical(slot))return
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
export function supplied(slot){return supplies.get(slot)||0}
// Buy one extra grenade. The caller passes the count it was showing, so a
// repeated press or a stale tab changes nothing. A failed save is undone.
export function buySupply(slot,shown){
 read()
 const price=supplyPrices[slot],held=supplied(slot)
 if(!supplyTypes.includes(slot)||held!==shown)return 'changed'
 if(held>=supplyCap)return 'full'
 if(balance<price)return 'cash'
 balance-=price
 supplies.set(slot,held+1)
 if(!sessionOnly&&store())return 'bought'
 balance+=price
 if(held)supplies.set(slot,held)
 else supplies.delete(slot)
 return 'unsaved'
}
// Hand all bought stock to the round that is starting. Clear it from the save
// first. If that fails, keep it pending rather than issue it twice.
export function takeSupplies(){
 read()
 const issued=supplyTypes.map(supplied),pending=[...supplies]
 if(!pending.length)return issued
 supplies.clear()
 if(!sessionOnly&&store())return issued
 for(const [slot,n] of pending)supplies.set(slot,n)
 return supplyTypes.map(()=>0)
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
