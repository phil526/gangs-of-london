// A timber play fort and a blue rubber river. Keep the bridge open below
// the deck so the route between the two towers works in either direction.
import * as T from 'three'
import {batch,blockers,box,cyl,group,paint,pi} from './world.js'
import {towerX,towers,centreZ,deckY,bridgeHeight,chute} from './park-fort.js'
import {plank} from './timber.js'
import {fixture} from './streetlights.js'

const sides=[-1,1],oak=0xb66b38,pine=0xe89e56,honey=0xcf8240,bark=0x723c25
const blue=0x087586,sea=0x20b1aa,yellow=0xffbe1e,red=0xec3834,ink=0x193346,cream=0xffefc5
const colours=[red,yellow,sea,0x2872b7]
const pole=new T.CylinderGeometry(.5,.5,1,6)
const up=new T.Vector3(0,1,0)
const bulb=new T.MeshBasicMaterial({color:0xffedb7})
function at(parent,x,y,z,yaw=0){
 const p=group()
 parent.add(p);p.position.set(x,y,z);p.rotation.y=yaw
 return p
}
function block(x,z,w,d,h){blockers.push({x,z,w,d,h})}
function beam(p,x,y,z,X,Y,Z,w,c,square=false){
 const delta=new T.Vector3(X-x,Y-y,Z-z)
 const m=box(p,(x+X)/2,(y+Y)/2,(z+Z)/2,w,delta.length(),w,c,square?undefined:pole)
 m.quaternion.setFromUnitVectors(up,delta.normalize())
}
function disc(p,x,y,z,d,h,c){cyl(p,x,y,z,d,h,d,c).rotation.x=pi/2}
function cutout(p,x,y,z,points,c){
 const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
 box(p,x,y,z,1,1,1,c,new T.ExtrudeGeometry(shape,{depth:.019,bevelEnabled:false}))
}

// Use one textured island for the entire surface. Small speckles break up
// the solid colours at walking height, with broad graphics visible at range.
function surface(root){
 const w=14.7,h=23.7
 const map=paint(736,1184,c=>{
   c.scale(736/w,1184/h);c.translate(-8.15,13.85)
   c.fillStyle='#206586';c.fillRect(8,-14,15,24)
   c.lineCap='round';c.lineJoin='round'
   function ring(x,z,r,colour){
     c.fillStyle=colour;c.beginPath();c.arc(x,z,r,0,2*pi);c.fill()
   }
   for(const [width,colour] of [[5.4,'#19a5b3'],[3.3,'#62ced3'],[2.9,'#1d8cb7']]){
     c.beginPath();c.moveTo(20,-15)
     c.bezierCurveTo(24,-9,13,-9,14,-4)
     c.bezierCurveTo(15,1,21,-1,20,4)
     c.bezierCurveTo(19,8,16,6,17,11)
     c.lineWidth=width;c.strokeStyle=colour;c.stroke()
   }
   for(const [x,z,r] of [[11.5,6.8,2.9],[10.9,-5.3,2.2],[19,-9.6,2.85],[16.8,3.2,2.6]]){
     ring(x,z,r,'#f6b94b');ring(x,z,r-.32,'#f47a43');ring(x,z,r-.51,'#e95243')
   }
   for(const z of [-12,-10.4,-8.8]){
     c.beginPath();c.moveTo(10.8,z);c.lineTo(12.5,z)
     c.strokeStyle='#1c475d';c.lineWidth=1.22;c.stroke()
     c.strokeStyle='#36aea2';c.lineWidth=.99;c.stroke()
   }
   for(let i=0;i<21;i++){
     const a=i*.55
     ring(9.21+i*.58,-1+.89*Math.cos(a),i%4?.133:.21,i%4?'#fff2ba':'#ffc543')
   }
   for(const [x,z] of [[11,2.3],[13.5,2],[20.6,-4.9],[17.1,-12.5],[21.2,6.5]]){
     c.fillStyle='#ffdd70';c.beginPath()
     for(let i=0;i<10;i++){
       const r=i%2?.26:.61
       c.lineTo(x+Math.cos(i*pi/5)*r,z+Math.sin(i*pi/5)*r)
     }
     c.fill()
   }
   let seed=572
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let j=0;j<9600;j++){
     c.fillStyle=j%2?'#1725382f':'#fbf8e629'
     c.fillRect(8+15*random(),-14+24*random(),.04,.036)
   }
 })
 const shape=new T.Shape()
 shape.moveTo(2,0);shape.lineTo(w-2,0);shape.quadraticCurveTo(w,0,w,2)
 shape.lineTo(w,h-2);shape.quadraticCurveTo(w,h,w-2,h)
 shape.lineTo(2,h);shape.quadraticCurveTo(0,h,0,h-2);shape.lineTo(0,2);shape.quadraticCurveTo(0,0,2,0)
 const geo=new T.ShapeGeometry(shape,7)
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w,uv.getY(i)/h)
 geo.rotateX(-pi/2)
 box(root,8.15,.016,9.85,1,1,1,new T.MeshLambertMaterial({map}),geo)
}

function roof(p,a,b,flag){
 box(p,0,4.47,0,3.43,.19,3.43,bark)
 box(p,0,4.57,0,3.52,.12,3.52,yellow)
 for(let i=0;i<7;i++){
   const r=1.74-i*.23
   const shingle=new T.CylinderGeometry((r-.26)*Math.SQRT2,r*Math.SQRT2,.25,4,1,false,pi/4)
   box(p,0,4.73+.215*i,0,1,1,1,i%2?a:b,shingle)
 }
 for(const s of sides)for(const t of sides){
   beam(p,1.74*s,4.61,1.74*t,.09*s,6.13,.09*t,.106,cream)
 }
 cyl(p,0,6.13,0,.34,.22,.34,yellow)
 cyl(p,0,6.72,0,.062,1.19,.062,ink)
 cyl(p,0,7.33,0,.14,.11,.14,yellow)
 const banner=at(p,0,7.25,0,-pi/2)
 cutout(banner,0,0,0,[[0,0],[.52,-.03],[1.33,.04],[.98,-.24],[1.28,-.52],[.47,-.61],[0,-.56]],flag)
 const crown=[[-.308,.129],[-.126,.007],[0,.214],[.126,.007],[.308,.129],[.233,-.145],[-.233,-.145]]
 for(const s of sides){
   cutout(banner,.465,-.296,s*.024,crown,yellow)
   box(banner,.465,-.482,s*.026,.449,.041,.017,cream)
 }
}
function wheel(p){
 disc(p,0,3.22,.05,1.19,.075,ink)
 disc(p,0,3.22,.095,1.03,.07,blue)
 const rim=new T.TorusGeometry(.405,.063,6,24)
 box(p,0,3.22,.18,1,1,1,yellow,rim)
 for(let j=0;j<4;j++){
   const a=j*pi/4
   box(p,0,3.22,.172,.072,1.12,.07,pine).rotation.z=a
   for(const s of sides)disc(p,s*.55*Math.sin(a),3.22-s*.55*Math.cos(a),.184,.125,.087,cream)
 }
 disc(p,0,3.22,.2,.29,.09,yellow)
 disc(p,0,3.22,.26,.14,.05,red)
}
function tower(stage,root,z,first){
 const x=towerX,p=at(root,x,0,z),colour=first?red:blue
 block(x,z,2.64,2.64,deckY)
 for(const s of sides)for(const t of sides){
   box(p,s*1.21,2.25,t*1.21,.25,4.5,.25,pine)
   for(const y of [.17,2.35,4.22])box(p,s*1.21,y,t*1.21,.29,.25,.29,blue)
 }
 box(p,0,2.355,0,2.83,.21,2.83,bark)
 box(p,0,2.47,0,2.87,.067,2.87,yellow)
 // Planked landings, inset coach bolts and rafters seen from inside.
 for(let j=-5;j<=5;j++){
   plank(p,0,2.495,j*.245,2.72,.041,.238,5+j)
   for(const k of sides)cyl(p,1.027*k,2.517,j*.245,.038,.006,.038,ink)
 }
 for(const k of [-1,0,1])plank(p,0,4.334,k*1.04,2.84,.094,.126,k+1)
 for(let i=0;i<4;i++){
   const face=at(p,0,0,0,i*pi/2)
   face.translateZ(1.212)
   const open=i===1||i===(first?0:2)||i===3&&first
   for(let j=-4;j<=4;j++){
     box(face,j*.238,1.19,0,.232,2.2,.137,[honey,oak,honey,pine][(j+4)%4])
     if(!open||Math.abs(j)>2)box(face,j*.238,2.93,-.017,.197,.85,.102,j%2?colour:first?0xc62632:sea)
   }
   for(const y of [.19,2.163])box(face,0,y,.068,2.18,.165,.09,bark)
   if(!open)box(face,0,3.38,0,2.26,.123,.21,pine)
   if(i===3&&!first)wheel(face)
   if(i===3||i===0&&first||i===2&&!first){
     for(const s of sides)beam(face,s*1.15,3.84,.034,s*.64,4.4,.034,.14,honey,true)
   }
   if(i!==3||first){
     disc(face,0,1.24,.074,1.15,.07,blue)
     disc(face,0,1.24,.123,.98,.072,yellow)
     disc(face,0,1.24,.16,.788,.025,ink)
     box(face,0,1.24,.18,.064,.815,.044,pine)
     box(face,0,1.24,.18,.815,.064,.044,pine)
   }
   for(const s of sides)for(const y of [.24,2.34,4.22])disc(face,s*1.212,y,.149,.096,.041,ink)
 }
 roof(p,first?0x087485:0xb51d39,first?0x118f9d:0xd33535,first?red:blue)
 const side=first?1:-1
 box(p,-1.397,3.88,side*1.21,.153,.32,.19,bulb)
 for(const y of [3.71,4.05])box(p,-1.397,y,side*1.21,.182,.049,.231,ink)
 fixture(stage,x-1.49,3.88,z+side*1.21,6.7,'#ffbd64',.89)
 // The far side has a gently angled ladder with alternating painted rungs.
 const rise=2.51,run=.97
 for(const s of sides)beam(p,2.28,.05,s*.65,1.31,rise,s*.65,.142,bark,true)
 for(let j=0;j<7;j++){
   const u=2.28-run*j/7,y=.175+rise*j/7
   box(p,u,y,0,.185,.126,1.29,j%2?pine:yellow)
   for(const s of sides){
     box(p,u+.093,y,s*.455,.01,.108,.089,blue)
     cyl(p,u,y,s*.718,.073,.04,.073,ink).rotation.x=pi/2
   }
 }
 for(const s of sides){
   beam(p,1.47,2.21,s*.622,1.47,3.17,s*.622,.077,yellow)
   beam(p,1.47,3.17,s*.622,1.205,3.17,s*.622,.077,yellow)
   beam(p,1.47,2.215,s*.622,1.205,2.215,s*.622,.077,yellow)
 }
 block(x+1.8,z,1.06,1.46,2.21)
}

function bridge(root){
 const p=at(root,towerX,0,centreZ),height=bridgeHeight
 for(let j=0;j<16;j++){
   const a=j/16,b=(j+1)/16,z=-2.41+a*4.82,Z=-2.41+b*4.82
   const y=height(a),Y=height(b)
   plank(p,0,(y+Y)/2,(z+Z)/2,1.86,.15,.285,j).rotation.x=-Math.atan2(Y-y,Z-z)
   for(const s of sides){
     const x=s*.835
     beam(p,x,y+.98,z,x,Y+.98,Z,.088,blue)
     beam(p,x,y+.059,z,x,Y+.059,Z,.072,ink)
     beam(p,x,y+.054,z,x,Y+.974,Z,.034,cream)
     beam(p,x,y+.974,z,x,Y+.054,Z,.034,cream)
     if(!(j%2))box(p,x,y+.49,z,.07,1.02,.07,ink)
   }
 }
 const line=at(p,-1.259,4.364,0,-pi/2)
 const sag=x=>.059*x*x-.365
 for(let i=0;i<10;i++){
   const x=(i-5)*.506,X=x+.506
   beam(line,x,sag(x),0,X,sag(X),0,.03,ink)
   if(i)cyl(line,x,sag(x)-.025,0,.082,.112,.082,bulb)
   cutout(line,x,0,0,[[.036,sag(x)],[.465,sag(X)],[.25,sag(x+.25)-.35]],colours[i%4])
 }
}

// Sweep one continuous, rolled-edge trough down the bend. The local frame
// follows the grade but keeps both lips level across the width of the slide.
function slide(root){
 const curve=chute
 const profile=[[-.696,.312],[-.594,.312],[-.55,.069],[-.424,0],[.424,0],
   [.55,.069],[.594,.312],[.696,.312],[.694,-.02],[.524,-.122],[-.524,-.122],[-.694,-.02]]
 const pos=[],uv=[],normals=[],indices=[],lips=[[],[]],n=profile.length
 for(let i=0;i<=26;i++){
   const t=i/26,centre=curve.getPoint(t),forward=curve.getTangent(t)
   const side=new T.Vector3(forward.z,0,-forward.x).normalize()
   const normal=forward.clone().cross(side)
   // Split the transverse corners so light on the raised lips doesn't
   // bleed into the wide central panel as the slide turns.
   for(let j=0;j<n;j++){
     const [u,v]=profile[j],[U,V]=profile[(j+1)%n]
     const across=normal.clone().multiplyScalar(U-u).addScaledVector(side,v-V).normalize()
     for(let k=0;k<2;k++){
       const [w,h]=profile[(j+k)%n]
       pos.push(...centre.clone().addScaledVector(side,w).addScaledVector(normal,h).toArray())
       uv.push(t,(j+k)/n)
       normals.push(across.x,across.y,across.z)
     }
     if(i){
       const l=2*((i-1)*n+j),r=l+2*n
       indices.push(l,r,l+1,l+1,r,r+1)
     }
   }
   for(let k=0;k<2;k++)lips[k].push(centre.clone().addScaledVector(side,(k?1:-1)*.642).addScaledVector(normal,.315))
   if(i===26){
     const cap=new T.ShapeGeometry(new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y))))
     cap.applyMatrix4(new T.Matrix4().makeBasis(side,normal,forward))
     box(root,centre.x,centre.y,centre.z,1,1,1,red,cap)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setIndex(indices)
 box(root,0,0,0,1,1,1,red,geo)
 for(const lip of lips){
   box(root,0,0,0,1,1,1,yellow,new T.TubeGeometry(new T.CatmullRomCurve3(lip),26,.071,7))
   const end=lip.at(-1)
   box(root,end.x,end.y,end.z,1,1,1,yellow,new T.SphereGeometry(.072,9,6))
 }
 for(const t of [.31,.6,.932]){
   const point=curve.getPoint(t),tangent=curve.getTangent(t)
   const lateral=new T.Vector3(tangent.z,0,-tangent.x).normalize()
   for(const s of sides){
     const {x,y,z}=point.clone().addScaledVector(lateral,s*.37)
     box(root,x,(y-.091)/2,z,.116,y-.091,.116,blue)
   }
 }
 for(const [x,z,w,h] of [[10.42,-5.51,1.57,.655],[11.87,-5.4,1.36,.912],[13.13,-4.96,1.26,1.69],[14.61,-4.43,1.95,2.56]])block(x,z,w,1.48,h)
}
function scramble(root){
 const panel=at(root,13.63,.08,3.2,-pi/2)
 panel.rotation.order='YXZ'
 panel.rotation.x=-.625
 for(let i=0;i<11;i++){
   const y=.136+i*.272
   box(panel,0,y,0,1.94,.262,.111,i%2?honey:pine)
   for(const s of sides)if((i+s+2)%3){
     const x=s*(.443+.189*Math.cos(4.1*i+s))
     const stone=new T.DodecahedronGeometry(.146)
     box(panel,x,y,.117,1,.67,.86,colours[(i+s+1)%4],stone).rotation.z=Math.sin(7*i+s)
   }
 }
 for(const s of sides)box(panel,s,1.52,.012,.119,3.04,.183,blue)
 block(14.13,3.2,1.07,2.1,1.34)
 block(15.04,3.2,.86,2.1,2.56)
}

function swings(stage,root){
 const x=11.65,z=-10.4,p=at(root,x,0,z)
 box(p,0,3.21,0,.255,.25,5.73,honey)
 for(const s of sides){
   const Z=s*2.52
   for(const t of sides){
     beam(p,t*1.135,.036,Z,0,3.32,Z,.203,pine,true)
     box(p,t*1.083,.228,Z,.235,.411,.23,blue).rotation.z=t*.332
   }
   box(p,0,1.178,Z,1.48,.133,.15,bark)
   box(p,0,3.095,Z,.41,.43,.268,blue)
   disc(p,0,3.087,Z+s*.147,.144,.056,yellow)
   block(x,z+Z,2.41,.26,1.27)
 }
 return [-1,0,1].map((k,i)=>{
   const Z=z+1.6*k,m=at(stage,x,3.094,Z),colour=[red,blue,yellow][i]
   for(const s of sides){
     const u=s*.43
     box(root,x,3.188,Z+u,.313,.261,.106,ink)
     cyl(m,0,-1.213,u,.035,2.43,.035,ink)
     cyl(m,0,-1.85,u,.067,.761,.067,yellow)
     for(const t of sides)beam(m,0,-2.21,u,.159*t,-2.492,u,.039,ink)
     box(m,0,-2.487,u,.362,.115,.085,ink)
   }
   box(m,0,-2.547,0,.384,.111,.887,colour)
   box(m,0,-2.608,0,.397,.049,.906,ink)
   for(const t of sides)box(m,.19*t,-2.535,0,.021,.032,.806,cream)
   block(x,Z,.635,.885,.674)
   batch(m)
   return m
 })
}
function roundabout(stage,root){
 const x=11.54,z=6.83
 cyl(root,x,.129,z,2.32,.219,2.32,ink)
 const m=at(stage,x,.223,z)
 cyl(m,0,0,0,3.41,.161,3.41,blue)
 cyl(m,0,.071,0,3.387,.052,3.387,yellow)
 for(let i=0;i<8;i++){
   const q=at(m,0,.102,0,i*pi/4)
   const slice=new T.CircleGeometry(1.599,4,-pi/8,pi/4)
   box(q,0,0,0,1,1,1,colours[i%4],slice).rotation.x=-pi/2
   if(i%2)continue
   for(const s of sides){
     cyl(q,1.248,.403,.49*s,.087,.82,.087,cream)
     cyl(q,1.248,.134,.49*s,.107,.27,.107,blue)
   }
   box(q,1.248,.799,0,.095,.096,1.054,cream)
   box(q,1.248,.804,0,.111,.132,.537,red)
 }
 cyl(m,0,.538,0,.185,1,.185,ink)
 cyl(m,0,1.012,0,.63,.101,.63,yellow)
 cyl(m,0,1.072,0,.46,.042,.46,red)
 for(const [w,d] of [[3.33,1.83],[2.55,2.55],[1.83,3.33]])block(x,z,w,d,1.15)
 batch(m)
 return m
}
function seesaw(root){
 const p=at(root,19.54,0,-9.53)
 const plank=at(p,0,.682,0)
 plank.rotation.x=.188
 box(plank,0,0,0,.322,.171,4.68,honey)
 for(const s of sides){
   box(p,s*.275,.352,0,.133,.692,.512,blue)
   cyl(p,s*.275,.683,0,.41,.178,.41,yellow).rotation.z=pi/2
   box(plank,0,.12,s*1.978,.486,.128,.696,s>0?red:sea)
   box(plank,0,.37,s*1.54,.107,.557,.102,ink)
   cyl(plank,0,.639,s*1.54,.122,.647,.122,yellow).rotation.z=pi/2
   box(plank,0,-.124,s*2.16,.318,.188,.24,ink)
 }
 block(19.54,-9.53,.71,4.68,1.06)
}

export function playground(stage,root){
 surface(root)
 tower(stage,root,towers[0],true);tower(stage,root,towers[1],false)
 slide(root);scramble(root);bridge(root);seesaw(root)
 const seats=swings(stage,root),spinner=roundabout(stage,root)
 return time=>{
   for(let i=0;i<seats.length;i++){
     const seat=seats[i]
     seat.rotation.z=(.102+.04*Math.sin(.47*time+i))*Math.sin(1.97*time+2.14*i)
     seat.updateMatrix()
   }
   spinner.rotation.y=.143*time+.08*Math.sin(.64*time)
   spinner.updateMatrix()
 }
}
