// First-person arcade prop. The two lights and the revolving sunburst share
// the match clock with the gloves, so switching slots can't leave them moving.
import * as T from 'three'
import {group,box,round,cyl,orb,pi} from './world.js'
import {lacquer,flare} from './finish.js'
import {glove} from './sidearm.js'
import {sidePalm} from './poses.js'
import {factions} from './factions.js'
import {gunPaint} from './steel.js'

const gilt=0xefab4f,ivory=0xffe1a3,bronze=0x3b4047,steel=0x5b646e,blue=0x23282f,ink=0x101523
const sides=[-1,1],ease=T.MathUtils.smoothstep
const beat=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d)
const ring=new T.CylinderGeometry(.5,.5,1,28)
function band(p,x,z,w,d,colour){
 box(p,x,-.108,z,w,d,w,colour,ring).rotation.x=pi/2
}

// Sweep an oval through the curved silhouette. Colour the batched vertices
// along the grain, so the darker streaks turn with the polished wood.
function walnut(parent){
 const wood=group()
 parent.add(wood)
 function shape(rows){
   const pos=[],uv=[],indices=[],n=48
   for(const [z,y,w,h] of rows){
     const start=pos.length/3
     for(let j=0;j<n;j++){
       const a=j*2*pi/n,i=start+j,k=start+(j+1)%n
       pos.push(w*Math.cos(a),y+h*Math.sin(a),z)
       uv.push(j/n,z)
       if(start)indices.push(i-n,k-n,i,i,k-n,k)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(indices);geo.computeVertexNormals()
   box(wood,0,0,0,1,1,1,0x9e4720,geo)
 }
 shape([[-.51,-.158,.001,.001],[-.487,-.158,.1,.057],[-.446,-.158,.154,.074],
   [-.342,-.16,.157,.087],[-.219,-.155,.152,.095],[-.145,-.157,.125,.077]])
 shape([[.019,-.138,.132,.09],[.106,-.152,.124,.108],[.15,-.158,.113,.107],
   [.172,-.16,.099,.104],[.191,-.164,.085,.1],[.207,-.172,.079,.098],
   [.223,-.18,.081,.094],[.239,-.194,.083,.092],[.25,-.218,.081,.088],
   [.254,-.24,.058,.078],[.257,-.283,.001,.001]])
 lacquer(wood,.42)
 const {position,color}=wood.children[0].geometry.attributes
 for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
   const a=x*183+y*279+Math.sin(z*24+x*42)+2*Math.sin(y*37-z*17)
   const streak=.92+.32*Math.sin(a)+.21*Math.sin(a*.52+z*12)+.11*Math.sin(a*3)
   color.setXYZ(i,color.getX(i)*streak,color.getY(i)*streak**1.5,color.getZ(i)*streak)
 }
}

function insignia(p,colour,trim){
 const dial=group()
 dial.position.set(0,-.031,.105)
 dial.rotation.x=.27
 p.add(dial)
 for(const [y,size,c] of [[0,.14,ink],[.007,.132,gilt],[.01,.121,trim],[.012,.108,colour]]){
   box(dial,0,y,0,size,.01,size,c,ring)
 }
 for(let i=0;i<16;i++){
   const a=i*pi/8
   box(dial,.04*Math.sin(a),.018,.04*Math.cos(a),.005,.003,i%2?.016:.028,i%2?gilt:ivory).rotation.y=a
 }
 box(dial,0,.02,0,.044,.005,.044,gilt).rotation.y=pi/4
 box(dial,0,.024,0,.031,.005,.031,ink).rotation.y=pi/4
 box(dial,0,.027,0,.024,.016,.024,ivory,new T.OctahedronGeometry(.61))
 lacquer(dial,.72)
 return dial
}

function body(p,colour,trim){
 walnut(p)
 round(p,0,-.261,.149,.134,.156,.152,0x61301c,.041)
 round(p,0,-.287,.168,.146,.102,.147,ink,.039)
 for(const [z,w,h,c] of [[.15,.253,.227,ink],[.158,.243,.217,gilt],[.165,.231,.206,bronze]]){
   box(p,0,-.154,z,w,.011,h,c,ring).rotation.x=pi/2
 }
 // A pair of polished blue lobes separated by a narrow dark valley.
 round(p,0,-.113,-.371,.061,.08,.5,ink,.012)
 round(p,0,-.054,-.375,.046,.032,.482,trim,.009)
 box(p,0,-.037,-.403,.009,.003,.409,gilt)
 orb(p,0,-.024,-.591,.027,.034,.039,0xff7544)
 round(p,0,-.136,-.012,.297,.206,.337,blue,.047)
 round(p,0,-.125,-.003,.308,.193,.312,bronze,.045)
 round(p,0,-.126,.008,.312,.191,.286,colour,.041)
 round(p,0,-.088,.004,.284,.124,.295,trim,.04)
 round(p,0,-.044,.002,.162,.05,.283,colour,.017)
 const jewels=[]
 for(const s of sides){
   const x=s*.073
   band(p,x,-.394,.138,.488,blue)
   for(const [z,w,d,c] of [[-.612,.15,.053,ink],[-.635,.153,.01,gilt],
      [-.612,.152,.024,colour],[-.592,.153,.007,ivory],[-.562,.14,.005,gilt],
      [-.221,.148,.152,trim],[-.284,.151,.012,gilt],[-.271,.15,.006,ivory],
      [-.217,.151,.094,colour],[-.167,.156,.009,gilt]])band(p,x,z,w,d,c)
   box(p,x,-.038,-.425,.006,.003,.267,steel)
   for(let j=-2;j<=2;j++){
     const a=j*.44
     box(p,x+.076*Math.sin(a),-.108+.076*Math.cos(a),-.218,.008,.004,.067,
       j?gilt:ivory).rotation.z=-a
   }
   // The gilded steps follow the enamel right across the top and flanks.
   round(p,s*.093,-.043,-.009,.053,.038,.289,gilt,.013)
   round(p,s*.093,-.036,-.011,.045,.03,.278,trim,.012)
   round(p,s*.093,-.031,-.061,.033,.023,.163,colour,.011)
   for(let j=0;j<4;j++){
     const z=-.122+j*.027
     box(p,s*.097,-.018,z,.043,.006,.007,j===3?ivory:gilt).rotation.y=s*.66
     box(p,s*.156,-.121,z,.012,.085,.008,j===3?ivory:gilt).rotation.x=-.44
   }
   box(p,s*.059,-.019,-.063,.005,.004,.158,ivory)
   box(p,s*.033,-.019,-.077,.01,.004,.13,trim)
   box(p,s*.152,-.077,.003,.008,.009,.242,gilt)
   box(p,s*.153,-.167,.003,.007,.007,.242,gilt)
   for(const [side,d,c] of [[.154,.109,ink],[.16,.095,gilt],[.166,.081,trim],[.17,.06,colour]]){
     cyl(p,s*side,-.123,.066,d,.011,d,c).rotation.z=pi/2
   }
   box(p,s*.177,-.123,.066,.01,.031,.031,ivory).rotation.x=pi/4
   round(p,s*.098,-.041,.072,.061,.044,.119,gilt,.018)
   round(p,s*.098,-.032,.072,.052,.034,.11,ink,.014)
   const gem=round(p,s*.098,-.025,.072,.03,.024,.075,
     new T.MeshBasicMaterial({color:0x83ffde}),.011)
   jewels.push(gem)
 }
 const dial=insignia(p,colour,trim)
 lacquer(p,.76)
 const plinth=group()
 p.add(plinth)
 box(plinth,0,.5,0,.092,1,.092,bronze,ring)
 for(let i=1;i<=3;i++)box(plinth,0,i*.25,0,.102,.132,.102,gilt,ring)
 lacquer(plinth,.66)
 plinth.position.set(0,-.04,.105)
 plinth.scale.y=dial.position.y-plinth.position.y
 return {dial,jewels,plinth}
}

export function sawnOff(team){
 const [colour,,trim]=gunPaint,[,edge,crewTrim]=factions[team].paint
 const cloth=new T.Color(crewTrim).lerp(new T.Color(0x859aba),.46)
 const root=group(),weapon=group(),hand=group(),charm=group()
 root.add(weapon)
 const {dial,jewels,plinth}=body(weapon,colour,trim)
 const grip=group()
 grip.position.set(0,.015,.043)
 weapon.add(hand,grip)
 const left=glove(hand,-1,cloth,edge),right=glove(grip,1,cloth,edge)
 right.thumb.position.set(.035,-.205,.199)
 for(let i=0;i<3;i++){
   round(right.fingers,-.193,-.035-.055*i,.126,.062,.056,.136,0x485565,.024).rotation.y=.32
 }
 lacquer(right.fingers,.16)
 const flash=flare(weapon)
 flash.position.set(0,-.108,-.656)
 flash.scale.set(.83,.72,1)
 flash.visible=false

 const offset=new T.Vector3()
 function pose({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,rounds,elapsed}){
   const hip=1-aim,draw=ease(entry,0,1),catchUp=beat(1-entry,.42,.75,.76,1)
   const show=beat(cycle,0,.28,.68,.97),release=beat(cycle,.03,.24,.71,.94)
   const sweep=beat(cycle,.24,.46,.54,.75),tap=beat(cycle,.4,.51,.53,.63)
   const settle=beat(cycle,.74,.87,.89,1),stride=run*(1-show)
   const snap=beat(elapsed,0,.054,.063,.21)-.29*beat(elapsed,.12,.21,.23,.38)
   const side=rounds===1?1:-1
   weapon.scale.setScalar(1)
   root.position.x+=(.316*fit-hipX)*hip+.073*draw+.024*show*fit-.041*stride-(.11+.19*show)*(1-fit)*hip
   root.position.y+=.035*hip-.067*aim-.441*draw+.036*catchUp+.093*show-.076*settle+.028*heel
   root.position.z-=.087*hip+.473*aim-.11*draw-.053*show-.08*stride
   root.rotation.x+=.044*hip+.136*aim-.36*draw+.086*catchUp-.19*show-.11*settle+.074*snap
   root.rotation.y+=.09*hip+.37*draw+.42*show-.21*stride+.065*pendulum+.048*side*snap
   root.rotation.z+=.095*hip-.59*draw+.12*catchUp+.65*show-.16*tap-.15*settle-.69*stride+.12*side*snap
   // Let the left glove peel away, sweep over the crest and curl back in.
   const arc=beat(cycle,.17,.31,.38,.48)-beat(cycle,.58,.71,.81,.92)
   hand.rotation.set(1.23-.95*release-.48*draw,-.24-.56*release+.59*sweep,-.2+.13*release+.16*sweep)
   hand.position.set(-.156-.187*release+.13*sweep-.049*arc,-.235-.085*release+.375*sweep-.04*tap-.21*draw,
     -.356+.297*release+.065*sweep-.083*arc+.13*draw+.028*stride)
   hand.position.sub(offset.copy(sidePalm).applyQuaternion(hand.quaternion))
   const open=release+draw+.28*stride
   left.fingers.rotation.set(-.36*open,.77*open,-.25*open)
   left.thumb.position.set(-.073,-.134-.081*release,.031+.138*release)
   left.thumb.rotation.set(-.34+.65*open-.67*tap,-.77*open,.25*open)
   right.thumb.rotation.x=.25*show+.14*kick
   right.fingers.rotation.y=-.091*kick
   dial.rotation.y=2*pi*(ease(cycle,.42,.8)-1)
   dial.position.y=-.031+.045*beat(cycle,.41,.59,.68,.81)-.012*tap
   plinth.scale.y=dial.position.y-plinth.position.y
   for(let i=0;i<2;i++){
     const lit=rounds>i||cycle<1&&cycle>.49+.098*i
     jewels[i].material.color.setHex(lit?0x83ffde:0x572337)
   }
   flash.position.x=side*.073
 }
 return {root,weapon,hand,charm,flash,sleeves:{left:left.arm,right:right.arm},pose,display(){}}
}
