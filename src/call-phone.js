// The caller's own hand and mobile, shown in front of the lowered weapon
// while a killstreak call is being made. It has no clock of its own.
import * as T from 'three'
import {group,round,orb,paint} from './world.js'
import {lacquer} from './finish.js'
import {sleeve} from './sidearm.js'
import {factions} from './factions.js'
const {smoothstep}=T.MathUtils
const ink=0x141a27,pad=0x39465c,black=0x05070d
const contacts={0:'AIR SUPPORT',1:'THE KENNELS',6:'THE GARAGE',8:'THE HACKER',10:'CONTROL ROOM',11:'RIOT UNIT',12:'THE PILOT',13:'THE PILOT',14:'THE PILOT',15:'THE DRIVER',16:'THE ROADIES',17:'THE YOUNGERS',18:'THE SPARKY',19:'THE COUSINS',20:'THE GARAGE',21:'THE CLEANER',22:'THE UNCLE',23:'THE HACKER',24:'CONTROL ROOM',25:'THE BOOKIE'}
export function callPhone(hands){
 const rigs=new Map()
 let shown=null
 function build(team){
   const [cloth,edge]=factions[team].paint
   const root=group(),hand=group(),phone=group(),thumb=group()
   root.add(hand,phone)
   round(phone,0,0,0,.128,.25,.018,0xaebccb,.016)
   round(phone,0,0,.006,.122,.244,.014,black,.014)
   lacquer(phone,.5)
   const face=paint(256,512,()=>{})
   const screen=new T.Mesh(new T.PlaneGeometry(.112,.23),new T.MeshBasicMaterial({map:face,toneMapped:false}))
   screen.position.z=.0145;phone.add(screen)
   // The palm sits behind the case. Four fingertips fold round the far edge.
   round(hand,-.006,-.066,-.042,.122,.15,.056,ink,.026)
   orb(hand,-.052,-.09,-.026,.078,.13,.066,ink)
   for(let i=0;i<4;i++){
     const y=.026-i*.041
     round(hand,.05,y,-.026,.066,.036,.034,ink,.015).rotation.y=.42
     round(hand,.071,y,.003,.027,.034,.04,ink,.012)
     round(hand,.06,y,.021,.032,.031,.017,pad,.008).rotation.y=-.3
   }
   thumb.position.set(-.066,-.075,.004);hand.add(thumb)
   round(thumb,-.004,.012,.004,.04,.074,.04,ink,.018)
   round(thumb,.008,.052,.02,.034,.062,.028,ink,.013).rotation.z=-.3
   round(thumb,.02,.079,.026,.028,.036,.02,pad,.009).rotation.z=-.36
   lacquer(thumb,.15);lacquer(hand,.15)
   const tint=new T.Color(cloth).lerp(new T.Color(0x859aba),.4)
   const arm=sleeve(root,-1,tint,edge)
   arm.position.set(-.026,-.165,-.012);arm.scale.setScalar(.66);arm.rotation.set(.42,.1,0)
   hands.add(root)
   return {root,phone,thumb,face,edge:'#'+new T.Color(edge).getHexString(),key:''}
 }
 function draw(rig,kind,name,stage){
   const key=kind+name+stage
   if(rig.key===key)return
   rig.key=key
   const c=rig.face.image.getContext('2d'),mid=128
   const back=c.createLinearGradient(0,0,0,512)
   back.addColorStop(0,stage?'#0c5b46':'#1d2c52');back.addColorStop(1,'#070b16')
   c.fillStyle=back;c.fillRect(0,0,256,512)
   c.textAlign='center';c.fillStyle='#ffffff'
   c.font='bold 22px sans-serif';c.fillText(stage?'CALLING'+'.'.repeat(stage):'CONTACTS',mid,62)
   for(let i=0;i<stage;i++){
     c.strokeStyle='rgba(150,255,215,'+(.6-.17*i)+')';c.lineWidth=5
     c.beginPath();c.arc(mid,170,64+i*18,0,7);c.stroke()
   }
   c.fillStyle=rig.edge;c.beginPath();c.arc(mid,170,54,0,7);c.fill()
   if(kind===6)motorbike(c,mid,170)
   else{c.fillStyle='#0b1020';c.font='bold 58px sans-serif';c.fillText(contacts[kind][contacts[kind].startsWith('THE ')?4:0],mid,191)}
   c.fillStyle='#ffffff';c.font='bold 31px sans-serif';c.fillText(contacts[kind],mid+20,300,142)
   c.fillStyle='#b9c8df';c.font='bold 20px sans-serif';c.fillText(name,mid+20,334,134)
   c.fillStyle=stage?'#ff4b4b':'#35e07c';c.beginPath();c.arc(mid,428,43,0,7);c.fill()
   c.save();c.translate(mid,428);c.rotate(stage?2.36:0)
   c.strokeStyle='#ffffff';c.lineWidth=12;c.lineCap='round'
   c.beginPath();c.arc(12,-12,28,1.75,2.96);c.stroke();c.restore()
   rig.face.needsUpdate=true
 }
 // A blue bike instead of an initial, for Two Up.
 function motorbike(c,x,y){
   c.save();c.translate(x,y+6);c.strokeStyle='#1c43c4';c.fillStyle='#1c43c4';c.lineWidth=6;c.lineCap=c.lineJoin='round'
   for(const s of [-1,1]){c.beginPath();c.arc(s*25,10,13,0,7);c.stroke()}
   c.beginPath();c.moveTo(-25,10);c.lineTo(-9,-8);c.lineTo(12,-8);c.lineTo(25,10);c.moveTo(12,-8);c.lineTo(7,-24);c.lineTo(17,-26);c.stroke()
   c.beginPath();c.moveTo(-27,-12);c.lineTo(10,-15);c.lineTo(6,2);c.lineTo(-8,4);c.closePath();c.fill();c.restore()
 }
 // call: {amount 0 to 1, age, kind, name} from the match clock, or null.
 function update(call,team,aspect,reduced){
   if(!call||call.amount<=.001){if(shown)shown.root.visible=false;shown=null;return 0}
   if(!rigs.has(team))rigs.set(team,build(team))
   const rig=rigs.get(team)
   if(shown&&shown!==rig)shown.root.visible=false
   shown=rig;rig.root.visible=true
   const {amount,age,kind,name}=call,fit=Math.min(1,aspect*1.1)
   const tap=smoothstep(age,.2,.29)*(1-smoothstep(age,.3,.4))
   draw(rig,kind,name,age<.3?0:1+Math.floor((age-.3)*6)%3)
   rig.root.scale.setScalar(fit)
   rig.root.position.set(-.135*fit-.05*(1-amount),-.078-.5*(1-amount)-.006*tap,-.56)
   rig.root.rotation.set(-.2-.7*(1-amount)-.04*tap,.2+.25*(1-amount),.07+.3*(1-amount)+(age>.4&&!reduced?.006*Math.sin(age*70):0))
   rig.thumb.rotation.set(.12*tap,0,-.2-.3*tap)
   return amount
 }
 return {update}
}
