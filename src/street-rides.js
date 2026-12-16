// Two-wheel traffic shares the street, collision and game clocks with the car.
// Keep the parked car and its delivery route intact when changing rides.
import {clearance,constrain,floor,footClear,seatsNear} from './on-foot.js'
import {inside} from './night-spots.js'

const {sin,cos,hypot,abs,min,max,PI}=Math
const distance=(a,b)=>hypot(b.x-a.x,b.z-a.z)
const approach=(a,b,step)=>a+max(-step,min(step,b-a))
const kindName={bike:'E-bike',scooter:'Scooter'}
const speedLimit={bike:14,scooter:11}
export const phoneTime=8,phoneValue=75
function cycle(kind,x,z,yaw){
 return {kind,name:kindName[kind],limit:speedLimit[kind],x,z,y:floor(x,z),yaw,
   speed:0,steer:0,spin:0,phase:0,lean:0,brake:false,grab:0,hand:1}
}
export function streetRides(){
 const cycles=[],riders=[]
 function rack(x,z,yaw=0){
   // Stagger the docks so either ride can pull straight out.
   const side=x===10||x===410?-1:1
   cycles.push(cycle('bike',x,z,yaw),cycle('scooter',x+1.9*side,z-5*cos(yaw),yaw))
 }
 rack(-10,56)
 rack(10,56)
 rack(410,412,PI)
 rack(410,295,PI)
 for(const x of [-300,-100,100,300,500])for(const z of [-350,-150,50,250,550])rack(x-10,z+6)
 // Riders round opposite kerbs. Stagger the loops, with a pair on the
 // starting street and a separate circuit across the two bridges.
 function patrol(kind,left,top,right,bottom,index,u){
   const corners=[{x:left,z:top},{x:right,z:top},{x:right,z:bottom},{x:left,z:bottom}]
   const a=corners[(index+3)%4],b=corners[index]
   const yaw=Math.atan2(b.x-a.x,a.z-b.z)
   riders.push({...cycle(kind,a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,yaw),team:kind==='bike'?8:9,
     speed:5.6,corners,index,carry:false,chasing:false,until:0,rest:0})
 }
 patrol('bike',-91,9,-9,91,2,.09)
 patrol('scooter',9,9,91,91,0,.17)
 patrol('bike',391,291,609,509,3,.59)
 patrol('scooter',209,309,409,591,2,.49)
 for(const x of [-400,-200,0,200,400])for(const z of [-400,-200,0,200]){
   const i=riders.length
   patrol(i%2?'bike':'scooter',x+9,z+9,x+191,z+191,(i*7)%4,.12+(i*13%25)*.03)
 }
 return {cycles,riders,ride:null,rideReady:null,snatchReady:null,grabUntil:0,phones:[],refresh:0,loot:null}
}
function within(s,a,b,limit){
 const d=distance(a,b)
 return d<=limit&&(d<.08||clearance(s,a.x,1.16,a.z,(b.x-a.x)/d,0,(b.z-a.z)/d,d)>=d-.05)
}
function nearestRide(s){
 const f=s.foot
 if(!f||s.transfer||s.ride||seatsNear(f,s.p)||inside(f))return null
 let best=null
 for(const r of s.cycles){
   if(within(s,f,r,best?distance(f,best):2.5)&&footClear(s,r.x,r.z))best=r
 }
 return best
}
function sync(f,r){
 const {x,y,z,yaw,speed}=r
 Object.assign(f,{x,y,z,yaw,facing:yaw,speed})
}
function stop(s){
 if(s.ride)Object.assign(s.ride,{speed:0,steer:0,lean:0,brake:false,grab:0})
 s.ride=s.rideReady=s.snatchReady=null
 s.grabUntil=0
}
export function parkRide(s){
 stop(s)
 s.loot=null
}
export function mount(s){
 const f=s.foot,r=s.ride
 if(r){
   if(abs(r.speed)>2.5)return 'moving'
   for(const k of [.78,-.78,.49,-.49]){
     const x=r.x+cos(r.yaw)*k,z=r.z+sin(r.yaw)*k
     if(!footClear(s,x,z))continue
     stop(s)
     Object.assign(f,{x,z,y:floor(x,z),speed:0})
     return 'dismount'
   }
   return 'blocked'
 }
 const parked=nearestRide(s)
 if(!parked)return
 s.ride=parked
 s.rideReady=s.snatchReady=null
 sync(f,parked)
 Object.assign(f,{pitch:-.052,aim:0,zoom:0,kick:0,delay:0,reload:0,shot:null,raised:0,strafe:0,forward:0,
   stance:0,low:0,prone:0,lower:0,slide:0,slidePose:0,slideLock:0,canSlide:false,slideCrouch:false})
 f.stanceHold?.clear()
 return 'mount'
}
function advance(s,r,dt){
 const x=r.x,z=r.z
 r.x+=sin(r.yaw)*r.speed*dt
 r.z-=cos(r.yaw)*r.speed*dt
 constrain(r,s,x,z,true)
 r.y=floor(r.x,r.z)
 const travel=min(abs(r.speed)*dt,hypot(r.x-x,r.z))*Math.sign(r.speed)
 if(abs(travel)<.12*abs(r.speed)*dt)r.speed*=.8
 r.spin+=travel/(r.kind==='bike'?.35:.125)
 r.phase+=travel*1.63
 r.lean=approach(r.lean,r.steer*min(.33,abs(r.speed)*.037),dt*1.85)
 r.grab=max(0,r.grab-dt)
}
export function ride(s,input,dt){
 const r=s.ride,{throttle=0,reverse=0,steer=0}=input
 const goal=throttle*r.limit-reverse*2.2
 r.brake=!!input.handbrake||goal*r.speed<0
 r.speed=approach(r.speed,r.brake?0:goal,dt*(r.brake?16:!goal?3.8:r.kind==='bike'?6:7.8))
 r.steer=approach(r.steer,steer,dt*6)
 r.yaw+=r.steer*(r.speed<-.1?-1:1)*(r.kind==='bike'?2.9:3.7)*dt/(1+.064*abs(r.speed))
 advance(s,r,dt)
 sync(s.foot,r)
}
function take(s,actor,target){
 actor.grab=.48
 actor.hand=Math.sign((target.x-actor.x)*cos(actor.yaw)+(target.z-actor.z)*sin(actor.yaw))||1
 if(target.carry){
   target.carry=false
   target.rest=s.time+3
 }else if(target.phone){
   target.phone=false
   target.snatched=2.6
   target.returnAt=s.time+52
   target.flee=3.3
   target.alarmAge=0
   target.lookSide=-actor.hand
   target.loop.scattering=true
 }
}
function nearestPhone(s){
 if(!s.foot||s.transfer||s.loot||inside(s.foot))return null
 const f=s.foot,reach=s.ride?3.3:2.5
 let best=null
 for(const q of s.riders)if(q.carry&&!q.grab&&within(s,f,q,best?distance(f,best):reach))best=q
 if(!best)for(const q of s.phones){
   if(q.phone&&!q.flee&&q.down<0&&within(s,f,q,best?distance(f,best):reach))best=q
 }
 return best
}
export function grabPhone(s,event){
 const target=nearestPhone(s)
 if(!target){
   // At top speed a phone may be in reach for a single rendered frame.
   // Let an early tap register, but still require contact and a clear view.
   if(s.ride&&!s.loot&&s.ride.speed>2)s.grabUntil=s.time+.55
   return false
 }
 take(s,s.ride||s.foot,target)
 s.grabUntil=0
 s.loot={amount:phoneValue,remaining:phoneTime}
 s.snatchReady=null
 event('snatch')
 return true
}
// Only a few local pedestrians use handsets. Keep ownership stable as the
// crowd walks between blocks and never respawn a phone in the same encounter.
function owners(s,dt){
 if(s.time>=s.refresh){
   for(const p of s.phones)p.phone=false
   s.phones.length=0
   for(let i=1;i<s.people.length;i+=3){
     const p=s.people[i]
     if(abs(p.x-s.focus.x)>48||abs(p.z-s.focus.z)>48||s.time<p.returnAt||p.flee||p.down>=0)continue
     p.phone=true
     s.phones.push(p)
   }
   s.refresh=s.time+.28
 }
 for(const p of s.phones)if(p.down>=0||p.flee)p.phone=false
 if(s.foot?.grab)s.foot.grab=max(0,s.foot.grab-dt)
}
function rival(s,r,dt,event,route){
 if(r.carry&&r.until<=s.time){r.carry=false;r.rest=s.time+4}
 const range=distance(r,s.focus)
 r.chasing=false
 if(range>160)return
 let target=null
 if(s.foot&&!s.transfer&&!r.carry&&s.time>=r.rest){
   if(s.loot&&range<38&&!inside(s.foot)&&within(s,r,s.foot,38)){
     r.chasing=true;target=s.foot
   }else if(!s.loot)for(const p of s.phones){
     if(!p.phone||!within(s,r,p,target?distance(r,target):15))continue
     if((p.x-r.x)*sin(r.yaw)-(p.z-r.z)*cos(r.yaw)>-.4)target=p
   }
 }
 if(target&&within(s,r,target,2.1)&&(!r.chasing||s.loot.remaining<phoneTime-1.1)){
   take(s,r,target)
   if(r.chasing){
     s.loot=null
     event('lostPhone',r)
   }
   r.carry=true;r.chasing=false;r.until=s.time+12
   target=null
 }
 if(target)r.returning=true
 if(!target){
   if(distance(r,r.corners[r.index])<3)r.index=(r.index+1)%4
   target=r.corners[r.index]
   if(r.returning){
     const path=route(r,target)
     target=path.slice(1).find(q=>distance(r,q)>4)||target
     r.returning=target!==r.corners[r.index]
   }
 }
 const a=Math.atan2(target.x-r.x,r.z-target.z)-r.yaw
 const angle=Math.atan2(sin(a),cos(a))
 r.steer=max(-1,min(1,angle*2.8))
 r.yaw+=max(-4*dt,min(4*dt,angle))
 const speed=(r.chasing?8.1:r.carry?7.6:5.6)*max(.12,cos(angle))
 r.brake=r.speed>speed+.7
 r.speed=approach(r.speed,speed,dt*11)
 advance(s,r,dt)
}
export function updateRides(s,dt,event,route){
 owners(s,dt)
 for(const r of s.riders)rival(s,r,dt,event,route)
 if(s.loot){
   s.loot.remaining-=dt
   if(s.loot.remaining<=0){
     const bank=s.loot
     s.earned+=bank.amount;s.loot=null
     event('bankPhone',bank)
   }
 }
 s.rideReady=nearestRide(s)
 s.snatchReady=nearestPhone(s)
 if(s.snatchReady&&s.time<s.grabUntil)grabPhone(s,event)
}
