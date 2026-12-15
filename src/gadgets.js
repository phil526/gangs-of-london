import * as T from 'three'
import {kit,STUN_GRENADE,GRENADE,SMOKE_GRENADE,STUN_GUN} from './kit.js'
import {orbModel} from './gadget-models.js'
import {gadgetFX} from './gadget-fx.js'
import {gadgetSound} from './gadget-audio.js'

// These effects live on the match clock. Pausing, skipping a replay and
// changing districts cannot leave a timer running on the next level.
export function createGadgets(scene,settings,{wall,floor,eyeHeight,tone,damage,message,ended}){
 const fx=gadgetFX(scene,settings)
 const airborne=[],clouds=[],pool=new Map()
 // Only return a model to the pool once its own animation is finished.
 function recycle({slot,mesh}){
   mesh.visible=false
   pool.get(slot).push(mesh)
 }
 function clear(){
   airborne.forEach(recycle)
   airborne.length=clouds.length=0
   fx.clear()
 }
 function blocks(a,b,eye,other){
   if(!clouds.length)return false
   const x=b.x-a.x,y=other-eye,z=b.z-a.z
   const length=x*x+y*y+z*z||1
   for(const {at,radius} of clouds){
     const dx=at.x-a.x,dy=at.y+1.2-eye,dz=at.z-a.z
     const u=T.MathUtils.clamp((dx*x+dy*y+dz*z)/length,0,1)
     if((dx-u*x)**2+(dy-u*y)**2+(dz-u*z)**2<radius**2)return true
   }
   return false
 }
 function stun(a,now,seconds,slot){
   a.stunUntil=Math.max(a.stunUntil,now+seconds)
   a.avx=a.avz=a.pulse=0
   a.route=null
   fx.stun(a,a.stunUntil,slot)
 }
 function launch(slot,p,yaw,pitch,now,visual){
   if(!pool.has(slot))pool.set(slot,[])
   let mesh=pool.get(slot).pop()
   if(!mesh){
     mesh=orbModel(slot)
     scene.add(mesh)
   }
   mesh.visible=false
   mesh.position.set(p.x,eyeHeight(p)-.12,p.z)
   const speed=14*Math.cos(pitch)
   airborne.push({slot,mesh,owner:p,visual,launch:now+.09,dx:-Math.sin(yaw),dz:-Math.cos(yaw),speed,rise:3+12*Math.sin(pitch)})
   gadgetSound(slot,'launch',tone)
 }
 function burst(slot,at,now,actors,player,visual){
   fx.burst(slot,at,now)
   gadgetSound(slot,'burst',tone,at)
   if(slot===SMOKE_GRENADE){
     clouds.push({at,radius:0,start:now})
     return
   }
   if(visual)return
   let caught=0
   for(const a of actors){
     if(a.team===player.team||a.dead||a.guard>0||ended())continue
     const x=a.x-at.x,z=a.z-at.z,y=eyeHeight(a)-.55+.42*(a.prone||0)-at.y
     const d=Math.hypot(x,z)||.001,range=Math.hypot(d,y)
     if(range>(slot===GRENADE?4.8:5.6)||wall(at,x/d,z/d,y/d,at.y)<d)continue
     if(slot===GRENADE)damage(player,a,Math.round(112-27*Math.max(0,range-1.65)))
     else{stun(a,now,2.45,STUN_GRENADE);caught++}
   }
   if(caught&&player===actors[0]&&!player.dead)message(caught===1?'RIVAL STUNNED':caught+' RIVALS STUNNED')
 }
 function advance(now,dt,actors){
   for(let i=clouds.length-1;i>=0;i--){
     const cloud=clouds[i],age=now-cloud.start
     if(age>=7)clouds.splice(i,1)
     else cloud.radius=3*Math.min(1,age/.3,7-age)
   }
   for(let i=airborne.length-1;i>=0;i--){
     const orb=airborne[i],{mesh,dx,dz,speed}=orb
     if(now<orb.launch)continue
     const p=mesh.position,step=speed*dt,dy=orb.rise/speed
     const reach=wall(p,dx,dz,dy,p.y)
     const move=Math.min(step,Math.max(0,reach-.12))
     p.x+=dx*move;p.z+=dz*move;p.y+=dy*move
     orb.rise-=19*dt
     mesh.rotation.x+=8*dt;mesh.rotation.z+=3.5*dt
     const bottom=floor(p)+.13
     if(p.y<=bottom||move<step||now-orb.launch>1.8){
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
   for(const a of actors){
     if(a.team===player.team||a.dead||a.guard>0)continue
     const x=a.x-player.x,z=a.z-player.z,d=dx*x+dz*z
     if(d<=0||d>range||Math.abs(x*dz-z*dx)>(nearby?.8:.52))continue
     const h=eye+d*dy-a.y
     if(h<0||h>T.MathUtils.lerp(a.char.height-.535*a.duck,.59,a.prone||0))continue
     target=a;range=d
   }
   const start=new T.Vector3(player.x+dx*.5-dz*.17,eye-.16+dy*.5,player.z+dz*.5+dx*.17)
   const end=new T.Vector3(player.x+dx*range,eye+dy*range,player.z+dz*range)
   fx.bolt(slot,start,end,now)
   gadgetSound(slot,'pulse',tone)
   if(target&&!visual){
     stun(target,now,nearby?2.15:1.75,slot)
     if(player===actors[0])message('RIVAL STUNNED',.8)
   }
 }
 function activate(slot,actors,yaw,pitch,now,owner=actors[0],visual=false){
   if(kit[slot].throwable)launch(slot,owner,yaw,pitch,now,visual)
   else pulse(slot,actors,yaw,pitch,now,owner,visual)
 }
 return {clear,advance,blocks,activate,update:now=>fx.update(now)}
}
