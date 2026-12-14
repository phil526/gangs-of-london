// A suspended festival puppet spans the space between two lantern strings.
// Embroidered cloth wraps a tapered frame, with a carved head at one end.
import * as T from 'three'
import {box,group,paint,batch,pi} from './world.js'

const red=0xdd151d,ochre=0xf99118,gold=0xffbd2b,jade=0x06b68a,dark=0x0b393b,ink=0x2a1225
const ivory=0xfff5cc,rouge=0x981332
const sides=[-1,1],tau=2*pi
const gem=new T.IcosahedronGeometry(.5,1)
const point=new T.ConeGeometry(.5,1,7)
const tube=new T.CylinderGeometry(.5,.5,1,8)
const hot=new T.MeshLambertMaterial({color:new T.Color(0xffc23d).multiplyScalar(2.7)})
const fire=new T.MeshLambertMaterial({color:new T.Color(0xff3916).multiplyScalar(2.53)})
function at(p,x,y,z,a=0){
 const o=group();p.add(o);o.position.set(x,y,z);o.rotation.y=a;return o
}
const orb=(p,x,y,z,w,h,d,c)=>box(p,x,y,z,w,h,d,c,gem)
function curve(p,pts,d,c,steps=9){
 const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
 box(p,0,0,0,1,1,1,c,new T.TubeGeometry(path,steps,d,5))
}
function scales(){
 const map=paint(512,512,(c,w,h)=>{
   c.fillStyle='#086f65';c.fillRect(0,0,w,h)
   // Overlapping scallops carry a gold lip and a turquoise highlight.
   for(let i=-2;i<=17;i++){
     const x=i*32
     for(let j=-1;j<10;j++){
       const y=j*58+(i%2)*29
       c.beginPath();c.arc(x,y,40,0,tau)
       c.fillStyle=['#08766b','#109669','#19a984'][(14+i+j)%3];c.fill()
       c.strokeStyle='#ffcb47';c.lineWidth=4;c.stroke()
       c.strokeStyle='#92eed4';c.lineWidth=3
       c.beginPath();c.arc(x,y,29,pi*.73,pi*1.27);c.stroke()
     }
   }
   c.fillStyle='#ffaf29';c.fillRect(0,196,w,120)
   c.fillStyle='#ffe07d';c.fillRect(0,208,w,96)
   for(let i=-1;i<9;i++){
     c.beginPath();c.moveTo(i*64,198);c.quadraticCurveTo(i*64-23,256,i*64,314)
     c.strokeStyle='#d5771b';c.lineWidth=7;c.stroke()
   }
   for(const y of [189,323]){
     c.fillStyle='#bf241f';c.fillRect(0,y-6,w,12)
     c.fillStyle='#fff5b3';c.fillRect(0,y-6,w,3)
   }
 })
 map.wrapS=T.RepeatWrapping
 return new T.MeshLambertMaterial({map})
}
function ribbon(p){
 const path=new T.CatmullRomCurve3([
   [-5.519,5.57,-19.866],[-4.663,4.652,-19.78],[-3.44,4.536,-19.24],
   [-1.788,5.647,-19.397],[-.164,5.236,-19.832],[1.19,4.489,-19.932],
   [2.762,4.689,-19.735],[3.192,5.122,-19.326],[2.913,5.203,-19.982]
 ].map(v=>new T.Vector3(...v)))
 const pos=[],uv=[],index=[],rings=60,n=14
 const radius=t=>.105+.365*T.MathUtils.smoothstep(t,0,.32)
 const up=new T.Vector3(0,1,0)
 for(let i=0;i<=rings;i++){
   const t=i/rings,c=path.getPointAt(t),v=path.getTangentAt(t)
   const side=v.clone().cross(up).normalize(),top=side.clone().cross(v),r=radius(t)
   for(let j=0;j<=n;j++){
     const a=j*tau/n
     pos.push(...c.clone().addScaledVector(top,r*Math.cos(a)).addScaledVector(side,r*Math.sin(a)).toArray())
     uv.push(t*4,1-j/n)
     if(j<n&&i<rings){
       const a=i*(n+1)+j,b=a+n+1
       index.push(a,a+1,b,b,a+1,b+1)
     }
   }
   if(i%3===0&&i<rings-10){
     const fin=box(p,c.x-.067,c.y+r*.958,c.z,.192,.617,.243,i%2?red:ochre,point)
     fin.rotation.z=.557
     for(const s of sides){
       const l=orb(p,c.x-.053,c.y-.673*r,c.z+s*r*.777,.261,.217,.109,hot)
       l.rotation.x=.29*s
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 box(p,0,0,0,1,1,1,scales(),g)
 for(let i=0;i<7;i++){
   const tip=box(p,-5.583+.056*i,5.741,-19.89+.074*i,.263,.99,.194,i%2?red:hot,point)
   tip.rotation.z=.946-.21*i
 }
 for(const t of [.066,.352,.619,.871]){
   const c=path.getPointAt(t)
   curve(p,[[c.x,c.y,c.z],[c.x,7.329+.009*c.x*c.x,-19.51]],.016,ink,1)
 }
 curve(p,[[-7,7.774,-19.5],[0,7.329,-19.51],[7,7.774,-19.5]],.026,ink)
}
function face(p){
 orb(p,0,0,0,1.555,1.274,1.495,dark)
 orb(p,0,.082,.039,1.538,1.233,1.527,jade)
 orb(p,0,.087,.605,1.09,.742,1.193,red)
 // Open mouth, lower jaw and upper lip.
 orb(p,0,-.378,.823,1.226,.666,1.222,rouge)
 orb(p,0,-.333,.933,1.139,.56,1.12,ink)
 orb(p,0,-.487,1.18,.849,.228,.774,red)
 orb(p,0,-.599,1.063,1.231,.248,1.094,ochre)
 orb(p,0,-.546,1.104,1.27,.184,1.061,red)
 orb(p,0,-.067,1.167,1.338,.303,.75,gold)
 orb(p,0,.03,1.127,1.269,.337,.881,red)
 orb(p,0,.061,1.185,1.183,.353,.829,jade)
 for(let i=-3;i<=3;i++){
   const h=.431-.086*Math.abs(i)
   box(p,.104*i,-.683-h/2,1.34-.029*Math.abs(i),.119,h,.111,i%2?gold:hot,tube).rotation.z=.078*i
   box(p,.124*i,-.203,1.403,.115,.121,.105,ivory)
 }
 for(const s of sides){
   // Swept antlers, cheek ruff, brow and the flared nose.
   const a=at(p,0,0,0)
   a.scale.x=s
   curve(a,[[.37,.387,-.22],[.531,.833,-.21],[.649,.995,-.58],[.832,1.076,-.928]],.078,gold)
   curve(a,[[.601,.95,-.394],[.586,1.114,-.437],[.629,1.32,-.604]],.055,hot,5)
   orb(a,.789,.503,-.257,.723,.289,.414,rouge).rotation.z=.613
   orb(a,.863,.582,-.164,.496,.156,.322,ochre).rotation.z=.613
   for(let j=0;j<7;j++){
     const b=j*.47-1.533
     const x=.794*Math.cos(b),y=.745*Math.sin(b)
     const plume=box(a,x,y,-.334,.479,.922,.349,j%2?red:ochre,point)
     plume.rotation.set(-.634,0,b-pi/2,'ZXY')
   }
   orb(a,.498,-.098,.486,.724,.601,.721,ochre)
   orb(a,.449,.332,.582,.677,.681,.681,ink)
   orb(a,.45,.341,.637,.622,.62,.654,ivory)
   orb(a,.464,.343,.799,.453,.475,.417,gold)
   orb(a,.455,.339,.896,.296,.337,.319,ink)
   orb(a,.478,.418,1.031,.104,.126,.111,ivory)
   curve(a,[[.081,.476,.831],[.388,.716,.717],[.821,.678,.354],[.981,.837,.17]],.102,red)
   curve(a,[[.105,.54,.853],[.411,.767,.732],[.831,.756,.412],[1.003,.88,.23]],.043,hot)
   orb(a,.281,.187,1.411,.377,.243,.297,gold)
   orb(a,.293,.227,1.489,.253,.141,.213,ink)
   box(a,.486,-.258,1.372,.193,.34,.158,ivory,point).rotation.z=pi
   box(a,.454,-.427,1.314,.161,.286,.144,ivory,point)
   curve(a,[[.269,.033,1.51],[.87,.155,1.5],[1.352,.012,1.25],[1.573,.286,1.048],[1.464,.41,.955]],.035,gold,16)
   orb(a,1.464,.41,.955,.082,.086,.087,hot)
 }
 orb(p,0,.672,.431,.272,.268,.334,fire)
 orb(p,0,.72,.533,.116,.134,.191,hot)
}
function knots(root){
 const weave=new T.TorusGeometry(.237,.051,5,12),rim=new T.TorusGeometry(.217,.021,5,12)
 for(const s of sides)for(const k of sides){
   const p=at(root,3.386*k,3.782,41.3*s)
   box(p,0,.784,0,.051,.604,.049,red,tube)
   for(let j=0;j<4;j++){
     const a=j*pi/2
     box(p,.221*Math.sin(a),.221*Math.cos(a),0,1,1,1,red,weave)
     box(p,.221*Math.sin(a),.221*Math.cos(a),.046,1,1,1,gold,rim)
   }
   box(p,0,0,0,.442,.442,.177,gold).rotation.z=pi/4
   box(p,0,0,0,.354,.354,.191,rouge).rotation.z=pi/4
   orb(p,0,0,0,.163,.163,.244,hot)
   for(const x of [-.14,0,.14]){
     box(p,x,-.608,0,.096,x?.504:.704,.098,red,tube)
     box(p,x,-.423,0,.12,.101,.12,gold,tube)
   }
 }
}

export function festivalDragon(stage,root){
 knots(root)
 const p=group();stage.add(p)
 ribbon(p)
 const head=at(p,2.74,5.156,-19.55,-2.594)
 head.rotation.order='YXZ';head.rotation.x=.387
 face(head)
 batch(p)
 const clock={value:0}
 for(const part of p.children){
   if(!part.isMesh)continue
   // The two cheeks mirror one another. Keep both windings after batching.
   part.material.side=T.DoubleSide
   part.material.onBeforeCompile=shader=>{
     shader.uniforms.paradeTime=clock
     shader.uniforms.paradeHour=stage.userData.timeOfDay
     shader.vertexShader='uniform float paradeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float swing=1.-smoothstep(4.85,7.35,position.y);
       transformed.z+=.143*swing*sin(1.27*paradeTime+position.x*.63);
       transformed.y+=.072*swing*cos(1.72*paradeTime+position.x*.85);`)
     shader.fragmentShader='uniform float paradeHour;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight*=1.04+.74*step(1.5,paradeHour);
       #include <opaque_fragment>`)
   }
 }
 return t=>{clock.value=t}
}
