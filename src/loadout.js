// Match gear keeps the stable slot IDs used by replays, models and network packets.
import {SW9,PISTOL,SHOTGUN,SNIPER,MELEE,SKORPION,SAWN_OFF,CROSSBOW,STUN_GUN,TASER,
        STUN_GRENADE,GRENADE,SMOKE_GRENADE} from './kit.js'
import {chooseTactical,owns} from './progression.js'

export const groups=[
 [SW9,SKORPION,SHOTGUN,SNIPER,SAWN_OFF,CROSSBOW,STUN_GUN,TASER],
 [PISTOL,MELEE],[GRENADE,STUN_GRENADE,SMOKE_GRENADE]
]
export const category=id=>groups.findIndex(row=>row.includes(id))
export const eligible=(id,career)=>!career||groups[2].includes(id)||owns(id)
export const count=id=>owns(id)?3:id===GRENADE?2:1
export const options=(row,career)=>groups[row].filter(id=>eligible(id,career))
export function validKit(items,career=false){
 return groups.map((group,row)=>{
   const i=items?.[row]
   return group.includes(i)&&eligible(i,career)?i:options(row,career)[0]
 })
}
export function cycle(items,current,last){
 const [primary,secondary]=items
 if(current===MELEE&&secondary!==MELEE)return last===secondary?secondary:primary
 return current===primary?secondary:primary
}
export function rival(own,n,random=Math.random){
 const roll=Math.floor(random()*(n-1))
 return roll>=own?roll+1:roll
}
export function rack(items){
 return [...new Set([items[0],items[1],MELEE,items[2]])]
}

const key='gangs-of-london.loadouts.v1'
// Two tabs in the same browser can be opposite teams. Once committed,
 // keep each tab’s most recent draft independent across rematches.
let session
export function readGear(){
 let saved=session
 if(!session)try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 return {career:saved?.career===true,play:validKit(saved?.play),owned:validKit(saved?.owned??[SW9,MELEE],true)}
}
export function rememberGear(prefs){
 const career=prefs.career===true
 const chosen=validKit(career?prefs.owned:prefs.play,career)
 if(chosen[2]!==GRENADE)chooseTactical(chosen[2])
 session={career,play:[...prefs.play],owned:[...prefs.owned]}
 try{localStorage.setItem(key,JSON.stringify(session))}catch{}
 return chosen
}

// A tap swaps on release. A hold commits once, even on a slow frame that
// first crosses the threshold at release. Cancel on any input context change.
export function swapGesture(){
 let began=null
 function cancel(){began=null}
 function step(t,pressed,held){
   if(pressed)began=t
   if(began===null)return
   if(t-began>=330){cancel();return 'melee'}
   if(!held){cancel();return 'swap'}
 }
 return {step,cancel}
}
