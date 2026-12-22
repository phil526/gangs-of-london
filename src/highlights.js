import * as T from 'three'
import {posePlayer,baseRespawn} from './replay.js'
import {animateFall,playerFall,resetPose,sampleJoints,poseJoints} from './motion.js'
import {factions} from './factions.js'
import {shotsSince} from './shot-replay.js'

// Keep the last few seconds and at most one highlight per player. Clips
// reference immutable samples, so simultaneous plays share the same history.
// This runs through respawns and Kill Cam, independently of the local player.
const mix=T.MathUtils.lerp,ease=T.MathUtils.smoothstep
export const replaySeconds=5.4,decisiveMoment=4
const lead=decisiveMoment/2
function sample(a){
 if(a.dead)return null
 const root=a.char.a
 return {x:a.x,y:a.y,z:a.z,heading:root.rotation.y,upper:a.upper,
   phase:a.phase,motion:a.motion,duck:a.duck,run:a.running,focus:a.focus,look:a.look,kick:a.pulse,
   strideX:a.strideX,strideZ:a.strideZ,slope:a.slope||0,prone:a.prone||0,
   joints:sampleJoints(a.char)}
}
export function highlights(actors,hall){
 const extractions=new Map()
 const recent=[],plays=new Map(),stops=new Map(),defence=new Map()
 let next=0
 function record(t,stash,yaw,pitch,walk,run,pace,low,altitude,kick,killer,victim){
   const people=actors.map(sample)
   if(people[0])Object.assign(people[0],{heading:yaw+Math.PI,y:actors[0].y+altitude,phase:pace,motion:walk,run,duck:low,look:pitch,kick})
   const snap={t,people,pitch,walk,run,pace,low,powerAt:hall?.powerAt,carrier:actors.indexOf(stash?.carrier),age:stash?.age,origin:stash?.origin}
   // Multiple eliminations can happen within a single simulation step.
   if(recent.at(-1)?.t===t)recent.pop()
   recent.push(snap);next=t+1/30
   while(recent.length>1&&recent[1].t<t-lead)recent.shift()
   if(!killer)return
   if(stash&&victim.team!==stash.raid)defence.set(victim,{frames:recent.slice(),effects:shotsSince(recent[0].t)})
   const stop=stash?.carrier===victim
   if(stop)stops.set(killer,(stops.get(killer)||0)+1)
   const streak=killer.stats.streak,prev=plays.get(killer)
   if(prev&&(prev.stop!==stop?prev.stop:prev.streak>streak))return
   plays.set(killer,{stop,streak,frames:recent.slice(),effects:shotsSince(recent[0].t),victim:actors.indexOf(victim),
     fall:victim.fallPose?{...victim.fallPose}:null})
 }
 // Match highlights survive a round change. Never join the two clocks.
 function nextRound(){recent.length=next=0;defence.clear()}
 function objective(stash){
   if(!stash||stash.winner!==stash.raid)return
   const carrier=stash.carrier
   extractions.set(carrier,{count:(extractions.get(carrier)?.count||0)+1,frames:recent.slice(),effects:shotsSince(recent[0].t)})
 }
 // solo is the winning contender's own team in Deathmatch, or null for a tie.
 function select(scores,stash,solo){
   const winner=solo!==undefined?solo:scores[0]===scores[1]?null:Number(scores[1]>scores[0])
   const extracted=stash&&winner===stash.raid
   const side=actors.filter(a=>winner===null||a.team===winner)
   side.sort((a,b)=>(extractions.get(b)?.count||0)-(extractions.get(a)?.count||0)||
     (stops.get(b)||0)-(stops.get(a)||0)||b.stats.kills-a.stats.kills||
     b.stats.best-a.stats.best||a.stats.deaths-b.stats.deaths||Number(!!a.dead)-Number(!!b.dead)||(a.netId??0)-(b.netId??0))
   const star=side[0]
   const mvp=actors.indexOf(star)
   const play=extracted?extractions.get(star):plays.get(star)
   if(winner===null&&!play)return null
   const {frames,effects,victim=-1,fall}=play||star.dead&&defence.get(star)||{frames:recent.slice(),effects:shotsSince(recent[0].t)}
   // Never interpolate a teleport from the previous life.
   const last=frames.at(-1)
   let first=frames.length-1
   while(first>0&&frames[first-1].people[mvp])first--
   const start=Math.max(last.t-lead,frames[first].t)
   const label=extracted?'STASH EXTRACTED':play?.stop?'CARRIER STOPPED':
     play?'ELIMINATED '+nameOf(actors[victim]):'STASH DEFENDED'
   return {scores,winner,star,mvp,frames,effects,start,end:last.t,victim,fall,label,side}
 }
 return {record,select,nextRound,objective,due:t=>t>=next}
}
export function nameOf(a){return factions[a.faction].names[a.n].toUpperCase()}

function poseBot(char,left,right,f,body,t){
 poseJoints(char,left.joints,right.joints,f)
 char.lod(4,0,body.motion,body.phase,body.focus,body.look,body.kick,0,body.duck,body.run,t,null,body.carry,body.prone)
}

// Begin on the MVP, then cut to the reverse angle for the decisive moment.
// Shorten the camera boom in tight spaces and keep the focus on screen.
const camera=new T.PerspectiveCamera(48,1,.045,180)
function track(subject,other,aspect,t,wall,reverse){
 const shot=reverse?t-3:t
 const yaw=other?Math.atan2(other.x-subject.x,other.z-subject.z):subject.heading
 const theta=yaw+(reverse?.24-.16*shot:other?2.36+.174*shot:2.31-.24*shot)
 const height=subject.y+1.22-.42*subject.duck-.46*subject.prone
 const dy=(reverse?.17:other?.1:.27)+.11*Math.cos(t*.85)+.19*subject.prone
 const range=reverse?2.85+.18*shot:other?2.51-shot*.17:3.84-.054*shot
 const clearance=a=>Math.min(range,wall(subject,Math.sin(a),Math.cos(a),dy,height)-.17)
 // Switch shoulders if a wall would put the lens inside the subject.
 let angle=theta,arm=clearance(angle)
 if(arm<1.05){
   for(const a of [2*yaw-theta,yaw+1.55,yaw-1.55,yaw,yaw+Math.PI]){
     const d=clearance(a)
     if(d>arm){angle=a;arm=d}
     if(arm>=range)break
   }
 }
 arm=Math.max(.34,arm)
 const x=Math.sin(angle),z=Math.cos(angle)
 const w=Math.min(1,arm/1.8)*Math.min(1,aspect)
 const offset=other&&!reverse&&Math.cos(angle-yaw)<0?w*(.64+.12*shot):0
 const drop=reverse?ease(t,decisiveMoment,5.26):0
 camera.aspect=aspect
 camera.fov=48+Math.max(0,2-arm)*16+Math.max(0,1-aspect)*25
 camera.updateProjectionMatrix()
 camera.position.set(subject.x+x*arm,height+dy*arm,subject.z+z*arm)
 camera.lookAt(subject.x+Math.sin(yaw)*offset,height-.07-(.74-.67*subject.prone)*drop,subject.z+Math.cos(yaw)*offset)
 camera.rotateZ(.025*Math.sin(shot*1.32))
}

// Use the existing district and cached cast after play has stopped. Only
// model transforms are animated here. No AI, scoring or combat is run.
export function highlightCamera(clip,actors,stage,scene,wall,stashView,outside,blood,fire){
 const {frames,effects,mvp,victim,fall,start,end}=clip
 // The winning play can come from a previous round, with its own switch
 // time. Use that shutter for the camera boom as well as the drawing.
 const {hall}=stage.userData,{powerAt}=frames.at(-1)
 let reaction
 for(const a of actors){resetPose(a);a.marker.visible=false}
 const visible=scene.children.filter(o=>o.visible&&o!==stage)
 for(const o of visible)o.visible=false
 if(stashView){
   stashView.root.visible=true
   stashView.shade.visible=stashView.marker.visible=false
 }
 return {
   close(){
     blood?.clear();fire?.clear()
     for(const a of actors)a.char.a.visible=false
     for(const o of visible)o.visible=true
   },
   frame(elapsed,aspect){
     const t=Math.max(start,end+Math.min(0,elapsed-decisiveMoment)*.5)
     const after=Math.max(0,(elapsed-decisiveMoment)*.5)
     let n=0
     while(n<frames.length-1&&frames[n+1].t<=t)n++
     const left=frames[n],right=frames[Math.min(n+1,frames.length-1)]
     const f=(t-left.t)/Math.max(.00001,right.t-left.t)
     const bodies=actors.map((a,i)=>{
       const l=left.people[i],r=right.people[i]
       const {char}=a,root=char.a
       root.visible=!!(l&&r)
       if(!root.visible)return null
       const delta=r.heading-l.heading
       const body={heading:l.heading+Math.atan2(Math.sin(delta),Math.cos(delta))*f}
       for(const key of ['x','y','z','motion','phase','duck','prone','run','focus','look','kick','strideX','strideZ','slope'])body[key]=mix(l[key],r[key],f)
       body.kick*=Math.exp(-after*12)
       body.carry=i===left.carrier?ease(left.age+t-left.t,0,.42):0
       root.position.set(body.x,body.y,body.z);root.rotation.set(0,body.heading,0)
       if(i)poseBot(char,l,r,f,body,t+after)
       else posePlayer(a,body,left,right,f,0,t+after,outside,stage.userData.shadowTime)
       if(i===victim&&elapsed>=decisiveMoment){
         // Play out the knockdown even when this point ended the match.
         reaction??=fall?{...fall}:playerFall(a,{...body,focus:1},left.people[mvp]||body)
         // Ease out of slow motion so even a folded landing can settle
         // before the replay cuts to the podium.
         const age=after*(1+.69*ease(after,0,.62))
         animateFall({char,phase:body.phase,fallPose:reaction,dead:baseRespawn-age},4,t+after)
       }
       if(i||after&&i===victim)char.project(char,outside,i===victim&&after,l.upper,stage.userData.shadowTime)
       return body
     })
     const star=bodies[mvp],target=bodies[victim]
     if(blood&&reaction){
       if(!reaction.hit){
         blood.burst(star,target,target.y+1.3-target.duck*.565-target.prone*.455,end)
         reaction.hit=true
       }
       blood.update(end+after)
     }
     const reverse=elapsed>=3&&!!target
     const live=hall?.gate.gone
     if(hall)hall.gate.gone=hall.open(t+after,powerAt)
     try{track(reverse?target:star,reverse?star:target,aspect,elapsed,wall,reverse)}
     finally{if(hall)hall.gate.gone=live}
     // Half speed, like everything else in the shot.
     fire?.draw(effects,t+after,camera)
     if(stashView){
       const b=bodies[left.carrier],bag=stashView.bag
       bag.visible=!!b
       if(b)stashView.carry(actors[left.carrier].char,b,t,left.age+t-left.t,left.origin)
     }
     // Don't let passers-by cover the lens.
     for(const a of actors){
       const p=a.char.a.position
       if(Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<.32)a.char.a.visible=false
     }
     stage.userData.animate?.(t+after,powerAt)
     for(const o of stage.userData.fine){
       const b=o.geometry.boundingSphere
       o.visible=b.center.distanceTo(camera.position)<b.radius+23
     }
     return camera
   }
 }
}
