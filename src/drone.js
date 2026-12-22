// Tech Bros' drone. It carries one grenade from the caller's own bag, flies to a
// reachable rival, lets go above them and leaves. The host flies it.
const {sin,cos,hypot,atan2,min,max,abs,exp}=Math
export const droneSeconds=16
const cruise=7.4,ceilingGap=3.05,dropBy=11.5,leave=1.7
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const phases=['rise','hunt','away']

// game supplies floor, path, decks, time and drop(item,point,owner).
export function drones(game){
 const level=(d,a)=>game.storeys()?abs((a.y||0)-(d.upper||0))<1.6:!game.decks()||!!a.upper===d.upper
 function choose(d,foes){
   const cost=a=>flat(d,a)+(level(d,a)?0:40)-(a===d.target?3:0)
   return foes.filter(a=>a.guard<=0||a===d.target).reduce((best,a)=>!best||cost(a)<cost(best)?a:best,null)
 }
 const make=(owner,item,p)=>({owner,item,team:owner.team,x:p.x,y:p.y,z:p.z,upper:typeof p.upper==='number'?p.upper:!!p.upper,heading:p.heading||0,phase:'rise',age:0,since:0,
   vx:0,vz:0,speed:0,target:null,think:0,route:null,plan:0,dropped:false,lean:0})
 // Is there anyone it could reach? Asked before the call takes anything.
 function reachable(owner,foes){
   const d={...make(owner,0,{...owner,y:owner.y||0}),upper:game.storeys()?owner.y||0:!!owner.upper},a=choose(d,foes)
   if(!a)return false
   const step=game.path(d,a)
   return !!step&&(step===a||flat(step,d)>.3||flat(d,a)<1.5)
 }
 function release(d){
   d.dropped=true;d.phase='away';d.since=d.age
   game.drop(d.item,{x:d.x,y:d.y-.24,z:d.z},d.owner)
 }
 function step(d,foes,dt){
   d.age+=dt
   const height=game.floor(d)+ceilingGap
   if(d.phase==='away'){
     const gone=d.age-d.since,x=sin(d.heading),z=cos(d.heading)
     d.speed+=(11-d.speed)*min(1,dt*2.4);d.x+=x*d.speed*dt;d.z+=z*d.speed*dt;d.y+=(1.2+5*gone)*dt
     return gone<leave
   }
   d.y+=(height-d.y)*(1-exp(-dt*2.7))
   if(d.phase==='rise'){
     if(d.age<.75)return true
     d.phase='hunt'
   }
   if(!d.target||d.target.dead||d.age>=d.think){d.target=choose(d,foes);d.think=d.age+.6;d.plan=0}
   const a=d.target
   let gx=0,gz=0
   if(a){
     const r=flat(d,a)
     if(r<.95&&level(d,a)&&d.y-(a.y||0)>1.9&&game.above(d,a)||d.age>=dropBy&&r<6){release(d);return true}
     if(d.age>=d.plan){d.route=game.path({x:d.x,z:d.z,upper:d.upper},a)||a;d.plan=d.age+.24}
     const to=d.route&&flat(d,d.route)>.35?d.route:a,m=max(.01,flat(d,to)),pace=min(cruise,max(1.6,r*3.4))
     gx=(to.x-d.x)/m*pace;gz=(to.z-d.z)/m*pace
   }
   if(d.age>=dropBy+2.2){release(d);return true}
   const k=1-exp(-dt*5.5)
   d.vx+=(gx-d.vx)*k;d.vz+=(gz-d.vz)*k
   d.x+=d.vx*dt;d.z+=d.vz*dt;d.speed=hypot(d.vx,d.vz)
   if(game.storeys()&&d.route)d.upper=d.route.y??d.route.upper??d.upper
   else if(game.decks()&&d.route)d.upper=!!d.route.upper
   if(d.speed>.4)face(d,atan2(d.vx,d.vz),dt)
   return true
 }
 function face(d,to,dt){
   const gap=atan2(sin(to-d.heading),cos(to-d.heading))
   d.heading+=gap*(1-exp(-dt*7));d.lean=max(-.3,min(.3,gap*.5))
 }
 // Guests follow the host's packets.
 function glide(d,dt){
   const k=1-exp(-dt*18),x=d.x,z=d.z
   d.age+=dt
   d.x+=(d.nx-d.x)*k;d.y+=(d.ny-d.y)*k;d.z+=(d.nz-d.z)*k
   d.speed+=((dt?hypot(d.x-x,d.z-z)/dt:0)-d.speed)*min(1,dt*10)
   face(d,d.nh,dt)
 }
 const round=n=>Math.round(n*1000)/1000
 const pack=d=>[d.x,d.y,d.z,d.heading,phases.indexOf(d.phase),+d.dropped,+d.upper].map(round)
 function unpack(d,row,owner,item){
   const [x,y,z,heading,phase,dropped,upper]=row
   const at=game.storeys()?upper:!!upper
   d??=make(owner,item,{x,y,z,heading,upper:at})
   Object.assign(d,{nx:x,ny:y,nz:z,nh:heading,phase:phases[phase],upper:at})
   if(dropped&&!d.dropped){d.dropped=true;game.drop(item,{x,y:y-.24,z},owner)}
   return d
 }
 return {make,reachable,step,glide,pack,unpack}
}
export function validDrone(row){
 return Array.isArray(row)&&row.length===7&&row.every(n=>Number.isFinite(n))&&abs(row[0])<=90&&abs(row[1])<=40&&abs(row[2])<=90&&abs(row[3])<1e4&&
   [0,1,2].includes(row[4])&&[0,1].includes(row[5])&&row[6]>=0&&row[6]<=12
}
