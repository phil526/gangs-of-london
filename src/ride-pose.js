// Reuse the street skeleton and its two-bone solver for riding and reaching.
// Contact points are local to the tilting frame, just like the hardware.
import * as T from 'three'
import {gripPoint,pedalPoint} from './cycle-kit.js'
const {abs,sin,cos,PI}=Math,{lerp,smoothstep:smooth}=T.MathUtils
const pole=new T.Vector3(),target=new T.Vector3()

export function phoneGrab({rig,neck,reach,prop,phone},actor){
 phone.visible=false
 if(!(actor.grab>0))return
 const s=actor.hand===-1?-1:1,t=1-actor.grab/.48
 const swipe=smooth(t,0,.32)*(1-smooth(t,.42,.84))
 const tuck=smooth(t,.39,.72)*(1-smooth(t,.75,1))
 const arm=rig.arms[s===1?1:0],{hand}=arm
 prop.visible=false
 neck.rotation.y-=s*swipe*.49
 hand.position.lerp(target.set(s*.736,1.32,-.197),swipe)
 hand.position.lerp(target.set(s*.233,1.02,-.088),tuck)
 reach(arm,hand.position,pole.set(s*.62,-1,.47))
 hand.rotation.y-=s*swipe*1.14
 hand.rotation.x-=tuck*.72
 phone.visible=t>.24&&t<.81
 phone.position.copy(hand.position)
 phone.position.x-=s*.019
 phone.position.y+=.047
 phone.position.z-=.085
 phone.rotation.set(-.4,-s*.55,-s*swipe*.36,'YXZ')
}

export function ridePose(driver,v,time,amount,side){
 const {root,rig,neck,head,reach,prop,shade}=driver
 const {pelvis,chest,legs,arms}=rig
 const bike=v.kind==='bike',t=smooth(amount,0,1)
 const move=smooth(abs(v.speed),0,4),pedal=bike?move:0
 const rest=1-smooth(abs(v.speed),.08,1.38)
 const weight=sin(v.phase)*pedal,sway=.016*weight-.011*v.steer
 const bob=.007*sin(time*2.5)+.01*pedal*cos(2*v.phase)
 const brake=v.brake?move:0
 root.position.set(v.x,v.y,v.z)
 root.rotation.set(0,-v.yaw,-v.lean,'YXZ')
 prop.visible=false
 shade.scale.setScalar(0)
 pelvis.position.set(lerp(side*.78,sway-.048*rest,t),lerp(.957,lerp((bike?.989:1.083)+bob,.951,rest),t)-.045*sin(PI*t),
   (bike?.165:.039)*t+.036*brake)
 pelvis.rotation.set(0,bike?.046*weight:-.162,.023*weight,'YXZ')
 chest.position.copy(pelvis.position)
 chest.position.y+=.07
 const pitch=-(bike?.405:.141)-move*.084+brake*.094
 const twist=-v.steer*.29-.058*weight
 chest.rotation.set(lerp(-.085,pitch,t),twist,.043*weight+.035*v.steer,'YXZ')
 neck.rotation.set(-pitch*.78*t+sin(time*2.6)*.018,-twist*.38-v.steer*.21,.42*v.lean-.044*weight,'YXZ')
 head.userData.expression(time,v.steer,0,0,0)

 for(const leg of legs){
   const {side:s,shoe}=leg
   leg.plant=null
   leg.shade.scale.setScalar(0)
   if(bike){
     pedalPoint(shoe.position,s,v.phase)
     shoe.position.y+=.096
     shoe.position.z+=.071
   }else shoe.position.set(.036*s,.248,.03+.149*s)
   // Balance on one foot at the lights. Lift the toe over the pedal
   // before finding the deck again as the vehicle starts moving.
   if(s<0){
     shoe.position.lerp(target.set(bike?-.304:-.234,.084,.134),rest)
     shoe.position.x-=.062*sin(PI*rest)
     shoe.position.y+=.038*sin(PI*rest)
     leg.shade.scale.setScalar(rest*t)
     leg.shade.position.set(shoe.position.x,.016,shoe.position.z-.052)
   }
   // The far foot crosses the step-through opening first. The near foot
   // pushes off a little later, then finds the second pedal or the deck.
   const far=s!==side,u=far?smooth(amount,.02,.87):smooth(amount,.35,1)
   shoe.position.lerp(target.set(side*.78+s*.127,.084,s*.083),1-u)
   shoe.position.y+=sin(PI*u)*(far&&bike?.509:.152)
   shoe.position.z-=sin(PI*u)*.093
   reach(leg,shoe.position,pole.set(s*.258,0,-1))
   shoe.rotation.set(bike?-.094*cos(v.phase)*s*pedal:0,PI+(bike?-.068*s:.3),0,'YXZ')
 }
 for(const arm of arms){
   const {side:s,hand}=arm
   gripPoint(hand.position,s,bike,v.steer)
   hand.position.z+=.048
   hand.position.lerp(target.set(side*.78+s*.265,.934,.016),1-smooth(amount,.02,.69))
   reach(arm,hand.position,pole.set(s*.47,-1,.42))
   hand.rotation.set(-.137,-v.steer*.41,s*.13,'YXZ')
 }
 phoneGrab(driver,v)
}
