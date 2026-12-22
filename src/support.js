// Faction calls. Five personal KOs in one life earn one charge. The host runs
// every call. Guests receive its state and draw the same helicopter and dogs.
import {supportFX} from './support-fx.js'
import {bikes,validBike,forms,readoutRange,rideSeconds} from './two-up.js'
import {crewJobs,jobCalls,isJob,validJob,boxHit,shielded,longestCall,hackDelay,outlineReach,GETAWAY,RIDE,DARK,TOW,BOOM,CLEANER,SAFE,HACK,ARMED,BOUNTY} from './crew-jobs.js'
import {crewJobsFX} from './crew-jobs-fx.js'
import {twoUpFX} from './two-up-fx.js'
import {placeLine,barrierUp,barrierBoxes,vanBoxes,vanParked,vanPlace,inside,packLine,unpackLine,validLine,officer,formTime,holdTime,backupLength} from './backup.js'
import {drones,validDrone,droneSeconds} from './drone.js'
import {backupFX} from './backup-fx.js'
import {GRENADE,SMOKE_GRENADE,FLASH_GRENADE} from './kit.js'
const {sin,cos,hypot,atan2,min,max,PI}=Math
export const callKills=5,flashSeconds=2
export const UNDERCOVER=10,BACKUP=11,disguiseSeconds=20,wiseSeconds=2.35
export const calls={
 0:{name:'EYE IN THE SKY',cue:'radio',delay:1,length:15},
 1:{name:'OFF THE LEAD',cue:'dogCall',delay:1.06,length:15},
 6:{name:'TWO UP',cue:'dispatch',delay:.91,length:rideSeconds},
 8:{name:'DEAD SIGNAL',cue:'phone',delay:.96,length:10},
 [UNDERCOVER]:{name:'UNDERCOVER',cue:'radio',delay:.85,length:disguiseSeconds},
 [BACKUP]:{name:'CALL FOR BACKUP',cue:'radio',delay:.98,length:backupLength},
 12:{name:'FRAG DRONE',cue:'phone',delay:.81,length:droneSeconds,item:GRENADE},
 13:{name:'FLASH DRONE',cue:'phone',delay:.81,length:droneSeconds,item:FLASH_GRENADE},
 14:{name:'SMOKE DRONE',cue:'phone',delay:.81,length:droneSeconds,item:SMOKE_GRENADE},
 ...jobCalls
}
const isDrone=kind=>kind>=12&&kind<=14,isRide=kind=>kind===6||kind===GETAWAY
// Police, Roadmen, E Block and Tech Bros own a call each. The rest borrow one.
const crewCalls=[0,1,0,8,1,0,6,8,8,8]
// Every crew also has a job of its own, and anyone can put up a bounty. The
// first in each list is what a crew brings until another is picked.
const crewJob=[ARMED,17,15,18,19,20,21,22,23,16]
export const crewOptions=faction=>[...faction===0?[0,UNDERCOVER,BACKUP]:faction===8?[8,12,13,14]:[crewCalls[faction]],crewJob[faction],BOUNTY]
export const crewCall=(faction,choice)=>{const kind=crewOptions(faction).includes(choice)?choice:crewCalls[faction];return {...calls[kind],kind}}
// The practice range hands out any call, whoever it belongs to.
export const callOf=a=>a.freeCall??crewCall(a.faction,a.streakCall).kind
// What E Block shout as the bike arrives, from their own recorded lines:
// "Next time, bring the first team!"
const sendOff=4
const barkRange=9,barkGap=1.76
export const jamSeconds=6,snapSeconds=2.82,secondSnap=3.15
export const dogHealth=79,dogBite=28
export const beamRadius=2.5
const windUp=.42,leapTime=.4,restTime=.75,dogSpeed=6.3,biteReach=1.15
const airHeight=14,orbit=11,spotSpeed=5.2,arrival=1.7
const ease=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const round=n=>Math.round(n*1000)/1000
// Two decks use true and false. Taller stages use the height itself.
export const floorIn=v=>typeof v==='number'?v:!!v
const finite=(row,length)=>Array.isArray(row)&&row.length===length&&row.every(n=>Number.isFinite(n)&&Math.abs(n)<1e4)
const seatMask=n=>Number.isInteger(n)&&n>=0&&n<1024
const seat=n=>Number.isInteger(n)&&n>=0&&n<10
const point=p=>finite(p,3)&&seat(p[0])&&Math.abs(p[1])<=60&&Math.abs(p[2])<=60
const floorOf=n=>Number.isFinite(n)&&n>=0&&n<=12
function validSide(s,solo){
 if(s===null)return true
 if(!Array.isArray(s)||s.length!==5)return false
 const [kind,caller,live,age,data]=s
 if(!Object.hasOwn(calls,kind)||!seat(caller)||(live!==0&&live!==1)||!Number.isFinite(age)||age<0||age>longestCall)return false
 if(!live)return data===null
 if(isRide(kind))return validBike(data,kind===GETAWAY)
 if(isJob(kind))return validJob(kind,data,caller,solo)
 if(kind===UNDERCOVER)return Array.isArray(data)&&data.length===1&&seat(data[0])&&data[0]!==caller&&(solo||(data[0]<5)!==(caller<5))
 if(kind===BACKUP)return validLine(data)
 if(isDrone(kind))return validDrone(data)
 if(!Array.isArray(data)||data.length!==(kind===1?2:kind===0?5:2))return false
 if(kind===0)return finite(data.slice(0,3),3)&&seatMask(data[3])&&Array.isArray(data[4])&&data[4].length<=5&&data[4].every(point)
 if(kind===1)return data.every(d=>d===null||finite(d,8)&&Math.abs(d[0])<=60&&Math.abs(d[2])<=60&&d[4]>0&&d[4]<=dogHealth&&seat(d[5])&&d[5]<4)
 return seatMask(data[0])&&Array.isArray(data[1])&&data[1].length<=5&&data[1].every(point)
}
export function validSupport(v){
 return !!v&&typeof v==='object'&&Array.isArray(v.people)&&v.people.length===10&&v.people.every(n=>Number.isInteger(n)&&n>=0&&n<=callKills)&&
   seatMask(v.glare)&&
   Array.isArray(v.sides)&&(v.sides.length===2||v.sides.length===10)&&v.sides.every(s=>validSide(s,v.sides.length===10))
}

// game supplies: actors(), player(), time(), indoors(), sheltered(a), glazed(),
// daylight(), tactics(), reduced(), wall, sky (a wall that knows the roofs), sight, smoke, eyeHeight, shift, path, ground, place, damage, message,
// cue(name,at,options), loop(name), shout(a,line), dogShout(a).
export function createSupport(scene,game){
 const fx=supportFX(scene),riders=bikes({...game,actors:()=>game.actors().filter(a=>!masked(a))}),rideFX=twoUpFX(fx.root),engines=new Map(),
   crewFX=backupFX(fx.root),fliers=drones({...game,above:(d,a)=>clearAir(d,a),drop:(item,at,owner)=>{game.cue('droneDrop',at,{level:.7,radius:9});game.payload.drop(item,at,owner)}}),blades=new Map(),
   jobs=crewJobs({...game,rivals:team=>rivals(team),puff:p=>jobFX.burst(p)}),jobFX=crewJobsFX(fx.root)
 let people=new Map(),sides=[null,null],guest=false,wire=team=>team,rotor=null
 // Anyone's call but this team's own. In Deathmatch that can be nine others.
 const against=team=>sides.filter((s,i)=>s&&i!==team)
 const hounds=[],tones=new Map()
 const record=a=>{
   if(!people.has(a))people.set(a,{progress:0,wait:0})
   return people.get(a)
 }
 const eligible=a=>!!a&&!a.noCall&&Object.hasOwn(calls,callOf(a))
 const ready=a=>eligible(a)&&record(a).progress>=callKills
 // An officer in a rival's clothes is nobody's target until the change ends.
 const masked=a=>{const side=sides[a.team];return !!side?.live&&side.kind===UNDERCOVER&&side.caller===a}
 const rivals=team=>game.actors().filter(a=>a.team!==team&&!masked(a))
 const mine=side=>side.caller.team===game.player().team
 const seats=(list)=>list.reduce((bits,a)=>bits|1<<a.netId,0)

 function hush(){
   rotor?.stop();rotor=null
   for(const node of engines.values())node?.stop()
   engines.clear()
   for(const node of blades.values())node?.stop()
   blades.clear()
   for(const tone of tones.values())tone?.stop()
   tones.clear()
 }
 function clear(){
   for(const side of sides)if(side)retire(side)
   sides=sides.map(()=>null);hounds.length=0
   hush();fx.clear();rideFX.clear();crewFX.clear();jobFX.clear()
 }
 // teams is how many sides there are. order turns a shared side into a local one.
 function reset(isGuest=false,order=team=>team,teams=2){
   clear();people=new Map();guest=isGuest;wire=order;sides=Array(teams).fill(null)
 }
 // Have the streaks that this match can bring ready to draw. Once per district.
 const readied=new Set()
 function warm(place,view,draw){
   const kinds=[...new Set(game.actors().filter(a=>!a.noCall).map(callOf))].filter(k=>isJob(k)&&!readied.has(place+':'+k)||k===GETAWAY&&!readied.has(place+':'+k))
   if(!kinds.length)return
   for(const k of kinds)readied.add(place+':'+k)
   jobFX.warm(kinds,view,game.actors()[1],draw)
 }
 // A qualifying KO is personal, and never comes from the call itself.
 function kill(a,b,assisted){
   // The real face comes back with the knock-out, before the fall.
   if(masked(b))finish(b.team)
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
 // Practice: ready at once, with no KOs needed.
 function charge(a){if(eligible(a))Object.assign(record(a),{progress:callKills,wait:0})}
 function earned(a,rec){
   rec.wait=1.2+Math.random()*1.8
   if(a!==game.player())return
   game.cue('ready')
   game.message(calls[callOf(a)].name+' READY',1.7)
 }
 // Why this call cannot go ahead right now. Nothing is ever charged for asking.
 function refusal(a,kind=callOf(a)){
   if(kind===UNDERCOVER)return rivals(a.team).some(b=>!b.dead)?null:'NO RIVAL TO COPY'
   if(kind===BACKUP)return lineFor(a)?null:'NO ROOM FOR A SHIELD LINE\nFIND SOME SPACE'
   if(isJob(kind))return jobs.refusal(a,kind)
   const {item}=calls[kind]
   if(!item)return null
   return game.payload.problem(a,item)||(fliers.reachable(a,rivals(a.team).filter(b=>!b.dead))?null:'NO TARGET IN REACH')
 }
 const lineFor=a=>placeLine(a,game.heading(a),rivals(a.team).filter(b=>!b.dead),(p,b)=>game.sight(p,b),{free:game.free,floor:game.floor,clear:game.clear,people:game.actors,indoors:game.indoors})
 const deny=(a,why)=>{if(a===game.player()){game.cue('denied');game.message(why+'\nCALL KEPT',1.7)}}
 // Returns 'none', 'busy' or 'called'. Only a completed call spends the charge.
 // A guest says which of its crew's calls it chose. Anything else is ignored.
 function call(a,choice){
   if(crewOptions(a.faction).includes(choice))a.streakCall=choice
   if(!ready(a)||a.dead||a.hp<=0)return 'none'
   if(sides[a.team]){
     if(a===game.player()&&sides[a.team].caller!==a){
       game.cue('denied')
       game.message(calls[callOf(a)].name+' ALREADY ACTIVE\nCALL KEPT',1.4)
     }
     return 'busy'
   }
   const kind=callOf(a),why=refusal(a,kind)
   if(why){deny(a,why);record(a).wait=3;return 'none'}
   sides[a.team]={kind,caller:a,live:false,age:0,wait:hacked(a.team)?hackDelay:0}
   // The shield line is fixed now, while the caller is still looking down it.
   if(kind===BACKUP)sides[a.team].line=lineFor(a)
   dialling(sides[a.team])
   return 'called'
 }
 function dialling(side){
   const {cue}=calls[side.kind],a=side.caller
   if(a===game.player())game.message(side.wait?'LINE HACKED\nHOLD ON…':cue==='radio'?'CALLING IT IN…':'ON THE PHONE…',delayOf(side))
   game.cue(cue,a===game.player()?null:a,{level:side.kind===1?.65:.42,radius:6})
 }
 function announce(side){
   const own=mine(side),{name}=calls[side.kind]
   // Rivals are never told about someone among them in disguise.
   if(side.kind===UNDERCOVER){if(own)game.message(side.caller===game.player()?name+'\nYOU ARE '+game.nameOf(side.alias):name,1.7);return}
   if(side.kind>=GETAWAY){
     const [ours,theirs]=jobWords(side)
     game.message(own?ours:theirs,1.9)
     return
   }
   if(side.kind>=BACKUP){game.message(own?name+(side.kind===BACKUP?'\nTAKING POSITION':'\nIN FLIGHT'):side.kind===BACKUP?'POLICE BACKUP\nSHIELD LINE':'RIVAL DRONE\nKEEP MOVING',1.7);return}
   const below=side.kind===0&&game.indoors()
   game.message(own?name+(below?'\nUNDERGROUND · RADAR ONLY':side.kind===0&&game.sheltered(game.player())?'\nOVERHEAD':''):below?'RIVAL RADAR SWEEP':side.kind===0?'RIVAL HELICOPTER\nGET UNDER COVER':side.kind===1?'RIVAL DOGS LOOSE':side.kind===6?'ENEMY BIKE\nTAKE COVER':'SIGNAL JAMMED',1.7)
   if(side.kind===8)game.cue('jam',null,{level:own?.24:.42})
 }
 // What each side is told as a job starts.
 function jobWords(side){
   const {kind,job}=side,mark=job?.target,name=mark?game.nameOf(mark):'',me=mark===game.player()
   return {[GETAWAY]:['THE GETAWAY',side.bike?.form.car?'DRIVE-BY\nGET OFF THE STREET':'DRIVE-BY\nTAKE COVER'],16:['WALL OF SOUND','WALL OF SOUND\nSMASH THE AMPS'],[RIDE]:['RIDE OUT','RIDE OUT\nWATCH YOUR BAG'],
     [DARK]:['LIGHTS OUT','LIGHTS OUT\nSTAY CLOSE'],[TOW]:['TOW JOB\nROAD BLOCKED','ROAD BLOCKED\nFIND A WAY ROUND'],[BOOM]:['BOOM CAR','BOOM CAR\nSMASH THE SPEAKERS'],
     [CLEANER]:['THE CLEANER\nHUNTING '+name,me?'THE CLEANER IS COMING\nWATCH YOUR BACK':'CLEANER ON THE STREET'],[SAFE]:['SAFE HOUSE OPEN\nHEAL AND RESTOCK','RIVAL SAFE HOUSE'],
     [HACK]:['HACKED\nTHEIR MAP IS FAKE','MAP HACKED\nTRUST YOUR EYES'],[ARMED]:['ARMED RESPONSE\nMOVE UP BEHIND THEM','SHIELDS ADVANCING\nGET ROUND THEM'],
     [BOUNTY]:['BOUNTY ON '+name+'\n£150',me?'THERE IS A BOUNTY ON YOU\nLAST 20 S FOR £150':'BOUNTY ON '+name]}[kind]
 }
 const delayOf=side=>calls[side.kind].delay+(side.wait||0)
 function golive(side){
   side.live=true;side.age=0
   const a=side.caller
   if(!guest){
     const rec=record(a)
     rec.progress=0
   }
   if(side.kind===UNDERCOVER)goUnder(side)
   else if(side.kind===BACKUP)game.cue('vanArrive',side.line.van||side.line,{level:side.line.van?.7:0,radius:14})
   else if(isDrone(side.kind)&&!guest)side.drone=fliers.make(a,calls[side.kind].item,{x:a.x,z:a.z,y:(a.y||0)+1.35,upper:game.storeys()?a.upper:game.decks()&&a.upper,heading:game.heading(a)})
   if(side.kind===0){
     // Come in ahead of the caller, a little to one side, so it can be seen.
     const h=game.heading(a),dx=sin(h),dz=cos(h)
     Object.assign(side,{x:min(9,max(-9,a.x+dx*13)),z:min(44,max(-44,a.z+dz*13)),angle:atan2(dz,dx)-.3,seen:new Map(),marks:[],inside:new Set(),scan:0,sweep:0})
   }else if(side.kind===1&&!guest)side.dogs=[-1,1].map((s,i)=>{
     const at=game.place(a,s*.8)
     return {dog:true,index:i,side,team:a.team,...at,upper:floorIn(at.upper),fort:false,chute:0,riding:false,human:false,air:0,duck:0,prone:0,slope:0,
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
     game.dogShout?.(a)
   }
   if(isRide(side.kind)){
     side.bike.owner=a
     game.cue('bikeStart',side.bike,{level:.75,radius:14,rate:side.bike.form.car?.7:1})
     if(side.kind===6)game.shout?.(a,sendOff)
   }
   side.ping=0
   announce(side)
 }
 function finish(team){
   const side=sides[team]
   sides[team]=null
   retire(side)
 }
 // Everything a call leaves in the world goes with it.
 function retire(side){
   side.phones?.clear()
   if(side.alias)game.guise(side.caller,null)
   if(side.wall)game.unblock(side.wall)
   if(side.solid)game.unblock(side.solid)
   if(side.job)jobs.retire(side.job)
   side.alias=side.wall=side.solid=null
 }
 // Undercover. Appearance only: the seat, score, team and stash rights stay put.
 function pickAlias(a){
   const near=rivals(a.team).filter(b=>!b.dead).map(b=>({b,score:flat(a,b)+(game.sight(a,b)?0:60)})).sort((p,q)=>p.score-q.score)
   return near[0]?.b||null
 }
 function goUnder(side){
   const a=side.caller
   side.alias??=pickAlias(a)
   if(!side.alias)return
   if(!side.puffed)veil(side)
   game.guise(a,side.alias)
   // Whatever the other side was following is lost with the change.
   for(const other of against(a.team)){
     other.seen?.delete(a);other.inside?.delete(a);other.phones?.delete(a)
     if(other.marks)other.marks=other.marks.filter(m=>m.a!==a)
   }
   for(const dog of hounds)if(dog.target===a)dog.target=null
 }
 function veil(side){
   side.puffed=true
   crewFX.veil(side.caller,game.time(),side.caller===game.player())
   game.cue('veil',side.caller===game.player()?null:side.caller,{level:.6,radius:10})
 }
 // Call for Backup. The van and the line are solid for everyone, both ways.
 function backup(side){
   const {line,age}=side
   for(const [at,name,level] of [[1.22,'vanDoors',.6],[1.75,'boots',.6],[2.4,'boots',.5],[formTime-.24,'shields',.75],[formTime+holdTime+.1,'boots',.5],[formTime+holdTime+2.3,'vanDoors',.6],[formTime+holdTime+2.66,'vanLeave',.7]]){
     if(age<at||side.heard>=at)continue
     side.heard=at
     if(age-at<.5&&(line.van||!name.startsWith('van')))game.cue(name,name.startsWith('van')?line.van:line,{level,radius:12})
   }
   if(barrierUp(age)!==!!side.wall){
     if(side.wall){game.unblock(side.wall);side.wall=null}
     else side.wall=game.block(barrierBoxes(line))
   }
   if(vanParked(line,age)!==!!side.solid){
     if(side.solid){game.unblock(side.solid);side.solid=null}
     else side.solid=game.block(vanBoxes(line))
   }else if(line.van&&!side.solid&&!guest){
     // On the move it nudges people out of the way and never through a wall.
     const p=vanPlace(line,age),c=Math.cos(line.heading),s=Math.sin(line.heading)
     for(const a of game.actors())if(!a.dead&&Math.abs((a.y||0)-line.y)<1.5&&inside(a,p,line.heading,.42)){
       const out=((a.x-p.x)*c-(a.z-p.z)*s>=0?1:-1)*.09
       game.shift(a,c*out,-s*out,0)
     }
   }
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
   for(const s of b.form.car?[-1.6,-.5,.6,1.7]:[-.6,.6])jobFX.burst({x:b.x+sin(b.heading)*s,y:b.y,z:b.z+cos(b.heading)*s})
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
 function hurt(dog,value,by){
   if(guest||dog.hp<=0)return false
   if(dog.tough){jobs.hurt(dog,value,by,sides[dog.team]?.age||0);return true}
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
   for(const team of sides.keys()){
     const side=sides[team]
     if(!side)continue
     const {length,item}=calls[side.kind],delay=delayOf(side)
     side.age+=dt
     // The smoke starts just before the change of clothes.
     if(side.kind===UNDERCOVER&&!side.live&&!side.puffed&&side.age>=delay-.22&&!side.caller.dead)veil(side)
     if(!side.live){
       // A caller cut off mid-call keeps the charge for the next life.
       if(!guest&&side.caller.dead){
         if(side.caller===game.player())game.message('CALL CUT OFF',1)
         sides[team]=null
       }else if(!guest&&side.age>=delay-1e-6){
         // The bag is checked again and one grenade leaves it as the drone does.
         const why=side.kind===UNDERCOVER&&!(side.alias=pickAlias(side.caller))?'NO RIVAL TO COPY':item?refusal(side.caller,side.kind)||(game.payload.spend(side.caller,item)?null:'NOTHING TO LOAD'):null
         if(why){
           sides[team]=null
           deny(side.caller,why);record(side.caller).wait=3
         }
         else if(isJob(side.kind)){
           // The caller may have moved since dialling, so look for room again.
           if(side.job=jobs.begin(side))golive(side)
           else{
             sides[team]=null
             deny(side.caller,jobs.refusal(side.caller,side.kind)||'NO ROOM');record(side.caller).wait=3
           }
         }
         else if(!isRide(side.kind)||(side.bike=arrive(side)))golive(side)
         else{
           // Nowhere safe to pull up. The charge stays with the caller.
           if(side.caller===game.player())game.message(side.kind===6?'NO ROOM FOR A BIKE\nCALL KEPT':'NO WAY IN FOR THE CAR\nCALL KEPT',1.6)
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
     else if(side.kind===UNDERCOVER){if(side.caller.dead)finish(team)}
     else if(side.kind===BACKUP)backup(side)
     else if(isJob(side.kind)){if(!jobs.step(side,dt,guest)&&!guest)finish(team)}
     else if(isDrone(side.kind)){
       if(guest)fliers.glide(side.drone,dt)
       else if(!fliers.step(side.drone,rivals(team).filter(a=>!a.dead),dt))finish(team)
     }
     else if(isRide(side.kind)){
       if(guest)riders.glide(side.bike,dt)
       else if(side.bike.hp>0){riders.step(side.bike,dt);if(side.bike.form.car)jobs.shove(side.bike)}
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
   else if(side?.live&&side.job&&side.kind!==SAFE)hounds.push(...side.job.bodies.filter(b=>b.hp>0))
   if(!guest&&game.tactics())for(const a of game.actors()){
     if(a.human||a===game.player()||!ready(a)||a.dead)continue
     const rec=record(a)
     rec.wait-=dt
     if(rec.wait<=0){
       rec.wait=1
       // Bots have no favourite. Each charge goes on any of their crew's calls,
       // starting anywhere in the list and moving on if one cannot go ahead.
       if(!sides[a.team]){const own=crewOptions(a.faction),from=Math.floor(Math.random()*own.length);own.some((k,i)=>call(a,own[(from+i)%own.length])==='called')}
     }
   }
 }
 // A saloon where one fits. Elsewhere the same crew come on a moped.
 function arrive(side){
   const a=side.caller
   if(side.kind===6)return riders.enter(a)
   return !game.indoors()&&!game.storeys()&&riders.enter(a,forms.car)||riders.enter(a,forms.moped)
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
     node?.move(b,.5,11,open?1:.42,(b.form.car?.46:.69)+(b.form.car?.5:.9)*min(1,Math.abs(b.speed)/11))
   }
   for(const [b,node] of engines)if(!sides.some(s=>s?.live&&s.bike===b&&b.hp>0)){node?.stop();engines.delete(b)}
 }
 // The drone's blades climb with its speed and sound dull behind cover.
 function buzz(){
   const me=game.player(),up=sides.flatMap(s=>s?.live&&s.drone?[s.drone]:[])
   for(const d of up){
     let node=blades.get(d)
     if(!node?.active){node=game.loop('droneRotor');blades.set(d,node)}
     node?.move(d,.42,7,game.sky({x:me.x,z:me.z,upper:me.upper},(d.x-me.x)/max(.01,flat(d,me)),(d.z-me.z)/max(.01,flat(d,me)),(d.y-game.eyeHeight(me))/max(.01,flat(d,me)),game.eyeHeight(me),true)>flat(d,me)-.1?1:.4,.92+.24*min(1,d.speed/8))
   }
   for(const [d,node] of blades)if(!up.includes(d)){node?.stop();blades.delete(d)}
 }
 // One rotor covers both sides. It follows the nearest helicopter.
 function sound(){
   phones();motors();buzz()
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
   fx.update(now,shown,hounds.filter(d=>!d.bike&&!d.tough),game.player().team,reduced,game.daylight())
   rideFX.update(now,hounds.filter(d=>d.bike&&d.form===forms.bike),game.player().team,reduced,game.daylight())
   const live=sides.filter(s=>s?.live)
   crewFX.update(now,live.filter(s=>s.line).map(s=>({...s.line,age:s.age})),live.filter(s=>s.drone).map(s=>s.drone),game.player().team,reduced,game.daylight(),game.floor)
   // Models are put together while the caller is still on the phone.
   for(const s of sides)if(s&&!s.live)jobFX.prepare(s.kind)
   const me=game.player()
   jobFX.update(now,live.filter(s=>s.job),hounds.filter(d=>d.bike&&d.form!==forms.bike),seenBy(),{team:me.team,reduced,day:game.daylight(),dark:darkness(),eye:game.eyeHeight,me,free:p=>game.free(p.x,p.z,me.upper),
     open:game.indoors()?null:p=>game.free(p.x,p.z,me.upper)&&game.sight(me,{...me,x:p.x,z:p.z})})
   sound()
 }

 // Rivals picked out in the world for the local player's side.
 function seenBy(){
   const me=game.player(),side=sides[me.team],list=[]
   if(!side?.live||me.dead)return list
   if(side.kind===DARK){for(const a of rivals(me.team))if(!a.dead&&flat(a,me)<=outlineReach&&game.sight(me,a))list.push({a,colour:0x4dffb0})}
   else if(side.kind===BOOM)for(const a of side.job.seen.keys())if(!a.dead&&!masked(a))list.push({a,colour:0xd77bff})
   if(side.kind===BOUNTY){const a=side.job.target;if(!a.dead&&!masked(a)&&!side.job.settled&&game.sight(me,a))list.push({a,gold:true})}
   return list
 }
 // How far the lights are down, from 0 to 1, for either side.
 function darkness(){
   let most=0
   for(const s of sides)if(s?.live&&s.kind===DARK)most=max(most,ease(s.age,0,.45)*(1-ease(s.age,calls[DARK].length-.7,calls[DARK].length)))
   return {amount:most,torch:against(game.player().team).some(s=>s.live&&s.kind===DARK)}
 }
 const dimmed=team=>against(team).some(s=>s.live&&s.kind===DARK)
 function hacked(team){return against(team).some(s=>s.live&&s.kind===HACK)}
 // False dots for a hacked map, and false leads for the bots reading it.
 const fakes=team=>against(team).find(s=>s.live&&s.kind===HACK)?.job.fakes||null
 const decoy=a=>{const list=fakes(a.team);return list?list[a.netId%list.length]:null}
 // The first shield or car between a shot and wherever it was going.
 function screen(a,height,dx,dy,dz,reach){
   let best=null
   for(const b of hounds)if(b.team!==a.team&&(shielded(b,dx,dz)||b.form?.car)){
     const d=boxHit(b,a,height,dx,dy,dz,best?best.d:reach)
     if(d!==null)best={d,b}
   }
   return best
 }
 // What the local player's own side may see on the map.
 function spot(a){
   const side=sides[game.player().team]
   if(!side?.live||a.dead)return null
   if(side.job){
     if(masked(a))return null
     if(side.job.seen.get(a)>game.time())return a
     return side.job.mark?.a===a&&side.job.mark.until>game.time()?side.job.mark:null
   }
   if(side.seen?.get(a)>game.time())return a
   return side.marks?.find(m=>m.a===a&&m.until>game.time())||null
 }
 const jammed=team=>{
   return against(team).some(other=>other.live&&other.kind===8&&other.age<jamSeconds)
 }
 function threat(a,limit=8.5){
   let best=limit,pick=null
   for(const dog of hounds)if(!dog.bike&&!dog.tough&&dog.team!==a.team&&flat(a,dog)<best&&Math.abs((a.y||0)-dog.y)<1.6){best=flat(a,dog);pick=dog}
   if(pick)return pick
   // Half the crew return fire at a bike in the open. The rest stay on people.
   for(const b of hounds)if((b.bike||b.tough&&b.kind!==TOW&&b.kind!==ARMED)&&b.team!==a.team&&(a.n%2===0||flat(a,b)<7)&&flat(a,b)<19.5&&
     !rivals(a.team).some(c=>!c.dead&&flat(a,c)<min(7.8,flat(a,b)*.6)))return b
   return null
 }
 // The mobile comes up as soon as the call starts and is away when it lands.
 function phone(a){
   const side=sides[a.team]
   if(!side||side.live||side.caller!==a||a.dead)return null
   const {name}=calls[side.kind],delay=delayOf(side)
   return {amount:ease(side.age,0,.2)*(1-ease(side.age,delay-.17,delay)),age:side.age,kind:side.kind,name}
 }
 function status(a){
   const side=sides[a.team],own=eligible(a)
   if(!own&&!side)return null
   const standing=side?.live&&side.kind===BACKUP
   const note=standing?side.age<formTime?'TAKING POSITION':side.age<formTime+holdTime?'':'STANDING DOWN':side?.live&&side.drone?side.drone.dropped?'PAYLOAD AWAY':'IN FLIGHT':''
   const solo=side?.job?.bodies.length===1&&side.kind!==SAFE?side.job.bodies[0]:side?.bike,whole=calls[side?.kind]?.shown||calls[side?.kind]?.length
   const active=side?.live?{name:calls[side.kind].name,note,left:side.drone?null:standing?max(0,min(holdTime,formTime+holdTime-side.age)):max(0,whole-side.age),length:standing?holdTime:whole,health:solo?solo.hp/(solo.full||solo.form.health):null}:null
   return {name:own?calls[callOf(a)].name:calls[side.kind].name,progress:own?record(a).progress:0,own,ready:ready(a),
     calling:!!side&&!side.live&&side.caller===a,active}
 }

 // The other side's bike. Its health only shows with a clear view close by.
 function rivalBike(a){
   const side=against(a.team).filter(s=>s.live&&s.bike?.hp>0).sort((p,q)=>flat(p.bike,a)-flat(q.bike,a))[0],b=side?.bike
   if(!b)return null
   const near=flat(a,b)<=readoutRange&&!a.dead&&game.sight(a,b)
   return {left:max(0,calls[side.kind].length-side.age),health:near?b.hp/b.form.health:null,bike:near?b:null,car:!!b.form.car}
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
     else if(isRide(side.kind))row[4]=riders.pack(side.bike)
     else if(isJob(side.kind))row[4]=jobs.pack(side)
     else if(side.kind===UNDERCOVER)row[4]=[side.alias.netId]
     else if(side.kind===BACKUP)row[4]=packLine(side.line)
     else if(isDrone(side.kind))row[4]=fliers.pack(side.drone)
     else row[4]=[seats([...side.phones.keys()]),marks(game.time())]
     return row
   }
   const local=sides.map((_,i)=>sides[wire(i)])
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
   if(data.sides.length!==sides.length)return
   const rows=data.sides.map((_,i)=>data.sides[wire(i)])
   rows.forEach((row,team)=>{
     let side=sides[team]
     if(!row){
       if(side&&!side.live&&side.caller===game.player())game.message('CALL CUT OFF',1)
       if(side?.bike&&side.live){
         // Gone before its time means it was wrecked.
         if(side.age<calls[side.kind].length-.35)wreck(side.bike);else vanish(side.bike)
       }
       if(side?.job&&side.live&&side.age<calls[side.kind].length-.5)jobs.broken(side)
       if(side)finish(team)
       return
     }
     const [kind,id,live,age,state]=row,caller=bySeat(id)
     if(!caller)return
     // Another call can follow in the same packet interval.
     if(!side||side.caller!==caller||side.kind!==kind||side.live&&!live||age<side.age-1.5){
       if(side)finish(team)
       side=sides[team]={kind,caller,live:false,age,wait:!live&&hacked(team)?hackDelay:0}
       if(!live)dialling(side)
     }
     if(live&&!side.live){
       if(isRide(kind))side.bike=riders.unpack(null,state,team,bySeat)
       else if(isJob(kind)){side.age=age;jobs.unpack(side,state,bySeat)}
       else if(kind===UNDERCOVER)side.alias=bySeat(state[0])
       else if(kind===BACKUP)side.line=unpackLine(state)
       else if(isDrone(kind)){
         side.drone=fliers.unpack(null,state,caller,calls[kind].item)
         if(caller===game.player())game.payload.spend(caller,calls[kind].item)
       }
       golive(side);side.dogs=kind===1?[]:undefined}
     side.age=age
     if(!live)return
     if(kind===UNDERCOVER||kind===BACKUP)return
     if(isJob(kind)){jobs.unpack(side,state,bySeat);return}
     if(isDrone(kind))fliers.unpack(side.drone,state,caller,calls[kind].item)
     else if(isRide(kind))riders.unpack(side.bike,state,team,bySeat)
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
       Object.assign(dog,{nx:x,ny:y,nz:z,nh:heading,hp,mode:next,clock,upper:game.storeys()?upper:!!upper})
     })
   })
 }
 return {charge,reset,warm,clear,kill,call,refusal,masked,deny,step,update,spot,jammed,threat,hacked,fakes,decoy,dimmed,screen,status,rivalBike,phone,ready,eligible,hurt,hounds,
   snapshot:snapshotState,restore,get sides(){return sides},progress:a=>record(a).progress}
}
