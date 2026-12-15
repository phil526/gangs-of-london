// Nearby two-wheel traffic and their riders are animated independently.
// Further away, each silhouette is a single rigid draw.
import * as T from 'three'
import {cycleModels} from './cycle-kit.js'
import {streetPlayer} from './street-player.js'
import {clearance,shoulderView} from './on-foot.js'
import {paint} from './world.js'
const {sin,cos,abs,PI}=Math
const {lerp,smoothstep:smooth,clamp}=T.MathUtils

function icon(kind,ready){
 const colour={bike:'#b8ff32',scooter:'#ff9529',phone:'#ffd044',rival:'#ff5857'}[kind]
 const map=paint(128,128,g=>{
   const disk=(x,y,r,fill)=>{
     g.beginPath();g.arc(x,y,r,0,2*PI)
     if(fill){g.fillStyle=fill;g.fill()}else g.stroke()
   }
   const ink='#111827'
   g.lineCap='round';g.lineJoin='round'
   const line=(...points)=>{
     g.beginPath();g.moveTo(points[0],points[1])
     for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
     g.stroke()
   }
   g.strokeStyle=ink;g.lineWidth=9
   line(49,95,64,118,79,95);g.fillStyle=colour;g.fill()
   disk(64,55,54,ready?'#fff':ink)
   disk(64,55,ready?47:48,colour)
   g.lineWidth=6
   if(kind==='bike'){
     disk(39,64,14);disk(89,64,14)
     line(39,64,50,44,80,44,61,64,39,64)
     line(45,34,61,64);line(38,34,51,34);line(89,64,78,32,69,32)
   }else if(kind==='scooter'){
     disk(38,71,10);disk(89,71,10)
     line(38,71,69,71,82,55);line(89,71,73,30,61,30)
     line(50,43,43,51,53,51,47,59)
   }else{
     g.translate(64,54);g.rotate(.22)
     g.lineWidth=8
     g.strokeRect(-16,-28,32,56)
     g.lineWidth=5;line(-4,18,4,18)
   }
 })
 return new T.SpriteMaterial({map,depthWrite:false,fog:false,toneMapped:false})
}

function indicators(scene){
 const pool=[],styles=new Map()
 return (s,garage)=>{
   let shown=0
   function add(v,kind,height,ready){
     const range=Math.hypot(v.x-s.focus.x,v.z-s.focus.z)
     if(range>26)return
     const key=kind+(ready?'Act':'')
     if(!styles.has(key))styles.set(key,icon(kind,ready))
     const material=styles.get(key)
     if(!pool[shown]){
       const sprite=new T.Sprite(material)
       sprite.renderOrder=5;scene.add(sprite);pool.push(sprite)
     }
     const marker=pool[shown++]
     marker.material=material
     marker.visible=true;marker.name=kind+'-marker'
     marker.position.set(v.x,v.y+height+.041*sin(3.2*s.time+.4*v.x),v.z)
     const width=(ready?.345:kind==='phone'?.249:.311)+range*.034
     marker.scale.setScalar(width*(1-smooth(range,24,26)))
   }
   if(!garage){
     if(!s.ride)for(const v of s.cycles)add(v,v.kind,1.61,v===s.rideReady)
     for(const v of s.riders)if(v.chasing||v.carry)add(v,'rival',2.36,v===s.snatchReady)
     if(!s.loot)for(const p of s.phones)if(p.phone)add(p,'phone',p.height+.36,p===s.snatchReady)
   }
   while(shown<pool.length)pool[shown++].visible=false
 }
}

function riderCamera(){
 const target=new T.Vector3(),boom=new T.Vector3(),start=new T.Vector3()
 const origin=new T.Vector3(),initialLook=new T.Vector3()
 let last=null,began=0,side=1,heading=0,departing=null
 return (s,player,cam,look,portrait,dt)=>{
   const {ride,foot,time}=s
   if(!foot||s.transfer){departing=last=null;return false}
   if(ride!==last){
     const v=ride||last
     const offset=ride?player.root.position:foot
     side=Math.sign((offset.x-v.x)*cos(v.yaw)+(offset.z-v.z)*sin(v.yaw))||1
     start.copy(offset)
     origin.copy(cam.position)
     initialLook.set(0,0,-4).applyQuaternion(cam.quaternion).add(origin)
     heading=v.yaw;began=time
     last=ride
     // Retain the parked frame for the brief step back onto the pavement.
     departing=ride?null:v
   }
   const elapsed=(time-began)/.43
   if(!ride&&(!departing||elapsed>=1)){departing=null;return false}
   const v=ride||departing
   const step=clamp(ride?elapsed:1-elapsed,0,1),t=smooth(step,0,1)
   player.ride(v,time,step,side)
   if(t<1){
     const pos=ride?start:foot
     // Remove the local side step already supplied by the ankle solver.
     player.root.position.x+=(pos.x-v.x-side*.78*cos(v.yaw))*(1-t)
     player.root.position.z+=(pos.z-v.z-side*.78*sin(v.yaw))*(1-t)
   }
   // Follow the shortest arc when the heading crosses north.
   const delta=v.yaw-heading
   heading+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-9*dt))
   const speed=clamp(abs(v.speed)/14,0,1)
   const distance=(portrait?4.96:3.83)+speed*.72
   // Retract to the rider's eye line in tight spaces. Starting the ray
   // below the bars lets a wall behind the rider push the lens into them.
   const rise=.76+speed*.34
   target.set(v.x,v.y+1.7,v.z)
   boom.set(-sin(heading)*distance,rise,cos(heading)*distance)
   let view
   if(t<1){
     // Orbit the avatar when mounting from the opposite direction.
     // A straight interpolation here would clip through their back.
     const from=ride?start:foot
     if(!ride){
       view=shoulderView(s)
       origin.set(view.x,view.y,view.z)
       initialLook.set(view.x+view.dx*4,view.y+view.dy*4,view.z+view.dz*4)
     }
     const dx=origin.x-from.x,dz=origin.z-from.z
     const angle=Math.atan2(dx,dz)+heading
     const yaw=-heading+(1-t)*Math.atan2(sin(angle),cos(angle))
     const radius=lerp(Math.hypot(dx,dz),distance,t)
     target.lerp(boom.set(from.x,from.y+1.44,from.z),1-t)
     boom.set(sin(yaw)*radius,lerp(origin.y-from.y-1.44,rise,t),cos(yaw)*radius)
   }
   const len=Math.max(.01,boom.length())
   boom.divideScalar(len)
   const space=clearance(s,target.x,target.y,target.z,boom.x,boom.y,boom.z,len+.25)
   const reach=clamp(space-.22,0,len)
   cam.position.copy(target).addScaledVector(boom,reach)
   player.root.visible=reach>1.18
   const ahead=2.37+speed
   look.set(v.x+sin(heading)*ahead,v.y+.91,v.z-cos(heading)*ahead)
   cam.fov=(portrait?59:52)+speed*9
   if(t<1){
     look.lerp(initialLook,1-t)
     cam.fov=lerp(view?.fov??(portrait?62:55),cam.fov,t)
   }
   return true
 }
}

export function cycleTraffic(scene){
 const make=cycleModels(),mark=indicators(scene),follow=riderCamera()
 const batches=new Map()
 function paintVehicle(v,rival,distant,mounted){
   const key=v.kind+(rival?'R':'P')+(distant?'Far':'Near')
   if(!batches.has(key))batches.set(key,{used:0,pool:[]})
   const batch=batches.get(key),index=batch.used++
   if(!batch.pool[index]){
     const model=make(v.kind==='bike',distant,rival)
     model.root.name=key
     scene.add(model.root)
     if(rival&&!distant){
       model.actor=streetPlayer(scene,v.team)
       model.actor.root.name='rider-'+v.team
     }
     batch.pool.push(model)
   }
   const model=batch.pool[index]
   model.root.visible=true;model.update(v,mounted)
   return model.actor
 }
 return (s,garage,player,cam,look,portrait,dt)=>{
   for(const b of batches.values())b.used=0
   if(!garage)for(const list of [s.cycles,s.riders]){
     const rival=list===s.riders
     for(const v of list){
       const d2=(s.focus.x-v.x)**2+(s.focus.z-v.z)**2
       if(d2>116**2)continue
       const actor=paintVehicle(v,rival,d2>27**2,rival||s.ride===v)
       if(actor){actor.root.visible=true;actor.ride(v,s.time)}
     }
   }
   for(const {pool,used} of batches.values())for(let i=used;i<pool.length;i++){
     pool[i].root.visible=false
     if(pool[i].actor)pool[i].actor.root.visible=false
   }
   mark(s,garage)
   return !garage&&follow(s,player,cam,look,portrait,dt)
 }
}
