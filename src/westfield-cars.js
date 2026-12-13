// The fleet faces local +Z. Opaque detail is packed with the car park.
// Only the separate panes travel through the breakable-glass instance pool.
import * as T from 'three'
import {box,pi,paint} from './world.js'
import {fragile} from './breakables.js'

const sides=[-1,1],ink=0x0c1119,tyre=0x171b22,alloy=0xb5c1cf,chrome=0xe3e9ed,slate=0x384355
const paintwork=[0xca2233,0x2e80c8,0xf0f1e6,0x495c71,0xffac24,0x02857e,0x923255,0xc9d3d8,0x26395c]
// Lift the midnight paint colours above the black trim under the P1 lights.
const vogue=[0xececdf,0x456285,0x577565,0x505968,0xbebcb3,0x81394e]
const specs=[
 {model:'Saloon',length:4.28,width:1.88,waist:.96,height:1.46,front:1.22,back:-1.66,radius:.322,axle:1.31},
 {model:'Estate',length:4.5,width:1.92,waist:1.01,height:1.56,front:1.27,back:-1.996,radius:.343,axle:1.397},
 {model:'Range Rover Vogue',length:4.84,width:2.02,waist:1.125,height:1.87,front:1.27,back:-2.16,radius:.391,axle:1.527}
]
const profiles=[],finishes=new Map(),patches=new Map()
let sheet,tinted
const panel=[0,912,1016,419],top=[0,1344,1016,418]
const grille=[1032,912,1008,251],intake=[1032,1177,1008,244]
const letters=[1032,1434,1008,87],vents=[1548,8,163,274],badge=[1731,10,294,160],trim=[1731,192,294,79]
const head=[1548,315,484,195],tail=[1548,535,484,242],bright=[1548,795,484,95]
const rim=[1032,1544,488,488],split=[1544,1544,488,488],hide=[0,1774,1016,256]
const doors=i=>[0,i*300,1532,291]

// A single atlas for all forty cars. The neutral panels take a separate
// body colour per vehicle while glass, leather and brightwork stay untinted.
function atlas(){
 const map=paint(2048,2048,c=>{
   function draw([x,y,w,h],render){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     render(w,h);c.restore()
   }
   function fade(w,h,stops){
     const g=c.createLinearGradient(0,0,0,h)
     for(const [i,colour] of stops)g.addColorStop(i,colour)
     c.fillStyle=g;c.fillRect(0,0,w,h)
   }
   const body=[[0,'#babfc9'],[.052,'#ffffff'],[.128,'#cdd6df'],[.32,'#fbfaf8'],
     [.506,'#9daaba'],[.81,'#dee4e9'],[.833,'#77818b'],[.855,'#f2f2ee'],[1,'#6d757e']]
   draw(bright,(w,h)=>fade(w,h,[[0,'#f4fbff'],[.34,'#93abbf'],[.51,'#526476'],[.76,'#e6ecf5'],[1,'#728795']]))
   draw(panel,(w,h)=>fade(w,h,body))
   draw(top,(w,h)=>{
     fade(w,h,[[0,'#a3afb8'],[.29,'#f5f8ff'],[.56,'#cad1d9'],[.69,'#ffffff'],[1,'#a7b2c3']])
     for(const s of sides){
       c.fillStyle='#19324825';c.beginPath();c.moveTo(w/2+s*356,0)
       c.lineTo(w/2+s*328,h);c.lineTo(w/2+s*274,h);c.fill()
       c.strokeStyle='#ffffff9f';c.lineWidth=6;c.beginPath()
       c.moveTo(w/2+s*361,0);c.lineTo(w/2+s*333,h);c.stroke()
     }
   })
   specs.forEach(({length,axle,radius,waist},i)=>draw(doors(i),(w,h)=>{
     fade(w,h,body)
     const u=z=>(.5+z/length)*w,v=y=>(waist-y)/(waist-.215)*h
     const r=radius*w/length
     for(const s of sides){
       const x=u(s*axle),y=v(radius)
       c.fillStyle='#111620';c.strokeStyle='#34404c';c.lineWidth=16
       c.beginPath();c.arc(x,y,r*1.08,pi,2*pi);c.stroke();c.fill()
       c.fillRect(x-r*1.08,y,2.16*r,h)
       c.beginPath();c.arc(x,y,r*1.17,pi,2*pi);c.strokeStyle='#ffffffad';c.lineWidth=5;c.stroke()
     }
     for(const z of [-1.155,-.129,.876]){
       c.strokeStyle='#0a1429af';c.lineWidth=4;c.beginPath();c.moveTo(u(z),0)
       c.lineTo(u(z),90);c.lineTo(u(z*.846),h*.842);c.stroke()
       c.translate(4,0);c.strokeStyle='#ffffff8e';c.lineWidth=2;c.stroke();c.translate(-4,0)
     }
     c.fillStyle='#141d26c7';c.fillRect(0,3,w,6)
     c.fillStyle='#ffffffa8';c.fillRect(0,39,w,3)
     c.fillStyle='#14203036';c.fillRect(0,43,w,2)
   }))
   draw(grille,(w,h)=>{
     fade(w,h,[[0,'#fff'],[.25,'#909ca1'],[.65,'#d8e7e8'],[1,'#546876']])
     c.fillStyle='#0b1019';c.fillRect(12,11,w-24,h-22)
     for(let y=31;y<h-11;y+=32)for(let x=35;x<w-15;x+=55){
       c.strokeStyle='#a7bbc6';c.lineWidth=6;c.beginPath()
       c.moveTo(x-26,y);c.lineTo(x,y-14);c.lineTo(x+26,y);c.lineTo(x,y+14);c.closePath();c.stroke()
       c.fillStyle='#e6efef';c.fillRect(x-7,y-13,14,3)
     }
     c.fillStyle='#ced8d8';for(let j=1;j<=3;j++)c.fillRect(7,j*62,w-14,5)
   })
   draw(intake,(w,h)=>{
     c.fillStyle='#0b0e17';c.fillRect(0,0,w,h)
     for(let y=15;y<h;y+=31){
       c.fillStyle='#81949f';c.fillRect(0,y,w,7)
       c.fillStyle='#2f3741';c.fillRect(0,y+6,w,8)
     }
   })
   draw(vents,(w,h)=>{
     c.fillStyle='#151a20';c.fillRect(0,0,w,h)
     for(let i=0;i<3;i++){
       c.fillStyle='#d1d8d8';c.fillRect(11+i*51,4,18,h-8)
       c.fillStyle='#505e68';c.fillRect(29+i*51,4,13,h-8)
     }
   })
   for(const [region,text] of [[letters,'R A N G E   R O V E R'],[trim,'V O G U E'],[badge,'LAND']]){
     draw(region,(w,h)=>{
       c.fillStyle='#151c23';c.fillRect(0,0,w,h)
       c.fillStyle='#f6fbff';c.textAlign='center';c.textBaseline='middle'
       if(region===badge){
         c.beginPath();c.ellipse(w/2,h/2,w*.475,h*.47,0,0,2*pi);c.fill()
         c.fillStyle='#064a34';c.beginPath();c.ellipse(w/2,h/2,w*.445,h*.426,0,0,2*pi);c.fill()
         c.fillStyle='white';c.font='italic bold 58px sans-serif'
         c.fillText(text,w*.46,h*.34,w*.61);c.fillText('ROVER',w*.53,h*.681,w*.7)
       }else{
         c.font='bold 76px sans-serif';c.fillText(text,w/2,h*.52,w*.974)
       }
     })
   }
   for(const region of [head,tail])draw(region,(w,h)=>{
     const front=region===head
     fade(w,h,[[0,'#101823'],[.52,front?'#546672':'#690e25'],[1,'#10131b']])
     for(let j=0;j<2;j++){
       const x=108+169*j
       c.beginPath();c.arc(x,h/2,66,0,2*pi)
       c.fillStyle=front?'#182735':'#df2532';c.fill()
       c.strokeStyle=front?'#d9f7ff':'#ff7259';c.lineWidth=16;c.stroke()
       c.fillStyle=front?'#93b7ce':'#822332';c.beginPath();c.arc(x,h/2,32,0,2*pi);c.fill()
       c.fillStyle='#fff';c.fillRect(x-11,h*.39,23,10)
     }
     for(let j=0;j<5;j++){
       c.fillStyle=front?'#f7b746':'#ff5840';c.fillRect(w-88+j*14,52,8,h-104)
     }
     c.fillStyle=front?'#f3fcff':'#f54546';c.fillRect(10,h-19,w-20,12)
   })
   for(const region of [rim,split])draw(region,(w,h)=>{
     c.translate(w/2,h/2)
     const disc=(r,colour)=>{c.fillStyle=colour;c.beginPath();c.arc(0,0,r,0,2*pi);c.fill()}
     disc(343,'#10131a');disc(235,'#282d35');disc(212,'#0c1119')
     for(let j=0;j<64;j++){c.rotate(pi/32);c.fillStyle='#3a4049';c.fillRect(-4,215,8,24)}
     disc(182,'#cccfd4');disc(174,'#16202c');disc(146,'#5e656e');disc(135,'#373f4b')
     c.fillStyle=region===rim?'#181c22':'#951c22';c.fillRect(-132,-64,47,119)
     const n=region===rim?5:10
     for(let j=0;j<n;j++){
       c.rotate(2*pi/n)
       for(const s of sides){
         c.save();c.rotate(s*.065)
         c.fillStyle='#858f9b';c.fillRect(-8,29,21,143)
         c.fillStyle='#e2e4e7';c.fillRect(-5,36,12,137);c.restore()
       }
     }
     disc(47,'#9ba7ae');disc(26,'#24343f')
     for(let j=0;j<5;j++){c.rotate(2*pi/5);c.fillStyle='#171e2a';c.fillRect(-5,31,10,10)}
   })
   draw(hide,(w,h)=>{
     fade(w,h,[[0,'#6a727b'],[.12,'#e9e8de'],[.67,'#bfc6ca'],[1,'#6a7078']])
     for(const s of sides){
       c.fillStyle='#1f283c44';c.fillRect(w/2+s*316,0,17,h)
       for(let y=0;y<h;y+=12){c.fillStyle='white';c.fillRect(w/2+s*341,y,6,7)}
     }
   })
   // Fine flecks baked once. No per-frame noise or extra material passes.
   let seed=91
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   c.fillStyle='#0c1b352c'
   for(let i=0;i<52000;i++)c.fillRect(rand()*2048,rand()*2048,2,1)
 })
 map.name='w12-car-finish'
 return map
}

function finish(colour=0xffffff){
 if(!finishes.has(colour)){
   sheet??=atlas()
   finishes.set(colour,new T.MeshLambertMaterial({map:sheet,color:colour}))
 }
 return finishes.get(colour)
}
function uv(region,u,v){
 const [x,y,w,h]=region
 return [(x+2+u*(w-4))/2048,1-(y+2+v*(h-4))/2048]
}
function tile(region,mirror=false){
 const key=region.join()+mirror
 if(!patches.has(key)){
   const g=new T.PlaneGeometry(),tex=g.attributes.uv
   for(let i=0;i<tex.count;i++)tex.setXY(i,...uv(region,mirror?1-tex.getX(i):tex.getX(i),1-tex.getY(i)))
   patches.set(key,g)
 }
 return patches.get(key)
}
function patch(p,region,x,y,z,w,h,yaw=0,colour){
 const face=box(p,x,y,z,w,h,1,finish(colour),tile(region))
 face.rotation.y=yaw
 return face
}

// Shallow stampings with a tapered face, clipped corners and a folded edge.
// The nine SUVs share each die. Hidden backs intersect the painted body.
function moulding(p,x,y,z,w,h,depth,taper,region,colour,mirror=false){
 const key=[w,h,depth,taper,region,mirror].join()
 if(!patches.has(key)){
   const pos=[],tex=[],ix=[],a=w/2,b=a*taper,t=h/2,r=Math.min(t*.41,w*.096)
   const slope=(a-b)*r/h,lo=b+slope,hi=a-slope
   const path=[[-b+r,-t],[b-r,-t],[lo,-t+r],[hi,t-r],[a-r,t],[-a+r,t],[-hi,t-r],[-lo,-t+r]]
   const vertex=(i,edge=false)=>{
     const [u,v]=path[i]
     pos.push(u+(edge?Math.sign(u)*.014:0),v+(edge?Math.sign(v)*.012:0),edge?-depth:0)
     tex.push(...uv(region,.5+(mirror?-u:u)/w,.5-v/h))
   }
   path.forEach((_,i)=>vertex(i))
   for(let i=1;i<7;i++)ix.push(0,i,i+1)
   for(let i=0;i<8;i++){
     const j=(i+1)%8,k=pos.length/3
     vertex(i);vertex(i,true);vertex(j);vertex(j,true)
     ix.push(k,k+1,k+2,k+2,k+1,k+3)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
   g.setIndex(ix);g.computeVertexNormals();patches.set(key,g)
 }
 box(p,x,y,z,1,1,1,finish(colour),patches.get(key))
}

// Keep hard folds on the bonnet and sills while wrapping the paint around
// chamfered corners. No cabin volume connects these two separate shells.
function shell(rows,index){
 const pos=[],tex=[],ix=[]
 const outline=[[-.845,1],[.845,1],[.976,.972],[1,.88],[1,-.88],[.976,-.972],
    [.845,-1],[-.845,-1],[-.976,-.972],[-1,-.88],[-1,.88],[-.976,.972]]
 const n=outline.length,base=rows[0][0],height=rows.at(-2)[0]-base
 for(let j=1;j<rows.length;j++){
   for(let i=0;i<n;i++){
     const first=pos.length/3,k=(i+1)%n
     for(const row of [j-1,j])for(const v of [i,k]){
       const [y,w,z,d]=rows[row],[a,b]=outline[v]
       pos.push(a*w,y,z+b*d)
       const cap=j===rows.length-1
       if(cap)tex.push(...uv(top,.5+.5*a*w/rows[0][1],.5+.5*b*d/rows[0][3]))
       else if(i===3||i===9)tex.push(...uv(doors(index),.5+.5*b*d/(specs[index].length/2),1-(y-base)/height))
       else tex.push(...uv(panel,.5+.5*a,1-(y-base)/height))
     }
     ix.push(first,first+1,first+2,first+2,first+1,first+3)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
function quarter(a,b){
 const g=new T.PlaneGeometry()
 // a,b are the fractions removed from the two upper corners of the pane.
 g.attributes.position.setX(0,a-.5);g.attributes.position.setX(1,.5-b)
 return g
}
const screen=quarter(.061,.061),rect=quarter(0,0)
function profile(index){
 const spec=specs[index],{width,length,waist,height,front,back}=spec
 const premium=index===2,roof=height-.105
 const topFront=front-(front+.126)*(premium?.32:.47)
 const topBack=back+(index===0?.529:.192)
 const w=width/2,d=length/2,middle=(topBack+topFront)/2,span=(topFront-topBack)/2
 const lower=shell([[.215,w-.059,0,d-.097],[.333,w-.011,0,d-.006],
   [.49,w-.004,0,d-.013],[waist-.298,w,0,d-.018],
   [waist-.077,w-.011,0,d-.015],[waist,w-.051,0,d-.066],[waist+.001,.001,0,.001]],index)
 const upper=shell([[roof,w*.831,middle,span+.048],[roof+.044,w*.823,middle,span+.036],
   [height-.017,w*.752,middle,span-.012],[height,.001,middle,.001]],index)
 // A saloon has a single rear door pane. Estates and Vogues have a
 // separate quarter light behind the door, each with its own frame.
 const cuts=index?[back,-1.182,-.126,front]:[back,-.126,front]
 const sideWindows=cuts.slice(1).map((z,j)=>{
   const from=cuts[j],len=z-from
   const a=z===front?front-topFront:0,b=j?0:topBack-back
   return {geo:a||b?quarter(a/len,b/len):rect,from,z,len}
 })
 return {data:{...spec,premium,roof,topFront,topBack},lower,upper,sideWindows,middle,span}
}
function tint(){
 const map=paint(384,192,(c,w,h)=>{
   const gradient=c.createLinearGradient(0,0,0,h)
   for(const [u,colour] of [[0,'#192936'],[.25,'#507188'],[.44,'#31455c'],[.72,'#14283c'],[1,'#2e495e']])gradient.addColorStop(u,colour)
   c.fillStyle=gradient;c.fillRect(0,0,w,h)
   c.transform(1,0,-.48,1,0,0);c.fillStyle='#adcfdd2d'
   for(const x of [32,81,310])c.fillRect(x,0,x===81?8:34,h)
 })
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.64,side:T.DoubleSide})
 mat.forceSinglePass=true
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pane;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     pane=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
   shader.fragmentShader='varying vec3 pane;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 N=normalize(cross(dFdx(pane),dFdy(pane)));
     vec3 V=normalize(cameraPosition-pane);
     float rim=pow(1.-abs(dot(N,V)),3.);
     vec3 R=reflect(-V,N);
     float line=exp(-abs(R.y-.31-.12*R.x)*23.);
     outgoingLight+=vec3(.36,.52,.71)*(.53*line+.22*rim);
     diffuseColor.a+=.25*rim+.095*line;
     #include <opaque_fragment>`)
 }
 return mat
}
function glazing(p,profile){
 const v=p.userData.vehicle
 const {width,waist,front,back,roof,topFront,topBack}=v
 const w=width*.451,shrink=w*.122,h=roof-waist,y=waist+h/2
 function pane(geo,x,z,length,offset,yaw){
   const obj=box(p,x,y,z,length,Math.hypot(h,offset),1,tinted??=tint(),geo)
   obj.rotation.set(-Math.atan2(offset,h),yaw,0,'YXZ')
   obj.userData.vehicle=v
   fragile(obj,'glass')
 }
 for(const s of sides){
   // Sloping front and rear screens. Both side panels point along local
   // positive X so the outline tapers the same way in both doors.
   const end=s>0?front:back,cap=s>0?topFront:topBack
   pane(screen,0,(end+cap)/2,2*w,(end-cap)*s,s>0?0:pi)
   for(const {geo,from,z,len} of profile.sideWindows){
     pane(geo,s*(w-shrink/2),(from+z)/2,len,shrink*s,pi/2)
     const endZ=from===back?topBack:from
     pillar(p,s*w,waist,from,s*(w-shrink),roof,endZ,from===back?.121:.088)
   }
   pillar(p,s*w,waist,front,s*(w-shrink),roof,topFront,.095)
   box(p,s*w,waist+.011,(front+back)/2,.046,.048,front-back,ink)
   box(p,s*(w+.019),waist+.026,(front+back)/2,.018,.016,front-back,alloy)
   box(p,0,waist+.019,end,2*w,.041,.057,ink)
   box(p,0,roof-.008,cap,1.77*w,.032,.048,ink)
 }
}
const axis=new T.Vector3(0,1,0)
function pillar(p,x,y,z,a,b,c,r){
 const line=new T.Vector3(a-x,b-y,c-z)
 const bar=box(p,(x+a)/2,(y+b)/2,(z+c)/2,r,line.length()+.025,r,ink)
 bar.quaternion.setFromUnitVectors(axis,line.normalize())
}

// UK right-hand-drive dash, contrasting bolsters and head restraints. The
// centre aisle between front seats stays clear when both screens break.
const wheel=new T.TorusGeometry(.127,.017,4,16)
function cabin(p,v,id){
 const {waist,roof,front,back,premium,topFront,topBack}=v
 const leather=premium?(id%8?0xa46a46:0xdab389):id%3?0x34404c:0x675246
 const panelY=waist+.06,h=roof-waist
 box(p,0,roof+.003,(topFront+topBack)/2,v.width*.793,.026,topFront-topBack,ink)
 box(p,0,waist+.008,(back+front)/2,v.width*.872,.016,front-back,ink)
 box(p,0,panelY-.016,front-.218,1.584,.083,.349,slate)
 box(p,-.423,waist+.122,front-.492,1,1,1,tyre,wheel).rotation.x=-.41
 box(p,-.423,waist+.122,front-.492,.218,.047,.023,slate)
 box(p,0,waist+.114,front-.335,.269,.125,.044,tyre)
 box(p,0,waist+.116,front-.312,.236,.088,.012,0x4592a7)
 for(const s of sides){
   for(const z of [-.942,.085]){
     const x=s*.413
     const hSeat=h*(z>0?.446:.35)
     box(p,x,waist+hSeat*.48,z,.502,hSeat,.134,leather).rotation.x=-.13
     patch(p,hide,x,waist+hSeat*.475,z+.071,.488,hSeat,0,leather).rotation.x=-.13
     patch(p,hide,x,waist+hSeat*.475,z-.071,.488,hSeat,pi,leather).rotation.x=.13
     box(p,x,waist+hSeat+.024,z-.027,.104,.07,.043,alloy)
     box(p,x,waist+hSeat+.051+h*.102,z-.039,.274,h*.213,.117,leather).rotation.x=-.091
   }
 }
}

const tread=new T.CylinderGeometry(.5,.5,1,18,1,true)
function hub(region){
 const g=new T.CircleGeometry(.5,20),tex=g.attributes.uv
 for(let i=0;i<tex.count;i++)tex.setXY(i,...uv(region,tex.getX(i),1-tex.getY(i)))
 return g
}
const alloys=[hub(rim),hub(split)]
function wheels(p,v){
 const w=v.width/2,r=v.radius
 for(const s of sides)for(const k of sides){
   const z=k*v.axle
   box(p,s*(w-.089),r,z,2*r,.261,2*r,tyre,tread).rotation.z=pi/2
   box(p,s*(w+.042),r,z,2*r,2*r,1,finish(),alloys[+v.premium]).rotation.y=s*pi/2
   box(p,s*(w-.219),r,z,2*r,2*r,1,ink,alloys[0]).rotation.y=-s*pi/2
 }
}

function plates(p,v,id){
 const alphabet='ABCDEFGHJKLMNPRSTUVWXY'
 const position=p.getWorldPosition(new T.Vector3())
 const bay=Math.round((position.z+56)*3)+(position.x>0?400:0)+v.deck*800
 const letter=n=>alphabet[n%alphabet.length]
 const plate='L'+letter(id+bay)+[24,73,22,71,25,75][id%6]+' '+letter(bay*5)+letter(bay*7)+letter(Math.floor(bay/22))
 const map=paint(512,120,(c,w,h)=>{
   c.fillStyle='#fff';c.fillRect(0,0,w,h)
   c.fillStyle='#193a8d';c.fillRect(0,0,46,h)
   c.fillStyle='white';c.font='24px D';c.fillText('UK',9,100)
   c.fillStyle='#0a131c';c.textAlign='center';c.font='bold 93px sans-serif'
   c.fillText(plate,277,94,440)
   for(const x of [55,491]){c.fillStyle='#656d72';c.fillRect(x,12,7,8)}
 })
 for(const s of sides){
   const z=s*v.length*.5,y=s>0?.531:v.waist-.267
   box(p,0,y,z+s*.019,.553,.151,.041,ink)
   const face=new T.Mesh(new T.PlaneGeometry(.517,.116),
     new T.MeshBasicMaterial({map,color:s>0?0xf9f9ef:0xffc014}))
   face.position.set(0,y,z+s*.041);face.rotation.y=s>0?0:pi;p.add(face)
 }
}

function vogueFront(p,d,colour){
 // Painted bumper, inset cooling ducts and brushed aluminium skid plate.
 moulding(p,0,.562,d+.002,1.866,.243,.122,.97,panel,colour)
 moulding(p,0,.335,d+.006,1.641,.157,.127,.822,bright)
 moulding(p,0,.375,d+.017,1.204,.152,.062,.921,intake)
 moulding(p,0,.531,d+.017,.597,.17,.043,.963,bright,slate)
 for(const s of sides){
   moulding(p,s*.742,.543,d+.018,.281,.202,.065,.885,intake)
   box(p,s*.742,.493,d+.026,.214,.021,.019,chrome)
   box(p,s*.454,.613,d+.008,.239,.014,.015,alloy)
 }
 // The chrome grille rolls in at its base, below the lettered bonnet lip.
 moulding(p,0,.879,d+.022,1.061,.277,.078,.906,bright)
 moulding(p,0,.879,d+.03,1.025,.244,.019,.906,grille)
 moulding(p,0,1.057,d+.024,1.062,.082,.095,.991,letters)
 patch(p,badge,.341,.879,d+.034,.131,.071)
}

function trimBody(p,v,colour){
 const {width,length,waist,premium}=v
 const w=width/2,d=length/2
 // Extended sill, door pulls, mirror repeaters and the four end lights.
 for(const s of sides){
   box(p,s*w,.322,0,.059,.118,2*v.axle-.61,tyre)
   box(p,s*(w+.019),.365,0,.048,.026,2*v.axle-.61,alloy)
   for(const z of [-.916,.051]){
     box(p,s*w,waist-.15,z,.029,.049,.212,ink)
     box(p,s*(w+.018),waist-.141,z,.029,.029,.191,alloy)
   }
   box(p,s*w,waist+.04,.793,.281,.066,.074,ink)
   box(p,s*(w+.107),waist+.11,.804,.201,.107,.158,colour).rotation.y=-s*.16
   box(p,s*(w+.122),waist+.109,.719,.161,.079,.014,alloy)
   box(p,s*(w+.125),waist+.095,.886,.129,.015,.015,chrome)
   for(const end of sides){
     const x=s*(w-.263),z=d*end,y=waist-(end>0?.188:.229)
     const wide=premium?.407:.396,high=end>0?.143:premium?.238:.141
     if(premium&&end>0){
       moulding(p,x,y,d+.009,wide+.024,high+.029,.129,.976,bright,slate)
       moulding(p,x,y,d+.016,wide,high,.02,.976,head,undefined,s<0)
     }else{
       box(p,x,y,z-.04*end,wide+.029,high+.031,.109,ink)
       const lens=tile(end>0?head:tail,s!==end)
       box(p,x,y,z+.016*end,wide,high,1,finish(),lens).rotation.y=end>0?0:pi
     }
     box(p,x,y-high*.5+.007,z+.024*end,wide-.035,.014,.012,end>0?chrome:0xff3e32)
     v.lamps.push([x,y+.012,z+.047*end])
   }
   if(premium)patch(p,vents,s*(w+.009),waist-.216,.963,.152,.322,s*pi/2)
   if(premium&&s>0)continue
   box(p,0,.358,s*(d-.012),1.62,.172,.083,ink)
   box(p,0,.271,s*(d+.009),1.55,.031,.052,alloy)
   box(p,0,premium?.865:.609,s*(d-.011),1.057,premium?.269:.51,.062,ink)
   if(premium){
     patch(p,letters,0,waist-.071,s*(d+.03),1.01,.078,pi)
     box(p,0,waist-.071,s*(d-.026),1.032,.086,.109,ink)
   }
 }
 if(premium){
   vogueFront(p,d,colour)
   patch(p,badge,-.43,waist-.211,-d-.032,.112,.065,pi)
   patch(p,trim,.407,waist-.214,-d-.032,.186,.058,pi)
   box(p,0,waist-.373,-d-.022,1.694,.047,.03,alloy)
   for(const s of sides){
     box(p,s*.61,.303,-d-.029,.21,.078,.053,slate)
     box(p,s*.61,.304,-d-.058,.167,.05,.02,ink)
   }
 }else{
   patch(p,intake,0,waist-.241,d+.025,1.023,.189)
   patch(p,intake,0,.371,d+.032,1.306,.161)
 }
}

export function parked(p,id,deck=0){
 const index=id%4===0?2:id%2===0?1:0
 const shape=profiles[index]??=profile(index)
 const v=p.userData.vehicle={...shape.data,deck,lamps:[]}
 const colour=v.premium?vogue[(id/4+deck)%vogue.length]:paintwork[(id+deck*5)%paintwork.length]
 box(p,0,0,0,1,1,1,finish(colour),shape.lower)
 box(p,0,0,0,1,1,1,finish(v.premium?0x20232b:colour),shape.upper)
 box(p,0,.216,0,v.width-.15,.08,v.length-.28,ink)
 if(v.premium){
   box(p,0,v.height-.014,shape.middle,v.width*.627,.022,shape.span*1.49,0x151f2b)
   box(p,0,v.roof+.021,v.topBack-.094,1.61,.049,.203,ink)
   box(p,0,v.roof+.021,v.topBack-.193,.729,.022,.013,0xb51722)
 }
 if(index===1)for(const s of sides)box(p,s*.581,v.height-.007,shape.middle,.047,.042,shape.span*1.63,alloy)
 wheels(p,v)
 plates(p,v,id)
 trimBody(p,v,colour)
 cabin(p,v,id)
 glazing(p,shape)
 return v.height
}
