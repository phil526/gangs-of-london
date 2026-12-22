// The gloved hand that holds a grenade, the stun gun or the Taser, and how it
// moves. The items themselves are in grenades.js.
import * as T from 'three'
import {group,round,orb,paint,pi} from './world.js'
import {lacquer} from './finish.js'
import {sleeve} from './sidearm.js'
import {kit} from './kit.js'
import {factions} from './factions.js'
import {grenade,electric} from './grenades.js'

const graphite=0x101528,leather=0x263449,pad=0x44536a
const {sin}=Math,{smoothstep,lerp}=T.MathUtils
const templates=new Map()
let mist

function glow(colour){
 mist??=paint(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'white');g.addColorStop(.49,'#ffffff69');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 return new T.Sprite(new T.SpriteMaterial({map:mist,color:colour,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false}))
}
export function orbModel(slot){
 if(!templates.has(slot)){
   const g=group(),item=grenade(slot)
   // A faint tint keeps a small dark grenade readable in the air at night.
   const halo=glow(kit[slot].colour);halo.scale.setScalar(.3);halo.material.opacity=.34
   g.add(item,halo)
   templates.set(slot,g)
 }
 return templates.get(slot).clone()
}

function glove(parent,team,slot,light){
 const [cloth,edge,trim]=factions[team].paint
 const powered=!kit[slot].throwable,tint=cloth
 const palm=group(),digits=[],thumb=group()
 parent.add(palm)
 // A fitted cuff connects the palm to the existing deformable crew sleeve.
 const cuff=sleeve(palm,1,trim,edge)
 cuff.position.set(.072,-.218,.224)
 oval(palm,.048,-.17,.119,.196,.145,.299,leather,.304)
 oval(palm,.01,-.133,-.014,.244,.115,.17,leather,.06)
 round(palm,.055,-.145,.144,.14,.089,.155,powered?graphite:pad,.032).rotation.x=.36
 for(let i=0;i<3;i++){
   const z=.116+i*.035
   round(palm,.064,-.083-.014*i,z,.106,.019,.026,i===1?edge:tint,.008).rotation.set(.39,0,-.06)
 }
 // Independent finger joints uncurl on release. The knuckle pads remain
 // attached through the transition back into the idle pose.
 for(let i=0;i<4;i++){
   const finger=group(),tip=group(),x=.098-.052*i
   finger.position.set(x,-.108,-.045+.026*Math.abs(i-1))
   palm.add(finger);finger.add(tip)
   const size=1-Math.abs(i-1)*.073
   finger.scale.set(1.04,size*1.19,size)
   round(finger,0,.033,-.033,.049,.073,.102,leather,.024).rotation.x=-.66
   round(finger,0,.047,-.066,.042,.055,.063,powered?tint:pad,.019).rotation.x=-.51
   tip.position.set(0,.061,-.062)
   oval(finger,0,.058,-.058,.051,.058,.062,leather,0)
   round(tip,0,.044,-.012,.046,.112,.057,graphite,.021)
   round(tip,0,.067,-.025,.044,.073,.051,pad,.02)
   round(tip,0,.058,.016,.037,.025,.016,powered?tint:pad,.005)
   round(tip,0,.044,.016,.037,.004,.012,powered?pad:leather,.001)
   lacquer(tip,.16);lacquer(finger,.13);digits.push({finger,tip})
 }
 palm.add(thumb);thumb.position.set(-.05,-.128,.084)
 oval(thumb,-.048,.029,-.007,.090,.143,.092,leather,.11).rotation.z=.674
 round(thumb,-.089,.084,-.013,.072,.102,.066,pad,.032).rotation.z=.342
 round(thumb,-.092,.092,.016,.045,.044,.016,graphite,.007).rotation.z=.342
 for(let i=-1;i<=1;i++)
   round(thumb,-.092-.003*i,.092+.01*i,.026,.035,.003,.004,pad,.001).rotation.z=.342
 lacquer(thumb,.18);lacquer(palm,.17)
 return {digits,thumb,cuff}
}
function oval(parent,x,y,z,w,h,d,material,tilt){
 const piece=orb(parent,x,y,z,w,h,d,material)
 piece.rotation.x=tilt
 return piece
}

function handheld(parent,slot,light){
 const {core,shield,meter}=electric(slot,light)
 parent.add(core)
 const halo=glow(kit[slot].colour);halo.scale.setScalar(.12);halo.position.set(0,slot===9?.05:.13,slot===9?-.25:0);core.add(halo)
 return {core,shield,meter,halo,colour:light.color.clone()}
}

export function gadgetModel(team,slot){
 const root=group(),weapon=group(),hand=group(),charm=group()
 const light=new T.MeshBasicMaterial({color:kit[slot].colour})
 root.add(weapon);weapon.add(hand)
 const palm=glove(hand,team,slot,light)
 const flash=glow(kit[slot].colour)
 flash.visible=false;weapon.add(flash)
 const held=kit[slot].throwable?orbModel(slot):null
 if(held)weapon.add(held)
 const rig=held?null:handheld(weapon,slot,light)
 const gun={root,weapon,hand,charm,flash,display(){},palm,held,rig,light}
 gadgetPose(gun,slot,1,1)
 return gun
}

export function gadgetPose(gun,slot,action,charge){
 const {palm,weapon,held,rig,flash,light}=gun
 const peak=sin(pi*smoothstep(action,0,.63))**2
 const settle=sin(pi*smoothstep(action,.43,1))**2
 const open=held?smoothstep(action,.055,.236)*(1-smoothstep(action,.5,.95)):peak
 // Position relative to the regular movement and slot-change rig. Each
 // transform is absolute so paused or stationary frames never accumulate.
 weapon.position.set(-.057-.153*peak,-.024+.118*peak-.174*settle,.029-.316*peak)
 weapon.rotation.set(.055-.319*open,-.21+.145*peak,-.19+.418*peak)
 const thumb=palm.thumb
 thumb.rotation.z=held?.32*open:-.5
 thumb.position.x=held?-.05-.037*open:-.016
 for(let i=0;i<palm.digits.length;i++){
   const {finger,tip}=palm.digits[i]
   if(held){
     finger.rotation.x=lerp(.13,-.457,open)
     finger.rotation.z=(i-1.5)*(.195+.112*open)
     tip.rotation.x=lerp(.71-.31*i,-.28,open)
   }else{
     // Closed round the grip, with the first finger along the trigger.
     finger.rotation.x=i?.62:.3
     finger.rotation.z=(i-1.5)*.05
     tip.rotation.x=i?1.5:.9
   }
 }
 flash.visible=false
 if(held){
   const release=smoothstep(action,.036,.18)
   const ready=action<.18?1-smoothstep(action,.115,.18):smoothstep(action,.63,.98)*charge
   held.visible=ready>.004
   held.scale.setScalar(1.07*ready)
   held.position.set(-.011,.013+.193*release*(1-action),-.465*release*(1-action))
   held.rotation.set(-.55,.12,.159+release*(1-action)*2)
 }else{
   const {core,shield,meter,colour}=rig
   const pulse=sin(pi*smoothstep(action,0,.39))
   // The recoil tips a Taser up. A stun gun is pushed straight at someone.
   core.position.set(slot===8?.0:-.004,slot===8?.035:.052,.02-.05*peak)
   core.rotation.set(slot===8?-.34-.35*peak:.02+.3*pulse,slot===8?.1:.3-.12*peak,slot===8?.1:.04)
   core.scale.setScalar(1.16)
   shield.visible=slot===9||charge>.98&&Math.sin(charge*40+action*90)>-.2||pulse>.05
   meter.setDrawRange(0,6*Math.round(80*charge))
   light.color.copy(colour).multiplyScalar(.13+charge*.98+pulse*1.03)
   flash.visible=pulse>.01
   rig.halo.material.opacity=.25+.55*pulse
   if(slot===9)flash.position.set(-.09,.12,-.33);else flash.position.set(-.01,.19,-.06)
   flash.scale.setScalar(.5*pulse)
 }
}
