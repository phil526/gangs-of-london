// A single luminous arcade bolt. Its longest flight is shorter than the
// return animation, so the trail and impact can reuse one set of meshes.
import * as T from 'three'

export function boltFlight(scene,sample,onHit){
 const bolt=new T.Group(),burst=new T.Group()
 const mint=new T.MeshBasicMaterial({color:0x8affdb,toneMapped:false})
 const white=new T.MeshBasicMaterial({color:0xe5fff8})
 const ribbon=new T.MeshBasicMaterial({color:0x53fcd4,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending})
 function part(parent,geometry,material,z){
   const mesh=new T.Mesh(geometry,material)
   mesh.position.z=z;parent.add(mesh)
   return mesh
 }
 part(bolt,new T.OctahedronGeometry(.069),mint,0).scale.z=2.1
 part(bolt,new T.BoxGeometry(.033,.033,.85),white,-.38)
 part(bolt,new T.ConeGeometry(.085,2.8,8),ribbon,-1.4).rotation.x=-Math.PI/2
 const ring=part(burst,new T.RingGeometry(.36,.397,32),ribbon,0)
 ribbon.side=T.DoubleSide
 const dash=new T.BoxGeometry(.026,.152,.021)
 for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7,p=part(burst,dash,i%2?mint:white,0)
   p.position.set(-.245*Math.sin(a),.245*Math.cos(a),0)
   p.rotation.z=a
 }
 scene.add(bolt,burst)
 const origin=new T.Vector3(),direction=new T.Vector3(),pos=new T.Vector3()
 let distance=0,end=0,elapsed=0,accuracy=0
 function clear(){bolt.visible=burst.visible=false}
 clear()
 function launch(player,height,yaw,pitch,aiming){
   clear()
   origin.set(player.x,height,player.z)
   direction.set(-Math.sin(yaw),Math.tan(pitch),-Math.cos(yaw))
   accuracy=aiming?.004:.008
   distance=0;end=95
   bolt.position.copy(origin);bolt.lookAt(pos.copy(origin).add(direction))
   bolt.scale.setScalar(0);bolt.visible=true
 }
 function advance(dt){
   if(burst.visible){
     elapsed+=dt
     burst.visible=elapsed<.21
     burst.scale.setScalar(.1+.92*Math.sqrt(elapsed/.21))
     ring.scale.setScalar(.52+elapsed*4)
     ribbon.opacity=.68*Math.max(0,1-elapsed/.21)
   }
   if(!bolt.visible||!dt)return
   const step=Math.min(dt*110,end-distance)
   // Test this step only. Moving actors can get out of the way, and the
   // result survives a kit switch without borrowing the new item's stats.
   pos.copy(origin).addScaledVector(direction,distance)
   const {x,y,z}=direction
   // Overlap by a tiny margin to catch contacts exactly on a frame boundary.
   const hit=sample(pos,pos.y,x,y,z,step+1e-6,false,accuracy,distance)
   const travel=hit.contact?hit.closest:step
   distance+=travel
   pos.addScaledVector(direction,travel)
   // Ease the visible trail from the hand to the centre of the reticle.
   const offset=Math.max(0,1-distance/12)
   bolt.position.set(pos.x-z*.17*offset,pos.y-.14*offset,pos.z+x*.17*offset)
   bolt.scale.setScalar(Math.min(1,distance/4))
   ribbon.opacity=.52
   if(!hit.contact&&distance<end)return
   bolt.visible=false
   if(hit.contact){
     burst.visible=true;elapsed=0
     burst.position.copy(pos).addScaledVector(direction,-.095)
     burst.quaternion.copy(bolt.quaternion)
     burst.scale.setScalar(.16);ring.scale.setScalar(.52)
     if(hit.victim)onHit(hit.victim,hit.headshot)
   }
 }
 return {clear,launch,advance}
}
