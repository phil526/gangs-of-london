// One soft canvas holdall for the ground, pickup, carrier and replay poses.
// +Y is up. The base is y=0 and the carrier's back faces -Z.
import * as T from 'three'
import {batch,box,group,paint,pi,round} from './world.js'

const canvas=0xffac22,amber=0xd76c10,hide=0x99431a,piping=0x5d2f23
const navy=0x142030,brass=0xe5ac49,shine=0xffe597
const sides=[-1,1],V=T.Vector3
const cut=(x,p)=>Math.sign(x)*Math.abs(x)**p

// Superelliptical sections narrow under the two belts. A few uneven folds
// converge on their edges, keeping the fabric full between the bindings.
function section(x,a,offset=0){
 const u=Math.abs(x),v=Math.min(1,Math.max(0,(u-.269)/.073))
 const end=Math.sqrt(1-v*v),belt=Math.exp(-(((u-.183)/.027)**2))
 const y=-cut(Math.cos(a),.79),z=cut(Math.sin(a),.76)
 const fold=(1-belt)*(.0044*Math.sin(45*x+7*a)+.0033*Math.sin(89*x+4*a))
 const soft=fold*(1-Math.abs(y)**3)-.011*belt
 const radius=.146+.012*Math.cos(6*x)+soft
 const rise=.167+soft+.006*Math.cos(17*x)
 return new V(x,.179+y*(end*rise+offset),z*(end*radius+offset))
}
function surface(p,colour,rows,columns,sample){
 const xyz=[],uv=[],indices=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
   const u=j/rows,v=i/columns
   if(sample)sample(u,v).toArray(xyz,xyz.length)
   else xyz.push(0,0,0)
   uv.push(u,v)
   if(!i||!j)continue
   const b=j*(columns+1)+i,a=b-columns-1
   indices.push(a-1,b-1,a,a,b-1,b)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return box(p,0,0,0,1,1,1,colour,geo)
}
function cord(p,pts,r,c,closed=false){
 const path=new T.CatmullRomCurve3(pts,closed)
 box(p,0,0,0,1,1,1,c,new T.TubeGeometry(path,pts.length+2,r,5,closed))
}
function fitting(p,x,y,z,w,h,r,c){
 const pts=new T.Shape()
 pts.moveTo(-w+r,-h);pts.lineTo(w-r,-h);pts.quadraticCurveTo(w,-h,w,-h+r)
 pts.lineTo(w,h-r);pts.quadraticCurveTo(w,h,w-r,h)
 pts.lineTo(-w+r,h);pts.quadraticCurveTo(-w,h,-w,h-r)
 pts.lineTo(-w,-h+r);pts.quadraticCurveTo(-w,-h,-w+r,-h)
 const outline=pts.getPoints(3).map(v=>new V(v.x,v.y,0))
 outline.pop()
 const q=group();p.add(q);q.position.set(x,y,z)
 cord(q,outline,r*.47,c,true)
 return q
}
function finish(p,polish=false){
 batch(p)
 for(const o of p.children)if(o.material?.vertexColors&&!o.material.map){
   o.material=new T.MeshPhongMaterial({vertexColors:true,shininess:polish?59:15,specular:polish?0x987548:0x211b14})
   o.material.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 panel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanel=position;')
     shader.fragmentShader='varying vec3 panel;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 weave=vec2(panel.y+panel.x*.47-panel.z*.68,panel.x-panel.y*.47+panel.z*.85)*1320.;
       float detail=1.-smoothstep(.9,3.9,length(fwidth(weave)));
       float grain=sin(weave.x)*sin(weave.y)*detail;
       float edge=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
       float thread=sin(348.*(panel.x+panel.z))*sin(367.*panel.y);
       float fade=1.-smoothstep(1.,3.5,fwidth(panel.y)*367.);
       outgoingLight=outgoingLight*(1.+.15*grain+.063*fade*thread)+vec3(.034,.031,.024)*edge+.058*diffuseColor.rgb;
       #include <opaque_fragment>`)
   }
 }
}
function embroidery(){
 const map=paint(512,256,c=>{
   const panel=(x,y,w,h,r)=>{
     c.beginPath();c.roundRect(x,y,w,h,r)
   }
   panel(1,1,510,254,40);c.fillStyle='#111c2e';c.fill()
   panel(12,12,488,232,32);c.strokeStyle='#dfad4f';c.lineWidth=4;c.setLineDash([9,5]);c.stroke()
   c.setLineDash([])
   // A gilt pound roundel flanked by the corners of a banknote.
   const foil=c.createLinearGradient(0,26,0,231)
   ;['#ffd460','#fff4bd','#f1ae3f'].forEach((v,i)=>foil.addColorStop(i/2,v))
   c.fillStyle=c.strokeStyle=foil
   c.lineWidth=9
   for(const s of sides){
     c.save();c.translate(256,128);c.scale(s,1)
     c.stroke(new Path2D('M76 -68H168Q168 -35 195 -35V35Q168 35 168 68H76'))
     c.beginPath();c.arc(141,0,15,0,pi*2);c.fill()
     for(const a of sides)c.fillRect(80,34*a-3,60,6)
     c.restore()
   }
   c.beginPath();c.arc(256,128,87,0,pi*2);c.fill()
   c.fillStyle='#142036';c.textAlign='center';c.font='900 164px Georgia,serif';c.fillText('£',256,181)
   for(let j=0;j<64;j++){
     c.fillStyle=j%2?'#ffffff1c':'#03081f22';c.fillRect(18,j*4,476,1.4)
   }
 })
 return new T.MeshPhongMaterial({map,alphaTest:.32,shininess:8,emissiveMap:map,emissive:0x5d4e2a})
}
function webbing(){
 const map=paint(128,256,c=>{
   c.fillStyle='#182539';c.fillRect(0,0,128,256)
   for(let i=0;i<128;i+=4){
     c.fillStyle='#040c1e69';c.fillRect(i,0,2,256)
   }
   for(let i=0;i<256;i+=8){
     c.fillStyle='#76829832';c.fillRect(0,i,128,3)
   }
   for(const x of [8,115]){
     c.fillStyle='#c98131';c.fillRect(x,0,5,256)
     c.fillStyle='#ffe2a3'
     for(let j=0;j<16;j++)c.fillRect(x<64?18:105,j*16+2,4,9)
   }
 })
 map.wrapT=T.RepeatWrapping
 return new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:0x252220,shininess:14})
}

function holdall(bag,strap){
 const body=group(),metal=group(),pull=group(),badge=embroidery()
 const labelMap=new T.MeshLambertMaterial({map:badge.map})
 const strapMap=new T.MeshLambertMaterial({map:strap.map})
 bag.add(body,metal,pull)
 surface(body,canvas,48,32,(u,v)=>section(.342*Math.sin((u-.5)*pi),v*2*pi))
 round(body,0,.033,0,.642,.066,.247,navy,.032)
 round(body,0,.061,0,.653,.031,.251,hide,.014)
 for(const s of sides){
   const loop=Array.from({length:32},(_,i)=>section(s*.299,i*pi/16,.002))
   cord(body,loop,.006,hide,true)
   // Reinforced end pocket and a webbing tab under the sling ring.
   round(body,s*.334,.157,0,.086,.222,.249,amber,.041)
   round(body,s*.373,.192,0,.017,.088,.199,hide,.008)
   round(body,s*.377,.208,0,.011,.039,.201,navy,.005)
   box(metal,s*.384,.208,0,.003,.004,.184,brass)
   box(metal,s*.385,.209,.047,.007,.016,.022,brass)
   fitting(metal,s*.388,.186,.047,.009,.019,.006,shine).rotation.y=pi/2
   box(body,s*.378,.106,0,.005,.042,.096,navy)
   for(let i=-1;i<=1;i++)box(metal,s*.381,.106,.023*i,.003,.031,.014,brass).rotation.x=.31
   round(body,s*.327,.281,0,.046,.088,.049,navy,.012).rotation.z=s*.29
   fitting(metal,s*.308,.324,0,.024,.021,.01,brass).rotation.y=pi/2
   // Unbroken webbing follows the same fabric sections as the shell.
   const belt=surface(body,strapMap,4,36,(u,v)=>section(s*.183+(u-.5)*.046,v*2*pi,.005))
   const uv=belt.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*10)
   for(const side of sides){
     const x=.183*side
     fitting(metal,x,.237,s*.148,.026,.022,.008,brass).rotation.x=-s*.23
     box(metal,x,.236,s*.153,.052,.006,.007,shine)
     round(body,x,.178,s*.15,.047,.078,.014,navy,.006)
     for(const t of sides)box(metal,x,.174,s*.159,.002,.061,.001,brass).rotation.z=t*.593
   }
   const q=group();body.add(q);q.rotation.y=s===1?0:pi
   round(q,0,.166,.149,.279,.202,.061,amber,.029)
   round(q,0,.162,.173,.252,.172,.025,canvas,.012)
   round(q,0,.236,.186,.237,.017,.007,piping,.003)
   box(metal,0,.235,s*.191,.228,.003,.002,shine)
   box(metal,s*.085,.233,s*.194,.019,.012,.008,brass)
   box(metal,s*.081,.216,s*.197,.009,.031,.005,brass).rotation.z=-s*.26
   box(q,0,.149,.187,.217,.111,1,labelMap,new T.PlaneGeometry())
 }
 // A twinned zipper runs along the rounded ridge.
 const ridge=Array.from({length:37},(_,i)=>section(-.303+i*.0168333,pi,.005))
 for(const s of sides)cord(body,ridge.map(v=>new V(v.x,v.y,s*.007)),.008,navy)
 for(let i=1;i<ridge.length-1;i++){
   const v=ridge[i]
   box(metal,v.x,v.y+.007,0,.009,.005,.016,brass)
 }
 const slider=ridge[32]
 round(metal,slider.x,slider.y+.013,0,.038,.018,.034,brass,.006)
 pull.position.copy(slider);pull.position.y+=.017
 fitting(pull,0,0,-.032,.01,.028,.007,shine).rotation.x=pi/2
 box(pull,0,0,-.063,.024,.011,.026,hide)
 for(const p of [body,metal,pull])finish(p,p!==body)
 for(const mesh of body.children)if(mesh.material?.map){
   mesh.material=mesh.material.map===badge.map?badge:strap
 }
 return pull
}

// A cambered ribbon follows a centre line and a set of outward normals.
// Sampling the same strip at each pose keeps the weave attached to the strap.
function ribbon(parent,mat,points,normals,width,rows,repeats,adjuster){
 const spine=new T.CatmullRomCurve3(points)
 const strip=surface(parent,mat,rows,4)
 const geo=strip.geometry,{position,uv}=geo.attributes
 const across=new V(),out=new V(),dir=new V(),center=new V(),tmp=new V(),frame=new T.Matrix4()
 for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getY(k),uv.getX(k)*repeats)
 if(adjuster){
   position.setUsage(T.DynamicDrawUsage)
   geo.attributes.normal.setUsage(T.DynamicDrawUsage)
   strip.frustumCulled=false
 }
 function update(){
   for(let j=0;j<=rows;j++){
     const t=j/rows,n=t*(normals.length-1),a=Math.min(normals.length-2,Math.floor(n))
     spine.getPoint(t,center)
     spine.getPoint(Math.min(1,t+.001),dir)
     dir.sub(spine.getPoint(Math.max(0,t-.001),tmp)).normalize()
     out.lerpVectors(normals[a],normals[a+1],n-a)
     across.crossVectors(out,dir).normalize()
     out.crossVectors(dir,across).normalize()
     const span=width(t)
     for(let i=0;i<=4;i++){
       const u=i*.5-1
       tmp.copy(center).addScaledVector(across,span*u*.5).addScaledVector(out,.003*(1-u*u))
       position.setXYZ(j*5+i,tmp.x,tmp.y,tmp.z)
     }
     if(adjuster&&j===rows/2){
       adjuster.position.copy(center).addScaledVector(out,.002)
       adjuster.quaternion.setFromRotationMatrix(frame.makeBasis(across,dir.negate(),out))
     }
   }
   position.needsUpdate=true;geo.computeVertexNormals()
 }
 return update
}

function handle(bag,mat,s){
 const pivot=group();bag.add(pivot);pivot.position.set(0,.281,s*.114)
 const path=[[-.183,0,0],[-.169,.068,-.006],[-.142,.145,-.049],[-.101,.184,-.084],
   [0,.193,-.091],[.101,.184,-.084],[.142,.145,-.049],[.169,.068,-.006],[.183,0,0]]
 const points=path.map(([x,y,z])=>new V(x,y,s*z))
 ribbon(pivot,mat,points,[new V(0,0,s),new V(0,0,s)],()=>.039,26,8)()
 round(pivot,0,.193,-s*.091,.203,.043,.033,navy,.016)
 for(const side of sides){
   round(pivot,side*.087,.193,-s*.091,.017,.045,.035,hide,.008)
   box(pivot,side*.088,.192,-s*.072,.007,.027,.003,brass)
   for(let j=-7;j<=7;j++)box(pivot,j*.01,.193+side*.009,-s*.076,.006,.0016,.0018,brass)
 }
 finish(pivot)
 return pivot
}

// The anchors remain in bag space. The intermediate controls travel over
// the shoulder, across the coat and around the waist in pelvis space.
const folded=[
 [-.308,.334,0],[-.32,.328,.086],[-.315,.257,.144],[-.282,.161,.173],
 [-.22,.082,.18],[-.128,.048,.184],[0,.04,.181],[.128,.047,.182],
 [.222,.087,.179],[.282,.162,.17],[.317,.258,.145],[.32,.326,.082],[.308,.334,0]
]
const worn=[
 null,[-.214,.496,-.246,-.54,.53,-.47],[-.158,.546,-.106,-.39,.79,-.4],
 [-.148,.57,.012,0,1,0],[-.134,.519,.125,0,.61,.86],[-.083,.446,.175,0,.3,1],
 [.004,.355,.198,0,.1,1],[.11,.235,.169,.36,.1,1],[.19,.159,.107,.77,0,.68],
 [.219,.135,.017,1,0,.1],[.221,.146,-.094,.92,0,-.58],[.289,.232,-.22,.81,0,-.73],null
]
function sling(bag,mat){
 const buckle=group();bag.add(buckle)
 fitting(buckle,0,0,0,.026,.021,.008,brass)
 box(buckle,0,0,.004,.051,.008,.009,shine)
 finish(buckle,true)
 const controls=folded.map(v=>new V(...v)),normals=folded.map(()=>new V(0,0,1))
 normals[0].set(-1,0,0);normals[normals.length-1].set(1,0,0)
 const width=t=>.042+.022*T.MathUtils.smoothstep(t,.09,.17)*(1-T.MathUtils.smoothstep(t,.33,.44))
 const update=ribbon(bag,mat,controls,normals,width,48,14,buckle)
 const relative=new T.Matrix4(),point=new V(),normal=new V()
 return (spine,tension,sway)=>{
   if(spine&&tension>0){
     bag.updateWorldMatrix(true,false);spine.updateWorldMatrix(true,false)
     relative.copy(bag.matrixWorld).invert().multiply(spine.matrixWorld)
   }
   for(let i=1;i<controls.length-1;i++){
     const v=controls[i].fromArray(folded[i])
     const n=normals[i].set(i===1?-.7:i===11?.7:0,0,1).normalize()
     v.y+=.007*sway*Math.sin(i*pi/12)
     if(spine&&tension>0){
       v.lerp(point.fromArray(worn[i]).applyMatrix4(relative),tension)
       n.lerp(normal.fromArray(worn[i],3).transformDirection(relative),tension)
     }
   }
   update()
 }
}

export function stashBag(){
 const bag=group(),strap=webbing()
 const pull=holdall(bag,strap)
 const front=handle(bag,strap,-1),back=handle(bag,strap,1),drape=sling(bag,strap)
 function pose(spine=null,tension=0,sway=0){
   front.scale.y=1-.34*tension
   back.scale.y=1-.17*tension
   front.rotation.x=-.54*tension+.14*sway
   back.rotation.x=-.45*tension+.13*sway
   pull.rotation.x=-.16-.24*tension+.14*sway
   pull.rotation.y=.26+.61*sway
   drape(spine,tension,sway)
 }
 pose()
 return {bag,pose}
}
