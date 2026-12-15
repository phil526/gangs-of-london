// Local axes match the street avatar. Positive X is the rider's right.
// Draw both the hardware and the IK targets from the same contact points.
import * as T from 'three'
import {box,round,orb,cyl,group,shadow,paint} from './world.js'
import {stitchMeshes as batch} from './textiles.js'
const {PI,sin,cos}=Math,sides=[-1,1]
const lime=0xb8ff32,amber=0xff9529,black=0x111521,graphite=0x2a303a,alloy=0x97a7b7,white=0xf2faff
const up=new T.Vector3(0,1,0),line=new T.Vector3()
const spot=(parent,name,x=0,y=0,z=0)=>{
 const p=group();p.name=name;p.position.set(x,y,z);parent.add(p);return p
}
const child=(parent,geometry,colour,x,y,z)=>box(parent,x,y,z,1,1,1,colour,geometry)
function bar(p,c,w,x,y,z,X,Y,Z){
 line.set(X-x,Y-y,Z-z)
 const m=cyl(p,(x+X)/2,(y+Y)/2,(z+Z)/2,w,line.length(),w,c)
 m.quaternion.setFromUnitVectors(up,line.normalize())
 return m
}
function hoop(p,r,width,c,span=2*PI,x=0){
 const m=child(p,new T.TorusGeometry(r,width,7,Math.ceil(span*6),span),c,x,0,0)
 m.rotation.y=-PI/2
 return m
}
function axle(p,c,w,r,x=0){
 cyl(p,x,0,0,r,w,r,c).rotation.z=PI/2
}
function curve(p,c,w,...points){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 return child(p,new T.TubeGeometry(path,points.length*3,w,6,false),c,0,0,0)
}
// Merge just the rigid parts in each local frame, leaving moving groups alone.
function coat(p){
 batch(p)
 for(const m of p.children)if(m.isMesh&&m.material.vertexColors){
   m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.21})
 }
}

const bike={front:-.566,rear:.535,r:.345,grip:.279,barZ:-.415,barY:1.126}
const scooter={front:-.478,rear:.465,r:.133,grip:.244,barZ:-.327,barY:1.215}
export function gripPoint(v,side,isBike,steer){
 const {grip,barY,barZ,front}=isBike?bike:scooter
 const a=-steer*.41,x=side*grip,z=barZ-front
 return v.set(x*cos(a)+z*sin(a),barY,front+z*cos(a)-x*sin(a))
}
export function pedalPoint(v,side,phase){
 return v.set(.142*side,.30+side*.156*cos(phase),.025-side*.156*sin(phase))
}

function wheel(parent,dim,z,name){
 const bike=dim.r>.2,r=dim.r
 const w=spot(parent,name,0,r,z)
 hoop(w,r-(bike?.035:.032),bike?.035:.032,black)
 hoop(w,r-(bike?.071:.057),.017,graphite)
 axle(w,graphite,.123,bike?.147:.144)
 axle(w,alloy,.138,.048)
 for(const s of sides){
   hoop(w,r-(bike?.053:.042),.004,white,2*PI,.029*s)
   axle(w,alloy,.009,.109,s*.058)
   axle(w,black,.011,.058,s*.064)
 }
 if(bike){
   for(let j=0;j<24;j++){
     const a=j*PI/12,b=a+(j%2?-.52:.52)
     bar(w,alloy,.004,j%2?-.046:.046,.055*sin(b),.055*cos(b),0,.272*sin(a),.272*cos(a))
   }
   for(const s of sides)box(w,0,0,s*.229,.019,.024,.079,amber)
 }else for(const s of sides){
   axle(w,black,.01,.082,.069*s)
   box(w,.075*s,.015,0,.007,.018,.06,amber).rotation.x=.44
   box(w,.075*s,-.015,0,.007,.018,.048,white).rotation.x=.44
 }
 coat(w)
}
function rack(p){
 // Tapered parcel basket with overwrapped rim and slotted sidewalls.
 round(p,0,.848,-.685,.368,.035,.298,black,.012)
 for(const s of sides){
   for(let j=-3;j<=3;j++){
     const z=-.685+j*.047
     bar(p,graphite,.015,.17*s,.848,z,.197*s,1.038,z+j*.004)
     bar(p,graphite,.014,j*.053,.848,-.685+s*.138,j*.062,1.038,-.685+s*.158)
   }
   bar(p,black,.026,s*.197,1.037,-.843,s*.197,1.037,-.527)
   bar(p,black,.026,.197,1.037,-.685+s*.158,-.197,1.037,-.685+s*.158)
   bar(p,alloy,.018,.116*s,.835,-.772,.049*s,.664,-.534)
 }
 round(p,0,.977,-.853,.212,.089,.024,lime,.011)
 for(let i=-1;i<=1;i++)box(p,i*.038,.978,-.867,.021,.046,.006,black).rotation.z=-.31
}
function bikeFrame(p){
 // Broad step-through frame, removable battery and enclosed drive.
 bar(p,lime,.115,0,.34,.035,0,.925,-.497)
 bar(p,white,.094,0,.548,-.032,0,.422,.094)
 bar(p,black,.093,0,.315,.05,0,.822,.179)
 bar(p,lime,.097,0,.317,.047,0,.712,.15)
 bar(p,alloy,.047,0,.709,.148,0,.899,.19)
 round(p,0,.878,.213,.22,.084,.196,black,.033)
 round(p,0,.877,.093,.104,.06,.161,graphite,.025)
 round(p,0,.601,-.263,.137,.438,.13,graphite,.028).rotation.x=-.721
 for(const s of sides){
   bar(p,lime,.051,.092*s,.345,.534,.046*s,.314,.04)
   bar(p,lime,.032,.084*s,.345,.535,.025*s,.684,.151)
   bar(p,black,.032,.084*s,.346,.533,.073*s,.727,.624)
   bar(p,black,.019,.063*s,.702,.206,.072*s,.729,.597)
   bar(p,white,.012,.071*s,.431,-.154,.071*s,.619,-.314)
   for(let n=0;n<3;n++)box(p,.071*s,.711-.022*n,-.366+.022*n,.009,.016,.063,lime).rotation.x=-.497
 }
 round(p,0,.722,.526,.216,.039,.425,lime,.017)
 for(const s of sides)round(p,s*.093,.738,.52,.012,.025,.407,black,.006)
 round(p,0,.528,.552,.168,.314,.307,lime,.078)
 for(const s of sides){
   round(p,s*.084,.531,.529,.015,.174,.161,graphite,.007)
   for(let i=-1;i<=1;i++)box(p,.094*s,.534,.53+i*.033,.006,.097,.021,lime).rotation.x=.32
 }
 const guard=spot(p,'rear-guard',0,.345,.535)
 const arc=hoop(guard,.371,.031,graphite,PI*.91)
 arc.rotation.x=.031
 round(p,.088,.335,.28,.043,.107,.55,black,.02)
 const hub=spot(p,'crank',0,.3,.025)
 axle(hub,black,.182,.182);axle(hub,alloy,.21,.053)
 round(p,0,.696,.736,.15,.073,.036,black,.013)
}
function board(p){
 // Standing deck, underside rails and a folding clamp above the front fork.
 round(p,0,.104,.017,.202,.096,.715,graphite,.026)
 round(p,0,.156,.019,.187,.013,.694,black,.006)
 for(let j=-11;j<=11;j++)box(p,0,.164,.02+j*.029,.148,.003,.008,graphite).rotation.y=.08
 for(const s of sides){
   round(p,s*.101,.109,.022,.009,.056,.662,amber,.004)
   box(p,s*.106,.11,.166,.005,.013,.17,black)
   bar(p,black,.041,.088*s,.122,.317,.084*s,.133,.466)
   for(let k=0;k<3;k++)box(p,s*.107,.108,-.216+k*.036,.007,.04,.021,white).rotation.x=.22
 }
 const guard=spot(p,'rear-guard',0,.133,.465)
 hoop(guard,.151,.026,graphite,PI)
 bar(p,amber,.083,0,.102,-.28,0,.36,-.438)
 round(p,0,.238,.589,.079,.049,.036,black,.014)
}
function handlebars(p,isBike,dim){
 const {front,grip,barY,barZ,r}=dim,z=barZ-front
 const colour=isBike?lime:amber,low=isBike?.627:.325
 for(const s of sides)bar(p,graphite,.046,s*.08,r,0,s*.035,low,.016)
 bar(p,colour,isBike?.083:.061,0,low-.033,.012,0,barY,z-.052)
 if(isBike)bar(p,black,.048,0,.94,.067,0,barY,z-.052)
 else{
   for(const y of [.291,.41,.791,.81,1.08])cyl(p,0,y,(y-.29)*.1,.071,.022,.071,black)
   round(p,0,.412,.069,.084,.14,.069,graphite,.018)
   box(p,0,.421,.105,.046,.089,.012,amber)
 }
 for(const s of sides){
   bar(p,black,.032,0,barY-.022,z-.05,grip*s,barY,z)
   bar(p,graphite,.043,(grip-.068)*s,barY,z,(grip+.068)*s,barY,z)
   bar(p,alloy,.022,(grip-.083)*s,barY,z,(grip-.066)*s,barY,z-.057)
   bar(p,alloy,.014,(grip-.066)*s,barY,z-.057,(grip+.039)*s,barY-.019,z-.045)
   for(let i=0;i<6;i++)bar(p,black,.045,(grip+.039-i*.017)*s,barY,z,(grip+.045-i*.017)*s,barY,z)
   curve(p,black,.0065,[(grip-.088)*s,barY,z-.04],[.122*s,barY-.093,z-.135],[.039*s,barY-.211,z-.157],[.02*s,low,.011])
 }
 orb(p,-.138,barY+.02,z-.014,.056,.044,.056,alloy)
 round(p,0,barY+.009,z-.03,.123,.05,.103,black,.017).rotation.x=.31
 round(p,0,barY+.034,z-.018,.095,.009,.072,0x1a4150,.003).rotation.x=.31
 for(let i=-1;i<=1;i++)box(p,i*.019,barY+.043,z-.034,.012,.006,.024,lime).rotation.x=.31
 const y=isBike?.794:1.094
 round(p,0,y,-.013,.114,.076,.073,black,.026)
 round(p,0,y,-.051,.084,.049,.011,new T.MeshBasicMaterial({color:new T.Color(1.4,1.82,2.1)}),.005)
}
function cycle(isBike){
 const dim=isBike?bike:scooter
 const root=group(),frame=spot(root,'frame'),body=spot(frame,'body')
 if(isBike)bikeFrame(body)
 else board(body)
 coat(body)
 const stand=isBike?spot(frame,'stand',-.06,.32,.251):spot(frame,'stand',-.081,.118,.212)
 if(isBike){
   bar(stand,alloy,.021,0,0,0,-.155,-.305,.059)
   bar(stand,black,.039,-.127,-.261,.049,-.155,-.305,.059)
 }else bar(stand,alloy,.023,0,0,0,-.085,-.111,.028)
 coat(stand)
 const lens=round(frame,0,isBike?.702:.249,isBike?.758:.61,isBike?.119:.066,.034,.02,
   new T.MeshBasicMaterial({color:new T.Color(1.63,.046,.023)}),.009)
 lens.name='lens'
 const post=spot(frame,'post',0,0,dim.front)
 handlebars(post,isBike,dim)
 coat(post)
 if(isBike){
   const basket=spot(frame,'basket');rack(basket);coat(basket)
   for(const s of sides){
     const pedal=spot(frame,'pedal'+s)
     round(pedal,0,0,0,.103,.022,.092,black,.009)
     for(const d of sides)box(pedal,0,0,d*.046,.074,.012,.006,amber)
     coat(pedal)
     const crank=spot(frame,'lever'+s,s*.103,.30,.025)
     box(crank,0,s*.078,0,.021,.178,.025,alloy)
     bar(crank,black,.023,0,s*.156,0,s*.05,s*.156,0)
     coat(crank)
   }
 }
 wheel(frame,dim,dim.rear,'rear')
 wheel(post,dim,0,'front')
 shadow(root,0,0,.94,2.7)
 for(const z of [dim.front,dim.rear])shadow(root,0,z,.23,.63)
 return root
}
// A single draw for a distant cycle, including the seated/standing silhouette.
// Keep riders distinct by the pale shirt or the magenta ridge above the head.
function distant(isBike,rider){
 const p=group(),dim=isBike?bike:scooter,colour=isBike?lime:amber
 for(const z of [dim.front,dim.rear]){
   const wheel=spot(p,'wheel',0,dim.r,z)
   child(wheel,new T.TorusGeometry(dim.r-.043,.043,4,14),black,0,0,0).rotation.y=PI/2
   axle(wheel,graphite,.099,isBike?.17:.168)
 }
 bar(p,colour,.08,0,dim.r,dim.front,0,dim.barY,dim.barZ)
 box(p,0,dim.barY,dim.barZ,.605,.042,.039,black)
 if(isBike){
   bar(p,lime,.107,0,.313,.027,0,.878,-.486)
   bar(p,lime,.075,0,.345,.534,0,.315,.024)
   bar(p,black,.088,0,.312,.024,0,.856,.18)
   box(p,0,.858,.17,.184,.08,.263,black)
   box(p,0,.581,.519,.177,.32,.316,lime)
   box(p,0,.913,-.68,.36,.166,.272,graphite)
 }else box(p,0,.135,.01,.206,.111,.877,amber)
 if(rider){
   const y=isBike?.977:1.089,c=isBike?0x155246:graphite
   const head=0xe3a88a
   box(p,0,y+.269,isBike?.087:0,.409,.558,.239,c).rotation.x=isBike?-.33:-.11
   orb(p,0,y+.647,isBike?-.033:-.067,.213,.296,.213,head)
   box(p,0,y+.75,-.05,.216,.119,.23,black)
   if(!isBike)box(p,0,y+.879,-.062,.061,.189,.198,0xff387c)
   for(const s of sides){
     const x=s*.15,Y=isBike?.512+s*.106:.615,Z=isBike?-.19:-.061
     bar(p,isBike?0xc9e4f7:head,.142,x,y+.483,.001,s*dim.grip,dim.barY,dim.barZ)
     bar(p,black,.164,s*.09,y,isBike?.15:0,x,Y,Z)
     bar(p,black,.125,x,Y,Z,s*.1,isBike?.384+s*.156:.228,isBike?.04:s*.135)
   }
 }
 batch(p);return p
}
export function cycleModels(){
 const models=new Map()
 return (isBike,coarse,rider)=>{
   const key=coarse?2*(+isBike)+(+rider):4+(+isBike)
   if(!models.has(key))models.set(key,coarse?distant(isBike,rider):cycle(isBike))
   const root=models.get(key).clone()
   const get=name=>root.getObjectByName(name)
   const frame=get('frame'),post=get('post'),front=get('front'),rear=get('rear'),lens=get('lens'),stand=get('stand')
   const pedals=isBike&&!coarse?sides.map(s=>[s,get('pedal'+s),get('lever'+s)]):[]
   return {root,update(v,mounted=false){
     root.position.set(v.x,v.y,v.z);root.rotation.y=-v.yaw
     if(coarse){root.rotation.z=-v.lean;return}
     frame.rotation.z=-v.lean
     post.rotation.y=-v.steer*.41
     front.rotation.x=rear.rotation.x=-v.spin
     lens.scale.setScalar(v.brake?1.42:1)
     stand.rotation.x=mounted||v.speed?-.43*PI:0
     for(const [side,pedal,crank] of pedals){
       pedalPoint(pedal.position,side,v.phase)
       crank.rotation.x=-v.phase
     }
   }}
 }
}

// A small metallic handset with a double camera in the top corner and a
// lit screen. The crowd and grab animation each use the same local axes.
export function handset(){
 const p=group()
 round(p,0,0,0,.088,.169,.013,0xa9bfce,.006)
 round(p,0,0,.006,.085,.165,.004,black,.002)
 for(const y of [.046,.064])orb(p,-.027,y,-.007,.016,.016,.007,black)
 batch(p)
 const map=paint(96,184,g=>{
   const grad=g.createLinearGradient(0,0,92,180)
   grad.addColorStop(0,'#9ffcff');grad.addColorStop(1,'#9272fd')
   g.fillStyle=grad;g.fillRect(0,0,96,184)
   g.fillStyle='#1b2947';g.fillRect(35,5,26,5)
   g.fillStyle='white';g.font='bold 23px sans-serif';g.textAlign='center'
   g.fillText('22:16',48,55)
   for(let j=0;j<2;j++)g.fillRect(7,92+j*27,82,21)
   g.fillRect(26,176,44,3)
 })
 const screen=new T.Mesh(new T.PlaneGeometry(.077,.153),new T.MeshBasicMaterial({map}))
 screen.position.z=.009;p.add(screen)
 return p
}
