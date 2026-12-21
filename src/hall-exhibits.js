// The feature at the back of each hall is a physical machine, installation
// or sculpture. Its clock starts at the same instant as the centre shutter.
import * as T from 'three'
import {box,cyl,orb,group,pi,paint,batch,sign} from './world.js'

const sides=[-1,1],ink=0x151b27,gold=0xdfaa59,paper=0xffedc4,red=0xc63037,rubber=0x2c2632
const colours=[0xf4745a,0x239a9b,0xffbe56,0xe4e0cb,0xb24760,0x112c45]
const rim=new T.TorusGeometry(.5,.023,6,36)
const foliage=new T.IcosahedronGeometry(.5,1)
const pearl=new T.MeshBasicMaterial({color:0xffefcc})
function at(p,x,y,z,angle=0){
 const q=group();p.add(q);q.position.set(x,y,z);q.rotation.y=angle;return q
}
function disc(p,x,y,z,r,c){return cyl(p,x,y,z,r,.058,r,c).rotateX(pi/2)}
function ring(p,x,y,z,r,c){return box(p,x,y,z,r,r,r,c,rim)}
function plant(p,x,y,z,h){
 const q=at(p,x,y,z)
 cyl(q,0,.17,0,.56,.34,.56,0xac5842)
 cyl(q,0,.342,0,.614,.089,.614,paper)
 for(let i=0;i<10;i++){
   const k=at(q,0,.344,0,i*2.4)
   const height=(h-.4)*(.51+i*.056)
   const leaf=box(k,0,height*.45,.22,.32,height,.118,[0x2b6651,0x44833f,0x62ad61][i%3],foliage)
   leaf.rotation.x=.78-i*.066
 }
}
function clock(p,live){
 disc(p,0,2.063,.05,3.09,gold);disc(p,0,2.063,.126,2.92,ink)
 ring(p,0,2.063,.193,2.28,gold)
 for(let i=0;i<60;i++){
   const a=i*pi/30
   box(p,1.29*Math.sin(a),2.063+1.29*Math.cos(a),.194,i%5?.019:.064,i%5?.074:.226,.04,i%5?gold:pearl).rotation.z=-a
 }
 const hour=at(live,0,2.063,.222),minute=at(live,0,2.063,.277)
 box(hour,0,.34,0,.144,.97,.081,paper)
 box(minute,0,.45,0,.066,1.367,.066,red)
 disc(p,0,2.063,.368,.221,gold)
 const gears=sides.map(s=>{
   const g=at(live,2.15*s,1.33,.136)
   ring(g,0,0,0,1.11,gold)
   for(let j=0;j<20;j++){
     const a=j*pi/10
     box(g,.57*Math.sin(a),.57*Math.cos(a),0,.083,.173,.09,gold).rotation.z=-a
   }
   for(let i=0;i<3;i++)box(g,0,0,0,.054,1.08,.058,gold).rotation.z=i*pi/3
   batch(g);return g
 })
 return t=>{
   hour.rotation.z=1.1-t*.12;minute.rotation.z=-.86-t*1.44
   minute.updateMatrix();hour.updateMatrix()
   gears.forEach((q,i)=>{q.rotation.z=t*(i?1:-1);q.updateMatrix()})
 }
}
function record(p,live){
 const lp=at(live,0,2.07,.282)
 disc(p,0,2.07,.11,3.28,gold)
 disc(lp,0,0,0,3.12,ink)
 for(const r of [2.86,2.52,2.12,1.44])ring(lp,0,0,.034,r,0x343142)
 disc(lp,0,0,.051,1.124,red)
 disc(lp,.206,.23,.094,.292,gold);disc(lp,0,0,.107,.079,paper)
 box(lp,0,-.264,.089,.414,.036,.023,paper)
 batch(lp)
 for(const s of sides){
   box(p,s*2.34,1.9,.36,.958,2.819,.541,rubber)
   for(const h of [1.13,2.23,2.83]){
     disc(p,s*2.34,h,.65,h>2?.43:.812,ink)
     ring(p,s*2.34,h,.692,h>2?.39:.73,gold)
     disc(p,s*2.34,h,.712,.18,rubber)
   }
 }
 return t=>{lp.rotation.z=-t*4.71;lp.updateMatrix()}
}
function carriage(p,live,spec,power){
 box(p,0,1.74,.2,6.44,3.23,.34,paper)
 box(p,0,1.243,.41,2.37,2.37,.12,ink)
 for(const k of sides){
   box(p,k*2.19,1.628,.416,1.823,1.345,.14,ink)
   box(p,k*2.19,1.628,.503,1.62,1.179,.058,0x507186)
   box(p,k*2.19,2.012,.54,1.62,.074,.061,paper)
   box(p,k*2.19,.368,.404,2,.33,.18,0x123c79)
   box(p,k*2.19,.645,.404,2,.155,.17,red)
   box(p,k*.83,1.21,.556,.046,2.09,.09,gold)
 }
 sign(p,0,2.823,.425,3.8,.408,'01    CAMDEN VALE    1967','#152127','#ffd369')
 box(p,0,.76,.571,1.42,.36,.21,0x225792)
 box(p,0,2.161,.586,1.87,.063,.079,power)
 const doors=sides.map(s=>{
   const door=at(live,s*.574,0,.762)
   box(door,0,1.325,0,1.142,2.59,.104,red)
   box(door,0,1.682,.063,.812,1.137,.066,rubber)
   box(door,0,1.68,.1,.72,1.064,.038,0x384d58)
   box(door,-s*.542,1.33,.087,.046,2.59,.096,ink)
   batch(door);return door
 })
 return t=>{
   const d=T.MathUtils.smoothstep(.5-.5*Math.cos(t*1.36),.03,.61)
   doors.forEach((q,i)=>{q.position.x=(.574+.876*d)*sides[i];q.updateMatrix()})
 }
}
function lanterns(p,live,spec,power){
 for(const s of sides){
   cyl(p,s*2.9,1.893,.53,.204,3.78,.204,red)
   for(const h of [.35,3.39])cyl(p,s*2.9,h,.53,.245,.149,.245,gold)
 }
 box(p,0,3.61,.51,6.04,.23,.182,gold)
 const lights=[]
 for(let i=-3;i<=3;i++){
   const q=at(live,i*.81,3.51,.525),y=-1.24-.44*Math.cos(i*2.7)
   box(q,0,y*.5,0,.025,-y,.025,gold)
   orb(q,0,y,0,.735,1.138,.742,i%2?red:power)
   for(let j=-3;j<=3;j++){
     const r=.754*Math.sqrt(1-(j*.234)**2)
     cyl(q,0,y+j*.136,0,r,.019,r,0x8f1c24)
   }
   for(const s of sides)cyl(q,0,y+s*.51,0,.358,.106,.358,gold)
   cyl(q,0,y-.79,0,.07,.53,.07,red)
   batch(q);lights.push(q)
 }
 return t=>lights.forEach((q,i)=>{q.rotation.z=.137*(Math.sin(2*t+i)-Math.sin(i));q.updateMatrix()})
}
function club(p,live){
 sign(p,0,2.4,.085,5.67,1.636,'R I S E','#141c23','#ffc843')
 const bags=[]
 for(let i=-1;i<=1;i++){
   const q=at(live,1.82*i,3.66,1.166)
   box(q,0,-.411,0,.049,.83,.049,gold)
   const c=i?red:ink
   cyl(q,0,-1.78,0,.845,1.94,.845,c)
   for(const s of sides){
     cyl(q,0,-1.78+s*.86,0,.86,.096,.86,paper)
     box(q,s*.183,-.668,0,.054,.48,.06,rubber).rotation.z=s*.79
   }
   cyl(q,0,-1.35,0,.859,.225,.859,gold)
   batch(q);bags.push(q)
 }
 return t=>bags.forEach((q,i)=>{
   q.rotation.z=.262*Math.sin(3.31*t+i)*Math.min(t,1)
   q.rotation.x=.108*Math.sin(2.88*t);q.updateMatrix()
 })
}
function gallery(p,live){
 const gem=at(live,0,2,1.16)
 box(gem,0,0,0,1.82,2.42,1.75,0xee8044,new T.OctahedronGeometry(.5))
 for(let k=0;k<3;k++){
   const loop=ring(gem,0,0,0,2.59+.24*k,k===1?0x79c6cb:gold)
   loop.rotation.set(.51*k,k*.8,.377)
 }
 batch(gem)
 return t=>{
   gem.rotation.set(.22*Math.sin(t),t*.77,.32*Math.cos(t*.61));gem.updateMatrix()
 }
}
function fountain(p,live){
 for(const s of sides)for(let i=0;i<3;i++)plant(p,(1.74+i*.523)*s,.216,.378+.53*(i%2),2.48+.73*Math.cos(i*3))
 const v=at(p,0,0,1.19)
 cyl(v,0,.693,0,.353,1.363,.353,gold)
 for(const [r,h] of [[2.66,.436],[1.61,1.24],[.88,1.98]]){
   cyl(v,0,h,0,r,.182,r,0xf5dbb4)
   cyl(v,0,h+.1,0,r*.93,.04,r*.93,0x52b8c6)
 }
 const drops=new T.InstancedMesh(new T.SphereGeometry(.041,5,4),new T.MeshPhongMaterial({color:0x8fdedc,shininess:52}),72)
 const m=new T.Matrix4();drops.frustumCulled=false;live.add(drops)
 return (t,_,on)=>{
   drops.visible=on
   if(!on)return
   for(let j=0;j<72;j++){
     const a=j*pi/4,u=(t*1.41+Math.floor(j/8)/9)%1
     m.makeTranslation(.644*u*Math.sin(a),2.092+3.89*u*(1-u)-.729*u,1.19+.644*u*Math.cos(a))
     drops.setMatrixAt(j,m)
   }
   drops.instanceMatrix.needsUpdate=true
 }
}
function pin(p,x,z){
 cyl(p,x,.63,z,.189,.98,.189,paper)
 orb(p,x,.398,z,.38,.673,.38,paper)
 orb(p,x,1.12,z,.267,.264,.267,paper)
 for(const y of [.84,.93])cyl(p,x,y,z,.207,.05,.207,red)
}
function bowling(p,live){
 sign(p,0,2.48,.12,5.8,.89,'S T R I K E','#47224a','#62f6ee')
 box(p,0,.079,1.26,5.82,.182,2.51,0xeea962)
 const pins=[]
 for(let j=0;j<4;j++)for(let k=0;k<=j;k++){
   const q=at(live,(k-j/2)*.644,.04,1.92-.48*j)
   pin(q,0,0);batch(q);pins.push(q)
 }
 const ball=orb(live,0,.456,0,.616,.616,.616,0x14abc9)
 return (t,_,on)=>{
   const age=t%3.85
   ball.visible=on&&age<1.35;ball.position.z=3.06-age*1.91;ball.updateMatrix()
   pins.forEach((q,i)=>{
     const hit=T.MathUtils.smoothstep(age,.414+i*.062,.69+i*.062)
     q.rotation.z=(i%2?1.49:-1.49)*hit*(1-T.MathUtils.smoothstep(age,3,3.69))
     q.updateMatrix()
   })
 }
}
// Granary Works. The shuttle crosses between the coloured warp threads
// and the winding drum as the loom runs.
function loom(p,live,spec,power){
 const wood=0x9a5836
 for(const s of sides){
   box(p,s*2.48,1.86,1.25,.19,3.24,.21,wood)
   box(p,s*2.48,.335,1.25,.55,.19,2.31,wood)
   for(const h of [.55,1.13,2.94,3.32])disc(p,s*2.48,h,1.37,.092,gold)
   for(let j=0;j<5;j++){
     const y=.71+.55*j
     cyl(p,s*2.86,y,.87,.35,.39,.35,colours[j+(s>0?1:0)])
     for(const k of sides)cyl(p,s*2.86,y+k*.2,.87,.411,.059,.411,wood)
   }
 }
 for(const y of [.82,1.1,3.32])box(p,0,y,1.25,4.91,.15,.176,wood)
 for(let i=0;i<45;i++){
   const x=(i-22)*.104
   box(p,x,2.19,1.25,.012,2.17,.012,paper)
   const rise=Math.abs((i+6)%12-6)
   for(let k=0;k<6;k++){
     box(p,x,3.157-.074*rise-.155*k,1.31,.105,.16,.049,colours[k])
   }
 }
 sign(p,0,3.49,1.39,4.22,.385,'G R A N A R Y   /   N 1 C','#104754','#ffde9d')
 const drum=at(live,0,.76,1.64),shuttle=at(live,0,1.33,1.49)
 cyl(drum,0,0,0,.736,5.24,.736,ink).rotation.z=pi/2
 for(let j=0;j<24;j++){
   const a=pi*j/12
   box(drum,0,.369*Math.cos(a),.369*Math.sin(a),4.62,.024,.103,colours[Math.floor(j/4)]).rotation.x=a
 }
 orb(shuttle,0,0,0,.9,.20,.224,gold)
 cyl(shuttle,0,0,.045,.178,.479,.178,power).rotation.z=pi/2
 batch(drum);batch(shuttle)
 return t=>{
   drum.rotation.x=-t*.33;drum.updateMatrix()
   shuttle.position.x=1.88*Math.sin(t*3.1);shuttle.updateMatrix()
 }
}

function communityRadio(p,live,spec,power){
 const levels=[]
 sign(p,0,3.21,1.051,3.29,.596,'E8  •  RADIO','#391f48','#ffe9a5')
 for(const s of sides){
   const q=at(p,s*2.34,0,1.157,-s*.138)
   box(q,0,1.84,0,1.404,3.21,1.392,ink)
   for(const y of [.99,2.27]){
     disc(q,0,y,.71,1.21,rubber);ring(q,0,y,.756,1.156,gold)
     disc(q,0,y,.76,.941,ink);orb(q,0,y,.796,.382,.382,.195,0x635470)
   }
   for(let j=-1;j<=1;j++)disc(q,.389*j,3.12,.71,.283,paper)
 }
 box(p,0,1.993,.82,3.48,1.658,.429,ink)
 for(let j=-7;j<=7;j++){
   const x=j*.212
   box(p,x,2,1.06,.168,1.37,.065,0x3a324d)
   levels.push(box(live,x,1.4,1.115,.168,1,.065,j%3===0?power:j%2?0x3efbaa:0xeb5184))
 }
 box(p,0,.59,1.684,3.365,.702,1.38,spec.colour)
 box(p,0,.962,1.69,3.408,.076,1.43,gold)
 for(const s of sides){
   cyl(p,s*1.04,1.034,1.685,1.13,.077,1.13,ink)
   cyl(p,s*1.04,1.083,1.685,.388,.052,.388,s<0?red:paper)
   for(let i=0;i<4;i++)box(p,s*(.05+i*.106),1.029,1.636,.06,.102,.724,rubber)
 }
 return (t,_,on)=>levels.forEach((bar,i)=>{
   const h=.067+(on?1.268*Math.abs(Math.sin(i*17+t*4.5)*Math.cos(i*.65+t*2.8)):0)
   bar.scale.y=h;bar.position.y=1.32+h/2;bar.updateMatrix()
 })
}
export function exhibit(root,moving,spec,power){
 const {depth,index,wall}=spec
 const p=at(root,0,0,-depth+.19),live=at(moving,0,0,-depth+.19)
 box(p,0,.12,1.27,6.2,.234,2.61,ink)
 box(p,0,.194,2.58,6.18,.056,.04,power)
 wall(0,depth-1.45,6.18,2.66,[3.61,3.62,3.68,3.52,3.67,3.64,2.18,1.42,3.68,3.45,3.61,3.62][index])
 return [clock,record,carriage,lanterns,club,gallery,fountain,bowling,loom,communityRadio,clock,record][index](p,live,spec,power)
}

// Short side displays leave a full sightline between the switch and
// shutter, while giving each room its own non-rectangular walking route.
function artPrint(p,x,w,label,n){
 const map=paint(320,448,(c,W,H)=>{
   const hue=['#f36c45','#0a5960','#e69733','#e9d59e','#b44354','#142442']
   c.fillStyle=hue[(n+5)%6];c.fillRect(0,0,W,H)
   c.fillStyle='#fff1c2';c.beginPath();c.arc(n%2?207:102,118,74,0,pi*2);c.fill()
   for(let j=0;j<4;j++){
     c.fillStyle=hue[(n+j)%6];c.beginPath();c.moveTo(0,370);c.lineTo(0,126+j*56)
     c.bezierCurveTo(151,87+j*41,139,304+j*32,320,141+j*51)
     c.lineTo(320,382);c.closePath();c.fill()
   }
   c.fillStyle='#162437'
   for(let j=0;j<19;j++){
     const h=30+Math.cos(4*j+n)*21
     c.fillRect(j*18,363-h,18,h+36)
     if(!(j%3))c.fillRect(j*18,348-h,3,25)
   }
   c.fillRect(0,357,320,104)
   c.fillStyle='#ffecc7';c.textAlign='center';c.font='45px D';c.fillText(label,W/2,411,284)
   c.strokeStyle='#fff8db';c.strokeRect(8,8,W-16,H-16)
 })
 box(p,x,2.124,.064,w+.118,2.51,.133,gold)
 const print=new T.Mesh(new T.PlaneGeometry(w,2.395),new T.MeshBasicMaterial({map}))
 print.position.set(x,2.124,.139);p.add(print)
}
function shelves(p,{index},s){
 for(let i=-2;i<=2;i++){
   const x=i*.75
   if(index===4){
     box(p,x,1.44,.108,.721,2.71,.417,i%2?0x204762:0x39678a)
     box(p,x-.272,1.32,.342,.051,.297,.079,gold)
     for(const h of [.28,2.36])for(let j=0;j<4;j++)box(p,x,h+j*.075,.328,.409,.029,.029,ink)
     continue
   }
   for(let j=0;j<3;j++){
     const y=.84+j*.796,c=colours[(i+2+j+(s>0?1:0))%6]
     box(p,x,y-.286,.202,.756,.072,.61,0xa07345)
     if(index===1){
       box(p,x,y+.06,.26,.688,.668,.04,c)
       disc(p,x,y+.06,.291,.552,ink);disc(p,x,y+.06,.325,.16,gold)
     }else if(index===0){
       disc(p,x,y,.184,.614,i%2?ink:paper)
       ring(p,x,y,.227,.591,gold)
       box(p,x,y+.037,.262,.035,.266,.026,red).rotation.z=j+i
     }else if(index===3){
       orb(p,x,y,.238,.44,.473,.44,c)
       cyl(p,x,y+.194,.238,.328,.073,.328,gold)
       cyl(p,x,y+.277,.238,.093,.102,.093,paper)
     }else{
       orb(p,x,y-.054,.214,.469,.469,.469,c)
       for(let k=-1;k<=1;k++)orb(p,x+.086*k,y+.008+.081*(k===0),.433,.039,.039,.039,ink)
     }
   }
 }
}
export function furnish(root,spec){
 const {index,half,depth,door,wall,colour,trim}=spec
 const labels=[['LONDON','GENEVA'],['WINDRUSH','ELECTRIC'],['CAMDEN VALE','THE CITY'],['GERRARD ST','WEST END'],
   ['YOUTH CLUB','FINALS'],['SUNRISE','DUSK'],['PALMS','ORCHIDS'],['SINGLES','DOUBLES'],
   ['THE LOOM','CANAL SIDE'],['HACKNEY','SOUNDCLASH'],['MAYFAIR','SUPPER CLUB'],['CARNABY','LATE SHOW']][index]
 for(const s of sides){
   // Posters, cabinets and lockers set into the wall bays.
   for(let j=0;j<2;j++){
     const d=depth*(1+j)/3
     const q=at(root,s*(half-.22),0,-d,-s*pi/2)
     if(index===2||index===5||index===6||index>=8){
       for(const k of sides)artPrint(q,k*1.031,1.68,labels[j],index+j+(s>0?3:0)+(k>0?1:0))
     }else shelves(q,spec,s)
     box(q,0,3.286,.268,3.84,.082,.434,ink)
     box(q,0,3.231,.352,3.66,.044,.133,pearl)
   }
   // Keep the display islands aligned with the navigation rectangles.
   const a=door*(index===5?.55:.54)
   const d=depth*(.42+s*[0,.11,.05,.09,-.08,.135,.086,0,.084,-.1,.05,.09][index])
   const p=at(root,a*s,0,-d)
   if(index===6){
     box(p,0,.296,0,1.54,.581,3.19,colour)
     box(p,0,.615,0,1.63,.133,3.27,paper)
     for(let i=-1;i<=1;i++)plant(p,0,.677,i,1.42+.49*Math.cos(i*4+s))
     wall(s*a,d,1.56,3.24,1.29)
   }else if(index===2||index===5){
     box(p,0,.246,0,1.368,.448,3.18,ink)
     for(let j=-1;j<=1;j++){
       box(p,0,.511,j*1.046,1.443,.163,1.008,index===5?0xb87841:0x3861a6)
       if(index===2)box(p,s*.646,1.016,j*1.046,.158,.87,1.014,0x315591)
     }
     wall(s*a,d,1.44,3.16,index===5?.62:1.45)
   }else if(index===4){
     box(p,0,.533,0,1.52,1,3.149,ink)
     for(let j=-3;j<=3;j++){
       const z=.43*j
       for(const h of [1.19,1.625]){
         cyl(p,0,h,z,.055,.81,.055,paper).rotation.z=pi/2
         for(const k of sides)cyl(p,k*.337,h,z,.338,.19,.338,rubber).rotation.z=pi/2
       }
     }
     box(p,0,1.424,0,.516,.123,3.24,gold)
     for(const k of sides)box(p,0,1.27,k*1.55,.12,.599,.12,ink)
     wall(a*s,d,1.52,3.17,1.74)
   }else{
     const length=index===7?4.5:2.93
     box(p,0,.57,0,1.47,1.13,length,colour)
     box(p,0,.099,0,1.56,.196,length+.09,ink)
     box(p,0,1.106,0,1.59,.122,length+.12,trim)
     for(let j=-3;j<=3;j++)box(p,.741*s,.63,j*length/8,.022,.697,.044,gold)
     if(index===8){
       for(const k of sides)for(let i=-2;i<=2;i++){
         const x=.355*k,z=i*.554
         cyl(p,x,1.454,z,.448,.492,.448,colours[i+2+(k>0?1:0)])
         for(const y of [1.21,1.692])cyl(p,x,y,z,.492,.049,.492,paper)
         cyl(p,x,1.47,z,.102,.616,.102,gold)
       }
     }else if(index===10){
       // Bottles and glasses along the bar.
       for(const k of sides)for(let i=-5;i<=5;i++){
         const x=.3*k,z=i*.25
         cyl(p,x,1.33,z,.13,.34,.13,[0x1f4a34,0x5c2a1c,0xb98a3e,0x24465c][(i+9)%4]);cyl(p,x,1.55,z,.05,.16,.05,gold)
       }
       box(p,0,1.24,0,.3,.14,2.7,paper)
     }else if(index===1||index===9||index===11){
       for(const k of sides)for(let i=-6;i<=6;i++){
         box(p,0,1.344,k*.69+i*.082,.919,.604,.081,colours[(i+6)%6]).rotation.x=i*.066
       }
     }else if(index===3){
       for(const j of [-1,0,1]){
         cyl(p,0,1.295,j*.84,.638,.255,.638,0xc79049)
         for(let i=-1;i<=1;i++)orb(p,.172*i,1.43,j*.84,.203,.15,.22,paper)
         cyl(p,.479,1.28,j*.84,.215,.24,.215,paper)
       }
     }else if(index===7){
       for(let k=-3;k<=3;k++)orb(p,0,1.448,k*.595,.58,.58,.58,colours[(k+3)%6])
     }else for(const k of [-1,0,1]){
       const q=at(p,0,0,k*.893,-s*pi/2)
       box(q,0,1.491,0,.56,.662,.337,ink)
       disc(q,0,1.56,.178,.45,gold)
       disc(q,0,1.56,.207,.336,paper)
       box(q,0,1.584,.242,.016,.189,.024,ink).rotation.z=k*.94
     }
     wall(a*s,d,1.55,length+.12,index===3?1.44:1.79)
   }
   if(index===5){
     for(const j of [-1,1]){
       const x=s*(half-2.53),z=depth/2+3*j
       const q=at(root,x,0,-z)
       box(q,0,.617,0,1.74,1.22,1.74,paper)
       box(q,0,2,0,1.67,1.92,1.63,j*s>0?gold:0x246574,new T.IcosahedronGeometry(.5,0)).rotation.y=.753
       wall(x,z,1.74,1.74,2.94)
     }
   }
 }
}
