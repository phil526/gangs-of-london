// Parts for each gun. Knock-outs with a gun unlock its parts one at a time, and
// two can be fitted at once. A part never changes how much damage a gun does.
import {kit,SW9,PISTOL,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI} from './kit.js'

export const SIGHT=1,GRIP=2,SUPPRESSOR=4,MAGAZINE=8
export const parts={
 [SIGHT]:{name:'SIGHT',text:'Zooms in further and aims 30% faster.'},
 [GRIP]:{name:'GRIP',text:'30% less kick.'},
 [SUPPRESSOR]:{name:'SUPPRESSOR',text:'Quieter, with a smaller flash. Rivals get no arc showing where you are.'},
 [MAGAZINE]:{name:'BIG MAG',text:'A third more in the magazine.'}
}
// In the order they unlock. The sniper has its scope already, the pair of Uzis
// has no hand free, and the last two guns load one or two at a time.
const fits={
 [SW9]:[SIGHT,GRIP,SUPPRESSOR,MAGAZINE],[SKORPION]:[SIGHT,GRIP,SUPPRESSOR,MAGAZINE],[UZI]:[SIGHT,GRIP,SUPPRESSOR,MAGAZINE],
 [PISTOL]:[SIGHT,SUPPRESSOR,MAGAZINE],[SNIPER]:[GRIP,SUPPRESSOR,MAGAZINE],[DUAL_UZI]:[SUPPRESSOR,MAGAZINE],
 [SHOTGUN]:[SIGHT,GRIP,MAGAZINE],[SAWN_OFF]:[SIGHT,GRIP],[CROSSBOW]:[SIGHT,GRIP]
}
const needs=[5,15,30,50]
export const room=2
export const partsOf=slot=>fits[slot]||[]
export const needed=(slot,part)=>{const i=partsOf(slot).indexOf(part);return i<0?Infinity:needs[i]}
export const count=bits=>[1,2,4,8].filter(b=>bits&b).length
export const validBits=(slot,bits)=>Number.isInteger(bits)&&bits>=0&&bits<16&&count(bits)<=room&&[1,2,4,8].every(b=>!(bits&b)||partsOf(slot).includes(b))

// The gun as it handles with these parts on. Shared by the player, the host's
// checks on a guest and the loadout screen, so they cannot disagree.
const built=new Map()
export function fitted(slot,bits=0){
 const item=kit[slot]
 if(!bits||!partsOf(slot).length)return item
 const id=slot*16+bits
 if(!built.has(id))built.set(id,{...item,
   zoom:item.zoom+(bits&SIGHT?8:0),aimPace:bits&SIGHT?1.3:1,
   lift:item.lift*(bits&GRIP?.7:1),quiet:!!(bits&SUPPRESSOR),
   capacity:bits&MAGAZINE?Math.ceil(item.capacity*4/3):item.capacity})
 return built.get(id)
}

// Saved by name, like the wallet, so new guns can never shift old records.
export const gunKey='gangs-of-london.guns.v1'
let memory={ko:{},fit:{}}
const whole=n=>Number.isSafeInteger(n)&&n>=0?n:0
function read(){
 let saved
 try{saved=JSON.parse(localStorage.getItem(gunKey))}catch{return memory}
 memory={ko:{},fit:{}}
 for(const slot in fits){
   const {name}=kit[slot]
   const n=whole(saved?.ko?.[name]);if(n)memory.ko[name]=n
   const bits=saved?.fit?.[name]
   if(validBits(+slot,bits)&&bits)memory.fit[name]=bits
 }
 return memory
}
const write=()=>{try{localStorage.setItem(gunKey,JSON.stringify(memory))}catch{}}
export const knockouts=slot=>read().ko[kit[slot]?.name]||0
export const partOpen=(slot,part)=>knockouts(slot)>=needed(slot,part)
// What is fitted. A part that is no longer earned, after a reset, comes off.
export function fittedBits(slot){
 const {name}=kit[slot]||{},bits=read().fit[name]||0
 return partsOf(slot).reduce((all,p)=>all|(bits&p&&partOpen(slot,p)?p:0),0)
}
// Put a part on or take it off. With two on already, the older choice in the
// unlock order comes off, so one press always does something.
export function togglePart(slot,part){
 if(!partOpen(slot,part))return false
 let bits=fittedBits(slot)
 if(bits&part)bits&=~part
 else{
   if(count(bits)>=room)bits&=~partsOf(slot).find(p=>bits&p)
   bits|=part
 }
 memory.fit[kit[slot].name]=bits;write()
 return true
}
// One knock-out. Returns the part it unlocked, if any.
export function recordGun(slot){
 if(!fits[slot])return null
 const {name}=kit[slot],n=knockouts(slot)+1
 memory.ko[name]=n;write()
 return partsOf(slot).find(p=>needed(slot,p)===n)||null
}
// Everything a guest has fitted, for its host: [gun, parts] for each gun.
export const fittedRows=()=>Object.keys(fits).map(slot=>[+slot,fittedBits(+slot)]).filter(row=>row[1])
export const validRows=rows=>Array.isArray(rows)&&rows.length<=Object.keys(fits).length&&rows.every(r=>Array.isArray(r)&&r.length===2&&Number.isInteger(r[0])&&validBits(r[0],r[1]))&&new Set(rows.map(r=>r[0])).size===rows.length
// The next set in turn, for one button: nothing, each open part, each pair.
export function cycleParts(slot){
 const open=partsOf(slot).filter(p=>partOpen(slot,p)),sets=[0,...open]
 open.forEach((a,i)=>{for(const b of open.slice(i+1))sets.push(a|b)})
 if(sets.length<2)return false
 // Worked out first, because reading the record replaces it.
 const next=sets[(sets.indexOf(fittedBits(slot))+1)%sets.length]
 memory.fit[kit[slot].name]=next;write()
 return true
}
export function nextPart(slot){
 const n=knockouts(slot),part=partsOf(slot).find(p=>needed(slot,p)>n)
 return part?{part,left:needed(slot,part)-n,at:needed(slot,part),have:n}:null
}
