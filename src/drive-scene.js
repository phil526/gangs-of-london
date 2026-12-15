import * as T from 'three'
import {motorcar,carSpecs} from './motorcars.js'
import {cockpit} from './cockpit.js'
import {cityLight} from './drive-light.js'
import {fleetVehicle,pedestrians} from './fleet.js'
import {boulevard} from './boulevard.js'
import {westEnd} from './westend.js'
import {nightArt} from './night-art.js'
import {inside as hallAt,staff} from './night-spots.js'
import {underpass} from './underpass.js'
import {londonBridge} from './london-bridge.js'
import {cityLife} from './city-life.js'
import {roads,distance,clamp,newDriver,starts} from './drive-sim.js'
import {streetPlayer} from './street-player.js'
import {cycleTraffic} from './drive-cycles.js'
import {streetFX} from './street-fx.js'
import {clearance,shoulderView} from './on-foot.js'
import {character} from './cast.js'
import {teamSize} from './factions.js'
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
 let current,lastClient,lastTime=-1
 const clients=new Map()
 scene.add(marker)
 const hands=[-1,1].map(s=>({position:new T.Vector3(s*.27,.856,.1),pole:new T.Vector3(s*.36,1.15,-.3),rotation:new T.Euler()}))
 const pose={hands,nod:0,tilt:0,smile:0,clap:true}
 function client(team,id){
   const key=team*teamSize+id
   if(clients.has(key))return clients.get(key)
   const m=character(team,id)
   const parcel=new T.Group()
   box(parcel,0,0,0,.34,.21,.23,0xd3a064)
   box(parcel,0,0,0,.07,.212,.233,0xffe7ac)
   m.p.add(parcel)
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
   const target=Math.atan2(s.focus.x-x,s.focus.z-z),dt=s.time-lastTime
   const diff=target-m.a.rotation.y
   m.a.rotation.y=target-(lastClient===m&&dt>=0&&dt<.25?Math.atan2(sin(diff),cos(diff))*Math.exp(-dt*5):0)
   lastClient=m;lastTime=s.time
   const {smoothstep,lerp}=T.MathUtils,t=s.time+job.team*7+Number(job.member)
   const lift=smoothstep(s.hold,0,.68),wave=sin(t*8.5),idle=sin(t*1.25)
   const hail=smoothstep(sin(t*1.8),-.36,.46)*smoothstep(d,5,12)*(1-lift)
   m.p.position.x=.016*idle
   m.p.rotation.set(.056*lift+.009*sin(t*2.8),.115*hail-.117*lift,-.036*idle)
   hands[1].position.set(.28+.17*hail+.113*wave*hail,lerp(.87,1.61+.043*wave,hail),.14+.099*hail)
   hands[1].rotation.set(lerp(PI-.27,0,hail),-1.35*hail,-.31*wave*hail,'ZXY')
   hands[0].position.set(-.29+.14*lift,.971+.2*lift,.21+.23*lift)
   hands[0].rotation.set(lerp(PI-.42,PI*.5,lift),-1.5*lift,0)
   parcel.visible=s.hold>.04
   parcel.scale.setScalar(smoothstep(s.hold,.04,.21))
   parcel.position.copy(hands[0].position);parcel.position.y+=.136-.91
   parcel.position.z+=.055*lift
   pose.nod=.022*sin(t*3)+.133*sin(PI*lift)
   pose.tilt=-.043*hail
   pose.smile=1-smoothstep(d,7,13)
   m.lod(d,.7*sin(target-m.a.rotation.y),0,0,0,0,0,0,0,0,s.time,pose)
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

// Frame the open doorway from the rear quarter. Check progressively
// shallower angles on narrow streets before shortening the camera boom.
function doorCamera(cam,look,s,portrait){
 const {p,foot:f,transfer:t}=s
 const {phase,side,enter,walking}=t
 const {lerp,smoothstep}=T.MathUtils
 const weight=enter?smoothstep(t.elapsed,0,.42)*smoothstep(phase,0,.27):
   smoothstep(phase,0,.27)*(1-smoothstep(phase,.76,1))
 const a=cos(p.yaw),b=sin(p.yaw)
 const step=smoothstep(phase,.22,.82)
 const centre=side*(.76+.47*step),aft=.06+.21*step
 const target=new T.Vector3(p.x+a*centre-b*aft,.83+.13*step,p.z+b*centre+a*aft)
 if(walking){
   target.x=lerp(target.x,f.x,.56);target.z=lerp(target.z,f.z,.56)
 }
 const radius=portrait?5.22:4.06
 const rise=(portrait?1.22:.82)+.3*step
 const len=Math.hypot(radius,rise)
 const boom=new T.Vector3(),best=new T.Vector3()
 let room=0
 for(const factor of [1,.72,.43,.16]){
   const angle=side*(1.04-.17*step)*factor
   boom.set(radius*sin(angle-p.yaw),rise,radius*cos(angle-p.yaw)).normalize()
   const space=clearance(s,target.x,target.y,target.z,boom.x,boom.y,boom.z,len+.26,true)-.25
   if(space>room){best.copy(boom);room=space}
   if(room>=len)break
 }
 const reach=clamp(room,1.35,len)
 const framed=target.clone().addScaledVector(best,reach)
 // Interpolate around the focal point so the lens can't pass through
 // the roof if the player looked back at the car from the opposite angle.
 const start=cam.position.clone().sub(target)
 const yaw=Math.atan2(start.x,start.z)
 const diff=Math.atan2(best.x,best.z)-yaw
 const azimuth=yaw+weight*Math.atan2(sin(diff),cos(diff))
 const r=lerp(Math.hypot(start.x,start.z),reach*radius/len,weight)
 look.sub(cam.position).setLength(len).add(cam.position).lerp(target,weight)
 cam.position.set(target.x+r*sin(azimuth),lerp(cam.position.y,framed.y,weight),target.z+r*cos(azimuth))
 cam.fov=lerp(cam.fov,(portrait?56:43)+Math.min(25,(len-reach)*10),weight)
}

export function drivingScene(canvas,s,settings){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const software=!!(ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.075,500)
 scene.add(cam)
 const city=westEnd(scene,roads),lamps=boulevard(scene,roads),walk=pedestrians(scene),effects=streetFX(scene,settings)
 const cycles=cycleTraffic(scene)
 const tunnel=underpass(scene,lamps),bridge=londonBridge(scene,lamps),life=cityLife(scene,roads)
 const light=cityLight(scene,renderer,lamps,software)
 const interiors=nightArt(scene,s)
 const person=contact(scene),tail=tailLights(scene),spray=tyreSpray(scene)
 // Preview inside each landmark, then start the drive on the approach.
 const showroom=starts.map(({previewZ,z},i)=>({...newDriver(i),z:previewZ??z}))
 const others=s.cars.map(({kind},i)=>{
   const m=fleetVehicle(kind,trafficColours[i%trafficColours.length],i);scene.add(m.root);return m
 })
 const models=[],look=new T.Vector3()
 let cabin,player,lastMode='',lastCamera=-1,viewYaw=0,quality=1,avg=.016,lastWidth=0,lastHeight=0,frames=0
 const roofLimit=(x,z)=>Math.min(abs(x-Math.round(x/100)*100),abs(z-Math.round(z/100)*100))>12.7
 function draw(dt,mode,index,camera,rain,clock,orbit,origin=0){
   const garage=mode==='garage',p=garage?showroom[origin]:s.p
   if(!models[index]){
     const model=motorcar(index);models[index]=model;scene.add(model.root)
   }
   const model=models[index]
   const foot=!garage&&s.foot,focus=foot||p
   const transfer=!garage&&s.transfer
   const inside=!garage&&!foot&&camera===3
   model.setDoor(transfer?.side,transfer?.open||0)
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
   if(foot)player??=streetPlayer(scene)
   const mounted=cycles(s,garage,player,cam,look,portrait,dt)
   if(mounted)near=!player.root.visible
   else if(foot&&(!transfer||transfer.phase>.5)){
     const view=shoulderView(s)
     cam.position.set(view.x,view.y,view.z)
     look.set(view.x+view.dx,view.y+view.dy,view.z+view.dz)
     cam.fov=view.fov
     near=view.near
     if(!transfer){
       player.root.visible=!near
       player.update(foot,dt,s.time)
     }
   }else if(inside||!garage&&!transfer&&camera===2){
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
   if(transfer){
     const {side,phase,open,walking}=transfer
     player.root.visible=true
     if(walking)player.update(foot,dt,s.time)
     else{
       player.seat(p,side,phase,index,s.time,open)
       player.root.position.y+=(foot.y-.018)*T.MathUtils.smoothstep(phase,.39,.76)
     }
     doorCamera(cam,look,s,portrait)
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
     const d=distance(focus,c)
     root.visible=d<maxDistance&&(!garage||d>12)
     if(!root.visible)return
     root.position.set(c.x,0,c.z);root.rotation.y=-c.yaw
     update(s.time,c.speed,c.brake,c.pursuing&&settings.flicker,d,c,settings.flicker)
   })
   city(clock,cam);lamps.cull(cam,clock)
   tunnel(s.time,cam);bridge(s.time,cam);life(clock,cam,rain)
   interiors(cam)
   walk(s.time,focus.x,focus.z,cam,s.people,rain,staff)
   effects(mounted?null:foot,player?.muzzle,s.time,near)
   person(s,garage)
   spray(p,cam,clock,rain&&(abs(p.x-400)>14||abs(p.z-350)>39),garage)
   light.render(cam,p,clock,rain&&!hallAt(cam.position))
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
