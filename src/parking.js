// The two Westfield parking decks share a fleet. Keep collision, alarms
// and glass indexed by a particular parked car, including its floor.
import * as T from 'three'
import {paint,blockers} from './world.js'
import {alarmDuration,alarmFlash} from './car-alarm.js'

export function registerCar(root,car){
 const v=car.userData.vehicle
 car.updateWorldMatrix(true,false)
 const {x,y,z}=new T.Vector3().setFromMatrixPosition(car.matrixWorld)
 const facing=Math.sign(car.matrixWorld.elements[8])
 Object.assign(v,{x,y,z,facing,start:-Infinity})
 v.sill={x,z,w:v.length,d:v.width,h:v.y+v.waist}
 v.lamps=v.lamps.map(p=>new T.Vector3(...p).applyMatrix4(car.matrixWorld))
 ;(root.userData.vehicles??=[]).push(v)
 // The entire footprint still stops walkers. The top of the doors and
 // the roof are separate solid surfaces with breakable glazing in between.
 const cx=x+facing*(v.topFront+v.topBack)*.5
 v.canopy={x:cx,half:(v.topFront-v.topBack)*.5}
 blockers.push({deck:v.deck,x,z,w:v.length,d:v.width,h:y+v.height,vehicle:v})
}

export function carSurface(v,a,dx,dz,dy,eye,enter,exit){
 const sill=v.y+v.waist
 if(eye+dy*enter<=sill)return enter
 const till=dy<0&&eye+dy*exit<=sill?(sill-eye)/dy:Infinity
 const {x,half}=v.canopy
 const cx=(x-a.x)/(dx||1e-7),hx=half/Math.abs(dx||1e-7)
 const cz=(v.z-a.z)/(dz||1e-7),hz=v.width*.44/Math.abs(dz||1e-7)
 const start=Math.max(enter,cx-hx,cz-hz),end=Math.min(exit,cx+hx,cz+hz)
 if(end<start)return till
 const lo=v.y+v.roof,hi=v.y+v.height,h=eye+start*dy
 if(h>=lo&&h<=hi)return Math.min(till,start)
 const t=((dy>0?lo:hi)-eye)/dy
 return t>=start&&t<=end?Math.min(till,t):till
}

export function parkingEffects(stage){
 const vehicles=stage.userData.vehicles,alarms=[]
 const slots=vehicles.reduce((n,v)=>n+(v.premium?v.lamps.length:0),0)
 const mask=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#ffffff');g.addColorStop(.15,'#ffb13aab')
   g.addColorStop(.55,'#f860002b');g.addColorStop(1,'#ff640000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function batch(geometry,material){
   const m=new T.InstancedMesh(geometry,material,slots)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.frustumCulled=false;m.count=0
   stage.add(m)
   return m
 }
 const lights=batch(new T.BoxGeometry(.06,.072,.245),new T.MeshBasicMaterial({color:0xffba16}))
 function glow(w,h,alpha){
   return batch(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:mask,opacity:alpha,
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 }
 const flare=glow(1.24,.83,.93),spill=glow(2.65,1.54,.5)
 const matrix=new T.Matrix4()
 function trigger(v,t){
   if(!v?.premium||t-v.start<alarmDuration)return
   v.start=t
   if(!alarms.includes(v))alarms.push(v)
 }
 function update(t,flicker=true){
   let n=0
   for(let i=alarms.length-1;i>=0;i--){
     const v=alarms[i],age=t-v.start
     if(age>=alarmDuration){alarms.splice(i,1);continue}
     if(age<0||(flicker&&!alarmFlash(age)))continue
     for(const pos of v.lamps){
       lights.setMatrixAt(n,matrix.identity().setPosition(pos))
       const sign=Math.sign(pos.x-v.x)
       flare.setMatrixAt(n,matrix.makeRotationY(sign*Math.PI/2).setPosition(pos.x+.055*sign,pos.y,pos.z))
       spill.setMatrixAt(n,matrix.makeRotationX(-Math.PI/2).setPosition(pos.x+.43*sign,v.y+.033,pos.z))
       n++
     }
   }
   for(const m of [lights,flare,spill]){
     m.count=n;m.visible=n>0
     if(n)m.instanceMatrix.needsUpdate=true
   }
 }
 function reset(){
   for(const v of vehicles)v.start=-Infinity
   alarms.length=0;update(0)
 }
 reset()
 return {vehicles,alarms,lights,trigger,update,reset}
}
