import * as T from 'three'
import {box,orb} from './world.js'

const glass=new T.MeshPhongMaterial({
 vertexColors:true,side:T.DoubleSide,specular:0x252935,shininess:74
})
// Reflect a soft skylight and a broken terrace roofline across the two
// lenses together. Camera-space reflections move as the head turns.
glass.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 view=normalize(vViewPosition);
   vec3 ray=reflect(-view,normal);
   float block=floor(ray.x*11.);
   float roof=.08*fract(sin(block*13.5)*5821.);
   float blur=.014+fwidth(ray.y);
   float sky=smoothstep(roof-blur,roof+blur,ray.y);
   float strip=1.-smoothstep(.016,.045+blur,abs(ray.x+.24*ray.y-.39));
   float glint=1.-smoothstep(.003,.012+blur,abs(ray.x+.24*ray.y-.47));
   float rim=pow(1.-clamp(dot(normal,view),0.,1.),3.);
   outgoingLight+=vec3(.68,.83,1.)*(sky*.098+strip*.16+glint*.121+rim*.28);
   #include <opaque_fragment>`)
}

const clear=glass.clone()
clear.transparent=true;clear.opacity=.135;clear.depthWrite=false
clear.side=T.FrontSide;clear.onBeforeCompile=glass.onBeforeCompile
const frames={
 // Viktor wears a narrow silver frame, Deniz a rounded double bridge.
 6:{metal:0xb1bdce,tint:0x2b5686,edge:.31,height:.021,radius:.0019},
 7:{metal:0xc88840,tint:0x90522d,edge:.81,height:.028,radius:.0021,bridge:true},
 8:{metal:0x40251f,tint:0xd9f0fc,edge:.6,height:.026,radius:.0038}
}

// The metalwork joins the static head batch. The two curved, tinted lenses
// share one draw so highlights move with the wearer's head under streetlights.
export function eyewear(head,team,id){
 const police=team===0,luxe=team===5,optical=team===8
 const style=optical&&id===3?{metal:0x88989e,tint:0xe6f1ff,edge:.93,height:.031,radius:.0019}:frames[team]
 const frame=style?.metal??(police?0x5f626a:team===2?0xa57445:luxe?0xe0ae48:0xc59650)
 const shade=style?.tint??(police?0x805145:team===2?0x414e60:team===3?0x235047:id===2?0x704299:0x995323)
 const tint=new T.Color(shade),smoke=new T.Color(luxe?0x2c162d:police?0x222230:0x151625)
 const width=luxe?.041:.038,height=style?.height??(police?.031:luxe?.025:.023)
 const radius=style?.radius??(police?.00125:luxe?.0032:.00245)
 const position=[],color=[],faces=[],brow=[],bridge=[]
 const steps=32,rings=6
 const power=(x,e)=>Math.sign(x)*Math.abs(x)**e
 function wire(points,r,c=frame,closed=false){
   const curve=new T.CatmullRomCurve3(points,closed)
   box(head,0,0,0,1,1,1,c,new T.TubeGeometry(curve,closed?steps:points.length*2,r,6,closed))
 }
 for(const s of [-1,1]){
   // A dropped outer corner gives the aviators their teardrop silhouette.
   // Other frames are squarer with a slight upward sweep at the hinge.
   const rim=[]
   const centre=position.length/3
   for(let j=0;j<=rings;j++)for(let k=0;k<(j?steps:1);k++){
     const a=k*s*Math.PI*2/steps,r=j/rings
     const e=style?.edge??(police?(Math.sin(a)<0?.95:.73):team===2?.59:.42)
     const u=r*power(Math.cos(a),e),v=r*power(Math.sin(a),e)
     const x=.050+width*u+(police?.007*Math.max(0,-v):0)
     const y=1.648+height*v+(police?0:.003*u)
     const z=.139-2.2*x*x-.004*(u*u+v*v)+.002*v
     if(j===rings)rim.push(new T.Vector3(s*x,y,z))
     position.push(s*x,y,z)
     smoke.clone().lerp(tint,((1-v)*.5)**2.7).toArray(color,color.length)
     if(!j)continue
     const first=centre+1+(j-1)*steps,i=first+k,n=first+(k+1)%steps
     if(j===1)faces.push(centre,i,n)
     else faces.push(i-steps,i,n,n,n-steps,i-steps)
   }
   wire(rim,radius,frame,true)
   // Amber veins in the acetate follow the same arc as the dark frame.
   if(optical&&id===0)for(const i of [2,6,11,18,21,25,29]){
     wire(rim.slice(i,i+(i%2?2:3)),radius+.0002,i%2?0x764129:0x9c6137)
   }
   brow.push(rim[s>0?11:steps-11])
   bridge.push(rim[steps/2])
   const hinge=rim[s>0?2:steps-2]
   const bend=new T.Vector3(s*.108,hinge.y,.102)
   const joint=new T.Vector3(s*.111,hinge.y-.003,.088)
   wire([hinge,bend,joint],radius+.0013)
   wire([joint,new T.Vector3(s*.114,1.648,.048),new T.Vector3(s*.114,1.639,-.015)],police?.0028:.004,0x28242c)
   orb(head,joint.x,joint.y,joint.z,.007,.009,.007,frame)
   orb(head,hinge.x,hinge.y,hinge.z+.001,.005,.005,.004,0xfff1ce)
   orb(head,s*.014,1.645,.129,.008,.015,.009,frame).rotation.z=s*.29
 }
 wire([bridge[0],new T.Vector3(0,1.654,.137),bridge[1]],radius+.0006)
 if(police||luxe||style?.bridge)wire(brow,.00155)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(faces);g.computeVertexNormals()
 const lenses=new T.Group()
 lenses.add(new T.Mesh(g,optical?clear:glass));head.add(lenses)
}
