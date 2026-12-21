// Faction calls. Five personal KOs in one life earn one charge. The host runs
// every call. Guests receive its state and draw the same helicopter and dogs.
import {supportFX} from './support-fx.js'
import {bikes,validBike,bikeHealth,readoutRange,rideSeconds} from './two-up.js'
import {twoUpFX} from './two-up-fx.js'
const {sin,cos,hypot,atan2,min,max,PI}=Math
export const callKills=5,flashSeconds=2
export const calls={
 0:{name:'EYE IN THE SKY',cue:'radio',delay:1,length:15},
 1:{name:'OFF THE LEAD',cue:'dogCall',delay:1.06,length:15},
 6:{name:'TWO UP',cue:'dispatch',delay:.91,length:rideSeconds},
 8:{name:'DEAD SIGNAL',cue:'phone',delay:.96,length:10}
}
// Police, Roadmen, E Block and Tech Bros own a call each. The rest borrow one.
const crewCalls=[0,1,0,8,1,0,6,8,8,8]
export const callOf=a=>crewCalls[a.faction]
// What each crew shouts as the dogs or the bike arrive, from their own recorded lines:
// "Go on then, you melt!", "Go on then, let's see the fancy footwork!" and
// "Next time, bring the first team!"
const sendOff={1:4,4:0,6:4}
const barkRange=9,barkGap=1.76
export const jamSeconds=6,snapSeconds=2.82,secondSnap=3.15
export const dogHealth=79,dogBite=28
export const beamRadius=2.5
const windUp=.42,leapTime=.4,restTime=.75,dogSpeed=6.3,biteReach=1.15
const airHeight=14,orbit=11,spotSpeed=5.2,arrival=1.7
const ease=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const round=n=>Math.round(n*1000)/1000
const finite=(row,length)=>Array.isArray(row)&&row.length===length&&row.every(n=>Number.isFinite(n)&&Math.abs(n)<1e4)
const seatMask=n=>Number.isInteger(n)&&n>=0&&n<1024
const seat=n=>Number.isInteger(n)&&n>=0&&n<10
const point=p=>finite(p,3)&&seat(p[0])&&Math.abs(p[1])<=60&&Math.abs(p[2])<=60
function validSide(s){
 if(s===null)return true
 if(!Array.isArray(s)||s.length!==5)return false
 const [kind,caller,live,age,data]=s
 if(!Object.hasOwn(calls,kind)||!seat(caller)||(live!==0&&live!==1)||!Number.isFinite(age)||age<0||age>16)return false
 if(!live)return data===null
 if(kind===6)return validBike(data)
 if(!Array.isArray(data)||data.length!==(kind===1?2:kind===0?5:2))return false
 if(kind===0)return finite(data.slice(0,3),3)&&seatMask(data[3])&&Array.isArray(data[4])&&data[4].length<=5&&data[4].every(point)
 if(kind===1)return data.every(d=>d===null||finite(d,8)&&Math.abs(d[0])<=60&&Math.abs(d[2])<=60&&d[4]>0&&d[4]<=dogHealth&&seat(d[5])&&d[5]<4)
 return seatMask(data[0])&&Array.isArray(data[1])&&data[1].length<=5&&data[1].every(point)
}
export function validSupport(v){
 return !!v&&typeof v==='object'&&Array.isArray(v.people)&&v.people.length===10&&v.people.every(n=>Number.isInteger(n)&&n>=0&&n<=callKills)&&
   seatMask(v.glare)&&
   Array.isArray(v.sides)&&v.sides.length===2&&v.sides.every(validSide)
}

// game supplies: actors(), player(), time(), indoors(), sheltered(a), glazed(),
// daylight(), tactics(), reduced(), wall, sky (a wall that knows the roofs), sight, smoke, eyeHeight, shift, path, ground, place, damage, message,
// cue(name,at,options), loop(name), shout(a,line).
export function createSupport(scene,game){
 const fx=supportFX(scene),riders=bikes(game),rideFX=twoUpFX(fx.root),engines=new Map()
 let people=new Map(),sides=[null,null],guest=false,flip=false,rotor=null
 const hounds=[],tones=new Map()
 const record=a=>{
   if(!people.has(a))people.set(a,{progress:0,wait:0})
   return people.get(a)
 }
 const eligible=a=>!!a&&Object.hasOwn(calls,callOf(a))
 const ready=a=>eligible(a)&&record(a).progress>=callKills
 const rivals=team=>game.actors().filter(a=>a.team!==team)
 const mine=side=>side.caller.team===game.player().team
 const seats=(list)=>list.reduce((bits,a)=>bits|1<<a.netId,0)

 function hush(){
   rotor?.stop();rotor=null
   for(const node of engines.values())node?.stop()
   engines.clear()
   for(const tone of tones.values())tone?.stop()
   tones.clear()
 }
 function clear(){
   for(const side of sides)if(side)side.phones?.clear()
   sides=[null,null];hounds.length=0
   hush();fx.clear();rideFX.clear()
 }
 function reset(isGuest=false,flipped=false){
   clear();people=new Map();guest=isGuest;flip=flipped
 }
 // A qualifying KO is personal, and never comes from the call itself.
 function kill(a,b,assisted){
   if(eligible(b)){
     const rec=record(b)
     if(rec.progress<callKills)rec.progress=0
   }
   if(assisted||a.team===b.team||a===b||!eligible(a))return
   const rec=record(a)
   if(rec.progress>=callKills)return
   rec.progress++
   if(rec.progress===callKills)earned(a,rec)
 }
 function earned(a,rec){
   rec.wait=1.2+Math.random()*1.8
   if(a!==game.player())return
   game.cue('ready')
   game.message(calls[callOf(a)].name+' READY',1.7)
 }
 // Returns 'none', 'busy' or 'called'. Only a completed call spends the charge.
 function call(a){
   if(!ready(a)||a.dead||a.hp<=0)return 'none'
   if(sides[a.team]){
     if(a===game.player()&&sides[a.team].caller!==a){
       game.cue('denied')
       game.message(calls[callOf(a)].name+' ALREADY ACTIVE\nCALL KEPT',1.4)
     }
     return 'busy'
   }
   sides[a.team]={kind:callOf(a),caller:a,live:false,age:0}
   dialling(sides[a.team])
   return 'called'
 }
 function dialling(side){
   const {cue}=calls[side.kind],a=side.caller
   if(a===game.player())game.message(cue==='radio'?'CALLING IT IN…':'ON THE PHONE…',calls[side.kind].delay)
   game.cue(cue,a===game.player()?null:a,{level:side.kind===1?.65:.42,radius:6})
 }
 function announce(side){
   const own=mine(side),{name}=calls[side.kind]
   const below=side.kind===0&&game.indoors()
   game.message(own?name+(below?'\nUNDERGROUND · RADAR ONLY':side.kind===0&&game.sheltered(game.player())?'\nOVERHEAD':''):below?'RIVAL RADAR SWEEP':side.kind===0?'RIVAL HELICOPTER\nGET UNDER COVER':side.kind===1?'RIVAL DOGS LOOSE':side.kind===6?'ENEMY BIKE\nTAKE COVER':'SIGNAL JAMMED',1.7)
   if(side.kind===8)game.cue('jam',null,{level:own?.24:.42})
 }
 function golive(side){
   side.live=true;side.age=0
   const a=side.caller
   if(!guest){
     const rec=record(a)
     rec.progress=0
   }
   if(side.kind===0){
     // Come in ahead of the caller, a little to one side, so it can be seen.
     const h=game.heading(a),dx=sin(h),dz=cos(h)
     Object.assign(side,{x:min(9,max(-9,a.x+dx*13)),z:min(44,max(-44,a.z+dz*13)),angle:atan2(dz,dx)-.3,seen:new Map(),marks:[],inside:new Set(),scan:0,sweep:0})
   }else if(side.kind===1&&!guest)side.dogs=[-1,1].map((s,i)=>{
     const at=game.place(a,s*.8)
     return {dog:true,index:i,side,team:a.team,...at,upper:!!at.upper,fort:false,chute:0,riding:false,human:false,air:0,duck:0,prone:0,slope:0,
       char:{height:.88},hp:dogHealth,dead:0,guard:0,stunUntil:0,heading:game.heading(a),mode:'run',clock:0,route:null,repath:0,
       target:null,think:0,phase:i*2,speed:0,tx:a.x,tz:a.z}
   })
   else if(side.kind===8){
     side.marks=[];side.taken=0
     side.phones=new Map(rivals(a.team).filter(b=>!b.dead).map(b=>[b,{human:!!b.human}]))
   }
   if(side.kind===1){
     // The shout lowers the other effects, so let the dogs out a little louder.
     game.cue('loose',a===game.player()?null:a,{level:.85,radius:12})
     game.shout?.(a,sendOff[a.faction])
   }
   if(side.kind===6){
     if(!guest)side.bike.owner=a
     game.cue('bikeStart',side.bike,{level:.75,radius:14})
     game.shout?.(a,sendOff[a.faction])
   }
   side.ping=0
   announce(side)
 }
 function finish(team){
   const side=sides[team]
   side.phones?.clear()
   sides[team]=null
 }

 // Police. The light starts at the helicopter and stops at the first surface.
 function aircraft(side){
   // Stay over the street, clear of the taller buildings on each side.
   // It swoops in from farther out along the same line over the first moments.
   const late=1-ease(side.age,0,arrival),c=cos(side.angle),s=sin(side.angle),width=game.glazed()?5:12
   return {x:min(width,max(-width,side.x*.7+orbit*c))+late*24*c,z:min(46,max(-46,side.z+orbit*s))+late*24*s,y:airHeight+(game.glazed()?1.6:0)+late*6,upper:true}
 }
 function clearAir(from,a){
   const r=max(.01,flat(from,a)),y=game.eyeHeight(a)-.25
   return !game.smoke(from,a,from.y,y)&&game.sky(from,(a.x-from.x)/r,(a.z-from.z)/r,(y-from.y)/r,from.y,true)>r-.04
 }
 function beam(side){
   const from=aircraft(side),r=max(.01,flat(from,side))
   const dx=(side.x-from.x)/r,dz=(side.z-from.z)/r,dy=(game.ground(side)-from.y)/r
   const reach=min(r,game.sky(from,dx,dz,dy,from.y,true))
   return {from,x:from.x+dx*reach,z:from.z+dz*reach,y:from.y+dy*reach}
 }
 function police(side,dt){
   const now=game.time(),foes=rivals(side.caller.team).filter(a=>!a.dead)
   side.angle+=dt*.42
   // No line from the sky under a roof. Keep the regular radar sweep there.
   if(side.age>=side.sweep){
     side.sweep+=3
     side.marks=foes.filter(game.sheltered).map(a=>({a,x:a.x,z:a.z,until:now+1.5}))
   }
   if(game.indoors())return
   const from=aircraft(side)
   if(side.age>=side.scan){
     side.scan+=.2
     for(const a of foes)if(clearAir(from,a))side.seen.set(a,now+.45)
   }
   for(const [a,until] of side.seen)if(a.dead||until<=now)side.seen.delete(a)
   // Chase whoever is out in the open, slower than a sprint.
   const goal=[...side.seen.keys()].sort((a,b)=>flat(a,side)-flat(b,side))[0]||
     {x:9*sin(side.age*.85),z:30*sin(side.age*.36+(side.caller.z>0?2.4:-.7))}
   const d=max(.001,flat(goal,side)),move=min(d,spotSpeed*dt)
   side.x+=(goal.x-side.x)/d*move;side.z+=(goal.z-side.z)/d*move
   const lit=beam(side)
   for(const a of foes){
     const inside=hypot(a.x-lit.x,a.z-lit.z)<=beamRadius&&Math.abs((a.y||0)-lit.y)<2.3&&clearAir(lit.from,a)
     if(!inside){side.inside.delete(a);continue}
     // A respawn shield holds the light off until it runs out.
     if(side.inside.has(a)||a.guard>0)continue
     side.inside.add(a)
     if(!(a.flashUntil>now+flashSeconds))a.flashUntil=now+flashSeconds
     a.glare=true
   }
   for(const a of side.inside)if(a.dead)side.inside.delete(a)
 }

 // Roadmen. Each jump is committed to one landing spot after a clear pause.
 function chooseTarget(dog,foes){
   const other=dog.side.dogs.find(d=>d!==dog&&d.hp>0)?.target
   let best=Infinity,pick=null
   for(const a of foes){
     const score=flat(a,dog)-(game.carrier()===a?16:0)+(a===other&&game.carrier()!==a?22:0)+(a===dog.target?-2:0)+(Math.abs(a.y-dog.y)>1.4&&!game.decks()?30:0)
     if(score<best){best=score;pick=a}
   }
   return pick
 }
 function dogStep(dog,dt){
   const now=game.time(),foes=rivals(dog.team).filter(a=>!a.dead)
   dog.clock+=dt
   dog.speed=0
   if(dog.stunUntil>now){dog.mode='rest';dog.clock=0;return}
   if(dog.mode==='leap'){
     const step=min(dt,leapTime-(dog.clock-dt))
     if(step>0)game.shift(dog,dog.vx*step,dog.vz*step,step)
     dog.speed=hypot(dog.vx,dog.vz)
     if(dog.clock<leapTime)return
     dog.mode='rest';dog.clock=0
     // One bite at most, only at the landing and never through a wall.
     const victim=foes.filter(a=>a.guard<=0&&flat(a,dog)<=biteReach&&Math.abs((a.y||0)+(a.air||0)-dog.y)<1.1&&game.sight(dog,a))
       .sort((a,b)=>flat(a,dog)-flat(b,dog))[0]
     game.cue('bite',dog,{level:.6,radius:8,rate:.97})
     if(victim)game.damage(dog.side.caller,victim,dogBite)
     return
   }
   if(dog.mode==='rest'){
     if(dog.clock>=restTime){dog.mode='run';dog.clock=0}
     return
   }
   if(!dog.target||dog.target.dead||now>=dog.think){dog.target=chooseTarget(dog,foes);dog.think=now+.9}
   const target=dog.target
   if(!target)return
   const d=max(.01,flat(target,dog))
   if(dog.mode==='wind'){
     turn(dog,atan2(target.x-dog.x,target.z-dog.z),dt,16)
     if(dog.clock<windUp)return
     const reach=min(d,3.9,max(0,game.wall(dog,(target.x-dog.x)/d,(target.z-dog.z)/d,0,dog.y+.5)-.4))
     dog.mode='leap';dog.clock=0
     dog.vx=(target.x-dog.x)/d*reach/leapTime;dog.vz=(target.z-dog.z)/d*reach/leapTime
     dog.heading=atan2(dog.vx,dog.vz)
     return
   }
   if(d<3.7&&dog.clock>.3&&Math.abs((target.y||0)-dog.y)<1.1&&game.sight(dog,target)){
     dog.mode='wind';dog.clock=0
     snarl(dog)
     return
   }
   if(!dog.route||now>=dog.repath||flat(dog,dog.route)<.4){dog.route=game.path(dog,target);dog.repath=now+.32}
   const r=max(.01,flat(dog,dog.route)),dx=(dog.route.x-dog.x)/r,dz=(dog.route.z-dog.z)/r
   const x=dog.x,z=dog.z
   game.shift(dog,dx*dogSpeed*dt,dz*dogSpeed*dt,dt)
   for(const other of dog.side.dogs)if(other!==dog&&other.hp>0){
     const gap=flat(dog,other)
     if(gap<.9&&gap>.001)game.shift(dog,(dog.x-other.x)/gap*dt*2,(dog.z-other.z)/gap*dt*2,dt)
   }
   dog.speed=hypot(dog.x-x,dog.z-z)/max(.0001,dt)
   if(dog.speed>.3)turn(dog,atan2(dog.x-x,dog.z-z),dt,12)
 }
 function turn(dog,to,dt,rate){
   const gap=to-dog.heading
   dog.heading+=atan2(sin(gap),cos(gap))*(1-Math.exp(-rate*dt))
 }
 // One health pool covers the bike and both riders. It all goes together.
 function wreck(b){
   b.dead=1
   game.cue('bikeCut',b,{level:.8,radius:14})
   vanish(b)
 }
 function vanish(b){
   for(const s of [-.7,0,.7])fx.puff({x:b.x+sin(b.heading)*s,y:b.y+.2,z:b.z+cos(b.heading)*s},game.time())
 }
 const snarl=dog=>game.cue('growl',dog,{level:.6,radius:9,rate:dog.index?1.05:.94})
 // The two dogs have their own barks. They bark faster close to a rival. Each
 // browser works this out from the dogs it can see, so nothing extra is sent.
 function bark(dog,age){
   if(dog.mode!=='run'||dog.stunUntil>game.time())return
   dog.barked??=dog.index*.8-.36
   const near=rivals(dog.team).some(a=>!a.dead&&flat(a,dog)<barkRange)
   if(age-dog.barked<(near?barkGap:barkGap*2))return
   dog.barked=age
   game.cue(dog.index?'bark1':'bark0',dog,{level:.6,radius:11,rate:dog.index?1.044:.976})
 }
 // Shots, blades, blasts and stuns all send a dog packing.
 function hurt(dog,value){
   if(guest||dog.hp<=0)return false
   dog.hp=max(0,dog.hp-(dog.bike?Math.round(value):value))
   if(dog.bike){
     if(dog.hp)riders.struck(dog)
     else{dog.lastHit=dog.age;wreck(dog)}
     return true
   }
   if(!dog.hp)lost(dog)
   else if(dog.mode==='wind'){dog.mode='rest';dog.clock=restTime*.4}
   return true
 }
 function lost(dog){
   dog.dead=1
   game.cue('yelp',dog,{level:.5,radius:9})
   fx.puff(dog,game.time())
 }

 // Tech Bros. Two still pictures, then nothing but the sound of their phones.
 function snapshot(side,now){
   side.taken++
   side.marks=rivals(side.caller.team).filter(a=>!a.dead).map(a=>({a,x:a.x,z:a.z,until:now+min(snapSeconds,jamSeconds-side.age)}))
 }
 function dead(side){
   const now=game.time()
   if(!guest){
     if(side.taken===0||side.taken===1&&side.age>=secondSnap)snapshot(side,now)
   }
   for(const [a,phone] of side.phones){
     if(a.dead||phone.human&&!a.human)side.phones.delete(a)
   }
 }

 function step(dt){
   for(const team of [0,1]){
     const side=sides[team]
     if(!side)continue
     const {delay,length}=calls[side.kind]
     side.age+=dt
     if(!side.live){
       // A caller cut off mid-call keeps the charge for the next life.
       if(!guest&&side.caller.dead){
         if(side.caller===game.player())game.message('CALL CUT OFF',1)
         sides[team]=null
       }else if(!guest&&side.age>=delay-1e-6){
         if(side.kind!==6||(side.bike=riders.enter(side.caller)))golive(side)
         else{
           // Nowhere safe to pull up. The charge stays with the caller.
           if(side.caller===game.player())game.message('NO ROOM FOR A BIKE\nCALL KEPT',1.6)
           record(side.caller).wait=3
           sides[team]=null
         }
       }
       continue
     }
     if(side.age>=length){if(guest)side.age=length;else{if(side.bike)vanish(side.bike);finish(team);continue}}
     if(side.kind===0){
       if(!guest)police(side,dt)
       else side.angle+=dt*.42
       // The caller's side hears the radar go round.
       if(side.age>=side.ping){side.ping+=3;if(mine(side))game.cue('sweep',null,{level:.13})}
     }
     else if(side.kind===8)dead(side)
     else if(side.kind===6){
       if(guest)riders.glide(side.bike,dt)
       else if(side.bike.hp>0)riders.step(side.bike,dt)
       if(side.bike.hp<=0)finish(team)
     }
     else if(!guest){
       for(const dog of side.dogs)if(dog.hp>0){dogStep(dog,dt);bark(dog,side.age)}
       if(side.dogs.every(d=>d.hp<=0))finish(team)
     }else for(const dog of side.dogs)if(dog.hp>0){glide(dog,dt);bark(dog,side.age)}
   }
   hounds.length=0
   for(const side of sides)if(side?.dogs)hounds.push(...side.dogs.filter(d=>d.hp>0))
   else if(side?.bike?.hp>0&&side.live)hounds.push(side.bike)
   if(!guest&&game.tactics())for(const a of game.actors()){
     if(a.human||a===game.player()||!ready(a)||a.dead)continue
     const rec=record(a)
     rec.wait-=dt
     if(rec.wait<=0){rec.wait=1;if(!sides[a.team])call(a)}
   }
 }
 function glide(dog,dt){
   const k=1-Math.exp(-dt*22),x=dog.x,z=dog.z
   dog.x+=(dog.nx-dog.x)*k;dog.y+=(dog.ny-dog.y)*k;dog.z+=(dog.nz-dog.z)*k
   turn(dog,dog.nh,dt,18)
   dog.clock+=dt
   dog.speed=hypot(dog.x-x,dog.z-z)/max(.0001,dt)
 }
 // Each hacked phone plays its recording once, from its owner's pocket. After a
 // pause or a cut it carries on from the same moment.
 function phones(){
   const me=game.player(),calling=new Set()
   for(const side of sides){
     if(side?.kind!==8||!side.live)continue
     for(const a of side.phones.keys()){
       if(a.dead)continue
       calling.add(a)
       let tone=tones.get(a)
       if(!tone?.active&&side.age<calls[8].length-.2){
         tone=game.loop('ring',{loop:false,offset:side.age})
         tones.set(a,tone)
       }
       tone?.move(a,a===me?.14:.4,9)
     }
   }
   for(const [a,tone] of tones)if(!calling.has(a)){tone?.stop();tones.delete(a)}
 }
 // One engine for each bike, panned from where it is and rising with speed.
 function motors(){
   const me=game.player()
   for(const side of sides){
     const b=side?.live&&side.bike?.hp>0?side.bike:null
     if(!b)continue
     let node=engines.get(b)
     if(!node?.active){node=game.loop('engine');engines.set(b,node)}
     const r=max(.01,flat(b,me)),open=r<2||game.sight({x:me.x,z:me.z,y:me.y,upper:me.upper},b,game.eyeHeight(me))
     node?.move(b,.5,11,open?1:.42,.69+.9*min(1,Math.abs(b.speed)/11))
   }
   for(const [b,node] of engines)if(!sides.some(s=>s?.live&&s.bike===b&&b.hp>0)){node?.stop();engines.delete(b)}
 }
 // One rotor covers both sides. It follows the nearest helicopter.
 function sound(){
   phones();motors()
   const live=sides.filter(s=>s?.kind===0&&s.live)
   if(!live.length){rotor?.stop();rotor=null;return}
   if(!rotor?.active)rotor=game.loop('rotor')
   const me=game.player(),air=live.map(aircraft).sort((a,b)=>flat(a,me)-flat(b,me))[0]
   rotor?.move(air,.34,14,game.indoors()?.3:1)
 }
 function update(now){
   const reduced=game.reduced(),shown=[]
   for(const side of sides){
     if(!side?.live)continue
     if(side.kind===0&&!game.indoors())shown.push({...beam(side),ally:mine(side),angle:side.angle,radius:beamRadius,late:1-ease(side.age,0,arrival)})
   }
   fx.update(now,shown,hounds.filter(d=>!d.bike),game.player().team,reduced,game.daylight())
   rideFX.update(now,hounds.filter(d=>d.bike),game.player().team,reduced,game.daylight())
   sound()
 }

 // What the local player's own side may see on the map.
 function spot(a){
   const side=sides[game.player().team]
   if(!side?.live||a.dead)return null
   if(side.seen?.get(a)>game.time())return a
   return side.marks?.find(m=>m.a===a&&m.until>game.time())||null
 }
 const jammed=team=>{
   const other=sides[1-team]
   return !!other?.live&&other.kind===8&&other.age<jamSeconds
 }
 function threat(a,limit=8.5){
   let best=limit,pick=null
   for(const dog of hounds)if(!dog.bike&&dog.team!==a.team&&flat(a,dog)<best&&Math.abs((a.y||0)-dog.y)<1.6){best=flat(a,dog);pick=dog}
   if(pick)return pick
   // Half the crew return fire at a bike in the open. The rest stay on people.
   for(const b of hounds)if(b.bike&&b.team!==a.team&&(a.n%2===0||flat(a,b)<7)&&flat(a,b)<19.5&&
     !rivals(a.team).some(c=>!c.dead&&flat(a,c)<min(7.8,flat(a,b)*.6)))return b
   return null
 }
 // The mobile comes up as soon as the call starts and is away when it lands.
 function phone(a){
   const side=sides[a.team]
   if(!side||side.live||side.caller!==a||a.dead)return null
   const {delay,name}=calls[side.kind]
   return {amount:ease(side.age,0,.2)*(1-ease(side.age,delay-.17,delay)),age:side.age,kind:side.kind,name}
 }
 function status(a){
   const side=sides[a.team],own=eligible(a)
   if(!own&&!side)return null
   const active=side?.live?{name:calls[side.kind].name,left:max(0,calls[side.kind].length-side.age),length:calls[side.kind].length,health:side.bike?side.bike.hp/bikeHealth:null}:null
   return {name:own?calls[callOf(a)].name:calls[side.kind].name,progress:own?record(a).progress:0,own,ready:ready(a),
     calling:!!side&&!side.live&&side.caller===a,active}
 }

 // The other side's bike. Its health only shows with a clear view close by.
 function rivalBike(a){
   const side=sides[1-a.team],b=side?.live&&side.bike
   if(!b||b.hp<=0)return null
   const near=flat(a,b)<=readoutRange&&!a.dead&&game.sight(a,b)
   return {left:max(0,rideSeconds-side.age),health:near?b.hp/bikeHealth:null,bike:near?b:null}
 }

 // World seats and world sides on the wire. A guest may see them reversed.
 function snapshotState(){
   const world=Array(10).fill(null)
   for(const a of game.actors())world[a.netId]=a
   const pack=side=>{
     if(!side)return null
     const row=[side.kind,side.caller.netId,+side.live,round(side.age),null]
     if(!side.live)return row
     const marks=now=>side.marks.filter(m=>m.until>now).map(m=>[m.a.netId,round(m.x),round(m.z)])
     if(side.kind===0)row[4]=[round(side.x),round(side.z),round(side.angle),seats([...side.seen.keys()]),marks(game.time())]
     else if(side.kind===1)row[4]=side.dogs.map(d=>d.hp>0?[d.x,d.y,d.z,d.heading,d.hp,['run','wind','leap','rest'].indexOf(d.mode),d.clock,+d.upper].map(round):null)
     else if(side.kind===6)row[4]=riders.pack(side.bike)
     else row[4]=[seats([...side.phones.keys()]),marks(game.time())]
     return row
   }
   const local=flip?[sides[1],sides[0]]:sides
   return {people:world.map(a=>eligible(a)?record(a).progress:0),
     glare:seats(world.filter(a=>a.glare)),sides:local.map(pack)}
 }
 function restore(data,now){
   if(!data)return
   const actors=game.actors(),bySeat=id=>actors.find(a=>a.netId===id)
   for(const a of actors){
     a.glare=!!(data.glare&1<<a.netId)
     if(!eligible(a))continue
     const rec=record(a),before=rec.progress
     rec.progress=data.people[a.netId]
     if(before<callKills&&rec.progress===callKills)earned(a,rec)
   }
   const rows=flip?[data.sides[1],data.sides[0]]:data.sides
   rows.forEach((row,team)=>{
     let side=sides[team]
     if(!row){
       if(side&&!side.live&&side.caller===game.player())game.message('CALL CUT OFF',1)
       if(side?.bike&&side.live){
         // Gone before its time means it was wrecked.
         if(side.age<rideSeconds-.35)wreck(side.bike);else vanish(side.bike)
       }
       if(side)finish(team)
       return
     }
     const [kind,id,live,age,state]=row,caller=bySeat(id)
     if(!caller)return
     // Another call can follow in the same packet interval.
     if(!side||side.caller!==caller||side.kind!==kind||side.live&&!live||age<side.age-1.5){
       if(side)finish(team)
       side=sides[team]={kind,caller,live:false,age}
       if(!live)dialling(side)
     }
     if(live&&!side.live){if(kind===6)side.bike=riders.unpack(null,state,team,bySeat);golive(side);side.dogs=kind===1?[]:undefined}
     side.age=age
     if(!live)return
     if(kind===6)riders.unpack(side.bike,state,team,bySeat)
     else if(kind===0){
       side.x=state[0];side.z=state[1];side.angle=state[2]
       side.seen=new Map(actors.filter(a=>state[3]&1<<a.netId).map(a=>[a,now+.4]))
       side.marks=state[4].map(([s,x,z])=>({a:bySeat(s),x,z,until:now+.4}))
     }else if(kind===8){
       for(const a of side.phones.keys())if(!(state[0]&1<<a.netId))side.phones.delete(a)
       side.marks=state[1].map(([s,x,z])=>({a:bySeat(s),x,z,until:now+.4}))
     }else state.forEach((row,i)=>{
       let dog=side.dogs[i]
       if(!row){
         if(dog?.hp>0){dog.hp=0;lost(dog)}
         side.dogs[i]??={dog:true,hp:0,dead:1,team}
         return
       }
       const [x,y,z,heading,hp,mode,clock,upper]=row
       if(!dog)dog=side.dogs[i]={dog:true,index:i,side,team,x,y,z,heading,human:false,air:0,duck:0,prone:0,slope:0,char:{height:.88},dead:0,guard:0,
         stunUntil:0,phase:i*2,speed:0}
       const next=['run','wind','leap','rest'][mode]
       if(dog.mode!==next){
         if(next==='wind')snarl(dog)
         else if(dog.mode==='leap'&&next==='rest')game.cue('bite',dog,{level:.6,radius:8,rate:.97})
       }
       Object.assign(dog,{nx:x,ny:y,nz:z,nh:heading,hp,mode:next,clock,upper:!!upper})
     })
   })
 }
 return {reset,clear,kill,call,step,update,spot,jammed,threat,status,rivalBike,phone,ready,eligible,hurt,hounds,
   snapshot:snapshotState,restore,get sides(){return sides},progress:a=>record(a).progress}
}
