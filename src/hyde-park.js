// Hyde Park, from the Rose Garden and Bandstand to the Serpentine.
import * as T from 'three'
import {box,orb,sign,group,batch,pi,blockers,paint} from './world.js'
import {plank} from './timber.js'
import {daylight} from './sky.js'
import {wind} from './landmarks.js'
import {fixture} from './streetlights.js'
import {fragile,glazing,collectProps} from './breakables.js'
import {landscape} from './park-landscape.js'
import {parkDetails} from './park-details.js'
import {playground} from './park-playground.js'

export {HYDE_PARK} from './venues.js'
const iron=0x173133,green=0x155141,mint=0x478571,gold=0xe9ae44,cream=0xffefc6,stone=0xc4b79b,slate=0x515c66
const sides=[-1,1],bulb=new T.MeshBasicMaterial({color:0xffe8b0})
const wall=(x,z,w,d,h)=>blockers.push({x,z,w,d,h})
const post=new T.CylinderGeometry(.5,.5,1,7),cap=new T.IcosahedronGeometry(.5)
const cyl=(...args)=>box(...args,post)
function at(p,x,z,yaw=0){
 const q=group();q.position.set(x,0,z);q.rotation.y=yaw;p.add(q);return q
}
function bench(root,x,z,angle,loose){
 const p=at(root,x,z,angle)
 const sideways=Math.abs(Math.sin(angle))>.5,w=sideways?.78:2.72,d=sideways?2.72:.78
 if(loose)fragile(p,'chair',[w,d,1.13])
 else wall(x,z,w,d,1.13)
 for(let j=0;j<5;j++){
   plank(p,0,.491+.019*Math.cos(j*1.65),.291-.123*j,2.66,.064,.111,j)
   plank(p,0,.61+.114*j,-.221-.027*j,2.66,.099,.059,j+2).rotation.x=-.23
 }
 box(p,0,.953,-.275,.394,.077,.019,gold).rotation.x=-.23
 box(p,0,.958,-.264,.306,.015,.007,iron).rotation.x=-.23
 for(const s of sides){
   const a=s*1.074
   for(const k of sides){
     box(p,a,.239,k*.244,.078,.48,.082,iron).rotation.x=-k*.153
     box(p,a,.037,k*.284,.162,.073,.178,iron)
   }
   box(p,a,.431,.02,.087,.071,.683,iron)
   box(p,a,.743,-.307,.073,.79,.071,iron).rotation.x=-.23
   box(p,a,.612,.031,1,1,1,iron,new T.TorusGeometry(.203,.027,5,14)).rotation.y=pi/2
   box(p,a,.801,.013,.098,.048,.599,iron)
   for(let j=0;j<3;j++)cyl(p,a,.611+.228*j,-.18-.054*j,.038,.02,.038,gold).rotation.x=pi/2
 }
}
function lantern(stage,root,x,z){
 const q=at(root,x,z)
 wall(x,z,.34,.34,4.65)
 for(const [y,d,h,c] of [[.11,.421,.22,iron],[.571,.26,.86,iron],[1,.3,.13,gold],[2.39,.129,2.75,iron],[3.54,.217,.28,iron],[3.69,.287,.052,gold],[3.81,.48,.105,iron],[4.53,.79,.106,iron],[4.86,.099,.24,iron]])cyl(q,0,y,0,d,h,d,c)
 box(q,0,4.173,0,1,1,1,bulb,new T.CylinderGeometry(.34,.215,.652,6))
 box(q,0,4.697,0,1,1,1,iron,new T.ConeGeometry(.412,.297,6))
 for(let j=0;j<6;j++){
   const b=at(q,0,0,pi*j/3)
   cyl(b,0,4.18,.287,.045,.698,.045,iron).rotation.x=.191
 }
 orb(q,0,4.975,0,.119,.141,.119,gold)
 fixture(stage,x,4.19,z,8.2,'#ffc271',1.21)
}
// Raised octagonal stage, scalloped timber valance and a seamed copper roof.
function bandstand(stage,root){
 const x=-2.5,p=at(root,x,0)
 // Align the folded seams with the eight roof faces. Rain washes the
 // verdigris into narrow streaks below the joints and along the eaves.
 const copper=paint(768,192,(c,w,h)=>{
   c.fillStyle='#dddcd5';c.fillRect(0,0,w,h)
   let seed=711
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let j=0;j<1300;j++){
     const y=random()*h
     c.fillStyle=['#39372927','#97e7d231','#efffe640'][j%3]
     c.fillRect(random()*w,y,1+random()**3*7,random()*64-28)
   }
   for(let j=0;j<w;j+=32){
     c.fillStyle='#142d3699';c.fillRect(j,0,1.8,h)
     c.fillStyle='#d8fff2a9';c.fillRect(j+2,0,1.7,h)
   }
   const runoff=c.createLinearGradient(0,0,0,h)
   runoff.addColorStop(0,'#172c35a0');runoff.addColorStop(.2,'#dcfff500')
   runoff.addColorStop(.86,'#adfffb17');runoff.addColorStop(1,'#e8ffbc88')
   c.fillStyle=runoff;c.fillRect(0,0,w,h)
 })
 copper.name='bandstand copper'
 const ring=(y,r,h,col,r2=r)=>box(p,0,y,0,1,1,1,col,new T.CylinderGeometry(r2,r,h,8,pi/8))
 for(const [y,r,h,c] of [[.121,3.72,.242,stone],[.312,3.54,.157,cream],[.657,3.42,.548,green],[.94,3.62,.121,stone],[1.023,3.53,.087,cream],[4.445,3.73,.216,green],[4.59,4.27,.15,cream],[4.701,4.33,.079,iron]])ring(y,r,h,c)
 for(const [w,d] of [[6.91,3.16],[5.76,5.76],[3.16,6.91]])wall(x,0,w,d,1.09)
 for(const [y,r,h,r2,c] of [[5.034,4.33,.629,2.64,mint],[5.813,2.64,.932,1.19,0x357968],[6.33,1.25,.111,1.25,cream],[6.713,1.094,.662,1.094,green],[7.335,1.34,.62,.286,mint]]){
   const finish=r2===r?c:new T.MeshLambertMaterial({map:copper,color:new T.Color(c).multiplyScalar(1.45)})
   ring(y,r,h,finish,r2)
 }
 for(let i=0;i<8;i++){
   const b=at(p,0,0,i*pi/4)
   box(b,0,.679,3.16,2.286,.329,.066,mint)
   box(b,0,.679,3.201,2.134,.231,.061,green)
   box(b,0,1.998,3.119,2.53,.102,.141,cream)
   box(b,0,1.175,3.119,2.59,.065,.136,green)
   for(let j=-6;j<=6;j++){
     box(b,.179*j,1.593,3.119,.041,.824,.042,green)
     box(b,.179*j,1.687,3.119,.086,.086,.085,gold).rotation.z=pi/4
   }
   for(let j=-2;j<=2;j++){
     const r=2.8+.268*Math.cos(.81*j)
     box(b,j*.551,4.26,3.329,.56,.31,.104,cream)
     box(b,j*.551,4.142,3.329,1,1,1,cream,new T.TorusGeometry(.204,.038,5,14,pi)).rotation.z=pi
     if(j%2===0){
       box(b,j*.176,6.719,1.021,.085,.651,.072,cream)
       box(b,j*.551,4.051,r,.139,.164,.139,bulb,cap)
     }
   }
   for(const s of sides)box(b,.928*s,3.861,3.097,.105,1.302,.125,cream).rotation.z=s*.61
   const q=at(p,0,0,(i+.5)*pi/4)
   cyl(q,0,2.697,3.36,.176,3.451,.176,cream)
   wall(x+3.36*Math.sin(q.rotation.y),3.36*Math.cos(q.rotation.y),.21,.21,4.4)
   for(const y of [1.16,1.91,3.971,4.268])cyl(q,0,y,3.36,.286,.153,.286,green)
   for(const y of [1.264,2.02,3.861,4.156])cyl(q,0,y,3.36,.231,.067,.231,gold)
   for(const [y,z,l,a] of [[5.032,3.513,1.837,-1.21],[5.826,1.936,1.744,-1.005],[7.37,.819,1.254,-1.03]]){
     cyl(q,0,y,z,.069,l,.069,0x76a991).rotation.x=a
   }
 }
 ring(6.965,1.185,.114,cream)
 ring(7.048,1.322,.108,green)
 cyl(p,0,7.939,0,.089,1.34,.089,gold)
 orb(p,0,8.56,0,.25,.25,.25,gold)
 for(const s of sides){
   sign(p,0,4.462,s*3.486,2.81,.315,'THE BANDSTAND','#134438','#ffdf8b',s<0?pi:0)
   fixture(stage,x,3.99,s*2.91,7,'#ffc268',.85)
 }
}

function roseBed(root,x,z,width,height,park){
 // Each planter travels with its flowers. Share three variations across
 // both ends of the garden, sampling successive strips of the rose print.
 const tiles=park.tiles??=[]
 if(!tiles.length)for(let j=0;j<3;j++){
   const p=group(),foliage=new T.BoxGeometry()
   const uv=foliage.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,(j+uv.getX(i))/3)
   box(p,0,.29,0,1.59,.58,1.55,stone)
   box(p,0,.6,0,1.6,.13,1.69,cream)
   box(p,0,.659,0,1.595,.088,1.408,0x604836)
   box(p,0,1.1,0,1.6,.92,1.32,park.hedge,foliage)
   for(const s of sides)for(let b=0;b<2;b++){
     const u=.8*b-.4,v=1.56+.035*Math.cos(j*2.12+s+b),k=.443*s
     box(p,u,.292,.783*s,.687,.28,.039,0xab997e)
     box(p,u,v-.036,k,.97,.268,.656,[0x688c38,0x57944a,0x91ae44][(j+b)%3],cap)
     for(let i=0;i<2;i++){
       const t=j*2.16+i*2.87+3.1*b+s
       const a=u+.227*Math.sin(t),h=v+.073+.048*Math.cos(t),c=k+.181*Math.sin(3*t)
       box(p,a,h,c,.164,.154,.157,[0xdc2140,0xffd68a,0xf65b76][(i+j+b)%3],cap)
       box(p,a,h+.037,c+.05*s,.081,.077,.074,0xffae42,cap)
     }
   }
   batch(p)
   tiles.push(p)
 }
 // Leave a full navigation grid column, including the walking radius,
 // in the middle opening of a three-section bed.
 const edge=(width-1.8)*.5
 const spans=width<4?[width*.5,width*.5]:[edge,1.8,edge]
 let left=x-width*.5
 spans.forEach((w,i)=>{
   const p=tiles[i].clone()
   p.position.set(left+w*.5,0,z);p.scale.set(w/1.6,height/1.56,1)
   root.add(fragile(p,'hedge',[w,1.57,height]))
   left+=w
 })
}
function board(root,x,z,side){
 const p=at(root,x,z,side>0?pi:0)
 wall(x,z,3.29,.301,2.23)
 for(const s of sides){
   cyl(p,1.569*s,1.245,0,.142,2.49,.142,green)
   orb(p,1.569*s,2.53,0,.209,.208,.209,gold)
   sign(p,0,1.832,s*.127,3.022,.575,'H Y D E   P A R K','#0f4238','#fff0c0',s<0?pi:0)
   sign(p,0,1.254,s*.129,3.028,.369,'SERPENTINE   ◆   ROSE GARDEN','#0f4238','#eabd66',s<0?pi:0)
   glazing(p,0,1.547,s*.157,2.936,1.159,s<0?pi:0)
 }
 box(p,0,1.587,0,3.143,1.357,.216,green)
 for(const y of [1,2.155])box(p,0,y,0,3.098,.048,.246,gold)
 box(p,0,.898,0,3.18,.117,.252,green)
}
function kiosk(root,x,z,s){
 const p=at(root,x,z),base=s>0?0x148875:0xb73250,ink=s>0?'#18574f':'#922341'
 wall(x,z,4.326,3.2,3.445)
 box(p,0,1.559,0,4.26,3.118,3.14,base)
 for(const f of sides){
   const q=at(p,0,0,f<0?pi:0)
   box(q,0,1.858,1.589,3.933,1.627,.113,0x1a302c)
   for(let i=0;i<2;i++){
     plank(q,0,1.428+i*.471,1.652,3.856,.076,.198,i+1)
     for(let j=-6;j<=6;j++){
       const X=.278*j,Y=1.604+i*.471
       cyl(q,X,Y,1.663,.191,.313,.194,[cream,0x93633c,mint,0xdbaa5d][(j+i+6)%4])
       cyl(q,X,Y+.151,1.663,.202,.056,.2,cream)
     }
   }
   box(q,0,1.121,1.72,4.29,.154,.411,cream)
   for(let j=-8;j<=8;j++){
     box(q,.234*j,.511,1.591,.026,.984,.042,iron)
     const col=j%2?base:cream
     box(q,.269*j,2.998,1.987,.27,.113,1.121,col).rotation.x=.308
     box(q,.269*j,2.732,2.509,.27,.229,.052,col)
   }
   sign(q,0,3.361,1.715,4.583,.613,s>0?'THE GARDEN CAFÉ':'SERPENTINE  ICES',ink,'#fff5ce')
   box(q,0,1.477,1.727,1.091,.489,.047,green)
   sign(q,0,1.477,1.756,1.046,.41,'O P E N','#144736','#ffdb8a')
   for(let j=-5;j<=5;j++)box(p,f*2.15,1.224,.257*j,.06,2.435,.057,green)
   box(p,f*2.197,1.743,0,.073,1.63,1.56,cream)
   sign(p,f*2.239,1.99,0,1.425,.673,s>0?'COFFEE':'SCOOPS',ink,'#fff5ce',f*pi/2)
   sign(p,f*2.239,1.392,0,1.425,.506,s>0?'£2.50':'£1.50',ink,'#ffdc7d',f*pi/2)
 }
 box(p,0,3.366,0,4.552,.642,3.392,green)
 box(p,0,3.696,0,4.665,.133,3.524,gold)
 if(s<0){
   box(p,0,4.241,0,1,1,1,0xde9544,new T.ConeGeometry(.47,1.03,12)).rotation.x=pi
   for(const j of sides)orb(p,j*.247,4.781,0,.721,.675,.671,j>0?0xff92a5:cream)
   orb(p,0,5.239,0,.715,.715,.715,0x8ac799)
 }else{
   cyl(p,0,4.309,0,1.237,1.236,1.237,cream)
   cyl(p,0,4.947,0,1.128,.05,1.128,0x532e22)
   box(p,.69,4.353,0,1,1,1,cream,new T.TorusGeometry(.344,.09,7,18))
 }
}

// Park Lane and Marble Arch sit beyond the perimeter railings.
function skyline(root){
 const arch=at(root,7,-69)
 for(const s of sides){
   for(const x of [4.84,10.2]){
     box(arch,s*x,5.1,0,2.41,10.2,5.44,cream)
     cyl(arch,s*x,5.1,2.78,1.19,10.3,1.19,stone)
     for(const y of [.39,9.74,10.32])cyl(arch,s*x,y,2.78,1.64,.44,1.64,cream)
   }
   box(arch,s*7.5,8.87,0,3.88,4.29,5.4,cream)
   for(let j=0;j<3;j++)box(arch,s*7.54+j*.652-.652,9.22,2.751,.447,1.379,.281,stone).rotation.z=.18*(j-1)
 }
 for(const i of [-1,0,1]){
   const r=i?1.49:3.69
   for(let j=0;j<16;j++){
     const a=pi*(j+.5)/16
     box(arch,i*7.51+r*Math.cos(a),6.35+r*Math.sin(a),0,1.03,.21*r,5.67,j%2?0xe6dac0:cream).rotation.z=a
   }
   box(arch,i*7.51,11.697,0,6.9,2.64,5.5,cream)
 }
 for(const h of [10.55,12.711,13.24])box(arch,0,h,0,23.21,.45,6.341,stone)
 const hall=at(root,-22,83)
 const drum=new T.CylinderGeometry(.5,.5,1,36,1,false,pi/36)
 box(hall,7,8,0,39,16,39,0x935538,drum)
 for(const h of [8,13.67,16.8])box(hall,7,h,0,39.59,.82,39.59,0xe7c085,drum)
 box(hall,7,16,0,38,19,38,slate,new T.SphereGeometry(.5,36,12))
 for(let i=0;i<36;i++){
   const p=at(hall,7,0,i*pi/18)
   box(p,0,3.27,19.54,1.99,6.48,.29,0x5d4740)
   box(p,1.62,4.26,19.62,.42,8.51,.64,0xb77e54)
   box(p,0,11.19,19.54,2.08,3.22,.18,iron)
   box(p,0,11.22,19.736,.17,3.24,.115,cream)
   box(p,0,15.135,19.6,2.45,1.45,.215,0xc48a55)
 }
 for(let i=-4;i<=4;i++){
   const h=14+3*((i+5)%4),p=at(root,43,i*15,-pi/2)
   box(p,0,h*.5,0,14.96,h,8,i%2?0xcea98a:0xe4d8be)
   for(let j=-2;j<=2;j++){
     for(let y=5;y<h-1;y+=3.2)box(p,j*2.81,y,4.108,1.59,1.985,.3,(i+j+Math.round(y))%9?slate:0xffcb77)
   }
   for(const y of [4.8,h-.7,h])box(p,0,y,4.13,15,.43,.67,cream)
   for(const s of sides)box(p,s*4,h+.98,.91,1.5,2.27,2.6,0x95694e)
 }
 const tower=at(root,41,-55)
 cyl(tower,15,20,0,4.5,40,4.5,stone)
 for(let j=0;j<10;j++)cyl(tower,15,24+j*1.5,0,j<5?6.5:9,1.21,j<5?6.5:9,j%3?slate:cream)
 cyl(tower,15,43,0,.53,12,.53,iron)
 function fence(x,z,length,yaw){
   const p=at(root,x,z,yaw)
   for(const y of [.22,1.09])box(p,0,y,0,length,.066,.077,iron)
   for(let j=0;j<=length*4;j++){
     const u=j*.25-length/2
     if(j%12)box(p,u,.654,0,.037,1.308,.036,iron)
     else{
       cyl(p,u,.693,0,.131,1.386,.131,iron)
       box(p,u,1.437,0,.163,.223,.163,gold,cap)
     }
   }
 }
 for(const side of sides)fence(24.25,33*side,46,pi*.5)
 fence(-24.21,0,112,pi*.5)
 for(const s of sides)fence(0,s*56.03,48,0)
}

export function hydePark(stage){
 daylight(stage)
 stage.fog=new T.FogExp2(0xb9c8ca,.0089)
 const root=at(stage,0,0),park=landscape(stage,root)
 skyline(root);bandstand(stage,root)
 const play=playground(stage,root)
 for(const s of sides){
   board(root,-4.86,39.75*s,s)
   kiosk(root,10.8,25*s,s)
   fixture(stage,10.8,2.5,22.96*s,6.9,'#ffbb64',.72)
   fixture(stage,10.8,2.5,27.04*s,6.9,'#ffc868',.72)
   for(const [x,z,w,h] of [[-15.8,40,4.7,1.68],[14.4,41,5.1,1.42],[5.23,33.08,3.82,1.56],[-9.35,31,4.3,1.65],
     [-14.1,18.5,4.13,1.28],[2.62,23,4.32,1.81],[-17.82,5,3.87,1.25],[20.77,17,3.82,1.78]]){
     roseBed(root,x,s*z,w,h,park)
   }
   roseBed(root,s>0?-6.14:-6.9,s*13.22,4.236,1.67,park)
   roseBed(root,5.75,s*13.54,3.19,1.21,park)
   for(const [x,z,yaw,loose] of [[-6.8,43,pi/2],[6.8,43,-pi/2,true],[-14.39,36,-pi/2],[-21.46,26,-pi/2],
     [18.8,31,-pi/2,true],[-6.72,23,pi/2,true],[-11.33,15,-pi/2],[-20.27,10,-pi/2,true],[-12.36,4,pi/2],
     [6.37,6.5,-pi/2],[5.4,19,-pi/2],[21.63,47,-pi/2]]){
     bench(root,x,s*z,yaw,loose)
   }
   for(const [x,z] of [[3.92,42],[-18.23,38],[18.06,39],[3.74,29],[-6.81,26],[18,19],[-12.89,11],[-20.74,4],[6.91,9.4]]){
     lantern(stage,root,x,z*s)
   }
 }
 const details=parkDetails(stage,root)
 collectProps(stage,root);batch(root,true);park.prepare()
 stage.userData.afterBake=park.bank.mount
 stage.userData.animate=t=>{
   wind.value=t
   park.bank.move(t)
   play(t);details(t)
 }
}
