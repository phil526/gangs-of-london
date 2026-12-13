import {fragile} from './breakables.js'
import * as T from 'three'
import {box,paint,pi,cyl,sign,orb} from './world.js'

export function atmosphere(scene,outdoors){
 const previous=scene.userData.animate
 const pulse=paint(96,96,c=>{
   let g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#ffffff');g.addColorStop(.16,'#ffffffb6')
   g.addColorStop(.42,'#ffffff45');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const beacons=[]
 if(outdoors)for(let s of [-1,1])for(let j of [-1,1]){
   const m=new T.SpriteMaterial({map:pulse,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0x348dff,fog:false})
   const lamp=new T.Sprite(m)
   lamp.position.set(s*3.4+j*.46,1.91,s*15.7)
   lamp.scale.set(2.76,1.09,1);scene.add(lamp)
   const wash=new T.Mesh(new T.PlaneGeometry(5.1,7.2),new T.MeshBasicMaterial({map:pulse,color:0x2477ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
   wash.rotation.x=-pi/2;wash.position.set(s*3.4+j*1.25,.042,s*15.7);scene.add(wash)
   beacons.push({lamp,wash,j})
 }
 const seed=[]
 for(let i=0;i<620;i++)seed.push((Math.random()-.5)*29,Math.random()*10,Math.random()*109-54.5)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(seed,3))
 const motes=new T.Points(geo,new T.PointsMaterial({map:pulse,transparent:true,depthWrite:false,size:.056,color:0xfff1c4,opacity:.74,blending:T.AdditiveBlending}))
 scene.add(motes)
 let leaves
 if(outdoors){
   leaves=new T.InstancedMesh(new T.IcosahedronGeometry(.061,0),new T.MeshLambertMaterial({color:0xca8636}),72)
   leaves.frustumCulled=false;scene.add(leaves)
 }
 const mat=new T.Matrix4(),yaw=new T.Matrix4(),size=new T.Vector3(1,.144,2)
 scene.userData.animate=t=>{
   previous?.(t)
   motes.position.set(Math.sin(.44*t)*.53,.2*Math.sin(t),Math.cos(.41*t)*.85);motes.updateMatrix()
   for(let {lamp,wash,j} of beacons){
      const power=scene.userData.flicker?Math.sin(t*7.14)*j:.46
      lamp.material.opacity=.11+Math.max(0,power)**2
      wash.material.opacity=lamp.material.opacity*.44
   }
   if(leaves)for(let i=0;i<72;i++){
     const u=t*.57+i*27.74,y=5.7-(t*.79+i*3.12)%6.71
     mat.makeRotationX(y>0?u*2.4:0)
     mat.multiply(yaw.makeRotationY(u)).scale(size)
     mat.setPosition((i%2?1:-1)*(8.96+Math.sin(u)*2.65+i%6*.46),Math.max(.068,y),((i%3)-1)*15+3.43*Math.cos(u*.78))
     leaves.setMatrixAt(i,mat)
   }
   if(leaves)leaves.instanceMatrix.needsUpdate=true
 }
}
// Glazed display cases, crockery, crates and handwritten price boards.
export function display(p,indoor,n,tone){
 const wood=0xb37544,cream=0xffedc8,gold=0xd4a458
 const pastries=new T.IcosahedronGeometry(.5,1),fruit=new T.IcosahedronGeometry(.5,0)
 for(let dir of [-1,1]){
   box(p,0,.237,dir*1.329,3.86,.023,.024,gold)
   box(p,0,.962,dir*1.329,3.86,.023,.024,gold)
   for(let s of [-1,1]){
     box(p,1.875*s,.591,dir*1.327,.026,.74,.026,gold)
     box(p,1.735*s,.591,dir*1.327,.011,.69,.028,gold)
     box(p,1.768*s,2.22,dir*1.15,.054,.046,.078,wood)
     box(p,1.572*s,2.132,dir*1.16,.067,.447,.064,wood).rotation.z=-s*.8
   }
   for(let j=0;j<12;j++){
      const x=(j-5.5)*.369
      cyl(p,x,2.33,1.647*dir,.365,.066,.21,j%2?cream:tone).rotation.x=pi/2
      orb(p,x,2.193,dir*1.285,.078,.093,.078,0xffe9a2)
   }
   for(let i=-2;i<=2;i++){
     const x=i*.716
     box(p,x,1.263,dir*.485,.681,.199,.868,wood)
     for(let k=0;k<3;k++)box(p,x,1.193+.072*k,dir*.921,.664,.05,.031,0xd49f65)
     if(indoor){
       for(let k=0;k<3;k++)for(let j=0;j<2;j++){
         const u=x+.191*(k-1),z=(.273+j*.351)*dir
         box(p,u,1.399,z,.185,.137,.308,[0xae6331,0xe8b156,0xd98d43,0xe5aa61,0xb36336][i+2],pastries)
         if(i%2===0)box(p,u,1.461,z,.121,.016,.067,cream,pastries).rotation.y=.27
       }
     }else{
       for(let k=0;k<16;k++){
         const u=x+.149*(k%4-1.5),z=(.215+Math.floor(k/4)*.177)*dir
         box(p,u,1.413+Math.sin(k*3.8)*.04,z,.168,.185,.17,[0x9dba2d,0xf18627,0xf3c842,0x9e1825,0xea4a23][i+2],fruit)
       }
     }
     if(i%2===0)sign(p,x,1.32,dir*.966,.37,.168,['£1.20','£2','£1.50','£3','£2.50'][i+2],'#152829','#fffad8',dir<0?pi:0)
   }
 }
 if(indoor){
   const glass=new T.MeshBasicMaterial({color:0x82b4c7,transparent:true,opacity:.16,depthWrite:false})
   for(let j of [-1,1]){
     fragile(box(p,j*1.844,1.513,0,.034,.73,1.98,glass))
     for(let k of [-1,1])fragile(box(p,.918*k,1.513,j*.983,1.82,.73,.031,glass))
   }
   box(p,0,1.88,0,3.81,.064,2.053,0xe6c079)
   for(let i=-1;i<=1;i++){
     for(let j of [-1,1]){
       box(p,i*1.834,1.51,j*.981,.038,.71,.035,gold)
       const cup=new T.Group();p.add(cup);cup.position.set(i*.62,0,.63*j);fragile(cup,'cup')
       cyl(cup,0,1.956,0,.298,.084,.29,cream)
       cyl(cup,0,2.046,0,.166,.144,.166,cream)
       cyl(cup,0,2.12,0,.136,.012,.136,0x6b3c28)
     }
   }
 }
}
