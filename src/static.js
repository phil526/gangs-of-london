import * as T from 'three'

// Bake geometry into spatial batches, retaining the original colours. Split sections
// spatially so a turn or a side lane can discard whole batches at once.
export function bakeStage(stage){
 stage.userData.fine=[]
 packSigns(stage)
 // One signed byte per component retains the world-space normals without
 // carrying three separate sets of baked vertex colours for every district.
 const lighting=stage.userData.architecture
 const parts=[]
 stage.traverse(o=>{
   if(o.isMesh&&o.material.vertexColors&&o.material.isMeshLambertMaterial)parts.push(o)
 })
 for(const mesh of parts){
  const g=mesh.geometry,m=mesh.material,{position,normal}=g.attributes
  const normals=new T.Int8BufferAttribute(new Int8Array(normal.count*3),3,true)
  const tiles=new Map()
  for(let i=0;i<position.count;i+=3){
    let x=0,z=0
    for(let j=i;j<i+3;j++){
      normals.setXYZ(j,normal.getX(j),normal.getY(j),normal.getZ(j))
      x+=position.getX(j);z+=position.getZ(j)
    }
    const key=(g.attributes.small?.getX(i)?1000:0)+(position.count<14000?0:Math.floor((z/3+56)/13.5)*8+Math.floor((x/3+20)/14))
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key).push(i,i+1,i+2)
  }
  const material=new T.MeshBasicMaterial({vertexColors:true,map:m.map,alphaTest:m.alphaTest,side:m.side})
  material.onBeforeCompile=shader=>{
    m.onBeforeCompile(shader)
    Object.assign(shader.uniforms,lighting)
    shader.vertexShader='uniform vec3 skyBounce,groundBounce,lightTint,lightDir;\n'+shader.vertexShader.replace('#include <color_vertex>', `
      #include <color_vertex>
      vec3 bounce=mix(groundBounce,skyBounce,.5+.5*normal.y);
      vColor.rgb*=bounce+lightTint*max(0.,dot(normal,lightDir));
    `)
  }
  material.customProgramCacheKey=()=>'architecture:'+m.onBeforeCompile.toString()+(m.map?.name||"")
  for(let [key,indices] of tiles){
    const segment=new T.BufferGeometry()
    function subset(attr){
      const size=attr.itemSize,array=new attr.array.constructor(size*indices.length)
      for(let i=0;i<indices.length;i++)for(let j=0;j<size;j++)array[i*size+j]=attr.array[indices[i]*size+j]
      return new T.BufferAttribute(array,size,attr.normalized)
    }
    for(const k of m.map?['position','color','uv']:['position','color'])segment.setAttribute(k,subset(g.attributes[k]))
    segment.setAttribute('normal',subset(normals))
    const chunk=new T.Mesh(segment,material)
    if(key>=1000){
       segment.computeBoundingSphere()
       stage.userData.fine.push(chunk)
    }
    mesh.parent.add(chunk)
  }
  mesh.removeFromParent();g.dispose()
 }
 stage.updateMatrixWorld(true)
 stage.traverse(o=>{o.matrixAutoUpdate=false})
}
// Pack opaque signs into shared pages and merge repeated unlit trim.
// All transforms are baked in stage coordinates, so foliage, props and
// moving actors stay independent.
function packSigns(stage){
 const signs=[],groups=new Map()
 stage.updateMatrixWorld(true)
 stage.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.material.isMeshBasicMaterial||o.material.vertexColors||o.material.transparent||o.parent.scale.y<0)return
   const m=o.material
   if(m.map){
     if(!m.alphaTest&&m.map.isCanvasTexture&&o.geometry.type==='PlaneGeometry'&&o.name!=='marble')signs.push(o)
   }else{
     if(!groups.has(m.side))groups.set(m.side,[])
     groups.get(m.side).push(o)
   }
 })
 function join(objects,tx,side){
   if(!objects.length)return
   const positions=[],colors=[],uv=[]
   for(const o of objects){
     const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     geo.applyMatrix4(o.matrixWorld)
     const {position,uv:src}=geo.attributes
     for(let i=0;i<position.count;i++){
       positions.push(position.getX(i),position.getY(i),position.getZ(i))
       o.material.color.toArray(colors,colors.length)
       if(tx){
         const [x,y,w,h]=o.userData.uv
         uv.push((x+src.getX(i)*w)/2048,1-(y+(1-src.getY(i))*h)/2048)
       }
     }
     o.removeFromParent()
   }
   const mesh=new T.BufferGeometry()
   mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   if(tx)mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const combined=new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,map:tx,side}))
   combined.name='unlit'
   stage.add(combined)
 }
 for(const [side,objects] of groups)join(objects,null,side)
 for(const side of [T.FrontSide,T.DoubleSide]){
   const list=signs.filter(o=>o.material.side===side)
   let page=[],x=4,y=4,line=0
   function commit(){
     if(!page.length)return
     const canvas=document.createElement('canvas')
     canvas.width=canvas.height=2048
     const ctx=canvas.getContext('2d')
     for(let o of page)ctx.drawImage(o.material.map.image,...o.userData.uv)
     const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2
     join(page,tx,side)
     x=y=4;line=0;page=[]
   }
   const dims=o=>{
     const img=o.material.map.image
     const scale=Math.min(1,Math.max(.25,o.geometry.parameters.width/7),768/img.height)
     return [Math.round(img.width*scale),Math.round(img.height*scale)]
   }
   list.sort((a,b)=>dims(b)[1]-dims(a)[1])
   for(let o of list){
     const [w,h]=dims(o)
     if(x+w>2044){x=4;y+=line+8;line=0}
     if(y+h>2044)commit()
     o.userData.uv=[x,y,w,h]
     line=Math.max(h,line);x+=w+8;page.push(o)
   }
   commit()
 }
}
