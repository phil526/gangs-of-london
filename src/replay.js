import * as T from 'three'
import {retime,shotsSince} from './shot-replay.js'
import {factions,teamSize} from './factions.js'
import {gait,sampleJoints,poseJoints,animateFall,playerFall} from './motion.js'
import {riflePose,followWrists} from './poses.js'

// A bounded history of the last life. Sample on the simulation clock, not
// the render clock. The terminal frame is always the exact lethal event.
// The knockdown holds in grey for replayDelay, then the replay runs. Skipping
// takes off extraReplay, which brings the player straight back.
export const baseRespawn=2.6,playerRespawn=6.6,replayDelay=2.64
export const extraReplay=playerRespawn-baseRespawn
const duration=playerRespawn-replayDelay
const impact=duration-.37,lookback=impact-.12
const interval=1/25,frames=Math.ceil(lookback/interval)+3
const history=Array.from({length:frames},()=>({t:0,people:Array.from({length:teamSize*2},()=>({}))}))
const camera=new T.PerspectiveCamera(61,1,.035,180)
const $=id=>document.getElementById(id)
const mix=T.MathUtils.lerp
let count=0,head=0,next=0,killer=-1,start=0,end=0
const frame=i=>history[(head-count+i+frames)%frames]
const hits=[]
let reaction

export function resetReplay(){
 count=head=next=hits.length=0;killer=-1;reaction=gunfire=null
 $('hud').classList.remove('replaying')
 $('killcam').hidden=true
}
// Rebuilt from the shot log when Kill Cam starts, on the replay's own clock.
let gunfire=null
// Save only confirmed damage. A muzzle flash alone can also be a miss.
export function recordReplayHit(source,victim,height,t){
 if(hits.length===32)hits.shift()
 hits.push({source,t,x:victim.x,y:height,z:victim.z,dx:source.x-victim.x,dz:source.z-victim.z})
}
export function capture(actors,t,eye,yaw,pitch,walk,run,pace,low,altitude,shot,source=null,stash=null){
 if(!source&&(actors[0].dead||t<next))return
 const snap=history[head]
 snap.t=t;snap.carrier=actors.indexOf(stash?.carrier)
 snap.age=stash?.age;snap.origin=stash?.origin
 for(let i=0;i<actors.length;i++){
   const a=actors[i],o=snap.people[i]
   o.x=a.x;o.y=a.y+(i?0:altitude);o.z=a.z;o.eye=eye(a)
   o.motion=i?a.motion:walk;o.phase=i?a.phase:pace;o.prone=a.prone||0
   o.strideX=a.strideX;o.strideZ=a.strideZ;o.slope=a.slope||0
   if(i){
     o.joints=sampleJoints(a.char,o.joints)
     o.duck=a.duck;o.run=a.running;o.look=a.look;o.focus=a.focus
   }
   o.heading=i?a.char.a.rotation.y:yaw+Math.PI
   o.dead=!!a.dead;o.kick=i?a.pulse:shot
 }
 snap.pitch=pitch;snap.walk=walk;snap.run=run;snap.pace=pace;snap.low=low
 head=(head+1)%frames;count=Math.min(frames,count+1);next=t+interval
 if(!source)return
 killer=actors.indexOf(source)
 if(killer<=0){killer=-1;return}
 end=t;start=Math.max(frame(0).t,end-lookback)
 for(let n=count-2;n>=0;n--)if(frame(n).people[killer].dead){start=frame(n+1).t;break}
 // Short lives stretch to the full replay duration. Use the same timeline
 // for hits, including a lone lethal hit when there's just one frame.
 for(let i=hits.length-1;i>=0;i--){
   const hit=hits[i]
   if(hit.source!==source||hit.t<start)hits.splice(i,1)
   else hit.at=end===start?impact:impact*(hit.t-start)/(end-start)
 }
 gunfire=retime(shotsSince(start),t=>t<start?t-start:end===start?impact:impact*(t-start)/(end-start))
 const crew=factions[source.faction]
 $('killerName').textContent=crew.names[source.n]
 $('killerCrew').textContent=crew.name
 $('killerCrew').style.color=crew.color
}
export function replayHUD(dead){
 const show=killer>=0&&dead>0&&dead<=duration
 $('hud').classList.toggle('replaying',show)
 $('killcam').hidden=!show
 if(show){
   $('replayProgress').style.transform='scaleX('+(1-dead/duration)+')'
   $('respawnIn').textContent=dead.toFixed(1)+'s'
 }
 return show
}
function interpolate(a,b,f){
 const delta=b.heading-a.heading
 return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),eye:mix(a.eye,b.eye,f),
   strideX:mix(a.strideX,b.strideX,f),strideZ:mix(a.strideZ,b.strideZ,f),slope:mix(a.slope,b.slope,f),
   heading:a.heading+Math.atan2(Math.sin(delta),Math.cos(delta))*f,kick:mix(a.kick,b.kick,f),
   prone:mix(a.prone,b.prone,f)}
}
export function posePlayer(a,body,left,right,f,fall,now,outside,shadowTime,source=body){
 const {char}=a,{p}=char
 const prop=key=>mix(left[key],right[key],f)
 const pace=prop('pace'),walk=prop('walk'),run=prop('run'),duck=prop('low')
 const stride=run*(1-duck),drive=walk*(1-duck),step=Math.sin(pace-.14)
 const weight=body.carry||0,load=weight*(1-.8*duck)
 char.a.position.set(body.x,body.y,body.z)
 char.a.rotation.set(0,body.heading,0)
 p.position.set(0,.89-.554*duck-.039*drive,-.205*duck)
 p.rotation.set(.086+.15*drive+.147*stride+.756*duck,-.25-.109*step*drive,-.109*(body.strideX||0)*drive)
 if(weight){
   p.position.y-=load*walk*(.04+.022*Math.cos(2*pace-.48))
   p.rotation.x+=load*(.09+.25*stride+.027*Math.sin(pace*2))
   p.rotation.y+=weight*(.08+.106*Math.sin(pace)*walk)
   p.rotation.z+=load*(.068+.074*Math.sin(pace-.6)*walk)
 }
 gait(char,pace,walk,stride,duck,body.strideX??0,body.strideZ??1,2*(1.42+.4*run-.48*duck),body.slope,body.prone)
 // The folded torso already supplies some of the downward reach.
 const pitch=prop('pitch'),look=mix(pitch,Math.max(-.95,pitch),duck)
 if(fall){
   reaction??=playerFall(a,{...body,motion:walk,phase:pace,run:stride,duck,focus:1,look},source)
   animateFall({char,phase:pace,fallPose:reaction,dead:baseRespawn-.91*fall},4,now)
 }else char.lod(4,0,walk,pace,1,look,body.kick,0,duck,stride,now,null,weight,body.prone)
 char.project(char,outside,!!fall,a.upper,shadowTime)
}

// Only the render pass sees historical positions. The round, scores and
// respawn clock keep running and no second damage event is generated.
export function drawReplay(renderer,scene,stage,hands,eye,actors,models,aspect,outside,blood,stashView=null,fire=null){
 const elapsed=duration-actors[0].dead
 const now=mix(start,end,Math.min(1,elapsed/impact))
 let i=0
 while(i<count-2&&frame(i+1).t<now)i++
 const left=frame(i),right=frame(Math.min(i+1,count-1))
 const f=(now-left.t)/Math.max(.00001,right.t-left.t)
 const pose=n=>interpolate(left.people[n],right.people[n],f)
 const from=pose(killer),target=pose(0),fall=T.MathUtils.smoothstep(elapsed,impact,duration)
 camera.aspect=aspect;camera.updateProjectionMatrix()
 camera.position.set(from.x,from.eye,from.z)
 camera.lookAt(target.x,target.eye-mix(.17,.08,target.prone)-mix(.63,.08,target.prone)*fall,target.z)
 const hidden=[],saved=[]
 for(const o of scene.children)if(o.visible&&o!==stage){hidden.push(o);o.visible=false}
 const victim=actors[0]
 const gun=models[actors[killer].faction]
 const live=hands.children.find(o=>o.isGroup&&o.visible)
 try{
   for(let n=0;n<actors.length;n++){
     if(n===killer||left.people[n].dead||right.people[n].dead)continue
     const a=actors[n],body=pose(n),root=a.char.a
     if(n&&a.dead)continue
     saved.push([a,root.position.clone(),root.rotation.clone(),a.marker.visible,n&&sampleJoints(a.char)])
     root.visible=true;a.marker.visible=false
     const carrier=stashView&&n===left.carrier
     const age=carrier?left.age+now-left.t:0
     if(carrier)body.carry=T.MathUtils.smoothstep(age,0,.42)
     const l=left.people[n],r=right.people[n]
     body.phase=mix(l.phase,r.phase,f)
     body.motion=mix(l.motion,r.motion,f)
     if(!n)posePlayer(victim,body,left,right,f,fall,now,outside,stage.userData.shadowTime,from)
     else{
       root.position.set(body.x,body.y,body.z);root.rotation.y=body.heading
       poseJoints(a.char,l.joints,r.joints,f)
       const range=Math.hypot(from.x-body.x,from.z-body.z)
       a.char.lod(range,0,body.motion,body.phase,mix(l.focus,r.focus,f),mix(l.look,r.look,f),body.kick,
         0,mix(l.duck,r.duck,f),mix(l.run,r.run,f),now,null,body.carry,body.prone)
       a.char.project(a.char,outside,false,a.upper,stage.userData.shadowTime)
     }
     if(carrier){
       stashView.root.visible=stashView.bag.visible=true
       stashView.marker.visible=stashView.shade.visible=false
       stashView.carry(a.char,body,now,age,left.origin)
     }
   }
   blood?.replay(hits,elapsed)
   if(gunfire)fire?.draw(gunfire,elapsed,camera,actors[killer])
   // Only rewind the visual shutter. Navigation continues on the live clock.
   stage.userData.hall?.animate(now+Math.max(0,elapsed-impact))
   renderer.clear();renderer.render(scene,camera)
   // Opponents carry the standard model in their own crew colours.
   if(live)live.visible=false
   // The pose samples are too far apart to catch every shot. Time the kick
   // and the flash from the shots themselves, so a knife never flashes.
   const age=gunfire&&fire?fire.since(gunfire,actors[killer],elapsed):Infinity
   const pulse=Math.max(Math.exp(-17*age),elapsed<impact?from.kick:0)
   const fit=Math.min(1,aspect*1.17)
   gun.root.visible=true
   gun.root.scale.setScalar(fit)
   gun.root.position.set(Math.min(.327,.224*aspect),-.184-.19*(1-fit),-.911+.052*pulse)
   gun.root.rotation.set(.079+.082*pulse,.285,-.045)
   gun.weapon.scale.setScalar(1)
   riflePose(gun,0,1,0,0,0,0);followWrists(gun)
   gun.flash.visible=age<.07
   gun.flash.material.rotation=(elapsed-age)*43
   renderer.clearDepth();renderer.render(hands,eye)
 }finally{
   blood?.clearReplay();fire?.clear()
   gun.root.visible=false;gun.flash.visible=false
   if(live)live.visible=true
   for(const [a,position,rotation,marker,joints] of saved){
     if(joints)poseJoints(a.char,joints)
     a.char.a.position.copy(position);a.char.a.rotation.copy(rotation)
     a.char.a.visible=false;a.marker.visible=marker
   }
   for(const o of hidden)o.visible=true
 }
}
