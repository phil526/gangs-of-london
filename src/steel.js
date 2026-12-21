// The guns wear black steel and walnut. Crew colours stay on the gloves and sleeves.
import * as T from 'three'
import {box,cyl,pi} from './world.js'
import {lacquer} from './finish.js'

// Main metal, worn edge and shadowed parts, in the order of a crew's paint.
export const gunPaint=[0x48515c,0xa0aab5,0x2a3038]
export const steel={blue:0x414a55,lit:0x606a76,worn:0x98a2ac,bright:0xa7afb7,ink:0x101318,wood:0xb8622c,brass:0xc79a45}
export const ring=new T.CylinderGeometry(.5,.5,1,28)
export function pipe(p,x,y,z,w,d,c){box(p,x,y,z,w,d,w,c,ring).rotation.x=pi/2}

// Sweep an oval through a row of [z, y, half width, half height].
export function loft(p,rows,colour,squash=1){
 const pos=[],uv=[],indices=[],n=40
 rows.forEach(([z,y,w,h],k)=>{
   for(let j=0;j<n;j++){
     const a=j*2*pi/n,i=k*n+j,next=k*n+(j+1)%n,c=Math.cos(a),s=Math.sin(a)
     // Flatten the sides a little, as on a real stock.
     pos.push(w*Math.sign(c)*Math.abs(c)**squash,y+h*s,z);uv.push(j/n,k)
     if(k)indices.push(i-n,next-n,i,i,next-n,next)
   }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return box(p,0,0,0,1,1,1,colour,geo)
}
// Batch the wood on its own, then darken it along the grain.
export function grain(wood,coat=.4){
 lacquer(wood,coat)
 for(const mesh of wood.children){
   const {position,color}=mesh.geometry.attributes
   if(!color)continue
   for(let i=0;i<position.count;i++){
     const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
     const a=x*96+y*171+Math.sin(z*13+x*30)*1.7+2*Math.sin(y*31-z*9)
     const k=.93+.2*Math.sin(a)+.13*Math.sin(a*.47+z*7)
     color.setXYZ(i,color.getX(i)*k,color.getY(i)*k**1.4,color.getZ(i)*k)
   }
 }
}
export function screw(p,x,y,z,size=.026,turn=.7){
 const s=Math.sign(x)
 cyl(p,x,y,z,size,.008,size,steel.worn).rotation.z=pi/2
 box(p,x+s*.005,y,z,.002,size*.16,size*.8,steel.ink).rotation.x=turn
}
export function crown(p,x,y,z,size=.05){
 const shape=new T.Shape([[-1,-.55],[-1,.45],[-.48,.02],[0,.72],[.48,.02],[1,.45],[1,-.55]].map(([a,b])=>new T.Vector2(a,b)))
 const s=Math.sign(x)
 box(p,x,y,z,1.35*size,.005,1.35*size,steel.ink,ring).rotation.z=pi/2
 const mark=box(p,x+s*.003,y,z,size*.42,size*.42,.003,steel.brass,new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}))
 mark.rotation.y=s*pi/2
}
