import * as T from 'three'
import {group,orb,round,batch,shadow} from './world.js'
import {portrait} from './portraits.js'
import {hairstyle} from './hair.js'
import {trainer} from './tailoring.js'
import {seatPose} from './seat-pose.js'
import {stepSpan,floor} from './on-foot.js'
import {weave,stitchMeshes} from './textiles.js'
import {headgear} from './cast.js'
import {handset} from './cycle-kit.js'
import {ridePose,phoneGrab} from './ride-pose.js'

const {sin,cos,abs,PI,sqrt}=Math
const {clamp,lerp,smoothstep}=T.MathUtils
const skinTone=team=>team===8?0xe5af8e:team===9?0xefb193:0xd89774
const teal=0x125c5d,ivory=0xfff6de,black=0x191c28
const down=new T.Vector3(0,-1,0)
const hips=.98,shoulders=1.45,ankles=.084

// Cut the suit on a straight bind pose. All four limbs, the neck, the collar
// and both halves of the torso share a single indexed skin.
function tracksuit(root,team){
 const skin=skinTone(team),knit=team===8?0x092d2b:team===9?0x0e0c19:0x0b353c
 const xyz=[],rgb=[],uv=[],indices=[],weights=[],joints=[],bones=[]
 function joint(x,y){
   const bone=new T.Bone()
   bone.position.set(x,y,0)
   bone.userData.index=bones.length
   bones.push(bone);root.add(bone)
   return bone
 }
 const pelvis=joint(0,hips),chest=joint(0,1.05)
 const colour=new T.Color()
 function point(x,y,z,c,light,bone,next=bone,w=0){
   xyz.push(x,y,z)
   uv.push((x+z*.77)*2.75,y*2.75)
   colour.setHex(c).multiplyScalar(light*1.19).toArray(rgb,rgb.length)
   joints.push(bone.userData.index,next.userData.index,0,0)
   weights.push(1-w,w,0,0)
 }
 function panel(rows,n,sample){
   const start=xyz.length/3
   for(const [j,row] of rows.entries())for(let i=0;i<n;i++){
     const a=i*2*PI/n
     sample(row,a,sin(a),cos(a))
     if(!j)continue
     const k=start+j*n+i,l=start+j*n+(i+1)%n
     indices.push(k-n,l-n,k,l-n,l,k)
   }
 }

 // Width, depth and colour breaks at the hem, chest tape and shoulders.
 const jacket=[
   [.925,.145,.086,knit],[.922,.177,.12,knit],[.926,.192,.129,knit],[.936,.192,.131,knit],[.963,.188,.13,knit],
   [.967,.187,.131,knit],[.969,.19,.131],[.98,.194,.134],[.998,.201,.137],
   [1.016,.2,.135],[1.032,.192,.13],[1.049,.194,.131],[1.068,.189,.128],
   [1.09,.185,.126],[1.113,.184,.124],[1.139,.18,.123],[1.16,.182,.123],
   [1.182,.18,.125],[1.2,.181,.126],[1.225,.188,.129],[1.254,.192,.13],
   [1.278,.197,.132],[1.288,.2,.132,knit],[1.294,.202,.132,knit],
   [1.296,.202,.133,ivory],[1.303,.204,.134,ivory],[1.329,.208,.137,ivory],
   [1.35,.212,.137,ivory],[1.372,.217,.135,ivory],[1.38,.219,.135,ivory],
   [1.382,.22,.134,knit],[1.386,.22,.134,knit],[1.389,.22,.135],
   [1.416,.227,.134],[1.439,.231,.131],[1.46,.234,.124],[1.48,.23,.117],
   [1.497,.216,.106],[1.516,.195,.099],[1.533,.142,.092],[1.541,.099,.087],
   [1.552,.078,.068,knit]
 ]
 panel(jacket,64,([y,w,d,c=teal],a,x,z)=>{
   // Broad folds over the shoulder blades, shorter alternating creases
   // gathering over the waistband and a shallow arc across the back.
   const full=smoothstep(y,.968,1.003)*(1-smoothstep(y,1.4,1.53))
   const gather=1-smoothstep(y,1,1.24)
   const pleat=sin(a*9+sin(15*y+3*x)+.3)+.6*cos(16*a-12*y+x*2)
   const crease=sin(91*y+3*sin(3*a-8*y))*(.56+.44*cos(5*a+12*y))
   const wrinkle=full*(pleat*(.014+.018*gather)+crease*.059*gather)
   const dark=1-.39*abs(x)**6-.45*smoothstep(y,1.459,1.56)-.23*(1-smoothstep(y,.932,.974))
   const roll=.018*(1.3*x*x-.5)*full
   const front=z<-.999
   if(team===8){
     const puff=.5+.5*cos(y*86)
     w+=.011*puff;d+=.014*puff
     c=y<.97?knit:puff<.19?0x134134:0x184f43
   }else if(team===9)c=y>1.38?0x302938:0x171622
   if(z<-.99&&!front)x*=.16
   const shape=v=>Math.sign(v)*abs(v)**.83*(1+wrinkle)
   point(w*shape(x),y-roll+.009*crease*gather*full,d*shape(z),front?knit:c,dark+wrinkle*3.33,
     pelvis,chest,smoothstep(y,.99,1.275))
 })

 // Ribbed stand collar and neck. The open edge dips below the chin.
 panel([[1.498,.122],[1.521,.109],[1.544,.103],[1.579,.101],[1.588,.102],[1.59,.096],[1.58,.082],[1.526,.071]],48,
   ([y,w],a,x,z)=>point(x*w,y-.041*Math.max(0,-z)**5,z*w*.921-.008,y<1.58?knit:teal,
     .91+.22*cos(24*a),chest))
 panel([[1.508,.071],[1.552,.068],[1.613,.064],[1.669,.062]],32,
   ([y,w],a,x,z)=>point(x*w,y,z*w-.023,skin,.55+.18*z,chest))
 panel([[.867,.089,.047],[.898,.15,.093],[.925,.173,.103],[.965,.181,.109],[1.01,.154,.101]],40,
   ([y,w,d],a,x,z)=>point(x*w,y,d*z,black,.78+.12*cos(6*a),pelvis))

 function limb(side,leg){
   const x0=side*(leg?.09:.197),y0=leg?hips:shoulders
   const a=leg?.455:.321,b=leg?hips-ankles-a:.266
   const top=joint(x0,y0),mid=joint(x0,y0-a),bottom=joint(x0,y0-a)
   const parent=leg?pelvis:chest
   // The intermediate bone turns half as far as the elbow or knee.
   // This retains the outside of a bent sleeve as the hand comes up.
   const rows=leg?[
     [-.095,.018],[-.065,.077],[-.03,.077],[0,.086],[.04,.09],[.081,.098],
     [.115,.097],[.152,.094],[.189,.091],[.227,.088],[.279,.083],[.31,.081],
     [.34,.08],[.371,.075],[.395,.077],[.42,.074],[.44,.076],[.465,.074],
     [.49,.069],[.512,.073],[.538,.071],[.566,.074],[.595,.074],[.62,.072],
     [.661,.068],[.69,.064],[.725,.059],[.75,.058],[.772,.061],[.791,.06],
     [.809,.056],[.831,.061],[.844,.057],[.854,.052],[.89,.051],[.91,.042]
   ]:[
     [-.064,0],[-.06,.029],[-.051,.05],[-.039,.066],[-.019,.078],
     [.005,.083],[.033,.084],[.055,.082],[.064,.082,knit],[.068,.082,knit],
     [.07,.082,ivory],[.082,.083,ivory],[.104,.082,ivory],[.123,.08,ivory],
     [.146,.078,ivory],[.154,.078,ivory],[.156,.078,knit],[.162,.077,knit],
     [.165,.077],[.191,.076],[.213,.074],[.238,.073],[.259,.072],[.281,.067],
     [.3,.07],[.323,.066],[.346,.068],[.366,.065],[.392,.068],[.421,.067],
     [.439,.065],[.461,.064],[.481,.06],[.496,.061],[.514,.059],[.531,.054],
     [.542,.047],[.545,.046,knit],[.573,.044,knit],[.584,.043,knit],[.586,.033,knit]
   ]
   panel(rows.reverse(),32,([h,r,c=leg?black:teal],angle,x,z)=>{
     const gather=smoothstep(h,leg?.327:.194,a)*(1-smoothstep(h,a,a+.148))
       +smoothstep(h,a+.104,a+b-.087)*(1-smoothstep(h,a+b-.065,a+b-.033))
     const crease=sin(136*h+2.6*z+1.5*x*side+.76*sin(4*angle+9*h))
     const fold=cos(6*angle+sin(41*h+z))+sin(4*angle+side-7*h)
     const wrinkle=.017*fold+.073*gather*crease
     const radius=r*(1+wrinkle)
     const dx=x0+x*radius,dz=z*radius*(leg?1.18:1.05)
     const dy=y0-h+.009*gather*cos(angle*3+h*65)-.006*x*side*(leg?0:1)
     const shade=.99+3.2*wrinkle-.33*Math.max(0,-x*side)**2
     if(leg&&x*side>.999)c=0x373e48
     if(team===8)c=leg?(x*side>.99?0x6d87a1:0x253e58):h>.545?0xf0f7ff:0xc9e4f7
     if(team===9&&!leg){
       const ink=sin(42*h+5*angle+sin(angle*2)*2)>-.12||h>.49&&h<.515
       c=h<.23?0x211d2c:h<.56&&ink?0x483441:skin
     }
     if(leg&&h>.85)c=0x10141e
     const seam=leg?.115:.055
     if(h<seam)point(dx,dy,dz,c,shade,parent,top,smoothstep(h,leg?-.009:-.057,seam))
     else point(dx,dy,dz,c,shade,h<a?top:bottom,mid,1-smoothstep(abs(h-a),0,leg?.132:.104))
   })
   return {side,top,mid,bottom,a,b,parent,offset:new T.Vector3(x0,y0-parent.position.y,0)}
 }
 const legs=[limb(-1,true),limb(1,true)],arms=[limb(-1,false),limb(1,false)]
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const fabric=new T.MeshStandardMaterial({map:weave(),vertexColors:true,roughness:.56,envMapIntensity:.84})
 const mesh=new T.SkinnedMesh(geometry,fabric)
 root.add(mesh);root.updateMatrixWorld()
 mesh.bind(new T.Skeleton(bones))
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.98,0),1.28)
 return {pelvis,chest,legs,arms}
}

function accessories(rig,root,team){
 const skin=skinTone(team)
 const {chest,legs,arms}=rig
 const neck=group(),head=group()
 chest.add(neck);neck.position.set(0,.524,-.042);neck.add(head)
 head.rotation.y=PI;head.scale.set(.765,.79,.839);head.position.y=-1.49*.79
 const hair=0x20191e
 if(team){headgear(head,team,0);stitchMeshes(head)}
 else{
   portrait(head,4,3,1,hair,{skin,shadow:0x893833})
   hairstyle(head,4,3,hair,0x493636)
 }
 const trim=group();chest.add(trim)
 round(trim,0,.405,-.129,.012,.033,.008,0xd2ac68,.003).rotation.x=.33
 for(let i=0;i<2;i++){
   round(trim,-.091+.013*i,.365,-.13-i*.002,.008,.022,.007,ivory,.002).rotation.z=-.62
   round(trim,-.007+.014*i,.419,.126,.007,.018,.004,0xb7d5c9,.002).rotation.set(-.38,0,.62)
 }
 if(team===9)for(const s of [-1,1]){
   round(trim,0,.205,.132,.023,.228,.007,0xe5517a,.003).rotation.z=s*.59
   for(let i=0;i<5;i++)orb(trim,s*(.095+i*.022),.418,.125-i*.01,.014,.014,.014,0xe4d8cc)
 }
 batch(trim)

 const shade=shadow(root,0,.036,1.01,.85)
 for(const leg of legs){
   const shoe=group()
   trainer(shoe,-leg.side,1)
   round(shoe,0,.017,-.092,.045,.028,.008,teal,.004)
   round(shoe,0,.022,-.097,.026,.005,.003,ivory,.001)
   batch(shoe)
   root.add(shoe)
   leg.shoe=shoe
   leg.shade=shadow(root,0,0,.274,.493)
   leg.pin=new T.Vector3()
 }

 const muzzle=group(),prop=group()
 for(const arm of arms){
   const hand=group(),s=arm.side
   root.add(hand);arm.hand=hand
   // Palm points along local -Z so both wrists can lean into the stride.
   orb(hand,0,0,.003,.065,.073,.102,skin)
   orb(hand,-s*.003,.004,-.044,.057,.093,.103,skin)
   for(let i=0;i<4;i++){
     const y=.037-.021*i,z=-.092+Math.max(0,i-1)*.008
     round(hand,-s*.008,y,z,.049,.022,.037,skin,.009).rotation.y=s*.31
     orb(hand,-s*.029,y-.001,z+.014,.023,.02,.042,0xc38363)
   }
   orb(hand,-s*.026,.028,-.044,.033,.033,.082,skin).rotation.y=s*.35
   batch(hand)
   if(s===1){
     // The arcade prop and flash anchor travel with the same wrist.
     round(prop,-.019,.057,-.119,.044,.055,.221,0x242937,.007)
     round(prop,-.019,.079,-.123,.045,.019,.22,0x3d4654,.005)
     round(prop,-.019,.03,-.121,.038,.019,.192,0x111524,.004)
     round(prop,-.019,-.007,-.067,.041,.129,.056,0x191d29,.007).rotation.x=-.24
     round(prop,-.019,.088,-.218,.008,.009,.014,0xedbc71,.002)
     muzzle.position.set(-.019,.065,-.244)
     prop.add(muzzle)
     batch(prop)
     hand.add(prop)
   }
 }
 return {neck,head,muzzle,prop,shade}
}

// Two-bone reach in player space. The pole picks the direction of the knee
// or elbow and the target stays fixed as the shoulders and hips turn.
const line=new T.Vector3(),bend=new T.Vector3(),dir=new T.Vector3()
function reach(limb,end,pole){
 const {a,b,top,mid,bottom,parent,offset}=limb
 const start=top.position.copy(offset).applyQuaternion(parent.quaternion).add(parent.position)
 line.subVectors(end,start)
 const distance=clamp(line.length(),abs(a-b)+.001,a+b-.0001)
 line.normalize()
 end.copy(start).addScaledVector(line,distance)
 const along=(a*a-b*b+distance*distance)/(2*distance)
 bend.copy(pole).addScaledVector(line,-line.dot(pole)).normalize()
 mid.position.copy(start).addScaledVector(line,along).addScaledVector(bend,sqrt(Math.max(0,a*a-along*along)))
 bottom.position.copy(mid.position)
 top.quaternion.setFromUnitVectors(down,dir.subVectors(mid.position,start).normalize())
 bottom.quaternion.setFromUnitVectors(down,dir.subVectors(end,mid.position).normalize())
 mid.quaternion.slerpQuaternions(top.quaternion,bottom.quaternion,.5)
}

function stepLeg(leg,root,f,move,run,dx,dz,span,reset){
 const {side:s,shoe,pin}=leg,{low=0,prone=0,slidePose:slide=0}=f
 const phase=(f.steps+(s>0?1:0))%2
 const across=abs(dx),contact=lerp(.78+.19*f.aim,.46,run)-.17*across
 const lift=clamp((phase-contact)/(2-contact),0,1)
 // Linear travel during contact cancels movement of the root. Match that
 // same velocity at both ends of the airborne part of the stride.
 const t=lift*lift*(3-2*lift)
 const travel=span*(contact*.45+2*t-phase)*move
 const roll=smoothstep(phase,contact*.6,contact)
 const toe=(.27*(1-smoothstep(phase,0,.21))-.81*roll*(1-smoothstep(lift,.17,.74))
   +.27*smoothstep(lift,.7,1)-run*.72*sin(lift*PI)*(1-lift))*move*dz
 const height=sin(PI*lift)*(.112+run*.26)*(1.18-.68*lift)*move
 const support=Math.max(.085*sin(toe)+.082*cos(toe),-.186*sin(toe)+.064*cos(toe))
 const stance=.126+.031*f.aim+across*move*.175
 const yaw=root.rotation.y,c=cos(yaw),b=sin(yaw)
 let x=s*Math.max(.074,stance+s*dx*travel),z=s*(.081*(1-move)+across*move*.099)-dz*travel
 let turn=PI-s*.108-dx*.28*move
 // Lock the sole in world space through a turn. Ease out of a plant if
 // the player reverses, stops, or has been pushed past the leg's reach.
 const stride=Math.floor((f.steps+(s>0?1:0))*.5)
 if(reset||!move||phase>contact||slide>.05)leg.plant=null
 else if(leg.plant===stride){
   const u=pin.x-f.x,v=pin.z-f.z,px=c*u-b*v,pz=b*u+c*v
   const weight=move*(1-smoothstep(Math.hypot(px-x,pz-z),.14,.34))*(1-smoothstep(phase,.85*contact,contact))
   x=lerp(x,px,weight);z=lerp(z,pz,weight)
   turn+=Math.atan2(sin(leg.turn-yaw-turn),cos(leg.turn-yaw-turn))*weight
 }else{
   pin.set(f.x+c*x+b*z,0,f.z-b*x+c*z)
   leg.plant=stride;leg.turn=yaw+turn
 }
 // Fold into a wide crouch. Then extend one leg at a time and alternate
 // the knee draw with the reach of the opposite arm.
 x+=s*low*.046
 const crawl=move*(.5+.5*s*cos(PI*f.steps))
 const extend=smoothstep(prone,s<0?0:.12,s<0?.88:1)
 x=lerp(x,s*(.219+.114*crawl),extend)
 z=lerp(z,.976-.219*crawl,extend)
 // Lead with the left heel and fold the other knee to the outside.
 x=lerp(x,s<0?-.155:.32,slide)
 z=lerp(z,s<0?-.74:.29,slide)
 turn=lerp(turn,s<0?PI:PI-1.12,slide)
 const ground=floor(f.x+c*x+b*z,f.z-b*x+c*z)-root.position.y
 leg.ground=clamp(ground,-.14,.14)
 shoe.position.set(x,lerp(Math.max(ankles,support)+height,.146+.05*crawl,extend)+leg.ground,z)
 shoe.position.y=lerp(shoe.position.y,leg.ground+(s<0?.125:.092),slide)
 shoe.rotation.set(lerp(lerp(-toe,.37+.29*crawl,extend),s<0?-.57:.06,slide),lerp(turn,PI-s*1.23,extend),0,'YXZ')
}

function solveLeg(leg,dx,low,prone,slide){
 const {side:s,shoe,shade}=leg
 const bend=lerp(.19+low*.24,1,smoothstep(prone,0,.55))
 reach(leg,shoe.position,dir.set(s*bend+dx*.37*(1-low)+(s>0?.84*slide:0),-.15*prone+.21*slide,prone-1))
 shade.position.x=shoe.position.x
 shade.position.y=leg.ground+.016
 shade.position.z=shoe.position.z-.051
 shade.scale.setScalar(1-smoothstep(shoe.position.y-leg.ground,.089,.359))
}

const target=new T.Vector3(),rest=new T.Vector3(),look=new T.Quaternion()
function poseArms(rig,steps,move,run,breath,aim,pitch,kick,reload,prone=0,slide=0){
 const cycle=1-reload/1.45
 const check=smoothstep(cycle,0,.21)*(1-smoothstep(cycle,.73,1))
 const lift=lerp(aim,1,check)
 const dip=smoothstep(cycle,.15,.36)*(1-smoothstep(cycle,.36,.62))
 const snap=smoothstep(cycle,.57,.65)*(1-smoothstep(cycle,.65,.74))
 for(const arm of rig.arms){
   const {side:s,a,b,hand,offset}=arm
   const swing=-cos(steps*PI+.34-.16*run)*s*move
   const upper=-.163-.025*run-swing*(.465+.34*run)+s*.081*(1-move)
   const lower=upper+.39+.86*run+.084*cos(steps*2*PI+.34)*move+.043*breath
   const spread=.083+.026*run+s*.009*(1-move)
   const y=-a*cos(upper)-b*cos(lower)+.006+breath*.003
   const z=-a*sin(upper)-b*sin(lower)
   rest.copy(offset).add(dir.set(s*spread,y,z)).applyQuaternion(rig.chest.quaternion).add(rig.chest.position)
   const left=s<0
   const forward=.467-.082*kick-.148*check+.053*snap-(left?.012+.174*dip:0)
   target.set((left?.05-.296*dip:.108)+.035*check,
     .107-(left?.023+.441*dip:0)-.077*check+.042*kick+.039*snap,-forward)
   target.applyAxisAngle(axis,pitch*(1-check))
   target.add(dir.set(0,.4,0).applyQuaternion(rig.chest.quaternion)).add(rig.chest.position)
   if(slide){
     // Keep one arm out for balance and the other clear of the bent knee.
     if(left)rest.lerp(dir.set(-.42,.24,.45),slide)
     else rest.lerp(dir.set(.23,.58,-.24),slide)
   }
   hand.position.lerpVectors(rest,target,lift)
   hand.position.z-=.115*sin(lift*PI)
   if(prone){
     // Brace on the forearms with short alternating reaches. Keep the
     // palms forward through the transition and lower them on contact.
     const reachOut=-s*cos(PI*steps)*move
     rest.set(s*.285,.103+.046*move*(.5+.5*s*sin(PI*steps)),-.658-.147*reachOut)
     target.set(left?.065:.128,Math.max(.144,.307+.065*kick+.178*pitch-(left?.136*dip:0)),
       -.796+.077*kick+.112*check+(left?.05:0))
     hand.position.lerp(rest.lerp(target,lift),prone)
     hand.position.y+=.091*sin(prone*PI)
   }
   reach(arm,hand.position,dir.set(s*lerp(.19+.53*lift,1,prone),lerp(-lift,-.28-.74*lift,prone),1-.61*lift))
   hand.rotation.set(lower+rig.chest.rotation.x-1.494+.088*move*sin(steps*PI)*s,
     -s*(.082+.23*run),s*(.06+.094*run),'YXZ')
   look.setFromEuler(turn.set(pitch*(1-check)+kick*.24+check*.55-.43*snap-(left?dip*1.5:0),
     left?-.39-.31*dip:.18*check,left?-.49:.48*check,'YXZ'))
   if(!left&&slide)hand.rotation.x=lerp(hand.rotation.x,-.23,slide)
   hand.quaternion.slerp(look,lift)
   if(prone){
     look.setFromEuler(turn.set((pitch*.78+kick*.24+check*.47)*lift,left?-.24*lift:0,.15*s,'YXZ'))
     hand.quaternion.slerp(look,smoothstep(prone,0,.76))
   }
 }
}
const axis=new T.Vector3(1,0,0),turn=new T.Euler()

export function streetPlayer(scene,team=0){
 const root=group()
 const rig=tracksuit(root,team)
 const {neck,head,muzzle,prop,shade}=accessories(rig,root,team)
 const phone=handset()
 phone.name='grabbed-phone';phone.visible=false;root.add(phone)
 const {chest,pelvis,legs}=rig
 scene.add(root)
 let dx=0,dz=1,move=0,run=0,runner,bank=0,brake=0,pace=0
 function update(f,dt,time){
   prop.visible=!f.stowed
   const {speed,steps,aim,kick,reload,pitch,low=0,prone=0,slidePose:slide=0}=f
   shade.scale.set(1+.17*low,1+1.93*prone,1)
   const x=f.x-root.position.x,z=f.z-root.position.z,distance=Math.hypot(x,z)
   const reset=runner!==f||distance>1.5
   const k=reset?1:1-Math.exp(-dt*18)
   const turn=reset?0:Math.atan2(sin(f.facing+root.rotation.y),cos(f.facing+root.rotation.y))
   bank=lerp(bank,clamp(turn/Math.max(.01,dt),-4,4),k)
   brake=lerp(brake,reset?0:clamp((pace-speed)/Math.max(.01,dt),-13,13),k)
   pace=speed
   runner=f
   move=lerp(move,smoothstep(speed,0,1.48-.55*prone)*(1-slide),k)
   run=lerp(run,smoothstep(speed,3.3,6.4)*(1-slide),k)
   const idle=(1-move)*(1-aim)
   const breath=sin(time*2.8),wave=cos(PI*steps+.24)*move,weight=sin(PI*steps-.64)*move
   const delta=Math.atan2(sin(f.yaw-f.facing),cos(f.yaw-f.facing))
   root.position.set(f.x,lerp(root.position.y,f.y,k),f.z)
   root.rotation.set(0,-f.facing,0,'YXZ')
   if(speed>.16){
     // Use actual displacement when a wall deflects the requested motion.
     const travel=distance>.0001&&!reset
     const a=cos(f.facing),b=sin(f.facing)
     dx=lerp(dx,travel?(x*a+z*b)/distance:cos(delta)*f.strafe+sin(delta)*f.forward,k)
     dz=lerp(dz,travel?(x*b-z*a)/distance:cos(delta)*f.forward-sin(delta)*f.strafe,k)
   }
   const bob=cos(2*PI*steps-1.19)
   pelvis.position.set(-.022*weight+.006*breath+.018*idle,.96-.066*move-.037*aim-.043*run
     -(.022+.014*run)*bob*move,.018*aim)
   pelvis.rotation.set(0,-.146*wave+.135*aim-.116*idle,.054*weight+.025*idle,'YXZ')
   pelvis.position.y=lerp(pelvis.position.y,.428-.014*bob*move,low)
   pelvis.position.y=lerp(pelvis.position.y,.145+.006*breath+.008*bob*move,prone)
   pelvis.position.y=lerp(pelvis.position.y,.26,slide)
   pelvis.position.z+=.138*low-.065*slide
   pelvis.rotation.z+=.16*slide
   pelvis.rotation.x=-.19*low-1.17*prone
   pelvis.rotation.y*=1-.69*prone
   const span=f.stowed?1.05:stepSpan(speed,aim,f.strafe,low,prone)
   for(const leg of legs){
     stepLeg(leg,root,f,move,run,dx,dz,span,reset)
     // Keep both feet within reach before solving the knees. Otherwise
     // clamping an extended leg pulls the heel forward at ground contact.
     const start=dir.copy(leg.offset).applyQuaternion(pelvis.quaternion).add(pelvis.position)
     const end=leg.shoe.position
     const reachY=sqrt(Math.max(.48,.893**2-(end.x-start.x)**2-(end.z-start.z)**2))
     pelvis.position.y-=Math.max(0,start.y-end.y-reachY)
   }
   for(const leg of legs)solveLeg(leg,dx,low,prone,slide)
   chest.position.copy(pelvis.position).add(dir.set(0,.07,.002).applyQuaternion(pelvis.quaternion))
   const twist=(.135*wave*(1-aim)-.235*aim-.09*idle-.033*bank)*(1-.5*prone)
   const lean=lerp(-.044-.057*move-.199*run-.086*aim+.03*kick+.008*breath+.005*brake-.52*low,
     -1.29+.023*breath+.04*weight+.044*kick,prone)
   chest.rotation.set(lerp(lean,.24-.23*aim,slide),twist+.21*slide,.041*weight-.064*dx*move-.034*idle-.029*bank*move,'YXZ')
   neck.rotation.set(-chest.rotation.x*(.73+.17*prone)+pitch*(.76-.34*prone)+.016*breath,
     -twist*.88-sin(delta)*.56+.075*sin(time*1.16)*idle-.046*bank,-.03*weight+.034*idle+.018*bank,'YXZ')
   head.userData.expression(time,sin(delta),pitch,0,0)
   poseArms(rig,steps,move,run,breath,aim,pitch,kick,reload,prone,slide)
   phoneGrab(driver,f)
 }
 const driver={root,rig,shade,neck,head,reach,poseArms,prop,phone}
 function ride(v,time,amount=1,side=1){
   runner=null
   ridePose(driver,v,time,amount,side)
 }
 function seat(car,side,phase,model,time,open){
   runner=null
   prop.visible=phone.visible=false
   root.rotation.set(0,0,0)
   for(const leg of legs)leg.shade.position.y=.026
   seatPose(driver,car,side,phase,model,time,open)
 }
 return {root,update,seat,muzzle,ride}
}
