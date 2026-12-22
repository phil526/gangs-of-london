// Match gear keeps the stable slot IDs used by replays, models and network packets.
import {SW9,PISTOL,SHOTGUN,SNIPER,MELEE,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI,STUN_GUN,TASER,
        STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE} from './kit.js'
import {chooseTactical,owns,unlocked} from './progression.js'

// A kit is [primary, secondary, melee, throwable]. Both gun slots take any gun.
const guns=[SW9,SKORPION,SHOTGUN,UZI,SAWN_OFF,SNIPER,CROSSBOW,DUAL_UZI]
export const groups=[
 [...guns,PISTOL],[PISTOL,...guns],
 [MELEE,STUN_GUN,TASER],[GRENADE,STUN_GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE]
]
// The crew's killstreak call is the last row, kept apart from the equipment.
export const GUN_ROWS=2,MELEE_ROW=2,THROW_ROW=3,STREAK_ROW=4
export const category=id=>groups.findIndex(row=>row.includes(id))
// Guns and grenades unlock by level. The stun gun and Taser come from Bossman's.
export const eligible=id=>unlocked(id)
export const count=id=>owns(id)?3:id===GRENADE?2:1
// The Skorpion and both Uzis share one place, so a kit holds only one of them.
export const family=id=>id===UZI||id===DUAL_UZI?SKORPION:id
export const options=row=>groups[row].filter(eligible)
// Older saves hold [primary, secondary, throwable], where the electric items
// were primaries and melee could be the secondary. Move those to the melee slot
// and fall back to a starter gun. A locked item is never granted.
export function validKit(items){
 let [primary,secondary,melee,thrown]=Array.isArray(items)?items:[]
 if(items?.length===3){thrown=melee;melee=undefined}
 const allowed=(row,id)=>groups[row].includes(id)&&eligible(id)
 for(const id of [primary,secondary])if(!allowed(MELEE_ROW,melee)&&allowed(MELEE_ROW,id))melee=id
 if(!allowed(0,primary))primary=SW9
 if(!allowed(1,secondary)||family(secondary)===family(primary))
   secondary=options(1).find(id=>family(id)!==family(primary))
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
// Which of its killstreaks each crew brings, by crew number. Unknown ones are dropped.
export const picks=v=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(([crew,kind])=>/^\d$/.test(crew)&&Number.isInteger(kind)&&kind>=0&&kind<32)):{}
export function readGear(){
 let saved=session
 if(!session)try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 // Before levels there were two kits. Carry on with the one last in use.
 const chosen=saved?.kit??(saved?.career?saved.owned:saved?.play)
 return {kit:validKit(chosen),quiet:Array.isArray(saved?.quiet)?saved.quiet.filter(n=>Number.isInteger(n)&&n>=0&&n<10):[],calls:picks(saved?.calls)}
}
export function rememberGear(prefs){
 const chosen=validKit(prefs.kit)
 if(chosen[THROW_ROW]!==GRENADE)chooseTactical(chosen[THROW_ROW])
 // quiet lists the crews that play without their killstreak call.
 session={kit:[...chosen],quiet:[...prefs.quiet],calls:{...prefs.calls}}
 try{localStorage.setItem(key,JSON.stringify(session))}catch{}
 return chosen
}

export function forgetGear(){session=undefined}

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
