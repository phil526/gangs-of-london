import * as T from 'three'

const ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
const tau=Math.PI*2
const targets=[new T.Vector3(),new T.Vector3()]
// Travel is measured over a full left/right stride. In stance the foot
// moves back by exactly the distance travelled, even on a diagonal.
// An eased recovery carries the trailing heel up and over into heel strike.
export function gait(char,phase,motion,run,duck,right,forward,stride,slope=0,prone=0){
 const {a:root,p,legs,knees,feet}=char
 const sideStep=Math.abs(right),power=ease(motion,0,.55)
 const span=(.4+.177*motion+.075*run)*(1-.54*sideStep)*(1-.52*duck)
 const contact=Math.min(.49,span/stride)
 const beat=phase-Math.PI*(.5+contact),step=Math.cos(beat)
 const shift=motion*(1-.75*duck)
 p.position.x-=step*shift*(.04-.015*run)
 p.position.y-=Math.cos(2*beat)*motion*(.024+.017*run)*(1-.8*duck)
 p.rotation.z+=shift*(.042*step+.028*run*Math.sin(beat))
 p.rotation.x+=.043*shift*Math.sin(beat*2-.5)
 const yaw=root.rotation.y,sin=Math.sin(yaw),cos=Math.cos(yaw)
 for(let k=0;k<2;k++){
   const side=k?1:-1,cycle=(phase/tau+.75+k*.5)%1
   const push=ease(cycle/contact,.6,1)
   const u=Math.max(0,(cycle-contact)/(1-contact))
   // Match both the position and the velocity at the ends of the arc.
   const path=u?span*(ease(u,0,1)-.5)-(stride-span)*u*(1-u)*(1-2*u)*Math.exp(-16*u*(1-u)):span*.5-stride*cycle
   const arc=Math.sin(Math.PI*u)
   // A walking or crouched step always has a supporting sole. A runner
   // leaves the ground briefly as the weight transfers to the other foot.
   const flight=mix(ease(cycle,.5,.68),1,run*(1-duck))
   const lift=arc*(.4+.6*arc)*motion*(.154+.104*run)*(1-.69*duck)*flight
   const length=path*power
   const roll=u?.38+.56*arc-.58*ease(u,.21,1):.38*push-.2*(1-ease(cycle/contact,0,.27))
   const pitch=roll*motion*(1-.83*duck)*forward
   const foot=feet[k],ankle=targets[k]
   // Recover the ankle height from the curved toe or heel of the shoe.
   const sole=.085*foot.scale.y*Math.cos(pitch)+foot.scale.z*Math.sin(pitch)*(pitch>0?.177:-.095)
   const z=length*forward/root.scale.z+side*(.036*(1-power+power*duck)+.077*sideStep)+.138*duck
   const x=length*right/root.scale.x+side*(.068+.071*duck+.054*sideStep)
   const ground=slope*((z+p.position.z)*root.scale.z*cos-(x+side*.101)*root.scale.x*sin)/root.scale.y
   ankle.set(x-p.position.x,ground+sole+lift,z)
   ankle.pitch=pitch
   // Lower the pelvis if a downhill landing would overextend either leg.
   const reach=-knees[k].position.y-foot.position.y-.004
   const down=Math.sqrt(Math.max(0,reach*reach-ankle.x**2-ankle.z**2))
   p.position.y=Math.min(p.position.y,ankle.y+down)
 }
 for(let k=0;k<2;k++){
   const side=k?1:-1,{x,y,z,pitch}=targets[k]
   const down=p.position.y-y,turn=side*(.055+.285*duck)+.28*right*motion
   const fore=z*Math.cos(turn)+x*Math.sin(turn)
   const lateral=x*Math.cos(turn)-z*Math.sin(turn)
   const upper=-knees[k].position.y,lower=-feet[k].position.y
   const cosine=(x*x+z*z+down*down-upper*upper-lower*lower)/(2*upper*lower)
   const knee=Math.acos(T.MathUtils.clamp(cosine,-1,1))
   const hip=Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee))
   const thigh=-Math.atan2(fore,Math.hypot(down,lateral))-hip
   const roll=Math.atan2(lateral,down)
   legs[k].position.set(p.position.x+side*.101,p.position.y,p.position.z)
   legs[k].rotation.set(thigh,turn,roll,'YZX')
   knees[k].rotation.x=knee
   feet[k].rotation.set(-thigh-knee,0,-roll,'XYZ')
   if(pitch)feet[k].rotateX(pitch)
 }
 if(prone)lowCrawl(char,phase,motion,right,forward,slope,prone)
}

const ankle=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3(),up=new T.Vector3()
const offset=new T.Vector3(),normal=new T.Vector3(),sideways=new T.Vector3()
const sole=new T.Quaternion(),shin=new T.Quaternion(),toe=new T.Euler()
// Reach back one leg at a time, rolling onto the inside of the trainers.
// The foot and knee heights are measured along the local ground plane,
// including on a ramp. Keep the same joint lengths through the transition.
function lowCrawl({a,p,legs,knees,feet,belly},phase,motion,right,forward,slope,prone){
 const tilt=slope*Math.cos(a.rotation.y)*a.scale.z/a.scale.y
 up.set(slope*Math.sin(a.rotation.y)*a.scale.x/a.scale.y,1,-tilt)
 const power=ease(motion,0,.23),pass=power*Math.sin(phase)
 const transfer=ease(prone,.16,1),reach=ease(prone,0,.93)
 const x=-.033*pass,z=-.088+.027*power*Math.cos(phase*2)
 p.position.lerp(offset.set(x,belly-.012*power*Math.cos(phase*2)-z*up.z-x*up.x,z),transfer)
 p.rotation.x=mix(p.rotation.x,1.395-Math.atan(tilt)+.022*power*Math.sin(2*phase),prone)
 p.rotation.y=mix(p.rotation.y,-.044-.11*pass,prone)
 p.rotation.z=mix(p.rotation.z,.045+.109*pass,prone)
 for(let k=0;k<2;k++){
   const side=k?1:-1,leg=legs[k],knee=knees[k],foot=feet[k]
   const top=-knee.position.y,bottom=-foot.position.y
   const t=ease(prone,k*.09,.91+k*.09)
   const draw=side*power*Math.cos(phase-.62)
   shin.multiplyQuaternions(leg.quaternion,knee.quaternion)
   sole.multiplyQuaternions(shin,foot.quaternion)
   ankle.copy(foot.position).applyQuaternion(shin)
     .add(offset.copy(knee.position).applyQuaternion(leg.quaternion)).add(leg.position)
   leg.position.set(p.position.x+side*.101,p.position.y,p.position.z)
   // Turn the toes outward as the knee comes forward. Use the broadest
   // points of the heel and toe to keep the sole on the ground.
   toe.set(1.84+.18*draw,0,side*(1.02+.13*draw),'ZXY')
   sole.slerp(shin.setFromEuler(toe),t)
   const v=offset.copy(up).applyQuaternion(shin.copy(sole).invert()).multiply(foot.scale)
   const edge=Math.abs(v.x)*.067+Math.max(-v.z*.164,v.z*.077)+Math.abs(v.y)*.085
   const height=Math.max(edge,-v.z*.191+Math.abs(v.x)*.036+.053*v.y)
   const lift=.047*Math.max(0,side*pass)
   ankle.x=mix(ankle.x,side*.249+.073*draw*right,t)
   ankle.z=mix(ankle.z,z-.718+.069*draw*forward,t)
   ankle.y=mix(ankle.y,height+lift-up.x*ankle.x-up.z*ankle.z,ease(prone,0,.12))
   axis.subVectors(ankle,leg.position)
   const distance=T.MathUtils.clamp(axis.length(),.03,top+bottom-.001)
   axis.normalize()
   const along=(distance*distance+top*top-bottom*bottom)/(2*distance)
   const radius=Math.sqrt(Math.max(0,top*top-along*along))
   // The knee lies on a circle around the hip-to-ankle line. Swing the
   // bend outwards, and stop when the knee meets the ground.
   pole.set(0,0,1).applyQuaternion(leg.quaternion)
   pole.lerp(offset.set(side,-1.25,.32),reach)
   pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   normal.copy(up).addScaledVector(axis,-up.dot(axis))
   const limit=(.089-up.dot(leg.position)-along*up.dot(axis))/Math.max(.0001,radius*normal.length())
   normal.normalize()
   if(pole.dot(normal)<limit){
     const v=Math.min(limit,1)
     pole.addScaledVector(normal,-pole.dot(normal)).setLength(Math.sqrt(1-v*v)).addScaledVector(normal,v)
   }
   sideways.crossVectors(pole,axis)
   normal.copy(axis).multiplyScalar(-along/top).addScaledVector(pole,-radius/top)
   offset.crossVectors(sideways,normal)
   leg.quaternion.setFromRotationMatrix(joint.makeBasis(sideways,normal,offset))
   knee.rotation.x=Math.acos(T.MathUtils.clamp((distance*distance-top*top-bottom*bottom)/(2*top*bottom),-1,1))
   foot.quaternion.copy(shin.multiplyQuaternions(leg.quaternion,knee.quaternion).invert()).multiply(sole)
 }
}
// Both replay cameras record the solved joints, including the foot's
// heading and the hip shift. Reuse each slot in the rolling history.
export function sampleJoints({p,legs,knees,feet},data=new Float32Array(20)){
 p.position.toArray(data)
 data[3]=p.rotation.x;data[4]=p.rotation.y;data[5]=p.rotation.z
 for(let k=0;k<2;k++){
   const i=6+k*7,l=legs[k].rotation,f=feet[k].rotation
   data[i]=l.x;data[i+1]=l.y;data[i+2]=l.z;data[i+3]=knees[k].rotation.x
   data[i+4]=f.x;data[i+5]=f.y;data[i+6]=f.z
 }
 return data
}
export function poseJoints({p,legs,knees,feet},left,right=left,f=0){
 const j=i=>mix(left[i],right[i],f)
 // A folded leg may cross the ±π seam as it extends. Blend the short
 // arc between sampled orientations instead of spinning the foot around.
 const turn=(part,i,order)=>{
   part.rotation.set(left[i],left[i+1],left[i+2],order)
   if(f)part.quaternion.slerp(shin.setFromEuler(toe.set(right[i],right[i+1],right[i+2],order)),f)
 }
 p.position.set(j(0),j(1),j(2));p.rotation.set(j(3),j(4),j(5))
 for(let k=0;k<2;k++){
   const i=6+k*7
   legs[k].position.set(p.position.x+(k?.101:-.101),p.position.y,p.position.z)
   turn(legs[k],i,'YZX')
   knees[k].rotation.x=j(i+3)
   turn(feet[k],i+4,'XYZ')
 }
}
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
 const {a:root,p,legs,knees,feet,shade,loose,smudge}=a.char
 loose.visible=smudge.visible=false
 for(const o of a.char.contact)o.visible=false
 root.rotation.order='YXZ'
 root.rotation.set(0,0,0)
 p.position.set(0,.89,0);p.rotation.set(0,0,0,'YXZ')
 shade.scale.set(1,1,1);shade.position.set(0,.026,0);shade.rotation.set(-Math.PI/2,0,0)
 for(let k=0;k<2;k++){
   legs[k].position.set(k?.101:-.101,.89,0)
   legs[k].rotation.set(0,0,0,'ZXY');knees[k].rotation.set(0,0,0);feet[k].rotation.set(0,0,0,'XYZ')
 }
}
// Choose a clear direction in the actor's local space. Each transition
// starts at the current stride, including the tucked pose at a wall.
export function startFall(a,source,free){
 const yaw=a.char.a.rotation.y,cos=Math.cos(yaw),sin=Math.sin(yaw)
 const dx=a.x-source.x,dz=a.z-source.z
 const distance=Math.max(.1,Math.hypot(dx,dz))
 const forceX=(dx*cos-dz*sin)/distance,forceZ=(dx*sin+dz*cos)/distance
 const choices=[['back',0,-1],['trip',0,1],['left',-1,0],['right',1,0],['fold',a.n%2?1:-1,0]]
 let best=-Infinity,pick
 for(const [name,x,z] of choices){
   const X=x*cos+z*sin,Z=z*cos-x*sin
   const momentum=(a.strideX*x+a.strideZ*z)*a.motion
   let weight=Math.random()+.32*(forceX*x+forceZ*z)+.46*momentum+(name==='fold'?a.duck*.83:0)
   if(name===a.lastFall)weight-=.9
   if(free){
     if(!free(a.x+X*1.23,a.z+Z*1.23))weight-=5
     if(!free(a.x-X*.67,a.z-Z*.67))weight-=1.5
   }else weight-=Math.abs(Z)*2
   if(weight>best){best=weight;pick={name,x,z,forceX,forceZ}}
 }
 a.lastFall=pick.name
 a.fallPose=fallStart(a,pick)
 a.cover=null
}
export function fallStart(a,pick){
 const {a:root,p,legs,knees,feet}=a.char
 // The front pouch, peaked caps and padded jackets have different
 // resting depths. Keep these in local space so body scale still applies.
 const chest=a.faction===1?.248:a.faction===0&&a.n!==2?.201:a.faction===2?.193:.18
 const prone=a.prone||0
 const ground=prone>.36?{name:'settle',x:0,z:1,joints:sampleJoints(a.char)}:null
 return {...pick,...ground,prone,yaw:root.rotation.y,hip:p.position.clone(),spine:p.rotation.clone(),
   chest,slope:a.slope||0,
   legs:legs.map((l,k)=>[l.rotation.x,l.rotation.z,knees[k].rotation.x,feet[k].rotation.x,feet[k].rotation.z,l.rotation.y,feet[k].rotation.y]),
   pace:a.phase,carry:a.carry||0,look:a.look??0,kick:a.pulse??0,right:a.strideX??0,forward:a.strideZ??0,
   focus:a.focus,motion:a.motion,duck:a.duck,sprint:a.running,side:pick.x||((a.team+a.n)%2?1:-1)}
}
// A first-person life has no live third-person knockdown. Derive the
// same reaction for both cameras from the recorded approach and stride.
export function playerFall(a,body,source){
 const {heading,duck,run}=body
 const x=body.x-source.x,z=body.z-source.z,dist=Math.max(.01,Math.hypot(x,z))
 const forceX=(x*Math.cos(heading)-z*Math.sin(heading))/dist
 const forceZ=(z*Math.cos(heading)+x*Math.sin(heading))/dist
 const side=Math.sign(forceX)||1
 const pick=duck>.65?{name:'fold',x:side,z:0}:
   run>.6||forceZ>.68?{name:'trip',x:0,z:1}:
   Math.abs(forceX)>.68?{name:side>0?'right':'left',x:side,z:0}:{name:'back',x:0,z:-1}
 return fallStart({...a,...body,pulse:body.kick,running:run},{...pick,forceX,forceZ})
}
export function animateFall(a,range,time){
 const {a:root,p,legs,knees,feet,shade}=a.char
 const pose=a.fallPose
 if(!pose)return
 const {x,z,side,name,forceX=0,forceZ=0}=pose
 const fold=name==='fold',front=name==='trip',back=name==='back'
 const pace=pose.pace??a.phase,leadFoot=Math.cos(pace)<0?1:-1
 const duration=(pose.joints ? .68 : fold?1.15:front?.91:back?.97:1.02)-.087*pose.duck
 const t=T.MathUtils.clamp((2.6-a.dead)/duration,0,1)
 // The shoulders recoil first. The weight then transfers through one
 // buckling knee, the hips land, and the shoulders follow onto the ground.
 const stagger=ease(t,0,.132)-ease(t,.132,.346)
 const buckle=ease(t,.035,fold?.33:.24)
 const drop=ease(t,fold?.30:.119,.737)
 const roll=ease(t,fold?.36:.145,.802)
 const curl=Math.sin(Math.PI*roll)
 const impact=ease(t,.737,.813)-ease(t,.813,.953)
 const settle=ease(t,.799,1)
 const early=ease(t,0,.235),letGo=ease(t,.065,.555)
 pose.catch=ease(t,.18,.59)-ease(t,.63,.9)
 pose.curl=curl
 pose.settle=settle
 if(pose.joints){
   // Already on the ground. The braced arms give way, the chin lowers
   // and the legs settle without lifting the hips into a standing fall.
   poseJoints(a.char,pose.joints)
   lowCrawl(a.char,pace,0,0,0,pose.slope,drop)
   p.rotation.x+=.09*drop-.095*stagger
   p.rotation.z+=side*(.11*stagger+.06*drop)
 }else{
   const speed=pose.motion*(.45+.55*pose.sprint)
   const twist=side*(.14*early+.19*curl+.052*impact-.055*settle)+.093*forceX*stagger
   const folded=fold?.435:front?.604:.648
   const height=back?.182:front?pose.chest:fold?.311:.293
   const hip=mix(mix(pose.hip.y,Math.min(pose.hip.y,folded),buckle),height,drop)+.039*impact
   const slide=ease(t,.09,.89)*(front?.34+.17*speed:back?.249:fold?.099:.213)
   const drift=(.068*early+.146*curl)*speed
   const lean=buckle*(1-roll)
   let lift=0
   const yaw=pose.yaw+twist,incline=Math.atan(pose.slope)*drop
   root.rotation.set(-incline*Math.cos(yaw),yaw,-incline*Math.sin(yaw),'YXZ')
   p.position.set(mix(pose.hip.x,x*slide,early)+pose.right*drift+forceX*.044*stagger,
     hip,mix(pose.hip.z,z*slide,early)+pose.forward*drift+forceZ*.048*stagger)
   p.rotation.set(
     mix(pose.spine.x,front?1.485:back?-1.51:fold?.234:.118,roll)+
       (fold?.49:front?.253:back?-.24:.194)*lean+forceZ*.148*stagger-z*.081*impact,
     mix(pose.spine.y,.17*side,roll)+.252*side*curl+.138*side*stagger-.065*side*settle,
     mix(pose.spine.z,(fold?-1.382:-1.462)*x,roll)+side*(.139*lean+.074*impact)-forceX*.159*stagger,'YXZ')
   for(let k=0;k<2;k++){
     const s=k?1:-1,lead=s===(x?side:leadFoot),v=pose.legs[k],leg=legs[k]
     const tuck=ease(t,lead?.012:.084,fold?.381:.31)
     const land=ease(t,(fold?.31:.141)+(lead?0:.067),lead?.727:.804)
     const recoil=(ease(t,.69,.79)-ease(t,.79,lead?.929:1))*(lead?.143:.279)
     const support=fold?2.406:front?1.47:back?1.4:1.61
     const bend=front?(lead?.46:.713):back?(lead?.38:.974):fold?(lead?1.13:1.61):lead?.34:.83
     const upper=front?(lead?1.411:1.354):back?(lead?-1.633:-2.002):fold?(lead?-.96:-1.16):lead?-.42:-.17
     const spread=x?-x*(lead?1.476:1.345):s*(lead?.21:.32)
     const tucked=-support*.5+(lead?-.126:.082)+(front?.226:back?-.112:0)
     leg.position.set(p.position.x+s*.101*(1-land*Math.abs(x)),hip-x*s*.092*land,p.position.z)
     leg.rotation.set(mix(mix(v[0],tucked,tuck),upper,land)-recoil*.41,
       v[5]*(1-land),mix(v[1],spread,Math.sin(land*Math.PI*.5))+s*.113*curl,'YZX')
     knees[k].rotation.x=mix(mix(v[2],support,tuck),bend,land)+recoil
     feet[k].rotation.set(mix(mix(v[3],-tucked-support,tuck),front?.24:back?-.25:.04,land)-.3*recoil,
       v[6]*(1-land),mix(v[4],s*.275,land))
     lift=Math.max(lift,floorLift(leg,knees[k],feet[k]))
   }
   p.position.y+=lift
   for(const leg of legs)leg.position.y+=lift
 }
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
 const prone=mix(pose.prone,pose.joints?1:0,early)
 a.char.lod(range,0,pose.motion*(1-early),pace,pose.focus*(1-early),pose.look*(1-early),pose.kick*(1-early),letGo,pose.duck*(1-early),pose.sprint*(1-early),time,pose,pose.carry*(1-early),prone)
 pose.tracked=true
 if(pose.released){
   const {at,start,turn,target,sign}=pose.released
   const rest=sign>0?.094:.051
   const h=Math.max(.04,start.y-rest)
   const u=(t-at)/Math.sqrt(h/5.5)
   const bounce=u>1&&u<1.34?Math.sin((u-1)*Math.PI/.34):0
   const travel=1-Math.pow(1-Math.min(1,u/1.64),2)
   loose.visible=smudge.visible=true
   loose.position.set(mix(start.x,.69*sign,travel),rest+h*Math.max(0,1-u*u)+.054*bounce,
     mix(start.z,front?.83:.42,travel))
   loose.quaternion.copy(turn).slerp(target,ease(u,0,.98))
   loose.rotateX(.131*bounce)
   smudge.position.set(loose.position.x,.027,loose.position.z)
   smudge.rotation.z=-sign*.72
   smudge.scale.setScalar(.26+.74*ease(u,.31,1))
 }
}
