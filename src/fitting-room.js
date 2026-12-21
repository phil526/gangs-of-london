// The shop and the scorecard render the same articulated clothing as the match.
import * as T from 'three'
import {character} from './cast.js'

let room
const badges=new Map()

// Release geometry and private face maps on a change. Shared materials,
// garment swatches and the common eye and hair textures outlive this actor.
export function retire(actor){
 const released=new Set()
 const free=part=>{
   if(part&&!released.has(part)){part.dispose();released.add(part)}
 }
 actor.a.removeFromParent()
 actor.a.traverse(o=>{
   if(!o.isMesh)return
   if(o.geometry.type==='BufferGeometry')free(o.geometry)
   const m=o.material
   if(!m||m.isMeshLambertMaterial||m.map?.isDataTexture)return
   if(m.userData?.portrait)free(m.map)
   if(m.isMeshPhongMaterial)free(m)
 })
}
function studio(){
 if(room)return room
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(23,1,.025,28)
 const fill=new T.HemisphereLight(0xeaf5ff,0xb8a89b,1.37)
 const directional=(colour,power,x,y,z)=>{
   const key=new T.DirectionalLight(colour,power)
   key.position.set(x,y,z)
   scene.add(key)
 }
 scene.add(fill)
 directional(0xffeee3,2.06,3.5,4.2,5)
 directional(0xb6d5ff,1.13,-5,1.9,2.6)
 directional(0xc6ecff,3.5,-2,2,-3)
 directional(0xffdfc3,1.46,2,1,-3)
 const pose={hands:[-1,1].map(s=>({
   position:new T.Vector3(s*.269,s>0?.795:.778,s>0?.036:.095),
   pole:new T.Vector3(s*.16,-.1,-.88),
   rotation:new T.Euler(-.56,-s*.58,.05*s)
 })),tilt:0,nod:0,smile:.12}
 let mannequin,active=''
 function clear(){
   if(mannequin)retire(mannequin)
   mannequin=null;active=''
 }
 function draw(canvas,wear,index,part,angle,faction){
   const signature=faction+'/'+index+'/'+wear.join('.')
   if(signature!==active){
     clear()
     const m=mannequin=character(faction,index,wear)
     m.shade.visible=m.smudge.visible=false
     for(const shadow of m.contact)shadow.visible=false
     m.legs[0].rotation.set(.032,-.202,-.055)
     m.legs[1].rotation.set(-.032,.176,.071)
     m.feet[0].rotation.set(-.032,0,.055)
     m.feet[1].rotation.set(.032,0,-.071)
     m.lod(2,0,0,0,0,0,0,0,0,0,.81,pose)
     m.dress()
     scene.add(m.a)
     active=signature
   }
   const {width:w,height:h}=canvas
   const aspect=w/h,root=mannequin.a
   root.rotation.y=angle
   lens.aspect=aspect
   // Sizes are in model metres. Preserve both trainer soles in a narrow viewport.
   const [centre,high,across,elevation,forward]=[
     [.914,1.955,.82,.064,0],[.149,.44,.785,.285,.052],
     [1.581,.56,.59,.027,.035],[1.415,.897,.84,.042,.021],
     [1.226,1.334,.866,.024,.023]
   ][part]
   // A constable's helmet stands taller than any other hat.
   const tall=wear[13]===6&&(part===0||part===3)?.09:0
   const focus=(centre+tall/2)*root.scale.y
   const depth=Math.max(high+tall,across/aspect)*root.scale.y/(2*Math.tan(lens.fov*Math.PI/360))
   const z=Math.cos(angle)*forward
   lens.position.set(Math.sin(angle)*forward,focus+depth*elevation,z+depth)
   lens.lookAt(Math.sin(angle)*forward,focus,z)
   lens.updateProjectionMatrix()
   renderer.setSize(w,h,false)
   renderer.render(scene,lens)
   const ctx=canvas.getContext('2d')
   ctx.clearRect(0,0,w,h)
   ctx.drawImage(renderer.domElement,0,0)
 }
 room={draw,clear}
 return room
}
export function displayFit(canvas,wear,index=0,part=0,angle=.29,faction=1){
 studio().draw(canvas,wear,index,part,angle,faction)
}
export function finishFit(){room?.clear()}
export function badgeFor(index,wear,faction=1){
 const key=[faction,index,wear[0],wear[2],...wear.slice(6)].join(':')
 if(badges.has(key))return badges.get(key)
 const c=document.createElement('canvas')
 c.width=c.height=160
 displayFit(c,wear,index,3,index%2?-.25:.27,faction)
 const src=c.toDataURL('image/webp',.9)
 badges.set(key,src)
 if(badges.size>24)badges.delete(badges.keys().next().value)
 return src
}
