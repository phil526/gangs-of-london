// One new job for each crew, and Bounty for any of them. The host runs the
// rules. A guest gets the same bodies and works out anything that only depends
// on the age of the call, such as a bass drop or a car pulling in.
// Heading 0 faces +z. Local offsets are right-hand x and forward z, in metres.
import {at,boxes} from './backup.js'
const {sin,cos,hypot,atan2,min,max,PI,abs,ceil,floor,random}=Math
export const GETAWAY=15,SOUND=16,RIDE=17,DARK=18,TOW=19,BOOM=20,CLEANER=21,SAFE=22,HACK=23,ARMED=24,BOUNTY=25
export const jobCalls={
 [GETAWAY]:{name:'THE GETAWAY',cue:'phone',delay:.96,length:9},
 [SOUND]:{name:'WALL OF SOUND',cue:'phone',delay:.96,length:14},
 [RIDE]:{name:'RIDE OUT',cue:'phone',delay:.96,length:10},
 [DARK]:{name:'LIGHTS OUT',cue:'phone',delay:.96,length:10},
 [TOW]:{name:'TOW JOB',cue:'phone',delay:.96,length:20},
 [BOOM]:{name:'BOOM CAR',cue:'phone',delay:.96,length:14},
 [CLEANER]:{name:'THE CLEANER',cue:'phone',delay:.96,length:20},
 [SAFE]:{name:'SAFE HOUSE',cue:'phone',delay:.96,length:15},
 [HACK]:{name:'HACKED',cue:'phone',delay:.96,length:12},
 [ARMED]:{name:'ARMED RESPONSE',cue:'radio',delay:.98,length:14},
 // The last second only carries the result to private guests.
 [BOUNTY]:{name:'BOUNTY',cue:'phone',delay:.96,length:21,shown:20}
}
export const isJob=kind=>kind>GETAWAY
export const longestCall=21.2
export const pulseGap=1.2,pulseReach=9,shakeSeconds=1.4,dropGap=2,dropReach=16,dropSeconds=.8
export const outlineReach=25,dimReach=19,hackDelay=3,healRate=20,safeReach=2.5,bountyPay=150,bountySeconds=20
export const arriveTime=1.15,marchSpeed=1.6,robReach=1.3
const riderSpeed=7.6,walkSpeed=2.9,cleanerGap=1.1,cleanerDamage=34,cleanerRange=22,grudge=4
// What can be shot. w runs across the front, l from front to back.
const shapes={
 amps:{w:2.4,l:.9,h:1.95,hp:300,mid:1,solid:1},
 rider:{w:.72,l:1.5,h:1.75,hp:90,mid:1.05},
 caravan:{w:5,l:2.1,h:2.35,hp:900,mid:1.1,solid:1,armour:.25,blast:12},
 sheets:{w:5,l:.34,h:1.95,hp:900,mid:1,solid:1,armour:.25,blast:12},
 boom:{w:1.8,l:4.1,h:1.42,hp:400,mid:.75,solid:1},
 trolley:{w:.95,l:.75,h:1.6,hp:400,mid:.9,solid:1},
 cleaner:{w:.62,l:.5,h:1.84,hp:220,mid:1.2},
 officer:{w:.86,l:.56,h:1.86,hp:250,mid:1.1},
 hatch:{w:2.2,l:.1,h:2.5,hp:1,mid:1.2},
 cart:{w:1.9,l:.95,h:2.05,hp:1,mid:1,solid:1}
}
const variants={[SOUND]:['amps'],[RIDE]:['rider'],[TOW]:['caravan','sheets'],[BOOM]:['boom','trolley'],[CLEANER]:['cleaner'],[SAFE]:['hatch','cart'],[ARMED]:['officer']}
const counts={[SOUND]:1,[RIDE]:3,[TOW]:1,[BOOM]:1,[CLEANER]:1,[SAFE]:1,[ARMED]:2}
const fixed=new Set([SOUND,TOW,BOOM,SAFE])
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const wrap=a=>atan2(sin(a),cos(a))
const near=(a,b,gap=1.6)=>abs((a.y||0)-(b.y||0))<gap

// Where a straight shot meets a turned box. One metre over the ground for each
// unit of distance, like every other shot in the game.
export function boxHit(b,source,height,dx,dy,dz,limit,spread=0){
 const c=cos(b.heading),s=sin(b.heading),x=source.x-b.x,z=source.z-b.z
 const grow=.04+max(0,flat(source,b))*spread
 const from=[x*c-z*s,height-(b.y||0)-b.h/2,x*s+z*c],way=[dx*c-dz*s,dy,dx*s+dz*c],half=[b.w/2+grow,b.h/2+grow*.5,b.l/2+grow]
 let enter=0,exit=limit
 for(let i=0;i<3;i++){
   if(abs(way[i])<1e-7){if(abs(from[i])>half[i])return null;continue}
   const p=(-half[i]-from[i])/way[i],q=(half[i]-from[i])/way[i]
   enter=max(enter,min(p,q));exit=min(exit,max(p,q))
   if(enter>exit)return null
 }
 return enter<limit?max(.01,enter):null
}
// Across the ground from a point to the nearest side of the box.
export function gapTo(b,p){
 const c=cos(b.heading),s=sin(b.heading),x=p.x-b.x,z=p.z-b.z
 return hypot(max(0,abs(x*c-z*s)-b.w/2),max(0,abs(x*s+z*c)-b.l/2))
}
// A shield stops whatever comes from in front of it, and nothing else.
export const shielded=(b,dx,dz)=>b.kind===ARMED&&dx*sin(b.heading)+dz*cos(b.heading)<-.25*hypot(dx,dz)
const inBody=(a,b,margin)=>gapTo(b,a)<margin

const whole=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
export function validJob(kind,data,caller,solo){
 if(!Array.isArray(data)||data.length!==2)return false
 const [bodies,notes]=data,names=variants[kind]
 if(!Array.isArray(bodies)||bodies.length!==(counts[kind]||0)||!Array.isArray(notes)||notes.length>10||!notes.every(n=>whole(n,-1,1023)))return false
 const ok=bodies.every(b=>{
   if(b===null)return kind===RIDE||kind===ARMED
   if(!Array.isArray(b)||b.length!==8||!b.every(n=>Number.isFinite(n)))return false
   const [x,y,z,heading,hp,upper,m,n]=b
   if(abs(x)>70||abs(y)>20||abs(z)>70||abs(heading)>PI+.001||hp<=0||upper<0||upper>12)return false
   if(fixed.has(kind))return whole(m,0,names.length-1)&&hp<=shapes[names[m]].hp&&abs(n)<=10
   return hp<=shapes[names[0]].hp&&whole(m,0,200)&&whole(n,-1,19)
 })
 const rival=seat=>whole(seat,0,9)&&seat!==caller&&(solo||seat<5!==caller<5)
 if(!ok)return false
 if(kind===CLEANER)return notes.length===1&&rival(notes[0])
 if(kind===BOUNTY)return notes.length===2&&rival(notes[0])&&whole(notes[1],-1,9)
 if(kind===SAFE)return notes.length===1&&notes[0]>=0
 return kind===RIDE?notes.every(n=>n>=0&&(n>>5)<10):!notes.length
}

// game supplies what support.js has, with rivals(team), puff(p) and payload.
export function crewJobs(game){
 const living=team=>game.rivals(team).filter(a=>!a.dead)
 const levelOf=a=>game.storeys()?(a.y||0):game.decks()?!!a.upper:false
 const spotOf=a=>({x:a.x,z:a.z,y:a.y||0,upper:levelOf(a)})
 function make(kind,index,variant,place,side){
   const s=shapes[variants[kind][variant]]
   return {dog:true,tough:true,kind,index,variant,team:side.caller.team,owner:side.caller,x:place.x,y:place.y,z:place.z,upper:place.upper,heading:wrap(place.heading),
     w:s.w,l:s.l,h:s.h,hp:s.hp,full:s.hp,mid:s.mid,armour:s.armour||1,blast:s.blast||1,solid:s.solid?hypot(s.w,s.l)/2+.2:0,
     base:{x:place.x,y:place.y,z:place.z,upper:place.upper},run:place.run||0,
     fort:false,chute:0,riding:false,human:false,air:0,duck:0,prone:0,slope:0,char:{height:s.h},dead:0,guard:0,stunUntil:0,
     speed:0,stride:0,heard:0,route:null,repath:0,lastHit:-9,shots:0,lastTarget:null,wasHit:false,fired:-9,reload:.6,seen:0}
 }

 // Finding room. Nothing is ever left where it closes a way through.
 function fits(p,h,w,l,slack=.34){
   const nx=ceil(w/.6)+1,nz=ceil(l/.6)+1,x=max(0,w/2-.2),z=max(0,l/2-.2)
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const q=at(p,h,-x+2*x*i/(nx-1),-z+2*z*j/(nz-1))
     if(!game.free(q.x,q.z,p.upper)||abs(game.floor({...q,y:p.y})-p.y)>slack)return false
   }
   return true
 }
 const wayRound=(p,h,w,l)=>[-1,1].some(s=>{
   const [a,b]=[-1,1].map(e=>({...at(p,h,s*(w/2+.6),e*(l/2+.8)),y:p.y}))
   return game.free(a.x,a.z,p.upper)&&game.free(b.x,b.z,p.upper)&&game.clear(a,b)
 })
 function setDown(a,w,l,turns,gaps){
   const base=spotOf(a),facing=game.heading(a)
   for(const turn of turns)for(const gap of gaps){
     const h=facing+turn,p={...at(base,h,0,gap+l/2),y:base.y}
     p.y=game.floor(p)
     if(abs(p.y-base.y)>.5||!fits(p,h,w,l)||!wayRound(p,h,w,l)||!game.clear(base,{...at(base,h,0,max(.3,gap-.3)),y:base.y}))continue
     return {...p,heading:h}
   }
   return null
 }
 // How far it could slide in from one side or the other, up to nine metres.
 function runUp(p,w,l,across){
   let best=0
   for(const s of [-1,1]){
     let run=0
     while(run<9){
       const q={...at(p,p.heading,across?s*(run+1):0,across?0:s*(run+1)),y:p.y}
       if(!fits(q,p.heading,w,l,.6))break
       run++
     }
     if(run>abs(best))best=s*run
   }
   return best
 }
 const ahead=[0,.35,-.35,.7,-.7,1.15,-1.15,1.7,-1.7,2.4,-2.4,PI]
 function placed(kind,a){
   if(kind===SOUND){
     const p=setDown(a,2.4,.9,ahead,[1.8,1.3,2.4,3])
     return p&&{...p,variant:0}
   }
   if(kind===TOW){
     const turns=[0,.3,-.3,.6,-.6],gaps=[1.9,1.4,2.6,3.4]
     if(!game.indoors()&&!game.storeys()){
       const p=setDown(a,5,2.1,turns,gaps),run=p&&runUp(p,5,2.1,true)
       if(p&&abs(run)>=3)return {...p,variant:0,run}
     }
     const p=setDown(a,5,.34,turns,gaps)
     return p&&{...p,variant:1}
   }
   if(kind===BOOM){
     if(!game.indoors()&&!game.storeys())for(const slew of [0,PI/2]){
       const p=setDown(a,slew?4.1:1.8,slew?1.8:4.1,ahead,[1.6,2.4,3.4])
       if(!p)continue
       p.heading+=slew
       const run=runUp(p,1.8,4.1,false)
       if(abs(run)>=3)return {...p,variant:0,run}
     }
     const p=setDown(a,.95,.75,ahead,[1.5,1.1,2.2])
     return p&&{...p,variant:1}
   }
   return safePlace(a)
 }
 // The nearest flat stretch of wall, wide and tall enough for a serving hatch.
 // Failing that, the crew's own cart is wheeled in.
 function safePlace(a){
   const base=spotOf(a),facing=game.heading(a);let best=null
   for(const h of [0,PI/2,PI,-PI/2])for(const slide of [0,-1.3,1.3,-2.6,2.6]){
     const from={...at(base,h,slide,0),y:base.y},dx=sin(h),dz=cos(h)
     if(slide&&(!game.free(from.x,from.z,base.upper)||!game.clear(base,from)))continue
     const reach=(x,y)=>game.wall({...at(from,h,x,0),y:base.y},dx,dz,0,base.y+y,true)
     const d=reach(0,1.3)
     if(d<1||d>9)continue
     if([-1.15,-.6,.6,1.15].some(x=>[.5,1.4,2.3].some(y=>abs(reach(x,y)-d)>.05)))continue
     const front={...at(from,h,0,d-1.1),y:base.y}
     if(!game.free(front.x,front.z,base.upper)||abs(game.floor(front)-base.y)>.3)continue
     const score=d+abs(slide)*.4+(abs(wrap(h-facing))>1?1.5:0)
     if(!best||score<best.score)best={score,...at(from,h,0,d-.04),y:game.floor(front),heading:wrap(h+PI)}
   }
   if(best)return {x:best.x,z:best.z,y:best.y,upper:base.upper,heading:best.heading,variant:0}
   const p=setDown(a,1.9,.95,ahead,[1.6,1.2,2.4])
   return p&&{...p,heading:p.heading+PI,variant:1}
 }

 // The rival doing the most damage. A tie goes to whoever is closer.
 const worst=(team,a)=>living(team).sort((p,q)=>q.stats.kills-p.stats.kills||flat(p,a)-flat(q,a))[0]||null
 const reasons={[SOUND]:'NO ROOM FOR THE AMPS\nFIND SOME SPACE',[TOW]:'NO ROOM TO BLOCK THE ROAD\nFIND SOME SPACE',[BOOM]:'NO ROOM TO PARK\nFIND SOME SPACE',[SAFE]:'NO ROOM FOR A SAFE HOUSE\nFIND SOME SPACE',
   [ARMED]:'NO ROOM FOR THE SHIELDS\nFIND SOME SPACE',[CLEANER]:'NOBODY TO HUNT',[BOUNTY]:'NOBODY TO MARK',[RIDE]:'NOBODY TO ROB'}
 function shieldPair(a){
   const base=spotOf(a),h=game.heading(a)
   const pair=[-.44,.44].map(x=>({...at(base,h,x,1),y:base.y}))
   return pair.every(p=>game.free(p.x,p.z,base.upper)&&abs(game.floor(p)-base.y)<.45&&game.clear(base,p))?pair.map(p=>({...p,y:game.floor(p),heading:h})):null
 }
 function refusal(a,kind){
   const ok=fixed.has(kind)?placed(kind,a):kind===ARMED?shieldPair(a):kind===CLEANER||kind===BOUNTY?worst(a.team,a):kind===RIDE?living(a.team).length:true
   return ok?null:reasons[kind]
 }
 // Returns null when it cannot go ahead after all. The charge is then kept.
 function begin(side){
   const {kind,caller:a}=side,job={kind,bodies:[],beat:0,heard:-1,wall:null,seen:new Map(),taken:new Map(),stocked:new Set(),fakes:null,target:null,won:null,settled:false}
   if(fixed.has(kind)){
     const p=placed(kind,a)
     if(!p)return null
     job.bodies=[make(kind,0,p.variant,p,side)]
   }else if(kind===ARMED){
     const pair=shieldPair(a)
     if(!pair)return null
     job.bodies=pair.map((p,i)=>make(kind,i,0,p,side))
   }else if(kind===RIDE)job.bodies=[-1,1,0].map((s,i)=>{const p=game.place(a,s*.9);return make(kind,i,0,{...p,heading:game.heading(a)},side)})
   if(kind===CLEANER||kind===BOUNTY){
     job.target=worst(a.team,a)
     if(!job.target)return null
     if(kind===CLEANER)job.bodies=[make(kind,0,0,{...doorway(a,job.target),heading:game.heading(a)},side)]
   }
   return job
 }
 // On foot from out of view, close enough to matter within twenty seconds.
 function doorway(a,target){
   const p={...game.place(a,.9)}
   for(let i=0;i<14&&flat(p,target)>30;i++){
     const step=game.path(p,target)
     if(!step||flat(step,p)<.4)break
     const r=flat(step,p),go=min(r,flat(p,target)-27),x=p.x+(step.x-p.x)/r*go,z=p.z+(step.z-p.z)/r*go,upper=go<r?p.upper:step.upper??p.upper
     if(!game.free(x,z,upper))break
     Object.assign(p,{x,z,upper});p.y=game.floor({x,z,upper,y:typeof upper==='number'?upper:p.y})
   }
   return p
 }

 // Shared by the host and every guest.
 function slide(b,age,length){
   const last=length-arriveTime
   return b.run?age<arriveTime?b.run*(1-age/arriveTime)**2:age>last?b.run*((age-last)/arriveTime)**2:0:0
 }
 function park(side,job,guest){
   const b=job.bodies[0],length=jobCalls[side.kind].length,off=b.hp>0?slide(b,side.age,length):0
   if(!b.solid||b.hp<=0)return
   const p=at(b.base,b.heading,side.kind===TOW?off:0,side.kind===TOW?0:off),still=abs(off)<.03
   b.speed=hypot(p.x-b.x,p.z-b.z);b.x=p.x;b.z=p.z;b.off=off
   if(still!==!!job.wall){
     if(job.wall){game.unblock(job.wall);job.wall=null}
     else job.wall=game.block(boxes(b.base,b.heading,b.w-.16,max(.1,b.l-.16),b.h,b.base.y,b.base.upper,b.l<.5?.25:.5))
   }else if(!still&&!guest)shove(b,side.kind===TOW)
 }
 // On the move a vehicle nudges people out of its way and never through a wall.
 function shove(b,across=false){
   const c=cos(b.heading),s=sin(b.heading)
   for(const a of game.actors())if(!a.dead&&near(a,b,1.5)&&inBody(a,b,.4)){
     const x=(a.x-b.x)*c-(a.z-b.z)*s,z=(a.x-b.x)*s+(a.z-b.z)*c
     if(across){const out=z>=0?.1:-.1;game.shift(a,s*out,c*out,0)}
     else{const out=x>=0?.1:-.1;game.shift(a,c*out,-s*out,0)}
   }
 }
 // Sound and bass travel from the front of the box, not from inside it.
 function carries(b,a){
   const r=max(.01,flat(b,a)),out=min(r,b.solid||.2),dx=(a.x-b.x)/r,dz=(a.z-b.z)/r
   if(r<=out+.35)return true
   const from={x:b.x+dx*out,z:b.z+dz*out,y:b.y,upper:b.upper},far=r-out,high=game.eyeHeight(a)-.2
   return game.wall(from,dx,dz,(high-b.y-1.5)/far,b.y+1.5,true)>far-.1
 }
 function pulse(side,job){
   const b=job.bodies[0],beat=floor((side.age+.5)/pulseGap)
   if(beat<=job.beat)return
   job.beat=beat;b.fired=side.age
   game.cue('amp',b,{level:.7,radius:15})
   for(const a of living(side.caller.team))if(!(a.guard>0)&&near(a,b,2.6)&&flat(a,b)<=pulseReach&&carries(b,a))a.shakeUntil=game.time()+shakeSeconds
 }
 function bass(side,job){
   const b=job.bodies[0],beat=floor((side.age-arriveTime+1.6)/dropGap),now=game.time()
   for(const [a,until] of job.seen)if(a.dead||until<=now)job.seen.delete(a)
   if(beat<=job.beat)return
   job.beat=beat;b.fired=side.age
   game.cue('bass',b,{level:.85,radius:18})
   for(const a of living(side.caller.team))if(flat(a,b)<=dropReach)job.seen.set(a,now+dropSeconds)
 }

 // Bodies that walk or ride.
 function turn(b,to,dt,rate){b.heading=wrap(b.heading+wrap(to-b.heading)*(1-Math.exp(-rate*dt)))}
 function travel(b,goal,speed,dt,rate=9){
   const now=game.time()
   if(!b.route||now>=b.repath||flat(b,b.route)<.45){b.route=game.path(b,goal);b.repath=now+.3}
   const r=max(.01,flat(b,b.route)),x=b.x,z=b.z,go=min(r,speed*dt)
   game.shift(b,(b.route.x-b.x)/r*go,(b.route.z-b.z)/r*go,dt)
   b.speed=hypot(b.x-x,b.z-z)/max(1e-4,dt)
   if(b.speed>.3)turn(b,atan2(b.x-x,b.z-z),dt,rate)
 }
 function ride(side,job,dt){
   const foes=living(side.caller.team).filter(a=>!(a.guard>0)&&!job.taken.has(a))
   for(const b of job.bodies){
     if(b.hp<=0)continue
     if(!b.mark||b.mark.dead||job.taken.has(b.mark)||side.age>=b.think){
       const others=job.bodies.filter(o=>o!==b&&o.hp>0).map(o=>o.mark)
       b.think=side.age+1
       b.mark=foes.reduce((best,a)=>{const cost=flat(a,b)+(near(a,b)?0:14)+(others.includes(a)?30:0);return !best||cost<best.cost?{a,cost}:best},null)?.a||null
     }
     const mark=b.mark||{x:side.caller.x,z:side.caller.z,y:side.caller.y,upper:side.caller.upper}
     if(b.mark||flat(b,mark)>3)travel(b,mark,riderSpeed,dt)
     else b.speed=0
     // Hold a bike's width apart, so three riders never pile into one.
     for(const o of job.bodies){
       const d=o===b||o.hp<=0?9:flat(b,o)
       if(d<1.4){const k=min(1.4-d,2.6*dt),x=d>.05?(b.x-o.x)/d:cos(b.heading),z=d>.05?(b.z-o.z)/d:-sin(b.heading);game.shift(b,x*k,z*k,dt)}
     }
     for(const a of foes)if(!job.taken.has(a)&&flat(a,b)<=robReach&&near(a,b,1.2)&&game.sight(b,a))rob(side,job,a)
   }
 }
 function rob(side,job,a){
   const slot=game.payload.rob(a)
   job.taken.set(a,slot);robbed(side,a,slot)
   if(slot>=0)game.payload.give(side.caller,slot)
 }
 // The shove spoils their aim, whether or not there was anything to take.
 function robbed(side,a,slot){
   a.shakeUntil=max(a.shakeUntil||0,game.time()+.9)
   game.cue('snatch',a===game.player()?null:a,{level:.6,radius:9})
   if(a===game.player())game.message(slot>=0?'ROBBED\n'+game.itemName(slot)+' TAKEN':'NOTHING TO TAKE',1.3)
   else if(side.caller===game.player())game.message(slot>=0?game.itemName(slot)+' TAKEN FROM '+game.nameOf(a):game.nameOf(a)+' HAD NOTHING',1.1)
 }
 function march(side,job,dt){
   for(const b of job.bodies){
     if(b.hp<=0)continue
     const x=b.x,z=b.z,go=marchSpeed*dt
     game.shift(b,sin(b.heading)*go,cos(b.heading)*go,dt)
     b.speed=hypot(b.x-x,b.z-z)/max(1e-4,dt)
   }
 }
 // Masked, patient and on foot. One shot at a time, only with a clear line.
 function hunt(side,job,dt){
   const b=job.bodies[0],now=game.time()
   if(job.target.dead)return false
   if(!living(b.team).includes(job.target)){
     const next=worst(b.team,b)
     if(!next)return false
     job.target=next
   }
   const angry=b.angry&&!b.angry.dead&&now<b.calm?b.angry:null,mark=angry||job.target
   const d=max(.01,flat(b,mark)),seen=d<=cleanerRange&&near(b,mark,4)&&game.sight(b,mark)
   b.reload-=dt
   b.seen=seen?b.seen+dt:0
   if(!seen||d>9)travel(b,mark,walkSpeed,dt,7)
   else b.speed=0
   if(!seen)return true
   turn(b,atan2(mark.x-b.x,mark.z-b.z),dt,12)
   if(b.reload>0||b.seen<.55||mark.guard>0)return true
   const from=barrel(b,mark),high=game.eyeHeight(mark)-.25,r=max(.01,flat(from,mark))
   if(game.wall(from,(mark.x-from.x)/r,(mark.z-from.z)/r,(high-from.y)/r,from.y,true)<r-.05)return true
   b.reload=cleanerGap
   const pace=b.was===mark?flat(b.wasAt,mark)/max(.05,now-b.wasWhen):0
   shoot(b,mark,random()<.86-.014*r-(pace>1.5?.13:0),side.age)
   return true
 }
 const barrel=(b,mark)=>{const r=max(.01,flat(b,mark));return {x:b.x+(mark.x-b.x)/r*.62,z:b.z+(mark.z-b.z)/r*.62,y:b.y+1.42,upper:b.upper}}
 function shoot(b,mark,hit,age){
   const from=barrel(b,mark),r=max(.01,flat(from,mark)),miss=hit?0:b.shots%2?.6:-.6
   const to={x:mark.x+(mark.z-from.z)/r*miss,y:game.eyeHeight(mark)-.25,z:mark.z-(mark.x-from.x)/r*miss}
   Object.assign(b,{shots:b.shots+1,lastTarget:mark,wasHit:hit,fired:age,was:mark,wasAt:{x:mark.x,z:mark.z},wasWhen:game.time()})
   game.shot({x:b.x,y:b.y,z:b.z,team:b.team,owner:b.owner,power:cleanerDamage,quiet:true},mark,from,to,hit)
 }
 function steps(b,dt){
   b.stride+=b.speed*dt
   if(b.stride-b.heard<.86)return
   b.heard=b.stride
   game.cue('step',b,{level:.55,radius:11})
 }

 // The hatch looks after its own side only, and only while they stand at it.
 function shelter(side,job,dt,guest){
   const b=job.bodies[0],p=safeSpot(b)
   if(side.age<.6)return
   for(const a of game.actors()){
     if(a.team!==b.team||a.dead||!atSafe(b,p,a))continue
     if(!guest)a.hp=min(100,a.hp+healRate*dt)
     if(guest||job.stocked.has(a))continue
     job.stocked.add(a);restocked(a)
   }
 }
 function restocked(a){
   game.payload.restock(a)
   if(a===game.player()){game.cue('pickup',null,{level:.4});game.message('AMMO AND GRENADES REFILLED',1.2)}
 }
 const safeSpot=b=>({...at(b,b.heading,0,b.variant?0:.7),y:b.y})
 function atSafe(b,p,a){
   const r=flat(p,a)
   if(r>safeReach||!near(a,p,1.4)||!b.variant&&(a.x-b.x)*sin(b.heading)+(a.z-b.z)*cos(b.heading)<0)return false
   return b.variant||r<.4||game.wall({...p,upper:b.upper},(a.x-p.x)/r,(a.z-p.z)/r,0,b.y+1.3,true)>r-.1
 }

 // Dots that walk about like people do. Each browser makes up its own, because
 // nothing depends on them agreeing.
 function decoys(side,job,dt){
   const crowd=game.actors().filter(a=>!a.dead)
   if(!crowd.length)return
   const somewhere=()=>spotOf(crowd[floor(random()*crowd.length)])
   if(!job.fakes){
     job.fakes=Array.from({length:6},()=>({...somewhere(),route:null,goal:null,pace:3.4+random()*1.6,rest:0}))
     // Spread them out first, so none starts on top of someone real.
     for(let i=0;i<14;i++)for(const f of job.fakes)wander(f,.35,somewhere)
   }
   for(const f of job.fakes)wander(f,dt,somewhere)
 }
 function wander(f,dt,somewhere){
   if((f.rest-=dt)>0)return
   if(!f.goal||flat(f,f.goal)<1.6){f.goal=somewhere();f.route=null;if(random()<.3)f.rest=random()}
   if(!f.route||flat(f,f.route)<.3)f.route=game.path(f,f.goal)
   const r=flat(f,f.route)
   if(r<.05){f.goal=null;return}
   const go=min(r,f.pace*dt)
   f.x+=(f.route.x-f.x)/r*go;f.z+=(f.route.z-f.z)/r*go
   if(go===r&&f.route.upper!==undefined){f.upper=f.route.upper;if(typeof f.upper==='number')f.y=f.upper}
 }

 function bounty(side,job,guest){
   const now=game.time()
   if(side.age>=job.beat*3&&!job.settled){
     job.beat++
     if(!job.target.dead)job.mark={a:job.target,x:job.target.x,z:job.target.z,until:now+1.5}
   }
   if(guest||job.settled)return
   if(job.target.dead){
     const by=job.target.fellTo
     settle(side,job,by&&by.team===side.caller.team?by:null)
   }else if(side.age>=bountySeconds)settle(side,job,job.target)
 }
 // Paid by the host's word, once. The money itself waits for the match payout.
 function settle(side,job,winner){
   job.settled=true;job.won=winner;job.until=side.age+1
   if(winner)game.reward(winner,winner===job.target)
 }

 // Returns false once there is nothing left to run.
 function step(side,dt,guest){
   const job=side.job,{kind}=side
   if(fixed.has(kind))park(side,job,guest)
   for(const [t,name,level] of moments[kind]||[])if(side.age>=t&&job.heard<t){
     job.heard=t
     if(side.age-t<.5)game.cue(name,job.bodies[0]||null,{level,radius:14})
   }
   if(kind===SOUND)pulse(side,job)
   else if(kind===BOOM)bass(side,job)
   else if(kind===SAFE)shelter(side,job,dt,guest)
   else if(kind===HACK)decoys(side,job,dt)
   else if(kind===BOUNTY)bounty(side,job,guest)
   if(guest){
     for(const b of job.bodies)if(b.hp>0&&!fixed.has(kind))glide(b,dt)
   }else if(kind===RIDE)ride(side,job,dt)
   else if(kind===ARMED)march(side,job,dt)
   else if(kind===CLEANER&&!hunt(side,job,dt))return false
   if(kind===CLEANER||kind===ARMED)for(const b of job.bodies)if(b.hp>0)steps(b,dt)
   if(guest)return true
   if(job.settled&&side.age>=job.until)return false
   return !job.bodies.length||job.bodies.some(b=>b.hp>0)
 }
 const moments={[SOUND]:[[.3,'clunk',.8]],[TOW]:[[0,'vanArrive',.7],[1.1,'clunk',.8]],[BOOM]:[[0,'vanArrive',.6]],[DARK]:[[0,'blackout',.5]],[SAFE]:[[0,'shutter',.7],[14.2,'shutter',.5]],[RIDE]:[[0,'whirr',.7]],[ARMED]:[[0,'shields',.75]]}
 function glide(b,dt){
   const k=1-Math.exp(-dt*22),x=b.x,z=b.z
   b.x+=(b.nx-b.x)*k;b.y+=(b.ny-b.y)*k;b.z+=(b.nz-b.z)*k
   turn(b,b.nh,dt,18)
   b.speed=hypot(b.x-x,b.z-z)/max(1e-4,dt)
 }
 function retire(job){
   if(job.wall)game.unblock(job.wall)
   job.wall=null
 }
 // value is damage before any armour. Returns whether this shot finished it.
 function hurt(b,value,by,age){
   b.hp=max(0,b.hp-value*b.armour);b.lastHit=age
   if(b.kind===CLEANER&&by&&by.team!==b.team&&by!==b.angry){b.angry=by;b.calm=game.time()+grudge}
   if(b.hp)return false
   wreck(b)
   return true
 }
 function wreck(b){
   b.dead=1
   const c=cos(b.heading),s=sin(b.heading),n=b.w>1?ceil(b.w/1.1):1
   for(let i=0;i<n;i++){const x=n>1?(i/(n-1)-.5)*b.w*.8:0;game.puff({x:b.x+x*c,y:b.y+.3,z:b.z-x*s})}
   game.cue(b.solid?'smash':b.kind===RIDE?'bikeCut':'yield',b,{level:.75,radius:14})
 }

 const round=n=>Math.round(n*1000)/1000
 function pack(side){
   const {kind,job}=side
   const bodies=job.bodies.map(b=>{
     if(b.hp<=0)return null
     const p=fixed.has(kind)?b.base:b
     return [p.x,p.y,p.z,b.heading,max(.001,b.hp),+p.upper,fixed.has(kind)?b.variant:min(200,b.shots),fixed.has(kind)?b.run:b.lastTarget?b.lastTarget.netId*2+ +b.wasHit:-1].map(round)
   })
   const notes=kind===CLEANER?[job.target.netId]:kind===BOUNTY?[job.target.netId,job.won?job.won.netId:-1]:kind===SAFE?[[...job.stocked].reduce((n,a)=>n|1<<a.netId,0)]:
     kind===RIDE?[...job.taken].slice(0,10).map(([a,slot])=>a.netId<<5|slot+1):[]
   return [bodies,notes]
 }
 function unpack(side,data,bySeat){
   const {kind}=side,[bodies,notes]=data
   if(!side.job){
     side.job={kind,bodies:[],beat:0,heard:-1,wall:null,seen:new Map(),taken:new Map(),stocked:new Set(),fakes:null,target:null,won:null,settled:false}
     side.job.late=side.age>1.5
   }
   const job=side.job
   bodies.forEach((row,i)=>{
     let b=job.bodies[i]
     if(!row){
       if(b?.hp>0){b.hp=0;wreck(b)}
       job.bodies[i]??={dog:true,tough:true,kind,hp:0,dead:1,team:side.caller.team}
       return
     }
     const [x,y,z,heading,hp,up,m,n]=row,upper=game.storeys()?up:!!up
     if(!b)b=job.bodies[i]=make(kind,i,fixed.has(kind)?m:0,{x,y,z,upper,heading,run:fixed.has(kind)?n:0},side)
     if(hp<b.hp)b.lastHit=side.age
     b.hp=hp
     if(fixed.has(kind))return
     Object.assign(b,{nx:x,ny:y,nz:z,nh:heading,upper})
     const mark=bySeat(n>>1)
     if(kind===CLEANER&&m>b.shots&&n>=0&&mark&&!job.late)shoot(b,mark,!!(n&1),side.age)
     b.shots=m
   })
   if(kind===CLEANER||kind===BOUNTY)job.target=bySeat(notes[0])
   if(kind===BOUNTY&&notes[1]>=0&&!job.settled){job.settled=true;job.won=bySeat(notes[1]);if(job.won)game.reward(job.won,job.won===job.target)}
   if(kind===SAFE)for(const a of game.actors())if(notes[0]&1<<a.netId&&!job.stocked.has(a)){job.stocked.add(a);if(!job.late&&a===game.player())restocked(a)}
   if(kind===RIDE)for(const n of notes){
     const a=bySeat(n>>5),slot=(n&31)-1
     if(!a||job.taken.has(a))continue
     job.taken.set(a,slot)
     if(job.late)continue
     if(slot>=0&&a===game.player())game.payload.rob(a,slot)
     if(slot>=0&&side.caller===game.player())game.payload.give(a===side.caller?a:side.caller,slot)
     robbed(side,a,slot)
   }
   job.late=false
 }
 // A guest hears that it ended early. Whatever was still standing breaks up.
 function broken(side){for(const b of side.job.bodies)if(b.hp>0&&b.solid&&b.kind!==SAFE){b.hp=0;wreck(b)}}
 return {refusal,begin,step,retire,hurt,pack,unpack,broken,shove,safeSpot}
}
