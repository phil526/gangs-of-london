import {dazeTime,blastShare} from './perks.js'
import * as T from 'three'
import {kit,STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE,STUN_GUN} from './kit.js'
import {spread,gasTick,flashHit,FLASH_RANGE,STUN_RANGE,STUN_SECONDS} from './tactical.js'
import {gapTo} from './crew-jobs.js'
import {orbModel} from './gadget-models.js'
import {gadgetFX} from './gadget-fx.js'
import {gadgetSound} from './gadget-audio.js'
import {recordBurst} from './shot-replay.js'

// These effects live on the match clock. Pausing, skipping a replay and
// changing districts cannot leave a timer running on the next level.
export function createGadgets(scene,settings,{wall,floor,eyeHeight,tone,damage,message,ended,crowd=null,heading=null,through=null,shatter=null,felt=null}){
 const fx=gadgetFX(scene,settings)
 const airborne=[],falling=[],clouds=[],pool=new Map()
 // Only return a model to the pool once its own animation is finished.
 function recycle({slot,mesh}){
   mesh.visible=false
   pool.get(slot).push(mesh)
 }

 // Take back anything still in the air. Clouds and flashes may fade out.
 function halt(){airborne.forEach(recycle);falling.forEach(recycle);airborne.length=falling.length=0}
 function clear(){
   halt()
   clouds.length=0
   fx.clear()
 }
 function blocks(a,b,eye,other){
   if(!clouds.length)return false
   const x=b.x-a.x,y=other-eye,z=b.z-a.z
   const length=x*x+y*y+z*z||1
   for(const {at,radius,gas} of clouds){
     if(gas)continue
     const dx=at.x-a.x,dy=at.y+1.2-eye,dz=at.z-a.z
     const u=T.MathUtils.clamp((dx*x+dy*y+dz*z)/length,0,1)
     if((dx-u*x)**2+(dy-u*y)**2+(dz-u*z)**2<radius**2)return true
   }
   return false
 }
 function stun(a,now,seconds,slot){
   a.stunUntil=Math.max(a.stunUntil,now+seconds*dazeTime(a.faction))
   a.avx=a.avz=a.pulse=0
   a.route=null
   fx.stun(a,a.stunUntil,slot)
 }
 // Power runs from 0, the usual lob, to 1 for a full-strength throw.
 function model(slot){
   if(!pool.has(slot))pool.set(slot,[])
   let mesh=pool.get(slot).pop()
   if(!mesh){
     mesh=orbModel(slot)
     scene.add(mesh)
   }
   mesh.visible=false
   return mesh
 }
 // Let go from a drone. It drops straight down, and counts as support.
 function release(slot,at,owner,visual){
   const mesh=model(slot)
   mesh.position.set(at.x,at.y,at.z);mesh.visible=true
   falling.push({slot,mesh,owner,visual,fall:0})
 }
 function launch(slot,p,yaw,pitch,now,visual,power){
   const mesh=model(slot)
   mesh.position.set(p.x,eyeHeight(p)-.12,p.z)
   const speed=(14+10*power)*Math.cos(pitch)
   airborne.push({slot,mesh,owner:p,visual,launch:now+.09,limit:1.8+.6*power,dx:-Math.sin(yaw),dz:-Math.cos(yaw),speed,
     rise:3+3.5*power+12*Math.sin(pitch)})
   gadgetSound(slot,'launch',tone,p)
 }
 function burst(slot,at,now,actors,player,visual,harm=damage){
   fx.burst(slot,at,now);recordBurst(slot,null,at,now)
   gadgetSound(slot,'burst',tone,at)
   felt?.(slot,at)
   if(slot===SMOKE_GRENADE||slot===TEAR_GAS){
     clouds.push({at,radius:0,start:now,gas:slot===TEAR_GAS,owner:player,visual})
     return
   }
   if(visual)return
   if(slot===GRENADE)shatter?.(at)
   let caught=0
   for(const a of crowd?.()??actors){
     if(a.team===player.team||a.dead||a.guard>0||ended())continue
     const x=a.x-at.x,z=a.z-at.z,y=eyeHeight(a)-.55+.42*(a.prone||0)-at.y
     const box=a.tough||a.form?.car,d=Math.hypot(x,z)||.001,near=box?gapTo(a,at):d,range=Math.hypot(near,y)
     if(range>(slot===GRENADE?4.8:slot===FLASH_GRENADE?FLASH_RANGE:STUN_RANGE)||wall(at,x/d,z/d,y/d,at.y)<(box?near-.4:d))continue
     // Only a blast hurts a motorcycle. The riders have closed helmets.
     if((a.bike||a.tough)&&slot!==GRENADE)continue
     if(a.dog&&slot!==GRENADE)harm(player,a,a.hp)
     else if(slot===FLASH_GRENADE){
       if(flashHit(a,now,range))caught++
     }else if(slot===GRENADE)harm(player,a,Math.round(112-27*Math.max(0,range-1.65))*(a.blast||1)*blastShare(a.faction))
     else{stun(a,now,STUN_SECONDS,STUN_GRENADE);caught++}
   }
   if(caught&&player===actors[0]&&!player.dead)message((caught===1?'RIVAL':caught+' RIVALS')+(slot===FLASH_GRENADE?' FLASHED':' STUNNED'))
 }
 function advance(now,dt,actors){
   for(let i=clouds.length-1;i>=0;i--){
     const cloud=clouds[i],age=now-cloud.start
     if(age>=7){clouds.splice(i,1);continue}
     const {at,gas,owner,visual}=cloud
     cloud.radius=spread(age,gas)
     if(!gas||visual)continue
     for(const a of actors){
       if(a.team===owner.team||a.dead||a.guard>0||ended())continue
       const x=a.x-at.x,z=a.z-at.z,d=Math.hypot(x,z)||.001
       const rise=eyeHeight(a)-.55+.42*(a.prone||0)-at.y
       if(d>cloud.radius||Math.abs(rise)>2.7||wall(at,x/d,z/d,rise/d,at.y)<d)continue
       gasTick(owner,a,now,damage)
     }
   }
   for(let i=falling.length-1;i>=0;i--){
     const f=falling[i],p=f.mesh.position
     f.fall+=19*dt;p.y-=f.fall*dt;f.mesh.rotation.x+=5*dt
     const bottom=floor(p)+.13
     if(p.y>bottom)continue
     p.y=bottom;recycle(f);falling.splice(i,1)
     burst(f.slot,p.clone(),now,actors,f.owner,f.visual,(a,b,value)=>damage(a,b,value,undefined,undefined,false,0,true,f.slot))
   }
   for(let i=airborne.length-1;i>=0;i--){
     const orb=airborne[i],{mesh,dx,dz,speed}=orb
     if(now<orb.launch)continue
     const p=mesh.position,step=speed*dt,dy=orb.rise/speed
     const reach=wall(p,dx,dz,dy,p.y)
     const move=Math.min(step,Math.max(0,reach-.12))
     if(!orb.visual)through?.(p,dx,dy,dz,move+.1)
     p.x+=dx*move;p.z+=dz*move;p.y+=dy*move
     orb.rise-=19*dt
     mesh.rotation.x+=8*dt;mesh.rotation.z+=3.5*dt
     const bottom=floor(p)+.13
     if(p.y<=bottom||move<step||now-orb.launch>orb.limit){
       p.y=Math.max(p.y,bottom)
       recycle(orb)
       airborne.splice(i,1)
       burst(orb.slot,p.clone(),now,actors,orb.owner,orb.visual)
     }else mesh.visible=true
   }
 }
 function pulse(slot,actors,yaw,pitch,now,player,visual){
   const eye=eyeHeight(player)
   const dx=-Math.sin(yaw),dz=-Math.cos(yaw),dy=Math.tan(pitch)
   const nearby=slot===STUN_GUN
   let range=Math.min((nearby?2.55:16)*Math.cos(pitch),wall(player,dx,dz,dy,eye)),target
   for(const a of crowd?.()??actors){
     if(a.team===player.team||a.dead||a.guard>0)continue
     const x=a.x-player.x,z=a.z-player.z,d=dx*x+dz*z
     if(d<=0||d>range||Math.abs(x*dz-z*dx)>(nearby?.8:.52))continue
     const h=eye+d*dy-a.y
     if(h<0||h>T.MathUtils.lerp(a.char.height-.535*a.duck,.59,a.prone||0))continue
     target=a;range=d
   }
   const start=new T.Vector3(player.x+dx*.5-dz*.17,eye-.16+dy*.5,player.z+dz*.5+dx*.17)
   const end=new T.Vector3(player.x+dx*range,eye+dy*range,player.z+dz*range)
   fx.bolt(slot,start,end,now);recordBurst(slot,start,end,now)
   gadgetSound(slot,'pulse',tone,player)
   if(!target||visual)return
   // The Taser finishes the job. The stun gun and stun grenade never do.
   if(target.bike||target.tough){damage(player,target,nearby?20:100);return}
   if(!nearby||target.dog){damage(player,target,Math.max(100,target.hp));return}
   stun(target,now,STUN_SECONDS,slot)
   if(player===actors[0])message('RIVAL STUNNED',.8)
 }
 function activate(slot,actors,yaw,pitch,now,owner=actors[0],visual=false,power=0){
   if(kit[slot].throwable)launch(slot,owner,yaw,pitch,now,visual,power)
   else pulse(slot,actors,yaw,pitch,now,owner,visual)
 }
 // Grenades in the air and clouds on the ground, for choosing a safe return.
 const live=()=>[...airborne,...falling].map(o=>({x:o.mesh.position.x,z:o.mesh.position.z})).concat(clouds.filter(c=>c.gas).map(c=>({x:c.at.x,z:c.at.z})))
 return {live,clear,halt,advance,blocks,activate,release,shock:(a,until)=>fx.shock(a,until),update:now=>fx.update(now)}
}
