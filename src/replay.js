import * as T from 'three'
import {factions,teamSize} from './factions.js'
import {riflePose,followWrists} from './poses.js'

// A bounded history of the last life. Sample on the simulation clock, not
// the render clock. The terminal frame is always the exact lethal event.
export const baseRespawn=2.6,extraReplay=2
export const playerRespawn=baseRespawn+extraReplay
const duration=playerRespawn-.29 // Let the initial knockdown play first.
const impact=duration-.37,lookback=impact-.12
const interval=1/25,frames=Math.ceil(lookback/interval)+3
const history=Array.from({length:frames},()=>({t:0,people:Array.from({length:teamSize*2},()=>({}))}))
const camera=new T.PerspectiveCamera(61,1,.035,180)
const $=id=>document.getElementById(id)
const mix=T.MathUtils.lerp
let count=0,head=0,next=0,killer=-1,start=0,end=0
const frame=i=>history[(head-count+i+frames)%frames]
const hits=[]

export function resetReplay(){
 count=head=next=hits.length=0;killer=-1
 $('hud').classList.remove('replaying')
 $('killcam').hidden=true
}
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
   o.motion=i?a.motion:walk;o.phase=i?a.phase:pace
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
   heading:a.heading+Math.atan2(Math.sin(delta),Math.cos(delta))*f,kick:mix(a.kick,b.kick,f)}
}
export function posePlayer(a,body,left,right,f,fall,now,outside,shadowTime){
 const {char}=a,{p,legs,knees,feet}=char
 const prop=key=>mix(left[key],right[key],f)
 const weight=(body.carry||0)*(1-fall)
 const pace=prop('pace'),walk=prop('walk'),run=prop('run'),low=prop('low')
 const duck=low*(1-fall),stride=run*(1-duck)
 const load=weight*(1-.8*duck)
 char.a.position.set(body.x,body.y,body.z)
 char.a.rotation.set(0,body.heading,0)
 p.position.set(0,.89-.554*duck-.51*fall+(.022-.014*duck)*Math.cos(pace*2)*walk,-.205*duck)
 p.rotation.set(.086+.27*stride+.756*duck-.73*fall,-.25,.39*fall)
 if(weight){
   p.position.y-=load*walk*(.04+.022*Math.cos(2*pace-.48))
   p.rotation.x+=load*(.09+.25*stride+.027*Math.sin(pace*2))
   p.rotation.y+=weight*(.08+.106*Math.sin(pace)*walk)
   p.rotation.z+=load*(.068+.074*Math.sin(pace-.6)*walk)
 }
 // Settle into a staggered squat, then release the feet on the fall.
 // The first few degrees blend from the existing standing stride.
 const plant=T.MathUtils.smoothstep(low,0,.045)*(1-fall)
 for(let i=0;i<2;i++){
   const side=i?1:-1,phase=pace+i*Math.PI,step=Math.sin(phase)*walk
   let bend=.22+.51*Math.abs(step)+.92*fall+.17*weight*walk
   let thigh=-.5*bend+.54*step,roll=side*(.1+.27*fall)
   const yaw=side*.34*duck
   if(plant){
     const lift=Math.max(0,-Math.cos(phase))**2*walk*(.127-.073*duck)
     const down=p.position.y-.085*feet[i].scale.y-lift
     const spread=side*(.078+.061*duck)
     const reach=duck*(.138+side*.036)-step*(.282-.194*duck)
     // Work in each foot's facing plane so the knees open around the torso.
     const fore=reach*Math.cos(yaw)+spread*Math.sin(yaw)
     const lateral=spread*Math.cos(yaw)-reach*Math.sin(yaw)
     const upper=-knees[i].position.y,lower=-feet[i].position.y
     const cosine=(down*down+fore*fore+lateral*lateral-upper*upper-lower*lower)/(2*upper*lower)
     const knee=Math.acos(T.MathUtils.clamp(cosine,-1,1))
     const hip=Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee))
     thigh=mix(thigh,-Math.atan2(fore,Math.hypot(down,lateral))-hip,plant)
     roll=mix(roll,Math.atan2(lateral,down),plant)
     bend=mix(bend,knee,plant)
   }
   legs[i].position.set(side*.101,p.position.y,p.position.z)
   legs[i].rotation.set(thigh,yaw,roll,'YZX')
   knees[i].rotation.x=bend
   feet[i].rotation.set(-thigh-bend,0,-roll*plant)
 }
 // The folded torso already supplies some of the downward reach.
 const pitch=prop('pitch'),look=mix(pitch,Math.max(-.95,pitch),duck)
 char.lod(4,0,walk,pace,1,look,body.kick,fall,duck,stride,now,null,weight)
 char.project(char,outside,false,a.upper,shadowTime)
}

// Only the render pass sees historical positions. The round, scores and
// respawn clock keep running and no second damage event is generated.
export function drawReplay(renderer,scene,stage,hands,eye,actors,models,aspect,outside,blood,stashView=null){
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
 camera.lookAt(target.x,target.eye-.17-.24*fall,target.z)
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
     saved.push([a,root.position.clone(),root.rotation.clone(),a.marker.visible])
     root.visible=true;a.marker.visible=false
     const carrier=stashView&&n===left.carrier
     const age=carrier?left.age+now-left.t:0
     if(carrier)body.carry=T.MathUtils.smoothstep(age,0,.42)
     if(!n)posePlayer(victim,body,left,right,f,fall,now,outside,stage.userData.shadowTime)
     else{root.position.set(body.x,body.y,body.z);root.rotation.y=body.heading}
     if(carrier){
       body.phase=mix(left.people[n].phase,right.people[n].phase,f)
       body.motion=mix(left.people[n].motion,right.people[n].motion,f)
       stashView.root.visible=stashView.bag.visible=true
       stashView.marker.visible=stashView.shade.visible=false
       stashView.carry(a.char,body,now,age,left.origin)
     }
   }
   blood?.replay(hits,elapsed)
   renderer.clear();renderer.render(scene,camera)
   // Opponents carry the standard model in their own crew colours.
   if(live)live.visible=false
   const pulse=elapsed>=impact?Math.exp(-17*(elapsed-impact)):from.kick
   const fit=Math.min(1,aspect*1.17)
   gun.root.visible=true
   gun.root.scale.setScalar(fit)
   gun.root.position.set(Math.min(.327,.224*aspect),-.184-.19*(1-fit),-.911+.052*pulse)
   gun.root.rotation.set(.079+.082*pulse,.285,-.045)
   gun.weapon.scale.setScalar(1)
   riflePose(gun,0,1,0,0,0,0);followWrists(gun)
   gun.flash.visible=pulse>.65&&elapsed<impact+.1
   gun.flash.material.rotation=now*43
   renderer.clearDepth();renderer.render(hands,eye)
 }finally{
   blood?.clearReplay()
   gun.root.visible=false;gun.flash.visible=false
   if(live)live.visible=true
   for(const [a,position,rotation,marker] of saved){
     a.char.a.position.copy(position);a.char.a.rotation.copy(rotation)
     a.char.a.visible=false;a.marker.visible=marker
   }
   for(const o of hidden)o.visible=true
 }
}
