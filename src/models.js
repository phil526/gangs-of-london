import {sleeve as jacket} from './sidearm.js'
import {detail,flare,souvenir,lacquer} from './finish.js'
import {factions} from './factions.js'
import {gunPaint} from './steel.js'
import * as T from 'three'
import {group,pi,box,cyl,round,orb,batch,shadow,paint} from './world.js'
const ink=0x111723,navy=0x202d42,dark=0x0c1220,black=0x050811,hi=0xe4fa22,silver=0xafbed0,gold=0xffb610
export {character} from './cast.js'
export function viewModel(team){
 const root=group(),weapon=group();root.add(weapon)
 // The gun is black steel. The sleeve and cuffs keep the crew's colours.
 const [color,edge,trim]=gunPaint,[crew,crewEdge,crewTrim]=factions[team].paint
 const block=(x,y,z,w,h,d,c,r=.01)=>round(weapon,x,y,z,w,h,d,c,r)
 block(0,-.144,-.01,.152,.16,.7,color,.026)
 block(0,-.154,.339,.139,.15,.196,trim,.024)
 block(0,-.145,-.482,.138,.138,.318,trim,.025)
 block(0,-.144,-.725,.076,.084,.2,black)
 block(0,-.065,-.165,.109,.034,.87,trim)
 for(let i=0;i<20;i++)block(0,-.043,.207-i*.043,.113,.019,.024,color,.003)
 for(let side of [-1,1]){
 block(side*.075,-.109,-.02,.012,.028,.587,edge)
 block(side*.078,-.167,-.04,.012,.036,.34,trim)
 for(let i=0;i<6;i++)block(side*.07,-.135,-.354-i*.046,.02,.061,.025,black)
 for(let j of [-.237,.047,.156])cyl(weapon,side*.079,-.168,j,.022,.01,.022,silver).rotation.z=pi/2
 block(side*.085,-.223,.061,.016,.014,.145,silver)
 }
 block(0,-.048,.013,.154,.059,.183,color)
 const insert=group()
 round(insert,0,0,0,.104,.248,.149,ink,.013)
 round(insert,0,-.115,0,.112,.027,.154,trim,.009)
 for(let s of [-1,1]){
   for(let j=-1;j<=1;j++)round(insert,.052*s,-.012,j*.036,.006,.151,.017,navy,.003)
   box(insert,.053*s,-.089,0,.005,.009,.116,edge)
   box(insert,.053*s,.078,0,.005,.004,.116,color)
 }
 lacquer(insert,.31)
 insert.position.set(0,-.306,-.182)
 insert.rotation.x=.19
 weapon.add(insert)
 block(0,-.299,.088,.091,.213,.103,black).rotation.x=-.29
 for(let i=0;i<3;i++)round(weapon,-.041,-.254-i*.051,.069+i*.016,.084,.055,.103,navy,.027).rotation.x=-.21
 // The sleeve is a separate layer with a softer cloth finish.
 const hand=group()
 round(hand,-.091,-.2,-.377,.133,.17,.215,ink,.052).rotation.x=.19
 for(let j=0;j<4;j++){
 round(hand,-.059,-.195,-.468+j*.046,.148,.092,.042,navy,.019).rotation.z=-.43
 round(hand,-.14,-.19,-.461+j*.047,.039,.064,.035,0x344058,.014).rotation.z=-.27}
 round(hand,-.119,-.12,-.341,.086,.085,.158,ink,.036).rotation.x=.3
 for(let j=0;j<4;j++){
   round(hand,-.156,-.177,-.464+j*.046,.023,.057,.036,0x101723,.01).rotation.z=.29
   round(hand,-.161,-.169,-.46+j*.046,.012,.033,.027,0x313848,.006).rotation.z=.29
 }
 for(let j=0;j<3;j++){
   round(hand,-.129,-.089,-.394+j*.038,.065,.034,.024,0x283242,.012).rotation.x=.25
   box(hand,-.155,-.095,-.391+j*.038,.004,.019,.008,silver)
 }
 round(hand,-.174,-.213,-.347,.014,.08,.09,0x303749,.005)
 const sleeve=group()
 const cloth=team===8?0x9ebed6:team===6?crew:team>=2?crewTrim:team?ink:navy
 for(let i=0;i<12;i++){
 let w=.187+i*.005+Math.sin(i*5)*.012
 cyl(sleeve,0,-i*.029,0,w,.053,w,i<2?ink:cloth).rotation.z=.1*Math.sin(i*4)
 }
 cyl(sleeve,0,-.235,0,.221,.35,.223,cloth)
 for(let j of [-1,1])cyl(sleeve,0,-.113+.018*j,0,.224,.018,.22,team===0?hi:crewEdge)
 cyl(sleeve,0,-.06,0,.219,.041,.216,dark)
 if(team===6)for(const x of [-.021,.021])round(sleeve,x,-.275,.115,.024,.253,.007,crewEdge,.002)
 if(team===8){
   cyl(sleeve,0,-.057,0,.228,.076,.228,0xe5f5ff)
   for(const x of [-.024,.024])orb(sleeve,x,-.057,.113,.019,.019,.012,crew)
 }
 if(team===9){
   cyl(sleeve,0,-.055,0,.228,.079,.228,ink)
   for(let i=0;i<14;i++){
     const a=pi*i/7
     box(sleeve,.114*Math.cos(a),-.053,.114*Math.sin(a),1,1,1,silver,new T.OctahedronGeometry(.019))
   }
 }
 if(team===7){
   cyl(sleeve,0,-.048,0,.225,.059,.224,0xffebca)
   for(const x of [-.027,.027])orb(sleeve,x,-.049,.108,.021,.021,.012,crewEdge)
 }
 if(team===4)for(let j=0;j<5;j++)cyl(sleeve,0,-.02-j*.014,0,.225,.014,.225,j%2?0xcabda8:0xf4ead8).rotation.z=.05*Math.sin(j)
 if(team===5)for(let j=0;j<19;j++){
   const a=j*pi/10
   const link=box(sleeve,.113*Math.sin(a),-.054,.113*Math.cos(a),1,1,1,crewEdge,new T.TorusGeometry(.021,.005,5,10))
   link.rotation.set(j%2?.85:.1,a,0,'YXZ')
 }
 // Tailored cuffs, ribbing and a working match timer on the wrist.
 for(let i=0;i<9;i++){
  const a=i*pi/14
  box(sleeve,-.113*Math.sin(a),-.238,.114*Math.cos(a),.004,.141,.004,crewTrim)
 }
 for(let i=0;i<3;i++)cyl(sleeve,0,-.161-i*.045,0,.232,.015,.232,cloth).rotation.z=Math.sin(i)*.084
 for(let j=0;j<12;j++){
   const a=j*pi/14
   for(let i=0;i<6;i++){
     box(sleeve,-.116*Math.sin(a),-.184-i*.029,.116*Math.cos(a),.004,.013,.005,team===0?0x506378:crewTrim)
   }
 }
 const watch=group()
 watch.position.set(-.054,-.063,.095)
 watch.rotation.set(.04,-.41,-.053)
 round(watch,0,0,0,.105,.082,.033,black,.012)
 round(watch,0,0,.016,.094,.072,.012,team===0?silver:crewEdge,.007)
 round(watch,0,0,.023,.09,.067,.008,black,.006)
 cyl(watch,.054,.013,.004,.019,.011,.019,silver).rotation.z=pi/2
 sleeve.add(watch)
 const panel=new T.Mesh(new T.PlaneGeometry(.081,.058),new T.MeshBasicMaterial({map:paint(192,128,()=>{})}))
 panel.position.z=.028
 watch.add(panel)
 let prev=''
 function display(sec,hp){
   const key=sec+':'+hp
   if(prev===key)return
   prev=key
   const tx=panel.material.map,c=tx.image.getContext('2d')
   c.fillStyle='#061426';c.fillRect(0,0,192,128)
   c.fillStyle='#e1faff';c.font='bold 59px monospace';c.textAlign='center'
   c.fillText(Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),96,78,184)
   c.fillStyle=hp<30?'#ff5844':'#66f6c1';c.fillRect(11,98,hp*1.7,12)
   tx.needsUpdate=true
 }
 sleeve.position.set(-.132,-.232,-.311);sleeve.rotation.set(-.89,-.15,-.334);hand.add(sleeve)
 lacquer(sleeve,.13)
 sleeve.userData.wardrobe=new T.Color(cloth).toArray()
 lacquer(hand,.13)
 orb(weapon,.085,-.308,.131,.202,.226,.278,ink)
 block(0,-.177,.434,.135,.118,.16,ink)
 block(0,-.08,-.607,.023,.112,.035,black)
 detail(weapon,color,edge,trim,team)
 weapon.add(hand)
 // Give both arms continuous fabric down past the edge of the screen.
 const fabric=new T.Color(cloth).lerp(new T.Color(0x859aba),.46)
 const left=jacket(hand,-1,fabric,crewEdge),right=jacket(weapon,1,fabric,crewEdge)
 left.position.set(-.216,-.407,-.13)
 right.position.set(.115,-.361,.202)
 const charm=souvenir()
 charm.position.set(-.108,-.091,-.14);weapon.add(charm)
 const flash=flare(weapon)
 return {root,weapon,charm,flash,hand,display,insert,sleeves:{left,right}}
}
