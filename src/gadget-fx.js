import * as T from 'three'
import {TEAR_GAS,FLASH_GRENADE,SMOKE_GRENADE} from './kit.js'
import {GAS_RANGE,SMOKE_RANGE} from './tactical.js'
import {paint} from './world.js'

const {sin,cos,PI}=Math,turn=2*PI
const {clamp,smoothstep}=T.MathUtils
const palette={5:0x2ceeff,6:0xff7021,8:0xffc11d,9:0xae53ff,[FLASH_GRENADE]:0xfff2c5}

// Transparent sprites are sorted by depth by Three, so the smoke can overlap
// scenery and other puffs as the camera moves around or through a cloud.
function cloudTexture(){
 return paint(256,256,c=>{
   let seed=2351
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<170;i++){
     const a=turn*rand(),r=Math.sqrt(rand())*86,x=128+sin(a)*r,y=128+cos(a)*r
     const size=15+rand()*27
     const level=Math.floor(240-y*.34+rand()*42)
     const g=c.createRadialGradient(x,y,0,x,y,size)
     g.addColorStop(0,'rgba('+level+','+(level+7)+','+(level+4)+',.54)')
     g.addColorStop(.52,'rgba('+level+','+level+','+level+',.28)')
     g.addColorStop(1,'rgba(220,235,230,0)')
     c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size)
   }
 })
}
function spriteTexture(star){
 return paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffffac')
   g.addColorStop(.5,'#ffffff32');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
   if(!star)return
   c.fillStyle='#fff';c.beginPath()
   for(let i=0;i<10;i++){
     const a=i*PI/5,r=i%2?17:44
     c.lineTo(64+r*sin(a),64-r*cos(a))
   }
   c.closePath();c.fill()
 })
}

export function gadgetFX(scene,settings){
 const root=new T.Group()
 root.name='Gadget effects';scene.add(root)
 const events=[],halos=new Map(),clouds=[],shocks=new Map()
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0),direction=new T.Vector3(),tint=new T.Color()
 const a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3()
 const batches=[]
 let mist
 function batch(geometry,limit,map){
   const material=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,transparent:true,
     depthWrite:false,blending:T.AdditiveBlending})
   material.forceSinglePass=true
   // Keep the shape of the star and glow cards in camera space, while
   // the instance translations stay in the world for depth testing.
   if(map)material.onBeforeCompile=shader=>{
     shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
       vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
       mvPosition.xy+=(instanceMatrix*vec4(transformed,0.)).xy;
       gl_Position=projectionMatrix*mvPosition;
     `)
   }
   const mesh=new T.InstancedMesh(geometry,material,limit)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false;mesh.visible=false;mesh.count=0
   root.add(mesh);batches.push(mesh)
   return (color,power)=>{
     if(power<=0||mesh.count===limit)return
     dummy.updateMatrix()
     mesh.setColorAt(mesh.count,tint.set(color).multiplyScalar(power))
     mesh.setMatrixAt(mesh.count++,dummy.matrix)
   }
 }
 const card=new T.PlaneGeometry()
 const glow=batch(card,192,spriteTexture(false)),star=batch(card,160,spriteTexture(true))
 const streak=batch(new T.CylinderGeometry(.45,.95,1,5,1,true),1024)
 const ring=batch(new T.RingGeometry(.97,1,80).rotateX(-PI/2),60)
 const band=batch(new T.RingGeometry(.81,1,80).rotateX(-PI/2),32)
 function sprite(draw,point,size,color,intensity,angle=0){
   dummy.position.copy(point);dummy.scale.setScalar(size)
   dummy.rotation.set(0,0,angle)
   draw(color,intensity)
 }
 function line(from,to,width,color,power){
   direction.subVectors(to,from)
   const length=direction.length()
   if(length<.0001)return
   dummy.position.copy(from).lerp(to,.5)
   dummy.scale.set(width,length,width)
   dummy.quaternion.setFromUnitVectors(up,direction.multiplyScalar(1/length))
   streak(color,power)
 }
 function wave(point,radius,tilt,color,power){
   dummy.position.copy(point);dummy.rotation.set(tilt,0,tilt*.44)
   dummy.scale.setScalar(radius)
   ring(color,power)
   band(color,power*.19)
 }
 function cloud(at,now,gas){
   let cloud=clouds.find(c=>!c.group.visible||c.born+7<=now)
   if(!cloud){
     const group=new T.Group()
     root.add(group)
     mist??=cloudTexture()
     // The cloud expands out from a denser central bank, with smaller
     // billows along its edge. Reuse all 24 sprites on the next drop.
     for(let i=0;i<24;i++){
       const m=new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,
         color:i<8?0xc1e3d9:i%2?0x8dadac:0xdeefe6,opacity:0})
       group.add(new T.Sprite(m))
     }
     cloud={group,born:0};clouds.push(cloud)
   }
   cloud.gas=gas
   cloud.group.children.forEach((p,i)=>p.material.color.setHex(gas?(i<8?0xc5c97d:i%2?0x89965f:0xe1dc97):(i<8?0xc1e3d9:i%2?0x8dadac:0xdeefe6)))
   cloud.group.position.copy(at);cloud.group.visible=true;cloud.born=now
 }
 function updateCloud({group,born,gas},now){
   if(!group.visible)return
   const age=now-born
   if(age>=7){group.visible=false;return}
   const opacity=smoothstep(age,0,.3)*(1-smoothstep(age,6,7))
   const spread=.12+.88*smoothstep(age,0,gas?.83:.55)
   const scale=(gas?GAS_RANGE:SMOKE_RANGE)/3
   for(let i=0;i<group.children.length;i++){
     const puff=group.children[i],outer=i>=8
     const angle=i*2.39996+age*(outer?.106:-.183)
     const radius=scale*spread*(outer?1.65+.39*sin(i*73+age*.32):.71)
     const lift=(i%4)*.39+.33*sin(age*1.47+i*3.35)
     puff.position.set(cos(angle)*radius,spread*(.61+lift),sin(angle)*radius)
     puff.scale.setScalar((outer?2.98:4.65)*spread*(gas?1.36:scale)*(1+.17*sin(i+age*1.14)))
     puff.material.opacity=opacity*(outer?.68:.87)*(gas?.49:1)
     puff.material.rotation=i*1.41+age*(i%2?-.17:.14)
   }
 }
 function burst(slot,at,now){
   if(slot===SMOKE_GRENADE||slot===TEAR_GAS){cloud(at,now,slot===TEAR_GAS);return}
   events.push({slot,at:at.clone(),born:now,life:slot===FLASH_GRENADE?.46:slot===5?.78:1.13})
 }
 function bolt(slot,from,to,now){
   const axis=to.clone().sub(from).normalize()
   const side=axis.clone().cross(Math.abs(axis.y)>.95?new T.Vector3(1,0,0):up).normalize()
   events.push({slot,from:from.clone(),at:to.clone(),side,vertical:axis.cross(side),
     born:now,life:.25})
 }
 function stun(actor,until,slot){
   halos.set(actor,{until,color:palette[slot]??palette[5]})
 }
 // Unlike a halo, the arcs stay on through the first part of the fall.
 function shock(actor,until){shocks.set(actor,until)}
 function showBurst(event,t){
   const {slot,at}=event,cyan=slot===5,color=palette[slot]
   const ease=1-(1-t)**3,fade=(1-t)**2
   const intensity=settings.flicker?1:.43
   p.copy(at);p.y+=.14+.32*ease
   if(slot===FLASH_GRENADE){
     sprite(glow,p,2.5+6*ease,color,1.4*fade*intensity)
     sprite(star,p,2.6+3*ease,0xfffaf2,fade*intensity,.06)
     wave(p,.14+4*ease,.11,color,fade*.78*intensity)
     return
   }
   sprite(glow,p,1.1+4.8*ease,color,1.6*fade*intensity)
   sprite(star,p,.9+2.5*ease,cyan?0xd6ffff:0xffebb7,fade*intensity,1.7*t)
   wave(p,.18+3*ease,.05,color,fade*1.36*intensity)
   if(cyan){
     wave(p,.15+1.84*ease,1.18,0x6ef8ff,fade*intensity)
     wave(p,.15+1.84*ease,-1.18,0x73bdff,fade*intensity)
   }else{
     p.y+=.54*ease
     wave(p,.22+2.12*ease,-.07,0xffb024,fade*.81*intensity)
   }
   for(let j=0;j<42;j++){
     const k=clamp(t*(1.18+.29*sin(j*4.7)),0,1)
     if(k===1)continue
     const angle=j*2.39996,r=(1-(1-k)**2)*(1.86+.79*cos(j*1.47))
     const h=1.64+1.12*sin(j*2.04),fall=cyan?.87:2.05
     const dx=sin(angle),dz=cos(angle)
     a.set(dx*r,.18+Math.max(0,k*(h*2.2-k*fall*h)),dz*r).add(at)
     b.set(dx*(.39-k*.32),(h*.25-fall*h*k*.22),dz*(.39-k*.32)).add(a)
     const strength=(1-k)*intensity,accent=j%3?color:cyan?0xafffff:0xffec8d
     line(a,b,.033*(1-k),accent,strength*1.74)
     if(j%3===0)sprite(cyan?star:glow,b,cyan?.38:.57,color,strength,angle+k*2)
   }
 }
 function showBolt(event,t){
   const {from,at,slot,side,vertical}=event
   const color=palette[slot],level=settings.flicker?1:.48
   const strength=level*(1-smoothstep(t,.46,1)),n=slot===8?8:18
   for(let strand=0;strand<2;strand++){
     a.copy(from)
     for(let j=1;j<=n;j++){
       const u=j/n,phase=j*4.2+strand*12.8+t*(settings.flicker?5:1)
       const r=sin(u*PI)*(strand?.19:.093)
       b.copy(from).lerp(at,u).addScaledVector(side,r*cos(phase)).addScaledVector(vertical,r*sin(phase*1.37))
       line(a,b,strand?.011:.023,strand?color:0xfff8e6,strength*1.54)
       line(a,b,strand?.034:.072,color,strength*.5)
       if(j%3===0)sprite(glow,b,.34,color,strength*.48)
       a.copy(b)
     }
   }
   sprite(glow,at,.89+t*.87,color,.91*strength)
   sprite(star,at,.42,color,strength,t)
 }
 function update(now){
   for(const mesh of batches)mesh.count=0
   for(const c of clouds)updateCloud(c,now)
   for(let i=events.length-1;i>=0;i--){
     const event=events[i],t=(now-event.born)/event.life
     if(t>=1)events.splice(i,1)
     else if(t>=0)(event.from?showBolt:showBurst)(event,t)
   }
   for(const [actor,{until,color}] of halos){
     if(actor.dead||until<=now||actor.stunUntil<=now){halos.delete(actor);continue}
     const fade=smoothstep(until-now,0,.23)
     p.set(actor.x,(actor.y||0)+2.35-.56*(actor.duck||0)-.86*(actor.prone||0),actor.z)
     wave(p,.362,.16*sin(now*2),color,fade*.56)
     for(let i=0;i<5;i++){
       const angle=now*2.6+turn*i/5
       b.set(.36*cos(angle),.085*sin(angle*2+now),.36*sin(angle)).add(p)
       sprite(glow,b,.45,color,fade*.68)
       sprite(star,b,.225*fade,i%2?0xffe22e:color,1.42*fade,angle)
     }
   }
   for(const [actor,until] of shocks){
     if(until<=now){shocks.delete(actor);continue}
     const bright=smoothstep(until-now,0,.2)*(settings.flicker?1:.45),jump=settings.flicker?Math.floor(now*26):0
     const lean=1-smoothstep(until-now,.05,.4)
     for(let i=0;i<6;i++){
       const angle=turn*i/6+jump*1.7,h=.3+1.3*((i*.37+jump*.61)%1)*(1-.45*lean)
       a.set(actor.x+.3*cos(angle),(actor.y||0)+h,actor.z+.3*sin(angle))
       for(let j=1;j<=4;j++){
         const swing=angle+j*.55,r=.24+.13*sin(j*5.1+jump*2.3+i)
         b.set(actor.x+r*cos(swing),(actor.y||0)+h+.17*sin(j*3.7+jump+i*2),actor.z+r*sin(swing))
         line(a,b,.014,0xf2fbff,1.7*bright);line(a,b,.045,0x4fb4ff,.62*bright)
         a.copy(b)
       }
       if(i%2)sprite(glow,b,.42,0x6fc4ff,.7*bright)
     }
   }
   for(const mesh of batches){
     mesh.visible=mesh.count>0
     if(!mesh.visible)continue
     mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
   }
 }
 function clear(){
   events.length=0;halos.clear();shocks.clear()
   for(const c of clouds)c.group.visible=false
   for(const mesh of batches){mesh.count=0;mesh.visible=false}
 }
 return {root,burst,bolt,stun,shock,update,clear}
}
