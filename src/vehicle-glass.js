import * as T from 'three'

// The glass is gone from the opening. A thin, irregular fringe of tempered
// chips remains in the seals, following the slope of each original pane.
const edges=new WeakMap()
const glint=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.72,
 side:T.DoubleSide,depthWrite:false})
glint.forceSinglePass=true

export function windowFringe(pane){
 let rim=edges.get(pane.geometry)
 if(!rim){
   const vertices=[],colours=[],tint=new T.Color()
   const corners=[0,1,3,2].map(i=>new T.Vector3().fromBufferAttribute(pane.geometry.attributes.position,i))
   const noise=i=>T.MathUtils.euclideanModulo(Math.sin(i*156.38+4)*4579,1)
   for(let j=0;j<4;j++){
     const left=corners[j],right=corners[(j+1)%4],steps=j%2?14:26
     for(let i=0;i<steps;i++){
       const k=i+steps*j,edge=i<3||i>steps-4
       if(noise(k)<.46&&!edge)continue
       const a=left.clone().lerp(right,i/steps),b=left.clone().lerp(right,(i+.93)/steps)
       const tip=a.clone().lerp(b,noise(k+31)).multiplyScalar(1-(edge?.08:.035)-noise(k+84)**3*.135)
       vertices.push(...a.toArray(),...b.toArray(),...tip.toArray())
       tint.setHex(noise(k+9)>.45?0x507681:0x95bed0)
       colours.push(...tint.toArray(),...tint.toArray(),.67,.87,.93)
     }
   }
   rim=new T.BufferGeometry()
   rim.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   rim.setAttribute('color',new T.Float32BufferAttribute(colours,3))
   edges.set(pane.geometry,rim)
 }
 const chips=new T.Mesh(rim,glint)
 chips.matrixAutoUpdate=false
 chips.matrix.copy(pane.matrixWorld)
 return chips
}
