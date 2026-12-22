// Bots at Alderwick Estate. Each has its own gun for the match and runs in to
// use it. The other levels keep their single weapon and their distances.
import {SW9,PISTOL,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,UZI} from './kit.js'
import {ALDERWICK} from './venues.js'
import {switchSeconds} from './bot-kit.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const rushes=venue=>venue===ALDERWICK
// Damage per hit against a person and against another bot. want is the range
// a bot runs to, and reach is the furthest it will fire from.
const smg={human:9,bot:15,pace:.62,want:4.5,reach:13,base:d=>clamp(.87-d*.038,.15,.75)}
const arms={
 [SW9]:{human:13,bot:21,pace:1,want:6,reach:16,base:d=>clamp(.89-d*.03,.18,.78)},
 [SHOTGUN]:{human:27,bot:44,pace:1.55,want:3.2,reach:9.5,base:d=>clamp(1-d*.07,.2,.8)},
 [SAWN_OFF]:{human:36,bot:58,pace:2.1,want:2.6,reach:7,base:d=>clamp(1-d*.095,.15,.8)},
 [SNIPER]:{human:34,bot:58,pace:3,want:14,reach:30,base:d=>clamp(.58-d*.005,.28,.48)},
 [PISTOL]:{human:14,bot:22,pace:1.1,want:4.5,reach:12,base:d=>clamp(.87-d*.034,.18,.76)},
 [UZI]:smg,[SKORPION]:smg
}
for(const slot in arms)arms[slot]={...arms[slot],slot:+slot}
// In this order, so any number of bots has a mixture. Nine bring two shotguns,
// a sawn-off, one sniper, three submachine guns and two SW9s.
export const deck=[SHOTGUN,SNIPER,UZI,SW9,SAWN_OFF,SKORPION,SHOTGUN,UZI,SW9,SKORPION]
export function dealGuns(actors,random=Math.random){
 const list=[...actors]
 for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 // People keep their own gear. Theirs is only for a bot that takes the seat over.
 list.sort((a,b)=>!!a.human-!!b.human).forEach((a,i)=>{a.gun=a.arm=deck[i%deck.length]})
}
// The sniper draws a pistol when somebody gets close.
export function rushWeapon(a,d,time){
 const next=a.gun===SNIPER&&d<(a.arm===PISTOL?9:6)?PISTOL:a.gun
 if(next!==a.arm){a.arm=next;a.cd=Math.max(a.cd,switchSeconds)}
 return arms[next]
}
// Run in until the gun is at its best, and keep going if the rival is on
// another floor. A margin stops a bot stuttering on the line.
export function runIn(a,arm,d,target){
 a.rushing=d>arm.want*(a.rushing?1:1.3)||Math.abs((a.y||0)-(target.y||0))>1.2&&arm.slot!==SNIPER
 return a.rushing
}
// Who to go for: somebody in view, somebody near, the one already being chased,
// and a person a little before another bot.
export const appeal=(a,b,far,line,person)=>far-(line?8:0)-(a.prey===b?2.5:0)-(person?3:0)
