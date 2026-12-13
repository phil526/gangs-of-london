import {fragile} from './breakables.js'
import * as T from 'three'
import {box,group,cyl,pi,blockers,paint,sign} from './world.js'

const bronze=0x805934,stone=0xe6dcc7,gold=0xd8ae65,ink=0x172433,metal=0xadb7ba
const width=3.85,deck=4.84,top=1.95,bottom=11.65,run=bottom-top
export const stairX=width
export function elevation(z){return deck*T.MathUtils.clamp((bottom-Math.abs(z))/run,0,1)}
// Upper walkable surface is separate from the ground route under the bridge.
export function deckMove(a,dx,dz,dt){
 const onLane=x=>Math.abs(Math.abs(x)-width)<.805
 if(!a.upper){
   if(!onLane(a.x)||Math.abs(a.z)<bottom||Math.abs(a.z+dz)>bottom+.45)return false
   a.upper=true
 }
 const allowed=(x,z)=>Math.abs(z)<top-.28?Math.abs(x)<6.55:onLane(x)
 if(allowed(a.x+dx,a.z))a.x+=dx
 if(Math.abs(a.z)>top&&Math.abs(a.z)<bottom&&dt)dz-=Math.sign(a.x)*dt*.82
 if(allowed(a.x,a.z+dz))a.z+=dz
 a.y=elevation(a.z)
 if(Math.abs(a.z)>bottom+.49)a.upper=false
 return true
}
export function gallery(scene,root){
 scene.userData.debrisHeight=({x,z},y)=>{
   const height=elevation(z)
   if(y<height-.04)return 0
   return Math.abs(z)<top&&Math.abs(x)<7.57||Math.abs(Math.abs(x)-width)<.98?height:0
 }
 const glass=new T.MeshBasicMaterial({color:0x89bfd1,transparent:true,opacity:.24,depthWrite:false})
 const white=new T.MeshBasicMaterial({color:0xfff8db})
 const glow=new T.MeshBasicMaterial({color:0x7bffe0})
 const slats=paint(256,64,(c,w,h)=>{
   c.fillStyle='#555e68';c.fillRect(0,0,w,h)
   for(let i=0;i<64;i++){c.fillStyle='#99a2ad';c.fillRect(4*i,0,2,h)}
   c.fillStyle='#ffcc4b';c.fillRect(0,0,w,4);c.fillRect(0,0,3,h);c.fillRect(w-3,0,3,h)
 })
 const steps=27,span=run/steps
 const stairs=new T.InstancedMesh(new T.BoxGeometry(1.955,.235,span+.003),new T.MeshLambertMaterial({map:slats}),4*(steps+2))
 stairs.frustumCulled=false
 scene.add(stairs)
 const matrix=new T.Matrix4()
 scene.userData.animate=t=>{
   let n=0
   for(let side of [-1,1])for(let s of [-1,1]){
     for(let j=-1;j<=steps;j++){
       const z=top+(j+((10000-side*s*t*.82/span)%1))*span
       stairs.setMatrixAt(n++,matrix.makeTranslation(side*width,elevation(z)-.09,s*z))
     }
   }
   stairs.instanceMatrix.needsUpdate=true
 }
 scene.userData.animate(0)
 box(root,0,deck-.28,0,15.14,.56,top*2,stone)
 box(root,0,deck-.61,0,15,.11,3.54,bronze)
 for(let s of [-1,1]){
   box(root,0,deck-.17,top*s,15.13,.059,.04,gold)
   box(root,0,deck-.68,1.5*s,13.82,.036,.079,white)
   for(let [x,w] of [[0,5.45],[-6.2,2.32],[6.2,2.32]]){
    const n=Math.round(w)
    for(let j=0;j<n;j++)fragile(box(root,x-w*.5+(j+.5)*w/n,deck+.53,top*s,w/n-.022,1.06,.034,glass))
    box(root,x,deck+1.06,top*s,w,.068,.087,gold)
    for(let i=0;i<=Math.round(w);i++)box(root,x-w*.5+w*i/Math.round(w),deck+.536,top*s,.038,1.075,.038,bronze)
   }
   sign(root,0,deck-.305,s*(top+.025),4.24,.42,'C R O W N     •     G A L L E R Y','#253936','#fff3ce',s>0?0:pi)
   for(let side of [-1,1]){
     const p=group()
     root.add(p);p.rotation.y=s>0?0:pi;p.position.x=side*width
     const slope=Math.atan(deck/run)
     const incline=(x,y,w,h,c)=>{box(p,x,deck*.5+y,(top+bottom)*.5,w,h,Math.hypot(run,deck),c).rotation.x=slope}
     incline(0,-.376,2.37,.418,metal)
     incline(0,-.665,2.24,.171,stone)
     box(p,0,.016,bottom+.525,2.23,.032,1.16,metal)
     box(p,0,.037,bottom+.48,1.91,.012,.77,ink)
     for(let j=-10;j<=10;j++)box(p,j*.09,.046,bottom+.48,.072,.009,.75,metal)
     for(let d of [-1,1]){
       const x=d*1.078
       incline(x,.05,.19,.368,metal)
       for(let k=0;k<6;k++){
         const z=top+(k+.5)*run/6
         fragile(box(p,x,elevation(z)+.606,z,.055,.89,Math.hypot(run,deck)/6,glass)).rotation.x=slope
       }
       incline(x,.239,.203,.038,white)
       incline(x,1.02,.124,.094,ink)
       incline(x,.948,.082,.03,gold)
       for(let k=0;k<=6;k++){
         const z=top+k*run/6
         box(p,x,elevation(z)+.61,z,.069,.81,.029,metal)
       }
       fragile(box(p,x,.51,bottom+.256,.054,.922,.546,glass))
       box(p,x,.14,bottom+.342,.21,.272,.804,metal)
       box(p,x,.171,bottom+.746,.096,.06,.018,glow)
       box(p,x,1.02,bottom+.258,.124,.094,.55,ink)
       const turn=new T.TorusGeometry(.414,.054,8,22,pi)
       const rail=box(p,x,.606,bottom+.523,1,1,1,ink,turn)
       rail.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)))
       fragile(cyl(p,x,.609,bottom+.507,.777,.055,.777,glass)).rotation.z=pi/2
       box(p,x,.203,bottom+.264,.12,.103,.553,ink)
     }
     // Height bands keep sight lines above the moving steps open.
     for(let i=0;i<8;i++){
       const z=top+(i+.5)*run/8
       blockers.push({x:side*width,z:s*z,w:2.32,d:run/8,h:elevation(z)+.115,stair:true})
     }
   }
 }
}
