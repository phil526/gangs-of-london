// One small bonus for each crew. Everybody in the crew has it, bots included,
// and it goes with the crew you really are, whatever a disguise shows.
import {MELEE} from './kit.js'
import {fitted} from './attachments.js'

export const perks=[
 {name:'RIOT TRAINED',text:'Flashes, stuns and tear gas wear off a third sooner.'},
 {name:'QUICK FEET',text:'Sprint 5% faster.'},
 {name:'THICK COATS',text:'Take 20% less damage from explosions.'},
 {name:'QUICK HANDS',text:'Swap weapons a quarter faster.'},
 {name:'BARE KNUCKLE',text:'Swing melee weapons 20% faster.'},
 {name:'SECOND WIND',text:'Health starts to come back after 3 seconds, not 4.'},
 {name:'LOW PROFILE',text:'Rivals only see you on the map from close by, and bots take longer to react to you.'},
 {name:'STEADY HANDS',text:'Guns kick 15% less.'},
 {name:'GOOD SIGNAL',text:'Rivals you ping stay marked for 7 seconds, not 4.'},
 {name:'FAST HANDS',text:'Reload 12% faster.'}
]
const POLICE=0,ROADMEN=1,OLD_BOYS=2,TRIADS=3,TRAVELLERS=4,SPICE_BOYS=5,E_BLOCK=6,TURKS=7,TECH_BROS=8,PUNKS=9
export const sprintPace=crew=>crew===ROADMEN?1.05:1
export const dazeTime=crew=>crew===POLICE?2/3:1
export const blastShare=crew=>crew===OLD_BOYS?.8:1
export const healWait=crew=>crew===SPICE_BOYS?3:4
export const markTime=crew=>crew===TECH_BROS?7:4
export const radarShare=crew=>crew===E_BLOCK?.6:1
export const noticeDelay=crew=>crew===E_BLOCK?.22:0

// A weapon in this crew's hands, with these parts on. The player and the host's
// checks on a guest both ask here, so a fair reload is never refused.
const made=new Map()
export function handling(slot,crew,bits=0){
 const id=(slot*16+bits)*11+(crew??-1)+1
 if(!made.has(id)){
   const base=fitted(slot,bits),item={...base}
   if(!base.gadget&&slot!==MELEE){
     if(crew===PUNKS)item.load=base.load*.88
     if(crew===TURKS)item.lift=base.lift*.85
   }
   if(slot===MELEE&&crew===TRAVELLERS)item.delay=base.delay*.8
   if(crew===TRIADS)item.draw=(base.draw??.235)*.75
   made.set(id,item)
 }
 return made.get(id)
}
