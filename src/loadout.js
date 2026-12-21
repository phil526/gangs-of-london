// Match gear keeps the stable slot IDs used by replays, models and network packets.
import {SW9,PISTOL,SHOTGUN,SNIPER,MELEE,SKORPION,SAWN_OFF,CROSSBOW,STUN_GUN,TASER,
        STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE} from './kit.js'
import {chooseTactical,owns} from './progression.js'

// A kit is [primary, secondary, melee, throwable]. Both gun slots take any gun.
const guns=[SW9,SKORPION,SHOTGUN,SNIPER,SAWN_OFF,CROSSBOW]
export const groups=[
 [...guns,PISTOL],[PISTOL,...guns],
 [MELEE,STUN_GUN,TASER],[GRENADE,STUN_GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE]
]
export const GUN_ROWS=2,MELEE_ROW=2,THROW_ROW=3
export const category=id=>groups.findIndex(row=>row.includes(id))
export const eligible=(id,career)=>!career||groups[THROW_ROW].includes(id)||owns(id)
export const count=id=>owns(id)?3:id===GRENADE?2:1
export const options=(row,career)=>groups[row].filter(id=>eligible(id,career))
// Older saves hold [primary, secondary, throwable], where the electric items
// were primaries and melee could be the secondary. Move those to the melee slot
// and fall back to a starter gun. A locked item is never granted. A career with
// only the SW9 has no second gun, so its secondary stays null until one is owned.
export function validKit(items,career=false){
 let [primary,secondary,melee,thrown]=Array.isArray(items)?items:[]
 if(items?.length===3){thrown=melee;melee=undefined}
 const allowed=(row,id)=>groups[row].includes(id)&&eligible(id,career)
 for(const id of [primary,secondary])if(!allowed(MELEE_ROW,melee)&&allowed(MELEE_ROW,id))melee=id
 if(!allowed(0,primary))primary=SW9
 if(!allowed(1,secondary)||secondary===primary)
   secondary=options(1,career).find(id=>id!==primary)??null
 return [primary,secondary,allowed(MELEE_ROW,melee)?melee:MELEE,allowed(THROW_ROW,thrown)?thrown:GRENADE]
}
// Swap between the two guns. From melee, go back to the last gun in hand.
export function cycle(items,current,last){
 const [primary,secondary,melee]=items
 if(current===primary)return secondary??melee
 return current!==secondary&&last===secondary?secondary:primary
}
export function rival(own,n,random=Math.random){
 const roll=Math.floor(random()*(n-1))
 return roll>=own?roll+1:roll
}
// Everything carried, in kit bar order. Bought grenades follow the chosen type.
export function rack(items,extras=[]){
 return [...new Set([...items,...extras])].filter(id=>id!==null)
}

const key='gangs-of-london.loadouts.v1'
// Two tabs in the same browser can be opposite teams. Once committed,
 // keep each tab’s most recent draft independent across rematches.
let session
export function readGear(){
 let saved=session
 if(!session)try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 return {career:saved?.career===true,play:validKit(saved?.play),owned:validKit(saved?.owned,true)}
}
export function rememberGear(prefs){
 const career=prefs.career===true
 const chosen=validKit(career?prefs.owned:prefs.play,career)
 if(chosen[THROW_ROW]!==GRENADE)chooseTactical(chosen[THROW_ROW])
 session={career,play:[...prefs.play],owned:[...prefs.owned]}
 try{localStorage.setItem(key,JSON.stringify(session))}catch{}
 return chosen
}

// A tap acts on release. A hold commits once, even on a slow frame that
// first crosses the threshold at release. Cancel on any input context change.
export function holdGesture(limit,tap,hold){
 let began=null
 function cancel(){began=null}
 function step(t,pressed,held){
   if(pressed)began=t
   if(began===null)return
   if(t-began>=limit){cancel();return hold}
   if(!held){cancel();return tap}
 }
 return {step,cancel}
}
export const swapGesture=()=>holdGesture(330,'swap','melee')
export const throwGesture=()=>holdGesture(360,'swap','next')

// Hold a throw for distance. A quick press keeps the original short lob, so
// power only builds after a brief delay and is full just over a second in.
export const throwPower=held=>Math.max(0,Math.min(1,(held-.15)/.9))
