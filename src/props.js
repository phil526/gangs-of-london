// Original stylised game props. All coordinates are local to the foreground camera.
import * as T from 'three'
import {group,pi,box,cyl,round,orb,paint} from './world.js'
import {lacquer,flare} from './finish.js'
import {PISTOL,SHOTGUN,SNIPER,MELEE} from './kit.js'
import {factions} from './factions.js'

const ink=0x10141e,rubber=0x222b3b,steel=0x788798,cream=0xffefcb,gold=0xeeb44a,red=0xb12038
const sides=[-1,1]
const roll=(p,x,y,z,w,d,c)=>cyl(p,x,y,z,w,d,w,c).rotation.x=pi/2
function rightHand(p,colour,edge){
 round(p,.044,-.245,.083,.171,.176,.189,ink,.066)
 for(let j=0;j<4;j++){
   round(p,-.035,-.19-j*.035,.067,.104,.043,.128,rubber,.02).rotation.x=-.16
   round(p,-.046,-.193-j*.035,.108,.065,.034,.058,0x353e4c,.012)
 }
 round(p,.032,-.185,.154,.091,.079,.146,rubber,.031).rotation.z=-.44
 const arm=group();arm.position.set(.086,-.299,.156);arm.rotation.set(-.84,.41,.39)
 for(let i=0;i<8;i++)cyl(arm,0,-.054*i,0,.177+i*.017,.084,.184+i*.015,i<2?ink:colour)
 for(let j=0;j<2;j++)cyl(arm,0,-.071-j*.035,0,.222,.014,.217,edge)
 lacquer(arm,.22);p.add(arm)
}
function pistol(p,c,edge,trim){
 round(p,0,-.102,-.118,.135,.124,.514,c,.02)
 round(p,0,-.162,-.123,.123,.079,.493,ink,.02)
 round(p,0,-.237,.058,.123,.226,.12,trim,.023).rotation.x=-.24
 round(p,0,-.09,.141,.117,.086,.03,ink,.012)
 for(const s of sides){
   box(p,s*.062,-.068,-.114,.013,.009,.468,edge)
   for(let i=0;i<6;i++)box(p,s*.068,-.106,.094-i*.019,.01,.072,.009,trim).rotation.x=-.3
   round(p,s*.049,-.028,.073,.033,.041,.078,ink,.005)
   orb(p,s*.048,-.026,.114,.016,.014,.008,0x9bfedf)
 }
 round(p,0,-.046,-.15,.071,.011,.29,trim,.004)
 box(p,0,-.029,-.338,.019,.043,.028,edge)
 for(let j=0;j<4;j++)box(p,0,-.04,-.23+j*.05,.044,.005,.021,ink)
}
function shotgun(p,c,edge,trim){
 for(const s of sides){
   roll(p,s*.06,-.121,-.444,.119,.852,ink)
   for(let j=0;j<4;j++)roll(p,s*.06,-.121,-.846+j*.034,.127,.021,j===1?edge:trim)
   round(p,s*.101,-.154,-.382,.066,.128,.368,0x7e3b20,.026)
   for(let j=0;j<9;j++)box(p,s*.134,-.143,-.505+j*.033,.008,.076,.015,0xb76c36).rotation.x=.27
 }
 round(p,0,-.133,.016,.245,.175,.4,c,.032)
 round(p,0,-.177,.259,.18,.15,.245,0x743418,.039)
 for(let i=0;i<7;i++)round(p,0,-.118,.183+i*.022,.128,.023,.012,i%2?0x54200d:0xa45026,.004)
 round(p,0,-.046,-.194,.032,.024,1.022,trim,.006)
 box(p,0,-.019,-.772,.021,.047,.034,0xfdbd57)
 for(let i=0;i<12;i++)box(p,0,-.033,.11-i*.068,.016,.009,.028,edge)
 for(const s of sides){
   round(p,s*.079,-.055,.01,.063,.022,.314,trim,.009)
   box(p,s*.081,-.042,.015,.01,.003,.262,edge)
   cyl(p,s*.126,-.118,.089,.064,.013,.064,edge).rotation.z=pi/2
   for(let j=0;j<3;j++){
     roll(p,s*.121,-.139,-.107+j*.05,.042,.04,red)
     roll(p,s*.121,-.139,-.085+j*.05,.046,.01,gold)
   }
 }
}
function sniper(p,c,edge,trim){
 round(p,0,-.174,-.207,.17,.157,1.073,c,.035)
 round(p,0,-.186,.355,.146,.143,.262,trim,.027)
 roll(p,0,-.158,-.97,.079,.616,ink)
 for(let i=0;i<5;i++)roll(p,0,-.158,-1.26+i*.044,.112,.039,i===1?edge:trim)
 for(let s of sides){
   box(p,s*.082,-.146,-.207,.015,.017,.89,edge)
   for(let j=0;j<9;j++)box(p,s*.086,-.188,-.68+.046*j,.013,.042,.026,ink).rotation.x=.27
   for(let j=0;j<4;j++)cyl(p,s*.089,-.186,-.14+j*.11,.023,.012,.023,steel).rotation.z=pi/2
 }
 round(p,0,-.082,-.106,.107,.068,.459,ink,.014)
 roll(p,0,.015,-.105,.153,.46,rubber)
 for(const [z,w,d,col] of [[-.36,.231,.169,trim],[-.441,.231,.021,edge],[.127,.205,.154,ink],[.183,.224,.017,c],[.204,.221,.019,edge],[.215,.206,.022,ink]])roll(p,0,.015,z,w,d,col)
 for(let i=0;i<36;i++){
   const a=i*pi/18
   box(p,.105*Math.sin(a),.015+.105*Math.cos(a),.141,.011,.012,.045,trim).rotation.z=-a
 }
 for(let i=0;i<3;i++)cyl(p,0,.098+i*.024,-.105,.119,.023,.119,i===1?edge:ink)
 const lens=paint(256,256,c=>{
   const g=c.createLinearGradient(26,12,165,230)
   ;['#baf5ff','#1d7eaa','#141938','#321950','#c47659'].forEach((v,i)=>g.addColorStop(i*.25,v))
   c.fillStyle=g;c.fillRect(0,0,256,256)
   c.fillStyle='#dcfdff69';c.beginPath();c.ellipse(79,68,53,13,-.68,0,pi*2);c.fill()
   c.strokeStyle='#020912';c.lineWidth=3;c.beginPath();c.moveTo(0,128);c.lineTo(256,128);c.moveTo(128,0);c.lineTo(128,256);c.stroke()
 })
 const glass=new T.Mesh(new T.CircleGeometry(.089,48),new T.MeshBasicMaterial({map:lens}))
 glass.position.set(0,.015,.227);p.add(glass)
}
function boxingGlove(p,s){
 round(p,0,.102,0,.285,.338,.326,red,.122)
 round(p,-s*.116,.052,-.053,.117,.191,.155,0x95172b,.054).rotation.z=-s*.36
 round(p,0,-.115,.017,.232,.161,.274,0x821b2a,.054)
 for(const y of [-.173,-.061])round(p,0,y,.017,.239,.022,.281,cream,.01)
 round(p,0,-.114,.149,.161,.084,.023,cream,.008)
 round(p,0,-.114,.162,.129,.057,.01,ink,.004)
 for(let i=-1;i<=1;i++)box(p,i*.033,-.114,.169,.019,.03,.003,cream).rotation.z=-.24
 for(let j=0;j<10;j++)orb(p,.093*Math.sin(j*.18-.81),.126+.081*Math.cos(j*.18-.81),.158,.008,.008,.004,gold)
 cyl(p,0,-.279,.017,.197,.236,.208,0x194151)
}
function signature(p,team,c,edge){
 if(team===4){boxingGlove(p,1);return}
 cyl(p,0,-.166,0,.073,.403,.073,ink)
 for(let j=0;j<10;j++)cyl(p,0,-.31+.031*j,0,.079,.017,.079,j%4?rubber:edge)
 if(team===0){
   cyl(p,0,.25,0,.079,.554,.079,rubber)
   for(const [y,w,h,col] of [[.016,.114,.045,ink],[.058,.082,.034,c],[.104,.084,.01,edge],[.465,.08,.022,c],[.51,.085,.049,ink]])cyl(p,0,y,0,w,h,w,col)
   orb(p,0,.531,0,.084,.051,.084,ink)
   for(let i=0;i<12;i++)box(p,.039*Math.sin(i*pi/6),.082,.039*Math.cos(i*pi/6),.018,.015,.003,i%2?cream:c).rotation.y=i*pi/6
 }else if(team===1){
   const shape=new T.Shape()
   shape.moveTo(-.047,0);shape.lineTo(-.074,.282);shape.quadraticCurveTo(-.08,.406,.049,.52)
   shape.lineTo(.039,.29)
   for(let i=0;i<5;i++){shape.lineTo(.014,.266-i*.04);shape.lineTo(.044,.256-i*.04)}
   shape.lineTo(.045,0);shape.closePath()
   box(p,0,0,-.008,1,1,1,0x504375,new T.ExtrudeGeometry(shape,{depth:.016,bevelSize:.004,bevelThickness:.003,bevelSegments:2}))
   for(const s of sides){
     box(p,-.027,.188,.013*s,.013,.35,.003,0xb6ff18).rotation.z=.038
     for(let i=0;i<5;i++)box(p,-.001,.069+i*.046,.014*s,.018,.018,.003,0xceff43).rotation.z=.785
   }
   round(p,0,.003,0,.193,.039,.09,0x8fbf18,.015)
 }else if(team===2){
   round(p,0,.281,0,.145,.599,.074,0xd59751,.023)
   for(const s of sides){
     for(let j=0;j<6;j++)box(p,-.042+j*.017,.285,s*.037,.004,.562,.003,0xe1ad69)
     round(p,0,.116,s*.039,.117,.212,.007,c,.003)
     for(let j=0;j<3;j++)box(p,0,.096+j*.034,s*.044,.096,.015,.004,cream).rotation.z=.34
     box(p,0,.526,s*.039,.137,.036,.006,0x87203c)
   }
 }else if(team===3){
   for(let j=-6;j<=6;j++){
     const a=j*.128,q=group();q.rotation.z=a;p.add(q)
     round(q,0,.32,0,.064,.22,.014,j%2?0xaa1428:0xec4731,.006)
     box(q,0,.213,.011,.01,.447,.01,gold)
     box(q,0,.39,.016,.056,.012,.008,cream)
     orb(q,0,.317,.015,.032,.032,.007,gold)
     lacquer(q)
   }
   orb(p,0,.019,.01,.084,.084,.038,gold)
 }else{
   cyl(p,0,.192,0,.042,.41,.042,0x261837)
   for(let i=0;i<6;i++)cyl(p,0,.223+i*.032,0,.048,.007,.048,gold)
   box(p,-.082,.395,0,1,1,1,gold,new T.TorusGeometry(.082,.027,10,32,pi))
   orb(p,-.164,.395,0,.061,.061,.061,edge)
   for(let j=0;j<11;j++)orb(p,-.082+.08*Math.cos(j*pi/10),.395+.08*Math.sin(j*pi/10),.024,.014,.014,.011,0xeeeaff)
   box(p,0,.376,0,1,1,1,c,new T.OctahedronGeometry(.046))
 }
}

export function extraModel(team,slot,support){
 const [c,edge,trim]=factions[team].paint
 const root=group(),weapon=group(),hand=group(),charm=group()
 root.add(weapon);weapon.add(hand)
 if(slot===MELEE){
   signature(weapon,team,c,edge)
   if(team===4){
     boxingGlove(hand,-1);lacquer(hand)
     hand.position.set(-.63,0,0)
   }else rightHand(weapon,trim,edge)
 }else{
   ;[null,pistol,shotgun,sniper][slot](weapon,c,edge,trim)
   rightHand(weapon,trim,edge)
   if(slot!==PISTOL)hand.add(support)
 }
 lacquer(weapon,slot===MELEE?.59:.9)
 const flash=flare(weapon)
 flash.position.z=[0,-.382,-.883,-1.31,0][slot]
 flash.scale.setScalar([0,.34,.77,.72,0][slot])
 flash.visible=false
 return {root,weapon,hand,charm,flash,display(){}}
}
