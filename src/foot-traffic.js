import {streetRandom} from './street-props.js'

// Paths are rounded rectangles. The long promenades each enclose two
// blocks of water, so neither closed street becomes a crossing.
const {abs,max,min,PI,sin,cos}=Math
const lane=.41
const approach=(a,b,step)=>a+max(-step,min(step,b-a))
const walkingPace=phase=>1.365+.315*sin(phase)

function pavement(x,z,halfWidth,halfDepth,start,outer,river){
 const radius=river?.65:2
 const horizontal=halfWidth-radius,vertical=halfDepth-radius
 const arc=radius*PI/2,first=horizontal*2+arc,half=first+vertical*2+arc
 const length=half*2
 // Linked lists in six-metre spans keep the neighbour search local even
 // on the continuous four-kilometre outer footway.
 const spans=new Int32Array(Math.floor(length/6))
 return {x,z,horizontal,vertical,radius,first,half,length,outer,river,
   gallery:x===50&&z===150,start,end:0,time:0,spans}
}
function place(p){
 const {x,z,horizontal,vertical,radius,first,half,outer,river}=p.loop
 const sign=p.u<half?1:-1,u=sign===1?p.u:p.u-half,side=u>=first
 const straight=side?vertical:horizontal
 let along=u-(side?first:0)-straight
 const r=radius-(river?.32:lane)*p.lane
 let across=(side?horizontal:vertical)+r
 const turn=max(0,along-straight)/radius
 if(turn>0){
   along=straight+r*sin(turn)
   across-=r*(1-cos(turn))
 }else if(outer&&side&&sign===1&&x+across>600&&abs(z+along-450)<44){
   // Ease the outer path away from the bridge railing before the span.
   across-=.27*min(1,(44-abs(z+along-450))*.25)
 }else if(!river||!side){
   // Bow towards the kerb between shelters and trees. This leaves a
   // pocket for shoppers against the windows in the middle of the block.
   const d=outer||river?50-abs(along-Math.round(along/100)*100):abs(along)
   const t=max(0,min(1,(8.45-d)/5))
   across+=(outer?-1:1)*t*t*(3-2*t)*(river?.91:.91+.06*sin(p.id+along*.46))
   if(p.browse)across-=p.browse*.69
 }
 p.heading=(side?PI:PI/2)+(sign<0?PI:0)+turn
 p.x=x+sign*(side?across:along)
 p.z=z+sign*(side?along:-across)
 p.canopy=!p.browse&&p.lane>.95&&!(abs(p.x-400)<=14&&abs(p.z-350)<=39)
}

export function makePeople(roads){
 const random=streetRandom(814),people=[]
 function block(x,z,halfWidth,halfDepth,outer=false,river=false){
   const loop=pavement(x,z,halfWidth,halfDepth,people.length,outer,river)
   const central=abs(x)<200&&abs(z)<200
   const opening=z===50&&(x===-50||x===50)
   const shop=opening?(x<0?1:3):outer||river||loop.gallery||random()<.38?-1:Math.floor(random()*4)
   function add(u,dir,phase,browse=0){
     const pace=walkingPace(phase)
     const p={id:people.length,loop,u,dir,lane:browse?1:dir,browse,
       x:0,y:.15,z:0,yaw:0,height:1.62+.3*random(),phase,pace,run:3.6+1.48*random(),speed:browse?0:pace,
       stride:0,flee:0,down:-1,wait:0,canopy:false}
     place(p)
     p.yaw=p.heading+(dir<0?PI:0)+dir*browse*.42
     people.push(p)
   }
   for(let side=0;side<4;side++){
     if(loop.gallery&&side===3)continue
     const straight=side%2?loop.vertical:loop.horizontal
     const centre=(side>1?loop.half:0)+(side%2?loop.first:0)+straight
     const start=opening&&side===shop
     const extra=random()<.5?1:-1
     for(const dir of [-1,1]){
       // Stagger the two streams on the player's first street. Elsewhere
       // friends occasionally walk together at a shared, changing pace.
       const positions=start?(dir>0?[-27,-11,-4,5,24]:[-19,-7,1,8,17]):null
       const count=outer?Math.round(3.75*(roads.length-1)):river?(side%2?3:7):central?5:dir===extra?3:2
       const n=start?positions.length:count-(side===shop?1:0)
       const paired=!start&&!outer&&n>=3&&random()<.36
       for(let k=0;k<n;k++){
         const along=start?positions[k]+random()-.5:straight*((k+.11+.78*random())*2/n-1)
         if(paired&&k===1){
           const prev=people.at(-1)
           add(prev.u+1.45+random()*.5,dir,prev.phase)
         }else add(centre+along,dir,random()*2*PI)
       }
       if(side===shop)add(centre-dir*.76,dir,random()*PI*2,1)
     }
   }
   loop.end=people.length
 }
 const first=roads[0],last=roads.at(-1)
 for(let i=1;i<roads.length;i++)for(let j=1;j<roads.length;j++){
   const x=(roads[i-1]+roads[i])/2,z=(roads[j-1]+roads[j])/2
   if(last>=600&&z===450&&x>200)continue
   block(x,z,36.54,36.54)
 }
 if(last>=600)for(const x of [300,500])block(x,450,86.63,36.63,false,true)
 const middle=(first+last)/2,size=(last-first)/2+13.46
 block(middle,middle,size,size,true)
 return people
}

// Allow walkers to merge after a change of direction. Keep the order of
// the array stable so each checks only neighbours sharing the same block.
function walk(people,p,focus,dt){
 const {first,half,length,gallery,spans}=p.loop
 // Steps and columns take up the full width by the gallery entrance.
 if(gallery&&p.u>half+first+6&&p.u<length-6)p.dir=p.u<length-first*.5?-1:1
 if(p.browse===1&&!p.flee)return
 // People notice danger at slightly different times. Plant, turn into the
 // escape lane, then accelerate instead of sliding sideways during a U-turn.
 if(p.flee&&p.alarmAge<.065+(p.id*13%17)*.009){
   p.pace=p.speed=0
   return
 }
 const turn=p.heading+(p.dir<0?PI:0)-p.yaw
 const pivot=Math.atan2(sin(turn),cos(turn))
 if(abs(pivot)>1.39&&(p.speed===0||abs(pivot)>2.1)){
   p.yaw+=Math.sign(pivot)*dt*(p.flee?12:7)
   p.pace=p.speed=0
   return
 }
 p.pace=approach(p.pace,p.flee?p.run:walkingPace(p.phase+p.loop.time*.2),8*dt)
 let target=p.dir,pace=p.pace
 let obstacle=3.2,oncoming=6,nearest=null,d2=1
 const dx=focus.x-p.x,dz=focus.z-p.z
 if(dx*dx+dz*dz<obstacle*obstacle){
   const a=p.heading,offset=dx*cos(a)+dz*sin(a)+lane*p.lane
   if(abs(offset)<1.1){
     target=-Math.sign(offset)||p.dir
     obstacle=Math.sqrt(dx*dx+dz*dz)
     if(obstacle<1){nearest=focus;d2=obstacle*obstacle}
   }
 }
 for(let bin=p.span-1;bin<=p.span+1;bin++){
   const j=bin<0?spans.length-1:bin===spans.length?0:bin
   for(let i=spans[j];i>=0;i=people[i].next){
     const q=people[i]
     if(q===p||q.browse===1&&q.down<0)continue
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
 }
 // Wait for oncoming pedestrians before moving out to pass an obstacle.
 if(target!==p.dir&&oncoming<5&&obstacle>1.25&&p.dir*p.lane>0){
   target=p.dir
   pace=min(pace,(obstacle-1.25)*1.4)
 }
 const x=p.x,z=p.z,u=p.u,oldLane=p.lane,browse=p.browse
 p.browse=max(0,browse-2*dt)
 p.lane=approach(p.lane,target,dt*(p.flee||obstacle<1.6?5:2.9))
 const progress=target===p.dir?p.lane*p.dir:abs(p.lane)
 const step=pace*dt*max(0,min(1,.35+progress))
 p.u=(p.u+p.dir*step+length)%length
 place(p)
 // A blocked merge or an impassable pair of obstacles calls for a U-turn.
 if(nearest&&(p.x-nearest.x)**2+(p.z-nearest.z)**2<min(d2,.58**2)){
   p.u=u;p.lane=oldLane;p.browse=browse;place(p)
   p.speed=0
   p.wait+=dt
   if(p.wait>.6){p.dir=-p.dir;p.wait=0}
   return
 }
 p.wait=0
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
   const d=max(abs(focus.x-loop.x)-loop.horizontal,abs(focus.z-loop.z)-loop.vertical)
   const nearby=abs(d)<150
   if(nearby)loop.time+=dt
   if(nearby||loop.scattering){
     const {spans}=loop
     spans.fill(-1)
     for(let j=loop.end-1;j>=i;j--){
       const p=people[j]
       p.span=Math.floor(p.u*spans.length/loop.length)
       p.next=spans[p.span]
       spans[p.span]=j
     }
     loop.scattering=false
   }
   for(;i<loop.end;i++){
     const p=people[i]
     if(p.snatched)p.snatched=max(0,p.snatched-dt)
     if(p.down>=0){
       p.down+=dt
       const dx=p.x-focus.x,dz=p.z-focus.z,d2=dx*dx+dz*dz
       if(p.down>14&&(d2>145**2||d2>36**2&&dx*sin(focus.yaw)-dz*cos(focus.yaw)<-22))p.down=-1
       continue
     }
     if(!nearby&&!p.flee)continue
     p.flee=max(0,p.flee-dt)
     if(p.flee){loop.scattering=true;p.alarmAge+=dt}
     walk(people,p,focus,dt)
   }
 }
}

export function scatter(people,point,hit){
 if(hit&&hit.down<0){
   const dx=hit.x-point.x,dz=hit.z-point.z
   hit.fallSpeed=hit.speed
   hit.fallDirection=hit.speed>2.8||dx*sin(hit.yaw)-dz*cos(hit.yaw)>0?-1:1
   hit.fallSide=Math.sign(dx*cos(hit.yaw)+dz*sin(hit.yaw))||1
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
   if(!p.flee){
     p.alarmAge=0
     p.lookSide=Math.sign(dx*cos(p.yaw)+dz*sin(p.yaw))||1
   }
   const a=p.heading,away=dx*sin(a)-dz*cos(a)
   if(abs(away)>.5)p.dir=Math.sign(away)
   p.loop.scattering=true
   p.flee=3.5+(p.id*37%19)*.13
 }
}
