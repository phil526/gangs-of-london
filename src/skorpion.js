// Compact arcade prop. All art and motion live in the foreground pass.
import * as T from 'three'
import {box,cyl,round,group,paint,pi} from './world.js'
import {glove} from './sidearm.js'
import {flare,lacquer} from './finish.js'
import {factions} from './factions.js'
import {gunPaint} from './steel.js'
import {kit,SKORPION} from './kit.js'

const ink=0x101621,carbon=0x253144,steel=0x65798d,gold=0xffbd49
const ease=T.MathUtils.smoothstep
const beat=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))

// Bevel an angular silhouette in the side plane.
function shell(p,width,colour,outline,bevel=.005){
 const shape=new T.Shape(outline.map(([z,y])=>new T.Vector2(z,y)))
 const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2})
 box(p,width/2,0,0,1,1,1,colour,geo).rotation.y=-pi/2
}

function crest(p){
 const map=paint(256,224,c=>{
   c.translate(128,107)
   c.fillStyle='#ffd986'
   for(const s of [1,-1]){
     c.save();c.scale(s,1)
     c.fill(new Path2D('M15 -29L41 -61 59 -60 57 -36 78 -66 91 -38 75 -16 48 -20 28 -10Z'))
     for(let j=0;j<3;j++){
       c.fill(new Path2D('M23 -6L54 -8 74 7 51 1 22 5Z'))
       c.translate(-3,17)
     }
     c.restore()
   }
   c.fill(new Path2D('M-18 -22L-12 -36 12 -36 18 -22 12 36 0 50 -12 36Z'))
   c.strokeStyle='#ffd986';c.lineWidth=14;c.setLineDash([19,5])
   c.beginPath();c.moveTo(0,48);c.bezierCurveTo(10,106,103,99,92,30);c.stroke()
   c.fill(new Path2D('M80 31L90 3 108 31Z'))
   c.fillStyle='#0f1627';c.fillRect(-11,-24,22,7)
 })
 const badge=new T.Mesh(new T.PlaneGeometry(.113,.098),new T.MeshBasicMaterial({map,alphaTest:.35}))
 badge.position.set(0,-.079,.234)
 p.add(badge)
}

function body(p,c,edge,trim){
 shell(p,.166,ink,[[-.46,-.047],[-.38,-.01],[.165,-.01],[.21,-.057],[.21,-.147],[.146,-.208],[-.373,-.208],[-.46,-.156]])
 shell(p,.176,c,[[-.394,-.034],[-.336,-.004],[.152,-.004],[.207,-.052],[.207,-.139],[.145,-.182],[-.059,-.182],[-.104,-.141],[-.361,-.141]])
 shell(p,.184,trim,[[-.394,-.067],[-.226,-.067],[-.143,-.154],[-.365,-.154]],.003)
 round(p,0,-.103,-.451,.148,.148,.135,carbon,.025)
 for(let j=0;j<4;j++)cyl(p,0,-.105,-.512-j*.026,j===3?.103:.123,.024,j===3?.103:.123,[ink,edge,trim,carbon][j]).rotation.x=pi/2
 round(p,0,-.284,.068,.112,.24,.134,0x84401d,.022).rotation.x=-.19
 for(let j=0;j<7;j++)round(p,0,-.234-.025*j,.073+.005*j,.119,.012,.128,0x5c2710,.004).rotation.x=-.19
 round(p,0,-.195,-.298,.164,.058,.195,trim,.011)
 round(p,0,-.222,-.298,.156,.013,.183,edge,.006)
 round(p,0,-.23,-.298,.134,.009,.168,ink,.004)
 for(let j=0;j<6;j++)box(p,0,-.213,-.164+.024*j,.136,.012,.014,carbon)
 round(p,0,-.078,.211,.166,.147,.032,trim,.016)
 round(p,0,-.09,.226,.147,.136,.012,ink,.013)
 crest(p)
 for(const s of [-1,1]){
   for(const y of [-.04,-.121])cyl(p,s*.059,y,.233,.012,.004,.012,gold).rotation.x=pi/2
   round(p,s*.069,.006,-.108,.031,.026,.468,trim,.008)
   round(p,s*.072,.026,.104,.038,.056,.084,c,.009).rotation.x=-.23
   box(p,s*.071,.034,.15,.019,.007,.005,0xc8fff2)
   box(p,s*.086,-.033,-.077,.015,.01,.462,edge)
   round(p,s*.094,-.094,.018,.014,.09,.281,trim,.007)
   round(p,s*.101,-.094,.016,.006,.073,.265,ink,.003)
   for(let j=0;j<7;j++){
     const z=.122-.035*j
     box(p,s*.106,-.094,z,.005,.071,.018,j===5?gold:c).rotation.x=.47
   }
   for(let j=0;j<5;j++){
     const z=-.236-j*.029
     box(p,s*.096,-.108,z,.007,.069,.021,ink).rotation.x=-.52
     box(p,s*.099,-.108,z,.006,.055,.011,steel).rotation.x=-.52
     box(p,s*.084,-.196,z,.005,.009,.017,edge)
   }
   for(const z of [-.166,.171]){
     cyl(p,s*.095,-.091,z,.044,.014,.044,ink).rotation.z=pi/2
     cyl(p,s*.103,-.091,z,.03,.005,.03,gold).rotation.z=pi/2
     box(p,s*.107,-.091,z,.003,.005,.019,trim).rotation.x=-.72
   }
 }
 // The segmented spine lifts away from its contrasting inlay.
 round(p,0,.003,-.139,.099,.021,.504,carbon,.008)
 round(p,0,.013,-.135,.062,.004,.481,edge,.002)
 const spine=group();p.add(spine)
 for(let j=0;j<10;j++){
   round(spine,0,.016,.089-.05*j,.083,.021,.038,j%3?trim:c,.006).rotation.x=.14
   box(spine,0,.021,.109-.05*j,.054,.005,.003,edge)
 }
 lacquer(spine,.62)
 round(p,0,.016,-.403,.026,.056,.044,ink,.006)
 box(p,0,.031,-.38,.011,.015,.004,gold)
 lacquer(p,.65)
 return spine
}

function keepsake(p,c){
 const charm=group()
 for(let j=0;j<5;j++)box(charm,0,-.016*j,0,1,1.3,1,gold,new T.TorusGeometry(.01,.003,6,12)).rotation.y=j%2?.4:1.72
 const gem=group();charm.add(gem)
 gem.position.y=-.112;gem.rotation.set(.24,.67,.19)
 const facets=new T.OctahedronGeometry()
 box(gem,0,0,0,.03,.046,.03,c,facets)
 box(gem,0,0,0,.037,.016,.037,gold,facets)
 round(p,-.103,-.107,.119,.041,.024,.032,gold,.006)
 charm.position.set(-.122,-.107,.119);p.add(charm)
 lacquer(charm,.83)
 return charm
}

export function skorpion(team){
 const root=group(),weapon=group(),hand=group(),cell=group()
 const [c,edge,trim]=gunPaint,[,crewEdge,crewTrim]=factions[team].paint
 const charm=keepsake(weapon,c)
 const spine=body(weapon,c,edge,trim)
 root.add(weapon,hand);weapon.add(cell)
 round(cell,0,0,0,.113,.266,.149,carbon,.015)
 for(let i=0;i<4;i++)round(cell,0,-.112+i*.023,0,.124,.017,.155,i===2?edge:trim,.005)
 lacquer(cell,.35)
 const cloth=new T.Color(crewTrim).lerp(new T.Color(0x859aba),.48)
 const left=glove(hand,-1,cloth,crewEdge),right=glove(weapon,1,cloth,crewEdge)
 const meter=box(weapon,0,-.14,.234,.118,.009,.002,new T.MeshBasicMaterial())
 const flash=flare(weapon)
 flash.position.set(0,-.104,-.64);flash.scale.set(.36,.36,1)
 function pose({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,rounds,elapsed}){
   const hip=1-aim,turn=beat(cycle,0,.31,.63,.99),reach=beat(cycle,.14,.41,.53,.79)
   const tap=beat(cycle,.7,.79,.8,.96),draw=ease(entry,0,1),catchUp=beat(entry,0,.22,.26,.58)
   const stride=run*(1-turn),snap=beat(elapsed,0,.012,.016,.074)
   const lift=4*hip*aim
   root.position.x+=(.232*fit-hipX)*hip+(.077*turn+.106*draw-.037*lift)*fit-.095*(1-fit)*turn
   root.position.y+=.016*hip+(.019-.054*fit)*aim+.154*turn-.033*tap-.44*draw+.044*catchUp+.032*heel
   root.position.z-=.144*hip+.344*aim-.14*turn-.042*stride-.078*draw
   root.rotation.x+=.21*turn-.092*tap+.11*stride-.26*draw+.037*catchUp
   root.rotation.y+=.059*hip+.55*turn-.35*stride+.37*draw
   root.rotation.z+=-.058*hip-.85*turn+.13*tap+.44*draw-.11*catchUp-.19*lift+.08*pendulum
   weapon.scale.setScalar(1)
   spine.position.z=.041*snap-.02*tap
   spine.rotation.x=.039*snap+.061*turn
   // The glove travels with the cell. Its fingertips ease open before
   // the return, then settle one beat behind the thumb.
   cell.position.set(-.123*reach,-.286-.437*reach+.029*tap,-.3+.142*reach)
   cell.rotation.set(-.32*reach,.16*reach,.19*reach)
   hand.position.copy(cell.position)
   hand.position.y+=.252-.195*draw-.018*tap
   hand.position.x-=.023+.048*draw
   hand.rotation.set(-.1*reach-.19*draw,-.18+.34*reach,.09*reach-.09*stride)
   const open=beat(cycle,.31,.48,.54,.73)+draw
   left.fingers.rotation.set(-.24*open,.6*open,.18*open)
   left.thumb.rotation.y=-.53*(beat(cycle,.28,.44,.51,.68)+draw)
   right.thumb.rotation.x=.25*turn+.08*snap
   right.fingers.rotation.x=-.043*snap
   const fill=rounds/kit[SKORPION].capacity
   meter.visible=rounds>0
   meter.scale.x=.118*fill
   meter.position.x=.059*(fill-1)
   meter.material.color.setHex(rounds<=5?0xff613c:0x64ffcf)
   flash.material.opacity=.3+.7*kick
 }
 return {root,weapon,hand,charm,flash,sleeves:{left:left.arm,right:right.arm},pose}
}
