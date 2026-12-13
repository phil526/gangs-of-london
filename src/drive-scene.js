import * as T from 'three'
import {motorcar,carSpecs} from './motorcars.js'
import {cockpit} from './cockpit.js'
import {cityLight} from './drive-light.js'
import {fleetVehicle,pedestrians} from './fleet.js'
import {boulevard} from './boulevard.js'
import {westEnd} from './westend.js'
import {roads,distance,clamp,newDriver} from './drive-sim.js'
import {streetPlayer} from './street-player.js'
import {streetFX} from './street-fx.js'
import {shoulderView} from './on-foot.js'
import {character} from './cast.js'
import {box,shadow,paint} from './world.js'

const {sin,cos,abs,PI}=Math
const trafficColours=[0xeeedef,0x454359,0x163261,0xc03c45,0x2d6668,0x637182,0x191b25]
function contact(scene){
 const ring=new T.Mesh(new T.RingGeometry(3.28,3.4,64),new T.MeshBasicMaterial({color:0xffcc19,side:T.DoubleSide}))
 ring.rotation.x=-PI/2
 const glow=new T.Mesh(new T.RingGeometry(.03,3.28,48),new T.MeshBasicMaterial({transparent:true,opacity:.14,color:0xffaa25,depthWrite:false}))
 glow.rotation.x=-PI/2
 const marker=new T.Group();marker.add(ring,glow)
 const beacon=new T.Mesh(new T.OctahedronGeometry(.52),ring.material)
 beacon.scale.y=1.32;marker.add(beacon)
 let current
 const clients=new Map()
 scene.add(marker)
 const hands=[-1,1].map(s=>({position:new T.Vector3(s*.27,.856,.1),pole:new T.Vector3(s*.36,1.15,-.3),rotation:new T.Euler()}))
 const pose={hands,nod:0,tilt:0,smile:0}
 function client(team,id){
   const key=team*5+id
   if(clients.has(key))return clients.get(key)
   const m=character(team,id)
   const parcel=new T.Group()
   box(parcel,0,0,0,.34,.21,.23,0xd3a064)
   box(parcel,0,0,0,.07,.212,.233,0xffe7ac)
   m.a.add(parcel)
   scene.add(m.a);clients.set(key,{m,parcel});return clients.get(key)
 }
 return (s,garage)=>{
   for(const {m} of clients.values())m.a.visible=false
   const job=!garage&&s.jobs[s.selected]
   const d=job?distance(s.focus,job):Infinity
   marker.visible=d<110
   if(!marker.visible)return
   marker.position.set(job.x,.055,job.z)
   beacon.position.y=3.8+.2*sin(3*s.time)
   beacon.rotation.y=s.time
   glow.material.opacity=.09+.07*sin(s.time*4)+s.hold*.35
   if(job!==current){
     current=job
     glow.material.color.set(job.color);ring.material.color.set(job.color).multiplyScalar(2)
   }
   if(d>46)return
   const {m,parcel}=client(job.team,Number(job.member))
   const dx=job.x-Math.round(job.x/100)*100,dz=job.z-Math.round(job.z/100)*100
   const x=job.x+(abs(dx)<10?Math.sign(dx)*5.1:0),z=job.z+(abs(dz)<10?Math.sign(dz)*5.1:0)
   m.a.visible=true;m.a.position.set(x,.15,z)
   m.a.rotation.y=Math.atan2(s.focus.x-x,s.focus.z-z)
   const wave=sin(s.time*5),lift=Math.min(1,s.hold*2)
   hands[1].position.set(.31+.13*wave,1.62+.07*wave,.26)
   hands[0].position.set(-.26,.956+.25*lift,.33)
   parcel.visible=s.hold>.14
   parcel.position.copy(hands[0].position);parcel.position.y+=.09
   pose.nod=.041*sin(s.time*3)
   m.lod(3,0,0,0,0,0,0,0,0,0,s.time,pose)
   m.project(m,false,false,false)
 }
}

function tailLights(scene){
 const map=paint(96,96,c=>{
   const glow=c.createRadialGradient(48,48,1,48,48,47)
   glow.addColorStop(0,'#fff');glow.addColorStop(.26,'#ffffff50');glow.addColorStop(1,'#fff0')
   c.fillStyle=glow;c.fillRect(0,0,96,96)
 })
 const red=new T.SpriteMaterial({map,color:0xff0719,depthWrite:false,blending:T.AdditiveBlending,transparent:true})
 const group=new T.Group();scene.add(group)
 for(const side of [-1,1]){
   const lamp=new T.Sprite(red)
   lamp.position.set(side*.64,.79,2.345)
   lamp.scale.set(1.74,.71,1);group.add(lamp)
 }
 shadow(group,0,0,3.67,6.82)
 return (p,index,inside)=>{
   group.visible=!inside
   group.position.set(p.x,0,p.z);group.rotation.y=-p.yaw
   for(const light of group.children)if(light.isSprite)light.position.y=[.81,.79,.76,.91][index]
   red.opacity=p.brake?1:.56
 }
}

// The tyres throw up fine spray at speed. Keep the previous half second
// of wheel positions so a handbrake turn leaves the plume on the bend.
function tyreSpray(scene){
 const map=paint(64,64,g=>{
   const grad=g.createRadialGradient(32,32,1,32,32,32)
   grad.addColorStop(0,'#fff');grad.addColorStop(.45,'#ffffff77');grad.addColorStop(1,'#fff0')
   g.fillStyle=grad;g.fillRect(0,0,64,64)
 })
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 const mist=new T.InstancedMesh(new T.PlaneGeometry(),material,44)
 mist.frustumCulled=false;scene.add(mist)
 const puff=new T.Object3D(),trail=[]
 let last=-1
 return (p,cam,t,rain,garage)=>{
   const power=Math.min(1,(rain?abs(p.speed)*.019:0)+p.slip*.88)
   if(garage||p.speed<2)trail.length=0
   if(!garage&&p.speed>2&&power>.16&&t-last>.022){
     last=t
     for(const side of [-1,1]){
       const x=.88*side,z=1.93
       trail.push({x:p.x+x*cos(p.yaw)-z*sin(p.yaw),z:p.z+x*sin(p.yaw)+z*cos(p.yaw),side,t})
     }
   }
   while(trail.length&&(t-trail[0].t>.45||trail.length>44))trail.shift()
   mist.visible=!!trail.length
   if(!mist.visible)return
   mist.count=trail.length
   material.opacity=.16*power
   material.color.set(p.brake?0xff8e81:0xabc3d4)
   puff.quaternion.copy(cam.quaternion)
   trail.forEach((q,i)=>{
     const a=(t-q.t)/.45,k=.44+a*1.35
     puff.position.set(q.x+q.side*a*.54,.12+a*.56+.05*sin(q.t*121),q.z)
     puff.scale.set(k,k*.69,1).multiplyScalar(1-a*a)
     puff.updateMatrix();mist.setMatrixAt(i,puff.matrix)
   })
   mist.instanceMatrix.needsUpdate=true
 }
}

export function drivingScene(canvas,s,settings){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const software=!!(ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.075,500)
 scene.add(cam)
 const city=westEnd(scene,roads),lamps=boulevard(scene,roads),walk=pedestrians(scene),effects=streetFX(scene,settings)
 const light=cityLight(scene,renderer,lamps,software)
 const person=contact(scene),tail=tailLights(scene),spray=tyreSpray(scene),showroom=newDriver()
 const others=s.cars.map(({kind},i)=>{
   const m=fleetVehicle(kind,trafficColours[i%trafficColours.length]);scene.add(m.root);return m
 })
 const models=[],look=new T.Vector3()
 let cabin,player,lastMode='',lastCamera=-1,viewYaw=0,quality=1,avg=.016,lastWidth=0,lastHeight=0,frames=0
 const roofLimit=(x,z)=>Math.min(abs(x-Math.round(x/100)*100),abs(z-Math.round(z/100)*100))>12.7
 function draw(dt,mode,index,camera,rain,clock,orbit){
   const garage=mode==='garage',p=garage?showroom:s.p
   if(!models[index]){
     const model=motorcar(index);models[index]=model;scene.add(model.root)
   }
   const model=models[index]
   const foot=!garage&&s.foot,focus=foot||p
   const inside=!garage&&!foot&&camera===3
   for(const car of models)if(car)car.root.visible=car===model&&!inside
   model.root.position.set(p.x,0,p.z)
   model.root.rotation.set(p.pitch,-p.yaw,p.roll,'YXZ')
   model.update(p.speed,p.steer,p.brake,dt)
   tail(p,index,inside)
   const ratio=innerWidth/innerHeight,portrait=ratio<.86
   if(inside){
     if(!cabin){cabin=cockpit();cam.add(cabin.root)}
     cabin.update(p,carSpecs[index],index,ratio,clock)
   }
   if(cabin)cabin.root.visible=inside
   if(player)player.root.visible=false
   let near=false
   if(foot){
     player??=streetPlayer(scene)
     const view=shoulderView(s)
     cam.position.set(view.x,view.y,view.z)
     look.set(view.x+view.dx,view.y+view.dy,view.z+view.dz)
     cam.fov=view.fov
     near=view.near
     player.root.visible=!near
     player.update(foot,dt,s.time)
   }else if(inside||!garage&&camera===2){
     const [x,y,z]=inside?[.34,index===3?1.25:1.12,-.08]:model.bonnet
     cam.position.set(p.x+x*cos(p.yaw)-z*sin(p.yaw),inside?y:y+.12,p.z+x*sin(p.yaw)+z*cos(p.yaw))
     look.set(cam.position.x+12*sin(p.yaw),cam.position.y-.61,cam.position.z-12*cos(p.yaw))
     cam.fov=72
   }else{
     const wide=camera===1
     if(garage)viewYaw=p.yaw+2.46+orbit+.17*sin(clock*.42)
     else if(lastMode!==mode||camera!==lastCamera||camera===4)viewYaw=p.yaw+(camera===4?PI:0)
     else viewYaw+=Math.atan2(sin(p.yaw-viewYaw),cos(p.yaw-viewYaw))*(1-Math.exp(-dt*8))
     const speed=clamp(abs(p.speed)/46,0,1)
     let r=garage?(portrait?Math.max(8,5.72/ratio):7.45):(wide?10:6.78)+(portrait?2.65:0)+speed
     const h=garage?(portrait?3.45:2.0):wide?4.75:2.15+speed*.66
     while(r>2&&roofLimit(p.x-sin(viewYaw)*r,p.z+cos(viewYaw)*r))r-=.3
     cam.position.set(p.x-sin(viewYaw)*r,h,p.z+cos(viewYaw)*r)
     const ahead=garage?0:wide?5.1:3.6
     look.set(p.x+sin(viewYaw)*ahead,garage?.81:.72,p.z-cos(viewYaw)*ahead)
     cam.fov=garage?(portrait?44:35):(wide?61:55)+speed*9
   }
   cam.lookAt(look)
   if(garage)cam.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.134,portrait?innerHeight*.10:0,innerWidth,innerHeight)
   else if(cam.view?.enabled)cam.clearViewOffset()
   cam.aspect=ratio;cam.updateProjectionMatrix()
   lastMode=foot?'foot':mode;lastCamera=camera
   if(!software&&frames++>25){
     avg+=.05*(Math.min(.13,dt)-avg)
     if(frames%30===0)quality=clamp(quality+(avg>.036?-.09:avg<.021?.05:0),.68,1)
   }
   const pixels=software?440000:2100000
   const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(pixels/(innerWidth*innerHeight)))*quality*settings.quality*.01
   const w=Math.max(1,Math.floor(innerWidth*scale)),h=Math.max(1,Math.floor(innerHeight*scale))
   if(w!==lastWidth||h!==lastHeight){renderer.setSize(w,h,false);lastWidth=w;lastHeight=h}
   const maxDistance=software?125:220
   others.forEach(({root,update},i)=>{
     const c=s.cars[i]
     root.visible=distance(focus,c)<maxDistance&&(!garage||distance(p,c)>12)
     if(!root.visible)return
     root.position.set(c.x,0,c.z);root.rotation.y=-c.yaw
     update(s.time,c.speed,c.brake,c.pursuing&&settings.flicker)
   })
   city(clock,cam);lamps.cull?.(cam);walk(s.time,focus.x,focus.z,cam,s.people,rain)
   effects(foot,player?.muzzle,s.time,near)
   person(s,garage)
   spray(p,cam,clock,rain,garage)
   light.render(cam,p,clock,rain)
 }
 function dispose(){
   light.dispose()
   const resources=new Set()
   scene.traverse(o=>{
     if(o.geometry)resources.add(o.geometry)
     if(o.skeleton)resources.add(o.skeleton)
     if(o.isInstancedMesh)resources.add(o)
     if(o.material)for(const m of [o.material].flat()){
       resources.add(m)
       if(m.map&&!m.map.name)resources.add(m.map)
     }
   })
   for(const data of resources)data.dispose()
   renderer.dispose();renderer.forceContextLoss()
 }
 return {draw,dispose,software,cam}
}
