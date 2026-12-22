// E Block's Two Up: one motorcycle with a driver and a passenger. The host
// rides it. Guests get its position and draw the same shots from its muzzle.
// Heading 0 faces +z, like the dogs. Local offsets are right-hand x and
// forward z, in metres.
const {sin,cos,hypot,atan2,min,max,PI,exp,ceil,abs}=Math
export const bikeHealth=450,rideSeconds=10,topSpeed=11,shotGap=.113,shotDamage=21,burstSize=7
export const sightRange=27,readoutRange=28
// The Getaway uses the same ride with another shape. Offsets are the points that
// must be clear of walls. near is how close it comes to people.
export const forms={
 bike:{health:bikeHealth,top:topSpeed,power:shotDamage,burst:burstSize,crew:6,range:24.5,ends:[-.95,-.48,0,.48,.95],wide:[0],room:1.9},
 moped:{health:350,top:9.5,power:18,burst:4,crew:2,range:24,ends:[-.95,-.48,0,.48,.95],wide:[0],room:1.9},
 car:{health:600,top:9,power:18,burst:4,crew:2,range:24,ends:[-1.85,-.95,0,.95,1.85],wide:[-.5,.5],room:2.8,car:true,w:1.82,l:4.35,h:1.46}
}
const wheels=.737,turnRate=157*PI/180,aimRate=417*PI/180,aimLimit=144*PI/180
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const wrap=a=>atan2(sin(a),cos(a))
const toward=(from,to,step)=>from+max(-step,min(step,to-from))
const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const at=(p,h,x,z)=>({x:p.x+x*cos(h)+z*sin(h),z:p.z-x*sin(h)+z*cos(h),upper:p.upper})

// Shared by the drawing, the shots and the line of sight check.
export const shoulder=aim=>max(-1,min(1,aim*2))*.24
export function muzzle(b){
 if(b.form?.car){
   // Out of whichever window faces the target.
   const base=sill(b),h=b.heading+b.aim
   return {x:base.x+sin(h)*.72,z:base.z+cos(h)*.72,y:b.y+1.2+.72*Math.tan(b.lift||0),upper:b.upper}
 }
 const x=shoulder(b.aim),base=at(b,b.heading,x,-.4),h=b.heading+b.aim
 return {x:base.x+sin(h)*.86,z:base.z+cos(h)*.86,y:b.y+1.42+.86*Math.tan(b.lift||0),upper:b.upper}
}
export const sill=b=>at(b,b.heading,(b.aim<0?-1:1)*.98,-.12)
// Wheels, frame, tank and both riders. One shot can only count once, since
// the nearest piece along its line decides. Empty air between them stays empty.
const pieces=[[-.74,.32,.31],[.74,.32,.31],[-.3,.53,.32],[.19,.53,.33],[.34,.8,.27],[-.45,.88,.28],[-.07,.95,.27],
 [.09,1.21,.26],[.16,1.52,.19],[-.5,1.17,.27],[-.49,1.42,.23],[-.46,1.67,.19]]
// The ray moves one metre across the ground for each unit of distance.
export function bikeHit(b,source,height,dx,dy,dz,limit,spread=0){
 let best=limit
 const long=1+dy*dy
 for(const [z,h,r] of pieces){
   const p=at(b,b.heading,0,z),x=p.x-source.x,y=b.y+h-height,w=p.z-source.z
   const mid=(x*dx+y*dy+w*dz)/long
   if(mid<=0)continue
   const reach=(r+.03+mid*spread)**2-(x*x+y*y+w*w-mid*mid*long)
   if(reach<=0)continue
   const d=max(.01,mid-Math.sqrt(reach/long))
   if(d<best)best=d
 }
 return best<limit?best:null
}

// game supplies free, floor, path, clear, wall, sight, smoke, eyeHeight,
// carrier, time, cue and shot(bike,target,from,to,hit).
export function bikes(game){
 const living=(team,own)=>game.actors().filter(a=>!a.dead&&(a.team===team)===own)
 function fits(p,h,form){
   for(const z of form.ends)for(const x of form.wide){
     const q=at(p,h,x,z)
     if(!game.free(q.x,q.z,p.upper))return false
   }
   const back=game.floor(at(p,h,0,-wheels)),front=game.floor(at(p,h,0,wheels))
   return abs(front-back)<.62
 }
 const nearest=(p,list)=>list.reduce((best,a)=>!best||flat(a,p)<flat(best,p)?a:best,null)
 // A clear lane near the caller. A distant call comes in along the route, out
 // of close range. Returns null when no space is safe, and the call is kept.
 function enter(caller,form=forms.bike){
   const foes=living(caller.team,false),people=game.actors().filter(a=>!a.dead)
   let upper=game.storeys()?caller.y||0:!!caller.upper&&game.decks()
   const same=a=>!game.decks()||!!a.upper===upper
   // At Westfield, come in on the level that has more of the rivals.
   if(game.decks()&&foes.filter(same).length*2<foes.length)upper=!upper
   const start={x:caller.x,z:upper?max(-36,min(36,caller.z)):caller.z,upper},level=foes.filter(same)
   const foe=nearest(start,level),target=foe||{x:0,z:caller.team?38:-38,upper}
   let origin=start
   for(let i=0;i<9&&foe&&flat(origin,target)>37;i++){
     const step=game.path(origin,target)
     if(!step||flat(step,origin)<.4)break
     const r=flat(step,origin),go=min(r,flat(origin,target)-32)
     origin={x:origin.x+(step.x-origin.x)/r*go,z:origin.z+(step.z-origin.z)/r*go,upper}
   }
   let best=null
   // Look for a lane in the open first, then round the nearest corner.
   search:for(const open of [true,false])for(const r of [2.4,3.4,4.6,6,8,10.5]){if(best&&!open)break search;for(let k=0;k<16;k++){
     const a=k*PI/8,p={x:origin.x+sin(a)*r,z:origin.z+cos(a)*r,upper}
     if(!game.free(p.x,p.z,upper)||open&&!game.clear(origin,p))continue
     if(people.some(b=>flat(b,p)<form.room)||foes.some(b=>flat(b,p)<5.9))continue
     const way=game.path(p,target)||target,facing=bearing(p,flat(way,p)>.4?way:target)
     for(const turn of [0,-.47,.47,-.96,.96,-1.5,1.5]){
       const h=wrap(facing+turn)
       if(!fits(p,h,form))continue
       let run=0
       for(const go of [1.25,3.25,5.6]){
         const q=at(p,h,0,go)
         if(!fits(q,h,form)||people.some(b=>flat(b,q)<form.room-.4))break
         run++
       }
       if(!run)continue
       const score=run*2.2-abs(turn)*1.1-r*.22
       if(!best||score>best.score)best={score,p,h}
     }
     if(best?.score>6)break search
   }}
   if(!best)return null
   return make(caller.team,{...best.p,y:game.floor(best.p),heading:best.h},form)
 }
 function make(team,place,form=forms.bike){
   return {dog:true,bike:true,form,power:form.power,crew:form.crew,...(form.car?{w:form.w,l:form.l,h:form.h}:{}),team,...place,upper:typeof place.upper==='number'?place.upper:!!place.upper,char:{height:1.85},hp:form.health,dead:0,guard:0,stunUntil:0,
     human:false,air:0,duck:0,prone:0,slope:0,speed:4.7,aim:.72,lift:-.6,raise:0,brake:0,steer:0,roll:0,spin:0,
     age:0,shots:0,burst:0,reload:0,stopping:false,stopAt:.81,hold:0,paused:0,target:null,lastTarget:null,wasHit:false,chase:null,
     plan:0,hunt:0,way:null,side:Math.random()<.5?1:-1,jam:0,nudge:-1,lastHit:-9,clang:-9,seen:new Map(),fired:-9}
 }
 // Remember where everyone was, for the penalty on a moving target.
 function track(b,dt){
   for(const a of game.actors()){
     const old=b.seen.get(a),v=old&&dt?flat(a,old)/dt:0
     b.seen.set(a,{x:a.x,z:a.z,v:old?old.v+(min(9,v)-old.v)*min(1,dt*9):0})
   }
 }
 const level=(b,a)=>game.storeys()?abs((a.y||0)-b.y)<1.6:!game.decks()||!!a.upper===b.upper
 function choose(b,foes){
   const cost=a=>flat(b,a)+(level(b,a)?0:40)-(game.carrier()===a?4:0)-(b.chase===a?2.7:0)
   b.hunt=b.age+.33
   const pick=foes.reduce((best,a)=>!best||cost(a)<cost(best)?a:best,null)
   if(pick!==b.chase){b.way=null;b.plan=b.age}
   b.chase=pick
 }
 function steerTo(b,foes){
   if(b.age>=b.hunt)choose(b,foes)
   if(b.way&&flat(b,b.way)<1.15)b.way=null
   if(b.way&&b.age<b.plan)return b.way
   b.plan=b.age+.4
   const goal=b.chase?{x:b.chase.x,z:b.chase.z,upper:b.upper}:{x:0,z:b.team?36:-36,upper:b.upper}
   if(flat(b,goal)<8.6){
     // Pull past the mark, to give the passenger a side angle.
     const h=bearing(b,goal)
     for(const side of [b.side,-b.side]){
       const p=at(goal,h,4.9*side,2.5)
       if(game.free(p.x,p.z,b.upper)&&game.clear(b,p)){b.side=side;return b.way=p}
     }
   }
   return b.way=game.path(b,goal)||goal
 }
 function look(b,foes,range){
   const here={x:b.x,z:b.z,y:b.y,upper:b.upper},eye=b.y+1.45
   const order=foes.filter(a=>a.guard<=0).sort((a,c)=>flat(b,a)-(b.target===a?4:0)-flat(b,c)+(b.target===c?4:0))
   for(const a of order){
     const r=flat(b,a)
     if(r>range||r<1.2||abs(wrap(bearing(b,a)-b.heading))>2.3)continue
     if(game.sight(here,a,eye)&&!friendly(b,here,a))return a
   }
   return null
 }
 // Never fire through one of the caller's own side.
 function friendly(b,from,a){
   const r=max(.01,flat(from,a)),dx=(a.x-from.x)/r,dz=(a.z-from.z)/r
   return game.actors().some(c=>{
     if(c.team!==b.team||c.dead||!level(b,c))return false
     const x=c.x-from.x,z=c.z-from.z,d=x*dx+z*dz
     return d>.2&&d<r&&abs(x*dz-z*dx)<.42
   })
 }
 function drive(b,foes,dt){
   const goal=steerTo(b,foes),rolling=b.nudge>b.age
   const want=rolling?b.heading+.84*b.side:bearing(b,goal),gap=wrap(want-b.heading)
   const lead=max(-turnRate*dt,min(turnRate*dt,gap))
   const pace=b.stopping?0:rolling?-2.94:max(2.9,b.form.top-abs(gap)*6.4)
   b.speed=toward(b.speed,pace,(pace<b.speed?23:13)*dt)
   const before=b.heading
   if(abs(b.speed)>.015){
     const people=game.actors().filter(a=>!a.dead&&level(b,a))
     const parts=ceil(abs(b.speed*dt)/.3),step=b.speed*dt/parts
     for(let i=0;i<parts;i++){
       let moved=false
       const vary=min(1,dt*26)*.12
       for(const extra of [0,b.side,-b.side,2*b.side,-2*b.side]){
         const h=b.heading+lead/parts+extra*vary,p=at(b,h,0,step)
         if(!fits(p,h,b.form))continue
         const y=game.floor(p)
         if(abs(y-b.y)>.16+abs(step)*.6)continue
         if(people.some(a=>flat(a,p)<(b.form.car?2:.92)&&flat(a,p)<flat(a,b)&&(!b.form.car||(a.x-b.x)*sin(h)*step+(a.z-b.z)*cos(h)*step>0&&abs((a.x-b.x)*cos(h)-(a.z-b.z)*sin(h))<1.25)))continue
         b.x=p.x;b.z=p.z;b.y=y;if(game.storeys())b.upper=y;b.heading=wrap(h)
         b.spin=(b.spin+step/.32)%(2*PI);b.jam=0;moved=true
         break
       }
       if(moved)continue
       b.speed=0;b.jam+=dt
       if(!rolling&&b.jam>=.08){b.nudge=b.age+.45;b.side*=-1;b.plan=b.age+.4;b.way=null}
       break
     }
   }else b.speed=0
   lean(b,wrap(b.heading-before),dt)
 }
 function lean(b,turned,dt){
   const rate=turned/max(.004,dt)
   b.steer+=(max(-.38,min(.38,rate*.2))-b.steer)*(1-exp(-dt*10))
   b.roll+=(max(-.34,min(.34,rate*b.speed*.03))-b.roll)*(1-exp(-dt*9))
 }
 function moveOff(b){
   b.stopping=false;b.stopAt=b.age+1.11;b.plan=b.hunt=b.age;b.way=b.target=null;b.burst=0;b.side*=-1
 }
 function gunner(b,foes,dt){
   if(!b.stopping&&b.age>=b.stopAt){
     b.stopAt=b.age+.09
     const a=look(b,foes,b.form.range)
     if(a){
       b.target=a;b.stopping=true;b.paused=b.age;b.burst=b.form.burst;b.reload=b.age+.45
       b.hold=b.age+1.63+max(0,b.speed-5)*.029
       if(b.speed>3.5)game.cue('bikeTyre',b,{level:.5,radius:11})
     }
   }
   let mark=b.stopping?look(b,foes,sightRange):null
   if(b.stopping&&(b.age>=b.hold||!mark&&b.age>b.paused+.58)){moveOff(b);mark=null}
   b.target=mark||b.target
   pose(b,b.stopping,dt)
   let aim=.72,lift=-.6
   if(mark){
     b.target=mark
     aim=max(-aimLimit,min(aimLimit,wrap(bearing(b,mark)-b.heading)))
     const gun={...b,aim,lift:0},from=muzzle(gun)
     aim=max(-aimLimit,min(aimLimit,wrap(bearing(b.form.car?sill(gun):at(b,b.heading,shoulder(aim),-.4),mark)-b.heading)))
     lift=max(-.66,min(.52,atan2(game.eyeHeight(mark)-.235-from.y,max(.1,flat(from,mark)))))
   }
   if(b.raise>.99||!mark)b.aim=toward(b.aim,aim,aimRate*dt)
   b.lift=toward(b.lift,mark?lift:-.6,3.4*dt)
   if(!mark||b.speed||b.raise<.99||!b.burst||b.reload>b.age||abs(b.aim-aim)>.13||abs(b.lift-lift)>.12)return
   fire(b,mark)
 }
 function fire(b,a){
   const from=muzzle(b),y=game.eyeHeight(a)-.235,r=max(.01,flat(from,a))
   const clear=q=>{
     const d=max(.01,flat(from,q))
     return !game.smoke(from,q,from.y,q.y)&&game.wall(from,(q.x-from.x)/d,(q.z-from.z)/d,(q.y-from.y)/d,from.y,true)>=d-.05
   }
   const chest={x:a.x,z:a.z,y,upper:a.upper}
   // Nothing solid between the hand and the end of the barrel either.
   const base=b.form.car?sill(b):at(b,b.heading,0,-.4),barrel=max(.01,flat(base,from))
   const open=game.wall({...base,y:b.y},(from.x-base.x)/barrel,(from.z-base.z)/barrel,0,from.y,true)>=barrel
   if(!clear(chest)||friendly(b,from,a)||!open)return
   b.reload=b.age+shotGap;b.burst--
   const moving=(b.seen.get(a)?.v||0)>1.5
   const hit=Math.random()<.926-.0115*r-(moving?.1:0)
   shoot(b,a,hit)
   if(!b.burst)b.hold=min(b.hold,b.age+.2)
 }
 // Also used by a guest, for each new shot it hears about.
 function shoot(b,a,hit){
   const from=muzzle(b),r=max(.01,flat(from,a)),miss=hit?0:(b.shots%2?.65:-.65)
   const to={x:a.x+(a.z-from.z)/r*miss,y:game.eyeHeight(a)-.235,z:a.z-(a.x-from.x)/r*miss}
   b.shots++;b.lastTarget=a;b.wasHit=hit;b.fired=b.age
   game.shot(b,a,from,to,hit)
 }
 function pose(b,stopping,dt){
   b.brake=toward(b.brake,stopping&&abs(b.speed)<2.8?1:0,dt*(stopping?3.9:5.7))
   b.raise=toward(b.raise,stopping?1:0,dt*4.8)
 }
 function step(b,dt){
   b.age+=dt
   track(b,dt)
   const foes=living(b.team,false)
   drive(b,foes,dt)
   gunner(b,foes,dt)
 }
 // Guests follow the host's packets and work out the wheels and the lean.
 function glide(b,dt){
   const k=1-exp(-dt*20),x=b.x,z=b.z,h=b.heading
   b.age+=dt
   b.x+=(b.nx-b.x)*k;b.y+=(b.ny-b.y)*k;b.z+=(b.nz-b.z)*k
   b.heading=wrap(h+wrap(b.nh-h)*k)
   const go=(b.x-x)*sin(b.heading)+(b.z-z)*cos(b.heading)
   b.speed+=((dt?go/dt:0)-b.speed)*min(1,dt*14)
   b.spin=(b.spin+go/.32)%(2*PI)
   b.aim=toward(b.aim,b.na,aimRate*dt);b.lift=toward(b.lift,b.nl,3.4*dt)
   pose(b,b.stopping,dt)
   lean(b,wrap(b.heading-h),dt)
 }
 const round=n=>Math.round(n*1000)/1000
 const pack=b=>[b.x,b.y,b.z,b.heading,b.hp,b.aim,b.lift,+b.stopping,b.shots,b.lastTarget?b.lastTarget.netId:-1,+b.wasHit,+b.upper,...(b.form===forms.bike?[]:[+!!b.form.car])].map(round)
 function unpack(b,row,team,bySeat){
   const [x,y,z,heading,hp,aim,lift,stopping,shots,seat,hit,upper,car]=row
   if(!b){
     b=make(team,{x,y,z,heading,upper:game.storeys()?upper:!!upper},car===undefined?forms.bike:car?forms.car:forms.moped)
     Object.assign(b,{shots,hp})
   }
   const was=b.hp
   Object.assign(b,{nx:x,ny:y,nz:z,nh:heading,na:aim,nl:lift,hp,stopping:!!stopping,upper:game.storeys()?upper:!!upper})
   if(hp<was)struck(b)
   const a=bySeat(seat)
   // A late packet can hold more than one shot. Never replay a long backlog.
   const fresh=min(3,shots-b.shots)
   b.shots=shots-max(0,fresh)
   for(let i=0;i<fresh&&a;i++)shoot(b,a,!!hit)
   b.shots=shots
   return b
 }
 function struck(b){
   b.lastHit=b.age
   if(b.age-b.clang<.155)return
   b.clang=b.age
   game.cue('bikeClank',b,{level:.6,radius:11,rate:.98})
 }
 return {enter,step,glide,pack,unpack,struck}
}
export function validBike(row,getaway=false){
 if(!Array.isArray(row)||row.length!==(getaway?13:12)||getaway&&row[12]!==0&&row[12]!==1||!row.every(n=>Number.isFinite(n)&&abs(n)<1e4))return false
 const [x,,z,,hp,aim,lift,stopping,shots,seat,hit,upper]=row,flag=n=>n===0||n===1
 return abs(x)<=60&&abs(z)<=60&&hp>0&&hp<=(getaway?row[12]?forms.car.health:forms.moped.health:bikeHealth)&&abs(aim)<=PI&&abs(lift)<=PI/2&&flag(stopping)&&flag(hit)&&upper>=0&&upper<=12&&
   Number.isInteger(shots)&&shots>=0&&shots<200&&Number.isInteger(seat)&&seat>=-1&&seat<10
}
