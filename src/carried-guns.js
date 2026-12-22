// The guns other people carry, as seen from outside. Everyone is built holding
// an SW9. These take its place in the same grip, with the barrel along +z.
import * as T from 'three'
import {box,round,batch} from './world.js'
import {pipe,steel} from './steel.js'
import {PISTOL,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,UZI} from './kit.js'
const X=.039,{blue,lit,ink,wood}=steel
const handle=(p,c)=>{round(p,X,-.075,-.05,.06,.15,.075,c,.018).rotation.x=-.24}
const builders={
 [SHOTGUN](p){
   round(p,X,-.02,-.235,.062,.115,.28,wood,.026).rotation.x=.13
   round(p,X,.022,-.03,.07,.1,.24,blue,.016);handle(p,wood)
   pipe(p,X,.045,.36,.046,.62,ink);pipe(p,X,-.004,.29,.042,.48,blue)
   round(p,X,-.004,.21,.076,.066,.23,wood,.022);box(p,X,.075,.655,.012,.02,.014,lit)
 },
 [SAWN_OFF](p){
   round(p,X,.02,-.025,.09,.1,.17,blue,.018);round(p,X,-.055,-.1,.062,.15,.095,wood,.024).rotation.x=-.5
   for(const s of [-1,1])pipe(p,X+s*.025,.038,.205,.05,.33,ink)
   round(p,X,-.008,.16,.092,.05,.18,wood,.018)
 },
 [SNIPER](p){
   round(p,X,-.03,-.27,.06,.135,.3,wood,.026);round(p,X,0,.08,.068,.078,.5,wood,.022);handle(p,wood)
   round(p,X,.045,.02,.058,.055,.3,blue,.014);pipe(p,X,.05,.5,.034,.74,ink);pipe(p,X,.05,.88,.05,.09,blue)
   pipe(p,X,.13,.05,.05,.27,ink);pipe(p,X,.13,.2,.07,.075,blue);pipe(p,X,.13,-.09,.062,.05,blue)
   for(const z of [-.02,.12])box(p,X,.09,z,.024,.05,.03,lit)
 },
 [UZI](p){
   round(p,X,.03,.05,.072,.088,.34,blue,.012);round(p,X,-.085,.03,.056,.17,.07,ink,.014);box(p,X,-.2,.03,.036,.1,.046,lit)
   pipe(p,X,.03,.265,.04,.11,ink);box(p,X,.085,.04,.03,.03,.05,lit)
   box(p,X,.01,-.17,.02,.024,.16,ink);box(p,X,-.02,-.25,.05,.1,.02,ink)
 },
 [SKORPION](p){
   round(p,X,.03,.045,.062,.082,.29,blue,.012);handle(p,wood)
   for(const [y,z,a] of [[-.06,.115,.1],[-.13,.137,.32]])box(p,X,y,z,.034,.1,.05,ink).rotation.x=-a
   pipe(p,X,.036,.25,.034,.14,ink);for(const y of [.092,.074])box(p,X,y,-.04,.05,.01,.27,lit)
 },
 [PISTOL](p){
   round(p,X,.03,.045,.044,.062,.235,blue,.01);round(p,X,-.055,-.03,.044,.13,.062,wood,.014).rotation.x=-.2;pipe(p,X,.032,.168,.024,.03,ink)
 }
}
const built=new Map()
function model(slot){
 if(!built.has(slot)){const p=new T.Group();p.name='carried';builders[slot](p);batch(p);built.set(slot,p)}
 return built.get(slot).clone()
}
// Give a person's grips a way to change what is in them. Any gun without a
// model here is shown as the SW9 they were built with.
export function carrier(grips){
 const stock=grips.map(g=>[...g.children]),extra=grips.map(()=>new Map());let shown=null
 return slot=>{
   const next=builders[slot]?slot:null
   if(next===shown)return
   shown=next
   grips.forEach((g,i)=>{
     for(const part of stock[i])part.visible=next===null
     if(next!==null&&!extra[i].has(next)){const m=model(next);extra[i].set(next,m);g.add(m)}
     for(const [k,m] of extra[i])m.visible=k===next
   })
 }
}
