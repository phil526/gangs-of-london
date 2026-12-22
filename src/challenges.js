// Three challenges a day for extra XP. The date picks them, so a day has the
// same three all day, and each pays once. Progress is kept as it is made.
import {kit,SW9,PISTOL,MELEE,GRENADE,SHOTGUN,SNIPER} from './kit.js'
import {reached} from './ranks.js'

const gun=slot=>e=>e.kind==='ko'&&!e.assisted&&e.slot===slot
// need is how many, xp what it pays. of() says whether an event counts.
export const pool={
 knife:{need:5,xp:500,text:n=>n+' melee KOs',of:gun(MELEE)},
 frag:{need:3,xp:500,text:n=>n+' KOs with frags',of:e=>e.kind==='ko'&&e.slot===GRENADE},
 heads:{need:10,xp:400,text:n=>n+' headshot KOs',of:e=>e.kind==='ko'&&e.headshot},
 pistol:{need:8,xp:400,text:n=>n+' pistol KOs',of:gun(PISTOL)},
 rifle:{need:15,xp:300,text:n=>n+' KOs with the SW9',of:gun(SW9)},
 thames:{need:8,xp:400,text:n=>n+' KOs with the Thames',of:gun(SHOTGUN),item:SHOTGUN},
 sniper:{need:6,xp:400,text:n=>n+' KOs with the sniper',of:gun(SNIPER),item:SNIPER},
 kos:{need:30,xp:300,text:n=>n+' KOs with anything',of:e=>e.kind==='ko'},
 streak:{need:2,xp:400,text:n=>'5 KOs in one life, '+n+' times',of:e=>e.kind==='ko'&&e.streak===5&&!e.assisted},
 assists:{need:8,xp:300,text:n=>n+' assists',of:e=>e.kind==='assist'},
 stash:{need:2,xp:500,text:n=>'Carry the stash home '+n+' times',of:e=>e.kind==='delivery'},
 carrier:{need:3,xp:400,text:n=>'Take down '+n+' bag carriers',of:e=>e.kind==='ko'&&e.carrier},
 wins:{need:2,xp:400,text:n=>'Win '+n+' matches',of:e=>e.kind==='win'},
 calls:{need:2,xp:300,text:n=>'Call '+n+' killstreaks',of:e=>e.kind==='call'}
}
const ids=Object.keys(pool)
export const perDay=3
// The same small generator everywhere, so a date always deals the same hand.
function dice(text){
 let h=2166136261
 for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619)
 return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^=h>>>16)>>>0)/4294967296}
}
export const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
// Nothing that needs a gun this player has not unlocked.
export function deal(day,open=reached){
 const roll=dice(day),left=ids.filter(id=>pool[id].item===undefined||open(pool[id].item)),out=[]
 while(out.length<perDay)out.push(left.splice(Math.floor(roll()*left.length),1)[0])
 return out
}

export const challengeKey='gangs-of-london.challenges.v1'
let state=null
function valid(s){
 return s&&typeof s.day==='string'&&Array.isArray(s.ids)&&s.ids.length===perDay&&new Set(s.ids).size===perDay&&s.ids.every(id=>Object.hasOwn(pool,id))&&
   Array.isArray(s.have)&&s.have.length===perDay&&s.have.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=pool[s.ids[i]].need)
}
function load(){
 let saved
 try{saved=JSON.parse(localStorage.getItem(challengeKey))}catch{saved=state}
 state=valid(saved)?saved:state
 if(state?.day!==today()){
   const day=today()
   state={day,ids:deal(day),have:[0,0,0]}
 }
 return state
}
const save=()=>{try{localStorage.setItem(challengeKey,JSON.stringify(state))}catch{}}
export function challenges(){
 const {ids,have}=load()
 return ids.map((id,i)=>({id,text:pool[id].text(pool[id].need),have:have[i],need:pool[id].need,xp:pool[id].xp,done:have[i]>=pool[id].need}))
}
// Something happened. Returns the challenges it finished, each only ever once.
export function track(event){
 const {ids,have}=load(),finished=[]
 let moved=false
 ids.forEach((id,i)=>{
   const c=pool[id]
   if(have[i]>=c.need||!c.of(event))return
   have[i]++;moved=true
   if(have[i]===c.need)finished.push({id,text:c.text(c.need),xp:c.xp})
 })
 if(moved)save()
 return finished
}
