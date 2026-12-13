import * as T from 'three'
import {paint} from './world.js'

// Short-lived, pooled street effects. Shot positions are snapshots so the
// glint stays at the point of contact as the player turns or moves away.
export function streetFX(scene,settings){
 const group=new T.Group()
 scene.add(group)
 const map=paint(96,96,c=>{
   const g=c.createRadialGradient(48,48,2,48,48,48)
   g.addColorStop(0,'#fff');g.addColorStop(.19,'#fff9a9');g.addColorStop(.48,'#ff981686');g.addColorStop(1,'#ff651000')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const flare=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 const light=new T.PointLight(0xffb654,0,3.4,2)
 const line=new T.Mesh(new T.CylinderGeometry(.003,.011,1,5),new T.MeshBasicMaterial({
   color:0xffde91,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 const particles=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),14)
 particles.frustumCulled=false
 const pos=new T.Vector3(),axis=new T.Vector3(0,1,0),delta=new T.Vector3(),particle=new T.Object3D()
 group.add(flare,line,particles,light)
 let last
 return (f,muzzle,time,near)=>{
   const shot=f?.shot,t=shot?time-shot.time:1
   group.visible=t<.42
   if(!group.visible)return
   if(last!==shot){
     last=shot
     muzzle.getWorldPosition(pos)
     flare.position.copy(pos);light.position.copy(pos)
     delta.set(shot.x,shot.y,shot.z).sub(pos)
     line.position.copy(pos).addScaledVector(delta,.5)
     line.scale.y=delta.length()
     line.quaternion.setFromUnitVectors(axis,delta.normalize())
     particles.material.color.set(shot.hit?(settings.blood?0xb62239:0xbed2df):0xffc06b)
   }
   const flash=settings.flicker?Math.max(0,1-t/.085):0
   flare.visible=!near&&flash>0
   flare.scale.setScalar(.19+.33*flash)
   flare.material.opacity=flash
   light.intensity=flash*4
   line.visible=!near&&t<.069
   line.material.opacity=.53*(1-t/.07)
   particles.material.opacity=Math.max(0,1-t/.42)
   for(let i=0;i<particles.count;i++){
     const a=i*2.4,r=(.38+i*.071)*t
     particle.position.set(shot.x+r*Math.cos(a)-delta.x*t,shot.y+t*(.6+i%4*.51-5*t),shot.z+r*Math.sin(a)-delta.z*t)
     particle.scale.setScalar((.012+.009*(i%3))*(1-t));particle.updateMatrix()
     particles.setMatrixAt(i,particle.matrix)
   }
   particles.instanceMatrix.needsUpdate=true
 }
}
