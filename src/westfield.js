// Westfield London, W12. The middle aisle runs under the open-air car park.
// Four colour-coded portals join the decks beside the two arrival courts.
import * as T from 'three'
import {box,cyl,sign,batch,blockers,pi} from './world.js'
import {daylight} from './sky.js'
import {masonry,slab,asphalt} from './materials.js'
import {fixture} from './streetlights.js'
import {collectProps} from './breakables.js'
import {DECK} from './decks.js'
import {registerCar} from './parking.js'
import {at,strip,warm,board,wordmark,parked,skyline,lobby} from './westfield-art.js'

export {WESTFIELD} from './venues.js'
const sides=[-1,1],ink=0x182636,steel=0x506071,metal=0xbac6c8,cream=0xf9f5e6,amber=0xffbe36
const zone=s=>s>0?0xf36227:0x00b1a7
const enamel=s=>s>0?'#e5501d':'#008781'
const name=s=>s>0?'EAST':'WEST'
// The slab texture groups tinted precast pieces with the existing floor
// batch. The shader projects the shuttering onto vertical faces in metres.
const finishes=new Map()
function precast(colour){
 if(!finishes.has(colour))finishes.set(colour,masonry(slab,colour))
 return finishes.get(colour)
}
function solid(deck,x,z,w,d,h){
 blockers.push({x,z,w,d,h:deck*DECK+h,deck})
}
function arrow(p,x,z,yaw,colour){
 const q=at(p,x,.016,z,yaw)
 box(q,0,0,.38,.37,.009,2.16,colour)
 for(const s of sides)box(q,.41*s,0,-.719,.39,.01,1.536,colour).rotation.y=s*.65
}
function ramp(stage,root,side,end,road){
 const colour=zone(side),css=enamel(side),x=side*14
 const p=at(root,x,0,end*29,end>0?0:pi)
 const rise=at(p,0,DECK/2,0),length=Math.hypot(DECK,22)
 rise.rotation.x=Math.atan2(DECK,22)
 box(rise,0,-.17,0,6,.34,length,road)
 for(const s of sides){
   // Solid sides also act as the parapets on the floor above.
   box(p,3*s,2.685,0,.22,5.37,22,precast(0xc0c3bc))
   box(p,3*s,5.412,0,.234,.176,22,colour)
   box(p,3*s,5.518,0,.26,.064,22,metal)
   box(p,3*s,4.72,0,.235,.27,22,steel)
   for(let j=-3;j<=3;j++){
     const z=j*3.3
     box(p,3*s,2.19,z,.255,4.37,.136,steel)
     box(p,3*s,5.09,z,.26,.137,.31,warm)
   }
   box(rise,s*2.865,.437,0,.073,.67,length,colour)
   box(rise,s*2.816,.74,0,.056,.044,length,strip)
   box(rise,s*2.77,.128,0,.243,.252,length,steel)
   box(rise,s*2.49,.006,0,.31,.011,length,colour)
   box(rise,s*2.288,.006,0,.065,.014,length,cream)
   for(let j=-3;j<=3;j++){
     const z=3.25*j
     box(rise,0,.008,z,.098,.015,1.71,cream)
     box(rise,s*2.818,.394,z,.09,.111,.451,warm)
   }
   for(const z of [-8,-2.67,2.67,8])arrow(rise,1.15*s,z,s<0?0:pi,cream)
   for(const dir of sides){
     box(p,s*3,2.69,dir*10.936,.293,5.38,.25,colour)
     for(let j=0;j<8;j++)box(p,s*3,.15+.24*j,dir*11.067,.263,.114,.028,j%2?ink:amber)
   }
 }
 for(const down of [false,true]){
   const gate=at(p,0,down?DECK:0,down?-11:11,down?pi:0)
   if(down)for(const s of sides)box(gate,3*s,2.15,0,.106,2.37,.133,steel)
   box(gate,0,3.53,0,6.22,1.105,.335,colour)
   box(gate,0,2.977,0,6.17,.062,.38,strip)
   board(gate,0,3.53,.175,5.81,.947,down?'↓  DOWN TO P1':'↑  UP TO P2',name(side),css)
   sign(gate,0,3.521,-.174,5.67,.643,down?'P2   /   ROOF CAR PARK':'P1   /   ARRIVALS',css,'#ffffff',pi)
   for(const s of sides){
     box(gate,s*2.48,.007,1.61,.31,.013,3.205,colour)
     arrow(gate,1.16*s,1.94,s<0?0:pi,colour)
   }
 }
 box(p,0,DECK*.5,-11,6,DECK,.22,precast(0xc3c4c2))
 box(p,0,1.475,-11.115,5.987,2.95,.055,precast(colour))
 board(p,0,1.765,-11.149,4.98,.987,name(side)+' RAMPS','P1',css,pi)
 for(const z of [34,25])fixture(stage,x,1.68,end*z,5.4,side>0?'#ff8650':'#50e6da',0)
}

function arrival(root,end){
 const p=at(root,0,0,0,end>0?0:pi)
 for(const [x,w] of [[-20.5,7],[0,22],[20.5,7]]){
   box(p,x,4.83,40,w,.66,.22,precast(0xb6b9b2))
   box(p,x,5.49,40,w,.12,.22,steel)
   for(let j=0;j<=Math.round(w/2);j++)box(p,x-w*.5+j*w/Math.round(w/2),5.29,40,.071,.39,.089,metal)
   box(p,x,4.169,39.885,w,.606,.348,steel)
   box(p,x,3.853,40,w,.063,.178,strip)
   if(x)board(p,x,4.197,40.071,4.24,.643,'PARKING','P1','#315d95')
 }
 box(p,0,4.45,40.161,9.02,1.824,.143,whitePanel)
 wordmark(p,0,4.45,40.24,8.95,1.74)
 for(const s of sides){
   const css=enamel(end*s)
   board(p,s*7.68,4.45,40.125,5.65,1.081,s>0?'ROOF  →':'←  ROOF','P2',css)
   for(let i=0;i<6;i++)box(p,s*(3.6+i*1.098),.01,41.705,.622,.02,1.918,cream)
   arrow(p,s*6.94,44.6,-s*pi/2,zone(s*end))
   // Pedestrian island and door markings by the off-licence.
   box(p,s*3.38,.009,52,.137,.017,7.91,amber)
   for(let j=0;j<5;j++)box(p,s*3.994,.01,49.12+j*.79,.098,.02,1.263,amber).rotation.y=-s*.98
 }
 box(p,0,1.01,56.03,48,2.02,.24,precast(0x778487))
 box(p,0,2.065,56.03,48,.094,.26,metal)
}
const whitePanel=new T.MeshBasicMaterial({color:0xf8f7f1})

function tube(stage,root,x,z){
 const p=at(root,x,3.735,z)
 box(p,0,.198,0,.17,.41,.137,steel)
 box(p,0,.026,0,3.773,.14,.39,ink)
 for(const s of sides)box(p,0,-.058,s*.087,3.546,.073,.071,strip)
 fixture(stage,x,3.651,z,6,'#b1d7ff',.64)
}
function column(p,side,z){
 const colour=zone(side),x=side*9.2
 solid(0,x,z,.77,.77,4.16)
 box(p,x,2.08,z,.67,4.16,.67,precast(0xc9cbc0))
 box(p,x,1.655,z,.695,2.11,.695,precast(colour))
 box(p,x,.313,z,.774,.626,.774,precast(ink))
 for(let j=0;j<3;j++)box(p,x,.124+j*.19,z,.788,.069,.788,amber)
 for(const s of sides){
   sign(p,x,1.917,z+s*.351,.617,.49,'P1',enamel(side),'#fff',s>0?0:pi)
   sign(p,x,1.46,z+s*.351,.607,.249,name(side),enamel(side),'#fff',s>0?0:pi)
 }
}
function ceiling(stage,root){
 for(const z of [-35,-25,-15,-5,5,15,25,35]){
   for(const s of sides){
     tube(stage,root,8.3*s,z);tube(stage,root,20*s,z)
     column(root,s,z)
     if(Math.abs(z)<18)tube(stage,root,14*s,z)
   }
 }
 for(let z=-30;z<=30;z+=10)tube(stage,root,0,z)
 for(const s of sides){
   for(const [x,w] of [[1.05,.094],[1.29,.068],[2.496,.208],[8.11,.085],[8.35,.09]]){
     box(root,s*x,3.955,0,w,w,80,x<2?0xb13b34:steel)
   }
   for(const z of [10,29]){
     const p=at(root,0,0,z*s,s>0?0:pi)
   for(const j of sides)box(p,j*2.01,3.85,0,.033,.62,.033,steel)
     box(p,0,3.238,0,5.05,.789,.177,ink)
     board(p,0,3.237,.096,4.89,.735,'CENTRE   ↑    LIFTS','P1','#23577a')
     board(p,0,3.237,-.096,4.89,.735,'←   ROOF RAMPS   →','P2','#23577a',pi)
   }
 }
 for(let i=-4;i<=4;i++){
   const z=i*9.6
   box(root,0,4.041,z,22,.237,.258,precast(0xa4b3b6))
   for(const s of sides)box(root,s*4.96,3.874,z,6.71,.091,.16,metal)
 }
}
function roofLamp(stage,root,x,z){
 const p=at(root,x,DECK,z)
 solid(1,x,z,.468,.468,5.57)
 cyl(p,0,.33,0,.461,.66,.461,steel)
 cyl(p,0,2.915,0,.138,5.18,.138,metal)
 box(p,0,5.471,0,2.45,.093,.128,ink)
 for(const s of sides){
   box(p,s*.984,5.47,0,.762,.219,.4,steel)
   box(p,s*.984,5.335,0,.641,.088,.331,warm)
 }
 fixture(stage,x,DECK+5.24,z,8.5,'#ffb767',1.15)
}
function pay(root,s,deck,z){
 const x=20.854*s
 const p=at(root,x,deck*DECK,z,-s*pi/2)
 solid(deck,x,z,.851,1.17,2.426)
 box(p,0,.989,0,1.043,1.977,.76,steel)
 box(p,0,1.187,.375,.925,1.362,.047,ink)
 box(p,0,1.545,.409,.68,.484,.022,0x1c6372)
 sign(p,0,1.558,.424,.663,.23,'PAY  HERE','#10374b','#b7fff8')
 box(p,-.193,1.144,.418,.271,.047,.079,warm)
 box(p,.174,1.115,.418,.186,.187,.058,metal)
 box(p,0,2.121,0,1.178,.586,.855,zone(s))
 sign(p,0,2.114,.438,1.126,.436,'£   PAY',enamel(s))
 for(const b of sides)box(p,b*.493,.995,.409,.034,1.842,.068,metal)
}

// Each parking bay has its own kerb and painted lines.
function row(root,deck,side,x,slots,occupied,id){
 const y=DECK*deck
 for(let i=0;i<slots.length;i++){
   const z=slots[i]
   const p=at(root,side*x,y,z,side*pi/2)
   const lines=i===0?[-1.666,1.666]:[1.666]
   for(const k of lines)box(p,-side*k,.006,0,.092,.012,5.36,cream)
   box(p,0,.006,2.673,3.33,.012,.081,cream)
   box(p,0,.006,-2.647,3.33,.012,.073,cream)
   for(const s of sides){
     box(p,.729*s,.048,2.304,.722,.096,.192,ink)
     box(p,.729*s,.096,2.302,.446,.021,.163,amber)
   }
   if(!occupied.includes(i))continue
   const flip=(id+i)%3===0?1:-1
   const car=at(p,0,0,0,flip<0?pi:0)
   parked(car,id+i,deck)
   registerCar(root,car)
 }
}
function bays(root,deck){
 for(const s of sides){
   const offset=(s>0?4:0)+deck*7
   row(root,deck,s,5.97,[-11.667,-8.333,-5,-1.667,1.667,5,8.333,11.667],
     (s>0)===!!deck?[0,3,5,7]:[1,2,4,6],offset)
   for(const end of sides){
     const id=offset+(end>0?14:21)
     row(root,deck,s,5.97,[23.333,26.667,30,33.333,36.667].map(z=>z*end).sort((a,b)=>a-b),
       (s===end)===!!deck?[1,3]:[0,2,4],id)
     if(!deck)row(root,0,s,19.71,[44.333,47.667,51].map(z=>z*end).sort((a,b)=>a-b),[1],id+8)
     // Keep the two crossing lanes between bays wide and visible.
     for(let j=0;j<6;j++)box(root,s*(3.675+j*1.225),deck*DECK+.009,end*17.46,.713,.018,1.71,cream)
   }
   for(let i=-8;i<=8;i++)box(root,s*2.956,deck*DECK+.009,i*4.46,.096,.018,1.68,cream)
 }
}
function edge(root,side,deck){
 const y=deck*DECK
 const p=at(root,side*24.002,y,0,-side*pi/2)
 const len=deck?80:112
 const entrance=side>0&&!deck
 for(const [x,w] of entrance?[[-32,48],[32,48]]:[[0,len]]){
   box(p,x,.456,0,w,.912,.198,precast(0xb2b7b6))
   box(p,x,.862,0,w,.085,.219,zone(side))
   for(let j=-1;j<=1;j++)box(p,x,1.21+j*.225,0,w,.046,.09,steel)
 }
 for(let j=-len*.5;j<=len*.5;j+=4){
   if(entrance&&Math.abs(j)<8)continue
   box(p,j,1.188,0,.089,.649,.119,metal)
   if(!deck&&Math.abs(j)<40)box(p,j,2.534,0,.236,3.22,.243,steel)
 }
 if(!entrance){
   const lobbyRoot=at(root,side*24.01,y,0,-side*pi/2)
   lobby(lobbyRoot,deck,side>0)
   solid(deck,23.08*side,0,1.91,12.87,3.82)
 }
 for(const end of sides){
   pay(root,side,deck,end*8.93)
   board(p,side*end*27,.506,.111,4.03,.643,'←   LIFTS   →',deck?'P2':'P1',enamel(side))
 }
}
export function westfield(stage){
 daylight(stage)
 stage.fog=new T.FogExp2(0xb9c5d0,.0095)
 const root=at(stage,0,0,0)
 const concrete=precast(0xc5cdd2),road=masonry(asphalt,0xb1bac8)
 box(root,0,-.12,0,48.21,.24,112.24,concrete)
 // Leave four real openings. A single continuous slab across the middle
 // is also the ceiling players see when looking up from the lower aisle.
 box(root,0,DECK-.17,0,48,.34,36,road)
 for(const end of sides){
   for(const [x,w] of [[-20.5,7],[0,22],[20.5,7]])box(root,x,DECK-.17,end*29,w,.34,22,road)
   for(const s of sides)ramp(stage,root,s,end,road)
   arrival(root,end)
   for(const side of sides){
     for(const [x,z] of [[9.2,31],[9.2,13],[20.5,29]])roofLamp(stage,root,side*x,end*z)
   }
 }
 ceiling(stage,root)
 for(const deck of [0,1]){
   bays(root,deck)
   for(const s of sides)edge(root,s,deck)
 }
 skyline(root)
 stage.userData.vehicles=root.userData.vehicles
 collectProps(stage,root)
 batch(root,true)
}
