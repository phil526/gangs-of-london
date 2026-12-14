import * as T from 'three'

// Shared linear cloth swatch. Shift the ridges one yarn at a time and
// alternate the twill direction every eight threads. The mip chain lets the
// tiny fibres disappear naturally while the broader chevrons remain.
let twill,hide
export function weave(leather=false){
 const swatch=leather?hide:twill
 if(swatch)return swatch
 const pixels=new Uint8Array(128*128*4)
 let seed=431
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const pick=(y+(x&8?15-(x&15):x&7))&7
   const fibre=[24,14,0,-17,-24,-13,1,15][pick]
   // The leather shares the same average brightness without the yarn pattern.
   const shade=leather?192+(seed>>>27):Math.min(255,183+fibre+18*((x+y)&1)+(seed>>>27))
   pixels.set([shade,shade,shade,255],(x+y*128)*4)
 }
 const map=new T.DataTexture(pixels,128,128)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 if(leather)hide=map
 else twill=map
 return map
}

// Costumes consist of many curved pieces. Keep their shared edge vertices
// when joining them so a lineup doesn't store six copies of each vertex.
// Artwork, hair and the live facial rig keep their own materials.
export function stitchMeshes(parent){
 const parts=[]
 let count=0,indices=0
 parent.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshLambertMaterial||o.material.map||o.material.vertexColors)return
   parts.push(o)
   const g=o.geometry,n=g.attributes.position.count
   count+=n;indices+=g.index?.count??n
 })
 if(!count)return
 const pos=new T.BufferAttribute(new Float32Array(count*3),3)
 const rgb=new T.BufferAttribute(new Float32Array(count*3),3)
 const norm=new T.BufferAttribute(new Float32Array(count*3),3)
 const ix=new T.BufferAttribute(count>65535?new Uint32Array(indices):new Uint16Array(indices),1)
 const temp=new T.Vector3(),matrix=new T.Matrix4(),normal=new T.Matrix3()
 parent.updateWorldMatrix(true,true)
 const inverse=parent.matrixWorld.clone().invert()
 let cursor=0,k=0
 for(const o of parts){
   const {attributes:a,index}=o.geometry,c=o.material.color
   matrix.multiplyMatrices(inverse,o.matrixWorld);normal.getNormalMatrix(matrix)
   const first=cursor
   for(let i=0;i<a.position.count;i++,cursor++){
     temp.fromBufferAttribute(a.position,i).applyMatrix4(matrix)
     pos.setXYZ(cursor,temp.x,temp.y,temp.z)
     temp.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal)
     norm.setXYZ(cursor,temp.x,temp.y,temp.z)
     rgb.setXYZ(cursor,c.r,c.g,c.b)
   }
   const size=index?.count??a.position.count
   for(let i=0;i<size;i++)ix.setX(k++,first+(index?index.getX(i):i))
   o.removeFromParent()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',pos);g.setAttribute('normal',norm);g.setAttribute('color',rgb)
 g.setIndex(ix)
 parent.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})))
}
