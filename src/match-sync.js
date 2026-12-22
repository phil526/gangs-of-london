// Host and peers use world seat IDs even though every renderer puts its own
// character first. Only the host advances bots, objectives and the match clock.
import {extraReplay,playerRespawn} from './replay.js'
import {defenderDelay} from './stash-returns.js'
import {kit,MELEE,GRENADE} from './kit.js'
import {matchCapacity,supplyCap,supplyTypes} from './progression.js'
import {teamSize} from './factions.js'
import {validSupport,calls} from './support.js'
import {validMark} from './squad.js'
import {validTurf} from './turf.js'
import {validRows} from './attachments.js'
import {handling} from './perks.js'
// Fastest a stunned guest may still stagger, in metres per second.
const stunnedPace=4.1
const round=n=>Math.round(n*1000)/1000
const maxEvents=256
const inRange=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi
const index=(n,count)=>Number.isInteger(n)&&n>=0&&n<count
function dense(row,test){
 for(const value of row)if(!test(value))return false
 return true
}
const validRow=(r,length)=>Array.isArray(r)&&r.length===length&&dense(r,n=>inRange(n,-1e6,1e6))
const validMove=m=>(validRow(m,10)||(validRow(m,11)&&kit[m[8]]?.throwable&&inRange(m[10],0,1)))&&inRange(m[0],0,.01001)&&Math.hypot(m[1],m[2])<=11*m[0]+.00001&&
  inRange(m[3],0,1)&&inRange(m[4],0,1.2)&&Math.abs(m[6])<=1.28&&index(m[7],2)&&index(m[8]+1,kit.length+1)&&index(m[9]+1,kit.length+1)
// Parallel arrays preserve the movement and actor rows for older peers.
function validParallel(values,count){
 if(values===undefined)return true
 if(!Array.isArray(values)||values.length!==count)return false
 for(const value of values)if(!inRange(value,0,1))return false
 return true
}
const throwables=supplyTypes
const stockRow=v=>Array.isArray(v)&&(v.length===3||v.length===throwables.length)&&dense(v,n=>index(n,supplyCap+1))
const expand=row=>throwables.map((_,i)=>row?.[i]??0)
function validStock(stock){
 if(!stockRow(stock))return false
 // Old rooms advertised both the free frag and tactical capacities.
 if(stock.length===3)return stock[1]>=2&&stock[0]!==2&&stock[2]!==2&&
   (stock[0]||stock[2])&&!(stock[0]===1&&stock[2]===1)
 // The loadout has one free grenade type. All other types must be paid.
 return stock.filter(Boolean).length===1&&(stock[1]?stock[1]>=2:!stock.includes(2))
}
function validEffect(v,limit){
 if(v===undefined)return true
 return Array.isArray(v)&&v.length===10&&dense(v,t=>inRange(t,0,limit+5))
}
const validExtra=stockRow

export function validSnapshot(s){
 // Deathmatch has no clock, so its matches can run for as long as they need.
 const limit=s?.scores?.length===10?36000:241
 if(!s||!inRange(s.time,0,limit)||!inRange(s.clock,0,240)||!(validRow(s.scores,2)||validRow(s.scores,10))||
   !s.scores.every(n=>index(n,101))||!Array.isArray(s.people)||s.people.length!==10||
   !validParallel(s.prone,s.people.length)||!validEffect(s.gas,limit)||!validEffect(s.flash,limit)||s.support!==undefined&&!validSupport(s.support)||!Array.isArray(s.events)||s.events.length>maxEvents||s.quiet!==undefined&&!index(s.quiet,1024)||s.turf!==undefined&&!validTurf(s.turf))return false
 for(const p of s.people){
   if(!validRow(p,20)||!inRange(p[0],-60,60)||!inRange(p[1],-10,15)||!inRange(p[2],-60,60)||
      !inRange(p[4],0,1)||!inRange(p[5],0,1.2)||!inRange(p[8],0,100)||!inRange(p[9],0,playerRespawn+defenderDelay)||
      !index(p[12],1e5)||!index(p[13],1e6)||!p.slice(16).every(n=>index(n,1e5)))return false
 }
 let kills=0
 const validEvents=dense(s.events,e=>{
   if(!Array.isArray(e)||!index(e[1],10))return false
   switch(e[0]){
     case 0:
       if(e[3]===0)kills++
       return validRow(e,4)&&index(e[2],10)&&inRange(e[3],0,100) // hit
     case 1:return validRow(e,6)&&index(e[2],kit.length)&&Math.abs(e[4])<=1.28&&inRange(e[5],0,1) // action, aim or throw power
     case 2:return validRow(e,9)&&index(e[8],2*kit.length) // tracer, a miss and the weapon
     default:return false
   }
 })
 if(!validEvents)return false
 if(s.killHelpers!==undefined){
   if(!Array.isArray(s.killHelpers)||s.killHelpers.length!==kills)return false
   let at=0
   for(const [kind,killer,victim,hp] of s.events)if(kind===0&&hp===0){
     const bits=s.killHelpers[at++]
     const side=s.scores.length===10?0:killer<5?31:992
     if(!index(bits,1024)||(bits&~side)||(bits&(1<<killer))||(bits&(1<<victim)))return false
   }
 }
 if(s.killHeads!==undefined){
   if(!Array.isArray(s.killHeads)||s.killHeads.length!==kills)return false
   for(const head of s.killHeads)if(typeof head!=='boolean')return false
 }
 if(s.killSupport!==undefined&&(!Array.isArray(s.killSupport)||s.killSupport.length!==kills||
    !s.killSupport.every(v=>typeof v==='boolean')))return false
 if(s.killPoints===undefined)return true
 if(!Array.isArray(s.killPoints)||s.killPoints.length!==kills)return false
 for(const points of s.killPoints)if(!index(points,3))return false
 return true
}

export function matchSync(info,actors,chosen=()=>GRENADE){
 const {room,hosting,seat}=info
 const world=[]
 for(const a of actors)world[a.netId]=a
 const self=world[seat]
 const guest=!hosting
 let sequence=0,pending=[],moves=[],prone=[],power=[],over=[],marked=null,extra=null,parts=null,elapsed=0,events=[],killPoints=[],killHeads=[],killHelpers=[],killSupport=[],buttons=0,chosenCall
 function seats(ids){
   for(const a of actors){
     a.human=ids.includes(a.netId)
     if(!a.human&&a.remote){
       a.remote=null
       a.air=0
       a.prone=a.targetProne=0
       a.route=null
       a.roaming=false
     }
   }
 }
 seats(info.seats)
 function life(a){
   a.life++
   a.air=0
   a.prone=a.targetProne=0
   a.targetPose=null
   if(a===self){
     pending=[];moves=[];prone=[];power=[];over=[];marked=null;buttons=0
   }
   if(hosting&&a.human&&a!==self){
     // Bought grenades last for the round. Only the free kit refills.
     const {extra,parts}=a.remote||{}
     a.remote={queue:[],budget:.12,extra,parts,elapsed:0,last:kit.map(()=>-Infinity),
       spent:kit.map(()=>0),ready:kit.map(()=>0),swap:0,ack:0,queued:0}
     a.cd=0
   }
 }
 // The guest predicts its own movement immediately. Retain only unacknowledged
 // steps for reconciliation against host collision and respawn decisions.
 function move(dt,dx,dz,low,height,yaw,pitch,aim,shot,refill,flat=0,force=0,climb=false){
   moves.push([dt,dx,dz,low,height,yaw,pitch,+!!aim,shot,refill])
   prone.push(round(flat))
   power.push(round(force))
   over.push(+!!climb)
 }
 function supply(counts){extra=counts.some(Boolean)?[...counts]:null}
 function fitParts(rows){parts=rows.length?rows:null}
 // A guest's gun as its crew and parts make it handle.
 const tuned=(a,slot)=>handling(slot,a.faction,a.remote.parts?.find(row=>row[0]===slot)?.[1]||0)
 function button(bit,call){buttons|=bit;if(call!==undefined)chosenCall=call}
 // A marker for the bots on this side: a place, and the rival there if any.
 function mark(row){marked=row.map(round);buttons|=8}
 // What the host believes a guest still has of one grenade type.
 function stockLeft(a,slot){
   const r=a.remote,i=throwables.indexOf(slot)
   if(!r||i<0)return 0
   return Math.max(0,(r.stock?.[i]??(slot===GRENADE?2:0))-r.spent[slot])+(r.extra?.[i]||0)
 }
 // One more of a type, up to what a life normally starts with.
 function giveStock(a,slot){
   const r=a.remote,i=throwables.indexOf(slot),full=r?.stock?.[i]??(slot===GRENADE?2:0)
   if(!r||i<0||stockLeft(a,slot)>=Math.max(full,2))return
   if(r.spent[slot]>0&&full)r.spent[slot]--
   else if(r.extra)r.extra[i]++
 }
 function takeStock(a,slot){
   const r=a.remote,i=throwables.indexOf(slot)
   if(!stockLeft(a,slot))return false
   if(r.spent[slot]<(r.stock?.[i]??(slot===GRENADE?2:0)))r.spent[slot]++
   else r.extra[i]--
   return true
 }
 function receive(seat,packet){
   const a=world[seat],r=a?.remote
   if(!r||!packet||packet.life!==a.life||!index(packet.id,1e6)||packet.id<=r.queued||
     !index(packet.buttons,16)||(packet.buttons&8)&&!validMark(packet.mark)||packet.parts!==undefined&&!validRows(packet.parts)||packet.call!==undefined&&!Object.hasOwn(calls,packet.call)||!Array.isArray(packet.moves)||packet.moves.length>32||!validParallel(packet.over,packet.moves.length)||
     !validParallel(packet.prone,packet.moves.length)||!validParallel(packet.power,packet.moves.length)||
     packet.extra!==undefined&&!validExtra(packet.extra)||packet.stock!==undefined&&!validStock(packet.stock)||
     !dense(packet.moves,validMove)||r.queue.length>=24)return
   r.queued=packet.id
   r.queue.push(packet)
 }
 function advance(a,dt,shift,action,use,summon,order){
   const r=a.remote
   r.budget=Math.min(.5,r.budget+dt)
   // Limit catch-up after a stall. Positions, hits, pickups, and scores
   // are never supplied by clients. Every move passes local collision.
   while(r.queue.length){
     const p=r.queue[0]
     const cost=p.moves.reduce((n,m)=>n+m[0],0)
     if(r.budget<cost-1e-6)break
     r.ack=p.id;r.queue.shift();r.budget-=cost
     // Fix the bought stock on the first packet of a round. Later claims,
     // including those after a respawn, cannot add to it.
     r.extra??=expand(p.extra)
     // The same goes for gun parts: the first list stands for the round.
     r.parts??=p.parts||[]
     if(a.dead){
       if((p.buttons&1)&&!r.skipped){r.skipped=true;a.dead=Math.max(.001,a.dead-extraReplay)}
       continue
     }
     // The guest owns its save. The host counts every throw. A collected
     // three-pack refills its slot once, even when announced repeatedly.
     if(p.stock){
       if(!r.stock){
         r.stock=expand(p.stock)
         r.upgraded=r.stock.map(v=>v===3)
         r.legacy=p.stock.length===3
       }else if(r.legacy===(p.stock.length===3))throwables.forEach((slot,i)=>{
         if(p.stock[i]===3&&!r.upgraded[i]){
           if(!r.legacy)r.stock.fill(0)
           r.stock[i]=3
           r.upgraded[i]=true
           r.spent[slot]=0
         }
       })
     }
     for(const [i,[step,x,z,duck,air,yaw,pitch,aim,shot,refill,strength]] of p.moves.entries()){
       r.elapsed+=step
       // Only accept a completed reload after enough input time has elapsed.
       if(refill>=0&&!kit[refill].gadget&&r.elapsed-r.last[refill]>=tuned(a,refill).load-.0001)
         r.spent[refill]=0
       r.heading=yaw+Math.PI;r.pitch=pitch;r.aim=aim
       if(a.stunned){
         // A stunned guest can still stagger, but not run or attack.
         const far=Math.hypot(x,z),cap=far>stunnedPace*step?stunnedPace*step/far:1
         shift(a,x*cap,z*cap,step,!!p.over?.[i])
         a.duck=duck;a.air=air;a.prone=p.prone?.[i]??0
         continue
       }
       shift(a,x,z,step,!!p.over?.[i])
       a.duck=duck;a.air=air;a.prone=p.prone?.[i]??0
       if(shot<0||r.ready[shot]>r.elapsed+.0001||r.swap>r.elapsed+.0001)continue
       const item=tuned(a,shot)
       if(shot!==MELEE&&(!item.gadget||item.throwable)){
         const type=throwables.indexOf(shot)
         const capacity=item.throwable?(r.stock?.[type]??(shot===GRENADE?2:0)):item.capacity
         if(r.spent[shot]<capacity)r.spent[shot]++
         else if(item.throwable&&r.extra[type]>0)r.extra[type]--
         else continue
       }
       r.last[shot]=r.elapsed
       r.ready[shot]=r.elapsed+item.delay
       r.swap=r.elapsed+Math.min(item.delay,item.draw??.235,.235)
       a.guard=0
       action(a,shot,yaw,pitch,aim,p.power?.[i]??strength??0)
     }
     if(p.buttons&2)use(a)
     if(p.buttons&4)summon?.(a,p.call)
     if(p.buttons&8)order?.(a,p.mark)
   }
 }
 function correct(p,shift){
   const ack=p[13]
   if(!ack||ack===self.lastAck)return
   self.lastAck=ack
   pending=pending.filter(rec=>rec.id>ack)
   const old={x:self.x,y:self.y,z:self.z,upper:self.upper,fort:self.fort,chute:self.chute}
   locate(self,p)
   for(const [batch,climbs] of [...pending.map(rec=>[rec.moves,rec.over]),[moves,over]]){
     for(const [i,[dt,x,z]] of batch.entries())shift(self,x,z,dt,!!climbs?.[i])
   }
   if(self.upper===old.upper&&self.fort===old.fort&&Math.hypot(self.x-old.x,self.z-old.z,self.y-old.y)<.045)
     Object.assign(self,old)
 }
 function queue(e,points,headshot=false,helpers=0,assisted=false){
   if(!hosting||events.length>=maxEvents)return
   events.push(e.map(round))
   if(e[0]===0&&e[3]===0){killPoints.push(points);killHeads.push(headshot===true);killHelpers.push(helpers);killSupport.push(assisted===true)}
 }
 function event(...e){queue(e)}
 function hit(killerId,victimId,hp,points,headshot,helpers=0,assisted=false){
   // A sliver of health must not round into a lethal hit on the guest.
   queue([0,killerId,victimId,hp>0?Math.max(.001,hp):hp],points,headshot,helpers,assisted)
 }
 function send(dt,state,ended){
   elapsed+=dt
   if(guest){
     if(!buttons&&elapsed<.04&&moves.length<8&&!moves.some(m=>m[8]>=0))return
     const rec={id:++sequence,life:self.life,moves,buttons,stock:throwables.map(i=>i===chosen()?matchCapacity(i):0)}
     if(prone.some(Boolean))rec.prone=prone
     if(power.some(Boolean))rec.power=power
     if(over.some(Boolean))rec.over=over
     if(buttons&8)rec.mark=marked
     if(extra)rec.extra=extra
     if(parts)rec.parts=parts
     if(buttons&4&&chosenCall!==undefined)rec.call=chosenCall
     room.input(rec)
     pending.push(rec)
     if(pending.length>60)pending.shift()
     moves=[];prone=[];power=[];over=[];marked=null;buttons=elapsed=0
     return
   }
   if(elapsed<.05&&!ended&&!events.length)return
   const {time,clock,scores,yaw,pitch,altitude,stash,hall,props,support}=state
   const people=world.map(a=>{
     const {kills,deaths,streak,best}=a.stats
     return [a.x,a.y,a.z,a===self?yaw+Math.PI:a.char.a.rotation.y,a.duck,a===self?altitude:a.air,
       +a.upper,a===self?pitch:a.look,a.hp,a.dead,a.guard,a.stunUntil,a.life,a.remote?.ack||0,+a.fort,a.chute,
       kills,deaths,streak,best].map(round)
   })
   const packet={time,clock,scores:[...scores],people,events,bag:stash?.snapshot(),hall:hall.snapshot(),props:props.snapshot()}
   if(world.some(a=>a.prone))packet.prone=world.map(a=>round(a.prone))
   if(world.some(a=>a.gasUntil>time))packet.gas=world.map(a=>round(a.gasUntil||0))
   if(world.some(a=>a.flashUntil>time))packet.flash=world.map(a=>round(a.flashUntil||0))
   // Keep hit rows compatible with older guests. Only attach a complete
   // list of host-confirmed point gains in lethal event order.
   if(killPoints.length&&!killPoints.includes(undefined))packet.killPoints=killPoints
   if(killHeads.some(Boolean))packet.killHeads=killHeads
   if(killHelpers.some(Boolean))packet.killHelpers=killHelpers
   if(killSupport.some(Boolean))packet.killSupport=killSupport
   if(support)packet.support=support
   if(state.quiet)packet.quiet=state.quiet
   if(state.turf)packet.turf=state.turf.snapshot()
   room.frame(packet,ended)
   events=[];killPoints=[];killHeads=[];killHelpers=[];killSupport=[];elapsed=0
 }
 return {world,guest,flip:seat>=teamSize,stockLeft,takeStock,giveStock,life,seats,move,supply,fitParts,button,mark,receive,advance,correct,event,hit,send}
}

export function locate(a,p){
 // On a stage with several floors this field is the height in metres.
 a.x=p[0];a.y=p[1];a.z=p[2];a.upper=p[6]===0||p[6]===1?!!p[6]:p[6];a.fort=!!p[14];a.chute=p[15]
}
