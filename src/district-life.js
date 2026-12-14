// Landmarks use the existing street furniture, galleries and overhead spans.
// Fixed details join the district bake. Moving parts use shared instances.
import * as T from 'three'
import {box,group,paint,pi,batch} from './world.js'
import {fixture} from './streetlights.js'
import {festivalDragon} from './festival-dragon.js'

const sides=[-1,1],gold=0xe4ad51,bronze=0x976331,teal=0x0b443e,steel=0x849197,black=0x141b26
const metal=new T.CylinderGeometry(.5,.5,1,8),jewel=new T.OctahedronGeometry(.5)
const bulb=new T.MeshBasicMaterial({color:0xffe4a6})
const white=new T.MeshBasicMaterial({color:0xfff9df})
function at(p,x,y,z,yaw=0){
 const q=group()
 q.position.set(x,y,z);q.rotation.y=yaw;p.add(q)
 return q
}
function panel(p,x,y,z,w,h,map,angle=0){
 const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 sign.position.set(x,y,z);sign.rotation.y=angle;p.add(sign)
}
function pool(stage,geo,mat,count){
 const o=new T.InstancedMesh(geo,mat,count)
 o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 stage.add(o)
 return o
}
function plate(points,depth){
 return new T.ExtrudeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))),{depth,bevelEnabled:false})
}
function banner(w,h,text,bg,fg){
 return paint(w,h,c=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle=fg;c.font='bold '+h*.74+'px D';c.fillText(text,w/2,h*.52,w*.893)
   c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
 })
}

// Folded sunburst panels surround a relief crown. Each face is visible
// coming back down the escalators as well as from the two outer halls.
function arcade(stage,root){
 const fan=plate([[-.029,.67],[.029,.67],[.159,1.39],[0,1.56],[-.159,1.39]],.061)
 const coronet=plate([[-.64,-.21],[-.86,.504],[-.42,.158],[0,.757],[.42,.158],[.86,.504],[.64,-.21]],.097)
 const hub=new T.CylinderGeometry(.99,.99,.29,36)
 const halo=new T.TorusGeometry(.978,.055,6,36)
 const arrows=['↑   TERMINUS','↑   THE FOOD HALL']
 const tags=['N O R T H','S O U T H']
 const drops=pool(stage,jewel,new T.MeshPhongMaterial({color:0xffda7e,emissive:0x96482a,shininess:70}),14)
 const dummy=new T.Object3D()
 const links=[]
 for(const s of sides){
   const z=s*15.27,p=at(root,0,5.673,z)
   fixture(stage,0,5.136,z,5.1,'#f8bc68',.9)
   box(p,0,.12,0,9.64,.142,.199,bronze)
   for(const k of sides){
     box(p,k*4.73,2.202,0,.062,4.402,.062,gold,metal)
     box(p,k*1.74,2.897,0,.078,5.762,.078,gold,metal)
     for(let i=0;i<3;i++){
       const y=.256-i*.169,length=3.76-i*.46
       box(p,k*2.332,y,0,length,.147,.227,teal)
       box(p,k*2.332,y,.001,length,.042,.252,bulb)
       box(p,k*(2.337+length/2),y,0,.147,.161,.265,gold)
     }
     for(let i=0;i<3;i++){
       const x=k*(2.066+i*.697),d=.401-.092*i
       box(p,x,-.174-d*.5,0,.022,d,.022,gold)
       links.push([x,5.499-d,z])
     }
   }
   for(let j=-5;j<=5;j++){
     const a=j*pi/11
     box(p,0,0,-.03,.954,1.52,.98,j%2?bronze:gold,fan).rotation.z=a
     box(p,0,0,-.041,.79,1.41,1.37,j%2?0x137870:teal,fan).rotation.z=a
     box(p,-1.884*Math.sin(a),1.884*Math.cos(a),0,.093,.308,.159,bulb,jewel).rotation.z=a
   }
   box(p,0,0,0,1,1,1,teal,hub).rotation.x=pi/2
   for(const k of sides){
     const q=at(p,0,0,k*.156,k===1?0:pi)
     box(q,0,0,0,1,1,1,gold,halo)
     box(q,0,-.008,0,1,1,1,gold,coronet)
     box(q,0,-.043,.024,.853,.86,.923,bulb,coronet)
     box(q,0,-.094,.087,.693,.645,.626,0x942c41,coronet)
     box(q,0,.02,.164,.242,.397,.102,0x36d5b1,jewel)
     for(const y of [-.29,-.49])box(q,0,y,.042,1.219,.079,.145,gold)
     for(let i=-2;i<=2;i++)box(q,i*.238,-.389,.068,.121,.139,.105,white,jewel)
     for(let i=-3;i<=3;i++)box(q,.908*Math.sin(i*.32),-.908*Math.cos(i*.32),.038,.071,.077,.087,bulb,jewel)
   }
   links.push([0,4.68,z])
   // Polished directory frames on the fluted side pillars.
   for(const k of sides){
     const q=at(root,k*7.5,2.21,-s*8+s*.677,s<0?pi:0)
     box(q,0,0,0,.955,1.563,.085,bronze)
     box(q,0,0,.047,.911,1.539,.062,gold)
     box(q,0,0,.082,.825,1.452,.042,teal)
     const map=paint(224,378,(c,w,h)=>{
       c.fillStyle='#123832';c.fillRect(0,0,w,h)
       c.strokeStyle='#dfa65a';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18)
       c.fillStyle='#ffe6a6';c.textAlign='center'
       c.font='103px serif';c.fillText('♛',112,112)
       c.font='bold 29px serif';c.fillText(tags[s>0?0:1],112,171,176)
       c.fillRect(39,194,146,2)
       c.font='bold 46px D';c.fillText(arrows[s>0?0:1],112,268,175)
       c.font='bold 23px D';c.fillText('C R O W N   •   L O N D O N',112,331,162)
     })
     panel(q,0,0,.106,.813,1.424,map)
     for(const m of sides)box(q,0,m*.788,0,1.02,.044,.211,gold)
   }
 }
 return t=>{
   links.forEach(([x,y,z],i)=>{
     dummy.position.set(x,y-.182,z)
     dummy.rotation.set(0,t*.92+i,.073*Math.sin(t*1.27+i))
     dummy.scale.set(.185,.428,.196);dummy.updateMatrix()
     drops.setMatrixAt(i,dummy.matrix)
   })
   drops.instanceMatrix.needsUpdate=true
 }
}

// A channel-letter market sign picked out in lines of warm bulbs.
function electric(stage,root){
 const p=at(root,0,4.893,35)
 const neon=new T.MeshBasicMaterial({color:0xff482e})
 const amber=new T.MeshBasicMaterial({color:0xffbb28})
 const print=paint(1120,188,(c,w,h)=>{
   c.fillStyle='#431123';c.fillRect(0,0,w,h)
   c.textAlign='center';c.font='180px D';c.letterSpacing='21px'
   c.strokeStyle='#ff301b';c.lineWidth=17;c.shadowColor='#ed1000';c.shadowBlur=17
   c.strokeText('ELECTRIC',w/2+8,156,w-40)
   c.fillStyle='#ffedbb';c.fillText('ELECTRIC',w/2+8,156,w-40)
   c.shadowBlur=0;c.strokeStyle='#fff28b';c.lineWidth=2
   c.strokeText('ELECTRIC',w/2+8,156,w-40)
 })
 const foot=banner(640,89,'A   V   E   N   U   E','#242331','#ffba4f')
 box(p,0,.64,0,13.24,.107,.151,black)
 box(p,0,-.66,0,13.24,.126,.168,black)
 box(p,0,0,0,7.622,1.394,.287,0x8b1428)
 box(p,0,-.88,0,3.394,.511,.266,black)
 for(const s of sides){
   const q=at(p,0,0,0,s>0?0:pi)
   panel(q,0,0,.149,7.431,1.214,print)
   panel(q,0,-.884,.142,3.309,.434,foot)
   for(let i=-20;i<=20;i++)for(const y of [-.661,.661]){
     box(q,.183*i,y,.16,.069,.068,.057,bulb,jewel)
   }
   for(let i=0;i<7;i++){
     const x=3.8+i*.42
     box(p,s*x,0,0,.046,1.36,.064,black)
     box(p,s*(x+.211),0,0,.049,1.339,.057,black).rotation.z=(i%2?.318:-.318)*s
   }
   for(let i=-1;i<=1;i++){
     box(p,s*4.712,i*.224,0,1.9-.42*Math.abs(i),.168,.278,0x78172b)
     box(p,s*4.712,i*.224,.001,1.88-.42*Math.abs(i),.062,.29,i?neon:amber)
   }
   for(let k=0;k<4;k++){
     box(p,s*4.692,0,0,1.39,.136,.322,0xb91822).rotation.z=k*pi/4
     box(p,s*4.692,0,0,1.32,.074,.337,amber).rotation.z=k*pi/4
   }
   box(p,s*4.692,0,0,.462,.454,.574,bulb,jewel)
   fixture(stage,4.678*s,4.892,35+.306,4.6,'#ff7135',1.1)
 }
 fixture(stage,0,4.271,35,5.75,'#f84424',0)
}

// Perched pigeons stay clear of the road. A soft turn and occasional peck
// pivot around the neck, keeping the feet planted on the shelter roof.
function pigeons(stage){
 const bird=group(),feather=new T.IcosahedronGeometry(.5),neck=new T.IcosahedronGeometry(.5,1)
 box(bird,0,.134,-.019,.161,.173,.29,0x8e9aa8,neck).rotation.x=-.45
 box(bird,0,.211,.074,.132,.154,.136,0x226265,neck)
 box(bird,0,.279,.094,.113,.111,.132,0x4e6176,neck)
 box(bird,0,.269,.168,.036,.03,.076,0xeabb7a,feather)
 box(bird,0,.106,-.196,.137,.042,.197,0x2b3747,feather).rotation.x=-.19
 for(const k of sides){
   box(bird,k*.051,.288,.116,.019,.023,.021,0xff9924,feather)
   box(bird,k*.051,.144,-.063,.091,.123,.245,0x727f95,neck).rotation.x=-.49
   for(let j=0;j<2;j++)box(bird,k*.09,.144-.024*j,-.072-.034*j,.012,.09,.023,0x263246,feather).rotation.x=.42
   box(bird,k*.029,.043,.013,.012,.078,.013,0xbf6067)
   box(bird,k*.029,.008,.031,.024,.011,.051,0xc65953)
 }
 batch(bird)
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:4}),clock={value:0}
 mat.onBeforeCompile=shader=>{
   shader.uniforms.pigeonTime=clock
   shader.vertexShader='uniform float pigeonTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float phase=pigeonTime+float(gl_InstanceID)*4.073;
     float weight=smoothstep(.15,.269,position.y)*smoothstep(-.04,.066,position.z);
     float peek=.925*sin(phase*1.085+.63*sin(phase*3.))*weight;
     float peck=1.18*smoothstep(.66,1.,cos(phase*2.1))*weight;
     transformed.xz=mat2(cos(peek),-sin(peek),sin(peek),cos(peek))*
                    (transformed.xz-vec2(0.,.082))+vec2(0.,.082);
     transformed.yz=mat2(cos(peck),sin(peck),-sin(peck),cos(peck))*
                    (transformed.yz-vec2(.176,.065))+vec2(.176,.065);`)
 }
 const pigeons=pool(stage,bird.children[0].geometry,mat,8),perch=new T.Object3D()
 let n=0
 for(const s of sides)for(const [x,y,z,yaw] of [[7.56,2.737,44.03,1.19],[7.832,2.737,44.52,2.06],
   [7.621,3.044,7,-1.31],[8.704,2.621,-45.37,.784]]){
   perch.position.set(s*x,y,s*z);perch.rotation.y=yaw+(s>0?0:pi)
   perch.scale.setScalar(1.29+.086*(n%3));perch.updateMatrix()
   pigeons.setMatrixAt(n++,perch.matrix)
 }
 return clock
}
function music(stage,root){
 electric(stage,root)
 const birds=pigeons(stage)
 const grooves=paint(384,384,(c,w,h)=>{
   c.translate(w/2,h/2);c.fillStyle='#161321';c.fillRect(-192,-192,384,384)
   for(let j=1;j<51;j++){
     c.strokeStyle=j%5?'#404251':'#0c0a12';c.lineWidth=j%5?1.1:3
     c.beginPath();c.arc(0,0,190-j*2.39,0,2*pi);c.stroke()
   }
   for(let j=0;j<2;j++){
     c.rotate(pi)
     for(let k=0;k<11;k++){
       c.fillStyle='#92b9fa15';c.beginPath();c.moveTo(0,0);c.arc(0,0,190,.49-k*.029,.489+k*.029);c.fill()
     }
   }
   c.fillStyle='#ec333d';c.beginPath();c.arc(0,0,67,0,2*pi);c.fill()
   c.fillStyle='#fff0c2';c.textAlign='center';c.font='60px D';c.fillText('SW9',0,-7)
   c.font='21px D';c.fillText('R E C O R D S',0,36)
   c.fillStyle='#ffe885';c.beginPath();c.arc(0,0,6,0,2*pi);c.fill()
 })
 const vinyl=pool(stage,new T.CircleGeometry(.754,44),new T.MeshBasicMaterial({map:grooves}),8)
 const hoop=new T.TorusGeometry(.811,.053,5,36)
 const disc=new T.CylinderGeometry(.852,.852,.159,36)
 const arms=[]
 const label=banner(500,86,'V I N Y L   •   4 5 s   •   L P s','#14333c','#f2dc91')
 const bud=new T.IcosahedronGeometry(.5)
 for(const s of sides){
   const sideBay=group();root.add(sideBay)
   const bay=at(sideBay,-s*8.81,2.738,s*46.7)
   panel(bay,0,.079,1.981,1.437,.238,label)
   panel(bay,0,.079,-1.981,1.437,.238,label,pi)
   for(const k of sides)box(bay,0,.081,k*1.964,1.497,.279,.029,black)
   for(const [x,y,z] of [[-s*8.81,3.767,s*46.7],[s*6.585,4.137,s>0?9:-5]]){
     const p=at(sideBay,x,y,z)
     box(p,0,-.805,0,.135,.675,.153,gold)
     box(p,0,0,0,1,1,1,black,disc).rotation.x=pi/2
     for(const k of sides){
       box(p,0,0,.086*k,1,1,1,bulb,hoop)
       const side=at(p,0,0,0,k>0?0:pi)
       box(side,.53,.135,.125,.056,.814,.066,gold).rotation.z=-.328
       box(side,.368,-.284,.125,.126,.169,.092,0xd63624).rotation.z=-.537
       box(side,.649,.511,.147,.193,.054,.193,steel,metal).rotation.x=pi/2
       arms.push([x,y,z+k*.09,k])
     }
   }
   // Slung baskets on the lamp standards, away from the trees and stops.
   for(const z of [-35,-19,20,35]){
     const p=at(sideBay,7.293*s,3.003,z)
     box(p,-s*.319,.745,0,1,.053,.064,black)
     for(const k of sides)box(p,0,.388,k*.196,.027,.783,.029,black).rotation.x=-k*.448
     box(p,0,-.088,0,.778,.3,.778,0x96532b,metal)
     for(let j=0;j<13;j++){
       const a=j*2.4,x=.389*Math.sin(a),z=.367*Math.cos(a),h=.107+.138*Math.sin(a*4)
       box(p,x,h,z,.461,.391,.378,j%2?0x417534:0x62963d,bud)
       box(p,x*1.32,h+.093,z*1.32,.176,.151,.17,[0xee3049,0xf998af,0xffd452][j%3],bud)
     }
   }
   batch(sideBay,true)
 }
 const q=new T.Object3D()
 return t=>{
   birds.value=t
   arms.forEach(([x,y,z,k],i)=>{
     q.position.set(x,y,z)
     q.rotation.set(0,k<0?pi:0,-t*1.218+.21*i,'YXZ');q.updateMatrix()
     vinyl.setMatrixAt(i,q.matrix)
   })
   vinyl.instanceMatrix.needsUpdate=true
 }
}

// Four pre-painted dot-matrix states share a texture. Change UVs only when
// the platform train stops, departs or returns, with no per-frame repaint.
function station(stage,root){
 const navy=0x102c55,blue=0x008ec8,cream=0xffeed3
 const face=paint(1024,704,(c,w)=>{
   const states=['At platform','Departing','2 min','Approaching']
   for(let i=0;i<4;i++){
     c.save();c.translate(0,i*176)
     c.fillStyle='#110f0c';c.fillRect(0,0,w,176)
     c.font='bold 57px monospace';c.textBaseline='middle'
     c.shadowColor='#ff5f13';c.shadowBlur=7
     for(let j=0;j<2;j++){
       const y=47+j*82
       c.fillStyle=j?'#ffad2e':'#ffce42';c.textAlign='left'
       c.fillText(j?'Seven Sisters':'Walthamstow Central',22,y,610)
       c.textAlign='right';c.fillText(j?'4 min':states[i],w-22,y,324)
     }
     c.shadowBlur=0;c.fillStyle='#0908067a'
     for(let x=0;x<w;x+=5)c.fillRect(x,0,1,176)
     for(let y=0;y<176;y+=5)c.fillRect(0,y,w,1)
     c.restore()
   }
 })
 face.repeat.y=.25
 const screen=pool(stage,new T.PlaneGeometry(5.59,.968),new T.MeshBasicMaterial({map:face}),4)
 const platform=paint(208,216,(c,w,h)=>{
   c.fillStyle='#122541';c.fillRect(0,0,w,h)
   c.fillStyle='white';c.textAlign='center';c.font='bold 38px sans-serif'
   c.fillText('Platform',104,48,181);c.font='bold 164px sans-serif';c.fillText('1',104,193)
   c.fillStyle='#28d7ff';c.fillRect(0,201,w,15)
 })
 const shaft=new T.Object3D()
 const enamel=paint(768,80,(c,w,h)=>{
   c.fillStyle='#0c3452';c.fillRect(0,0,w,h)
   c.fillStyle='#44c5da';c.fillRect(0,4,w,5);c.fillRect(0,h-9,w,5)
   c.textAlign='center';c.fillStyle='#fff6d1';c.font='bold 44px sans-serif'
   c.fillText('C A M D E N   V A L E',384,55,543)
   for(const x of [45,96,672,723]){
     c.save();c.translate(x,40);c.rotate(pi/4)
     c.fillStyle='#edbf71';c.fillRect(-13,-13,26,26);c.fillStyle='#1086c6';c.fillRect(-7,-7,14,14)
     c.restore()
   }
 })
 let n=0
 for(const s of sides){
   const hall=group();root.add(hall)
   // Leave a clear view below the "All platforms" board at the entry end.
   const z=s*34.867,y=7.946,p=at(hall,0,y,z)
   box(p,0,0,0,7.051,1.172,.263,black)
   for(const k of sides){
     box(p,k*2.735,1.071,0,.072,1.192,.072,steel,metal)
     box(p,k*2.735,.712,0,.126,.244,.13,black,metal)
     box(p,k*3.526,0,0,.087,1.193,.297,steel)
     box(p,0,k*.583,0,7.16,.063,.289,steel)
     const q=at(p,0,0,0,k<0?pi:0)
     shaft.position.set(k*.546,y,z+.14*k)
     shaft.rotation.y=k<0?pi:0;shaft.updateMatrix()
     screen.setMatrixAt(n++,shaft.matrix)
     panel(q,-2.808,0,.141,.993,.981,platform)
     box(q,-2.288,0,.138,.034,1.07,.041,steel)
     for(let i=0;i<3;i++){
       box(q,-3.438,.29-i*.133,.134,.047,.057,.022,i===0?bulb:bronze)
       box(q,3.437,-.317+i*.133,.134,.047,.056,.022,steel)
     }
   }
   // Portal inlays and glazed ceramic ribbons follow all six stair vaults.
   for(const x of [-10,0,10]){
     const q=at(hall,x,4.5,25*s,s>0?0:pi)
     for(const k of sides){
       const cheek=at(q,k*3.214,1.287,.16)
       box(cheek,0,0,0,.21,2.563,.092,navy)
       for(let j=-4;j<=4;j++)box(cheek,0,j*.266,.051,.138,.138,.03,j%2?blue:cream).rotation.z=pi/4
     }
     for(const k of [17,19]){
       const arch=at(hall,x,3.89,k*s)
       for(let j=0;j<24;j++){
         const a=(j+.5)*pi/24
         box(arch,2.988*Math.cos(a),2.988*Math.sin(a),0,.056,.387,.169,j%6?blue:cream).rotation.z=a
       }
     }
     for(const k of sides){
       const q=at(hall,x+2.871*k,4.817,18*s,-k*pi/2)
       // The flat landing has a 3.1 m radius above its spring line.
       q.rotation.order='YXZ';q.rotation.x=.32
       box(q,0,0,0,1.853,.339,.071,navy)
       panel(q,0,0,.039,1.81,.28,enamel)
     }
   }
   for(const side of sides){
     // Yellow readers already top these ticket gates. Add the folded steel
     // skirts, card slots and touchless symbols on their lower fronts.
     for(const x of [1.31,3.94,6.57,9.2]){
       const q=at(hall,x*side,4.5,s*29.3)
       for(const k of sides){
         box(q,0,.513,k*.779,.349,.106,.037,black)
         box(q,0,.516,k*.799,.254,.019,.013,bulb)
         for(const d of sides)box(q,.223*d,.536,k*.773,.024,.327,.032,steel)
         box(q,0,.239,k*.777,.512,.055,.017,blue)
       }
     }
   }
   batch(hall,true)
 }
 screen.instanceMatrix.needsUpdate=true
 return time=>{
   const u=(time+6)%36
   face.offset.y=(u<14?3:u<19?2:u<31?1:0)*.25
 }
}

export function districtLife(stage,index){
 if(index>3)return
 const root=group()
 stage.add(root)
 const update=[arcade,music,station,festivalDragon][index](stage,root)
 batch(root,true)
 update(0)
 return update
}
