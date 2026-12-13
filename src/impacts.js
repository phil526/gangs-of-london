import * as T from 'three'
import {paint} from './world.js'

// Build a small spatial index over the visible, static faces. Reflections,
// moving stock, foliage and independently destructible props aren't receivers.
function receivers(stage){
 const bins=new Map(),span=4
 const cell=v=>Math.floor(v/span)
 const key=(x,z)=>x+256*z
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),triangle=new T.Triangle(a,b,c)
 stage.updateMatrixWorld(true)
 stage.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.matrixWorld.determinant()<=0)return
   const m=o.material,ground=o.name==='marble'||o.name==='wet paving'
   if(!ground&&(!m.isMeshBasicMaterial||!m.vertexColors||m.alphaTest||m.transparent))return
   const g=o.geometry
   let pos=g.attributes.position
   if(!o.matrixWorld.equals(identity))pos=pos.clone().applyMatrix4(o.matrixWorld)
   const group={pos,index:g.index,kind:m.map?.name==='tile'?'tile':ground||m.map?.name?'stone':'paint'}
   for(let i=0;i<(g.index?.count??pos.count);i+=3){
     read(group,i)
     if(triangle.getArea()<.004)continue
     const x1=cell(Math.max(a.x,b.x,c.x)),z1=cell(Math.max(a.z,b.z,c.z))
     for(let x=cell(Math.min(a.x,b.x,c.x));x<=x1;x++)for(let z=cell(Math.min(a.z,b.z,c.z));z<=z1;z++){
       const id=key(x,z)
       if(!bins.has(id))bins.set(id,[])
       bins.get(id).push(group,i)
     }
   }
 })
 function read({pos,index},i){
   a.fromBufferAttribute(pos,index?index.getX(i):i)
   b.fromBufferAttribute(pos,index?index.getX(i+1):i+1)
   c.fromBufferAttribute(pos,index?index.getX(i+2):i+2)
 }
 const ray=new T.Ray(),p=a.clone(),point=a.clone(),normal=a.clone()
 // Walk cells in ray order. Most marks only need the first one or two.
 return (from,to)=>{
   ray.origin.copy(from)
   const dir=ray.direction.subVectors(to,from)
   let distance=Math.min(66,dir.length()+.48),kind
   dir.normalize()
   let x=cell(from.x),z=cell(from.z)
   const sx=Math.sign(dir.x),sz=Math.sign(dir.z)
   let tx=sx?((x+(sx>0))*span-from.x)/dir.x:Infinity
   let tz=sz?((z+(sz>0))*span-from.z)/dir.z:Infinity
   for(;;){
     const bin=bins.get(key(x,z))
     if(bin)for(let i=0;i<bin.length;i+=2){
       read(bin[i],bin[i+1])
       if(!ray.intersectTriangle(a,b,c,false,p))continue
       const d=p.distanceTo(from)
       if(d<.05||d>=distance)continue
       distance=d;kind=bin[i].kind
       point.copy(p);triangle.getNormal(normal)
     }
     if(Math.min(tx,tz)>=distance)break
     if(tx<tz){x+=sx;tx+=span/Math.abs(dir.x)}
     else{z+=sz;tz+=span/Math.abs(dir.z)}
   }
   if(!kind)return null
   if(normal.dot(dir)>0)normal.negate()
   return {point,normal,kind}
 }
}
const identity=new T.Matrix4()
const inks=new Map()
function texture(kind){
 if(inks.has(kind))return inks.get(kind)
 const map=paint(192,192,c=>{
   c.translate(96,96)
   const tile=kind==='tile',painted=kind==='paint'
   const soot=c.createRadialGradient(0,0,6,0,0,77)
   soot.addColorStop(0,'#140f0bf5');soot.addColorStop(.53,'#25170e63');soot.addColorStop(1,'#281b1300')
   c.fillStyle=soot;c.fillRect(-80,-80,160,160)
   for(let j=0;j<(tile?9:5);j++){
     c.rotate(2.4)
     c.lineWidth=tile?1.8:1.35;c.strokeStyle=painted?'#c6d4dfa0':'#130d0ad4'
     c.beginPath();c.moveTo(12,2)
     for(let x=23;x<(tile?88:65);x+=12)c.lineTo(x,Math.random()*14-7)
     c.stroke()
   }
   for(let i=0;i<64;i++){
     c.rotate(2.4)
     c.fillStyle=i%3?'#130e0ca1':'#e8dabf93'
     c.fillRect(32+Math.random()*48,0,1+Math.random()*5,1+Math.random()*3)
   }
   const profile=Array.from({length:28},()=>.7+Math.random()*.42)
   function layer(radius,colour,y){
     c.beginPath()
     profile.forEach((v,i)=>{
       const a=i*Math.PI/14
       c.lineTo(Math.cos(a)*radius*v,y+Math.sin(a)*radius*v)
     })
     c.fillStyle=colour;c.fill()
   }
   layer(47,'#171618cb',0)
   layer(43,tile?'#f2efdf':painted?'#bac4c9':'#c3b6a6',-1)
   layer(37,painted?'#525a5e':'#735d4d',3)
   layer(30,'#342b28',-1)
   layer(22,'#0b0909',-3)
 })
 inks.set(kind,map);return map
}

export function surfaceDamage(stage){
 const cast=receivers(stage)
 const stamp=new T.Object3D(),axis=new T.Vector3(0,0,1),pools=new Map()
 const haze=paint(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'#eee5d6d0');g.addColorStop(1,'#c6c2ba00')
   c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const clouds=Array.from({length:6},()=>{
   const m=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false}))
   m.visible=false;stage.add(m);return m
 })
 let current=0
 function hit(from,to,now,puff=true){
   const face=cast(from,to)
   if(!face)return false
   const {point,normal,kind}=face
   if(!pools.has(kind)){
     const material=new T.MeshBasicMaterial({map:texture(kind),transparent:true,depthWrite:false,
       polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
     const group=new T.InstancedMesh(new T.PlaneGeometry(),material,56)
     group.frustumCulled=false;group.count=0;group.name='Impact '+kind
     group.instanceMatrix.setUsage(T.DynamicDrawUsage)
     group.renderOrder=1;stage.add(group)
     pools.set(kind,{group,next:0})
   }
   const pool=pools.get(kind),mesh=pool.group
   stamp.position.copy(point).addScaledVector(normal,.003)
   stamp.quaternion.setFromUnitVectors(axis,normal)
   stamp.rotateZ(Math.random()*Math.PI*2)
   stamp.scale.setScalar((kind==='tile'?.32:.245)*(.84+Math.random()*.29))
   stamp.updateMatrix()
   mesh.setMatrixAt(pool.next,stamp.matrix)
   pool.next=(pool.next+1)%mesh.instanceMatrix.count
   mesh.count=Math.min(mesh.count+1,mesh.instanceMatrix.count)
   mesh.instanceMatrix.needsUpdate=true
   if(puff){
     const dust=clouds[current++%clouds.length]
     dust.position.copy(point).addScaledVector(normal,.095)
     dust.userData.start=now;dust.visible=true
   }
   return true
 }
 function update(now){
   for(const puff of clouds)if(puff.visible){
     const t=(now-puff.userData.start)*2.5
     if(t<0||t>=1){puff.visible=false;continue}
     puff.material.opacity=.57*(1-t)
     puff.scale.setScalar(.21+t*.83)
   }
 }
 function reset(){
   for(const pool of pools.values())pool.group.count=pool.next=0
   for(const obj of clouds)obj.visible=false
 }
 return {hit,update,reset}
}
