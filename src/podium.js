import * as T from 'three'
import {site} from './venues.js'
import {paint} from './world.js'
import {celebrate} from './emotes.js'
import {resetPose} from './motion.js'
import {nameOf} from './highlights.js'
import {factions} from './factions.js'

const $=id=>document.getElementById(id)
const stage=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.05,35)
const rim=new T.DirectionalLight(0xffd68b,3.85),key=new T.DirectionalLight(0xffe9d0,2.35)
rim.position.set(-3,3,-4);key.position.set(2,4,4)
stage.add(key,rim,new T.HemisphereLight(0xe5edff,0xbaaeb9,1.72))

// A shallow lit rostrum above a soft-focus view of this district.
function buildStage(){
 stage.background=paint(1280,720,()=>{})
 const floor=paint(1024,1024,c=>{
   const g=c.createRadialGradient(512,512,0,512,512,490)
   g.addColorStop(0,'#445370');g.addColorStop(.48,'#17243b');g.addColorStop(1,'#070e1a00')
   c.fillStyle=g;c.fillRect(0,0,1024,1024)
   c.globalCompositeOperation='source-atop'
   for(let i=0;i<38000;i++){
     c.fillStyle=Math.random()<.5?'#ccd8e721':'#040b192e'
     c.fillRect(Math.random()*1024,Math.random()*1024,1+Math.random()*2,1)
   }
   for(let n=0;n<=1024;n+=64){
     c.fillStyle='#0006';c.fillRect(0,n,1024,1);c.fillRect(n,0,1,1024)
     c.fillStyle='#fff1';c.fillRect(0,n+1,1024,1);c.fillRect(n+1,0,1,1024)
   }
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:floor,transparent:true,depthWrite:false}))
 mesh.rotation.x=-Math.PI/2;mesh.renderOrder=-1
 stage.add(mesh)
 for(const [radius,width] of [[.53,.017],[.58,.004]]){
   const ring=new T.Mesh(new T.RingGeometry(radius,radius+width,90),new T.MeshBasicMaterial({color:0xffd45e}))
   ring.rotation.x=-Math.PI/2;ring.position.y=.034
   stage.add(ring)
 }
 // Portrait screens have a raised back row, keeping all five silhouettes distinct.
 rostrum=new T.Group()
 for(const [y,h,color] of [[.48,.96,0x1b2538],[.96,.022,0xfabe47],[1,.06,0x36415a]]){
   const box=new T.Mesh(new T.BoxGeometry(1.87,h,1),new T.MeshLambertMaterial({color}))
   box.position.set(0,y,-1.29);rostrum.add(box)
 }
 stage.add(rostrum)
 const foil=new T.InstancedMesh(new T.PlaneGeometry(.018,.049),new T.MeshBasicMaterial({side:T.DoubleSide}),210)
 foil.frustumCulled=false
 stage.add(foil)
 return foil
}
let foil,rostrum
function backdrop(venue,color){
 const tex=stage.background,c=tex.image.getContext('2d')
 c.fillStyle='#071326';c.fillRect(0,0,1280,720)
 c.save()
 c.filter='blur(6px)';c.globalAlpha=.64
 c.drawImage($('stop'+site(venue)),-20,-20,1320,760)
 c.restore()
 const g=c.createLinearGradient(0,0,0,720)
 for(const [stop,colour] of [[0,'#060c1b'],[.42,'#0e19304a'],[.65,'#0711248c'],[.86,'#080e1d'],[1,'#050914']])g.addColorStop(stop,colour)
 c.fillStyle=g;c.fillRect(0,0,1280,720)
 c.globalCompositeOperation='lighter'
 for(const x of [180,640,1100]){
   const glow=c.createRadialGradient(x,408,4,x,408,305)
   glow.addColorStop(0,x===640?'#ffbc677e':color+'73');glow.addColorStop(1,'transparent')
   c.fillStyle=glow;c.fillRect(0,0,1280,720)
 }
 c.globalCompositeOperation='source-over';tex.needsUpdate=true
 for(let i=0;i<foil.count;i++)foil.setColorAt(i,new T.Color([color,'#ffe89b','#ffbb27','#fff3db'][i%4]))
 foil.instanceColor.needsUpdate=true
}
const card=new T.Object3D()
function confetti(t){
 for(let i=0;i<foil.count;i++){
   const x=(i*3.816%7.4)-3.7+.18*Math.sin(t*2+i)
   const fall=(i*1.337+t*(.57+.21*Math.cos(i)))%3.9
   card.position.set(x,3.9-fall,i%5===0?1.2:-1-(i*.75%2))
   card.rotation.set(2.1*t+i,4.2*t+i*.52,i+Math.sin(i+t*4))
   card.scale.setScalar(Math.min(1,(3.9-fall)*4))
   card.updateMatrix();foil.setMatrixAt(i,card.matrix)
 }
 foil.instanceMatrix.needsUpdate=true
}

export function podium({side,star},venue,scene){
 foil??=buildStage()
 const crew=factions[star.faction]
 backdrop(venue,crew.color)
 const rest=side.filter(a=>a!==star)
 const lineup=[rest[2],rest[0],star,rest[1],rest[3]]
 const names=$('lineup')
 names.replaceChildren()
 const labels=lineup.map((a,i)=>{
   resetPose(a)
   const root=a.char.a
   stage.add(root);root.visible=true;a.marker.visible=false
   const label=document.createElement('span')
   label.textContent=nameOf(a)
   if(i===2)label.className='star'
   names.appendChild(label)
   return label
 })
 const foot=new T.Vector3()
 return {
   close(){
     for(const a of lineup){scene.add(a.char.a);a.char.a.visible=false}
   },
   draw(renderer,t,aspect){
     const narrow=aspect<=.74
     rostrum.visible=narrow
     const crop=Math.min(1,aspect*9/16)
     stage.background.repeat.x=crop
     stage.background.offset.x=(1-crop)*.5
     const zoom=T.MathUtils.smoothstep(t,0,5.8)
     const span=narrow?Math.max(3.75/aspect,6.98):Math.max(3.22,5.55/aspect)
     const d=span/(2*Math.tan(Math.PI/12))+.36*(1-zoom)
     camera.aspect=aspect
     camera.position.set(.34*Math.sin(t*.65-.93),narrow?2.5:1.46-.31*zoom,d)
     camera.lookAt(0,narrow?1.38:1.02,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
     lineup.forEach((a,i)=>{
       const {char}=a,root=char.a,k=i-2
       const rear=narrow&&Math.abs(k)===1
       root.position.set(narrow?k*.515:k*.984,rear?1.03:0,rear?-1.29:-.23*Math.abs(k))
       root.rotation.set(0,-k*.125,0)
       celebrate(char,i,t);char.project(char,false,false,false)
       foot.copy(root.position)
       if(rear)foot.y+=2.3
       foot.project(camera)
       const label=labels[i]
       label.style.left=(50+50*foot.x)+'%'
       label.style.top=(50-50*foot.y)+'%'
     })
     confetti(t)
     renderer.clear();renderer.render(stage,camera)
   }
 }
}
