import {factions} from './factions.js'
import {roads,first,last,street,streetX,endsAtQuay,roadDistance} from './street-props.js'
import {makePeople,updatePeople,scatter} from './foot-traffic.js'
import {startBoarding,animateBoarding} from './boarding.js'
import {focusHit,magazine,walk,shoulderKick} from './on-foot.js'
import {halls,inside,countVisits} from './night-spots.js'
import {streetRides,mount,ride,updateRides,grabPhone,parkRide} from './street-rides.js'

export {roads}
const abs=Math.abs,cos=Math.cos,sin=Math.sin,hypot=Math.hypot,pi=Math.PI
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const angle=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const approach=(a,b,n)=>a+clamp(b-a,-n,n)

const driveGrace=15
export const speedLimitMph=55
export const speeding=speed=>Math.round(abs(speed)*2.237)>speedLimitMph

// Sample the street grid only for nearby patrols. A turn past a solid
// block can break contact even when both cars are close to the junction.
function visibleAcrossStreet(a,b,d){
 for(let i=2;i<d;i+=2){
   if(roadDistance(a.x+(b.x-a.x)*i/d,a.z+(b.z-a.z)*i/d)>14)return false
 }
 return true
}
export function district(x,z){
 if(abs(x-400)<15&&z>=288&&z<=391)return 'Monument Underpass'
 if(abs(x-400)<15&&z>391&&z<500)return 'London Bridge'
 if(z>486)return x<200?'Waterloo':x<470?'Borough Market':'Southwark'
 if(z>413&&x>580)return 'Southwark'
 if(z>374)return x<160?'Charing Cross':'Embankment'
 if(x>410||x>300&&z>205)return 'City of London'
 return z<-265?'Oxford Street':z>260?'The Strand':x<-160?'Mayfair':x>200?'Covent Garden':z>115?'Trafalgar Square':z<-55?(x>43?'Chinatown':'Soho'):x>56?'Leicester Square':'Piccadilly Circus'
}

export const starts=[
 {name:'Piccadilly',x:-3,z:60,yaw:0},
 {name:'London Bridge',x:403,z:408,yaw:pi,previewZ:435},
 {name:'Underpass',x:403,z:291,yaw:pi,previewZ:346}
]

// Coordinates point to a loading bay in the left lane, not inside a block.
// Each new circuit changes the meeting places and the crew representatives.
const stops=[
 [[-7,-150,'Dean Street'],[150,307,'The Strand'],[207,-50,'Seven Dials'],[550,493,'Southwark']],
 [[-250,7,'Berkeley Street'],[507,150,'Cheapside'],[-150,193,'Pall Mall'],[-93,-250,'Oxford Circus']],
 [[107,-50,'Gerrard Street'],[150,-207,'Shaftesbury Ave'],[350,407,'Embankment'],[307,50,'Long Acre']],
 [[-107,250,'The Mall'],[-350,-107,'Grosvenor Square'],[-293,150,'Park Lane'],[-50,507,'Waterloo']],
 [[407,550,'Borough Market'],[-207,-350,'Bond Street'],[350,-307,'Neal Street'],[250,107,'Covent Garden']],
 [[507,-150,'Moorgate'],[50,507,'York Road'],[407,250,'Ludgate Hill'],[-150,-307,'Mortimer Street']],
 [[50,-307,'Charlotte Street'],[207,150,'King Street'],[-250,-93,'Mount Street'],[250,293,'Fleet Street']],
 [[307,-250,'Silicon Roundabout'],[450,-107,'Old Street'],[350,7,'Barbican'],[550,107,'Liverpool Street']],
 [[-50,-307,'Camden High Street'],[-207,150,'The Forum'],[-350,207,'Electric Ballroom'],[-150,7,'Wardour Street']]
]
function jobs(lap){
 return stops.map((choices,i)=>{
   const [x,z,name]=choices[lap%choices.length],team=i+1,f=factions[team]
   const member=(lap+i)%f.names.length
   return {x,z,name,team,member,crew:f.name,contact:f.names[member],color:f.color,fee:100+25*i,done:false}
 })
}

// A route joins the nearest street to the destination by one or two turns.
// Use the same centre lines for satnav, police movement and the map overlay.
function gridRoute(p,t){
 const ax=streetX(p.x,p.z),az=street(p.z),bx=streetX(t.x,t.z),bz=street(t.z)
 const v=abs(p.x-ax)<abs(p.z-az),w=abs(t.x-bx)<abs(t.z-bz)
 const result=[p]
 const junction=(a,b)=>{
   if(abs(a-street(a))<9)return street(a)
   const next=b<a?Math.floor(a/100)*100:Math.ceil(a/100)*100
   return abs(a-next)+abs(b-next)<=abs(a-street(a))+abs(b-street(a))?street(next):street(a)
 }
 if(v!==w)result.push({x:v?ax:bx,z:v?bz:az})
 else if(v&&ax!==bx){
   const z=junction(p.z,t.z)
   result.push({x:ax,z},{x:bx,z})
 }else if(!v&&az!==bz){
   const x=junction(p.x,t.x)
   result.push({x,z:az},{x,z:bz})
 }
 result.push(t)
 return result
}
export function route(p,t){
 const path=gridRoute(p,t)
 // An otherwise valid straight line can run off the end of a quay. Split
 // just those trips at the nearer bridge or the road around the west bank.
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   if((a.z<450)===(b.z<450)||!endsAtQuay(street(a.x)))continue
   const x=[200,400,600].reduce((best,r)=>{
     const cost=v=>abs(p.x-v)+abs(t.x-v)
     return cost(r)<cost(best)?r:best
   },400)
   return [...gridRoute(p,{x,z:p.z<450?400:500}),...gridRoute({x,z:p.z<450?500:400},t)]
 }
 return path
}
function constrain(p,margin){
 const edge=11-margin
 const ox=p.x,oz=p.z
 p.x=clamp(ox,first-edge,last+edge);p.z=clamp(oz,first-edge,last+edge)
 const dx=p.x-streetX(p.x,p.z),dz=p.z-street(p.z)
 if(abs(dx)>edge&&abs(dz)>edge){
   if(abs(dx)<abs(dz))p.x+=Math.sign(dx)*edge-dx
   else p.z+=Math.sign(dz)*edge-dz
 }
 return ox!==p.x?1:oz!==p.z?2:0
}
export function newDriver(start=0){
 const {x,z,yaw}=starts[start]
 return {x,z,yaw,speed:0,steer:0,slip:0,brake:false,roll:0,pitch:0,slide:0}
}
export function deliveryFee(s,job){
 const last=s.jobs.every(j=>j.done||j===job)
 return job.fee+25*Math.min(s.streak,4)+(last?250:0)
}
function drive(p,input,spec,dt){
 const {throttle,reverse,steer,handbrake}=input
 const speed=p.speed,v=abs(speed),max=spec.mph/2.237
 const braking=reverse&&speed>0||throttle&&speed<0
 const power=spec.accel*(1-.79*Math.min(1,v/max)**1.55)
 const force=braking?(speed>0?-20*reverse:20*throttle):power*throttle-7.5*reverse
 const loss=handbrake?12:!throttle&&!reverse?3.4+.021*v:.32
 p.speed=approach(clamp(speed+force*dt,-11,max),0,dt*loss)
 p.steer=approach(p.steer,steer,dt*(steer?3.35:4.9))
 const yawRate=p.steer*clamp(v*.24,0,2.06)*Math.sign(speed)*spec.grip/(1+v*.024)*(handbrake?1.52:1)
 p.yaw+=yawRate*dt
 const slide=clamp(yawRate*v*(handbrake?.27:.026)/spec.grip,-.58*v,.58*v)
 p.slide+=(slide-p.slide)*(1-Math.exp(-dt*(handbrake?4:9)))
 p.brake=!!(braking||handbrake)
 p.slip=clamp((handbrake?.65:0)+abs(p.slide)*.108,0,1)*Math.min(1,v*.2)
 p.roll+=(yawRate*v*.003-p.roll)*dt*7
 p.pitch+=(clamp(force*.002,-.04,.026)-p.pitch)*dt*6
 p.x+=(sin(p.yaw)*p.speed-cos(p.yaw)*p.slide)*dt
 p.z-=(cos(p.yaw)*p.speed+sin(p.yaw)*p.slide)*dt
 const wall=constrain(p,1.55)
 if(wall){
   const normal=abs(wall===1?sin(p.yaw):cos(p.yaw))
   const impact=normal*v
   if(normal>.81&&impact>4)p.speed=-Math.sign(speed)*2.7
   else{
     const tangent=wall===1?(cos(p.yaw)>0?0:pi):(sin(p.yaw)>0?pi/2:-pi/2)
     p.yaw+=angle(p.yaw,tangent)*Math.min(1,dt*12)
     p.speed*=1-Math.min(.9,dt*(2+normal*14))
   }
   p.slide=0
   return impact
 }
 return 0
}

// Additional circuits in city blocks [west, north, width, height]. Vary
// the starting distance along each loop to keep the junctions clear.
// Optional side and fraction position oncoming vehicles for each start.
const extensions=[
 [2,2,2,3],[4,1,2,4],[3,-2,2,4],[4,-4,2,3],
 [-4,3,3,2],[-1,3,3,3],[2,3,4,2],[4,-1,2,3],
 [1,2,3,4,1,.67],[-2,4,4,2],[4,0,1,3],[-3,3,4,2],
 [4,2,2,4,3,.33],[2,-3,4,2],[-2,5,6,1],[-4,4,4,2],
 [-1,-2,2,3],[0,-1,2,2,3,.61],[0,1,2,2],[1,-2,3,2],
 [-2,0,3,2],[3,-4,2,5],[-3,1,2,5],[2,2,4,4],
 [0,3,4,2],[2,-1,2,7,1,.34],[1,4,5,2],[5,-3,1,7],
 [3,5,3,1],[4,3,2,3],[1,1,5,2,2,.46],[1,-4,4,3]
]
// Left-hand traffic follows filleted rectangular circuits around several blocks.
function circuit(i){
 const a=i%7,b=(i*3+Math.floor(i/7))%7
 const extra=extensions[i-40]
 const [x,z,w,h]=i<40?[roads[a],roads[b],100*Math.min(8-a,2+i%3),100*Math.min(8-b,2+(i*5)%4)]:
   extra.slice(0,4).map(v=>v*100)
 const r=9,offset=i%2?-3:3
 const left=x-offset,right=x+w+offset,top=z-offset,bottom=z+h+offset
 const points=[]
 for(const [cx,cz,turn] of [[left+r,top+r,pi],[right-r,top+r,1.5*pi],[right-r,bottom-r,0],[left+r,bottom-r,.5*pi]]){
   for(let k=0;k<=6;k++){
     const u=turn+pi*k/12
     points.push({x:cx+r*cos(u),z:cz+r*sin(u)})
   }
 }
 if(i%2)points.reverse()
 const kind=['cab','saloon','van','saloon','bus','cab','saloon','police'][i%8]
 // Stagger the two coincident spawns and keep the first approach clear.
 const index=i<40?(i*11+5+(i===12||i===32?7:0))%points.length:6+7*(extra[4]??i%4)
 const p={...points[index],index,path:points,kind,yaw:0,speed:0,cruise:kind==='bus'?8.6:10+i%6,brake:false,pursuing:false}
 const next=points[(index+1)%points.length]
 if(i>=40){
   const u=extra[5]??(.13+.74*((i*17)%31)/31)
   p.x+=(next.x-p.x)*u;p.z+=(next.z-p.z)*u
   p.speed=p.cruise
 }
 p.yaw=Math.atan2(next.x-p.x,p.z-next.z)
 return p
}
function traffic(){
 const cars=Array.from({length:40+extensions.length},(_,i)=>circuit(i))
 // One patrol crosses the player's route as they reach the first junction.
 const officer=cars[7]
 // Give the patrol a re-entry point at every junction after a pursuit.
 const patrol=roads.slice(0,9)
 officer.path=[...patrol.slice().reverse().map(x=>({x,z:3})),{x:-400,z:-100},
   ...patrol.map(x=>({x,z:-203})),{x:400,z:-100}]
 Object.assign(officer,{x:53,z:3,yaw:-pi/2,speed:10,index:3,cruise:10})
 return cars
}
function navigate(car,target,dt,carChase=false){
 const points=route(car,target)
 let goal=points.slice(1).find(q=>distance(car,q)>5)||target
 // At a junction the nearest axis changes. Stay on the outgoing street.
 if(points.length<=4&&abs(car.x-street(car.x))<8&&abs(car.z-street(car.z))<8){
   const dx=target.x-car.x,dz=target.z-car.z
   if(abs(dx)>17&&abs(dz)>17)goal=abs(dx)>abs(dz)?{x:target.x,z:street(car.z)}:{x:street(car.x),z:target.z}
 }
 const delta=angle(car.yaw,Math.atan2(goal.x-car.x,car.z-goal.z))
 const turn=dt*(carChase?2.2:3.4)
 car.yaw+=clamp(delta,-turn,turn)
 const speed=carChase?clamp(10+distance(car,target)*.14,12,21):
   car.pursuing?clamp(14+distance(car,target)*.22,16,35):car.cruise
 car.speed=approach(car.speed,speed*Math.max(.22,cos(delta)),dt*(carChase?8:14))
 car.x+=sin(car.yaw)*car.speed*dt
 car.z-=cos(car.yaw)*car.speed*dt
 constrain(car,1.15)
}
function follow(car,p,dt,cars,foot){
 const next=(car.index+1)%car.path.length,q=car.path[next]
 if(car.returning){
   navigate(car,q,dt)
   if(distance(car,q)<4)car.returning=false
   return
 }
 const dist=distance(car,q)
 if(dist<.01){car.index=next;return}
 const dx=(q.x-car.x)/dist,dz=(q.z-car.z)/dist
 const ahead=(p.x-car.x)*dx+(p.z-car.z)*dz
 let limit=car.cruise
 const half=car.kind==='bus'?5:2.55
 if(ahead>0&&abs((p.x-car.x)*dz-(p.z-car.z)*dx)<2.4)
   limit=clamp((ahead-half-3)*1.35,0,limit)
 if(foot){
   const gap=(foot.x-car.x)*dx+(foot.z-car.z)*dz
   if(gap>0&&abs((foot.x-car.x)*dz-(foot.z-car.z)*dx)<1.85)
     limit=clamp((gap-half-1.5)*1.35,0,limit)
 }
 // Match slower traffic and leave space for a vehicle turning through
 // the same junction. The closest vehicle enters first.
 const cx=street(car.x),cz=street(car.z)
 const toCrossing=(cx-car.x)*dx+(cz-car.z)*dz
 const approachDistance=Math.max(abs(cx-car.x),abs(cz-car.z))
 for(const other of cars){
   const x=other.x-car.x,z=other.z-car.z
   if(abs(x)>36||abs(z)>36||other===car)continue
   const fore=x*dx+z*dz,side=x*dz-z*dx
   if(fore<=0)continue
   const ox=sin(other.yaw),oz=-cos(other.yaw)
   const facing=dx*ox+dz*oz,space=other.kind==='bus'?5:2.55
   if(toCrossing>7&&toCrossing<30){
     const otherDistance=Math.max(abs(cx-other.x),abs(cz-other.z))
     if(otherDistance<Math.min(approachDistance,20))
       limit=clamp((toCrossing-half-6.5)*1.2,0,limit)
   }
   if(facing>.7&&abs(side)<2.65){
     limit=clamp(other.speed*facing+(fore-half-space-2)*1.3,0,limit)
   }
 }
 car.brake=limit<car.speed-.25
 car.speed=approach(car.speed,limit,dt*10)
 car.yaw+=angle(car.yaw,Math.atan2(dx,-dz))*Math.min(1,dt*10)
 const step=Math.min(dist,dt*car.speed)
 car.x+=dx*step;car.z+=dz*step
 if(step===dist)car.index=next
}

export function cityRun(event=()=>{}){
 const p=newDriver(),cars=traffic()
 const s={p,cars,foot:null,transfer:null,people:makePeople(roads),...streetRides(),ammo:magazine,get focus(){return this.foot||p},
   visits:Array(halls.length*3).fill(0),changed:Array(halls.length*3).fill(-Infinity),exitHall:null,
   jobs:jobs(0),selected:0,lap:0,done:0,earned:0,time:0,impact:0,immunity:0,alert:false,incident:0,
   driveGrace,warning:0,stop:0,escape:0,siren:0,hold:0,collisions:0,busts:0,streak:0}
 const vehicle=()=>mount(s)||startBoarding(s)
 const snatch=()=>grabPhone(s,event)
 function reload(){
   const f=s.foot
   if(s.transfer||s.ride||!f||f.reload||s.ammo===magazine)return
   f.reload=1.45;f.raised=0
   event('reload')
 }
 function fire(){
   const f=s.foot
   if(s.transfer||s.ride||!f||f.delay||f.reload)return
   if(!s.ammo){reload();return}
   const shot=focusHit(s)
   shoulderKick(s)
   f.shot={...shot,time:s.time}
   // A tap is applied immediately. Keep the repeat interval longer than
   // the largest frame (250 ms) so its catch-up ticks cannot fire it twice.
   f.kick=1;f.raised=.83;f.aim=1;f.delay=.27
   s.ammo--
   scatter(s.people,f,shot.hit)
   event('fire')
   if(shot.hit)event('hit')
   const patrol=cars.filter(c=>c.kind==='police').sort((a,b)=>distance(a,f)-distance(b,f))[0]
   if(patrol){
     if(!s.alert)event('chase')
     patrol.pursuing=s.alert=true
     s.incident=8;s.immunity=s.escape=s.hold=0
   }
 }
 function release(){
   s.alert=false;s.stop=0;s.escape=0;s.siren=0;s.incident=0;s.warning=0
   for(const c of cars)if(c.pursuing){
     c.pursuing=false;c.returning=true
     let best=Infinity
     c.path.forEach((q,j)=>{const d=distance(c,q);if(d<best){best=d;c.index=(j+c.path.length-1)%c.path.length}})
   }
 }
 function pullOver(){
   const onFoot=!!s.foot
   parkRide(s)
   s.exitHall=null
   s.transfer=null;s.foot=null;s.ammo=magazine
   release();s.busts++;s.streak=0;s.hold=0;s.immunity=8;s.driveGrace=driveGrace
   Object.assign(p,newDriver())
   event('bust',{onFoot})
 }
 function reset(){
   if(s.alert){pullOver();return}
   parkRide(s)
   s.exitHall=null
   s.transfer=null;s.foot=null;s.ammo=magazine
   Object.assign(p,newDriver());s.hold=0;s.driveGrace=driveGrace;s.warning=0
 }
 function select(index){
   const hall=halls[-index-2]
   if(index===-1||hall||s.jobs[index]&&!s.jobs[index].done){
     const room=inside(s.foot)
     s.exitHall=room&&hall!==room?room:null
     s.selected=index;s.hold=0
   }
 }
 function handoff(dt){
   if(s.selected<0)return
   const job=s.jobs[s.selected],actor=s.focus
   if(s.alert||distance(actor,job)>6.8||abs(actor.speed)>2.6){s.hold=0;return}
   s.hold+=dt
   if(s.hold<1.05)return
   const amount=deliveryFee(s,job)
   job.done=true;s.streak++;s.done++
   s.hold=0
   const complete=s.jobs.every(j=>j.done)
   s.earned+=amount
   if(complete){s.lap++;s.jobs=jobs(s.lap)}
   let nearest=Infinity
   s.jobs.forEach((j,i)=>{if(!j.done&&distance(j,actor)<nearest){nearest=distance(j,actor);s.selected=i}})
   event('drop',{amount,job,complete})
 }
 function impact(speed,pursuing=false){
   if(s.impact>0)return
   s.collisions++
   s.impact=.65
   // Apply the contact penalty just once, even if a patrol overlaps the
   // player for several physics steps while they accelerate away.
   if(pursuing)p.speed*=.9
   event('impact')
   return speed>12
 }
 function tick(dt,input,spec){
   let hardCrash=false
   s.time+=dt;s.immunity=Math.max(0,s.immunity-dt);s.impact=Math.max(0,s.impact-dt)
   s.incident=Math.max(0,s.incident-dt)
   if(s.transfer)animateBoarding(s,dt,event)
   else if(s.ride)ride(s,input,dt)
   else if(s.foot){
     const room=inside(s.foot)
     walk(s,input,dt)
     if(room&&!inside(s.foot)){
       s.exitHall=null
       // A detour into a venue must not cancel an existing delivery.
       if(halls[-s.selected-2]===room&&countVisits(s,room)===room.stations.length)select(-1)
     }
     if(input.fire)fire()
     if(!s.ammo&&!s.foot.delay)reload()
   }else{
     const hit=drive(p,input,spec,dt)
     if(hit>4)hardCrash=impact(hit)
     if(abs(p.speed)>.5)s.driveGrace=Math.max(0,s.driveGrace-dt)
   }
   const actor=s.focus
   updatePeople(s.people,actor,dt)
   let nearest=Infinity,watching=null,watchRange=36,inSight=false
   const checkDriving=!s.foot&&!s.alert&&!s.driveGrace&&!s.immunity
   for(const car of cars){
     const police=car.kind==='police'
     if(car.pursuing){
       if(s.foot&&distance(car,actor)<5)car.speed=0
       else navigate(car,actor,dt,!s.foot)
     }else follow(car,p,dt,cars,s.foot)
     const d=distance(actor,car)
     if(!s.foot&&d<9){
       const half=car.kind==='bus'?4.1:1.18
       const axis=clamp((p.x-car.x)*sin(car.yaw)-(p.z-car.z)*cos(car.yaw),-half,half)
       const dx=p.x-(car.x+axis*sin(car.yaw)),dz=p.z-(car.z-axis*cos(car.yaw))
       const gap=hypot(dx,dz)
       if(gap<2.18){
         const hit=abs(p.speed)>4
         if(hit&&impact(abs(p.speed),car.pursuing))hardCrash=true
         if(car.pursuing){
           car.x-=(2.18-gap)*dx/(gap||1);car.z-=(2.18-gap)*dz/(gap||1);constrain(car,1.15)
         }else{
           p.x+=(2.18-gap)*dx/(gap||1);p.z+=(2.18-gap)*dz/(gap||1);constrain(p,1.55)
           if(hit)p.speed*=-.19
         }
         car.speed=0
       }
     }
     if(!police)continue
     // Car offences get one responding patrol. Keep incidents on foot,
     // including phone runs, independent of the opening driving grace.
     if(!s.immunity&&!car.pursuing&&((s.foot&&s.alert&&d<30)||(s.loot&&d<22&&(s.foot||!s.alert)))){
       if(!s.alert)event('chase')
       s.alert=car.pursuing=true
     }
     if(car.pursuing){
       nearest=Math.min(nearest,d)
       if(!s.foot&&d<=35&&visibleAcrossStreet(car,p,d))inSight=true
     }else if(checkDriving&&d<watchRange&&visibleAcrossStreet(car,p,d)){
       watchRange=d;watching=car
     }
   }
   // Measure continuous exposure once per simulation step, regardless
   // of the number of patrols. Slowing down cancels the warning.
   s.warning=watching&&!s.alert&&speeding(p.speed)?s.warning+dt/1.25:0
   if(watching&&!s.alert&&(hardCrash||s.warning>=1-1e-9)){
     s.warning=0
     watching.pursuing=s.alert=inSight=true
     nearest=watchRange
     event('chase')
   }
   if(s.alert){
     s.siren=clamp(1-nearest/115,.08,1)
     const caught=s.foot?nearest<7:nearest<8&&abs(p.speed)<2.5
     // Fractions keep the HUD and progress continuous when changing modes.
     s.stop=clamp(s.stop+(caught?dt:-dt*1.5)/(s.foot?2.4:3.5),0,1)
     const clear=s.foot?nearest>60:!inSight
     s.escape=clear&&!s.incident?s.escape+dt/(s.foot?4:2):0
     if(s.stop>=1-1e-9)pullOver()
     else if(s.escape>=1-1e-9){
       if(!s.foot)s.driveGrace=12
       release();s.immunity=5;event('escape')
     }
   }
   updateRides(s,dt,event,route)
   if(!s.transfer)handoff(dt)
 }
 return {s,tick,select,reset,vehicle,reload,fire,snatch}
}
