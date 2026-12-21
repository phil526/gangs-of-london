// Foreground animation only. Use the existing game clocks so interruptions,
// slow frames and swapping back into a cached model don't desynchronise it.
import {MathUtils,Vector3} from 'three'
const ease=MathUtils.smoothstep
const windowed=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
export const sidePalm=new Vector3(-.11,-.234,.08)
const offset=new Vector3()

export function pistolPose(gun,aim,cycle,draw,run,pendulum,hipX,fit,kick){
 const {root,hand,weapon,gloves}=gun
 const {left,right,top}=gloves
 const hip=1-aim
 const reveal=windowed(cycle,0,.29,.63,1)
 const dip=windowed(cycle,.67,.88,.89,1)
 const loose=windowed(cycle,.06,.33,.55,.89)
 const sweep=windowed(cycle,.22,.48,.61,.88)
 const opening=windowed(cycle,.03,.25,.61,.92)
 const entry=ease(draw,0,1)
 const catchUp=windowed(1-draw,.5,.74,.75,1)
 const stride=run*(1-reveal)
 const raise=4*aim*hip
 root.position.x+=(.152*fit-hipX)*hip+.041*raise+.052*reveal*fit+.07*entry
 root.position.y+=.062*aim+.21*reveal-.108*dip-.015*raise-.34*entry+.023*catchUp+.05*stride
 root.position.z-=.46+.403*aim-.5*reveal-.136*stride-.103*entry
 root.rotation.set(root.rotation.x-.059*hip+.198*run+.11*reveal+.16*sweep-.077*dip-.22*entry+.16*stride,
   .105*hip+1.15*reveal+.27*entry-.68*stride+.1*pendulum,
   root.rotation.z+.035*hip-.435*reveal-.16*raise-.4*entry-.81*stride)
 weapon.scale.setScalar(1)
 // The returning hand trails the turn, then the fingers close last.
 hand.position.set(-.148*loose-.07*stride,-.156*sweep-.28*entry-.14*stride,-.173*loose+.06*entry)
 hand.rotation.set(.31*sweep,-.74*loose-.29*entry,.23*loose-.32*stride)
 hand.position.add(sidePalm).sub(offset.copy(sidePalm).applyQuaternion(hand.quaternion))
 const open=opening+.74*entry+.58*stride
 left.fingers.rotation.set(-.26*open,.83*open,.12*open)
 left.thumb.rotation.y=-.59*open
 right.thumb.rotation.x=.26*reveal
 right.arm.position.set(.116+.01*reveal,-.365,.313-.013*reveal)
 top.position.z=.074*Math.sin(Math.PI*kick)**2
}

export function followWrists(gun){
 // Let the sleeves lag behind the palm turn without moving the cuffs off
 // the wrists. The left arm also inherits its hand's local rotation.
 const {left,right}=gun.sleeves
 right.quaternion.copy(gun.root.quaternion).invert()
 left.quaternion.copy(gun.hand.quaternion).invert().multiply(right.quaternion)
}

export function riflePose(gun,aim,cycle,draw,run,heel,pendulum){
 const {root,hand}=gun
 const hip=1-aim
 const roll=windowed(cycle,.02,.27,.62,.97)
 const reach=windowed(cycle,.06,.31,.54,.93)
 const lift=windowed(cycle,.34,.54,.66,.86)
 const swing=windowed(cycle,.18,.41,.46,.67)
 gun.insert.position.y=-.306-.37*swing
 gun.insert.position.z=-.182+.084*swing
 gun.insert.rotation.x=.19-.32*swing
 const entry=ease(draw,0,1)
 const catchUp=windowed(1-draw,.42,.72,.74,1)
 const stride=run*(1-roll)
 root.position.x+=-.058*hip+.155*roll-.117*stride+.079*entry+.051*pendulum
 root.position.y+=.105*hip+.026*roll+.031*lift-.12*stride+.028*heel-.48*entry+.031*catchUp
 root.position.z-=.052*hip-.133*roll-.069*entry
 root.rotation.x+=.24*roll+.15*lift-.16*entry+.09*heel
 root.rotation.y+=.26*roll-.32*stride+.13*entry
 root.rotation.z+=-1.04*roll-.14*lift+.53*entry-.1*catchUp+.2*pendulum
 hand.position.set(.064*reach,-.56*reach+.23*lift-.19*swing,.26*reach+.11*entry)
 hand.rotation.set(.62*reach,-.38*reach,.41*reach-.34*entry)
}
