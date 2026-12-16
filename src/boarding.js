// One timeline for both directions. The seated end is phase 0 and the
// standing end is phase 1, so the latch, pose and camera share the same clock.
import {nextToCar,seatsNear,footClear,floor,lowerBody} from './on-foot.js'

const {cos,sin,abs,sign,hypot,max,min}=Math
const doorTime=1.78
const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const ease=(lo,hi,t)=>{
 const k=min(1,max(0,(t-lo)/(hi-lo)))
 return k*k*(3-2*k)
}

// Walk around the end of the car if the player returned from in front of
// the bonnet or behind the boot. Never interpolate through a parked car.
function route(s,side,door){
 const path=[s.foot],p=s.p,a=cos(p.yaw),b=sin(p.yaw)
 const x=s.foot.x-p.x,z=s.foot.z-p.z
 const right=(x*a+z*b)*side,back=z*a-x*b
 // Leave a millimetre of tolerance when a rotated side contact is
 // transformed back from world coordinates.
 if(right<1.36-.001){
   if(abs(back)<2.65)return null
   const r=side*1.62,d=sign(back)*max(2.74,abs(back))
   path.push({x:p.x+r*a-d*b,z:p.z+r*b+d*a})
 }
 path.push(door)
 let length=0
 const steps=[]
 for(let i=1;i<path.length;i++){
   const start=path[i-1],end=path[i],len=distance(start,end)
   if(len<.001)continue
   for(let j=.12;j<len;j+=.12){
     const x=start.x+(end.x-start.x)*j/len,z=start.z+(end.z-start.z)*j/len
     if(!footClear(s,x,z))return null
   }
   steps.push({x:start.x,z:start.z,dx:(end.x-start.x)/len,dz:(end.z-start.z)/len,at:length})
   length+=len
 }
 return {length,steps}
}

export function startBoarding(s){
 if(s.transfer)return 'busy'
 const p=s.p,f=s.foot
 if(f&&!seatsNear(f,p))return 'far'
 if(abs(p.speed)>2.5)return 'moving'
 const preferred=f?sign((f.x-p.x)*cos(p.yaw)+(f.z-p.z)*sin(p.yaw))||1:1
 for(const side of [preferred,-preferred]){
   const door=nextToCar(s,side)
   if(!door)continue
   const path=f?route(s,side,door):{length:0,steps:[]}
   if(!path)continue
   const enter=!!f
   // Allow enough time to turn back to the handle even at arm's length.
   const lower=f?.lower||0,rise=lower*.19
   const approach=enter?rise+min(1.75,path.length/3.18+min(.21,path.length*.52)+abs(turn(f.facing,door.yaw))*.055):0
   s.transfer={side,enter,door,path,approach,lower,rise,elapsed:0,phase:+enter,open:0,walking:approach>0,
     startYaw:f?.yaw,startPitch:f?.pitch,startZoom:f?.zoom}
   if(enter)Object.assign(f,{stowed:true,slide:0,slidePose:0,canSlide:false,shot:null,reload:0,kick:0,raised:0})
   else s.foot=door
   Object.assign(p,{speed:0,steer:0,slip:0,slide:0,roll:0,pitch:0,brake:false})
   s.hold=0
   return enter?'enter':'exit'
 }
 return 'blocked'
}

function approachDoor(f,t,dt){
 const {door,path}=t
 const elapsed=t.elapsed-t.rise,approach=t.approach-t.rise
 if(t.rise){
   lowerBody(f,max(0,-elapsed*t.lower/t.rise))
   if(elapsed<0){f.speed=0;return}
 }
 const k=elapsed/approach,u=ease(0,1,k)
 const d=path.length*(k-.073*sin(2*Math.PI*k))
 const leg=path.steps.findLast(q=>q.at<=d)
 const beforeX=f.x,beforeZ=f.z
 if(leg){
   f.x=leg.x+leg.dx*(d-leg.at)
   f.z=leg.z+leg.dz*(d-leg.at)
   f.y=floor(f.x,f.z)
 }
 const step=hypot(f.x-beforeX,f.z-beforeZ)
 f.speed=step/dt*(1-ease(.77,1,k))
 f.stride+=step;f.steps+=step/1.05
 f.yaw=t.startYaw+turn(t.startYaw,door.yaw)*u
 f.pitch=t.startPitch+(door.pitch-t.startPitch)*u
 f.zoom=t.startZoom*(1-u);f.aim*=Math.exp(-dt*18)
 const yaw=leg&&path.length>.28?Math.atan2(leg.dx,-leg.dz):door.yaw
 const facing=yaw+turn(yaw,door.yaw)*ease(.57,.94,k)
 f.facing+=turn(f.facing,facing)*min(1,dt*max(20,1/(approach-elapsed)))
 f.strafe=sin(f.facing-f.yaw);f.forward=cos(f.facing-f.yaw)
}

export function animateBoarding(s,dt,event){
 const t=s.transfer
 const before=t.elapsed-t.approach
 t.elapsed+=dt
 const elapsed=t.elapsed-t.approach
 if(elapsed<0){
   approachDoor(s.foot,t,dt)
   return
 }
 if(t.walking){
   t.walking=false
   Object.assign(s.foot,t.door,{stowed:true})
 }
 const progress=min(1,elapsed/doorTime)
 const phase=t.phase=t.enter?1-progress:progress
 t.open=ease(.02,.29,phase)*(1-ease(.76,.99,phase))
 for(const [cue,mark] of [['doorOpen',.025],['seat',t.enter?.59:.41],['doorClose',.968]]){
   if(before<doorTime*mark&&elapsed>=doorTime*mark)event(cue)
 }
 if(progress===1){
   s.transfer=null
   if(t.enter)s.foot=null
   event(t.enter?'enter':'exit')
 }
}
