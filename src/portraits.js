import * as T from 'three'
import {paint,group,box} from './world.js'
import {complexion} from './complexion.js'
import {expression} from './expression.js'

// Individual landmarks use the same eye-line coordinates as the head mesh.
// Both levels of detail share the skin map, including the beard edge.
const profiles={
 6:[
   {jaw:.066,span:45,height:7.5,tip:20,low:2,iris:0x537478,arch:7,tilt:2.2,stubble:true,smirk:false},
   {jaw:-.019,lip:-88,tip:15,wide:14,iris:0x61727b,arch:12,beard:'trim',smirk:true},
   {jaw:-.047,span:43,eye:1,height:8.7,tip:14,iris:0x648450,arch:10,tilt:1.4,mouth:34,smirk:true},
   {jaw:.017,span:46,eye:-1,tip:17,wide:16,iris:0x6d4537,arch:8,tilt:3.9,beard:'full',mouth:39,smirk:false},
   {jaw:.054,span:42,height:7.3,low:4,iris:0x687870,arch:10,tilt:1.8,moustache:true,stubble:true,smirk:false}
 ],
 7:[
   {jaw:.012,span:44,eye:1,low:3,tip:19,wide:15,iris:0x784827,arch:11,tilt:2.4,beard:'trim',mouth:38,smirk:true},
   {jaw:.048,span:43,height:7.8,wide:16,iris:0x816338,arch:9,tilt:2.1,stubble:true,smirk:false},
   {jaw:-.058,span:45,height:8.6,tip:16,iris:0x604132,arch:13,tilt:4,mouth:35,smirk:true},
   {jaw:.042,tip:18,wide:15,lip:-86,iris:0x71533b,arch:10,beard:'full',mouth:40,smirk:false},
   {jaw:-.028,span:44,height:7.5,tip:18,wide:16,iris:0x6a7a57,arch:9,tilt:1.2,moustache:true,stubble:true,smirk:true}
 ],
 8:[
   {jaw:-.035,span:46,eye:1,tip:16,wide:14,iris:0x477892,arch:11,tilt:2.3,mouth:36,smirk:true},
   {jaw:.054,span:42,tip:18,low:1,wide:19,iris:0x523226,arch:8,beard:'trim',mouth:41,smirk:false},
   {jaw:.025,span:43,eye:2,tip:17,wide:15,iris:0x647759,arch:9,tilt:3.8,stubble:true,smirk:true},
   {jaw:-.029,span:46,height:7.7,tip:14,wide:14,iris:0x563625,arch:9,tilt:4.2,lip:-82,smirk:false},
   {jaw:.019,span:44,height:7.6,tip:20,wide:16,iris:0x5e412c,arch:12,beard:'full',lip:-84,smirk:true}
 ],
 9:[
   {jaw:.015,span:45,height:7.5,tip:18,wide:15,iris:0x71885d,arch:9,tilt:4.1,stubble:true,smirk:false},
   {jaw:-.04,span:45,height:8.2,tip:14,wide:16,iris:0x523936,arch:13,tilt:3.6,mouth:39,smirk:true},
   {jaw:.046,span:43,low:1,tip:15,wide:14,iris:0x638994,arch:12,tilt:1.8,moustache:true,smirk:true},
   {jaw:.036,span:44,lip:-87,wide:19,iris:0x452b21,arch:8,tilt:2.5,beard:'trim',smirk:false},
   {jaw:-.062,span:42,eye:2,tip:14,wide:13,iris:0x695338,arch:14,tilt:4.6,mouth:33,smirk:true}
 ]
}
export function wearsShades(t,id){
 return t===0&&(id===0||id===3)||t===2&&id===1||t===3&&id===0||t===5&&id!==1||
   t===6&&id===1||t===7&&id===3
}

// Landmarks in millimetres from the eye line. The contour, skin painting and
// expression rig share these measurements, including the opening of the hood.
const rings=[
 // height, half width, half depth, fore/aft, jaw influence
 [-155,1,1,55,1],[-152,28,38,52,1],[-147,48,62,39,1],[-136,69,81,28,1],
 [-119,86,96,14,1],[-98,98,104,8,.93],[-76,104,109,6,.77],[-47,110,114,5,.34],
 [-22,111,117,1,.09],[3,108,119,-2,0],[41,108,120,-3,0],[71,108,121,-7,0],
 [106,102,119,-12,0],[130,82,97,-11,0],[147,38,52,-10,0],[148,0,0,0,0]
]
const sq=x=>x*x
const bump=(x,y,w,h)=>Math.exp(-sq(x/w)-sq(y/h))
const smooth=T.MathUtils.smoothstep
function section(y,jaw){
 let k=0
 while(k<rings.length-2&&y>rings[k+1][0])k++
 const a=rings[Math.max(0,k-1)],b=rings[k],c=rings[k+1],d=rings[Math.min(rings.length-1,k+2)]
 const h=c[0]-b[0],t=(y-b[0])/h
 function at(i){
   const start=(c[i]-a[i])*h/(c[0]-a[0]),end=(d[i]-b[i])*h/(d[0]-b[0])
   return b[i]+(c[i]-b[i])*t*t*(3-2*t)+t*(1-t)*((1-t)*start-t*end)
 }
 return [at(1)*(1+at(4)*jaw),at(2),at(3)]
}
export const scalp=y=>section(Math.min(147,y),0)
function sculpt(f){
 const {jaw,eye,span,tip,wide,low,lip,beard,moustache,soft,mouth}=f
 const power=2/.905
 // One continuous surface from the forehead to the chin. Keep the back of
 // the skull on the existing hat and collar profile.
 function surface(x,y,[w,d,z]=section(y,jaw)){
   const a=Math.abs(x),r=w?Math.min(1,a/w):0,u=a-span,v=y-eye
   const base=z+d*(1-r**power)**(1/power)
   if(y>70||a>=98)return base
   const sockets=-(soft?9:11)*bump(u,v+1,30,21)+5.6*bump(u,v,21,13)
   const brow=(soft?3:5)*bump(u,v-24-u*.13,34,14)
   const cheekbone=soft?6.5:[8,7,6.5,9,8.5][f.id]
   const cheeks=cheekbone*bump(a-65,y+32,32,20)-(soft?2:4.6)*bump(a-78,y+74,22,28)
   const n=y+low
   const bridge=(soft?13:16)*bump(a,n+27,wide*.78,39)
   const nose=tip*bump(a,n+39,wide,19)+9*bump(a-wide,n+45,8,8)-4*bump(a-10,n+51,5,4)
   const philtrum=2*bump(a-5,y+63,3,10)-.83*bump(a,y+62,3,9)
   const crease=(soft?1.35:2.8)*bump(a-30+(n+51)*.48,n+62,4.5,21)
   const browRidge=(soft?1:2.7)*bump(a-9-v*.031,v-29,6.4,17)
   const lips=5*bump(a,y-lip,mouth-6,22)-3*bump(a-mouth-1,y-lip,8,8)
   const chin=(soft?4:8)*bump(a,y+127,34,18)-1.8*bump(a,y+107,26,7)
   const whiskers=(moustache?7*bump(a-20,y-lip-16+a*.16,23,9):0)+(beard?5*bump(a,y+130,85,32):0)
   return base+(1-smooth(a,83,98))*(sockets+brow+browRidge+cheeks+bridge+nose+philtrum-crease+lips+chin+whiskers)
 }
 return surface
}
function headMesh(parent,f,painted){
 const vertices=[],uv=[],faces=[]
 const levels=[-155,-154,-152,-150,-147,-142,-136,-129,-122,-115,-109]
 for(let y=-105;y<52;y+=y>=-59&&y<-27?2.25:3.6)levels.push(y)
 levels.push(57,64,71,84,96,106,118,130,140,147,148)
 if(painted)levels.splice(0,levels.length,-155,-136,-113,-85,-54,-40,-22,0,24,46,71,111,147)
 const front=painted?16:80,back=painted?8:18,stride=front+back
 for(const [j,y] of levels.entries()){
   const ring=section(y,f.jaw),[w,d,z]=ring
   for(let i=0;i<stride;i++){
     // Concentrate vertices along the bridge of the nose and eyelids.
     const s=i*2/front-1,angle=i<=front?Math.sign(s)*Math.abs(s)**1.26*Math.PI/2:(i-front)/back*Math.PI+Math.PI/2
     const x=w*Math.sin(angle)
     const depth=i<=front?f.surface(x,y,ring):z-d*Math.abs(Math.cos(angle))**.905
     vertices.push(x,y,depth)
     // Let the beard taper behind the ear. Cross the UV seam through
     // unpainted skin above the hairline so features never repeat at the nape.
     const nape=i>front&&Math.abs(i-front-back/2)<=1
     uv.push(.5+(i<=front?x:Math.sign(x)*125)/256,.5+(nape?155:y)/320)
     if(!j)continue
     const a=j*stride+i,b=j*stride+(i+1)%stride
     faces.push(a-stride,b-stride,b,b,a,a-stride)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(faces);g.computeVertexNormals()
 if(painted)return parent.add(new T.Mesh(g,painted))
 const map=paint(512,512,c=>complexion(c,f))
 // Softer, warm falloff at the cheek and temple. Modulate by light already
 // reaching the surface so the rim remains subtle in evening scenes.
 const surface=new T.MeshPhongMaterial({map,specular:0x211a16,shininess:29})
 surface.userData.portrait=true
 surface.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     float bounce=max(0.,-normal.y)*.14;
     vec3 scatter=diffuseColor.rgb*vec3(1.,.59,.39);
     outgoingLight+=sqrt(max(outgoingLight,vec3(0.)))*(.26*edge*edge+bounce)*scatter;
     #include <opaque_fragment>`)
 }
 parent.add(new T.Mesh(g,surface))
 return surface
}

// Fold the ear rim around a tinted recessed bowl, mirrored on either temple.
function ears(parent,f){
 const pos=[],colors=[],index=[]
 const skin=new T.Color(f.skin),inner=new T.Color(f.shadow)
 const steps=24
 for(const side of [-1,1]){
   const start=pos.length/3
   const rings=[[.04,1,.82],[.31,2,.78],[.48,7,.33],[.62,6,.63],[.81,11,.04],[.95,8,.15],[1,3,.31],[.85,-5,.48],[.01,-9,.54]]
   for(const [j,[r,h,t]] of rings.entries())for(let i=0;i<steps;i++){
     const theta=side*i*2*Math.PI/steps,b=r*Math.sin(theta),a=r*Math.cos(theta)*(1+.25*b)
     pos.push(side*(110+16*a+4*b+h*.45),-35+33*b,1+7*b-9*a+h)
     skin.clone().lerp(inner,t).toArray(colors,colors.length)
     if(!j)continue
     const k=start+j*steps+i,l=start+j*steps+(i+1)%steps
     index.push(k-steps,k,l,l,l-steps,k-steps)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index);g.computeVertexNormals()
 parent.add(new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x181416})))
}

export function portrait(head,t,id,index,hair,style,open=false,showEars=true){
 const mask=t===1&&!open,soft=t===0&&id===2
 const shades=wearsShades(t,id),profile=profiles[t]?.[id]
 const beard=profile?profile.beard:(t>=4&&id!==2)||(t===2&&id===2)
 const moustache=!!beard||!!profile?.moustache||t===0&&[0,1,4].includes(id)||t===2&&id===0
 const stubble=profile?profile.stubble:!mask&&!beard&&!soft&&(t===0||t===2||id===1||id===3)
 const f={
   t,id,mask,soft,shades,beard,moustache,stubble,hair,
   skin:style?.skin??[soft?0xf4c2a2:0xeeb293,0xa76a4e,0xdda782,0xe6ac86][index],
   shadow:style?.shadow??[0xa6483d,0x682e26,0x9b4235,0x9c4839][index],
   iris:[soft?0x7d7f52:0x41616a,0x754633,0x758450,0x70412e][index],
   jaw:soft?-.097:[.015,-.05,.045,-.041][index]+[.025,.038,-.039,-.025,.005][id],
   span:soft?44:[44,46,43,45,42][id],eye:mask?14:0,
   width:soft?25:[23,22,24,21,23][id],height:soft?8.7:[7.9,7.4,8.4,7.1,8.3][id],
   tip:soft?14:[18,16,19,17,16][id],wide:soft?13:[15,18,16,14][index],low:[2,1,-2,0,3][id],
   lip:soft?-80:[-85,-83,-81,-84,-86][id],mouth:37,smirk:id===2||t>=3,
   ...profile
 }
 f.surface=sculpt(f)
 const pivot=group()
 pivot.scale.setScalar(.001);pivot.position.y=1.647;head.add(pivot)
 const painted=headMesh(pivot,f)
 // Keep the exact skin tone, brow, beard and cheek contours on a lighter
 // mesh when the player can no longer make out the expression rig.
 head.userData.profile=target=>{
   const scaled=group()
   scaled.scale.copy(pivot.scale);scaled.position.copy(pivot.position)
   target.add(scaled);headMesh(scaled,f,painted)
   if(!shades)for(const side of [-1,1]){
     box(scaled,side*f.span,f.eye,f.surface(f.span,f.eye)+2,36,10,6,0x523432).rotation.y=.29*side
   }
   if(!mask)box(scaled,0,f.lip,f.surface(0,f.lip)+1,59,6,3,0x7b4539)
 }
 if(!mask&&showEars)ears(pivot,f)
 if(t===3)box(head,-.122,1.58,.002,1,1,1,0xe5b459,new T.TorusGeometry(.011,.0023,5,16)).rotation.y=1.12
 head.userData.expression=expression(pivot,f)
 // Clear frames leave the eyes and lids visible.
 return shades||t===8&&(id===0||id===3)
}
