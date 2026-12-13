import * as T from 'three'

const ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
const joint=new T.Matrix4()
// Lowest point of the oriented sole in character space. Check the knee
// separately because it can touch the floor before the trainer does.
function floorLift(leg,knee,shoe){
 leg.updateMatrix();knee.updateMatrix();shoe.updateMatrix()
 joint.multiplyMatrices(leg.matrix,knee.matrix)
 const kneeLift=.072-joint.elements[13]
 joint.multiply(shoe.matrix)
 const m=joint.elements
 const sole=m[13]-.021*m[5]+.054*m[9]-.071*Math.abs(m[1])-.061*Math.abs(m[5])-.142*Math.abs(m[9])
 return Math.max(0,kneeLift,-sole)
}
export function resetPose(a){
 const {a:root,p,legs,knees,feet,shade}=a.char
 for(const o of a.char.contact)o.visible=false
 root.rotation.order='YXZ'
 root.rotation.set(0,0,0)
 p.position.set(0,.89,0);p.rotation.set(0,0,0,'YXZ')
 shade.scale.set(1,1,1);shade.position.set(0,.026,0);shade.rotation.set(-Math.PI/2,0,0)
 for(let k=0;k<2;k++){
   legs[k].position.set(k?.101:-.101,.89,0)
   legs[k].rotation.set(0,0,0,'ZXY');knees[k].rotation.set(0,0,0);feet[k].rotation.set(0,0,0)
 }
}
// Choose a clear direction in the actor's local space. Each transition
// starts at the current stride, including the tucked pose at a wall.
export function startFall(a,source,free){
 const yaw=a.char.a.rotation.y,cos=Math.cos(yaw),sin=Math.sin(yaw)
 const dx=a.x-source.x,dz=a.z-source.z
 const drive=(dx*sin+dz*cos)/Math.max(.1,Math.hypot(dx,dz))
 const choices=[['back',0,-1],['trip',0,1],['left',-1,0],['right',1,0],['fold',a.n%2?1:-1,0]]
 let best=-Infinity,pick
 for(const [name,x,z] of choices){
   const X=x*cos+z*sin,Z=z*cos-x*sin
   let weight=Math.random()+drive*z*.28+(name==='fold'?a.duck*.74:0)+(name==='trip'?a.running*.8:0)
   if(name===a.lastFall)weight-=.9
   if(!a.upper){
     if(!free(a.x+X*1.23,a.z+Z*1.23))weight-=5
     if(!free(a.x-X*.67,a.z-Z*.67))weight-=1.5
   }else weight-=Math.abs(Z)*2
   if(weight>best){best=weight;pick={name,x,z}}
 }
 a.lastFall=pick.name
 a.fallPose=fallStart(a,pick)
 a.cover=null
}
export function fallStart(a,pick){
 const {a:root,p,legs,knees,feet}=a.char
 return {...pick,yaw:root.rotation.y,hip:p.position.clone(),spine:p.rotation.clone(),
   legs:legs.map((l,k)=>[l.rotation.x,l.rotation.z,knees[k].rotation.x,feet[k].rotation.x,feet[k].rotation.z]),
   focus:a.focus,motion:a.motion,duck:a.duck,sprint:a.running,side:pick.x||((a.team+a.n)%2?1:-1)}
}
export function animateFall(a,range,time){
 const {a:root,p,legs,knees,feet,shade}=a.char
 const pose=a.fallPose
 if(!pose)return
 const {x,z,side,name}=pose
 const fold=name==='fold',front=name==='trip',back=name==='back'
 const t=Math.min(1,(2.6-a.dead)/(fold?1.13:front?.84:back?.89:.93))
 const drop=ease(t,fold?.31:.075,.81)
 const collapse=ease(t,.02,fold?.44:.48)
 const impact=ease(t,.71,.82)-ease(t,.82,.99)
 const early=ease(t,0,.26),letGo=ease(t,.055,.56)
 const curl=Math.sin(Math.PI*drop)
 const twist=side*(.18*early+.26*curl-.08*drop)
 const buckle=collapse*(1-drop)
 const height=(back?.161:front?.181:.273)
 const folded=fold?.493:front?.61:.68
 const hip=mix(mix(pose.hip.y,Math.min(pose.hip.y,folded),collapse),height,drop)+.035*impact
 const slide=drop*(front?.48:back?.225:.18)
 let lift=0
 root.rotation.y=pose.yaw+twist
 p.position.set(x*slide,hip,mix(pose.hip.z,z*slide,drop))
 p.rotation.set(
   mix(pose.spine.x,z*1.53+.065,drop)+(fold?.84:front?.47:back?-.3:.31)*buckle,
   mix(pose.spine.y,.13*side,drop)+.21*side*curl,
   mix(pose.spine.z,-1.485*x,drop)+side*(.13*buckle-.052*impact),'YXZ')
 for(let k=0;k<2;k++){
   const s=k?1:-1,lead=s===side,v=pose.legs[k]
   const leg=legs[k]
   const bend=lead?.32:.83
   const upper=front?1.34:back?(lead?-1.67:-2.02):lead?-.42:-.17
   const spread=x?(lead?1.465:1.33)*-x:s*(lead?.19:.31)
   const tuck=fold?(lead?-.26:-.93):front?(lead?-.28:.48):lead?-1.07:-.68
   leg.position.set(p.position.x+s*.101*(1-drop*Math.abs(x)),hip-x*s*.092*drop,p.position.z)
   leg.rotation.x=mix(mix(v[0],tuck,collapse),upper,drop)
   leg.rotation.z=mix(v[1],spread,Math.sin(drop*Math.PI*.5))+s*.122*curl
   knees[k].rotation.x=mix(mix(v[2],fold?1.84:lead?1.47:1.05,collapse),front?(lead?.39:.73):bend,drop)+.145*impact
   feet[k].rotation.x=mix(v[3],front?.24:back?-.25:.04,drop)
   feet[k].rotation.z=mix(v[4],s*.275,drop)
   lift=Math.max(lift,floorLift(leg,knees[k],feet[k]))
 }
 p.position.y+=lift
 for(const leg of legs)leg.position.y+=lift
 for(let i=0;i<2;i++){
   const o=a.char.contact[i],offset=i?-.56:.51
   o.visible=drop>.18
   o.position.set(p.position.x+x*offset,.024,p.position.z+z*offset)
   o.scale.setScalar(drop)
 }
 shade.position.x=p.position.x
 shade.position.z=p.position.z
 shade.scale.set(1+drop*(x?.78:.16),1+drop*(z?.98:.12),1)
 const {loose,smudge}=a.char
 if(letGo>.24&&!pose.released&&pose.tracked){
   const sign=x?-x:side
   pose.released={
     at:t,start:loose.position.clone(),turn:loose.quaternion.clone(),
     target:new T.Quaternion().setFromEuler(new T.Euler(0,sign*.72,-sign*Math.PI/2,'YXZ')),
     sign
   }
 }
 a.char.lod(range,0,pose.motion*(1-early),a.phase,pose.focus*(1-early),0,0,letGo,pose.duck*(1-early),pose.sprint*(1-early),time,pose)
 pose.tracked=true
 if(pose.released){
   const {at,start,turn,target,sign}=pose.released
   const h=Math.max(.04,start.y-.051)
   const u=(t-at)/Math.sqrt(h/5.5)
   const bounce=u>1&&u<1.34?Math.sin((u-1)*Math.PI/.34):0
   const travel=1-Math.pow(1-Math.min(1,u/1.64),2)
   loose.visible=smudge.visible=true
   loose.position.set(mix(start.x,.69*sign,travel),.051+h*Math.max(0,1-u*u)+.054*bounce,
     mix(start.z,front?.83:.42,travel))
   loose.quaternion.copy(turn).slerp(target,ease(u,0,.98))
   loose.rotateX(.131*bounce)
   smudge.position.set(loose.position.x,.027,loose.position.z)
   smudge.rotation.z=-sign*.72
   smudge.scale.setScalar(.26+.74*ease(u,.31,1))
 }
}
