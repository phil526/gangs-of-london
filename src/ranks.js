// Match XP, levels and what each level unlocks. The same table as the Unreal
// game's Progression.json, with this game's item numbers.
import {SW9,PISTOL,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI,
        STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE} from './kit.js'

export const levelXP=5000,levelStep=5
export const reward={ko:50,head:12.5,assist:12.5}
const starters=[SW9,PISTOL,GRENADE]
const guns=[SKORPION,SHOTGUN,UZI,SAWN_OFF,SNIPER,CROSSBOW,DUAL_UZI]
const grenades=[STUN_GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE]
// XP moves in halves, so twice the total is always a whole number.
export const validXP=n=>typeof n==='number'&&n>=0&&Number.isSafeInteger(n*2)
export const level=xp=>validXP(xp)?Math.floor(xp/levelXP):0
export const topLevel=levelStep*guns.length
// The level an item needs, or null for one that XP does not control.
export function required(id){
 if(starters.includes(id))return 0
 const i=Math.max(guns.indexOf(id),grenades.indexOf(id))
 return i<0?null:levelStep*(i+1)
}
const drops=guns.map((id,i)=>({level:levelStep*(i+1),items:[id,grenades[i]].filter(n=>n!==undefined)}))
export function nextDrop(xp){
 const next=drops.find(d=>d.level>level(xp))
 return next?{level:next.level,items:[...next.items],remaining:next.level*levelXP-xp}:null
}
export const progress=xp=>({xp,level:level(xp),into:xp%levelXP,fraction:xp%levelXP/levelXP,toLevel:levelXP-xp%levelXP})
export const showXP=n=>n.toLocaleString('en-GB',{maximumFractionDigits:1})

// What a finished match earned. The moving bar only reads this. It pays nothing.
export function report(before,after,head=0,assist=0,bonus=0){
 const gain=after-before,levels=level(after)-level(before)
 if(![before,after,gain,head,assist,bonus].every(validXP)||head+assist+bonus>gain)throw RangeError('Invalid XP report')
 const duration=gain?1.33+Math.min(2.37,.65*levels):.48
 return {before,after,gain,levels,head,assist,bonus,kos:gain-head-assist-bonus,duration,
   unlocked:drops.filter(d=>d.level>level(before)&&d.level<=level(after)).map(d=>({level:d.level,items:[...d.items]})),
   next:nextDrop(after),
   sample(seconds){
     const t=Math.max(0,Math.min(1,seconds/duration))
     return progress(t>=1?after:before+Math.floor(2*gain*t*t*(3-2*t))/2)
   }}
}

// The career total keeps its original key as a whole number. The odd half sits
// beside it, so a tab still on an older version cannot misread the save.
const key='gangs-of-london.xp.v1',halfKey='gangs-of-london.xp.half'
let total=0
export let xpSessionOnly=false
export function careerXP(){
 if(!xpSessionOnly)try{
   const saved=Number(localStorage.getItem(key)||0)
   total=Number.isSafeInteger(saved)&&saved>=0?saved+(localStorage.getItem(halfKey)==='1'?.5:0):0
 }catch{xpSessionOnly=true}
 return total
}
export function earnXP(add){
 careerXP()
 if(!validXP(add)||!validXP(total+add))return total
 total+=add
 if(!xpSessionOnly)try{
   localStorage.setItem(key,String(Math.floor(total)))
   if(total%1)localStorage.setItem(halfKey,'1')
   else localStorage.removeItem(halfKey)
 }catch{xpSessionOnly=true}
 return total
}
export const reached=id=>{const need=required(id);return need===null||level(careerXP())>=need}

// Hold to confirm a reset. The press that opened the warning cannot also confirm
// it: let go first, then hold the same key for two seconds without a break.
export const holdSeconds=2
export function resetHold(){
 let state='closed',lock=null,began=0,last=0,fill=0
 const now=()=>({state,fill})
 function cancel(){state='closed';lock=null;fill=0;return now()}
 function open(){cancel();state='release';return now()}
 function sample(ms,key=null,focused=true){
   if(state==='closed'||state==='commit')return now()
   if(!focused||!Number.isFinite(ms))return cancel()
   if(key==null){state='armed';lock=null;fill=0;return now()}
   if(state==='release')return now()
   if(state==='armed'){state='holding';began=last=ms;lock=key;return now()}
   if(lock!==key||ms<last||ms-last>400){state='release';lock=null;fill=0;return now()}
   last=ms
   fill=Math.min(1,(ms-began)/(1000*holdSeconds))
   if(fill>=1)state='commit'
   return now()
 }
 return {open,cancel,sample}
}

// Everything a reset clears, across the two saves. Cosmetics, cars, settings,
// controls and the open world stay. If any write fails, put every key back.
export function resetCareer(clearedWallet,walletKey){
 const keys=[key,halfKey,walletKey,'gangs-of-london.loadouts.v1','gangs-of-london.tactical','gangs-of-london.guns.v1']
 let before
 try{before=keys.map(k=>localStorage.getItem(k))}catch{return false}
 try{
   localStorage.setItem(walletKey,clearedWallet)
   localStorage.setItem(key,'0')
   for(const k of [halfKey,keys[4],keys[5]])localStorage.removeItem(k)
   // Which crews use their call is a preference, not progress.
   let quiet=[],calls
   try{({quiet=[],calls}=JSON.parse(before[3])||{})}catch{}
   localStorage.setItem(keys[3],JSON.stringify({kit:[],quiet,calls}))
   if(localStorage.getItem(walletKey)!==clearedWallet||localStorage.getItem(key)!=='0')throw Error('Not saved')
 }catch{
   keys.forEach((k,i)=>{try{before[i]===null?localStorage.removeItem(k):localStorage.setItem(k,before[i])}catch{}})
   return false
 }
 total=0
 return true
}
