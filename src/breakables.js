import * as T from 'three'
import {windowFringe} from './vehicle-glass.js'
import {box,paint,batch,blockers,shadow} from './world.js'

// Tag props while constructing the district. Remove them before static
// batching, baking shadows and making the mirror image of the shopping floor.
// hold: seconds until it is whole again. rest: draws what is left behind.
export function fragile(o,kind='glass',size=null,support=null,{hold=0,rest=null}={}){
 o.userData.breakable={kind,size,support,hold,rest}
 return o
}
const holds={glass:13,cup:10}
let reflection
export function glazing(parent,x,y,z,w,h,angle=0){
 if(!reflection){
   const map=paint(256,384,(c,W,H)=>{
     const g=c.createLinearGradient(0,0,0,H)
     g.addColorStop(0,'#abe6f78c');g.addColorStop(.45,'#76adca2e');g.addColorStop(.82,'#5286ba49');g.addColorStop(1,'#c2e7ee91')
     c.fillStyle=g;c.fillRect(0,0,W,H)
     c.strokeStyle='#edffff95';c.lineWidth=3;c.strokeRect(2,2,W-4,H-4)
     for(let i=0;i<12;i++){c.fillStyle='#ffffff96';c.fillRect(i*22,221,14,3)}
     for(let i=0;i<600;i++){
       c.fillStyle=i%4?'#ffffff1a':'#23324923'
       c.fillRect(Math.random()*W,H-Math.random()**2*H,1,1+Math.random()*5)
     }
   })
   reflection=new T.MeshBasicMaterial({map,transparent:true,opacity:.73,depthWrite:false,side:T.FrontSide})
   // Project the reflected view onto a row of light panels across the
   // street. Adjacent panes share the same projection as the camera moves.
   reflection.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 pane;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       pane=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
     shader.fragmentShader='varying vec3 pane;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(cross(dFdx(pane),dFdy(pane)));
       vec3 V=normalize(cameraPosition-pane);
       vec3 R=reflect(-V,N);
       float facing=clamp(dot(N,V),.04,1.);
       vec3 p=pane+R*6.8/facing;
       float width=abs(N.x)>.6?p.z:p.x;
       vec2 q=abs(fract(vec2(width*.42,p.y*.32))-.5);
       float windowLight=(1.-smoothstep(.31,.39,q.x))*(1.-smoothstep(.24,.29,q.y));
       float strip=1.-smoothstep(.018,.055,abs(q.y-.27));
       vec3 light=mix(vec3(1.,.69,.35),vec3(.42,.74,1.),.5+.5*sin(floor(width*.42)*7.));
       float grazing=pow(1.-facing,3.);
       outgoingLight=outgoingLight*.54+light*(.42*strip+.23*windowLight)+vec3(.35,.5,.74)*grazing;
       diffuseColor.a=min(.84,diffuseColor.a+.39*grazing+.084*windowLight+.066*strip);
       #include <opaque_fragment>`)
   }
 }
 const obj=box(parent,x,y,z,w,h,.022,reflection)
 obj.rotation.y=angle
 return fragile(obj)
}
const point=new T.Vector3(),zero=new T.Matrix4().makeScale(0,0,0)
const rand=Math.random,limit=320
function debrisPool(stage){
 const particles=[]
 const dummy=new T.Object3D(),hue=new T.Color()
 // Flat, double-sided fractured triangles and solid splintered boards.
 const tri=new T.BufferGeometry()
 tri.setAttribute('position',new T.Float32BufferAttribute([-.62,-.33,0,.54,-.39,0,.09,.72,0],3))
 tri.computeVertexNormals()
 const shards=new T.InstancedMesh(tri,new T.MeshPhongMaterial({side:T.DoubleSide,shininess:55,specular:0xe5f9ff,transparent:true,opacity:.88,depthWrite:false,emissive:0x1c323b}),limit)
 const wood=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),limit)
 const pools=[wood,shards]
 let porcelain,leaves
 function addPool(obj){
   stage.add(obj);obj.frustumCulled=false;obj.count=0;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
   obj.setColorAt(0,hue);obj.instanceColor.setUsage(T.DynamicDrawUsage)
   return obj
 }
 pools.forEach(addPool)
 // Fold each blade along the midrib. The same shape, rounded out and
 // shortened, catches the light on a tumbling petal.
 function uproot({bounds,block},hit,dir){
   if(!leaves){
     const blade=new T.BufferGeometry()
     blade.setAttribute('position',new T.Float32BufferAttribute([
       0,0,-.56, -.42,.19,-.08, -.31,.13,.28, 0,0,.54, .31,.13,.28, .42,.19,-.08, 0,0,0
     ],3))
     blade.setIndex([6,0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0])
     blade.computeVertexNormals()
     leaves=addPool(new T.InstancedMesh(blade,new T.MeshLambertMaterial({side:T.DoubleSide}),limit))
     pools.push(leaves)
   }
   const greens=[0xb4d34e,0x4c8d3a,0x248058,0x87b535,0x77aa40]
   const petals=[0xff6379,0xffe3ac,0xeb2741,0xff955c]
   const {x,z,w,d,h}=block
   for(let j=0;j<80;j++){
     const leaf=j<58,rose=j<20,twig=j>=58&&j<69
     const pos=new T.Vector3(x+w*(rand()-.5),h*(rose?.93:leaf||twig?.48:.03)+rand()*.42*h,z+d*(rand()-.5))
     pos.y=Math.min(pos.y,bounds.max.y)
     pos.lerp(hit,rand()*.46)
     const v=pos.clone().sub(hit).normalize().multiplyScalar(1.1+rand()*1.8)
     v.addScaledVector(dir,rand()*3-1.7)
     v.y=rand()*2.65+(leaf?1.55:.28)
     const length=.11+rand()*.094
     const scale=rose?new T.Vector3(length*.69,.091,length*.61):
       leaf?new T.Vector3(length*.61,.106,length):
       twig?new T.Vector3(length*1.94,.022,.027):new T.Vector3(length,.045+rand()*.067,length*.67)
     const tint=rose?petals[j%4]:leaf?greens[j%5]:twig?j%2?0x613b28:0x956634:j%2?0xe6d6b4:0xb9a27e
     particles.push({pos,v,scale,leaf,tint,mesh:leaf?leaves:wood,life:3.7+rand()*1.95,
       rot:new T.Euler(rand()*3,rand()*6,rand()*5,'YXZ'),turn:new T.Vector3(rand()*12,rand()*15,rand()*13-7),
       floor:leaf?.027+rand()*.014:scale.y*.5+.021})
   }
 }
 function burst(item,hit,dir){
   const {kind,bounds}=item
   if(kind==='hedge'){
     uproot(item,hit,dir)
     if(particles.length>limit)particles.splice(0,particles.length-limit)
     return
   }
   const glass=kind==='glass'||kind==='cup'
   const pot=kind==='pot'
   // Solid, opaque slivers of glaze. Allocate only on the first broken pot.
   if(pot&&!porcelain){
     porcelain=addPool(new T.InstancedMesh(new T.CylinderGeometry(.63,.54,1,3),new T.MeshPhongMaterial({shininess:36}),limit))
     pools.push(porcelain)
   }
   const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
   const vehicle=item.obj.userData.vehicle
   const count=vehicle?98:pot?Math.round(11+size.y*22):kind==='cup'?19:glass?62:kind==='chair'?23:38
   const colors=vehicle?[0x6894a0,0x9bbbbd,0xd9e8eb,0x6996b0,0xabcfd9,0xfcffff]:pot?item.obj.material.userData.chips:glass?[0x79c3de,0xfffbdf,0x9beeff,0xc3e7ee,0xffffff]:[0xab6237,0xd69b53,0x653b2a,0x374052,0xf6c07f]
   const span=Math.min(1.2,Math.max(size.x,size.y,size.z))
   const mesh=pot?porcelain:glass?shards:wood
   const side=new T.Vector3()
   for(let j=0;j<count;j++){
     let pos=center.clone()
     if(glass&&item.local){
       // Sample in the original pane's plane, including sloping side panels.
       const b=item.local
       pos.set(T.MathUtils.lerp(b.min.x,b.max.x,rand()),T.MathUtils.lerp(b.min.y,b.max.y,rand()),T.MathUtils.lerp(b.min.z,b.max.z,rand()))
       pos.applyMatrix4(item.matrix)
     }else{
       pos.x+=(rand()-.5)*size.x;pos.z+=(rand()-.5)*size.z
       pos.y+=size.y*(rand()-.5)
       if(j%3===1)pos.y=bounds.max.y-.083
     }
     pos.lerp(hit,rand()*.61)
     side.subVectors(pos,hit).normalize()
     const v=new T.Vector3(rand()*3-1.5,rand()*2.75+.3,rand()*3-1.5)
     v.addScaledVector(side,rand()*1.87).addScaledVector(dir,rand()*2.7-1.68)
     const a=vehicle?.018+.078*rand()**1.45:(.063+rand()*(kind==='glass'?.201:.155))*Math.sqrt(span)
     const scale=glass?new T.Vector3(a,a*(.51+rand()),a):new T.Vector3(a*(j<6?2.5:1.24),.023+rand()*.043,a*.529)
     if(pot)scale.set(a,.012+rand()*.014,a*(.47+rand()*.76))
     const turn=new T.Vector3((rand()-.5)*17,(rand()-.5)*18,rand()*12)
     const tint=colors[j%colors.length]
     particles.push({pos,v,scale,turn,tint,glass,mesh,support:item.parent,shelf:vehicle?.sill||item.obj.userData.shelf,
       life:1.95+rand()*2,rot:new T.Euler(rand()*2,rand()*6,rand()*5,'YXZ'),floor:glass?.032:scale.y*.5+.021})
   }
   if(particles.length>limit)particles.splice(0,particles.length-limit)
 }
 function tick(dt){
   if(!particles.length)return
   let n=0
   for(const pool of pools)pool.count=0
   for(const q of particles){
     q.life-=dt
     if(q.life<=0)continue
     particles[n++]=q
     const {pos,v,scale,turn,rot,support,shelf,mesh}=q
     const prevY=pos.y
     if(q.leaf&&v.y){
       // Leaves drift back and forth after the initial outward spray.
       v.y=Math.max(-1.65,v.y-7.7*dt)
       const drag=Math.exp(-1.34*dt)
       v.x=v.x*drag+dt*3*Math.sin(q.life*6)
       v.z=v.z*drag+dt*2*Math.cos(rot.y)
     }else v.y-=12.8*dt
     pos.addScaledVector(v,dt)
     rot.x+=turn.x*dt;rot.y+=turn.y*dt;rot.z+=turn.z*dt
     // Dropped crockery bounces on an intact table. It falls away when
     // it clears the rim or the table itself breaks.
     let floor=q.floor
     if(shelf&&prevY>=shelf.h&&Math.abs(pos.x-shelf.x)<shelf.w*.5&&Math.abs(pos.z-shelf.z)<shelf.d*.5){
       floor+=shelf.h
     }else if(support&&!support.cool){
       const {x,z,w,h}=support.block
       if(prevY>=h-.025&&Math.hypot(pos.x-x,pos.z-z)<w*.5)floor+=h
     }else if(stage.userData.debrisHeight)floor+=stage.userData.debrisHeight(pos,prevY)
     if(pos.y<=floor){
       pos.y=floor
       if(v.y<-.88&&!q.leaf){v.y*=-.29;v.x*=.64;v.z*=.64;turn.multiplyScalar(.69)}
       else{
         v.set(0,0,0);turn.set(0,0,0);rot.x=q.glass?-Math.PI/2:0;rot.z=0
       }
     }
     dummy.position.copy(pos);dummy.rotation.copy(rot)
     dummy.scale.copy(scale).multiplyScalar(T.MathUtils.smoothstep(q.life,0,.55));dummy.updateMatrix()
     mesh.setColorAt(mesh.count,hue.setHex(q.tint));mesh.setMatrixAt(mesh.count++,dummy.matrix)
   }
   particles.length=n
   for(const m of pools)if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 }
 return {burst,tick,reset(){particles.length=0;for(const pool of pools)pool.count=0},particles}
}

export function collectProps(stage,root){
 const objects=[]
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{if(o.userData.breakable)objects.push(o)})
 // A chair or a glass on a table is its own object, even when it shares a parent.
 for(const o of objects.reverse()){
   const matrix=o.matrixWorld.clone()
   o.removeFromParent()
   matrix.decompose(o.position,o.quaternion,o.scale)
   o.updateMatrixWorld(true)
 }
 stage.userData.parts=objects
}

export function breakables(stage){
 const pieces=[],groups=new Map(),attached=new Map()
 function instance(part){
   const {obj}=part,key=obj.material.uuid+' '+obj.geometry.uuid
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(part)
 }
 for(const obj of stage.userData.parts){
   const {kind,size}=obj.userData.breakable
   const matrix=obj.matrixWorld.clone()
   const local=obj.isMesh?new T.Box3().setFromBufferAttribute(obj.geometry.attributes.position):null
   if(!local)batch(obj)
   obj.updateMatrixWorld(true)
   const bounds=new T.Box3()
   obj.traverse(o=>{
     if((o.isMesh&&o.material.depthWrite!==false)||(o===obj&&local))bounds.expandByObject(o)
   })
   const p={index:pieces.length,kind,obj,matrix,local,bounds,inv:matrix.clone().invert(),children:[],cool:0}
   pieces.push(p);attached.set(obj,p)
   if(size){
     const [w,d,h]=size
     const center=point.setFromMatrixPosition(matrix)
     p.block={x:center.x,z:center.z,w,d,h,prop:true}
     blockers.push(p.block)
   }
   if(kind==='hedge'){
     // The foliage and its planter share one hit test and one blocker.
     // Render matching sections across the whole garden together.
     p.layers=obj.children.map(obj=>({obj,matrix:obj.matrixWorld.clone()}))
     p.layers.forEach(instance)
   }else if(local&&(kind==='glass'||kind==='pot'))instance(p)
   else stage.add(obj)
 }
 for(const p of pieces){
   const parent=attached.get(p.obj.userData.breakable.support)
   if(parent){p.parent=parent;parent.children.push(p)}
 }
 for(const group of groups.values()){
   const o=group[0].obj,m=new T.InstancedMesh(o.geometry,o.material,group.length)
   group.forEach((p,i)=>{p.model=m;p.slot=i;m.setMatrixAt(i,p.matrix)})
   m.computeBoundingSphere()
   stage.add(m)
 }
 // Contact shadows must disappear with the planter or pot.
 const grounded=pieces.filter(p=>p.kind==='pot'||p.kind==='hedge')
 let contacts
 if(grounded.length){
   const stamp=shadow(stage,0,0,1,1)
   stamp.removeFromParent()
   contacts=new T.InstancedMesh(stamp.geometry,stamp.material,grounded.length)
   grounded.forEach((p,i)=>{
     const d=p.bounds.getSize(point).x*1.24
     if(p.layers)stamp.scale.set(p.block.w*1.84,p.block.d*1.94,1)
     else stamp.scale.set(d,d,1)
     stamp.position.copy(p.obj.position);stamp.position.y+=p.layers?.026:.006
     stamp.updateMatrix()
     p.contact=stamp.matrix.clone();p.shadowSlot=i
     contacts.setMatrixAt(i,p.contact)
   })
   stage.add(contacts)
 }
 const fx=debrisPool(stage),ray=new T.Ray(),localRay=new T.Ray()
 const broken=new Set(),picker=new T.Raycaster(),hits=[]
 const growth=new T.Matrix4()
 function grow(p,amount){
   p.growth=amount
   for(const {model,slot,matrix} of p.layers){
     growth.copy(matrix).scale(point.set(1,amount,1))
     model.setMatrixAt(slot,amount?growth:zero)
     model.instanceMatrix.needsUpdate=true
   }
 }
 function toggle(p,show){
   if(p.layers)grow(p,+show)
   else if(p.model){
     p.model.setMatrixAt(p.slot,show?p.matrix:zero)
     p.model.instanceMatrix.needsUpdate=true
   }else p.obj.visible=show
   if(p.contact){
     contacts.setMatrixAt(p.shadowSlot,show?p.contact:zero)
     contacts.instanceMatrix.needsUpdate=true
   }
   if(p.obj.userData.vehicle&&!p.fringe&&!show){
     p.fringe=windowFringe(p.obj)
     stage.add(p.fringe)
   }
   const {rest}=p.obj.userData.breakable
   if(rest&&!p.fringe&&!show){p.fringe=rest(p.obj);stage.add(p.fringe)}
   if(p.fringe)p.fringe.visible=!show
   if(p.block)p.block.gone=!show
 }
 function smash(p,hit,direction){
   if(p.cool)return
   toggle(p,false)
   p.cool=p.obj.userData.breakable.hold||holds[p.kind]||18
   broken.add(p)
   fx.burst(p,hit,direction)
   for(const child of p.children)smash(child,child.bounds.getCenter(new T.Vector3()),direction)
 }
 // The gameplay rays measure horizontal distance. Transform only the
 // candidates that pass the world-space bounding box into pane space.
 // With look set it only measures, for the third-person camera. Nothing breaks.
 function strike(source,eye,dx,dy,dz,max,look=false){
   ray.origin.set(source.x,eye,source.z);ray.direction.set(dx,dy,dz).normalize()
   const ratio=Math.hypot(dx,dy,dz)
   let nearest=max*ratio,target=null
   for(const p of pieces){
     if(p.cool||!ray.intersectBox(p.bounds,point))continue
     // From inside a sloping pane's bounds, intersectBox returns the far
     // edge. The visible glass can be much closer than that exit point.
     if(ray.origin.distanceTo(point)>nearest&&!p.bounds.containsPoint(ray.origin))continue
     if(!p.local||p.kind==='pot'||p.obj.userData.vehicle){
       // Resolve real silhouettes so a near miss beside a vase neck or
       // through the gap between chair legs can pass.
       hits.length=0;picker.ray.copy(ray);picker.far=nearest
       picker.intersectObject(p.obj,true,hits)
       const match=p.obj.userData.vehicle?hits[0]:hits.find(h=>h.object.material.depthWrite!==false)
       if(!match)continue
       point.copy(match.point)
     }else{
       localRay.copy(ray).applyMatrix4(p.inv)
       if(!localRay.intersectBox(p.local,point))continue
       point.applyMatrix4(p.matrix)
     }
     const d=ray.origin.distanceTo(point)
     if(d<nearest){nearest=d;target=p}
   }
   if(!target)return null
   const hit=ray.at(nearest,new T.Vector3())
   if(!look)smash(target,hit,ray.direction)
   return {distance:nearest/ratio,kind:target.kind,hit,vehicle:target.obj.userData.vehicle}
 }
 // A blast takes out everything fragile near it that it can see.
 function blast(at,radius,sees,limit=16){
   const hit=[]
   for(const p of pieces){
     if(hit.length>=limit)break
     if(p.cool||p.kind==='hedge'||p.bounds.distanceToPoint(at)>radius)continue
     const middle=p.bounds.getCenter(new T.Vector3())
     if(!sees(at,middle))continue
     smash(p,middle,middle.clone().sub(at).normalize());hit.push({kind:p.kind,hit:middle})
   }
   return hit
 }
 function tick(dt,actors,drop){
   let changed=false
   for(const p of broken){
     p.cool=Math.max(.001,p.cool-dt)
     if(p.cool>(p.layers?.34:.001)||p.parent?.cool)continue
     const {min,max}=p.bounds
     const occupied=a=>a.y<max.y+.2&&a.y+1.95>min.y&&a.x>min.x-.48&&a.x<max.x+.48&&a.z>min.z-.48&&a.z<max.z+.48
     if(actors.some(a=>a.dead<=0&&occupied(a))||drop&&occupied(drop)){
       if(p.layers){
         if(p.growth)grow(p,0)
         p.cool=.34
       }
       continue
     }
     if(p.cool>.001){
       grow(p,T.MathUtils.smoothstep(.34-p.cool,0,.34))
       continue
     }
     p.cool=0;toggle(p,true);broken.delete(p)
     if(p.block)changed=true
   }
   fx.tick(dt)
   return changed
 }
 function reset(){
   for(const p of broken){p.cool=0;toggle(p,true)}
   broken.clear();fx.reset()
 }
 // Map traversal order is fixed. Send just the missing pieces and the
 // clock on each one. Only the host checks occupancy before they regrow.
 function snapshot(){
   const data=[]
   for(const p of broken)data.push(p.index,Math.round(p.cool*1000))
   return data
 }
 function restore(data,onBreak){
   if(!Array.isArray(data)||data.length%2||data.length>pieces.length*2)return false
   if(!data.length&&!broken.size)return true
   const gone=new Set()
   for(let i=0;i<data.length;i+=2){
     const index=data[i],ms=data[i+1]
     if(!Number.isInteger(index)||index<0||index>=pieces.length||gone.has(index)||
        !Number.isInteger(ms)||ms<1||ms>1000*Math.max(18,pieces[index].obj.userData.breakable.hold))return false
     gone.add(index)
   }
   for(const p of broken)if(!gone.has(p.index)){
     p.cool=0;toggle(p,true);broken.delete(p)
   }
   let bursts=0
   for(let i=0;i<data.length;i+=2){
     const p=pieces[data[i]],wasBroken=p.cool>0
     p.cool=data[i+1]/1000
     if(!wasBroken){
       toggle(p,false);broken.add(p)
       // Repeated snapshots should neither stack particles nor replay sound.
       if(bursts++<8){
         const hit=p.bounds.getCenter(new T.Vector3())
         fx.burst(p,hit,new T.Vector3(0,1,0))
         onBreak?.({kind:p.kind,hit,vehicle:p.obj.userData.vehicle})
       }
     }
     if(p.layers&&(p.growth||p.cool<.34))grow(p,T.MathUtils.smoothstep(.34-p.cool,0,.34))
   }
   return true
 }
 return {pieces,strike,blast,tick,reset,fx,snapshot,restore}
}
