import {streetRandom} from './street-props.js'

// Follow the pavements around each block, and the continuous outer footway
// around the city. Progress is measured along the centre of a two-way path.
const {abs,max,min,PI,sin,cos}=Math
const radius=2,lane=.41
const approach=(a,b,step)=>a+max(-step,min(step,b-a))
// Stagger faster and slower stretches without permanently bunching the
// whole street behind its slowest walker.
const walkingPace=phase=>1.365+.315*sin(phase)

function heading(p){
 const {quarter,straight}=p.loop,side=Math.floor(p.u/quarter)
 return (side+1)*PI/2+max(0,p.u-side*quarter-2*straight)/radius
}
function place(p){
 const {x,z,straight,quarter,outer}=p.loop,side=Math.floor(p.u/quarter)
 let along=p.u-side*quarter-straight
 const r=radius-lane*p.lane
 let across=straight+r
 if(along>straight){
   const a=(along-straight)/radius
   along=straight+r*sin(a)
   across=straight+r*cos(a)
 }else{
   // Bow towards the kerb where there is room between shelters and trees.
   // At the narrowest points keep both lanes between 13.05 and 13.87 m.
   const d=outer?50-abs(along-Math.round(along/100)*100):abs(along)
   const t=max(0,min(1,(8.45-d)/5))
   across+=(outer?-1:1)*t*t*(3-2*t)*(.91+.06*sin(p.id+along*.46))
 }
 const sign=side<2?1:-1
 p.x=x+sign*(side%2?across:along)
 p.z=z+sign*(side%2?along:-across)
}

export function makePeople(roads){
 const random=streetRandom(814)
 const people=[]
 function block(x,z,half,n,outer=false){
   const straight=half-radius,quarter=straight*2+radius*PI/2
   const gallery=x===50&&z===150
   const loop={x,z,straight,quarter,outer,gallery,start:people.length,end:0,time:0}
   for(let side=0;side<4;side++)for(const dir of [-1,1]){
     if(gallery&&side===3)continue
     // Stagger the two streams on the player's first street.
     const start=z===50&&(x===-50&&side===1||x===50&&side===3)
     const positions=start?(dir>0?[-27,-11,-4,5,24]:[-19,-7,1,8,17]):null
     for(let k=0;k<(start?positions.length:n);k++){
       const along=start?positions[k]+random()-.5:straight*((k+.1+.8*random())*2/n-1)
       const phase=random()*2*PI,pace=walkingPace(phase),run=3.6+1.48*random()
       const p={id:people.length,loop,u:side*quarter+straight+along,dir,lane:dir,
         x:0,y:.15,z:0,yaw:0,height:1.62+.3*random(),phase,pace,run,speed:pace,
         stride:0,flee:0,down:-1,wait:0,canopy:dir>0}
       place(p)
       p.yaw=heading(p)+(dir<0?PI:0)
       people.push(p)
     }
   }
   loop.end=people.length
 }
 for(let i=1;i<roads.length;i++)for(let j=1;j<roads.length;j++){
   const x=(roads[i-1]+roads[i])/2,z=(roads[j-1]+roads[j])/2
   block(x,z,50-13.46,abs(x)<200&&abs(z)<200?4:2)
 }
 const first=roads[0],last=roads[roads.length-1]
 block((first+last)/2,(first+last)/2,(last-first)/2+13.46,3*(roads.length-1),true)
 return people
}

// Allow walkers to merge after a change of direction. Keep the order of
// the array stable so each checks only neighbours sharing the same block.
function walk(people,p,focus,dt){
 const {start,end,quarter,gallery}=p.loop,length=quarter*4
 // Steps and columns take up the full width by the gallery entrance.
 if(gallery&&p.u>3*quarter+6&&p.u<length-6)p.dir=p.u<3.5*quarter?-1:1
 p.pace=approach(p.pace,p.flee?p.run:walkingPace(p.phase+p.loop.time*.2),8*dt)
 let target=p.dir,pace=p.pace
 let obstacle=3.2,oncoming=6,nearest=null,d2=1
 const dx=focus.x-p.x,dz=focus.z-p.z
 if(dx*dx+dz*dz<obstacle*obstacle){
   const a=heading(p),offset=dx*cos(a)+dz*sin(a)+lane*p.lane
   if(abs(offset)<1.1){
     target=-Math.sign(offset)||p.dir
     obstacle=Math.sqrt(dx*dx+dz*dz)
     if(obstacle<1){nearest=focus;d2=obstacle*obstacle}
   }
 }
 for(let i=start;i<end;i++){
   const q=people[i]
   if(q===p)continue
   let gap=(q.u-p.u)*p.dir
   if(gap<-length/2)gap+=length
   if(gap>length/2)gap-=length
   if(gap>5||gap< -1.5)continue
   if(gap<1.5){
     const d=(q.x-p.x)**2+(q.z-p.z)**2
     if(d<d2){nearest=q;d2=d}
   }
   if(q.down>=0){
     if(abs(gap)<obstacle){
       target=q.lane>0?-1:1
       obstacle=abs(gap)
     }
   }else if(gap>0){
     if(q.dir===p.dir)pace=min(pace,max(0,(gap-1)*1.4))
     else oncoming=min(oncoming,gap)
   }
 }
 // Wait for oncoming pedestrians before moving out to pass an obstacle.
 if(target!==p.dir&&oncoming<5&&obstacle>1.25&&p.dir*p.lane>0){
   target=p.dir
   pace=min(pace,(obstacle-1.25)*1.4)
 }
 const x=p.x,z=p.z,u=p.u,oldLane=p.lane
 p.lane=approach(p.lane,target,dt*(p.flee||obstacle<1.6?5:2.9))
 const progress=target===p.dir?p.lane*p.dir:abs(p.lane)
 const step=pace*dt*max(0,min(1,.35+progress))
 p.u=(p.u+p.dir*step+length)%length
 place(p)
 // A blocked merge or an impassable pair of obstacles calls for a U-turn.
 if(nearest&&(p.x-nearest.x)**2+(p.z-nearest.z)**2<min(d2,.58**2)){
   p.x=x;p.z=z;p.u=u;p.lane=oldLane
   p.speed=0
   p.wait+=dt
   if(p.wait>.6){p.dir=-p.dir;p.wait=0}
   return
 }
 p.wait=0
 p.canopy=p.lane>.95
 const distance=Math.sqrt((p.x-x)**2+(p.z-z)**2)
 p.speed=distance/dt
 p.stride+=distance
 if(distance>.00001){
   const delta=Math.atan2(p.x-x,z-p.z)-p.yaw
   p.yaw=approach(p.yaw,p.yaw+Math.atan2(sin(delta),cos(delta)),dt*(p.flee?11:6))
 }
}

export function updatePeople(people,focus,dt){
 // Sleep entire loops together so no queues build up at the draw distance.
 for(let i=0;i<people.length;){
   const loop=people[i].loop
   const d=max(abs(focus.x-loop.x),abs(focus.z-loop.z))
   const nearby=abs(d-loop.straight)<150
   if(nearby)loop.time+=dt
   for(;i<loop.end;i++){
     const p=people[i]
     if(p.down>=0){
       p.down+=dt
       const dx=p.x-focus.x,dz=p.z-focus.z,d2=dx*dx+dz*dz
       if(p.down>14&&(d2>145**2||d2>36**2&&dx*sin(focus.yaw)-dz*cos(focus.yaw)<-22))p.down=-1
       continue
     }
     if(!nearby&&!p.flee)continue
     p.flee=max(0,p.flee-dt)
     walk(people,p,focus,dt)
   }
 }
}

export function scatter(people,point,hit){
 if(hit&&hit.down<0){
   hit.down=0
   hit.flee=hit.speed=0
   hit.canopy=false
 }
 for(const p of people){
   if(p.down>=0)continue
   let dx=p.x-point.x,dz=p.z-point.z
   const d2=dx*dx+dz*dz
   const nearHit=hit?(p.x-hit.x)**2+(p.z-hit.z)**2:Infinity
   if(d2>22**2&&nearHit>15**2)continue
   if(nearHit<d2){dx=p.x-hit.x;dz=p.z-hit.z}
   const a=heading(p),away=dx*sin(a)-dz*cos(a)
   if(abs(away)>.5)p.dir=Math.sign(away)
   p.flee=3.5+(p.id*37%19)*.13
 }
}
