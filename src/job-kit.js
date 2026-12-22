// Workshop for the killstreak models. Small pieces are gathered by finish, then
// merged, so a detailed car is only a handful of draws. Paint, chrome and glass
// reflect a street of their own: lamps and shopfronts by night, sky by day.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {paint} from './world.js'
const {sin,cos,PI,abs,sign,min,max}=Math
export const daytime={value:0}
const street=`
uniform float jobDay;
vec3 jobStreet(vec3 r,float soft){
  float up=r.y,a=atan(r.z,r.x);
  vec3 night=mix(vec3(.115,.135,.21),vec3(.03,.042,.085),smoothstep(0.,.75,up));
  night=mix(vec3(.062,.052,.056),night,smoothstep(-.12,.05,up));
  if(soft>.5){night+=vec3(.3,.25,.2)*exp(-pow((up-.35)*2.6,2.))*(.6+.4*sin(a*2.+1.));return mix(night,vec3(.5,.56,.63)*(.55+.45*up),jobDay);}
  float shops=smoothstep(.1,.75,sin(a*7.+1.3)+.35*sin(a*23.));
  night+=exp(-pow((up-.09)*10.,2.))*shops*mix(vec3(1.05,.55,.22),vec3(.28,.52,.95),step(.55,sin(a*3.+.6)));
  night+=exp(-pow((up-.33)*15.,2.))*.17*vec3(.6,.72,1.)*smoothstep(.45,.95,sin(a*31.));
  vec2 q=vec2((fract(a*1.2732+.21)-.5)*3.4,(up-.52)*8.5);
  night+=vec3(1.6,1.18,.66)*exp(-dot(q,q)*2.6);
  vec3 day=mix(vec3(.72,.79,.86),vec3(.3,.49,.78),smoothstep(.05,.8,up));
  day=mix(vec3(.23,.22,.21),day,smoothstep(-.06,.1,up-.05*sin(a*9.)));
  return mix(night,day,jobDay);
}
`
const looks={
 // shine, highlight, how much of the street shows head on and at the edge, lift
 paint:[95,0x8b93a3,.13,.85,.2],chrome:[130,0xffffff,.86,1.05,.05],metal:[60,0x8a919b,.3,.62,.12],
 satin:[34,0x3a404a,.05,.3,.14],matte:[9,0x14161a,0,.09,.16],cloth:[6,0x0c0d10,0,.05,.22]
}
const made=new Map()
export function finish(name){
 if(made.has(name))return made.get(name)
 let m
 if(name==='glow')m=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 else if(name==='glass')m=reflecting(new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.5,shininess:140,specular:0xffffff,side:T.DoubleSide,depthWrite:false}),.12,.9,.02,true)
 else{const [shine,light,head,edge,lift]=looks[name];m=reflecting(new T.MeshPhongMaterial({vertexColors:true,shininess:shine,specular:light,side:name==='paint'?T.DoubleSide:T.FrontSide}),head,edge,lift,false,name==='chrome'||name==='metal')}
 made.set(name,m);return m
}
// Also wraps a printed material, so a sticker or a crinkled panel can shine.
export function reflecting(m,head,edge,lift=.1,clear=false,tinted=false,soft=false){
 m.customProgramCacheKey=()=>'job'+[head,edge,lift,clear,tinted,soft]
 m.onBeforeCompile=shader=>{
   shader.uniforms.jobDay=daytime
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+street).replace('#include <opaque_fragment>',`
     vec3 jobV=normalize(vViewPosition),jobR=inverseTransformDirection(reflect(-jobV,normal),viewMatrix);
     float jobEdge=pow(1.-clamp(abs(dot(normal,jobV)),0.,1.),3.2);
     vec3 jobSeen=jobStreet(jobR,${soft?'1.':'0.'});
     outgoingLight+=diffuseColor.rgb*${lift.toFixed(3)}*mix(.8,.35,jobDay);
     outgoingLight${tinted?'=outgoingLight*.42+diffuseColor.rgb*jobSeen*1.35*':'+=jobSeen*'}mix(${head.toFixed(3)},${edge.toFixed(3)},jobEdge);
     ${clear?'diffuseColor.a=clamp(opacity+jobEdge*.4+dot(jobSeen,vec3(.12)),0.,.96);':''}
     #include <opaque_fragment>`)
 }
 return m
}
// A cool edge of street light, so dark clothes still read against a dark road.
const edged=new Map()
export function backlit(root,strength=.5,lift=.1){
 const wrap=m=>{
   if(!(m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshLambertMaterial)||m.transparent)return m
   const key=m.uuid+strength+lift;if(edged.has(key))return edged.get(key)
   const c=m.clone(),was=m.onBeforeCompile,name=m.customProgramCacheKey.bind(m)
   c.onBeforeCompile=(shader,renderer)=>{was.call(m,shader,renderer);shader.uniforms.rimDay=daytime
     shader.fragmentShader='uniform float rimDay;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     {float jobRim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6),jobOver=.55+.45*inverseTransformDirection(normal,viewMatrix).y;
     outgoingLight+=(vec3(.42,.56,.86)*jobRim*${strength.toFixed(3)}*jobOver+(diffuseColor.rgb+.035)*${lift.toFixed(3)})*mix(1.,.35,rimDay);}
     #include <opaque_fragment>`)}
   c.customProgramCacheKey=()=>'rim'+strength+'/'+lift+name();edged.set(key,c);return c
 }
 root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(wrap):wrap(o.material)})
}
const turnTo=new T.Vector3(0,1,0)
export function forge(){
 let frame=null
 const bins=new Map(),hex=new T.Color(),e=new T.Euler(),m=new T.Matrix4()
 function add(f,c,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   g=g.index?g.toNonIndexed():g
   if(rx||ry||rz)g.applyMatrix4(m.makeRotationFromEuler(e.set(rx,ry,rz)))
   if(x||y||z)g.translate(x,y,z)
   if(frame)g.applyMatrix4(frame)
   for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k)
   if(!g.attributes.color){
     const n=g.attributes.position.count,rgb=new Float32Array(n*3);hex.set(c)
     for(let i=0;i<rgb.length;i+=3)hex.toArray(rgb,i)
     g.setAttribute('color',new T.BufferAttribute(rgb,3))
   }
   if(!bins.has(f))bins.set(f,[])
   bins.get(f).push(g);return g
 }
 const box=(f,c,x,y,z,w,h,d,r=0,rx,ry,rz)=>add(f,c,r?new RoundedBoxGeometry(w,h,d,2,min(r,w*.499,h*.499,d*.499)):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)
 const ball=(f,c,x,y,z,w,h=w,d=w,rx,ry,rz,n=16)=>add(f,c,new T.SphereGeometry(.5,n,max(6,n*.7|0)).scale(w,h,d),x,y,z,rx,ry,rz)
 // A drum about the x, y or z axis.
 const drum=(f,c,x,y,z,r,l,axis='y',r2=r,n=20)=>add(f,c,new T.CylinderGeometry(r2,r,l,n),x,y,z,axis==='z'?PI/2:0,0,axis==='x'?-PI/2:0)
 const ring=(f,c,x,y,z,r,t,axis='z',n=30,arc=PI*2,rz=0)=>add(f,c,new T.TorusGeometry(r,t,8,n,arc),x,y,z,axis==='y'?PI/2:0,axis==='x'?PI/2:0,rz)
 function rod(f,c,a,b,r,r2=r,n=8){
   const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),g=new T.CylinderGeometry(r2,r,v.length(),n)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(turnTo,v.clone().normalize()))
   p.addScaledVector(v,.5);return add(f,c,g,p.x,p.y,p.z)
 }
 function tube(f,c,r,points,closed=false,steps=points.length*4,n=6){
   return add(f,c,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'centripetal'),steps,r,n,closed))
 }
 // Profile rows are [along, radius].
 const lathe=(f,c,rows,x,y,z,axis='x',n=36)=>add(f,c,new T.LatheGeometry(rows.map(([a,r])=>new T.Vector2(max(1e-4,r),a)),n),x,y,z,axis==='z'?PI/2:0,0,axis==='x'?-PI/2:0)
 function grid(f,c,cols,rows,at,flip=false){
   const pos=[],ix=[]
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     pos.push(...at(i/cols,j/rows))
     if(i&&j){const k=j*(cols+1)+i,q=[k-cols-2,k-cols-1,k,k,k-1,k-cols-2];ix.push(...flip?q.reverse():q)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals()
   return add(f,c,g)
 }
 function done(parent=new T.Group()){
   for(const [f,list] of bins){const mesh=new T.Mesh(mergeGeometries(list),typeof f==='string'?finish(f):f);if(f==='glass')mesh.renderOrder=2;parent.add(mesh)}
   bins.clear();return parent
 }
 // Everything added next is placed by this matrix.
 const move=matrix=>{frame=matrix||null}
 return {move,add,box,ball,drum,ring,rod,tube,lathe,grid,done}
}
// Printed cards.
export function card(p,map,x,y,z,w,h,{ry=0,rx=0,glow=false,clear=false,finish:f=null,both=false,opacity=1}={}){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),f||new (glow?T.MeshBasicMaterial:T.MeshLambertMaterial)({map,transparent:clear||opacity<1,opacity,alphaTest:clear?.02:0,toneMapped:!glow,side:both?T.DoubleSide:T.FrontSide,...clear?{depthWrite:false}:{}}))
 m.position.set(x,y,z);m.rotation.set(rx,ry,0);p.add(m);return m
}
const prints=new Map()
export function print(key,w,h,draw){if(!prints.has(key))prints.set(key,paint(w,h,draw));return prints.get(key)}
export const words=(c,text,x,y,size,colour,wide,font='900',face='Arial,sans-serif')=>{c.textAlign='center';c.textBaseline='middle';c.font=font+' '+size+'px '+face;c.fillStyle=colour;c.fillText(text,x,y,wide)}
export const plate=(text,rear)=>print('plate'+text+rear,512,112,c=>{
 c.fillStyle=rear?'#f6c21c':'#f4f4ec';c.beginPath();c.roundRect(0,0,512,112,12);c.fill();c.strokeStyle='#11151c';c.lineWidth=5;c.beginPath();c.roundRect(7,7,498,98,9);c.stroke();words(c,text,256,61,88,'#11151c',460)
})
// Soft round light. Its brightness is set each frame through .material.opacity.
export function flare(p,colour,size,x=0,y=0,z=0){
 const map=print('flare',128,128,c=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.12,'#ffffffd0');q.addColorStop(.36,'#ffffff40');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,128,128)})
 const s=new T.Sprite(new T.SpriteMaterial({map,color:colour,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}))
 s.position.set(x,y,z);s.scale.setScalar(size);p.add(s);return s
}
// A muzzle flash with a hot core and uneven spikes.
export function blast(p,x,y,z,size=.62,colour=0xffc65a){
 const map=print('blast',128,128,c=>{c.translate(64,64)
   for(let i=0;i<9;i++){const a=i*2.4,l=26+34*abs(sin(i*4.7));c.rotate(a);const q=c.createLinearGradient(0,0,l,0);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');c.fillStyle=q;c.beginPath();c.moveTo(0,-6);c.lineTo(l,0);c.lineTo(0,6);c.fill();c.rotate(-a)}
   const q=c.createRadialGradient(0,0,0,0,0,30);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(-64,-64,128,128)})
 const s=new T.Sprite(new T.SpriteMaterial({map,color:colour,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}))
 s.position.set(x,y,z);s.scale.setScalar(size);p.add(s);return s
}
// Light lying on the road. Warm for lamps, or a colour for neon.
export function pool(p,colour,w,d,x=0,z=0,kind='soft'){
 const map=print('pool'+kind,128,256,c=>{
   if(kind==='beam'){const q=c.createLinearGradient(0,256,0,0);q.addColorStop(0,'#ffffffd8');q.addColorStop(.3,'#ffffff80');q.addColorStop(1,'#fff0');for(let i=0;i<14;i++){const s=1-i/14;c.globalAlpha=.16;c.fillStyle=q;c.beginPath();c.moveTo(64-14*s,256);c.lineTo(64-62*s,0);c.lineTo(64+62*s,0);c.lineTo(64+14*s,256);c.fill()}}
   else{c.scale(1,2);const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffffffe0');q.addColorStop(.55,'#ffffff70');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,128,128)}
 })
 const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2).rotateY(PI),new T.MeshBasicMaterial({map,color:colour,transparent:true,opacity:.6,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.position.set(x,.042,z);m.renderOrder=2;p.add(m);return m
}
// Contact shadow, dark in the middle and soft at the edges.
export function shade(p,w,d,x=0,z=0,strength=.72){
 const map=print('shade',96,96,c=>{const d=c.createImageData(96,96),fall=t=>{const k=Math.max(0,Math.min(1,(1-Math.abs(t))/.42));return k*k*(3-2*k)};for(let i=0;i<9216;i++)d.data[i*4+3]=255*fall((i%96+.5)/48-1)*fall(((i/96|0)+.5)/48-1);c.putImageData(d,0,0)})
 const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),new T.MeshBasicMaterial({map,transparent:true,opacity:strength,depthWrite:false}))
 m.position.set(x,.036,z);m.renderOrder=1;p.add(m);return m
}
// A loudspeaker facing +z: roll surround, ribbed paper, dust cap and basket bolts.
// Returns the part that moves.
export function speaker(p,x,y,z,r,colour,{ry=0,into=null}={}){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g)
 const still=into||forge();g.updateMatrix();if(into)into.move(g.matrix)
 still.ring('metal',0x8d95a1,0,0,.004,r*1.09,r*.055);still.lathe('matte',0x0b0c10,[[-.04,r*1.08],[.002,r*1.08],[.002,r*.9]],0,0,0,'z')
 for(let i=0;i<8;i++){const a=i*PI/4+.2;still.drum('chrome',0xc8ced6,r*1.09*sin(a),r*1.09*cos(a),.018,r*.045,.012,'z',r*.045,6)}
 still.ring('glow',colour,0,0,.012,r*.985,r*.035,'z',40)
 if(into)into.move();else still.done(g)
 const cone=new T.Group();g.add(cone);const f=forge()
 f.lathe('satin',0x2a2933,[[.004,r*.95],[.03,r*.89],[.03,r*.85],[.004,r*.8]],0,0,0,'z',40)
 f.lathe('satin',0x575464,[[.004,r*.8],[-r*.12,r*.62],[-r*.1,r*.6],[-r*.2,r*.46],[-r*.19,r*.44],[-r*.32,r*.26]],0,0,0,'z',40)
 f.ball('satin',0x8a869a,0,0,-r*.24,r*.58,r*.58,r*.3);f.ring('satin',0xd5dbe4,0,0,-r*.24,r*.29,r*.02)
 f.done(cone);return {g,cone}
}
// A patterned tyre with a rim. Turns about x, with its face on the +x side.
export function wheel(r,wide,style){
 const g=new T.Group(),f=forge(),h=wide/2,R=style.rim||r*.64
 f.lathe('matte',0x111215,[[-h*.8,R],[-h,R+(r-R)*.35],[-h,r-.04],[-h*.72,r-.006],[-h*.3,r],[h*.3,r],[h*.72,r-.006],[h,r-.04],[h,R+(r-R)*.35],[h*.8,R]],0,0,0,'x',44)
 for(let i=0;i<44;i++){const a=i*2*PI/44;for(const s of [-1,1])f.box('matte',0x1c1d21,s*h*.62,r*cos(a+s*.04),r*sin(a+s*.04),h*.5,.012,.026,0,a)}
 if(style.white)f.lathe('satin',0xe9e4d6,[[h+.002,R+(r-R)*.42],[h+.004,R+(r-R)*.6]],0,0,0,'x',44)
 f.lathe('chrome',style.lip||0xd9dfe6,[[h*.8,R+.006],[h*.98,R+.004],[h*.96,R-.012],[h*.5,R-.02]],0,0,0,'x',44)
 f.lathe('matte',0x08090b,[[h*.2,R-.015],[h*.1,0]],0,0,0,'x',30);f.lathe('metal',0x59606b,[[h*.32,.05],[h*.34,R*.72],[h*.28,R*.72]],0,0,0,'x',30)
 if(style.kind==='cap'){
   f.lathe('chrome',0xe2e7ec,[[h*.52,R-.02],[h*.66,R*.86],[h*.6,R*.7],[h*.78,R*.52],[h*1.02,R*.34],[h*1.1,R*.16],[h*1.12,0]],0,0,0,'x',36)
   for(let i=0;i<12;i++){const a=i*PI/6;f.box('matte',0x15171b,h*.62,R*.78*cos(a),R*.78*sin(a),.012,.026,.05,.008,a)}
   f.drum('paint',style.colour,h*1.12,0,0,R*.13,.012,'x')
 }else if(style.kind==='wire'){
   for(let i=0;i<18;i++)for(const s of [-1,1]){const a=i*PI/9+s*.12;f.rod('chrome',0xc9d0d8,[h*.55*s,.035*cos(a+s*.9),.035*sin(a+s*.9)],[0,(R-.005)*cos(a),(R-.005)*sin(a)],.0035,.0035,5)}
   f.drum('metal',0x3b404a,0,0,0,.045,wide*1.3,'x')
 }else{
   const n=style.spokes||5
   for(let i=0;i<n;i++){const a=i*2*PI/n;for(const s of [-1,1])f.rod('chrome',style.colour,[h*.92,.045*cos(a),.045*sin(a)],[h*.72,(R-.012)*cos(a+s*.17),(R-.012)*sin(a+s*.17)],.026,.02,6)}
   f.lathe('chrome',style.colour,[[h*.8,.075],[h*1.02,.06],[h*1.04,0]],0,0,0,'x',20);f.drum('paint',style.badge||0x15171b,h*1.05,0,0,.03,.01,'x')
   for(let i=0;i<5;i++){const a=i*2*PI/5+.3;f.drum('metal',0x2b2f36,h*1.02,.05*cos(a),.05*sin(a),.008,.012,'x',.008,6)}
 }
 f.done(g);return g
}
export const bend=(v,p)=>sign(v)*abs(v)**p
