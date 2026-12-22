// Everything the crew jobs put in the street. The models live in job-cars.js,
// job-people.js and job-props.js, and the light and smoke in job-effects.js. This
// file moves them from what the rules in crew-jobs.js say. Built once, then kept.
import * as T from 'three'
import {SOUND,RIDE,TOW,BOOM,CLEANER,SAFE,HACK,ARMED,DARK,BOUNTY,GETAWAY,arriveTime,safeReach,pulseReach,dropReach,jobCalls} from './crew-jobs.js'
import {daytime} from './job-kit.js'
import {saloon,hatchback,caravan,pickup} from './job-cars.js'
import {oldBoys,scooterPair,roadman,cleaner,officer} from './job-people.js'
import {amps,trolley,hatch,cart,sheets} from './job-props.js'
import {particles,shocks,outlines,holograms,money,halo,zone,blackout} from './job-effects.js'
const {sin,cos,PI,max,min,abs,random,hypot}=Math
const clamp=T.MathUtils.clamp,ease=T.MathUtils.smoothstep,pink=0xff4fa6,purple=0xc86bff
function getaway(){const m=saloon(),crew=oldBoys();m.body.add(crew.g);return {...m,crew}}
const builders={getaway,scooterPair,rider:roadman,amps,caravan,pickup,sheets,boomcar:hatchback,trolley,cleaner,hatch,cart,officer}
// What to have ready before each call comes in.
const parts={[GETAWAY]:['getaway','scooterPair'],[SOUND]:['amps'],[RIDE]:['rider','rider','rider'],[TOW]:['caravan','pickup','sheets'],[BOOM]:['boomcar','trolley'],[CLEANER]:['cleaner'],[SAFE]:['hatch','cart'],[ARMED]:['officer','officer'],[HACK]:['holograms']}

export function crewJobsFX(root){
 const pools=new Map(),used=new Map(),memory=new WeakMap()
 const smoke=particles(root,150,false),sparks=particles(root,190,true),shock=shocks(root),outline=outlines(root),holo=holograms(root,p=>sparks.emit(p)),notes=money(root)
 const halos=[],zones=[],curtain=blackout();let last=null,showers=0,lights=false
 const poolOf=name=>{if(!pools.has(name))pools.set(name,[]);return pools.get(name)}
 function take(name){
   const list=poolOf(name),i=used.get(name)||0;used.set(name,i+1)
   list[i]??=builders[name](i);if(!list[i].g.parent)root.add(list[i].g)
   list[i].g.visible=true;return list[i]
 }
 // Builds one missing model for a call. Returns true while there is more to do.
 function prepare(kind){
   const need=new Map()
   for(const name of parts[kind]||[]){
     if(name==='holograms')return holo.prepare()
     const n=need.get(name)||0,list=poolOf(name);need.set(name,n+1)
     if(!list[n]){list[n]=builders[name](n);list[n].g.visible=false;return true}
   }
   return false
 }
 // Draw everything these calls need once, out of sight, while the match loads. The
 // graphics card then has it ready, so nothing stutters when a call comes in.
 function warm(kinds,view,who,draw){
   const at=view.getWorldDirection(new T.Vector3()).multiplyScalar(8).add(view.position)
   for(const kind of kinds){while(prepare(kind));for(const name of parts[kind]||[])for(const m of pools.get(name)||[]){root.add(m.g);m.g.visible=true;m.g.position.copy(at)}}
   if(kinds.includes(HACK))holo.show(at)
   if(kinds.includes(BOUNTY)){crown(0,{x:at.x,y:at.y-1,z:at.z},0,true,a=>a.y+1.7)}
   if(kinds.includes(SAFE)){if(!zones.length){zones.push(zone(safeReach));root.add(zones[0])}zones[0].visible=true;zones[0].position.copy(at)}
   outline.begin();if(who&&(kinds.includes(DARK)||kinds.includes(BOOM)))outline.show({a:who,colour:0x4dffb0},0);outline.end()
   if(kinds.includes(DARK)){root.add(curtain);curtain.visible=true}
   shock.begin();shock.ground(at,.3,3,pink);shock.front({...at,heading:0},.3,3,pink,1,0);shock.end();notes.end()
   smoke.emit({...at,alpha:.01});sparks.emit({...at,alpha:.01});smoke.update(0);sparks.update(0)
   try{draw()}finally{clear()}
 }
 const place=(m,b)=>{m.g.position.set(b.x,b.y||0,b.z);m.g.rotation.set(0,b.heading,0)}
 const spot=(b,x,y,z)=>{const c=cos(b.heading),s=sin(b.heading);return {x:b.x+x*c+z*s,y:(b.y||0)+y,z:b.z-x*s+z*c}}
 const rough=n=>(random()-.5)*2*n
 // Things about a body that only the picture needs to remember.
 const recall=b=>{if(!memory.has(b))memory.set(b,{hit:b.lastHit,next:0,roll:0,was:b.heading,lift:0,drawn:false});return memory.get(b)}
 function puff(at,n,o={}){for(let i=0;i<n;i++)smoke.emit({x:at.x+rough(o.wide||.15),y:at.y+rough(o.high||.05),z:at.z+rough(o.wide||.15),vx:(o.vx||0)+rough(o.push||.3),vy:(o.vy??.35)+random()*.3,vz:(o.vz||0)+rough(o.push||.3),size:o.size||.35,grow:o.grow??.9,life:(o.life||1.1)*(.7+random()*.6),drag:1.4,alpha:o.alpha||.3,colour:o.colour??0x8b8790})}
 function crackle(at,n,o={}){for(let i=0;i<n;i++)sparks.emit({x:at.x,y:at.y,z:at.z,vx:rough(o.push||2.2)+(o.vx||0),vy:random()*(o.up??2.2)+(o.vy||0),vz:rough(o.push||2.2)+(o.vz||0),size:(o.size||.055)*(.6+random()*.8),life:(o.life||.55)*(.5+random()),drop:8,alpha:1,colour:o.colour??(i%3?0xffb64a:0xfff0c4),floor:o.floor??-99})}
 // Sparks where a round lands, on the side that faces the camera.
 function struck(b,me,colour){
   const r=recall(b);if(b.lastHit===r.hit)return
   r.hit=b.lastHit;const dx=me.x-b.x,dz=me.z-b.z,d=max(.01,hypot(dx,dz)),c=cos(b.heading),s=sin(b.heading),lx=(dx*c-dz*s)/d,lz=(dx*s+dz*c)/d,k=min((b.w||.7)/2/max(.05,abs(lx)),(b.l||.5)/2/max(.05,abs(lz)))
   crackle(spot(b,lx*k+rough(.2),.4+random()*min(1.1,(b.h||1.6)-.6),lz*k),9,{push:1.7,vx:dx/d*1.6,vz:dz/d*1.6,size:.05,colour,floor:b.y||0})
 }
 // The moment something is knocked out.
 function ruin(b){
   const r=memory.get(b);if(!r?.drawn||r.gone)return
   r.gone=true;const wide=max(.35,(b.w||.6)/2),n=b.w>1.2?20:9
   for(let i=0;i<n;i++)puff(spot(b,rough(wide),.3+random()*(b.h||1.6)*.7,rough((b.l||.6)/2)),1,{size:.6,grow:1.7,life:1.9,push:.8,alpha:.42,colour:i%3?0x4a474c:0x77737a})
   for(let i=0;i<(b.w>1.2?5:2);i++)crackle(spot(b,rough(wide),.8,rough(.4)),9,{push:3.2,up:4,life:.8,size:.07,floor:b.y||0})
 }
 function drive(b,now,dt,{reduced,day,distance}){
   const r=recall(b),raise=b.raise||0,steer=b.steer||0,kick=max(0,1-(b.age-b.fired)*13),flash=b.age-b.fired<.05,car=!!b.form.car,m=take(car?'getaway':'scooterPair')
   place(m,b);r.drawn=true
   const say={distance,time:now,aim:b.aim,raise:raise*raise*(3-2*raise),lift:b.lift||0,kick,steer,flash,shots:b.shots,brake:b.brake||0}
   if(car){
     m.body.rotation.z=-b.roll*.25;m.body.rotation.x=(b.stopping?-.012:.006)+(reduced?0:.0025*sin(now*61))
     for(const w of m.wheels){w.turn.rotation.x=b.spin;if(w.front)w.hub.rotation.y=steer*.6}
     m.crew.pose(say)
     for(const l of m.tails){l.material.opacity=b.stopping?1:.45;l.scale.setScalar(b.stopping?.95:.5)}
     m.red.material.opacity=(b.stopping?.6:.22)*(day?.3:1);for(const l of m.glow)l.material.opacity=day?.45:.95;m.beam.material.opacity=day?.08:.5
   }else{
     m.lean.rotation.z=-b.roll-.07*(b.brake||0);for(const w of m.wheels)w.rotation.x=b.spin
     m.pose(say);m.lamp.material.opacity=day?.45:1;m.beam.material.opacity=day?.08:.45;m.tail.material.opacity=b.stopping?1:.6
   }
   const pace=abs(b.speed||0)
   if(now>=r.next){
     r.next=now+(b.stopping&&pace>1?.035:.09)
     if(car){puff(spot(b,.5,.24,-2.35),1,{size:.16,grow:.55,life:.8,alpha:.22,colour:day?0xc9c9cc:0x9a97a2,vx:-sin(b.heading)*.6,vz:-cos(b.heading)*.6})
       if(pace>2.5)for(const x of [-.8,.8])puff(spot(b,x,.12,b.stopping?1.2:-1.5),1,{size:.24,grow:b.stopping?1.7:.9,life:b.stopping?1.1:.6,alpha:b.stopping?.34:.2,vy:.5,colour:day?0xdcdcdc:0xb9b2b0})}
     else if(pace>1.5)puff(spot(b,.24,.27,-1.1),1,{size:.1,grow:.45,life:.7,alpha:.24,colour:0x9fa6b8})
   }
   if(flash&&r.shots!==b.shots){r.shots=b.shots;const h=b.heading+b.aim,side=b.aim<0?-1:1,p=car?spot(b,side*.98,1.22,-.12):spot(b,clamp(b.aim*2,-1,1)*.24,1.4,-.4);crackle({x:p.x+sin(h)*.8,y:p.y,z:p.z+cos(h)*.8},4,{push:1,vx:sin(h)*6,vz:cos(h)*6,up:1.2,life:.22,size:.045})
     puff({x:p.x+sin(h)*.85,y:p.y,z:p.z+cos(h)*.85},1,{size:.12,grow:.5,life:.5,alpha:.2})}
 }
 const pump=(cones,t)=>{const k=max(0,1-t*3.4)*(.55+.45*cos(t*70));for(const c of cones){c.position.z=.045*k;c.scale.setScalar(1+.04*k)}}
 const beatOf=t=>max(0,1-t*2.2)
 const meters=(bars,now,t)=>{for(const [i,m] of bars.entries())m.scale.y=max(.08,min(1,.22+.18*sin(now*(9+i*2.7)+i)+.75*beatOf(t)*(1-i*.05)))}

 function update(now,sides,cars,seen,{team,reduced,day,dark,eye,me,open,free}){
   const dt=last===null?0:clamp(now-last,0,.05);last=now;daytime.value=day?1:0
   used.clear();shock.begin();outline.begin();notes.begin()
   let marked=0,zoned=0,ghosts=null
   const far=b=>me?max(1,hypot(b.x-me.x,b.z-me.z)):5
   for(const b of cars)drive(b,now,dt,{reduced,day,distance:far(b)})
   for(const b of cars)struck(b,me||b)
   for(const s of sides){
     const {kind,job,age}=s,length=jobCalls[kind].length
     if(kind===HACK){if(job.fakes&&me)ghosts={list:job.fakes,age,length};continue}
     if(kind===BOUNTY){payout(s,now,eye);continue}
     for(const [n,b] of job.bodies.entries()){
       if(b.hp<=0){ruin(b);continue}
       const r=recall(b),t=age-b.fired,distance=far(b);struck(b,me||b);r.drawn=true
       if(kind===SOUND){
         const m=take('amps'),drop=max(0,1-age/.3);place(m,b);m.g.position.y+=drop*drop*4
         if(age>=.3&&!r.landed){r.landed=true;if(age<.6)for(let i=0;i<16;i++)puff(spot(b,rough(1.4),.1,rough(.7)),1,{size:.4,grow:1.3,push:1.5,vy:.1,alpha:.3,colour:day?0xb9b4ad:0x9a7f8c})}
         pump(m.cones,t);const k=beatOf(t);if(!reduced)m.body.rotation.z=.006*k*sin(t*60)
         m.glow.material.opacity=(day?.18:.42)+.4*k*(reduced?.3:1);m.halo.material.opacity=.16+.4*k*(reduced?.3:1)
         shock.ground(b,t/.62,pulseReach,pink);for(let i=0;i<4;i++)shock.front(b,(t-i*.085)/.6,4.6,pink,1.0,.55,1,1.1)
         if(t<.05&&r.beat!==b.fired){r.beat=b.fired;if(!reduced)for(let i=0;i<6;i++)crackle(spot(b,rough(1),1.2+random()*.6,.45),1,{colour:0xff9fd0,push:.8,up:1.4,vx:sin(b.heading)*2,vz:cos(b.heading)*2})}
       }else if(kind===RIDE){
         const m=take('rider');place(m,b);const turn=Math.atan2(sin(r.was-b.heading),cos(r.was-b.heading))/max(.008,dt||.016);r.was=b.heading
         r.roll+=(clamp(turn*.1,-.28,.28)-r.roll)*(1-Math.exp(-8*max(dt,.001)));r.spin=((r.spin||0)+b.speed*dt/.33)%(2*PI)
         const reachOut=me&&job.taken?.size?1:.92,go=min(1,b.speed/6)
         m.ride({distance,time:now+n,roll:r.roll,speed:b.speed,spin:r.spin,grab:reachOut*(.35+.65*go),loot:n===0||job.taken?.size>n,steer:-r.roll*.4})
         m.lamp.material.opacity=day?.25:.42;m.beam.material.opacity=day?.06:.42;m.tail.material.opacity=day?.5:.9
         if(now>=r.next&&go>.4){r.next=now+.07;puff(spot(b,0,.12,-.75),1,{size:.18,grow:.7,life:.5,vy:.6,alpha:.2,vx:-sin(b.heading)*1.4,vz:-cos(b.heading)*1.4,colour:day?0xd8d4cc:0xc8a888})}
       }else if(kind===TOW)tow(b,r,age,now,day,length,free)
       else if(kind===BOOM){
         const m=take(b.variant?'trolley':'boomcar'),k=beatOf(t);place(m,b);pump(m.cones,t);meters(m.bars,now,t)
         shock.ground(b,t/.8,dropReach,purple);for(let i=0;i<4;i++)shock.front(b,(t-i*.11)/.8,b.variant?5:7,purple,.95,b.variant?.45:2.25,b.variant?1:-1,b.variant?.8:1)
         m.under.material.opacity=(day?.16:.38)+(reduced?.05:.38*k);m.halo.material.opacity=.3+(reduced?0:.45*k)
         if(m.wheels){
           for(const w of m.wheels)w.turn.rotation.x=(b.off||0)*3
           if(!reduced){m.body.position.y=.022*k*abs(cos(t*16));m.body.rotation.x=-.006*k*cos(t*16)}
           const moving=abs(b.off||0)>.03;if(moving&&now>=r.next){r.next=now+.05;for(const x of [-.8,.8])puff(spot(b,x,.12,-1.3),1,{size:.25,grow:1.2,life:.9,alpha:.3,colour:day?0xdcdcdc:0xb79fcf})}
         }
       }else if(kind===CLEANER){
         const m=take('cleaner'),aim=t<.55||b.seen>.2?1:0;place(m,b);r.lift+=(aim-r.lift)*(1-Math.exp(-13*max(dt,.001)))
         const mark=b.lastTarget||job.target,flat=mark?max(1,hypot(mark.x-b.x,mark.z-b.z)):1,rise=mark&&eye?clamp((eye(mark)-.25-(b.y||0)-1.42)/flat,-.6,.6):0
         m.walk({distance,time:now,stride:b.stride||0,speed:b.speed,aim:r.lift,kick:max(0,1-t*9),flash:t<.05,lift:rise})
         if(t<.05&&r.shots!==b.shots){r.shots=b.shots;puff(spot(b,.05,1.44,.95),2,{size:.1,grow:.45,life:.7,alpha:.25,vy:.15,push:.1})}
       }else if(kind===SAFE){
         const m=take(b.variant?'cart':'hatch'),up=min(1,age/.7)*min(1,max(0,(length-age)/.7));place(m,b);m.open?.(ease(up,0,1))
         if(b.team===team){
           while(zones.length<=zoned){const z=zone(safeReach);root.add(z);zones.push(z)}
           const z=zones[zoned++],p=spot(b,0,.045,b.variant?0:.7);z.visible=true;z.position.set(p.x,p.y,p.z);z.material.opacity=up*(.42+(reduced?0:.1*sin(now*2.4)));z.rotation.y=reduced?0:now*.12
         }
         if(now>=r.next){r.next=now+.3;const p=b.variant?spot(b,-.24,1.4,0):spot(b,-.3,1.36,.2);puff(p,1,{size:.05,grow:.2,life:1.3,vy:.22,push:.03,wide:.01,alpha:.2,colour:0xe8e2da})}
       }else if(kind===ARMED){const m=take('officer');place(m,b);m.march({distance,time:now,stride:b.stride||0,speed:b.speed,hit:age-b.lastHit})}
     }
   }
   for(const v of seen)if(v.gold)crown(marked++,v.a,now,reduced,eye);else outline.show(v,now)
   if(ghosts)holo.update(now,dt,ghosts.list,me,ghosts.age,ghosts.length);else holo.hide()
   night(now,dark,day,me,open,reduced)
   shock.end();outline.end();notes.end();smoke.update(now);sparks.update(now)
   for(const [name,list] of pools)for(let i=used.get(name)||0;i<list.length;i++)if(list[i])list[i].g.visible=false
   for(const [list,n] of [[halos,marked],[zones,zoned]])for(let i=n;i<list.length;i++)(list[i].g||list[i]).visible=false
 }
 // How far the pickup can go from the hitch before something is in its way.
 function road(b,way,free){
   const c=cos(b.heading),s=sin(b.heading);let far=2.8
   while(far<15&&[-.95,0,.95].every(z=>free({x:b.base.x+way*(far+.4)*c+z*s,z:b.base.z-way*(far+.4)*s+z*c})))far+=.4
   return far-7.6
 }
 function tow(b,r,age,now,day,length,free){
   const m=take(b.variant?'sheets':'caravan');place(m,b)
   if(b.variant){
     const up=1-(1-min(1,age/.5))**2,down=max(0,(age-length+.4)/.4);m.g.rotation.set(-(1-up+down)*1.35,b.heading,0,'YXZ')
     if(up>=1&&!r.landed){r.landed=true;if(age<1)for(let i=0;i<14;i++)puff(spot(b,rough(2.4),.1,rough(.4)),1,{size:.4,grow:1.2,push:1.1,vy:.15,alpha:.28,colour:0x9a8f84})}
     return
   }
   const off=b.off||0,run=abs(b.run),way=Math.sign(b.run),moving=abs(off)>.03
   for(const w of m.wheels)w.rotation.x=-off*3*(way||1)
   // The hitch is always at the end it was towed by.
   if(way<0)m.g.rotation.y+=PI
   m.body.rotation.x=moving?.008*sin(now*19):0
   const hurt=1-b.hp/b.full
   if(moving&&now>=r.next){r.next=now+.05;for(const z of [-.95,.95])puff(spot(b,0,.12,z),1,{size:.25,grow:1.2,life:1,alpha:.3,colour:day?0xd4cec4:0xa89a90})}
   else if(!moving&&hurt>.35&&now>=r.next){r.next=now+.16-.1*hurt;puff(spot(b,.6+rough(.2),2.35,0),1,{size:.4,grow:1.5,life:2.1,vy:1,alpha:.2+.25*hurt,colour:hurt>.7?0x2e2b2e:0x6d696f});if(hurt>.7&&random()<.2)crackle(spot(b,rough(2),1.2,1.05),4,{push:1,floor:b.y||0})}
   if(r.pickup&&age>=arriveTime+1.6){burst(r.pickup);r.pickup=null}
   // The pickup backs it in, then clears off the way it came.
   if(run&&free)r.road??=road(b,way,free)
   if(r.road>=1.5&&age<arriveTime+1.6){
     const left=max(0,age-arriveTime)/1.6,out=off+way*(5.25+left*left*r.road),t=take('pickup'),c=cos(b.heading),z=sin(b.heading)
     t.g.position.set(b.base.x+out*c,b.y,b.base.z-out*z);t.g.rotation.set(0,b.heading+way*PI/2,0);for(const w of t.wheels)w.turn.rotation.x=out*2.6;r.pickup={x:t.g.position.x,y:b.y,z:t.g.position.z}
     if(left>.02&&left<.8){const h=b.heading+way*PI/2;for(const x of [-.8,.8])if(random()<.5)puff({x:t.g.position.x+x*cos(h)-1.4*sin(h),y:b.y+.12,z:t.g.position.z-x*sin(h)-1.4*cos(h)},1,{size:.3,grow:1.5,life:1.1,alpha:.34,colour:day?0xdcdcdc:0xa89a90})}
   }
 }
 // Gold over whoever has the price on their head, with notes falling round them.
 function crown(i,a,now,reduced,eye){
   while(halos.length<=i){const h=halo();root.add(h.g);halos.push(h)}
   const h=halos[i],high=eye(a)+.5-(a.y||0),t=reduced?0:now
   h.g.visible=true;h.g.position.set(a.x,a.y||0,a.z);h.top.position.y=high+.04*sin(t*2.4);h.top.rotation.set(.1*sin(t*1.3),t*.9,.1*cos(t*1.1));h.coin.position.y=high+.36+.05*sin(t*2.4+1);h.coin.rotation.y=t*2.2;h.ticks.rotation.y=-t*1.7;h.outer.rotation.x=.16*sin(t*1.9);h.mark.rotation.z=t*.5;h.bloom.material.opacity=.45+.12*sin(t*3.1)
   for(const s of h.shafts)s.material.opacity=.16+.04*sin(t*2.2)
   for(let k=0;k<20;k++){const life=(now*(.17+.02*(k%4))+k*.618)%1,r=.55+.75*((k*.377)%1),q=k*2.4+now*.35*(k%2?1:-1)+life*1.6;notes.put(a.x+r*cos(q)+.09*sin(now*2+k),(a.y||0)+.1+2.6*(1-life),a.z+r*sin(q)+.09*cos(now*1.7+k),now*(1.1+.2*(k%3))+k,now*.8+k*2,sin(now*1.3+k)*.9,min(1,life*8,(1-life)*8))}
   if(!reduced&&random()<.12)sparks.emit({x:a.x+rough(.5),y:(a.y||0)+random()*1.8,z:a.z+rough(.5),vy:.5,size:.035,life:1,alpha:.8,colour:0xffd257})
 }
 const paid=new WeakMap()
 function payout(s,now,eye){
   const {job}=s,who=job.won;if(!job.settled||!who)return
   if(!paid.has(job)){paid.set(job,{at:now,x:who.x,y:who.y||0,z:who.z});for(let i=0;i<34;i++)sparks.emit({x:who.x,y:(who.y||0)+1.2,z:who.z,vx:rough(2.6),vy:1.5+random()*3,vz:rough(2.6),size:.06,life:1.1,drop:6,alpha:1,colour:i%2?0xffd257:0xfff0c4,floor:who.y||0})}
   const p=paid.get(job),t=now-p.at;if(t>1.3)return
   for(let k=0;k<44;k++){const a=k*2.4,v=1.1+1.6*((k*.377)%1),up=3+1.8*((k*.713)%1);notes.put(p.x+cos(a)*v*t*(1-.25*t),max(p.y+.04,p.y+1.1+up*t-3.4*t*t),p.z+sin(a)*v*t*(1-.25*t),now*6+k,k*1.7,now*4+k,min(1,(1.3-t)*4))}
   shock.ground(p,t/.7,3.2,0xffc93a)
 }
 // The lights fail with a stutter, and loose wiring spits overhead.
 function night(now,dark,day,me,open,reduced){
   curtain.visible=dark.amount>.01
   if(!curtain.visible){lights=false;return}
   if(!curtain.parent)root.add(curtain)
   if(!lights){lights=true;showers=now+.02}
   const u=curtain.material.uniforms;u.amount.value=dark.amount;u.torch.value=dark.torch?.62:0;u.aspect.value=innerWidth/innerHeight;u.tint.value.setRGB(...dark.torch?day?[.17,.19,.23]:[.11,.14,.19]:day?[.3,.37,.4]:[.21,.3,.34])
   if(now<showers||!me||!open)return
   showers=now+(dark.amount<.9?.09:1.1+random()*1.3)
   for(let tries=0;tries<6;tries++){
     const a=random()*2*PI,d=4+random()*9,p={x:me.x+cos(a)*d,z:me.z+sin(a)*d};if(!open(p))continue
     p.y=(me.y||0)+3.1+random()*.7;crackle(p,reduced?6:22,{push:1.5,up:1.2,life:1,size:.05,floor:me.y||0,colour:random()<.3?0xbfe6ff:0xffc56a});sparks.emit({...p,size:reduced?.3:.9,life:.13,alpha:.9,colour:0xcfeaff});break
   }
 }
 function clear(){
   for(const list of pools.values())for(const m of list)if(m)m.g.visible=false
   for(const h of halos)h.g.visible=false
   for(const z of zones)z.visible=false
   shock.begin();shock.end();outline.begin();outline.end();notes.begin();notes.end();holo.hide();smoke.clear();sparks.clear();curtain.visible=false;lights=false;last=null
 }
 // Somebody or something has gone: a soft cloud where they were.
 const burst=p=>puff({x:p.x,y:(p.y||0)+.5,z:p.z},8,{wide:.45,high:.45,size:.45,grow:1.5,life:1.3,push:.7,alpha:.34,colour:daytime.value?0xc9c4bd:0x8d8890})
 return {update,clear,prepare,burst,warm}
}
