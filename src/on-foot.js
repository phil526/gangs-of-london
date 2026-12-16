// The orbit and centre-screen selection share one view, including any
// shortening of the camera boom next to a shop or a passing bus.
import {pushProps,propDistance,first,last,roadDistance,streetX,street as centre} from './street-props.js'
import {roomSpace} from './night-spots.js'
import {StanceHold} from './stance.js'

const {sin,cos,abs,hypot,min,max,sign}=Math
const clamp=(v,low,high)=>min(high,max(low,v))
const outside=(x,z,d)=>min(x,z)<first-d||max(x,z)>last+d
export const floor=(x,z)=>(roadDistance(x,z)>11||outside(x,z,11)) ? .156 : .018
export const seatsNear=(f,p)=>hypot(f.x-p.x,f.z-p.z)<3.65
export const magazine=12
const length=c=>c.kind==='bus'?5.25:c.kind==='van'?2.75:2.38
const width=c=>c.kind==='bus'?1.24:1.04
const height=c=>c.kind==='bus'?4.28:c.kind==='van'?2.55:c.kind==='cab'?1.91:c.kind?1.58:1.48
function body(f,c){
 const x=f.x-c.x,z=f.z-c.z
 if(abs(x)>7||abs(z)>7)return
 const a=cos(c.yaw),b=sin(c.yaw)
 const right=x*a+z*b,front=x*b-z*a
 const u=width(c)+.32-abs(right),v=length(c)+.28-abs(front)
 if(u<=0||v<=0)return
 const dr=u<v?(sign(right)||1)*u:0,df=u<v?0:(sign(front)||1)*v
 f.x+=dr*a+df*b;f.z+=dr*b-df*a
}
function street(f){
 f.x=clamp(f.x,first-13.55,last+13.55);f.z=clamp(f.z,first-13.55,last+13.55)
 const dx=f.x-streetX(f.x,f.z),dz=f.z-centre(f.z),edge=13.62
 if(min(abs(dx),abs(dz))>edge){
   if(abs(dx)<abs(dz))f.x+=sign(dx)*edge-dx
   else f.z+=sign(dz)*edge-dz
 }
}
export function constrain(f,s,ox,oz,outdoors=false){
 body(f,s.p)
 for(const car of s.cars)body(f,car)
 pushProps(f)
 if(!outdoors&&roadDistance(f.x,f.z)>13.62){
   if(roomSpace(f.x,f.z))return
   // Slide along the walls and fixtures. Enter only via the open threshold.
   if(ox!=null&&roomSpace(ox,oz)){
     if(roomSpace(f.x,oz))f.z=oz
     else if(roomSpace(ox,f.z))f.x=ox
     else{f.x=ox;f.z=oz}
     return
   }
 }
 street(f)
}
export function footClear(s,x,z){
 const q={x,z}
 constrain(q,s)
 return hypot(q.x-x,q.z-z)<.025
}
export function nextToCar(s,side){
 const p=s.p,a=cos(p.yaw),b=sin(p.yaw)
 // Reserve the landing spot and sweep of the door, not just the footwell.
 for(const [out,back] of [[1.76,.55],[1.54,-.12],[2.12,-.34]]){
   if(!footClear(s,p.x+a*side*out-b*back,p.z+b*side*out+a*back))return null
 }
 const x=p.x+a*side*1.76-b*.55,z=p.z+b*side*1.76+a*.55,yaw=p.yaw+side*.48
 return {x,z,y:floor(x,z),yaw,pitch:-.052,facing:yaw,strafe:0,forward:0,speed:0,
   stanceHold:new StanceHold(),stance:0,lower:0,low:0,prone:0,
   slide:0,slideLock:0,slidePose:0,slideCrouch:false,canSlide:false,slideX:0,slideZ:0,
   stride:0,steps:0,aim:0,zoom:0,kick:0,reload:0,delay:0,raised:0,shot:null}
}
// Lower the hips before extending the legs. Keep the view and skeleton on
// the same timeline even if the next tap reverses an unfinished movement.
export function lowerBody(f,amount){
 const smooth=t=>t*t*(3-2*t)
 f.lower=amount
 f.low=smooth(min(1,amount))
 f.prone=smooth(max(0,amount-1))
}
// Measured in metres per footfall. Short, sideways steps keep the trailing
// leg from crossing the leading one when the shoulders stay facing forward.
export function stepSpan(speed,aim,strafe,low=0,prone=0){
 const t=clamp((speed-3.3)/3.1,0,1)
 const span=.66+.39*clamp(speed/3.3,0,1)+.65*t*t*(3-2*t)-.19*aim*abs(strafe)
 return span*(1-low)+.54*low+.28*prone
}
export function walk(s,input,dt){
 const f=s.foot
 const sprint=input.run&&!input.aim&&!input.fire&&!f.raised&&hypot(input.strafe||0,input.forward||0)>.1
 f.slideLock=max(0,f.slideLock-dt)
 const action=f.stanceHold.update(dt,f.crouchPress,!!input.crouch,!!f.stance)
 f.crouchPress=false
 if(action==='crouch'){
   f.stance=1
   // Both fingers can lift between ticks. Use the last completed stride.
   if(f.canSlide&&!input.aim&&!input.fire){
     f.slide=.76
     f.slideLock=1.35
     f.slideCrouch=true
   }
 }else if(action){
   f.stance=action==='prone'?2:f.stance-1
   f.slide=0
   f.slideCrouch=false
 }
 // Only a slide may auto-stand. A deliberate crouch stays low at full stick.
 if(f.slideCrouch&&!f.slide&&!f.stanceHold.active&&sprint){
   f.stance=0
   f.slideCrouch=false
 }
 const stepDown=dt*(f.lower>1||f.stance===2?3:4.5)
 lowerBody(f,f.lower+clamp(f.stance-f.lower,-stepDown,stepDown))
 f.yaw+=(input.turn||0)*dt
 f.pitch=clamp(f.pitch+(input.tilt||0)*dt,-1.03,.71)
 f.kick=max(0,f.kick-dt*6.3)
 f.raised=max(0,f.raised-dt)
 f.delay=max(0,f.delay-dt)
 if(f.reload){
   f.reload=max(0,f.reload-dt)
   if(!f.reload)s.ammo=magazine
 }
 const aiming=!f.reload&&(input.aim||input.fire||f.raised>0)
 f.aim+=(+aiming-f.aim)*(1-Math.exp(-dt*18))
 f.zoom+=(+!!(input.aim&&!f.reload)-f.zoom)*(1-Math.exp(-dt*12))
 const x=input.strafe||0,z=input.forward||0,norm=max(1,hypot(x,z))
 const accel=1-Math.exp(-dt*16)
 f.strafe+=(x/norm-f.strafe)*accel
 f.forward+=(z/norm-f.forward)*accel
 const a=cos(f.yaw),b=sin(f.yaw)
 const dx=f.strafe*a+f.forward*b,dz=f.strafe*b-f.forward*a
 const speed=f.stance===2?(aiming?.62:1):f.stance?(aiming?1.3:2.18):aiming?2.16:input.run?6.4:3.3
 const x0=f.x,z0=f.z
 const sliding=f.slide>0
 if(sliding){
   // Integrate the deceleration over this tick. Looking around never
   // redirects the momentum captured from the last running stride.
   const elapsed=min(dt,f.slide),travel=elapsed*(2.6+8*(f.slide-elapsed/2))
   f.x+=f.slideX*travel;f.z+=f.slideZ*travel
   f.slide-=elapsed
 }else{
   f.x+=dx*speed*dt;f.z+=dz*speed*dt
 }
 constrain(f,s,x0,z0)
 f.y=floor(f.x,f.z)
 const moved=hypot(f.x-x0,f.z-z0)
 const step=sliding?moved:min(hypot(dx,dz)*speed*dt,moved)
 f.speed=step/dt
 f.canSlide=!!(sprint&&!f.stance&&!f.slideLock&&f.speed>4.4)
 if(f.canSlide){
   f.slideX=(f.x-x0)/moved
   f.slideZ=(f.z-z0)/moved
 }
 if(sliding){
   if(f.speed<1)f.slide=0
 }else{
   f.stride+=step
   f.steps+=step/stepSpan(f.speed,f.aim,f.strafe,f.low,f.prone)
 }
 f.slidePose+=((f.slide>0?1:0)-f.slidePose)*(1-Math.exp(-dt*(f.slide?17:13)))
 const yaw=aiming||f.stance===2?f.yaw:f.speed>.16?Math.atan2(f.x-x0,z0-f.z):f.facing
 f.facing+=Math.atan2(sin(yaw-f.facing),cos(yaw-f.facing))*accel
}

// Transform a ray into vehicle space. The same bounds keep the view out of
// traffic and stop the reticle selecting people hidden by a vehicle.
function carDistance(c,x,y,z,dx,dy,dz,limit){
 x-=c.x;z-=c.z
 if(abs(x)>limit+7||abs(z)>limit+7)return limit
 const a=cos(c.yaw),b=sin(c.yaw)
 let near=0,far=limit
 for(const [v,d,half] of [[x*a+z*b,dx*a+dz*b,width(c)],[x*b-z*a,dx*b-dz*a,length(c)],[y-height(c)*.5,dy,height(c)*.5]]){
   if(abs(d)<1e-6){if(abs(v)>half)return limit;continue}
   const m=(-half-v)/d,n=(half-v)/d
   near=max(near,min(m,n));far=min(far,max(m,n))
   if(near>far)return limit
 }
 return near
}
export function clearance(s,x,y,z,dx,dy,dz,limit,ignoreParked=false){
 let d=ignoreParked?limit:carDistance(s.p,x,y,z,dx,dy,dz,limit)
 for(const car of s.cars)d=carDistance(car,x,y,z,dx,dy,dz,d)
 d=propDistance(x,y,z,dx,dy,dz,d)
 for(let t=.08;t<=d;t+=.16){
   const u=x+t*dx,v=z+t*dz
   if(roadDistance(u,v)>14&&!roomSpace(u,v,.065,y+t*dy)||outside(u,v,14)||y+t*dy<floor(u,v))return t
 }
 return d
}
// Portrait screens need extra vertical room to fit both shoulders beside
// the reticle. Use the same offset in the camera and the selection ray.
export function shoulderOffset(s){
 return .57-.11*s.foot.zoom-(s.portrait?.17:0)
}
const drop=f=>.55*(f.low||0)+.49*(f.prone||0)+.14*(f.slidePose||0)
export function shoulderView(s){
 const f=s.foot,a=cos(f.yaw),b=sin(f.yaw),pitch=f.pitch+.013*f.kick
 const dx=b*cos(pitch),dy=sin(pitch),dz=-a*cos(pitch)
 const distance=3.46-1.91*f.zoom+(s.portrait?.68:0),side=shoulderOffset(s)
 const u=side*a-distance*dx,v=-distance*dy,w=side*b-distance*dz
 const len=hypot(u,v,w),y=f.y+1.44-drop(f)
 const space=clearance(s,f.x,y,f.z,u/len,v/len,w/len,len+.24)
 const k=clamp((space-.22)/len,0,1)
 return {x:f.x+u*k,y:y+v*k,z:f.z+w*k,dx,dy,dz,near:distance*k<.82,fov:55-14*f.zoom+(s.portrait?7:0)+4*(f.slidePose||0)}
}
export function focusHit(s){
 const cam=shoulderView(s)
 const {x,y,z,dx,dy,dz}=cam
 let d=clearance(s,x,y,z,dx,dy,dz,76),hit=null
 const flat=dx*dx+dz*dz
 for(const p of s.people){
   if(p.down>=0)continue
   if((p.x-s.foot.x)*dx+(p.z-s.foot.z)*dz<=0)continue
   const t=((p.x-x)*dx+(p.z-z)*dz)/flat
   if(t<=.15||t>=d)continue
   const h=y+t*dy-p.y,r=.335+min(.17,t*.0055)
   if(h<0||h>p.height+.035||(x+dx*t-p.x)**2+(z+dz*t-p.z)**2>r*r)continue
   hit=p;d=t
 }
 const point={x:x+dx*d,y:y+dy*d,z:z+dz*d}
 // Check the short, offset part too. A clear camera alone shouldn't let
 // interactions go through the corner between the actor and the cursor.
 const f=s.foot,ox=f.x,oy=f.y+1.41-drop(f),oz=f.z
 const a=point.x-ox,b=point.y-oy,c=point.z-oz,len=hypot(a,b,c)
 if(len>.15){
   const wall=clearance(s,ox,oy,oz,a/len,b/len,c/len,len)
   if(wall<len-.1)return {hit:null,x:ox+a*wall/len,y:oy+b*wall/len,z:oz+c*wall/len}
 }
 return {hit,...point}
}
