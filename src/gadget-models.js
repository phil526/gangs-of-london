// Arcade power-ups. Shared orb art keeps the three moving markers legible
// against both bright skies and the night streets.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,box,round,orb,paint,pi} from './world.js'
import {lacquer} from './finish.js'
import {sleeve} from './sidearm.js'
import {kit} from './kit.js'
import {factions} from './factions.js'

const graphite=0x101528,leather=0x263449,pad=0x44536a,alloy=0x8fabc0,ivory=0xfaf5dc
const bases={0:0x0740cd,1:0xd4380b,2:0x0b926e,3:0xed9414,4:0x7136bd,8:0x718b34,9:0xb28421}
const {sin,cos}=Math,{smoothstep,lerp}=T.MathUtils
const art=new Map(),templates=new Map()
let mist

function emblem(slot){
 if(art.has(slot))return art.get(slot)
 const colour=kit[slot].colour
 const map=paint(256,256,c=>{
   c.translate(128,128)
   const base=c.createRadialGradient(-14,-26,3,0,0,128)
   base.addColorStop(0,colour);base.addColorStop(.055,'#243147')
   base.addColorStop(.83,'#060b18');base.addColorStop(1,colour)
   c.fillStyle=base;c.fillRect(-128,-128,256,256)
   c.fillStyle='#fbffff';c.strokeStyle=colour;c.lineCap='round';c.lineJoin='round'
   c.shadowBlur=18;c.shadowColor=colour
   const star=(x,y,r,n,ratio)=>{
     c.beginPath()
     for(let i=0;i<2*n;i++){
       const a=i*pi/n,q=r*(i%2?ratio:1)
       c.lineTo(x+sin(a)*q,y-cos(a)*q)
     }
     c.closePath();c.fill()
   }
   c.lineWidth=4
   for(let i=0;i<4;i++){
     const a=i*pi/2
     c.beginPath();c.arc(0,0,106,a+.072,a+1.499);c.stroke()
   }
   if(slot===13){
     c.lineWidth=13
     for(const x of [-50,0,50]){
       c.beginPath();c.moveTo(x,66);c.bezierCurveTo(x-53,16,x+52,-12,x,-62);c.strokeStyle=colour;c.stroke()
     }
   }else if(slot===5){
     star(-24,-7,63,4,.34);star(45,-38,29,4,.36);star(33,43,37,4,.36)
   }else if(slot===6){
     star(0,0,87,10,.53);c.fillStyle='#ff5213';star(0,0,60,9,.51)
     c.fillStyle='white';star(0,0,31,7,.57)
   }else if(slot===7){
     for(let i=0;i<3;i++){
       c.rotate(pi*2/3);c.beginPath()
       c.moveTo(-70,-1);c.bezierCurveTo(-59,-79,55,-43,16,5)
       c.lineWidth=15;c.strokeStyle=i?'#d7fff2':colour;c.stroke()
     }
   }else{
     c.beginPath()
     for(const [x,y] of [[8,-74],[55,-74],[12,-9],[51,-9],[-36,79],[-15,14],[-53,14]])c.lineTo(x,y)
     c.fill()
     if(slot===9)for(const s of [-1,1]){
       c.lineWidth=9;c.beginPath();c.arc(0,0,76,s*pi/2+.99,s*pi/2+2.14);c.stroke()
     }
   }
 })
 const m=new T.MeshBasicMaterial({map})
 art.set(slot,m)
 return m
}
function ring(parent,r,t,z,material){
 return box(parent,0,0,z,1,1,1,material,new T.TorusGeometry(r,t,7,48))
}
// Keep luminous inlays to one draw per moving part. The regular lacquer
// pass batches the surrounding painted surfaces separately.
function finish(parent,light,coat){
 lacquer(parent,coat)
 const pieces=[]
 parent.traverse(o=>{if(o.material===light)pieces.push(o)})
 const local=parent.matrixWorld.clone().invert()
 const shapes=pieces.map(o=>{
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   return g.applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld))
 })
 pieces.forEach(o=>o.removeFromParent())
 parent.add(new T.Mesh(mergeGeometries(shapes),light))
}
function glow(colour){
 mist??=paint(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'white');g.addColorStop(.49,'#ffffff69');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 return new T.Sprite(new T.SpriteMaterial({map:mist,color:colour,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false}))
}
function seal(parent,slot,r,z,light){
 const face=new T.Mesh(new T.CircleGeometry(r,48),emblem(slot))
 face.position.z=z;parent.add(face)
 ring(parent,r+.003,.004,z-.002,alloy)
 ring(parent,r,.002,z+.001,light)
}

export function orbModel(slot){
 if(!templates.has(slot)){
   const g=group(),tint=bases[slot-5]
   const light=new T.MeshBasicMaterial({color:kit[slot].colour})
   box(g,0,0,0,1,1,1,tint,new T.SphereGeometry(.098,40,28))
   // A floating equatorial ribbon and interrupted luminous orbit.
   ring(g,.099,.009,0,graphite)
   ring(g,.109,.002,0,light)
   for(const s of [-1,1]){
     ring(g,.092,.004,.036*s,alloy)
     ring(g,.090,.003,.045*s,light)
     ring(g,.076,.008,.063*s,graphite)
     ring(g,.077,.002,.071*s,light)
   }
   for(let k=0;k<16;k++){
     const a=2*pi*k/16
     const m=box(g,.086*sin(a),.086*cos(a),.05,.014,.014,.02,k%4?tint:ivory)
     m.rotation.set(.48,0,-a,'ZXY')
   }
   seal(g,slot,.062,.099,light)
   ring(g,.063,.01,.084,graphite)
   const halo=glow(kit[slot].colour);halo.scale.setScalar(.314);g.add(halo)
   finish(g,light,.92)
   templates.set(slot,g)
 }
 return templates.get(slot).clone()
}

function glove(parent,team,slot,light){
 const [cloth,edge,trim]=factions[team].paint
 const electric=!kit[slot].throwable,tint=electric?bases[slot-5]:cloth
 const palm=group(),digits=[],thumb=group()
 parent.add(palm)
 // A fitted cuff connects the palm to the existing deformable crew sleeve.
 const cuff=sleeve(palm,1,trim,edge)
 cuff.position.set(.072,-.218,.224)
 oval(palm,.048,-.17,.119,.196,.145,.299,leather,.304)
 oval(palm,.01,-.133,-.014,.244,.115,.17,leather,.06)
 round(palm,.055,-.145,.144,.14,.089,.155,electric?graphite:pad,.032).rotation.x=.36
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
   round(finger,0,.047,-.066,.042,.055,.063,electric?tint:pad,.019).rotation.x=-.51
   tip.position.set(0,.061,-.062)
   oval(finger,0,.058,-.058,.051,.058,.062,leather,0)
   round(tip,0,.044,-.012,.046,.112,.057,graphite,.021)
   round(tip,0,.067,-.025,.044,.073,.051,pad,.02)
   round(tip,0,.058,.016,.037,.025,.016,electric?tint:pad,.005)
   round(tip,0,.044,.016,.037,.004,.012,electric?pad:leather,.001)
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

function gauntlet(parent,slot,light){
 const violet=slot===9,core=group(),shield=group()
 parent.add(core)
 // Both designs use a floating arcade glyph over a wrist display. One
 // has a sunburst silhouette, the other nests two luminous satellites.
 const tint=bases[slot-5]
 const n=violet?6:8
 for(let k=0;k<n;k++){
   const a=k*2*pi/n,part=group()
   part.rotation.z=a;shield.add(part)
   round(part,0,.11,-.013,.075,.074,.061,tint,.017)
   round(part,0,.122,.019,.056,.033,.016,graphite,.006)
   box(part,0,.131,.03,.04,.009,.008,light)
   if(violet)box(part,0,.157,0,1,1,1,light,new T.OctahedronGeometry(.012))
 }
 ring(core,.093,.019,0,graphite)
 ring(core,.108,.004,.016,light)
 seal(core,slot,.079,.035,light)
 if(violet)for(const s of [-1,1]){
   const orbit=ring(core,.185,.003,0,light)
   orbit.rotation.set(1.046,.47*s,0)
 }else{
   for(let j=0;j<4;j++){
     const x=(j-1.5)*.064
     round(core,x,.12,-.052,.06,.114,.073,graphite,.021)
     round(core,x,.146,-.022,.041,.04,.021,light,.008)
   }
 }
 finish(shield,light,.85);finish(core,light,.75)
 core.add(shield)
 const meter=new T.RingGeometry(.069,.074,80,1,pi/2)
 box(core,0,0,.036,1,1,1,light,meter)
 const halo=glow(kit[slot].colour);halo.scale.setScalar(.443);core.add(halo)
 return {core,shield,meter,colour:light.color.clone()}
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
 const rig=held?null:gauntlet(weapon,slot,light)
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
 thumb.rotation.z=.32*open
 thumb.position.x=-.05-.037*open
 for(let i=0;i<palm.digits.length;i++){
   const {finger,tip}=palm.digits[i]
   finger.rotation.x=lerp(held?.13:-.16,-.457,open)
   finger.rotation.z=(i-1.5)*(.195+.112*open)
   tip.rotation.x=lerp(held?.71-.31*i:.17,-.28,open)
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
   core.position.set(.003,slot===8?-.006:.043,.025-.083*peak)
   core.rotation.set(-.424,-.11,.16-.15*open)
   core.scale.setScalar((slot===8?1:.831)+.12*pulse)
   shield.rotation.z=(slot===9?pi/3:pi/4)*smoothstep(action,0,.7)
   meter.setDrawRange(0,6*Math.round(80*charge))
   light.color.copy(colour).multiplyScalar(.13+charge*.98+pulse*1.03)
   flash.visible=pulse>.01
   flash.position.set(-.032,.069,-.095)
   flash.scale.setScalar(.68*pulse)
 }
}
