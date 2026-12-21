// A local camera boom. Movement, hits and objective checks still use the
// same player centre and aim ray on the host and on every client.
import * as T from 'three'
const {smoothstep,clamp}=T.MathUtils
export function followView(){
 const eye=new T.Vector3(),forward=new T.Vector3(),across=new T.Vector3()
 const centre=new T.Vector3(),step=new T.Vector3()
 let distance=0,side=1,turn=1,on=false,visible=false,snap=true
 function toggle(){
   on=!on;snap=true
   return on
 }
 function swap(){if(on)side=-side}
 function reset(){visible=false;snap=true}
 function frame(cam,p,dt,aim,run,wall,focus,height,floor){
   eye.copy(cam.position)
   cam.getWorldDirection(forward)
   visible=false
   if(!on||p.dead||aim>.85||p.fort||p.chute){snap=true;return false}
   turn+=((side-turn)*(1-Math.exp(-dt*16)))
   const r=Math.hypot(forward.x,forward.z)
   if(r<.04)return false
   across.set(-forward.z/r,0,forward.x/r)
   const lift=.185+.14*p.duck+.3*p.prone
   const width=clamp(cam.aspect*.69,.36,.76)
   const boost=1-smoothstep(aim,.08,.89)
   step.copy(forward).multiplyScalar(-(2.35+.33*run+.46*p.prone)*boost)
   step.addScaledVector(across,turn*width*boost)
   step.y+=lift*boost
   const flat=Math.max(.01,Math.hypot(step.x,step.z))
   const dx=step.x/flat,dz=step.z/flat,dy=step.y/flat
   // Immediately retract in alleys, on ramps and as vehicles enter the
   // camera path. Allow a little clearance either side of the near plane.
   let stop=wall(p,dx,dz,dy,height)
   for(const off of [-.115,.115]){
     const side={x:p.x+off*dz,z:p.z-off*dx}
     stop=Math.min(stop,wall(side,dx,dz,dy,height-.07))
   }
   const limit=Math.max(0,Math.min(flat,stop-.22))
   distance=snap||distance>limit?limit:distance+(limit-distance)*(1-Math.exp(-dt*9.5))
   snap=false
   if(distance<.58||distance<.91&&p.prone>.4)return false
   // Converge on the actual first-person sight line. Nothing fired in
   // this mode originates at the offset camera or beyond an obstacle.
   const depth=Math.max(1.5,Math.min(36,focus(forward.x/r,forward.y/r,forward.z/r)))
   centre.copy(eye).addScaledVector(forward,depth/r)
   cam.position.addScaledVector(step,distance/flat)
   const minimum=floor(cam.position)
   cam.position.y=Math.max(minimum+.22,cam.position.y)
   cam.lookAt(centre)
   visible=true
   return true
 }
 return {toggle,swap,reset,frame,eye,forward,get active(){return on},get visible(){return visible},get side(){return side}}
}
