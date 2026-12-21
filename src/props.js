// Original stylised game props. All coordinates are local to the foreground camera.
import {sidearm} from './sidearm.js'
import * as T from 'three'
import {group,pi,box,cyl,round,orb,paint} from './world.js'
import {lacquer,flare} from './finish.js'
import {PISTOL,SHOTGUN,SNIPER,MELEE,signatures} from './kit.js'
import {crest} from './wardrobe.js'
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
 lacquer(arm,.22);arm.userData.wardrobe=new T.Color(colour).toArray();p.add(arm)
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
function boxingGlove(p,s,team){
 const blue=team===6,[colour,edge,trim]=factions[team].paint
 round(p,0,.102,0,.285,.338,.326,blue?colour:red,.122)
 round(p,-s*.116,.052,-.053,.117,.191,.155,blue?trim:0x95172b,.054).rotation.z=-s*.36
 round(p,0,-.115,.017,.232,.161,.274,blue?trim:0x821b2a,.054)
 for(const y of [-.173,-.061])round(p,0,y,.017,.239,.022,.281,blue?edge:cream,.01)
 if(blue){
   crest(p,team,0,.096,.164,.136)
   for(let j=-1;j<=1;j+=2)round(p,0,-.115+.016*j,.156,.183,.013,.005,edge,.002)
   cyl(p,0,-.279,.017,.197,.236,.208,colour)
   return
 }
 round(p,0,-.114,.149,.161,.084,.023,cream,.008)
 round(p,0,-.114,.162,.129,.057,.01,ink,.004)
 for(let i=-1;i<=1;i++)box(p,i*.033,-.114,.169,.019,.03,.003,cream).rotation.z=-.24
 for(let j=0;j<10;j++)orb(p,.093*Math.sin(j*.18-.81),.126+.081*Math.cos(j*.18-.81),.158,.008,.008,.004,gold)
 cyl(p,0,-.279,.017,.197,.236,.208,0x194151)
}
function signature(p,team,c,edge){
 if(signatures[team].gloves){boxingGlove(p,1,team);return}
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
 }else if(team===8){
   // The folio has a stitched pocket, straps and a pair of zip pulls.
   for(const s of sides){
     round(p,s*.067,.054,0,.041,.146,.045,ink,.012)
     round(p,s*.067,.118,.056,.048,.064,.016,edge,.006)
   }
   round(p,0,.32,0,.349,.474,.117,ink,.043)
   round(p,0,.32,0,.357,.482,.034,c,.016)
   round(p,0,.327,.049,.32,.419,.047,c,.021)
   round(p,0,.388,.073,.315,.297,.028,0x14383b,.013)
   for(const s of sides){
     box(p,s*.126,.31,.09,.024,.394,.007,ink)
     round(p,s*.126,.261,.098,.036,.048,.019,steel,.005)
     round(p,s*.027,.213,.087,.018,.056,.008,edge,.004).rotation.z=s*.22
   }
   box(p,0,.231,.09,.238,.008,.008,steel)
   crest(p,team,0,.407,.092,.117)
 }else if(team===9){
   cyl(p,0,.142,0,.079,.339,.079,rubber)
   for(const h of [.016,.051,.241,.267])cyl(p,0,h,0,.086,.012,.086,c)
   orb(p,0,.386,0,.186,.197,.186,steel)
   for(let i=-5;i<=5;i++){
     const r=.094*Math.cos(i*.238),y=.386+.099*Math.sin(i*.238)
     box(p,0,y,0,1,1,1,i?ink:edge,new T.TorusGeometry(r,i?.002:.008,5,24)).rotation.x=pi/2
   }
   for(let i=0;i<10;i++)box(p,0,.386,0,1,1,1,0xbcc3cd,new T.TorusGeometry(.094,.0019,4,24)).rotation.y=i*pi/10
   for(const s of sides)box(p,s*.067,.124,0,.043,.151,.014,s>0?c:edge).rotation.z=s*.55
   crest(p,team,0,.168,.042,.067)
 }else{
   const amber=team===7
   cyl(p,0,.192,0,.042,.41,.042,amber?0x521d19:0x261837)
   for(let i=0;i<6;i++)cyl(p,0,.223+i*.032,0,.048,.007,.048,gold)
   box(p,-.082,.395,0,1,1,1,amber?0xc5641e:gold,new T.TorusGeometry(.082,.027,10,32,pi))
   orb(p,-.164,.395,0,.061,.061,.061,edge)
   for(let j=0;j<11;j++)orb(p,-.082+.08*Math.cos(j*pi/10),.395+.08*Math.sin(j*pi/10),.024,.014,.014,.011,amber?edge:0xeeeaff)
   if(amber){
     roll(p,0,.376,0,.092,.06,gold)
     roll(p,0,.376,.03,.082,.006,0x491a21)
     crest(p,team,0,.376,.034,.079)
   }else box(p,0,.376,0,1,1,1,c,new T.OctahedronGeometry(.046))
 }
}

export function extraModel(team,slot,support){
 const [c,edge,trim]=factions[team].paint
 const root=group(),weapon=group(),hand=group(),charm=group()
 root.add(weapon);weapon.add(hand)
 let gloves
 if(slot===MELEE){
   signature(weapon,team,c,edge)
   if(signatures[team].gloves){
     boxingGlove(hand,-1,team);lacquer(hand)
     hand.position.set(-.63,0,0)
   }else rightHand(weapon,trim,edge)
 }else if(slot===PISTOL){
   gloves=sidearm(weapon,hand,c,edge,trim)
 }else{
   const model=slot===SHOTGUN?shotgun:sniper
   model(weapon,c,edge,trim)
   rightHand(weapon,trim,edge)
   hand.add(support)
 }
 lacquer(weapon,slot===MELEE?.59:.9)
 const flash=flare(weapon)
 flash.position.z=[0,-.382,-.883,-1.31,0][slot]
 flash.scale.setScalar([0,.34,.77,.72,0][slot])
 flash.visible=false
 const sleeves=gloves&&{left:gloves.left.arm,right:gloves.right.arm}
 return {root,weapon,hand,charm,flash,gloves,sleeves,display(){}}
}
